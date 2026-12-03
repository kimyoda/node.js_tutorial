import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";

// IncomingMessage는 요청, ServerResponse는 응답을 나타내는 타입
const server = createServer(
  (req: IncomingMessage, res: ServerResponse): void => {
    // 여기서 응답을 작성할 수 있음. 예: res.end('Hello!');
  },
);

// 이 예제는 생성까지만 하다. listen()을 호출하지 않아 바로 종료된다.
