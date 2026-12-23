// 모든 이펙트는 전장 픽셀 단위. 전투 상태를 수정하지 않는다.
window.Effects=(()=>{
  const styles={hit:{sparks:6,shake:0,hold:0},crit:{sparks:12,shake:1.9,hold:.053},slam:{sparks:26,shake:3.8,hold:.083}}
  const R=Math.round
  let list=[],shake=0,hold=0
  const play=id=>{if(Impact.enabled('audio'))Sounds.play(id)}
  const add=(kind,x,y,life,rest={})=>list.push({kind,x,y,age:0,life,...rest})
  function tag(txt,x,y,color,sz=11,number=false){
    if(number&&!Impact.enabled('numbers'))return
    if(number)txt=String(txt).replace(/\d{5,}/g,n=>Journey.short(Number(n)))
    for(let i=0;i<4;i++){
      const near=list.find(o=>o.kind==='txt'&&o.age<.5&&Math.abs(o.x-x)<19&&Math.abs(o.y-y)<14)
      if(!near)break
      x+=i%2?-12:10;y-=12
    }
    add('txt',x,Math.max(63,y),.69,{txt,color,sz,number})
  }
  const colors=['#fff8dc','#ffbf36','#ff6a41']
  function sparks(x,y,n,palette=colors,dirt=false){
    if(!Impact.enabled('particles'))return
    for(let i=0;i<(Impact.reduce?Math.ceil(n/3):n);i++){
      const a=Math.random()*6.28, v=25+Math.random()*60
      add('speck',x,y,.2+Math.random()*(dirt?.63:.29),{color:palette[i%palette.length],vx:Math.cos(a)*v,vy:dirt?-v:Math.sin(a)*v-23,gravity:dirt?160:95,size:1+Math.random()*2,dirt})
    }
  }
  function emit(type,{u,v,total,crit,special,block,t,light,text}){
    const x=v.x,y=v.y-15*v.scale,tx=u.x,ty=u.y-14*u.scale
    const color=u.enemy?'#b864fc':DB.heroes[u.id][9]
    if(type==='tactic'){
      const tint=text==='회피'?'#b9efff':text==='돌진!'?'#ffbf86':text==='중독'?'#d7a0ff':'#a1ffe6'
      tag(text,Math.max(46,Math.min(354,x)),v.y-32*v.scale-24,tint,11)
      if(text==='돌진 차단'||text==='주문 차단'){
        add('ring',x,v.y,.46,{size:32,color:tint})
        sparks(x,y,10,['#79edff','#a1ffe6','#fff'])
        play('dash')
      }
    }
    if(type==='orb'){const arrow=u.id==='archer';add(arrow?'arrow':'orb',tx,ty,t,{color,v});play(arrow?'dash':'magic')}
    if(type==='hit'){
      const f=styles[crit?'crit':'hit']
      const tint=block===total?'#92efff':crit?'#ffda44':v.enemy?'#fff6d7':'#ffa28b'
      shake=Math.max(shake,f.shake);hold=Math.max(hold,f.hold)
      const blocked=block===total
      Impact.hit(u,v,crit,special,blocked)
      if(crit)Impact.wave(x,y)
      add('burst',x,y,crit?.29:.2,{crit,color:tint,angle:Math.atan2(v.y-u.y,v.x-u.x)})
      tag(total+(crit?'!':''),x+Math.random()*14-7,v.y-32*v.scale-(v.boss?9:19),tint,crit?15:11,true)
      const palette=blocked?['#7bddff','#a5fbff','#fff']:special&&!crit?[color,'#fbf4c5','#fff']:colors
      sparks(x,y,f.sparks,palette)
      play(crit?'crit':'hit')
    }
    if(type==='grow'){
      tag(total,x,y-23,'#fff598',12)
      add('ring',x,v.y,.52,{size:23,color:'#ffdd5c'})
      sparks(x,y+11,15,['#ffb62b','#ffeb73','#fff'])
    }
    if(type==='heal'||type==='guard'){
      const heal=type==='heal',c=heal?'#63ffa4':'#ffda6f'
      sparks(x,y+10,11,[c,'#fff8b0','#fff'])
      if(total)tag('+'+total,x,v.y-32*v.scale-17,c,11,true)
      add(heal?'bloom':'guard',x,v.y-4,.47,{color:c})
      add('ring',x,v.y,.58,{size:24,color:c})
      play('heal')
    }
    if(type==='warning')add('warning',x,v.y,.74)
    if(type==='sweep'){
      add('sweep',x,y,light?.21:.38,{light,flip:u.face,color:u.enemy?'#ffb34e':color})
      if(!light){
        play('dash')
        if(u.id==='hwarang'&&Impact.enabled('particles'))for(let i=0;i<(Impact.reduce?3:11);i++)add('petal',x,y,.65+Math.random()*.32,{vx:Math.random()*112-56,vy:-21-Math.random()*61})
        if(u.id==='tiger')for(let i=-1;i<=1;i++)add('claw',x+i*8,y,.31)
      }
    }
    if(type==='bolt'){add('bolt',x,y,.37);play('magic')}
    if(type==='skill'){
      const text=u.enemy?'대지 울림':DB.heroes[u.id][7]
      tag(text,tx,ty-24,u.enemy?'#ff9d7c':color,11)
      add('ring',tx,u.y,.44,{size:27,color})
    }
    if(type==='slam'){
      shake=styles.slam.shake;hold=styles.slam.hold
      Impact.wave(x,v.y,true)
      add('crack',x,v.y,2.4);add('ring',x,v.y,.5,{size:89,color:'#fffdb2'})
      sparks(x,v.y,styles.slam.sparks,['#91604d','#cd8654','#fcd888'],true)
      play('slam')
    }
    if(type==='death'){
      sparks(x,y,18,[v.enemy?'#966de2':'#ea9765','#ffedc0','#fff'])
      play('death')
    }
  }
  function tick(dt){
    Impact.tick(dt)
    hold=Math.max(0,hold-dt);shake=Math.max(0,shake-dt*16)
    for(let o of list)o.age+=dt
    list=list.filter(o=>o.age<o.life).slice(-380)
  }
  const r=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),R(w),R(h))}
  function line(c,x,y,x2,y2,color,w=1){
    const d=Math.max(Math.abs(x-x2),Math.abs(y-y2),1)
    for(let i=0;i<=d;i++)r(c,x+(x2-x)*i/d,y+(y2-y)*i/d,w,w,color)
  }
  function draw(c,back){
    for(let o of list){
      if(back!==['warning','ring','crack'].includes(o.kind))continue
      let {x,y,age:a,kind,color}=o,p=a/o.life,q=1-p
      if(o.number&&!Impact.enabled('numbers'))continue
      if((kind==='speck'||kind==='petal')&&!Impact.enabled('particles'))continue
      c.globalAlpha=Math.min(1,3*q)
      if(kind==='petal'){
        const px=x+o.vx*a,py=y+o.vy*a+80*a*a
        r(c,px,py,4,2,'#f9598b');r(c,px+1,py-1,2,2,'#ffced9')
      }else if(kind==='claw'){
        const reach=Math.min(1,p*4)
        line(c,x-7,y-17,x-7+12*reach,y-17+31*reach,'#e45b28',4)
        line(c,x-6,y-16,x-6+12*reach,y-16+31*reach,'#fff3c1',2)
      }else if(kind==='bloom'){
        // 꽃맞이굿. 다섯 잎이 펴지면서 발치에서 피어난다.
        const length=(1-q*q)*15
        for(let i=-2;i<=2;i++){
          const a=i*(.28+.32*p),dx=Math.sin(a),dy=Math.cos(a)
          for(let j=0;j<length;j+=1){
            const w=Math.ceil(Math.sin(Math.PI*j/length)*2)
            r(c,x+j*dx-w,y-j*dy,2*w+1,2,j>length*.68?'#ff95ce':'#ffcae1')
          }
        }
        r(c,x-4,y-3,9,4,'#baffb9')
      }else if(kind==='guard'){
        // 금강진. 보호막을 얻는 순간 잠시 황금빛 팔각형이 둘러싼다.
        const radius=15+6*(1-q*q)
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4,b=(i+1)*Math.PI/4
          line(c,x+radius*Math.cos(a),y-12+radius*Math.sin(a),x+radius*Math.cos(b),y-12+radius*Math.sin(b),color)
          r(c,x-1+radius*Math.cos(a),y-13+radius*Math.sin(a),3,3,'#fff9bc')
        }
      }else if(kind==='speck'){
        x+=o.vx*a;y+=o.vy*a+o.gravity*a*a
        if(o.dirt&&y>o.y)y=o.y-(y-o.y)*.22
        const n=Math.ceil(o.size*q)
        r(c,x,y,n,n,color)
      }else if(kind==='txt'){
        const pop=o.number&&!Impact.reduce?Math.max(0,1-5*p):0
        c.font='bold '+R(o.sz*(1+pop*.23))+'px G';c.textAlign='center';c.textBaseline='middle'
        c.lineWidth=2.5;c.lineJoin='round';c.strokeStyle='#2b172c';c.fillStyle=color
        x=R(Math.min(371,Math.max(29,x)));y=R(y-Math.sin(p*2.2)*16)
        c.strokeText(o.txt,x,y);c.fillText(o.txt,x,y)
      }else if(kind==='arrow'){
        const f=o.v.x<x?-1:1,ax=x+(o.v.x-x)*p,ay=y+(o.v.y-15-y)*p-13*Math.sin(p*Math.PI)
        line(c,ax-14*f,ay,ax,ay,'#163c38',2)
        line(c,ax-18*f,ay,ax,ay,'#92ffdd')
        for(const side of [-1,1])line(c,ax-4*f,ay+side*3,ax,ay,'#fffed1',2)
      }else if(kind==='orb'){
        for(let n=4;n>=0;n--){
          const f=Math.max(0,p-.055*n),z=n?4-n*.66:5
          const ox=x+(o.v.x-x)*f,oy=y+(o.v.y-14-y)*f-9*Math.sin(f*Math.PI)
          r(c,ox-z/2,oy-z/2,z,z,n?color:'#ffffe1')
        }
      }else if(kind==='burst'){
        if(o.crit&&Impact.enabled('particles')&&!Impact.reduce){
          // 치명타는 타격 방향을 따라 빛줄기가 퍼지며 가늘어진다.
          for(let i=-2;i<=2;i++){
            const a=o.angle+i*.43,dx=Math.cos(a),dy=Math.sin(a)
            const end=(i%2?38:45)*(1-q*q)+8,begin=end-(13+6*(i===0))*q
            line(c,x+dx*begin,y+dy*begin,x+dx*end,y+dy*end,'#ed7837',2)
            line(c,x+dx*begin,y+dy*begin,x+dx*end,y+dy*end,'#fff39b')
          }
        }
        const reach=(o.crit?21:13)*q
        for(let i=0;i<4;i++){
          const t=i*1.57+.32
          line(c,x,y,x+reach*Math.sin(t),y+reach*Math.cos(t),color,2)
        }
        for(let j=-R(6*q);j<=R(6*q);j++){
          const k=R(6*q)-Math.abs(j);r(c,x-k,y+j,1+2*k,1,'#fffef2')
        }
      }else if(kind==='sweep'){
        for(let i=0;i<37;i++){
          const t=-1.55+i/16+p*.88,rad=o.light?14:28
          const w=R(Math.sin(i*Math.PI/37)*q*(o.light?4:9))
          let sx=x+o.flip*(-rad*.48+Math.cos(t)*rad),sy=y+Math.sin(t)*rad
          r(c,sx,sy,w,2,color);r(c,sx,sy,w*.55,1,'#fffef0')
        }
      }else if(kind==='bolt'){
        let ox=x,oy=y
        for(let i=1;i<=9;i++){
          const nx=x+Math.sin(i*12.7+i*i+(Impact.reduce?0:Math.floor(a*19)))*9,ny=y-i*12
          if(i===3||i===6){
            const f=i===3?1:-1
            line(c,ox,oy,ox+12*f,oy-9,'#97f3ff',2)
            line(c,ox+12*f,oy-9,ox+18*f,oy-21,'#ebffff')
          }
          line(c,ox-2,oy,nx-2,ny,'#44afff',4);line(c,ox-1,oy,nx-1,ny,'#edffff',2)
          ox=nx;oy=ny
        }
      }else if(kind==='crack'){
        for(let i=0;i<9;i++){
          const angle=i*2*Math.PI/9+Math.sin(i*3)*.18
          const length=(i%2?53:33)*Math.min(1,a*8)
          for(let k=2;k<length;k++){
            const turn=angle+Math.sin(k*.4+i)*.09
            const px=x+Math.cos(turn)*k,py=y+Math.sin(turn)*k*.42
            r(c,px,py,2,2,'#552e37')
            if(a<.4&&k<length*.67)r(c,px,py+1,1,1,'#ffbf58')
          }
        }
      }else{
        const warn=kind==='warning'
        const radius=warn?43-9*p:o.size*(1-q*q)
        c.globalAlpha=warn?.8:q
        for(let i=0;i<radius*7;i++){
          const z=i/radius
          if(warn&&Math.sin(z*12)<0)continue
          r(c,x+Math.cos(z)*radius,y+Math.sin(z)*radius*.34,2,warn?3:2,warn?'#fd472e':color)
        }
      }
    }
    c.globalAlpha=1
  }
  return {emit,tick,draw,tag,styles,
    set reduce(v){Impact.reduce=v},
    get freeze(){return hold>0&&Impact.enabled('stop')},
    get shake(){return Impact.enabled('shake')?shake:0},
    clear(){list=[];shake=hold=0;Impact.clear()}
  }
})()
