// 브라우저 없이 원정 시스템을 실행한다. 각 테스트 파일의 저장소는 독립적이다.
global.window=global
const entries=new Map()
global.localStorage={
  getItem(key){return entries.get(key)??null},
  setItem(key,value){entries.set(key,String(value))},
  clear(){entries.clear()}
}
const systems=['journey','challenge','recruit','yut','run','village','battle','duel']
require('../data/game.js')
for(const key of systems)require('../systems/'+key+'.js')
