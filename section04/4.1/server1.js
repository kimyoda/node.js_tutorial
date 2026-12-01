const { createServer } = require("node:http");

const server = createServer((_req, res) => {
  // 200은 성공을 뜻하고, Content-Type은 본문을 HTML로 해석하도록 알려준다
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.write("<h1>Hello Node!</h1>"); // 응답 본문의 첫 부분을 씁니다.
  res.end("<p>Hello Server!</p>"); // 마지막 부분을 보내고 응답을 마친다.
});

// 이 컴퓨터에서만 8080번 포트로 접근할 수 있도록 한다.
server.listen(8080, "127.0.0.1", () => {
  console.log("http://127.0.0.1:8080 에서 서버 대기 중");
});
