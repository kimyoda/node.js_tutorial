import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const publicDir = join(__dirname, "..", "public");
const maxBodyBytes = 16 * 1024;

// 주소로 파일 경로를 만들지 않고, 보낼 파일을 미리 정해 둔다.
const files = new Map<string, { path: string; type: string }>([
  [
    "/",
    {
      path: join(publicDir, "restFront.html"),
      type: "text/html; charset=utf-8",
    },
  ],
  [
    "/about",
    { path: join(publicDir, "about.html"), type: "text/html; charset=utf-8" },
  ],
  [
    "/restFront.css",
    { path: join(publicDir, "restFront.css"), type: "text/css; charset=utf-8" },
  ],
  [
    "/restFront.js",
    {
      path: join(__dirname, "restFront.js"),
      type: "text/javascript; charset=utf-8",
    },
  ],
]);

// id -> 이름을 메모링 ㅔ저장한다. 서버를 다시 켜면 초기화된다.
const users = new Map<string, string>();
let nextId = 1;

class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sendText(res: ServerResponse, status: number, body: string): void {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(body);
}

function sendUsers(res: ServerResponse): void {
  // Map을 일반 객체로 바꾼 뒤 JSON으로 응답한다.
  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(Object.fromEntries(users)));
}

async function readName(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;

  // 본문은 여러 조각으로 들어온다. 초과분은 읽되 메모리에 쌓지 않는다.
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size <= maxBodyBytes) {
      chunks.push(bytes);
    }
  }
  if (size > maxBodyBytes) {
    throw new HttpError(413, "요청 본문이 너무 큽니다.");
  }

  // 바이트를 합친 뒤 디코딩해야 조각 사이에 걸친 한글도 제대로 읽힌다.
  let data: unknown;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "올바른 JSON을 보내주세요.");
  }

  // 외부 입력은 실제 값의 형태를 확인한 뒤 사용한다
  if (
    !data ||
    typeof data !== "object" ||
    !("name" in data) ||
    typeof data.name !== "string"
  ) {
    throw new HttpError(400, "name은 문자열이어야 한다.");
  }
  const name = data.name.trim();
  if (!name || name.length > 50) {
    throw new HttpError(400, "이름은 1~50자여야 한다.");
  }
  return name;
}

const server = createServer(async (req, res) => {
  try {
    // 쿼리 문자열은 제외하고 메서드와 경로만 비교한다
    const method = req.method;
    const path = new URL(req.url ?? "/", "http://localhost").pathname;

    if (method === "GET") {
      if (path === "/users") {
        return sendUsers(res);
      }

      const file = files.get(path);
      if (file) {
        const body = await readFile(file.path);
        res.writeHead(200, { "Content-Type": file.type });
        res.end(body);
        return;
      }
    }

    if (method === "POST" && path === "/user") {
      const name = await readName(req);
      users.set(String(nextId++), name);
      return sendText(res, 201, "등록 성공");
    }

    // /user/:id에서 숫자 ID만 추출한다.
    const id = /^\/user\/([1-9][0-9]*)$/.exec(path)?.[1];
    if (id && (method === "PUT" || method === "DELETE")) {
      if (method === "PUT") {
        const name = await readName(req);
        // 본문을 읽는 동안 해당 사용자가 삭제됐을 수도 있습니다.
        if (!users.has(id)) {
          return sendText(res, 404, "사용자를 찾을 수 없습니다.");
        }
        users.set(id, name);
      } else {
        users.delete(id);
      }
      return sendUsers(res);
    }

    sendText(res, 404, "요청 경로를 찾을 수 없습니다.");
  } catch (error: unknown) {
    if (res.destroyed) {
      return; // 요청 도중 연결이 끊기면 응답할 수 없음
    }

    if (error instanceof HttpError) {
      return sendText(res, error.status, error.message);
    }
    console.error("요청 처리 오류:", error);
    sendText(res, 500, "서버에서 요청을 처리하지 못했습니다.");
  }
});

server.listen(8082, "127.0.0.1", () => {
  console.log("http://127.0.0.1:8082 에서 서버 대기 중");
});
