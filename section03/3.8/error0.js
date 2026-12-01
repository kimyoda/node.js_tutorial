const failInTimer = () => {
  console.log("타이머 롤백 실행");
  // 롤백에서 발생한 예외를 아무도 처리하지 않아 이 프로세스가 종료된다
  throw new Error("처리하지 않은 실습용 예외");
};

setTimeout(failInTimer, 100);
