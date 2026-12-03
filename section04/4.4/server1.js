const { createServer } = require("node:http");

// 비교 기준: TLS를 사용하지 않는 일반 HTTP/1.1 서버
createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h1>Node.js 서버</h1><p>HTTP/1.1</p>");
}).listen(8080, "127.0.0.1", () => console.log("http://127.0.0.1:8080"));
