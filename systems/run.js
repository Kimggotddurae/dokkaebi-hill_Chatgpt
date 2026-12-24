// 원정과 도전의 저장, 동료 성장, 승패 및 이전 버전 변환.
window.Run=(()=>{
  const level=p=>1+Math.floor(p.xp/3)
  const baseHP=(p,base=DB.heroes[p.id][2])=>base*(1+.17*(level(p)-1)+(level(p)>=3?.14:0))
  const maxHP=(p,scale)=>Math.round(baseHP(p)*scale*(1+.25*(p.armor||0)))
  const health=p=>maxHP(p,Recruit.scale(p))
  // 최초 등급 저장은 배율 필드가 없었다. 부상 정도를 새 최대 체력에 맞추고 쓰러진 동료는 0으로 둔다.
  function syncGradeStep(s){
    const before=s.gradeStep??4.55
    if(before===Recruit.step)return
    for(const p of Formation.all(s)){
      const previous=maxHP(p,before**Recruit.detail(p.grade).rank)
      const next=health(p)
      p.hp=p.hp>0?Math.max(1,Math.round(next*Math.min(1,p.hp/previous))):0
    }
    s.gradeStep=Recruit.step
  }
  const power=(s,p)=>Math.round(DB.heroes[p.id][3]*(1+.19*(level(p)-1)+(level(p)>=3?.17:0))*
    (s.relics.includes('scroll')?1.2:1)*Recruit.scale(p)*(1+.25*(s.weapon||0)))
  const luck=s=>s.luck+(s.relics.includes('bell')?12:0)
  const crit=s=>Math.min(55,10+luck(s))
  const names=p=>DB.heroes[p.id][+(level(p)>=3)]
  function improve(p,patch){
    const old=health(p)
    Object.assign(p,patch)
    p.hp=Math.min(health(p),p.hp+health(p)-old)
  }
  const grow=(p,xp)=>improve(p,{xp:p.xp+xp})
  function recruit(s,id,grade='F'){
    const p={id,grade,armor:s.armor,xp:Math.floor((s.stage-1)*.95)}
    p.hp=health(p);return Formation.add(s,p)
  }
  const available=s=>Object.keys(DB.heroes).filter(id=>!Formation.all(s).some(p=>p.id===id))
  function fresh(day=''){
    const best=Challenge.best(day)
    // 처음에는 빈 원정대다. 첫 동료도 다른 동료처럼 무료 윷뽑기로 합류한다.
    return {version:3,gradeStep:Recruit.step,stage:1,lives:3,gold:120,vault:Vault.empty(),luck:5,party:[],reserve:[],report:'',relics:day?[Challenge.dailyGift(day)]:[],
      throws:[],freeDraw:true,receipt:null,draft:[],status:'ready',stock:[],kill:0,auto:false,
      day,best,target:best,rolls:{},access:false,arrival:false,weapon:0,armor:0}
  }
  const save=s=>Challenge.set(Challenge.key(s.day),{...s,auto:false})
  function load(day=''){
    const s=Challenge.get(Challenge.key(day))
    // 예전의 미사용 후보 지명은 버리고 무료권, 영입 영수증 및 다른 추첨 순서는 보존한다.
    const hadInvite=s&&(Object.hasOwn(s,'invite')||(s.rolls&&Object.hasOwn(s.rolls,'invite')))
    if(hadInvite)delete s.invite
    if(s?.rolls)delete s.rolls.invite
    if(s?.version===3&&s.day===day){
      s.vault=Vault.restore(s.vault)
      const legacy=!Array.isArray(s.reserve)
      Formation.restore(s)
      syncGradeStep(s)
      s.report=typeof s.report==='string'&&/^[가-힣0-9 ·]{1,50}$/.test(s.report)?s.report:''
      s.best=Math.max(s.best,Challenge.best(day))
      if(legacy||hadInvite)save(s)
      return s
    }
    if(!day&&[1,2].includes(s?.version)){
      const {spins,board,locks,...progress}=s
      const upgraded={...fresh(),...progress,version:3,gradeStep:Recruit.step,vault:Vault.empty(),gold:s.gold+([0,0,20,60][spins]||0),auto:false}
      for(const p of upgraded.party){
        p.grade=p.grade||'F'
        // 이전 화랑의 기본 체력은 154였다. 당시 체력 비율만 새 등급에 맞춰 옮긴다.
        const oldMax=Math.round(baseHP(p,p.id==='hwarang'?154:undefined))
        p.hp=Math.min(health(p),Math.ceil(health(p)*p.hp/oldMax))
      }
      if(upgraded.status==='won'){
        upgraded.status='ready';upgraded.stage=11;upgraded.arrival=true
      }
      upgraded.access=upgraded.stage>1&&upgraded.status==='ready'
      Formation.restore(upgraded)
      Challenge.record(upgraded);save(upgraded)
      return upgraded
    }
    return fresh(day)
  }
  function stock(s,channel='shop'){
    const rng=Challenge.rng(s,channel)
    const a=Object.keys(DB.relics).filter(k=>!s.relics.includes(k))
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  function finish(s,units,won){
    s.kill+=units.filter(u=>u.enemy&&u.hp<=0).length
    const gold=won?Journey.reward(s):0,promoted=[]
    const interest=Vault.settle(s,won)
    s.gold+=gold
    for(const [i,p] of s.party.entries()){
      p.hp=Math.max(0,Math.ceil(units[i].hp))
      const before=level(p)
      if(won)grow(p,1)
      if(level(p)>before)promoted.push(names(p))
      p.hp=won?Math.min(health(p),p.hp+Math.ceil(health(p)*(s.relics.includes('gourd')?.36:.18))):health(p)
    }
    s.throws=[];s.freeDraw=true;s.receipt=null;s.stock=[]
    s.access=won;s.arrival=won&&!s.auto
    let passed=false
    if(!won){s.auto=false;if(--s.lives===0)s.status='lost'}
    else{
      if(s.stage%2===0&&s.relics.length<5)s.draft=stock(s,'relic').slice(0,3)
      s.stage++
      passed=Challenge.record(s)
    }
    save(s);return {gold,interest,promoted,passed}
  }
  return {fresh,save,load,level,health,power,luck,crit,grow,improve,names,recruit,available,stock,finish}
})()
