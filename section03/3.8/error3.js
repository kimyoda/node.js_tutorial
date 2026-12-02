const { mkdtempSync } = require("node:fs");
const { rmdir, unlink } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

// 방금 만든 빈 임시 폴더 안의 경로만 사용해 삭제 실패를 재현한다
const folder = mkdtempSync(join(tmpdir(), "node-error3-"));
const missingFile = join(folder, "missing.txt");

unlink(missingFile)
  .catch((error) => {
    // Promise 방식은 삭제 실패를 거부(reject)로 전달한다
    const detail =
      error instanceof Error && "code" in error ? error.code : error;
    console.log("Promise에 처리한 파일 오류:", detail);
  })
  .finally(() => rmdir(folder)) // 성공 여부와 무관하게 실습용 빈 폴더를 정리
  .catch((error) => {
    console.error("임시 폴더 정리 실패:", error);
    process.exitCode = 1;
  });

console.log("삭제 요청을 보낸 뒤 다음 코드 실행");
