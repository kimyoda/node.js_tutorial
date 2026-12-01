import { readdir, rmdir, unlink } from "node:fs";

const folder = "work/fs-callback";

function fail(error: Error): void {
  console.error(error.message);
  process.exitCode = 1;
}

readdir(folder, (readError, names) => {
  if (readError) {
    return fail(readError);
  }
  console.log("폴더 내용:", names);

  // fsCreate 예제가 만든 파일 하나만 지운다
  unlink(folder + "/newfile.js", (unlinkError) => {
    if (unlinkError) {
      return fail(unlinkError);
    }

    // rmdir은 폴더가 비어 있을 때만 성공. 다른 파일은 삭제하지 않음
    rmdir(folder, (rmdirError) => {
      if (rmdirError) {
        return fail(rmdirError);
      }
      console.log("실습 폴더 삭제 완료:", folder);
    });
  });
});
