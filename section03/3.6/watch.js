const { watch } = require("node:fs");

const target = "fixtures/target.txt";

// 다른 터미널에서 target.txt를 수정해 change/rename 알림을 관찰
const watcher = watch(target, { encoding: "utf8" }, (eventType, filename) => {
  // 운영체제에 따라 파일 이름이 null일 수 있고 같은 변경이 여러 분 통지될 수 있음
  console.log(eventType, filename ?? "(파일명 미제공)");
});

watcher.on("error", (error) => {
  console.error("감시 실패:", error.message);
  watcher.close();
  process.exitCode = 1;
});

// 파일 감시는 자동으로 종료되지 않음
console.log("감시 중:", target, "- 종료: Ctrl+C");
