import { access, close, constants, mkdir, open, rename } from "node:fs";

const folder = "work/fs-callback";
const original = folder + "/file.js";
const renamed = folder + "/newfile.js";

function fail(error: Error): void {
  console.error(error.message);
  process.exitCode = 1;
}

// mkdir를 먼저 시도. access 결과만으로 폴더를 만들 수 있다고 단정하지 않음
mkdir(folder, (mkdirError) => {
  if (mkdirError) {
    if (mkdirError.code === "EEXIST") {
      console.log("이미 실습 폴더가 있습니다:", folder);
      return;
    }
    return fail(mkdirError);
  }

  // F_OK, R_OK, W_OK를 비트 OR로 합쳐 현재 상태를 확인
  access(
    folder,
    constants.F_OK | constants.R_OK | constants.W_OK,
    (accessError) => {
      if (accessError) {
        return fail(accessError);
      }
      // ws는 파일이 없어야 생성한다. 숫자 fd는 사용후 닫는다
      open(original, "wx", (openError, descriptor) => {
        if (openError) {
          return fail(openError);
        }
        close(descriptor, (closeError) => {
          if (closeError) {
            return fail(closeError);
          }
          rename(original, renamed, (renameError) => {
            if (renameError) {
              return fail(renameError);
            }
            console.log("파일 생성 및 이름 변경:", renamed);
          });
        });
      });
    },
  );
});
