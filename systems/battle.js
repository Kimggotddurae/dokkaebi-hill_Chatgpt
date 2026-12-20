// 판정은 초 단위로 진행하고 표시와 소리는 emit으로 위임한다.
window.Battle = class Battle {
  constructor(s,bonus={},emit=()=>{}){
    this.emit=emit;this.time=0;this.s=s;this.units=[];this.queue=[];this.bonus=bonus;this.revived=false
    this.rng=Challenge.battleRng(s)
    const allyPos=[[115,180],[48,154],[54,206],[111,130],[161,207],[169,151]]
    const foePos=[[281,154],[292,201],[345,149],[349,195],[249,180],[319,176]]
    s.party.forEach((p,i)=>{
      const id=p.id,[x,y]=allyPos[i],level=Run.level(p)
      const [,,,,cd,range,speed]=DB.heroes[id]
      this.add({id,x,y,level,i,hp:p.hp,max:Run.health(p),enemy:false,shield:Math.round(Run.health(p)*((bonus.shield||0)+(this.has('jade')?25:0))/100),
        power:Run.power(s,p)*(1+(bonus.attack||0)/100),cd:cd/(this.has('drum')?1.22:1),range,speed,charge:this.has('bead')?1:0})
    })
    const stage=s.stage
    const foes=Journey.wave(stage)[1].split(' ')
    foes.forEach((id,i)=>{
      const [x,y]=Journey.chapter(stage)===10?[[267,139],[365,131],[322,193],[249,207],[215,161]][i]:foePos[i]
      const stats=Journey.foe(stage,id)
      this.add({...stats,x,y,i:6+i,enemy:true,charge:stats.boss?1:0})
    })
  }
  has(k){return this.s.relics.includes(k)}
  add(u){
    this.units.push({shield:0,face:u.enemy?-1:1,wait:0.14+u.i*0.044,mode:'idle',wind:0,punch:0,hurt:0,death:0,scale:u.boss?1.83:1.08,...u})
  }
  targets(u,hostile=true){return this.units.filter(v=>v.hp>0&&(v.enemy!==u.enemy)===hostile)}
  after(t,fn){this.queue.push({t:this.time+t,fn})}
  damage(u,v,power,special){
    if(v.hp<=0)return
    const crit=!u.enemy&&this.rng()*100<Run.crit(this.s)
    const total=Math.max(1,Math.round(power*(0.92+0.16*this.rng())*(crit?(this.has('flower')?2.5:1.7):1)))
    const block=Math.min(total,v.shield)
    v.shield-=block;v.hp=Math.max(0,v.hp-total+block)
    v.hurt=crit?.16:.105
    this.emit('hit',{u,v,crit,total,block,special})
    if(!v.hp){
      if(!v.enemy&&!this.revived&&this.has('knot')){
        this.revived=true;v.hp=Math.ceil(v.max/2);this.emit('heal',{u,v,total:v.hp})
      }else{v.death=this.time;this.emit('death',{u,v})}
    }
  }
  strike(u,v,special){
    const allies=this.targets(u,false),foes=this.targets(u)
    // 회복과 보호막은 준비 중 적이 쓰러져도 아군에게 발동한다.
    if(v.hp<=0){
      if(!special||!foes.length)return
      if(['mudang','monk'].includes(u.id))v=u
      else if(u.id==='archer')v=foes[0]
      else return
    }
    u.punch=.2;u.charge=special?0:u.charge+1
    const mod=this.has('fan')?1.5:1
    if(special){
      this.emit('skill',{u,v})
      if(u.enemy){
        this.emit('slam',{u,v})
        for(const a of foes)this.damage(u,a,u.power*(u.id==='king'?1.24:0.96),true)
        return
      }
      if(u.id==='mudang'||u.id==='monk'){
        for(const a of allies){
          const heal=u.id==='mudang',value=Math.round(mod*u.power*(heal?2.25:1.5))
          const total=heal?Math.min(value,a.max-a.hp):value
          if(heal)a.hp+=total
          else a.shield+=total
          this.emit(heal?'heal':'guard',{u,v:a,total})
        }
        return
      }
      if(u.id==='archer'){
        for(let i=0;i<3;i++)this.after(i*.115,()=>{
          const target=v.hp>0?v:this.targets(u)[0]
          if(!target||!u.hp)return
          const t=Math.max(.085,Math.abs(u.x-target.x)/410)
          this.emit('orb',{u,v:target,t})
          this.after(t,()=>this.damage(u,target,mod*u.power*1.48,true))
        })
        return
      }
      if(u.id==='dosa'){
        foes.sort((a,b)=>Math.abs(v.x-a.x)-Math.abs(v.x-b.x)).slice(0,3).forEach((a,i)=>this.after(.085*i,()=>{
          if(a.hp>0){this.emit('bolt',{u,v:a});this.damage(u,a,mod*u.power*1.72,true)}
        }))
        return
      }
      this.emit('sweep',{u,v})
      if(u.id==='tiger')this.damage(u,v,mod*u.power*3.85,true)
      else foes.filter(a=>Math.abs(a.x-v.x)<61).forEach(a=>this.damage(u,a,mod*u.power*1.66,true))
      return
    }
    if(u.range>=100){
      const t=Math.abs(u.x-v.x)/300
      this.emit('orb',{u,v,t})
      this.after(t,()=>this.damage(u,v,u.power,false))
    }else{
      this.emit('sweep',{u,v,light:true});this.damage(u,v,u.power,false)
    }
  }
  tick(dt){
    if(this.done)return
    this.time+=dt
    const due=this.queue.filter(e=>e.t<=this.time)
    this.queue=this.queue.filter(e=>e.t>this.time);due.forEach(e=>e.fn())
    for(let u of this.units){
      u.hurt=Math.max(0,u.hurt-dt);u.punch=Math.max(0,u.punch-dt)
      if(!u.hp)continue
      u.wait-=dt;u.mode='idle'
      if(u.wind>0){
        u.wind-=dt
        if(u.wind<=0){this.strike(u,u.aim,u.special);u.wait=u.cd}
        continue
      }
      if(u.punch>0)continue
      const foes=this.targets(u)
      if(!foes.length)break
      const special=u.boss?u.charge>=2:!u.enemy&&u.charge>=3
      const dist=a=>Math.hypot(a.x-u.x,(a.y-u.y)*.74)
      const weight=a=>special&&u.id==='tiger'?a.hp:u.id==='ghost'?-(a.range||0)+dist(a)*.35:dist(a)
      const v=foes.sort((a,b)=>weight(a)-weight(b))[0]
      const dx=v.x-u.x,dy=v.y-u.y
      u.face=dx<0?-1:1
      const reach=Math.max(27,u.range)+(v.boss?14:0)
      if(dist(v)>reach+3||Math.abs(dy)>reach*.88){
        const d=Math.max(1,Math.hypot(dx,dy))
        const sprint=special&&u.id==='tiger'?3:1
        u.x+=u.speed*dt*dx/d*sprint;u.y+=u.speed*dt*dy/d*sprint
        u.mode='walk';u.sprint=sprint>1
      }else if(u.wait<=0){
        u.special=special;u.aim=v;u.wind=special?(u.boss?.74:.28):.13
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
