// CommonJS 공개 값으로 함수 자체를 내보낸다
// require('./js/index.js')의 반환값을 바로 호출할 수 있다
module.exports = function helloPackage() {
  return "hello package";
};
