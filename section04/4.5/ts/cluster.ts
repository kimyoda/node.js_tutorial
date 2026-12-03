import cluster from "node:cluster";
import { createServer } from "node:http";
import { availableParallelism } from "node:os";

const port = 8086;
const host = "127.0.0.1";
const startupError = 2;

// 머신마다 CPU 개수가 달라 실습 워커는 최대 4개로 제한한다.
const workerCount = Math.min(availableParallelism(), 4);
const demoRestart = process.argv.includes("--demo-restart");

if (cluster.isPrimary) {
  console.log("Primary PID:", process.pid, "· 워커 수:", workerCount);
  let stopping = false;

  function stop(): void {
    if (stopping) {
      return;
    }
    stopping = true;
    // 정상 종료할 때 서버를 닫고 워커 연결을 정리한다.
    cluster.disconnect();
  }

  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);

  // 종료된 워커의 PID, 종료 코드, 시그널을 확인하고 필요하면 교체한다
  cluster.on("exit", (worker, code, signal) => {
    console.log(
      "워커 종료:",
      worker.process.pid,
      "· code:",
      code,
      "· signal:",
      signal,
    );
    if (stopping) {
      return;
    }
    if (code === startupError) {
      // 포트 충돌 등 시작 실패 때는 워커를 계속 만드는 대신 서버를 종료한다.
      process.exitCode = 1;
      stop();
      return;
    }
    if (!worker.exitedAfterDisconnect) {
      const replacement = cluster.fork();
      console.log("교체 워커 PID:", replacement.process.pid);
    }
  });

  if (demoRestart) {
    // 옵션을 켠 경우에만 준비된 첫 워커 하나에 종료 메시지를 한 번 보낸다.
    cluster.once("listening", (worker) => {
      setTimeout(() => {
        if (!stopping && worker.isConnected()) {
          worker.send("demo-exit");
        }
      }, 1000).unref();
    });
  }

  // fork()는 이 파일을 별도의 자식 프로세스로 실행한다.
  for (let i = 0; i < workerCount; i += 1) {
    cluster.fork();
  }
} else {
  // 각 워커는 별도 프로세스지만 클러스터를 통해 같은 포트를 사용한다.
  const server = createServer((_req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "X-Worker-Pid": String(process.pid),
    });
    res.end(
      "<h1>Node.js 클러스터</h1><p>응답 워커 PID: " + process.pid + "</p>",
    );
  });

  server.once("error", (error) => {
    console.error("워커 서버 오류:", error.message);
    process.exit(startupError);
  });

  if (demoRestart) {
    // 프로세스 간에 전달된 메시지는 값을 확인한 뒤 사용한다.
    process.on("message", (message) => {
      if (message === "demo-exit") {
        process.exit(1);
      }
    });
  }

  server.listen(port, host, () => {
    console.log("워커 준비:", process.pid, `· http://${host}:${port}`);
  });
}
