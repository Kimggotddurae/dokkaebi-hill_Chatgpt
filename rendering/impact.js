// 타격 반응은 렌더링 전용 시계로 진행한다. 멈춘 동안에도 잔광과 반동은 이어진다.
window.Impact=(()=>{
  let reduced=false, flags={}
  const still=new Set(['stop','flash','recoil','shake','wave'])
  const reactions=new Map()
  const waves=[]
  function configure(opt={}){
    flags={...opt.fx}
    reduced=!!opt.reduce
  }
  const enabled=k=>flags[k]!==false&&!(reduced&&still.has(k))
  function hit(u,v,crit,special,blocked){
    const x=v.x-u.x,y=v.y-u.y
    const d=Math.hypot(x,y)||1
    const force=(crit?9:special?6:3)*(v.boss?.55:blocked?.4:1)
    reactions.set(v,{age:0,dx:force*(x||y?x:u.face)/d,dy:force*y/d,heavy:crit||special,blocked})
  }
  function pose(v){
    const h=reactions.get(v)
    if(!h)return
    const flash=enabled('flash')&&!h.blocked&&h.age<(h.heavy?.053:.034)
    // 첫 두세 프레임에 밀리고 이후에 제자리로 돌아온다. 실제 사거리나 충돌 좌표는 유지한다.
    const t=h.age/(h.heavy?.21:.15)
    const k=enabled('recoil')&&t<1?(1-t)**2*(.34+5.4*t):0
    return {flash,x:h.dx*k,y:h.dy*k-(h.heavy?2:1)*k}
  }
  function wave(x,y,boss=false){
    if(!enabled('wave'))return
    waves.push({x:Math.round(x),y:Math.round(y),age:0,life:boss?.47:.31,size:boss?92:50,boss})
    if(waves.length>3)waves.shift()
  }
  function tick(dt){
    for(const [v,h] of reactions)if((h.age+=dt)>.22)reactions.delete(v)
    for(let i=waves.length-1;i>=0;i--)if((waves[i].age+=dt)>=waves[i].life)waves.splice(i,1)
  }

  // 원본 배경에서 파면 근처에 해당하는 도트만 다시 읽어 바깥으로 굴절시킨다.
  // UI와 인물은 변형하지 않고, 겹치는 충격파도 원본 배경을 공유한다.
  function distort(c,scene){
    if(!enabled('wave'))return
    for(const w of waves){
      const q=1-w.age/w.life, radius=7+(w.size-7)*(1-q*q)
      const width=w.boss?12:8, force=q*(w.boss?6.5:4)
      const outer=Math.ceil(radius+width), inner=Math.max(0,radius-width)
      for(let y=-outer;y<=outer;y+=3){
        const py=w.y+y
        if(py<-2||py>=scene.height)continue
        for(let x=-outer;x<=outer;x+=3){
          const d2=x*x+y*y
          if(!d2||d2>outer*outer||d2<inner*inner)continue
          const px=w.x+x
          if(px<-2||px>=scene.width)continue
          const d=Math.sqrt(d2), edge=(d-radius)/width
          const k=force*(1-edge*edge)/d
          const dx=Math.round(x*k),dy=Math.round(y*k)
          if(dx||dy)c.drawImage(scene,px-dx,py-dy,3,3,px,py,3,3)
          if(Math.abs(d-radius)<1.65){
            c.globalAlpha=q*.65
            c.fillStyle=w.boss?'#ffcc80':'#fff8b5'
            c.fillRect(px,py,3,2)
            c.globalAlpha=1
          }
        }
      }
    }
  }
  function clear(){reactions.clear();waves.length=0}
  return {configure,enabled,hit,pose,tick,wave,distort,clear,
    set reduce(value){reduced=!!value},get reduce(){return reduced}}
})()
