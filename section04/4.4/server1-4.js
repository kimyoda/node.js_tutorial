const { createServer } = require("node:http2");
const { loadTlsOptions } = require("./tls-options");

// HTTPS는 TLS로 연결을 암호화한다. 예제의 HTTP 버전은 1.1이다.
createServer(loadTlsOptions(), (_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h1>Node.js 서버</h1><p>HTTPS · HTTP/1.1</p>");
}).listen(8444, "127.0.0.1", () => console.log("https://127.0.0.1:8444"));
