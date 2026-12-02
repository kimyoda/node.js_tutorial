const { pbkdf2 } = require("node:crypto");
const { performance } = require("node:perf_hooks");

const startedAt = performance.now();

for (let index = 1; index <= 8; index += 1) {
  // 비동기 pbkdf2는 libuv 스레드풀에 작업을 맡긴다
  // 고정 비밀번호와 salt는 시간 측정용 예시, 실제 인증에 사용하지 않음
  pbkdf2("demo-password", "demo-salt", 250000, 64, "sha512", (error) => {
    if (error) {
      console.error(index + "번 실패:", error.message);
      process.exitCode = 1;
      return;
    }
    // 작업별 순수 계산이 아닌, 같은 시작점에서 완료까지 걸릴 시간
    console.log(
      index + "번 완료:",
      Math.round(performance.now() - startedAt),
      "ms",
    );
  });
}

// 완료 순서와 시간 간격은 CPU, 동시 작업 수, UV_THREADPOOL_SIZE 등에 따라 달라진다
