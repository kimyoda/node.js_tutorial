import { createReadStream, createWriteStream } from "node:fs";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { setTimeout as delay } from "node:timers/promises";

async function main(): Promise<void> {
  const controller = new AbortController();

  // 작은 입력도 취소를 관찰할 수 있도록 첫 청크를 받은 단계에서 중단을 예약한다.
  async function* cancelDuringTransfer(
    source: AsyncIterable<Buffer>,
  ): AsyncGenerator<Buffer> {
    for await (const chunk of source) {
      const timer = setTimeout(() => controller.abort(), 20);
      try {
        // 같은 signal을 대기에도 연결해 함께 취소한다.
        await delay(100, undefined, { signal: controller.signal });
        yield chunk;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  try {
    await pipeline(
      createReadStream("fixtures/readme4.txt"),
      cancelDuringTransfer,
      createGzip(),
      createWriteStream("work/aborted.txt.gz"),
      { signal: controller.signal },
    );
  } catch (error: unknown) {
    // 여러 스트림이 함께 취소되면 AbortError 대신 ABORT_ERR 코드가 붙은 오류로 묶일 수 있다.
    if (
      error instanceof Error &&
      (error.name === "AbortError" ||
        ("code" in error && error.code === "ABORT_ERR"))
    ) {
      // 취소로 남은 출력 파일은 완성된 압축 파일이 아니다.
      console.log("pipeline 취소 확인: ABORT_ERR");
      return;
    }
    throw error;
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
