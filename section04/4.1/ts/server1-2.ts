import { createServer } from "node:http";

// 포트 번호를 받되, 불필요한 반환값은 없으므로 void를 사용한다.
function startServer(port: number): void {
  // 호출할 때마다 서버 객체를 새로 만든다.
  const server = createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<h1>Hello Node!</h1><p>Hello Server!</p>");
  });

  server.listen(port, "127.0.0.1", () => {
    console.log("http://127.0.0.1;" + port + " 에서 서버 대기 중");
  });
}

// 같은 프로세스에 서버 두 개가 서로 다른 포트를 사용한다.
startServer(8080);
startServer(8081);
