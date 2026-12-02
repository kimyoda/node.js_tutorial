import { Server, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const formPath = join(__dirname, "..", "..", "public", "4.3", "cookie2.html");
export const ttlSeconds = 5 * 60;

export function parseCookies(header: string = ""): Map<string, string> {
  const cookies = new Map<string, string>();
  for (const part of header.split(";")) {
    const splitAt = part.indexOf("=");
    if (splitAt < 1) {
      continue;
    }
    const key = part.slice(0, splitAt).trim();

    // 깨진 URL 인코딩 값을 무시한다. 한 쿠키 때문에 요청 전체가 실패하지 않는다.
    try {
      if (key && !cookies.has(key)) {
        cookies.set(key, decodeURIComponent(part.slice(splitAt + 1).trim()));
      }
    } catch {
      continue;
    }
  }
  return cookies;
}

export async function readName(req: IncomingMessage): Promise<string> {
  // 플은 application/x-www-form-urlencoded로 전송된다
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size <= 4096) {
      chunks.push(bytes);
    }
  }
  if (size > 4096) {
    return ""; // 버퍼에 넣는 크기를 제한한다.
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
  return form.get("name")?.trim() ?? "";
}

export function sendText(
  res: ServerResponse,
  status: number,
  body: string,
): void {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(body);
}

export async function sendForm(res: ServerResponse): Promise<void> {
  const page = await readFile(formPath);
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(page);
}

export function redirectWithCookie(
  res: ServerResponse,
  key: string,
  value: string,
): void {
  // 303은 플 제출 후 브라우저가 GET /로 이동하게 합니다.
  // Secure는 로컬 HTTP 실습에서만 생략했다.
  const cookie =
    key +
    "=" +
    encodeURIComponent(value) +
    "; Max-Age=" +
    ttlSeconds +
    "; Path=/; HttpOnly; SameSite=Lax";
  res.writeHead(303, { Location: "/", "Set-Cookie": cookie });
  res.end();
}
