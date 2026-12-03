import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type TlsOptions } from "node:tls";

export function loadTlsOptions(): TlsOptions {
  const folder = join(__dirname, "..", "..", "certs");
  // 로컬 인증서와 개인키를 서버에 전달. ZIP에는 개인키를 넣지 않는다.
  return {
    cert: readFileSync(join(folder, "localhost-cert.pem")),
    key: readFileSync(join(folder, "localhost-key.pem")),
  };
}

module.exports = { loadTlsOptions };
