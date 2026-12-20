// 윷점 착지 연출. 윷의 확률 판정, 전투 시계와 독립적으로 한 번만 재생한다.
window.YutFx=(()=>{
  const tau=Math.PI*2, R=Math.round
  const board=document.getElementById('mat')
  const layer=document.createElement('canvas')
  layer.width=156;layer.height=138;layer.className='yutBurst'
  layer.setAttribute('aria-hidden','true')
  board.insertBefore(layer,document.getElementById('streak'))
  const c=layer.getContext('2d')
  c.imageSmoothingEnabled=false
  c.translate(6,6)
  const ink='#23172b',gold='#ffc645',white='#fffde0'
  const colors={
    '도':['#ffc340','#fff59c'],'개':['#43d2ff','#befffe'],'걸':['#ff8336','#ffe98b'],
    '윷':['#50ecab','#d0ffad'],'모':['#ff7375','#ffdf88']
  }
  const dot=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
  const clear=()=>c.clearRect(-6,-6,layer.width,layer.height)
  let frame=0,kick=null
  function cancel(){
    if(frame){cancelAnimationFrame(frame);frame=0;clear()}
    if(kick){kick.cancel();kick=null}
  }
  function glint(x,y,n,tint){
    dot(x-n,y,n*2+1,1,tint);dot(x,y-n,1,n*2+1,tint)
    if(n>2)dot(x-1,y-1,3,3,tint)
    dot(x,y-1,1,3,white);dot(x-1,y,3,1,white)
  }
  // 파문 바깥쪽의 겹금과 여덟 방향 꽃무늬.
  function ripple(p,outer,col){
    if(p<0||p>=1)return
    const r=9+outer*(1-(1-p)**2),h=.88*r
    c.globalAlpha=(1-p)*.86
    const steps=Math.ceil(tau*r)
    for(let i=0;i<steps;i++){
      const a=i*tau/steps
      dot(71+r*Math.cos(a),61+h*Math.sin(a),2,2,col)
      if(Math.sin(a*8)>.18){
        dot(71+(r-4)*Math.cos(a),61+(h-4)*Math.sin(a),2,1,white)
      }
    }
  }
  // 불꽃 방향은 고정 간격으로 엇갈리게 배치한다. 실제 뽑기 난수를 소비하지 않는다.
  function sparks(t,combo,tint,bright){
    const count=combo?22+combo*6:14
    for(let i=0;i<count;i++){
      const a=2.39996*i+combo*.37
      const p=(t-((i*19)%11)*.009)/(combo ? .53+(i%5)*.082:.36+(i%3)*.067)
      if(p<0||p>=1)continue
      const light=i%3===0?bright:i%3===1?gold:tint
      const velocity=(combo?41:26)+(i*13%29)
      const distance=13+velocity*(1-(1-p)**2)
      const x=72+Math.cos(a)*distance
      const y=62+Math.sin(a)*distance*.83+(combo?26:12)*p*(p-.74)
      c.globalAlpha=Math.min(1,2.4*(1-p))
      if(p<.45){
        const length=R((.45-p)*(combo?24:14))
        for(let j=0;j<length;j++)dot(x-j*Math.cos(a),y-j*Math.sin(a)*.83,2,2,j<3?white:light)
      }else if(i%3===0){
        glint(x,y,Math.max(1,R((1-p)*7)),light)
      }else dot(x,y,2,2,light)
    }
    // 연속 보너스는 가장자리를 따라 두 줄의 가는 금실을 남긴다.
    if(combo<2)return
    for(let k=0;k<2;k++){
      const phase=t*5+k*Math.PI
      const r=36+22*Math.min(1,t*3)
      for(let i=20;i>=0;i--){
        const a=phase-i*.049
        const x=72+r*Math.cos(a),y=62+r*.88*Math.sin(a)
        c.globalAlpha=(1-i/22)*Math.max(0,1-t*t)
        if(!i)glint(x,y,4,gold)
        else dot(x,y,2,2,i%3?gold:bright)
      }
    }
  }
  // 바탕과 글자 외곽선을 분리해 윷가락 위에서도 결과가 읽히게 한다.
  function stamp(name,t,combo,tint,bright){
    const duration=combo ? .64:.42
    if(t>=duration)return
    const p=t/duration
    c.save()
    c.globalAlpha=Math.min(1,4.4*(1-p))
    const radius=combo?24:17
    const target=combo?62:56
    const y=R(target-(combo?10:18)*p*p)
    const scale=p<.20 ? .55+.68*Math.sin(p*7.85):1+.23*Math.max(0,1-(p-.2)*6)
    c.translate(72,y);c.scale(scale,scale)
    const height=combo?16:12
    for(const [inset,col] of [[0,ink],[2,combo?gold:tint],[3,combo?'#98312c':'#26213b']]){
      const h=height-inset,w=radius-inset
      dot(-w,-h+4,w*2,2*h-8,col)
      dot(-w+2,-h+2,2*w-4,2*h-4,col)
      dot(-w+4,-h,2*w-8,2*h,col)
    }
    if(combo){
      for(const d of [-1,1]){
        glint(d*(radius+1),0,4,gold)
        dot(d*12-3,-21,6,8,ink)
        dot(d*12-2,-19,4,5,gold)
        dot(d*12-1,-18,2,3,white)
      }
    }
    c.font='bold '+(combo?22:15)+'px G'
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=ink;c.fillText(name+'!',0,1)
    c.fillStyle=combo?white:bright;c.fillText(name+'!',0,-1)
    c.restore()
  }
  function play(row,chain,opt){
    cancel()
    if(!row||opt.reduce)return
    const combo=Math.min(chain,4),fx=opt.fx||{}
    const [tint,bright]=colors[row.name]||[gold,white]
    if(fx.shake!==false&&board.animate){
      const n=combo?4+combo:2
      kick=board.animate([{transform:'translateY('+n+'px)'},{transform:'translateY(-2px)'},{transform:'none'}],
        {duration:combo?166:112,easing:'ease-out'})
    }
    const start=performance.now()
    function draw(now){
      const t=Math.max(0,(now-start)/1000)
      clear()
      if(t>(combo?1:.58)){frame=0;return}
      if(fx.flash!==false&&t<.15){
        c.globalAlpha=(1-t/.15)*(combo ? .32:.14)
        dot(0,0,144,126,combo?'#fff393':white)
      }
      if(fx.wave!==false){
        ripple(t/(combo ? .48:.30),combo?65:47,combo?gold:tint)
        if(combo)ripple((t-.09)/.44,54,tint)
        if(combo>=3)ripple((t-.18)/.48,58,gold)
      }
      if(fx.particles!==false)sparks(t,combo,tint,bright)
      stamp(row.name,t,combo,tint,bright)
      frame=requestAnimationFrame(draw)
    }
    draw(start)
  }
  return {play,cancel}
})()
