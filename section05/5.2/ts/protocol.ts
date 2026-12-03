import { isBuiltin } from "node:module";

// fs와 node:fs는 Node.js 내장 모듈을 가리킨다
const moduleIds = ["fs", "express", "node:fs"] as const;

for (const id of moduleIds) {
  try {
    // require.resolve()는 모듈을 실행하지 않고 식별자 또는 파일 경로를 찾는다.
    const resolved = require.resolve(id);
    const kind = isBuiltin(id) ? "내장 모듈" : "외부 패키지";
    console.log(id + " -> " + resolved + " (" + kind + ")");
  } catch (error: unknown) {
    // catch 값 형태를 확인한 뒤 code를 읽는다.
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "MODULE_NOT_FOUND"
    ) {
      console.error(id + "를 찾을 수 없습니다. 먼저 npm install을 실행하세요.");
      process.exitCode = 1;
    } else {
      throw error;
    }
  }
}
