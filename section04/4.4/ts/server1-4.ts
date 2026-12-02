import { createSecureServer } from "node:http2";
import { loadTlsOptions } from "./tls-options";

// HTTPS는 HTTP/2(h2)를 사용한다. HTTP/1.1 콜백은 켜지 않는다.
createSecureServer(loadTlsOptions(), (_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h1>Node.js 서버</h1><p>HTTPS · HTTP/1.1</p>");
}).listen(8444, "127.0.0.1", () => console.log("https://127.0.0.1:8444"));
