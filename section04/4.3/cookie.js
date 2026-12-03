const { createServer } = require("node:http");

createServer((req, res) => {
  // Cookie는 브라우저가 보낸 요청 헤더이다. 첫 요청에 없을 수 있다.
  const received =
    req.headers.cookie
      ?.split(";")
      .some((item) => item.trim() === "mycookie=test") ?? false;
  console.log("mycookie 수신:", received);

  // Set-Cookie는 브라우저에 이 값을 저장하도록 요청하는 응답 헤더이다.
  res.setHeader("Set-Cookie", "mycookie=test; Path=/; HttpOnly; SameSite=Lax");
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(received ? "Hello Cookie (쿠키 수신)" : "Hello Cookie (쿠키 발급)");
}).listen(8083, "127.0.0.1", () => console.log("http://127.0.0.1:8083"));
