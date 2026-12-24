// 브라우저 없이 원정 시스템을 실행한다. 각 테스트 파일의 저장소는 독립적이다.
global.window=global
const entries=new Map()
global.localStorage={
  getItem(key){return entries.get(key)??null},
  setItem(key,value){entries.set(key,String(value))},
  clear(){entries.clear()}
}
const systems=['matchup','rivals','journey','challenge','formation','recruit','yut','vault','run','village','tactics','skills','arts','battle','duel']
require('../data/game.js')
require('../data/jobs.js')
for(const key of systems)require('../systems/'+key+'.js')

// 세 직업의 상호작용과 기존 저장을 검증하는 테스트 전용 편성.
function trio(stage=3){
  const s=Run.fresh()
  s.stage=stage
  for(const id of ['hwarang','dosa','mudang'])Run.recruit(s,id)
  return s
}
module.exports={trio}
