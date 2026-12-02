// 항상 throw하는 함수는 정상적으로 반환되지 않으므로 never이다.
function failInTimer(): never {
  console.log("타이머 롤백 실행");
  throw new Error("처리하지 않은 실습용 예외");
}

// 실행할 콜백 내부에 예외를 잡지 않아 이 프로세스가 종료된다
setTimeout(failInTimer, 100);

export {}; // 다른 TS 예제와 전역 이름이 겹치지 않게 모듈로 취급한다.
