const { EventEmitter } = require("node:events");

const events = new EventEmitter();
const print = (message) => () => console.log(message);

// addListener()와 on()은 같은 역할을 한다.
events.addListener("event1", print("이벤트 1"));
events.on("event2", print("이벤트 2: 첫 번째 리스너"));
events.on("event2", print("이벤트 2: 두 번째 리스너"));

// once()의 리스너는 첫 emit()에서 실행되고 자동으로 제거된다
events.once("event3", print("이벤트 3: 한 번만 실행"));
events.emit("event1");
events.emit("event2"); // 등록 순서대로 동기 실행된다.
events.emit("event3");
events.emit("event3"); // 이미 제거되었으므로 출력이 없다

events.on("event4", print("이벤트 4"));
events.removeAllListeners("event4"); // 이 이벤트 리스너만 모두 제거한다
events.emit("event4");

const printEvent5 = print("이벤트 5");
events.on("event5", printEvent5);
events.removeListener("event5", printEvent5); // off()와 같고 같은 함수 참조가 필요하다.
events.emit("event5");

console.log("event2 리스너 수:", events.listenerCount("event2"));
