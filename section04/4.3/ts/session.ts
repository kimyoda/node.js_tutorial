import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import {
  parseCookies,
  readName,
  sendText,
  sendForm,
  redirectWithCookie,
  ttlSeconds,
} from "./cookie-utils";

type Session = { name: string; expiresAt: number };

const sessions = new Map<string, Session>();

// 메모리에 만료된 항목을 정리한다. unref()로 서버 종료를 방해하지 않는다
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (session.expiresAt <= now) {
      sessions.delete(id);
    }
  }
}, 60_000).unref();

createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const path = new URL(req.url ?? "/", "http://localhost").pathname;
    const id = parseCookies(req.headers.cookie).get("session");

    if (req.method === "POST" && path === "/login") {
      const name = await readName(req);
      if (!name || name.length > 50) {
        return sendText(res, 400, "이름을 1~50자로 입력하세요.");
      }
      if (id) {
        return sessions.delete(id);
      }
      // 이름과 만료 시각은 서버에만 저장, 브라우저에 무작위 ID만 보낸다.
      const newId = randomUUID();
      sessions.set(newId, { name, expiresAt: Date.now() + ttlSeconds * 1000 });
      return redirectWithCookie(res, "session", newId);
    }
    if (req.method === "GET" && path === "/") {
      const session = id ? sessions.get(id) : undefined;
      if (session && session.expiresAt > Date.now()) {
        return sendText(res, 200, session.name + "님 안녕하세요");
      }
      if (id) {
        sessions.delete(id);
      }
      return await sendForm(res);
    }
    sendText(res, 404, "경로를 찾을 수 없습니다.");
  } catch (error) {
    console.error("요청 처리 실패:", error);
    if (!res.destroyed) {
      sendText(res, 500, "요청을 처리하지 못했습니다.");
    }
  }
}).listen(8085, "127.0.0.1", () => console.log("http://127.0.0.1:8085"));
