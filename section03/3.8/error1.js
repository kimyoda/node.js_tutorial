let round = 0;

const timer = setInterval(() => {
  round += 1;

  // 나중에 실행되는 콜백 안에 try/catch로 둔다
  try {
    if (round === 1) {
      throw new Error("첫 번째 실행에 예외 발생");
    }
    console.log("두 번째 실행은 정상처리");
  } catch (error) {
    console.error("콜백에서 처리한 예외:", error.message);
  }

  // 예외를 잡으면 다들 실행까지 이어진다.
  if (round === 2) {
    clearInterval(timer);
  }
}, 100);
