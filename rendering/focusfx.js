// 윷판의 가장자리와 가락에만 겹치는 빛. 색과 도트 단위 궤적은 전투 판정과 분리한다.
window.FocusFx=(()=>{
  const gold=['#fc542b','#ffb932','#fff7ad'],blue=['#1454df','#20e3fa','#e2ffff']
  const tau=Math.PI*2,R=Math.round,{sin,cos}=Math
  const unit=v=>Math.max(0,Math.min(1,v))
  const arc=v=>4*v*(1-v)
  function dot(c,x,y,size,col){
    c.fillStyle=col
    c.fillRect(R(x)-(size>>1),R(y)-(size>>1),size,size)
  }
  function glint(c,x,y,size,col){
    c.fillStyle=col
    c.fillRect(R(x)-size,R(y),size*2+1,1);c.fillRect(R(x),R(y)-size,1,size*2+1)
    dot(c,x,y,3,'#fffaf0')
  }
  // 윷판만 살짝 내려앉힌다. 주변 메뉴와 조작 영역은 흔들지 않는다.
  function board(c,t,plan,fx){
    if(fx.shake===false)return
    let j=0
    for(const [i,land] of plan.landings.entries()){
      const h=t-land*plan.duration
      if(h>=0&&h<.115)j+=(i===3&&plan.dramatic?5:2)*(1-h/.115)**3
    }
    c.translate(R(j*sin(121*t)),R(j*cos(83*t)))
  }
  function rays(c,t,weight,x,y,palette){
    if(weight<=0)return
    c.globalAlpha=.81*weight
    for(let i=0;i<44;i++){
      const a=i*tau/44,r=54+((i*41+200*t)%48)
      const n=R(weight*(6+i%7))
      for(let k=0;k<n;k++){
        const d=r+k*1.8
        dot(c,x+d*cos(a),y+d*sin(a),k<3?2:1,palette[(i+1)%3])
      }
    }
  }
  function launch(c,t,plan,fx){
    const start=plan.duration*plan.release
    const ready=unit(t/start),power=arc(unit((t-start)/.51))
    c.save()
    if(t<start&&fx.particles!==false){
      const r=80-60*ready*ready
      c.globalAlpha=ready
      for(let i=0;i<22;i++){
        const a=i*tau/22+ready*.48
        for(let j=0;j<6;j++)dot(c,72+cos(a)*(r+j*2),68+sin(a)*(r+j*2)*.64,j<2?2:1,gold[i%3])
      }
    }
    if(power>0){
      c.fillStyle='#190d31';c.globalAlpha=.41*power;c.fillRect(0,0,144,126)
      if(fx.particles!==false)rays(c,t,power,72,29,gold)
    }
    c.restore()
  }
  // 3개가 같은 면일 때만 마지막 한 가락을 앞으로 끌어온다. 아직 결정적인 면은 그리지 않는다.
  function focus(c,m,t,fx){
    const f=m.focus
    if(!f)return
    const x=m.x,y=m.y
    c.save()
    const aura=c.createRadialGradient(x,y,1,x,y,95)
    aura.addColorStop(0,'#17e9ffec');aura.addColorStop(.51,'#084479d4');aura.addColorStop(1,'#0a183e00')
    c.globalAlpha=f*.65;c.fillStyle='#0b0d2b';c.fillRect(0,0,144,126)
    c.globalAlpha=f;c.fillStyle=aura;c.fillRect(x-95,y-95,190,190)
    if(fx.particles!==false){
      rays(c,-t,f,x,y,blue)
      c.globalAlpha=f
      for(let i=0;i<3;i++){
        const a=9*t+tau*i/3
        for(let j=52;j>=0;j--){
          const v=j/52,r=(31+27*f)*(1-.43*v),q=a-1.93*v
          const px=x+cos(q)*r,py=y+sin(q)*r*.86
          dot(c,px,py,1+R((1-v)*8),blue[0])
          dot(c,px,py,1+R((1-v)*4),blue[j<18?2:1])
        }
        glint(c,x+cos(a)*(31+27*f),y+sin(a)*(31+27*f)*.86,4,blue[2])
      }
    }
    c.restore()
  }
  function strike(c,t,plan,fx){
    const h=t-plan.duration*plan.landings[3]
    if(h<0||h>=.18)return
    const p=h/.18,q=1-p,r=9+(1-q**3)*(plan.dramatic?96:69)
    c.save()
    if(fx.flash!==false&&p<.47){
      c.globalAlpha=(plan.dramatic?.51:.24)*(1-p/.47)
      c.fillStyle='#ffefaa';c.fillRect(0,0,144,126)
    }
    if(fx.wave!==false){
      c.globalAlpha=q
      for(let i=0;i<270;i++){
        const a=tau*i/270
        dot(c,87+cos(a)*r,69+sin(a)*r*.66,1+R(3*q),gold[2])
        dot(c,87+cos(a)*r*1.1,69+sin(a)*r*.73,2,gold[1])
      }
    }
    if(fx.particles!==false){
      c.globalAlpha=q
      for(let i=0;i<(plan.dramatic?54:28);i++){
        const a=i*2.4,d=(30+i*29%77)*(1-q**2)
        const x=94+cos(a)*d,y=76+sin(a)*d*.73-29*arc(p)
        if(i%6===0)glint(c,x,y,R(q*5),gold[1])
        else dot(c,x,y,R(q*3)+1,gold[i%3])
      }
    }
    c.restore()
  }
  return {board,launch,focus,strike}
})()
