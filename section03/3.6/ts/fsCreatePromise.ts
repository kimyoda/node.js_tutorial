import { constants } from "node:fs";
import { access, mkdir, open, rename } from "node:fs/promises";

const folder = "work/fs-promise";

async function main(): Promise<void> {
  try {
    await mkdir(folder);
  } catch (error: unknown) {
    // 코드가 붙은 오류인지 먼저 확인
    if (error instanceof Error && "code" in error && error.code === "EEXIST") {
      console.log("이미 실습 폴더가 있습니다:", folder);
      return;
    }
    throw error;
  }
  // access는 현재 접근 상태를 확인할 뿐, 이후 작업의 성공을 보장하지 않음
  await access(folder, constants.F_OK | constants.R_OK | constants.W_OK);
  const original = folder + "/file.js";

  // Promise 버전의 open은 숫자 fd가 아닌 FileHandle 객체를 반환
  const file = await open(original, "wx");
  await file.close();
  await rename(original, folder + "/newfile.js");
  console.log("파일 생성 및 이름 변경:", folder + "/newfile.js");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
