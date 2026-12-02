const { readdir, rmdir, unlink } = require("node:fs/promises");

const folder = "work/fs-promise";

async function main(): Promise<void> {
  // 각 단계가 성공한 경우에만 다음 단계로 넘어간다
  const names: string[] = await readdir(folder);
  console.log("폴더 내용:", names);

  // 재귀 삭제하지 않고 fsCreatePromise에 만든 파일 하나와 빈 폴더를 삭제한다
  await unlink(folder + "/newfile.js");
  await rmdir(folder);
  console.log("실습 폴더 삭제 완료:", folder);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
