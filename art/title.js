// 타이틀 전용 도트 배경. 먼 산, 호수, 기와집, 소나무와 다리는 크기 변경 시 한 번만 그린다.
window.TitleArt=(()=>{
  const round=Math.round,ink='#17142c'
  function landscape(canvas){
    const w=canvas.width,h=canvas.height,x0=round(w/2),narrow=w<320
    const still=Art.make(w,h),c=still.getContext('2d'),live=canvas.getContext('2d')
    const shore=round(h*.56),land=round(h*.68)
    let seed=1709
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const int=(a,b)=>a+Math.floor(random()*(b-a+1))
    function box(x,y,a,b,color){
      c.fillStyle=color;c.fillRect(round(x),round(y),round(a),round(b))
    }
    function oval(x,y,a,b,color){
      for(let j=-b;j<=b;j++){
        const d=round(a*Math.sqrt(1-j*j/(b*b)))
        box(x-d,y+j,2*d+1,1,color)
      }
    }
    function line(x,y,X,Y,d,color){
      const n=Math.ceil(Math.max(1,Math.abs(x-X),Math.abs(y-Y)))
      for(let j=0;j<=n;j++)box(x+(X-x)*j/n,y+(Y-y)*j/n,d,d,color)
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,col);g.addColorStop(1,'transparent')
      box(x-r,y-r,r*2,r*2,g)
    }
    // 저녁 하늘과 보름달
    const sky=['#121634','#19204a','#1e2758','#26336c','#33407e','#474b91','#65589a','#895f9e','#ae6f9c','#db8297','#ffab8f','#ffce9d']
    for(let i=0;i<sky.length;i++)box(0,shore*i/sky.length,w,Math.ceil(shore/sky.length)+1,sky[i])
    for(let j=0;j<w*.44;j++){
      const x=int(0,w),y=int(0,round(shore*.76))
      const col=['#84a6db','#657eb6','#ffcfa1','#fff9cf'][int(0,3)]
      if(j%17===0){box(x-1,y,3,1,col);box(x,y-2,1,5,col);box(x,y,1,1,'#fff')}
      else box(x,y,1,1,col)
    }
    const mx=round(narrow?w*.72:Math.min(w*.79,x0+149)),my=round(narrow?h*.123:h*.225),mr=narrow?18:23
    glow(mx,my,mr*3,'#ffb76985')
    oval(mx,my,mr+1,mr+1,'#ffcd7d')
    oval(mx,my,mr,mr,'#fff3b6')
    oval(mx-2,my-2,mr-3,mr-3,'#fffbd6')
    for(let j=0;j<14;j++)oval(mx+int(-11,10),my+int(-11,10),int(1,4),1,'#fff2bd')
    // 길게 흘러가는 구름
    for(let j=0;j<w/23;j++){
      const x=int(-20,w),y=int(round(shore*.42),shore-15),n=int(12,35)
      const col=y>shore*.68?'#ffbc9a91':'#b197de57'
      box(x,y,n*2,1,col)
      for(let i=0;i<6;i++)box(x+int(-4,n),y-int(1,4),int(4,n),int(1,2),col)
    }
    for(let i=0;i<3;i++)box(mx-mr-10+i*12,my+mr-8+i*3,22+i*6,1,'#ffcfad')
    // 석양이 비치는 여러 겹의 능선
    function ridge(floor,step,peaks,pal,pines){
      let x=-step,y=floor-int(4,peaks)
      while(x<w){
        const W=int(step/2,step),Y=floor-int(3,peaks)
        for(let dx=0;dx<W;dx++){
          const u=x+dx,v=round(y+(Y-y)*dx/W)+int(-1,1)
          box(u,v,1,floor-v+1,pal[0])
          if(Y<y)box(u,v,1,int(2,7),pal[1])
          if(dx%3===0&&pines){
            const ht=int(3,pines)
            for(let k=0;k<ht;k++)box(u-k*.18,v-ht+k,1+k*.44,1,pal[0])
          }
        }
        x+=W;y=Y
      }
    }
    ridge(shore,28,round(h*.18),['#965783','#bb6e92'])
    ridge(shore,22,round(h*.126),['#663e75','#834d81'])
    ridge(shore,46,round(h*.078),['#413766','#514172'],6)
    ridge(shore,55,7,['#273057','#383360'],5)
    box(0,shore,w,land-shore,'#4a5186')
    for(let j=0;j<w*1.4;j++){
      const x=int(0,w),y=int(shore,land-1)
      const glint=Math.abs(x-mx)<int(6,27)||Math.abs(x-x0)<int(1,35)
      box(x,y,int(1,12),1,glint?['#fca999','#ffdcab','#ce7e99'][j%3]:['#69689e','#343f75','#8874ac'][j%3])
    }
    for(let j=0;j<w*.14;j++){
      const x=int(0,w),y=shore-int(2,6)
      box(x,y,3,2,'#b66059');box(x+1,y,1,1,'#ffe69c')
      box(x,shore+int(1,3),2,1,'#d48786')
    }
    function roof(x,y,r){
      for(let dx=-r;dx<=r;dx++){
        const a=Math.abs(dx)/r
        const up=round(r*.16*a**4)
        const length=round(r*(.085+.25*(1-a**3)))
        const top=y-up-length
        box(x+dx,top,1,length+2,ink)
        box(x+dx,top+1,1,length-2,dx%3?'#303256':'#4c5381')
        box(x+dx,top,1,1,'#bc83a3')
        box(x+dx,y-up,1,1,dx%3?'#423451':'#d59a7e')
        box(x+dx,y-up+3,1,2,'#742d49')
      }
      for(const d of [-1,1])box(x+d*r-1,y-r*.25-3,2,5,ink)
    }
    function hall(x,y,r){
      const a=round(.76*r),height=round(.6*r)
      box(x-a,y-height,2*a,height,ink)
      box(x-a+2,y-height+4,2*a-4,height-6,'#a94248')
      for(let u=x-a+3;u<x+a-3;u+=5){
        box(u,y-height+5,4,height-7,'#ff953f')
        box(u,y-height+6,3,height-10,'#ffe79f')
        box(u+1,y-height+5,1,height-7,'#b34d43')
      }
      box(x-a,y-height+8,a*2,1,'#8c3544')
      box(x-a-2,y-2,a*2+4,3,ink)
      roof(x,y-height,r)
      for(const d of [-1,1]){
        box(x+d*a-1,y-height+3,3,height-5,'#7d303b')
        box(x+d*a,y-height+3,1,height-6,'#e8714b')
      }
      glow(x,y-height*.46,r,'#ff99445c')
    }
    const vx=narrow?w-18:Math.min(x0+143,w-58)
    hall(vx,shore-13,narrow?19:23);hall(vx,shore+3,narrow?29:36)
    if(!narrow){hall(vx+55,shore+6,25);hall(vx-47,shore+5,20)}
    hall(narrow?9:w*.21,shore+1,21)
    // 돌다리 난간과 풀이 자란 바닥
    for(let i=0;i<w;i+=20){
      box(i,land-15,5,15,'#30213a')
      box(i,land-15,2,15,'#af6362')
      box(i-1,land-16,7,2,'#552c47')
      box(i,land-17,5,1,'#ffb167')
    }
    for(let j=0;j<2;j++){
      box(0,land-12+6*j,w,3,'#4b2945')
      box(0,land-12+6*j,w,1,'#e89167')
    }
    box(0,land-2,w,h-land+2,ink)
    for(let i=0;i<w;i+=int(14,29)){
      box(i,land-2,26,9,'#985764');box(i,land-2,25,1,'#ffc17b')
      box(i,land+1,25,3,'#cd7869')
    }
    for(let i=0;i<w;i++)box(i,land+4,1,int(2,6),['#663c58','#6f435d','#6d3651'][i%3])
    for(let j=0;j<3;j++)for(let x=-j*11;x<w;x+=int(19,31)){
      box(x,land+9+j*8,24,7,['#402742','#2d203b','#201934'][j])
      box(x,land+9+j*8,17,1,['#6b3e56','#432a4b','#2c213c'][j])
    }
    function branch(x,y,X,Y,d){
      const cx=(x+X)/2+int(-12,12),cy=(y+Y)/2+int(-6,6)
      line(x,y,cx,cy,d,'#16172f');line(cx,cy,X,Y,d-1,'#16172f')
      line(x+1,y,cx+1,cy,d*.28,'#442944');line(cx+1,cy,X+2,Y,1,'#96405a')
    }
    function leaves(x,y,r,pal){
      for(let j=0;j<44;j++){
        const dx=int(-r,r),dy=int(-6,6)
        const u=x+dx,v=y+dy+Math.abs(dx)*.15
        oval(u,v,int(4,10),int(2,6),pal[dy>2?0:1])
        if(dy<1)for(let i=0;i<10;i++)box(u+int(-6,6),v-int(1,6),int(1,4),int(1,2),pal[int(1,3)])
      }
    }
    // 왼쪽은 붉은 매화, 오른쪽은 청송
    const plum=['#301939','#592142','#96304d','#e45461']
    const pine=['#121a32','#152941','#1e4655','#397165']
    for(const d of [1,-1]){
      const side=d===1?0:w,reach=Math.min(98,round(w*(narrow?.13:.2)))
      const pal=d===1?plum:pine
      branch(side-10,land,side-6,20,18)
      for(let i=0;i<5;i++){
        const y=round(h*(i*.125+.02)),len=round(reach*(i===0?1:i===1?.78:i===2?.37:.25))
        branch(side,y+26,side+len*d,y,6)
        for(let j=0;j<4;j++)leaves(side+len*d*j*.33,y+int(-3,4),narrow?7:19,pal)
      }
    }
    function lantern(x,y,k){
      const draw=(a,b,w,h,col)=>box(x+a*k,y+b*k,w*k,h*k,col)
      glow(x,y,24*k,'#ff642380')
      draw(-1,-16,2,25,ink);draw(-5,-8,10,16,ink)
      draw(-6,-6,12,12,'#98223c');draw(-5,-6,10,12,'#ee3e34')
      draw(-4,-5,8,10,'#ff7834');draw(-3,-5,6,10,'#ffbb4a')
      draw(-2,-4,4,8,'#fff19c')
      for(let j of [-6,5])draw(-5,j,10,1,'#ffbf43')
      draw(-1,8,2,5,'#f99d22');draw(-2,12,4,7,'#bf2834');draw(-1,12,1,8,'#ff6943')
    }
    const tx=narrow?22:Math.max(52,x0-159),ty=land-(narrow?49:73)
    box(tx-18,ty-6,8,land-ty+10,ink);box(tx-13,ty-5,2,land-ty+8,'#85454a')
    box(tx-23,ty-7,39,5,ink);box(tx-23,ty-7,39,1,'#c68661')
    lantern(tx+6,ty+(narrow?9:14),narrow?1:1.55)
    for(let i=0;i<128;i++){
      const x=int(0,w),d=Math.abs(x-x0)/(w/2),y=land+int(4,44)+15-50*d**4
      if(d>.45)leaves(x,y,int(3,9),['#101227','#131a30','#1d2c40','#273c47'])
    }
    // 앞쪽 꽃과 땅으로 이어지는 빛
    for(let j=0;j<w;j++){
      const x=int(0,w),d=Math.abs(x-x0)/(w/2),y=round(land+18-39*d**4)+int(-4,16)
      if(d<.55)continue
      line(x,y,x+int(-2,2),y-4,1,'#355266')
      if(random()<.28){box(x-1,y-6,3,2,'#dc4663');box(x,y-7,1,3,'#ff9681')}
    }
    const party=['mudang','dosa','hwarang','tiger']
    const gap=narrow?34:43,sz=narrow?41:51
    const sprites=party.map(id=>['idle','walk'].map(mode=>{
      const a=Art.make(32);drawActor(a.getContext('2d'),id,mode);return a
    }))
    const motes=Array.from({length:55},()=>[int(0,w),int(0,h),int(3,13),random()*7])
    return t=>{
      live.imageSmoothingEnabled=false
      live.drawImage(still,0,0)
      sprites.forEach((frames,i)=>{
        const x=round(x0+(i-1.5)*gap),y=land+1+(i%2?1:0)
        live.fillStyle='#382038c9';live.fillRect(x-13,y-2,27,4);live.fillRect(x-16,y-1,32,2)
        live.drawImage(frames[Math.floor(t*2.4+i*.6)%2],x-round(sz/2),y-sz+round(sz*.09),sz,sz)
      })
      for(const [x,y,v,k] of motes){
        const px=round((x+t*v)%w),py=round((y+t*v*.4+4*Math.sin(k+t))%h)
        live.globalAlpha=.66+.32*Math.cos(k+2*t)
        live.fillStyle=py<shore?'#ffd1ae':'#fff9a5';live.fillRect(px,py,v>8?2:1,1)
        if(v===10){live.fillRect(px,py-1,1,3);live.fillRect(px-1,py,3,1)}
      }
      live.globalAlpha=1
    }
  }
  function lettering(canvas){
    const c=canvas.getContext('2d'),font=Art.make(240,62),g=font.getContext('2d')
    g.font='bold 38px G';g.textBaseline='middle';g.textAlign='center'
    g.fillText('도깨비 고개',120,30,211)
    const a=g.getImageData(0,0,240,62).data
    const pixel=(x,y)=>a[(y*240+x)*4+3]>110
    for(const [r,offset,color] of [[4,4,'#17132e'],[4,0,'#17132e'],[3,0,'#b45532'],[2,1,'#441b29'],[1,0,'#682637'],[0,0,null]]){
      for(let y=0;y<62;y++)for(let x=0;x<240;x++)if(pixel(x,y)){
        c.fillStyle=color||(!pixel(x,y-1)?'#fffbe2':!pixel(x,y+1)?'#ed7027':y<24?'#fff5b7':y<31?'#ffe379':y<42?'#ffc048':'#ffa135')
        c.fillRect(x-r,y-r+offset,2*r+1,2*r+1)
      }
    }
    // 금빛 반짝임
    for(const [x,y] of [[10,32],[33,11],[203,48],[230,20],[148,9]]){
      c.fillStyle='#ffb13a';c.fillRect(x-4,y,9,1);c.fillRect(x,y-5,1,11)
      c.fillStyle='#fff6ac';c.fillRect(x-1,y-1,3,3)
      c.fillStyle='#fff';c.fillRect(x,y,1,1)
    }
  }
  return {landscape,lettering}
})()
