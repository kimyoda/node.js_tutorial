import { createServer } from "node:http";

// createServer()의 선언으로부터 요청과 응답의 타입이 자동 추론된다.
const server = createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.write("<h1>Hello Node!</h1>"); // HTML 본문의 첫 부분을 씁니다.
  res.end("<p>Hello Server!</p>"); // 마지막 부분을 보내고 응답을 마친다.
});

// 콜백은 포트가 열리고 서버가 요청을 받을 준비를 마치면 실행된다.
server.listen(8080, "127.0.0.1", () => {
  console.log("http://127.0.0.1:8080 에서 서버 대기 중");
});
