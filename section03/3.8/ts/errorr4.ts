import process from "node:process";

// 동작을 보여주는 실습. 이 이벤트를 서비스 복구용으로 쓰지 않는다
process.on("uncaughtException", (error: Error) => {
  console.error("프로세스까지 올라온 에외:", error.message);
  process.exitCode = 1; // 즉시 종료하지 않고 최종 종료 코드를 지정한다.
});

setTimeout(() => {
  throw new Error("처리하지 않은 실습용 예외");
}, 100);

setTimeout(() => {
  // 리스너가 기본 즉시 종료 동작을 바꿔 이미 예약된 콜백이 실행된다.
  console.log("뒤에 예약한 콜백 실행");
}, 200);
