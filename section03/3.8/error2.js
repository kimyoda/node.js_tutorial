const { mkdtempSync, rmdirSync, unlink } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

// 방금 만든 빈 임시 폴더 안의 경로만 사용해 삭제 실패를 재현한다
const folder = mkdtempSync(join(tmpdir(), "node-error2-"));
const missingFile = join(folder, "missing.txt");

unlink(missingFile, (error) => {
  // 콜백 방식의 fs API는 첫 번째 인자로 실패 정보를 전달한다.
  if (error) {
    console.error("콜백에서 처리한 파일 오류:", error.code ?? error.message);
  }

  rmdirSync(folder); // 실습용 빈 폴더만 정리한다.
});

console.log("삭제 요청을 보낸 뒤 다음 코드 실행");
