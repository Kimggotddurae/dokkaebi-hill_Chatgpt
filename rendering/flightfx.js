// 윷가락이 뜨고 닿는 동안의 도트. 이전 프레임이나 난수 없이 던지기 시각으로 궤적을 복원한다.
window.FlightFx=(()=>{
  const {motion,placement}=ThrowTiming
  const R=Math.round,pi=Math.PI
  // 금실과 청실은 각각 가락의 붉은 띠, 푸른 띠를 따른다. 바깥색 → 안쪽색.
  const silk=[['#f54128','#ff922f','#fff298'],['#168cbe','#23eddd','#d6ffff']]
  const snow='#ffffef',gold='#ffcb40'
  function dot(c,x,y,size,color){
    const r=size>>1
    c.fillStyle=color
    c.fillRect(R(x)-r,R(y)-r,size,size)
  }
  function star(c,x,y,r,color){
    c.fillStyle=color
    c.fillRect(R(x)-r,R(y),2*r+1,1)
    c.fillRect(R(x),R(y)-r,1,2*r+1)
    dot(c,x,y,r>2?3:1,snow)
  }
  // 두 띠의 곡선을 따라 굵기가 다른 실을 겹쳐 초승달 꼴의 꼬리를 그린다.
  function ribbon(c,poses,sign,colors){
    const points=poses.map(m=>({
      x:m.x-sign*25*Math.sin(m.angle)*m.height,
      y:m.y+sign*25*Math.cos(m.angle)*m.height
    }))
    const strength=Math.min(1,poses.at(-1).air*2)
    // 나무 지붕이나 밝은 전장이 뒤에 와도 실이 보이도록 먹선으로 받친다.
    for(let layer=-1;layer<3;layer++){
      c.globalAlpha=strength*(.68+layer*.14)
      c.fillStyle=layer<0?'#281537':colors[layer]
      for(let k=1+Math.max(0,layer)*3;k<points.length;k++){
        const a=points[k-1],b=points[k]
        const dx=b.x-a.x,dy=b.y-a.y
        const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))
        const size=1+Math.floor(k*(5-2*layer)/points.length)
        const r=size>>1
        for(let j=0;j<steps;j++)c.fillRect(R(a.x+dx*j/steps)-r,R(a.y+dy*j/steps)-r,size,size)
      }
    }
    // 순환하는 작은 불티가 회전 방향으로 떨어져 나온다.
    for(let j=1;j<4;j++){
      const k=j*3,m=poses[k],tip=points[k]
      const d=.32-.05*j
      dot(c,tip.x+(tip.x-m.x)*d,tip.y+(tip.y-m.y)*d,j===3?2:1,colors[2])
    }
  }
  // 손목을 튕길 때 아래에서 솟는 짧은 속도선.
  function gust(c,p){
    for(let i=0;i<18;i++){
      const t=(p-.055-(i%4)*.023)/.29
      if(t<=0||t>=1)continue
      const d=i%2?-1:1
      const x=72+d*(7+((i*23)%41)),y=100-(i%5)*6-110*t
      const len=R((14+i%4*5)*4*t*(1-t))
      c.globalAlpha=1-t
      for(let j=0;j<len;j++)dot(c,x-d*j*.17,y+j,j<4?2:1,i%3?gold:snow)
      dot(c,x+d*2,y-5,2,snow)
    }
  }
  // 태극처럼 두 갈래로 갈라지는 바람. 던지는 순간 모였다가 윷판 전체에 퍼진다.
  function swirl(c,p){
    if(p>=.58)return
    const t=p/.58
    const radius=t<.12?48-205*t:23+46*(1-(1-t)**2)
    c.globalAlpha=Math.min(.92,(1-t)*1.9)
    silk.forEach((colors,i)=>{
      for(let j=0;j<147;j++){
        const a=pi*(i+2.4*t+j/163)
        const r=radius*(.66+.34*j/146)
        const x=72+Math.cos(a)*r,y=63+Math.sin(a)*r*.75
        dot(c,x,y,1+(j>>5),colors[1])
        if(j>48)dot(c,x,y,1+(j>>6),colors[2])
        if(j>90&&j%4<2)dot(c,x+6*Math.cos(a),y+5*Math.sin(a),2,colors[2])
        if(j===146)star(c,x,y,4,colors[1])
      }
    })
  }
  function impact(c,i,t,fx){
    const {x,y}=placement[i]
    const floor=y+22
    c.globalAlpha=1-t*t
    if(fx.wave!==false){
      const r=6+24*(1-(1-t)**2)
      for(let j=0;j<100;j++){
        const a=pi*j/50
        dot(c,x+Math.cos(a)*r,floor+Math.sin(a)*r*.33,t<.34?2:1,j%11<6?snow:gold)
      }
    }
    if(fx.particles===false)return
    for(let j=0;j<8;j++){
      const side=j%2?1:-1
      const dx=side*(6+(16+j%4*5)*t)
      const dy=(10+(j*13)%21)*4*t*(1-t)
      const px=x+dx,py=floor-dy
      if(j<2)star(c,px,py,R(5*(1-t)),gold)
      else dot(c,px,py,t<.5?3:1,j%3?snow:gold)
      // 전통 문양의 구름 끝처럼 양옆으로 퍼졌다가 가라앉는 흙먼지
      const size=R((j%3+3)*(1-t))
      if(size<1)continue
      const h=floor-(j%4)*t*3+(j%3)
      dot(c,px,h,size+2,'#cc6136')
      dot(c,px,h-1,size+1,'#ffd06e')
      dot(c,px,h-2,size,snow)
    }
  }
  function draw(c,layout,p,space,fx={},cue=ThrowTiming.quick){
    const elapsed=p*cue.duration
    c.save()
    if(fx.wave!==false)swirl(c,elapsed)
    if(fx.particles!==false)gust(c,elapsed)
    layout.forEach(({air,landed,focus},i)=>{
      if(fx.particles!==false&&air>.07&&!(focus>.45)){
        const poses=Array.from({length:19},(_,j)=>motion(i,p-(18-j)*.0037/cue.duration,space,false,fx,cue))
        ribbon(c,poses,-1,silk[0])
        ribbon(c,poses,1,silk[1])
      }
      if(landed>=0&&landed<.16)impact(c,i,landed/.16,fx)
    })
    c.restore()
  }
  return {draw}
})()
