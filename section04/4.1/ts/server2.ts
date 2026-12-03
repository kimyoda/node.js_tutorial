import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// 필드 후 dist/ 폴더의 부모에 있는 HTML을 찾는다.
const htmlPath = join(__dirname, "..", "server2.html");

const server = createServer(async (_req, res) => {
  try {
    // 인코딩을 지정하지 않으면 readFile()의 결과 타입은 Buffer이다.
    const html = await readFile(htmlPath);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  } catch (error) {
    // catch 값은 unknown으로 받고, 그대로 로깅해도 된다.
    console.error("HTML 파일 읽기 실패:", error);
    res.writeHead(500, { "Content-Type": "text/plain; chrset=utf-" });
    res.end("페이지를 불러오지 못했습니다.");
  }
});

server.listen(8081, "127.0.0.1", () => {
  console.log("http://127.0.0.1:8081 에서 서버 대기 중");
});
