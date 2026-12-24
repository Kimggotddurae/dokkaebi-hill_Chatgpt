// 초 단위 전투 시계. party와 같은 순서로 아군을 만들되, 진형 칸으로 배치와 차단을 판정한다.
window.Battle=class Battle {
  constructor(s,bonus={},emit=()=>{}){
    this.emit=emit;this.time=0;this.s=s;this.units=[];this.queue=[];this.bonus=bonus;this.revived=false
    this.report='';this.priority=0;this.counts={}
    this.rng=Challenge.battleRng(s)
    const boost=1+(bonus.attack||0)/100
    s.party.forEach((p,i)=>{
      const id=p.id,slot=Formation.slot(s,p),lane=slot%3,back=slot>=3
      const [,,,,,range,speed]=DB.heroes[id]
      const {hp:max,speed:tempo,...stats}=Tactics.hero(s,p)
      const physical=stats.physical*boost,magic=stats.magic*boost
      const power=stats.kind==='물리'?physical:magic
      const x=(back?55:126)+(lane===1?18:0),y=138+lane*37
      this.add({...stats,id,slot,lane,back,x,y,i,level:Run.level(p),enemy:false,hp:p.hp,max,
        shield:Math.round(max*((bonus.shield||0)+(this.has('jade')?25:0))/100),
        power,physical,magic,tempo,cd:100/tempo,range,speed,charge:this.has('bead')?1:0})
    })
    const foes=Journey.wave(s.stage)[1].split(' ')
    const slots=Tactics.deploy(foes)
    foes.forEach((id,i)=>{
      const stats=Journey.foe(s.stage,id)
      // 돌진을 예고한 첫 멧돼지는 언제나 가운데에서 출발한다.
      const slot=slots[i],lane=slot%3,back=slot>=3
      const y=138+lane*37
      const x=stats.boss?307:back?355:264
      this.add({...stats,...Tactics.foe(id),x,y,slot,lane,back,i:6+i,enemy:true,charge:stats.boss?1:0,
        rush:id==='boar',airborne:id==='ghost',landedUntil:0})
    })
  }
  has(k){return this.s.relics.includes(k)}
  add(u){
    this.units.push({shield:0,face:u.enemy?-1:1,wait:.14+u.i*.044,mode:'idle',wind:0,punch:0,hurt:0,death:0,scale:u.boss?1.83:1.08,...u})
  }
  targets(u,hostile=true){return this.units.filter(v=>v.hp>0&&(v.enemy!==u.enemy)===hostile)}
  after(t,fn){this.queue.push({t:this.time+t,fn})}
  note(u,v,text,priority){
    this.emit('tactic',{u,v,text})
    // 적의 호위와 기술도 전장에 표시하되, 원정대의 전투 기록은 아군만 집계한다.
    if(u.enemy)return
    const key=DB.heroes[u.id][0]+' · '+text
    const n=this.counts[key]=(this.counts[key]||0)+1
    if(priority>=this.priority){
      this.priority=priority
      this.report=key+(n>1?' '+n+'회':'')
    }
  }
  damage(u,v,power,special,options={}){
    if(v.hp<=0)return false
    if(!options.area&&!options.pierce&&v.back){
      const guard=this.targets(v,false).find(a=>a!==u&&a.id==='shield'&&a.slot===v.slot-3)
      if(guard){
        this.note(guard,v,'호위',3)
        v=guard
      }
    }
    // 첫 두 고개에서는 연속 빗나감 없이 모든 직업이 출발할 수 있다.
    const chance=Math.max(65,Math.min(100,u.accuracy-v.evade))
    if(this.s.stage>2&&!options.poison&&!options.sure&&chance<100&&this.rng()*100>=chance){
      this.emit('tactic',{u,v,text:'회피'})
      return false
    }
    // 호위로 바뀐 실제 피격자를 기준으로 상성과 부가 효과를 판정한다.
    options.onHit?.(v)
    const matchup=options.poison?1:MatchupBonus.multiplier(u,v)
    const crit=!u.enemy&&this.rng()*100<Run.crit(this.s)
    const armor=options.pierce?0:options.poison||u.kind==='마법'?v.resist:v.defense
    const bonus=u.id==='archer'&&v.id==='ghost'?1.4:1
    const total=Math.max(1,Math.round(power*bonus*matchup*(1-armor/100)*(.92+.16*this.rng())*(crit?(this.has('flower')?2.5:1.7):1)))
    const block=Math.min(total,v.shield)
    v.shield-=block;v.hp=Math.max(0,v.hp-total+block)
    v.hurt=crit?.16:.105
    this.emit('hit',{u,v,crit,total,block,special})
    if(!v.hp){
      v.poison=null
      if(!v.enemy&&!this.revived&&this.has('knot')){
        this.revived=true;v.hp=Math.ceil(v.max/2);this.emit('heal',{u,v,total:v.hp})
      }else{v.death=this.time;this.emit('death',{u,v})}
    }else if(!options.poison&&!v.enemy&&block<total)Skills.poison(this,u,v)
    return true
  }
  strike(u,v,special){
    const allies=this.targets(u,false),foes=this.targets(u)
    // 치유와 보호막은 준비 중 적이 쓰러져도 살아 있는 아군에게 적용한다.
    const support=special&&Skills.support(u.id)
    if(Skills.interrupt(this,u))return
    if(!v.hp||!Tactics.reachable(u,v)){
      if(support)v=u
      else if(special&&foes.length&&u.range>=100)v=Tactics.choose(u,foes,true)
      else return
    }
    u.punch=.2;u.charge=special?0:u.charge+1
    if(u.charmed){
      u.charmed=false
      const decoy=allies.find(a=>a!==u)
      if(decoy){
        this.emit('tactic',{u,v:u,text:'혼란'})
        this.emit('orb',{u,v:decoy,t:.15})
        this.after(.15,()=>this.damage(u,decoy,u.power,true,{sure:true}))
        return
      }
    }
    if(special){
      this.emit('skill',{u,v})
      Skills.cast(this,u,v,allies,foes)
    }else if(u.range>=100){
      const t=Math.max(.07,Math.abs(u.x-v.x)/300)
      this.emit('orb',{u,v,t})
      this.after(t,()=>this.damage(u,v,u.power,false))
    }else{
      this.emit('sweep',{u,v,light:true})
      this.damage(u,v,u.power,false)
    }
  }
  charge(u,dt){
    const foes=this.targets(u),line=foes.filter(a=>a.lane===u.lane)
    const lead=line.find(a=>!a.back)||line[0]||foes[0]
    if(!lead)return
    if(!u.aim){
      u.aim=lead;u.wind=.74
      this.emit('warning',{u,v:lead})
      this.emit('tactic',{u,v:u,text:'돌진!'})
    }
    u.wind=Math.max(0,u.wind-dt)
    if(u.wind>0)return
    u.mode='walk';u.sprint=true
    const speed=370*dt
    if(Tactics.dist(u,lead)>47){
      const d=Math.hypot(lead.x-u.x,lead.y-u.y)
      u.x+=speed*(lead.x-u.x)/d;u.y+=speed*(lead.y-u.y)/d
      return
    }
    u.rush=false;u.sprint=false;u.wait=.4
    const spear=line.find(a=>a.id==='spear'&&!a.back&&!a.stopped)
    if(spear){
      spear.stopped=true;spear.punch=.23;u.wait=1.3;u.hurt=.18
      this.emit('sweep',{u:spear,v:u})
      this.note(spear,u,'돌진 차단',5)
      if(spear.level>=3)this.damage(spear,u,spear.power*1.5,true,{sure:true})
    }else{
      u.punch=.22
      this.emit('sweep',{u,v:lead})
      for(const a of line.length?line:[lead])this.damage(u,a,u.power*1.42,true,{area:true,sure:true})
    }
  }
  tick(dt){
    if(this.done)return
    this.time+=dt
    const due=this.queue.filter(e=>e.t<=this.time)
    this.queue=this.queue.filter(e=>e.t>this.time);due.forEach(e=>e.fn())
    for(const u of this.units){
      u.hurt=Math.max(0,u.hurt-dt);u.punch=Math.max(0,u.punch-dt)
      if(!u.hp)continue
      Skills.tick(this,u)
      if(!u.hp)continue
      u.wait-=dt;u.mode='idle'
      if(u.rush){this.charge(u,dt);continue}
      if(u.wind>0){
        u.wind-=dt
        if(u.wind<=0){this.strike(u,u.aim,u.special);u.wait=u.cd}
        continue
      }
      if(u.punch>0)continue
      const foes=this.targets(u)
      if(!foes.length)break
      const special=u.boss?u.charge>=2:(!u.enemy||u.rival)&&u.charge>=3
      const v=Tactics.choose(u,foes,special)
      const dx=v.x-u.x,dy=v.y-u.y
      u.face=dx<0?-1:1
      const reach=Math.max(27,u.range)+(v.boss?14:0)
      if(Tactics.dist(u,v)>reach+3||Math.abs(dy)>reach*.88){
        const d=Math.max(1,Math.hypot(dx,dy))
        const sprint=special&&u.type==='기습'?3:1
        u.x+=u.speed*dt*dx/d*sprint;u.y+=u.speed*dt*dy/d*sprint
        u.mode='walk';u.sprint=sprint>1
      }else if(u.wait<=0&&Tactics.reachable(u,v)){
        u.special=special;u.aim=v;u.wind=special?(u.boss?.74:.28):u.id==='ghost'?.36:.13
        if(special&&u.boss)this.emit('warning',{u,v})
      }
    }
    // 군중 속에서도 얼굴과 체력바가 겹치지 않도록 밀어낸다.
    const alive=this.units.filter(a=>a.hp)
    for(let i=0;i<alive.length;i++){
      const a=alive[i]
      for(let b of alive.slice(0,i)){
        let dx=a.x-b.x,dy=(a.y-b.y)*.85
        const d=Math.hypot(dx,dy)||.001,over=(a.enemy===b.enemy?38:28)+(a.boss||b.boss?11:0)-d
        if(over>0){
          const push=Math.min(.32,dt*8)*over/d
          a.x+=dx*push;b.x-=dx*push;a.y+=dy*push*1.24;b.y-=dy*push*1.24
        }
      }
      a.x=Math.min(381,Math.max(18,a.x));a.y=Math.min(212,Math.max(135,a.y))
    }
    if(!alive.some(u=>u.enemy))this.done='win'
    else if(!alive.some(u=>!u.enemy)||this.time>=65)this.done='lose'
  }
}
