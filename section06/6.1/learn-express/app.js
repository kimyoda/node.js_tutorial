const express = require("express");
const { join } = require("node:path");

// Express 애플리케이션을 만듬. 아직 서버가 요청을 밟기 시작한 것은 아니다
const app = express();

// 환경 변수는 문자열이므로 포트 번호로 변환하고 범위를 확인
const port = Number(process.env.PORT ?? "3000");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT는 1~65535 사이의 정수여야 한다.");
}
app.set("port", port);

// js/ 또는 dist/의 부모에 있는 index.html을 가리키는 절대 경로이다.
const indexPath = join(__dirname, "..", "index.html");

// GET / 요청에만 이 콜백을 실행한다. _req는 이번 예제에 사용하지 않는다.
app.get("/", (_req, res) => {
  // 텍스트 응답을 실습할 때 아래 줄을 res.send('Hello, Express')로 바꿔야 한다.
  res.sendFile(indexPath);
});

// 같은 컴퓨터에 접속할 수 있도록 127.0.0.1 서버를 연다
const server = app.listen(port, "127.0.0.1", () => {
  // 라우트를 등록할 때와 달리, 인자 하나만 주면 Express 설정값을 읽는다.
  const listeningPort = app.get("port");
  console.log("http://127.0.0.1:" + listeningPort + "에서 대기 중");
});

server.on("error", (error) => {
  // 이미 쓰고 있는 포트 등으로 서버를 열지 못하면 오류를 출력한다
  console.error("서버 시작 실패:", error.message);
  process.exitCode = 1;
});
