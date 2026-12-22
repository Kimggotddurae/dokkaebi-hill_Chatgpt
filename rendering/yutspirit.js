// 윷판 둘레의 도깨비불과 착지 후 보상 이동만 담당한다. 게임 시계를 읽기만 한다.
window.YutSpirit=(()=>{
  const R=Math.round, game=document.getElementById('game')
  const mat=document.getElementById('mat')
  function layer(parent,name){
    const canvas=document.createElement('canvas')
    canvas.className=name
    canvas.setAttribute('aria-hidden','true')
    parent.append(canvas)
    return canvas.getContext('2d')
  }
  const idle=layer(mat,'yutWisps'),path=layer(game,'yutPath')
  idle.canvas.width=144;idle.canvas.height=126
  const palettes=[
    ['#161938','#0e688d','#40f3e8','#ffffd0'],
    ['#341336','#ae353d','#ff973c','#fffabd']
  ]
  // 두 불씨가 꼬리를 반대로 흔든다. .은 투명, 0~3은 윤곽·그늘·불꽃·빛이다.
  const sprite=[
    '......2..',
    '....22...',
    '..2.212..',
    '..122212.',
    '.1223221.',
    '012232210',
    '012333210',
    '.0122210.',
    '..00000..'
  ]
  let last=-1,flight=null
  function dot(c,x,y,w,h,tint){
    c.fillStyle=tint
    c.fillRect(R(x),R(y),w,h)
  }
  function orbit(t,hot){
    const tick=Math.floor(t*24)
    if(tick===last)return
    last=tick
    idle.clearRect(0,0,144,126)
    for(let i=0;i<2;i++){
      const colors=palettes[i],a=t*(hot?2.8:1.36)+i*Math.PI
      const x=j=>72+Math.cos(a-j*.039)*62
      const y=j=>62+Math.sin(a-j*.039)*54
      for(let j=11;j>0;j--){
        const size=j<5?2:1
        dot(idle,x(j),y(j)-1+Math.sin(j*2+t*9)*1.5,size,size,j%3?colors[2]:colors[3])
      }
      const frame=(tick>>1)%4
      for(const [r,line] of sprite.entries()){
        const sway=r<3?[1,0,-2,-1][frame]*(r===0?2:1):0
        for(let j=0;j<line.length;j++)if(line[j]!=='.')
          dot(idle,x(0)-4+j+sway,y(0)-6+r,1,1,colors[line[j]])
      }
    }
  }
  function clear(){
    if(last!==-1){idle.clearRect(0,0,144,126);last=-1}
    if(flight){path.clearRect(0,0,path.canvas.width,path.canvas.height);flight=null}
  }
  // 1도트=게임 좌표 2px. 브라우저 확대와 세로 배치를 모두 반영하고 비행 중 회전하면 조용히 끝낸다.
  function collect(target,time){
    if(!Impact.enabled('particles')||Impact.reduce)return
    const icon=target.querySelector('canvas')
    const rect=game.getBoundingClientRect()
    if(!icon||!rect.width||!rect.height)return
    const w=path.canvas.width=game.offsetWidth/2,h=path.canvas.height=game.offsetHeight/2
    path.imageSmoothingEnabled=false
    function center(node){
      const r=node.getBoundingClientRect()
      return {x:(r.left+r.width/2-rect.left)*w/rect.width,y:(r.top+r.height/2-rect.top)*h/rect.height}
    }
    flight={target,icon,time,from:center(mat),to:center(icon.offsetWidth?icon:target),
      color:getComputedStyle(target).getPropertyValue('--tint').trim()||'#ffd961',
      vertical:game.classList.contains('vertical')}
  }
  function deliver(t){
    const {target,icon,time,from,to,color,vertical}=flight
    const p=(t-time-.065)/.315
    if(!target.isConnected||p>=1.26||game.classList.contains('vertical')!==vertical)return clear()
    if(p<0)return
    path.clearRect(0,0,path.canvas.width,path.canvas.height)
    const x=u=>from.x+(to.x-from.x)*u+4*u*(1-u)*(vertical?34:0)
    const y=u=>from.y+(to.y-from.y)*u-4*u*(1-u)*(vertical?8:45)
    for(let j=20;j>=0;j--){
      const u=p-j*.012
      if(u<0||u>1)continue
      const size=1+Math.floor((20-j)/6)
      const sx=x(u),sy=y(u)
      dot(path,sx-1,sy-1,size+1,size+1,color)
      dot(path,sx,sy,size-1,size-1,'#fffad1')
      if(j%3===1)dot(path,sx+Math.cos(j)*6,sy+Math.sin(j)*7,2,2,'#fffeca')
    }
    if(p<1){
      const n=R(7+6*Math.sin(p*Math.PI))
      path.drawImage(icon,R(x(p))-n,R(y(p))-n,2*n,2*n)
    }else{
      const r=(p-1)*58+6
      for(let j=0;j<10;j++)dot(path,to.x+r*Math.cos(j*.628),to.y+r*Math.sin(j*.628),2,2,j%2?color:'#fffbd3')
    }
  }
  function paint(time,ready){
    if(!ready||Impact.reduce||!Impact.enabled('particles'))return clear()
    if(flight)deliver(time)
    if(mat.classList.contains('free'))
      orbit(time,mat.classList.contains('lucky'))
    else if(last!==-1){idle.clearRect(0,0,144,126);last=-1}
  }
  return {paint,clear,collect}
})()
