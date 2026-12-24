// 동의한 방문에서 발생한 게임 동작을 시트별 집계 행으로 바꾼다.
// 호출자가 동의를 철회할 때 이 객체도 버린다. 날짜, 전송, 저장은 여기서 처리하지 않는다.
window.GameCounters=(()=>{
  const mode=s=>s.day?'도전':'무한'
  const stage=s=>Math.min(51,Math.max(1,Math.floor(s.stage)))
  const hero=id=>DB.heroes[id]?.[0]
  const grade=id=>Recruit.detail(id).id
  const amount=n=>Math.min(1e15,Math.max(0,Math.round(n)))
  const reasons=['없음','전투 속도','난이도','뽑기','윷점','성장','반복','기타']
  const costs=['draw','toss','inn','hire','train','forge','shop']

  function create(add){
    let visited=false,started=false,metKing=false,partial=0,current=null
    // 방문, 활성 초, 첫 전투, 종료, 재도전, 첫 10고개 전투, 연속 전투, 전체 전투
    function visit(){
      if(visited)return
      visited=true
      add('Users',[1,0,0,0,0,0,0,0])
    }
    function seconds(n){
      if(!Number.isFinite(n)||n<=0)return
      partial+=n
      const whole=Math.floor(partial)
      partial-=whole
      if(whole)add('Users',[0,Math.min(86400,whole),0,0,0,0,0,0])
    }
    function retry(){add('Users',[0,0,0,0,1,0,0,0])}
    function money(s,gain,kind='',due=0,ended=false){
      if(!gain&&!due&&!ended)return
      if(due&&!costs.includes(kind))return
      const spent=costs.map(k=>k===kind?due:0)
      add('Economy',[mode(s),stage(s),gain,...spent,due,ended?s.gold:0,+ended])
    }
    function toss(s,manual,due){
      const last=Yut.last(s)
      if(!last)return
      let streak=0
      for(let i=s.throws.length-1;i>=0&&Yut.result(s.throws[i]).extra;i--)streak++
      const faces=Yut.order.map(i=>+(last===Yut.table[i]))
      add('Yut',[mode(s),Run.luck(s),1,+!!manual,+!manual,+(due>0),...faces,streak,+(streak===3)])
      money(s,0,'toss',due)
    }
    function draw(s,card,due){
      if(!card||!hero(card.id))return
      const upgraded=card.dup&&Recruit.detail(card.grade).rank>Recruit.detail(card.previous).rank
      add('Gacha',[mode(s),stage(s),hero(card.id),grade(card.grade),1,+(due===0),+(due>0),+card.dup,+upgraded])
      money(s,0,'draw',due)
    }
    function buy(s,tab,id,due,wasOwned){
      money(s,0,tab==='hire'&&wasOwned?'train':tab,due)
    }
    function start(s,battle,bonus={}){
      const auto=+!!s.auto
      add('Users',[0,0,+!started,0,0,+(!metKing&&s.stage===10),auto,1])
      started=true
      if(s.stage===10)metKing=true
      add('Stages',[mode(s),stage(s),1,0,0,0,auto,s.lives,s.party.length,s.weapon,s.armor,s.relics.length])
      money(s,bonus.gold||0)
      // 공격이 끝난 뒤 전달되는 체력과 비교해 보호막 및 초과 피해를 제외한다.
      const hp=new Map(battle.units.map(u=>[u,u.hp]))
      const team=new Map()
      for(const u of battle.units)if(!u.enemy){
        team.set(u,{dealt:0,taken:0,heal:0,shield:0,skills:0,death:null})
      }
      current={battle,hp,team}
    }
    function effect(type,{u,v,total},time){
      if(!current)return
      const {team,hp}=current,source=team.get(u),target=team.get(v)
      if(type==='hit'&&hp.has(v)){
        const loss=Math.max(0,hp.get(v)-v.hp)
        hp.set(v,v.hp)
        if(source)source.dealt+=loss
        if(target)target.taken+=loss
      }else if(type==='heal'&&hp.has(v)){
        // 매듭으로 살아난 경우에도 다음 타격의 기준 체력을 갱신한다.
        hp.set(v,v.hp)
        if(source&&target)source.heal+=total
      }else if(type==='guard'&&source)source.shield+=total
      else if(type==='skill'&&source)source.skills++
      else if(type==='death'&&target)target.death=time
    }
    function finish(s,battle,won,gold){
      if(!current||current.battle!==battle)return
      const {team}=current
      current=null
      const ended=!won&&s.lives===1
      const key=[mode(s),stage(s)]
      add('Stages',[...key,0,+won,+!won,amount(battle.time),0,0,0,0,0,0])
      if(ended)add('Users',[0,0,0,1,0,0,0,0])
      money(s,gold,'',0,ended)
      for(const [u,t] of team){
        add('Heroes',[...key,hero(u.id),grade(s.party[u.i].grade),1,+won,+(u.hp>0),
          amount(t.dealt),amount(t.taken),amount(t.heal),amount(t.shield),
          t.skills,amount(t.death??battle.time),u.level])
      }
    }
    function feedback(s,rating,reason){
      if(!Number.isInteger(rating)||rating<1||rating>4||!reasons.includes(reason))return
      add('Feedback',[mode(s),stage(s),rating,reason,1])
      return true
    }
    return {visit,seconds,toss,draw,buy,start,effect,finish,retry,feedback}
  }
  return {create}
})()
