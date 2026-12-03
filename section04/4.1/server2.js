const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");

// js/ 폴더의 부모에서 HTML을 찾는다. 실행한 터미널 위치와는 무관하다.
const htmlPath = join(__dirname, "..", "server2.html");

const server = createServer(async (_req, res) => {
  try {
    // 파일을 바이트(Buffer)로 읽어 응답 본문에 그대로 보냅니다.
    const html = await readFile(htmlPath);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  } catch (error) {
    // 자세한 오류는 로그에만 남기고, 브라우저에 일반 안내를 보낸다.
    console.error("HTML 파일 읽기 실패:", error);
    res.writeHead(500, { "Content-Type": "text/plain; chrset=utf-" });
    res.end("페이지를 불러오지 못했습니다.");
  }
});

server.listen(8081, "127.0.0.1", () => {
  console.log("http://127.0.0.1:8081 에서 서버 대기 중");
});
