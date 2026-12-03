import { createServer } from "node:http";

const server = createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<p>Hello Node!</p><p>Hello Server!</p>");
});

// 서버가 포트를 열고 대기 상태가 되면 실행된다.
server.on("listening", () => {
  console.log("http://127.0.0.1:8080 에서 서버 대기 중");
});

// 포트 충돌처럼 서버 자체에 발생하는 오류를 처리한다.
server.on("error", (error: Error) => {
  console.error("서버 오류", error.message);
  process.exitCode = 1;
});

// 이벤트를 연결한 다음 서버를 시작한다
server.listen(8080, "127.0.0.1");
