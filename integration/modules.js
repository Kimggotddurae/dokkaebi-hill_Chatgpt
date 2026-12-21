// 설치 화면과 수신기 테스트가 같은 순서로 소스를 읽는다.
const receiverModules=['schema','settings','validation','sheets','web']
if(typeof module!=='undefined')module.exports=receiverModules
