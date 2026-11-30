import { createReadStream, createWriteStream } from "node:fs";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";

async function main(): Promise<void> {
  // pipeline은 스트림들을 연결. 작업 중 오류는 Promise rejection으로 전달
  await pipeline(
    createReadStream("fixtures/readme4.txt"),
    createGzip(),
    createWriteStream("work/pipeline.txt.gz"),
  );
  console.log("pipeline 완료: work/pipeline.txt.gz");
}

main().catch((error: unknown) => {
  console.error("pipeline 실패:", error);
  process.exitCode = 1;
});
