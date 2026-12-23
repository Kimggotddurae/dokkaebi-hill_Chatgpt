// 6병종 상성도. 한 줄에 아군과 해당 아군이 대응하는 적의 행동 한 가지를 그린다.
// 캐릭터 색과 픽셀은 actors.js / classes.js에서, 안내판의 색과 문구는 여기서 바꾼다.
window.MatchupArt=(()=>{
  const rows=[
    ['spear','boar','돌진','같은 줄 앞칸에서 1회 차단','#ff9978'],
    ['shield','imp','단일 공격','바로 뒤 동료 대신 맞기','#8ec9ff'],
    ['archer','ghost','비행','우선 조준 · 피해 +40%','#ffd574'],
    ['reaper','ghost','주문','첫 주문 1회 차단','#cfacff'],
    ['dosa','king','중갑','중갑을 마법으로 우선 공격','#64e6e0'],
    ['herbalist','slime','중독','위급한 한 명 회복·해독','#ace989']
  ]
  const colors={ink:'#141122',dark:'#1b182c',panel:'#29233b',frame:'#a86640',gold:'#ffc362',light:'#ffefa3',white:'#fff8de',text:'#dfdbee'}
  const width=720,height=832
  function units(){
    return rows.map(([id,enemy,action,tip,color])=>({
      id,enemy,job:Tactics.get(id).type,name:DB.heroes[id][0],
      danger:DB.foes[enemy][0]+' · '+action,tip,color
    }))
  }
  function describe(){
    return '병종별로 유리한 상황. '+units().map(r=>r.job+' '+r.name+', '+r.danger+'에 대응. '+r.tip).join('. ')+'.'
  }
  function render(canvas){
    canvas.width=width;canvas.height=height
    const c=canvas.getContext('2d'),p=colors
    c.imageSmoothingEnabled=false
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function slab(x,y,w,h,col,k=5){
      rect(x+k,y,w-2*k,h,col);rect(x,y+k,w,h-2*k,col)
    }
    function txt(str,x,y,size,color,max,center=false,strong=true){
      c.font=(strong?'bold ':'')+size+'px G'
      c.fillStyle=color;c.textAlign=center?'center':'left'
      c.fillText(str,x,y,max)
    }
    function star(x,y){
      rect(x-9,y-2,18,4,p.gold);rect(x-2,y-9,4,18,p.gold)
      rect(x-5,y-5,10,10,p.light);rect(x-2,y-2,4,4,p.white)
    }
    function actor(x,y,id,mirror){
      c.save()
      c.translate(x+(mirror?48:-48),y-48);c.scale(mirror?-3:3,3)
      drawActor(c,id,'idle');c.restore()
    }
    function arrow(x,y){
      const mark=['.......#....','.......##...','..#....###..','..#########.','..##########','..#########.','..#....###..','.......##...','.......#....']
      mark.forEach((s,j)=>[...s].forEach((cell,i)=>{
        if(cell==='#')rect(x+i*4,y+j*4,4,4,j<4?p.light:p.gold)
      }))
    }
    rect(0,0,width,height,p.ink)
    slab(4,4,712,824,p.frame,10);slab(8,8,704,816,p.gold,8)
    slab(11,11,698,810,p.dark,6)
    for(const side of [0,1]){
      c.save()
      if(side){c.translate(width,0);c.scale(-1,1)}
      for(let i=0;i<3;i++){
        const y=33+12*i,w=110-i*23
        rect(38,y,w,4,'#71504a');rect(38+w,y-5,6,14,p.frame)
      }
      star(177,44);star(21,21);star(21,height-21)
      c.restore()
    }
    txt('병종 상성도',360,65,45,p.frame,310,true)
    txt('병종 상성도',360,61,45,p.light,310,true)
    txt('이 적에겐 누가 유리할까?',360,100,24,p.text,580,true,false)
    units().forEach((r,i)=>{
      const y=118+i*108
      slab(22,y,676,102,i%2?p.panel:'#302841',7)
      rect(25,y+9,5,84,r.color)
      rect(42,y+84,72,5,p.ink)
      actor(78,y+45,r.id,false)
      slab(139,y+13,80,34,r.color,4)
      txt(r.job,179,y+39,23,p.ink,70,true)
      txt(r.name,182,y+82,28,p.white,112,true)
      arrow(240,y+33)
      actor(342,y+45,r.enemy,true)
      txt(r.danger,398,y+41,27,p.white,284)
      txt(r.tip,398,y+78,25,r.color,284,false,false)
    })
    txt('같은 병종도 직업마다 특기가 달라요.',360,803,23,p.text,620,true,false)
    return canvas
  }
  return {render,describe,units}
})()
