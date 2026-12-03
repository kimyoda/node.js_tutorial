const { createServer } = require("node:http");
const {
  parseCookies,
  readName,
  sendText,
  sendForm,
  redirectWithCookie,
} = require("./cookie-utils");

createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const path = new URL(req.url ?? "/", "http://localhost").pathname;

    if (req.method === "POST" && path === "/login") {
      const name = await readName(req);
      if (!name || name.length > 50) {
        return sendText(res, 400, "이름을 1~50자로 입력하세요.");
      }
      // 예제는 이름 자체를 브라우저 쿠키로 보낸다. 사용자 인증이 아니다.
      return redirectWithCookie(res, "name", name);
    }
    if (req.method === "GET" && path === "/") {
      const name = parseCookies(req.headers.cookie).get("name");
      if (name) {
        return sendText(res, 200, name + "님 안녕하세요");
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
}).listen(8084, "127.0.0.1", () => console.log("http://127.0.0.1:8084"));
