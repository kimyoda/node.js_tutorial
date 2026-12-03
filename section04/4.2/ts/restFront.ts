type UserList = Record<string, string>;

function init(): void {
  const form = document.getElementById("form");
  const input = document.getElementById("username");
  const list = document.getElementById("list");
  const status = document.getElementById("status");

  // HTML 요소가 존재하고 예상한 종류인지 확인
  if (
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLInputElement) ||
    !list ||
    !status
  ) {
    throw new Error("화면을 구성할 HTML 요소가 없습니다.");
  }

  async function request(
    path: string,
    options?: RequestInit,
  ): Promise<Response> {
    const response = await fetch(path, options);
    // fetch()는 HTTP 4xx, 5xx 응답만으로는 예외를 던지지 않는다
    if (!response.ok) {
      throw new Error(await response.text());
    }
    return response;
  }

  function nameRequest(method: "POST" | "PUT", name: string): RequestInit {
    return {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    };
  }

  const run = async (action: () => Promise<void>): Promise<void> => {
    status.textContent = "";
    try {
      await action();
    } catch (error) {
      status.textContent =
        error instanceof Error ? error.message : "요청에 실패했습니다.";
    }
  };

  function createUserRow(id: string, name: string) {
    const row = document.createElement("div");
    const label = document.createElement("span");
    // 사용자 입력을 HTML로 해석하지 않고 문자열 그대로 표시한다.
    label.textContent = name;

    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "수정";
    edit.addEventListener("click", () => {
      const nextName = window.prompt("바꿀 이름을 입력하세요.", name)?.trim();
      if (!nextName) {
        return;
      }
      void run(async () => {
        await request(
          "/user/" + encodeURIComponent(id),
          nameRequest("PUT", nextName),
        );
        await loadUsers();
      });
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "삭제";
    remove.addEventListener("click", () => {
      void run(async () => {
        await request("/user/" + encodeURIComponent(id), { method: "DELETE" });
        await loadUsers();
      });
    });

    row.append(label, edit, remove);
    return row;
  }

  const loadUsers = async (): Promise<void> => {
    const response = await request("/users");
    // 서버가 보내는 id → 이름 객체를 행으로 바꿔 목록을 교체합니다.
    const users: UserList = await response.json();
    const rows = Object.entries(users).map(([id, name]) =>
      createUserRow(id, name),
    );
    list.replaceChildren(...rows);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // 브라우저 기본 폼 제출과 새로고침을 막는다.
    const name = input.value.trim();
    if (!name) {
      status.textContent = "이름을 입력하세요.";
      return;
    }

    void run(async () => {
      await request("/user", nameRequest("POST", name));
      form.reset(); // 등록이 성공한 뒤에만 입력을 비웁니다.
      await loadUsers();
    });
  });

  void run(loadUsers); // 페이지를 열면 현재 목록을 가져옵니다.
}

init();

export {};
