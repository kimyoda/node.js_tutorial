const { createServer } = require("node:http");

// 요청이 들어오면 req를 읽고, res로 응답을 보낸다
const server = createServer((req, res) => {
  // 여기서 응답을 작성할 수 있음. 예: res.end('Hello!');
});

// 서버 객체를 만드는 것만으로는 포트가 열리지 않는다.
// 실제로 요청을 받는 코드는 server1.js의 server.listen()을 확인.
