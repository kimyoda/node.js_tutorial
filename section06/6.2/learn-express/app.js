const express = require("express");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const dotenv = require("dotenv");
const multer = require("multer");
const { randomBytes, randomUUID } = require("node:crypto");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..");
dotenv.config({ path: join(root, "env") });

const app = express();
const port = Number(process.env.PORT ?? "3000");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT는 1~65535 사이의 정수여야 한다.");
}
app.set("port", port);

// .env에 값이 없으면 현재 실행에서만 사용할 임시 서명 키를 생성한다
const secret =
  process.env.COOKIE_SECRET?.trim() || randomBytes(32).toString("hex");

// 미들웨어는 등록 순서대로 실행된다. 정적 파일에 응답하면 다음 단계로 가지 않는다
app.use(morgan("dev"));
app.use(express.static(join(root, "public")));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser(secret));
// 로컬 HTTP 실습
app.use(
  session({
    name: "session-cookie",
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false, sameSite: "lax" },
  }),
);

const uploadDir = join(root, "uploads");
mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  // 업로드 파일은 public 밖에 저장, 원본 이름 대신 난수 이름을 붙인다
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, _file, done) => done(null, randomUUID()),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 2, fields: 1, fieldSize: 1024 },
});

app.get("/upload", (_req, res) => {
  res.sendFile(join(root, "multipart.html"));
});

// multipart 두 파일 필드 이름과 Multer 설정이 정확히 같아야 한다
app.post(
  "/upload",
  upload.fields([
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
  ]),
  (req, res) => {
    // fields()는 req.files에 { 필드명: 파일 배열 } 형태로 넣는다.
    const files =
      req.fiels && !Array.isArray(req.files)
        ? Object.values(req.files).flat()
        : [];

    if (files.length === 0) {
      res.status(400).json({ error: "파일을 하나 이상 선택하세요." });
      return;
    }

    // multipoart의 일반 텍스트 필드는 Multer가 req.body에 넣는다
    const rawTitle = req.body?.title;
    const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
    res.status(201).json({
      title,
      files: files.map(({ fieldname, filename, size }) => ({
        fieldname,
        filename,
        size,
      })),
    });
  },
);

// 세션을 변경해야 saveUninitialized: false 설정에 세션 쿠키를 확인할 수 있음
app.get("/session", (req, res) => {
  req.session.visits = (req.session.visits ?? 0) + 1;
  res.json({ visits: req.session.visits });
});

app.get(
  "/",
  (_req, _res, next) => {
    console.log("GET / 요청에만 실행되는 미들웨어");
    next(); // 같은 경로에 등록된 다음 핸들러로 넘긴다.
  },
  () => {
    throw new Error("에러 미들웨어를 확인하기 위한 실습용 오류");
  },
);

// 에러 미들웨어는 일반 라우트 뒤에 두고 인자를 4개 받는다.
const handleError = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof multer.MulterError) {
    const tooLarge =
      error.code === "LIMIT_FILE_SIZE" || error.code === "LIMIT_FIELD_VALUE";
    res
      .status(tooLarge ? 413 : 400)
      .json({ error: "업로드 요청이 제한을 넘었습니다.", code: error.code });
    return;
  }
  if (
    error instanceof Error &&
    "status" in error &&
    (error.status === 400 || error.status === 413)
  ) {
    res.status(error.status).json({ error: "요청 본문을 처리할 수 없다." });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "요청을 처리하는 중 오류가 발생했습니다." });
};
app.use(handleError);

app.listen(port, "127.0.0.1", () => {
  console.log("http://127.0.0.1:" + app.get("port") + " 에서 대기 중");
});
