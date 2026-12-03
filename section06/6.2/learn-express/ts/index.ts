// 인자를 받지 않고 문자열을 반환하는 패키지 함수이다.
function helloPackage(): string {
  return "hello package";
}

// CommonJS에 require()가 함수 자체를 반환하는 원본 구조를 유지한다.
export = helloPackage;
