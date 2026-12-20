// 320 × 88. x는 건물 중심, y는 건물이나 나무의 발치다. 1칸은 원본 1픽셀.
// 마을 번호에 따라 건물과 하늘을 고르고, 같은 마을은 한 번만 그린다.
(() => {
  const W=320,H=88, cache=new Map()
  // 하늘 위·아래, 먼 산, 가까운 산, 산의 양지, 산기슭, 구름, 구름 그늘
  const skies=[
    ['56b6ed','fffaca','a4d8d9','629fb0','84c7c3','417f90','fffdeb','d9f3fd'],
    ['5394e5','ffe9d3','adbfe5','747fae','999bcb','4b6a8c','fff2e5','eadff4'],
    ['2b7cc0','ffead5','7aaada','445580','627eb0','233c63','fff1c6','c5d7e6'],
    ['a35d99','ffcd87','e18c80','934e70','b96f82','5f3959','ffd6a3','ffac82'],
    ['4b3f9e','ffcadd','ab94df','6359ae','8976d0','483e85','fff8ec','dfcaff'],
    ['116e96','b5f4ff','7cbddc','4b86ab','67aeb9','28547e','fffbed','c0eafa'],
    ['39266b','fe97b1','a45ca3','613d8b','8a65ad','392863','ffe9bf','ffc1cd']
  ]
  const leaves=[
    ['183c4d','247058','70ad45','b3d957'], // 느티
    ['612f5a','ba4972','fd8ca1','ffcebf'], // 벚꽃
    ['48243e','a3373c','ef662e','ffc23f'], // 단풍
    ['302a5c','7b4b98','c47ed0','ffd6ee'], // 하늘꽃
    ['1b3244','205957','3c906a','7cb251']  // 소나무
  ]
  // 먹선, 기와 골, 등, 빛, 추녀 테두리
  const tiles=[
    ['1d233b','313451','555e79','8897ad','b8c9d2'],
    ['172343','154564','20728b','59a9ab','f3bd68'],
    ['342044','633573','a65583','e98d8d','ffdb78']
  ]
  const ink='291b33',light='fff3c8',gold='ffbe47'
  window.paintVillage=function paintVillage(ctx,tier=1){
    const n=Math.min(5,tier), variant=n<5?n-1:4+(tier-5)%3
    if(cache.has(variant)){ctx.putImageData(cache.get(variant),0,0);return}
    const sky=skies[variant], color={}
    const image=ctx.createImageData(W,H), pixels=new Uint32Array(image.data.buffer)
    let seed=1729+variant*101
    const rnd=(a,b)=>a+Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*(b+1-a))
    const pick=a=>a[rnd(0,a.length-1)]
    function r(x,y,w,h,c){
      x=Math.round(x);y=Math.round(y)
      const left=Math.max(0,x),right=Math.min(W,x+Math.round(w))
      if(left>=right)return
      if(!color[c]){const v=parseInt(c,16);color[c]=0xff000000|(v&255)<<16|(v&0xff00)|(v>>16)}
      for(let k=Math.max(0,y);k<Math.min(H,y+Math.round(h));k++)pixels.fill(color[c],k*W+left,k*W+right)
    }
    function oval(x,y,w,h,c){
      for(let i=-h;i<=h;i++){
        const d=Math.round(w*Math.sqrt(1-(i/(h+.1))**2))
        r(x-d,y+i,2*d+1,1,c)
      }
    }
    function stroke(x,y,u,v,c,size=1){
      const m=Math.max(Math.abs(u-x),Math.abs(v-y),1)
      for(let j=0;j<=m;j++)r(x+(u-x)*j/m,y+(v-y)*j/m,size,size,c)
    }
    function shade(a,b,t){
      return [0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
    }
    function cloud(x,y,w){
      for(let k=0;k<14;k++){
        const t=rnd(-w,w),s=rnd(2,5)+Math.round((w-Math.abs(t))*.16)
        oval(x+t,y-s+2,s+2,s,sky[6]);oval(x+t,y-s+5,s+3,s-1,sky[7])
      }
      r(x-w-4,y,2*w+12,1,sky[6])
      r(x-w-8,y+3,w,1,sky[6])
    }
    function star(x,y,c){
      r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,'ffffff')
    }
    // 산 능선의 좌우 면과 절벽을 서로 다른 색으로 채운다.
    function peak(x,y,w,far){
      const base=far?sky[2]:sky[3],sun=far?sky[2]:sky[4]
      let split=0
      for(let j=0;j<60-y;j++){
        const a=Math.round(w*(j/(60-y))**.78)
        split=Math.max(-a,Math.min(a,split+rnd(-2,2)))
        const edge=x-a+rnd(-1,1)
        r(edge,y+j,a*2+2,1,base)
        r(edge,y+j,a+split,1,sun)
        if(!far&&n===3&&j<5)r(edge,y+j,a+2,1,'c8e3f1')
        if(!far&&j>6&&rnd(0,3)===0)stroke(edge,y+j,edge-3,y+j+6,base)
      }
    }
    for(let i=0;i<12;i++)r(0,i*5,W,5,shade(sky[0],sky[1],i/11))
    if(n===5)for(let i=0;i<65;i++){
      const x=rnd(0,319),y=rnd(0,35)
      if(i%8)r(x,y,1,1,light);else star(x,y,'f1deff')
    }
    const sunX=[0,211,64,232,224,85][n],sunY=[0,19,19,17,24,20][n]
    oval(sunX,sunY,14,14,n===5?'dbb6ff':n===4?'ffad5a':'fff4a2')
    oval(sunX,sunY,12,12,n>=4?'ffefa9':'fffde6')
    if(n===5)oval(sunX,sunY,10,10,'fffce9')
    for(let i=0;i<35;i++)r(rnd(0,320),rnd(3,35),rnd(1,19),1,pick([sky[6],sky[7]]))
    for(const [x,y,w] of [[24,16,20],[125,25,24],[289,15,26],[190,30,19]])cloud(x,y,w)
    for(let i=-5;i<350;i+=19)peak(i,rnd(17,35),rnd(21,51),true)
    for(let i=-6;i<350;i+=34)peak(i,rnd(n===3?8:22,38),rnd(19,45),false)
    for(let i=0;i<120;i++)oval(rnd(0,320),rnd(48,55),rnd(4,19),rnd(3,10),sky[5])
    for(let i=0;i<4;i++){
      const x=(n===5?207:109)+i*9,y=9+(i%3)*3
      stroke(x-2,y-1,x,y+1,sky[5]);stroke(x,y+1,x+3,y-1,sky[5])
    }
    function tree(x,y,h,type){
      const pal=leaves[type],dir=x>160?-1:1
      const limb=(a,b,u,v,w)=>{
        stroke(a,b,u,v,ink,w+1);stroke(a+1,b,u+1,v,'653441',w);stroke(a+1,b,u+1,v,'a25b43')
      }
      limb(x,y,x-4*dir,y-h*.44,Math.ceil(h/14))
      limb(x-4*dir,y-h*.44,x+dir*5,y-h*.95,2)
      limb(x,y-h*.56,x-12*dir,y-h*.73,1)
      limb(x,y-h*.52,x+13*dir,y-h*.66,1)
      const tufts=[]
      for(let j=0;j<36;j++){
        const dx=rnd(-17,17),a=x+dx,b=y-h+Math.round(Math.abs(dx)*.56)+rnd(-4,4)
        tufts.push([a,b,rnd(4,9),rnd(3,6)])
      }
      for(let i=0;i<4;i++)for(const [a,b,w,z] of tufts){
        if(i>1&&rnd(0,2)===0)continue
        oval(a-i,b-2*i,Math.max(2,w-i*2),Math.max(1,z-i),pal[i])
      }
      for(let j=0;j<38;j++){
        const dx=rnd(-22,20)
        r(x+dx,y-h+Math.abs(dx)*.56+rnd(-10,6),rnd(1,3),1,pick(pal.slice(1)))
      }
    }
    function lantern(x,y){
      r(x,y,1,10,ink);r(x-2,y+2,5,6,'942638');r(x-2,y+3,5,3,'ff4a2a')
      r(x-1,y+3,2,3,'ffa53c');r(x-1,y+1,3,1,gold);r(x,y+8,1,3,gold)
    }
    // 용마루와 처마의 곡률을 따로 둔다.
    function roof(x,y,w,h,t){
      const c=tiles[t]
      for(let j=-w;j<=w;j++){
        const q=Math.abs(j)/w,up=Math.round(h*.39*q**6)
        const top=y-h-Math.round(q**4*4)+Math.max(0,Math.round((q-.69)*3.63*h))
        const end=y-up
        r(x+j,top,1,end-top+3,c[0]);r(x+j,top+2,1,end-top-2,c[1])
        if(q<.7)r(x+j,top,1,1,c[3])
        r(x+j,end,1,1,c[4])
        if(j%3===0)r(x+j,end+1,1,1,c[3])
      }
      for(let j=-w+3;j<=w-3;j+=4){
        const q=Math.abs(j)/w,a=x+Math.round(j*.70),b=y-h+2-Math.round(q**4)
        const d=y-Math.round(h*.39*q**6)-2
        stroke(a,b,x+j,d,c[2]);stroke(a-1,b,x+j-1,d,c[0])
        stroke(a,b,a+(x+j-a)*.44,b+(d-b)*.44,c[3])
      }
      for(const dir of [-1,1]){
        const u=x+dir*w,v=y-Math.round(h*.39)
        stroke(x+dir*Math.round(w*.69),y-h-1,u,v-1,c[0],2)
        stroke(x+dir*Math.round(w*.69),y-h-2,u,v-2,c[3])
        r(u-1,v-4,3,3,c[0]);r(u,v-5,1,2,c[4])
      }
    }
    function hanok(x,y,w,h,t=0,open=false){
      const a=w-7,b=y-h
      r(x-a-2,y-2,2*a+5,4,ink);r(x-a-1,y-2,2*a+3,2,'cab097')
      r(x-a,b,2*a+1,h-2,'582b38')
      for(let j=x-a;j<x+a-4;j+=6){
        r(j+1,b+5,5,h-9,n===4?'ffb540':n===5?'ffe5a4':'ecb67c')
        r(j+2,b+5,1,h-9,'a55036');r(j+1,b+8,5,1,'a55036')
      }
      if(open){r(x-6,b+4,13,h-6,ink);r(x-3,b+6,7,h-8,'78423c')}
      for(const j of [-a,-7,6,a-1]){
        r(x+j-1,b+2,4,h-4,ink);r(x+j,b+3,2,h-6,'ba382c');r(x+j,b+5,1,h-8,'f16f35')
      }
      r(x-a-3,b,2*a+7,5,'13434c');r(x-a-3,b+4,2*a+7,1,'da502b')
      for(let i=x-a-3;i<x+a+4;i+=4){r(i,b+2,2,2,'56c09b');r(i,b+2,1,1,gold)}
      roof(x,b,w,Math.round(6+w*.18),t)
      for(const dir of [-1,1])lantern(x+dir*(a-3),b+3)
    }
    function thatch(x,y,w){
      r(x-w+4,y-14,2*w-7,15,'5c3629');r(x-w+5,y-10,2*w-9,10,'ffe1a0')
      for(const d of [-1,1]){
        r(x+d*(w-6),y-13,2,13,'643234')
        r(x+d*(w-11)-2,y-8,5,5,'6f3931');r(x+d*(w-11),y-8,1,5,'edbc73')
      }
      r(x-4,y-9,9,10,ink);r(x-3,y-8,6,9,'8b5035');r(x,y-7,1,8,'4e3031')
      for(let j=-w;j<=w;j++){
        const top=y-11-Math.round(w*.44*Math.sqrt(1-(j/w)**2)),len=y-10-top
        r(x+j,top-1,1,len+rnd(0,2),'643332')
        r(x+j,top,1,len,pick(['b86424','ce7323']))
        r(x+j,top,1,Math.round(len*.65)+rnd(-1,1),'efa42e')
        r(x+j,top,1,Math.min(len,rnd(1,4)),'ffe072')
      }
      for(const d of [-1,1])stroke(x+d*5,y-11-w*.44,x+d*(w-6),y-11,'a55c28')
    }
    function flag(x,y,dir,c){
      r(x,y-27,2,28,ink);r(x,y-26,1,25,'bb6b44');r(x,y-29,2,3,gold)
      for(let i=0;i<=14;i++){
        const q=Math.round(Math.sin(i*.37)*1.5)
        r(x+dir*i,y-26+q,1,10,ink);r(x+dir*i,y-25+q,1,8,c)
        if(i<10&&i>2)r(x+dir*i,y-24+q,1,1,gold)
      }
      r(x+dir*6-1,y-21,3,3,light)
    }
    function stairs(x,y,w){
      for(let i=0;i<8;i++){
        r(x-w-i*2-3,y+2*i,w*2+i*4+7,2,'766578')
        r(x-w-i*2,y+2*i,w*2+i*4+1,1,'fbe2b3')
      }
      for(const d of [-1,1]){
        stroke(x+d*(w+1),y-2,x+d*(w+17),y+14,'fff3ca',2)
        for(let j=0;j<5;j++)r(x+d*(w+j*4+1),y+j*4-4,2,5,'ffeac6')
      }
    }
    function person(x,y,c){
      r(x-2,y-5,5,4,ink);r(x-2,y-4,4,3,c);r(x-1,y-7,3,3,'ffa66c')
      r(x-2,y-8,5,2,ink);r(x-1,y-9,2,1,ink);r(x-1,y,1,1,ink);r(x+1,y,1,1,ink)
    }
    function stall(x,y,c){
      r(x-13,y-16,27,17,'402133')
      r(x-14,y-5,29,6,'90432a');r(x-14,y-5,29,1,'ffba59')
      for(let i=-15;i<15;i+=5){
        const hue=i%2?c:'ffefb9'
        r(x+i,y-16,5,6,hue);r(x+i+1,y-10,3,1,hue)
      }
      r(x-16,y-17,32,2,'6d2f37')
      for(let i=-11;i<11;i+=4){
        oval(x+i,y-6,2,1,pick(['ffc634','bcdb56','f74633']));r(x+i-1,y-7,1,1,light)
      }
    }
    function water(y){
      r(0,y,W,H-y,'286997');r(0,y+3,W,H-y,'3aadd0')
      for(let i=0;i<130;i++)r(rnd(0,319),rnd(y+2,87),rnd(2,8),1,pick(['71dbd4','26789a','c5f2df']))
    }
    function island(x,y){
      oval(x,y+1,21,3,'28637d')
      oval(x,y,18,3,'463849')
      oval(x,y-1,15,3,n===3?'a14930':'49905e')
      for(let i=0;i<12;i++)r(x+rnd(-12,12),y+rnd(-2,0),2,1,n===3?'f59832':'a6dc78')
    }
    function wall(){
      r(0,52,W,20,'403848')
      for(let j=0;j<5;j++)for(let x=-(j%2)*6;x<W;x+=12){
        r(x,52+j*4,11,3,pick(['777187','898699','686679']))
        r(x,52+j*4,11,1,'aaa4a5')
      }
      for(let x=0;x<W;x+=9){
        r(x,45,8,7,'473c4c');r(x,46,8,1,'d0b4a1');r(x,47,7,4,'8b8391');r(x+3,48,2,3,'392d47')
      }
      oval(160,64,14,12,'c4a68e');oval(160,64,11,10,ink)
      r(146,64,29,8,'c4a68e');r(149,64,23,8,ink);r(152,62,17,10,'652f34')
      for(let x=153;x<168;x+=4)r(x,62,2,10,'8d4231')
      r(159,61,2,11,ink)
    }
    // 초가와 장터
    if(n<3){
      r(0,55,W,33,n===1?'8cba38':'af784a')
      r(0,68,W,22,'edba69')
      for(let i=0;i<200;i++)r(rnd(1,319),rnd(68,87),rnd(1,5),1,pick(['cb8b4b','ffdd96']))
      for(let x=28;x<320;x+=38)thatch(x,55,17)
      if(n===1){
        tree(94,64,35,0);tree(244,64,29,0)
        thatch(41,64,26);thatch(126,67,32);thatch(273,66,25)
        hanok(193,64,32,17,0,true)
        for(let x=12;x<111;x+=7)r(x,65,2,9,'7d4232')
        for(const y of [67,71])r(9,y,105,2,'ad6531')
        person(153,70,'d73940');person(162,72,'2a77b9')
        for(let i=0;i<55;i++){
          const x=rnd(29,106),y=rnd(73,76)
          r(x,y-2,1,3,'60933a');r(x-1,y-3,2,2,pick(['fff6c4','ff973a','e54446']))
        }
        water(77);stairs(190,70,11)
        for(const x of [253,267,276])oval(x,78,6,2,'5eb658')
      }else{
        tree(74,62,29,1);tree(247,61,28,1)
        hanok(30,63,32,17);hanok(287,64,30,17)
        hanok(160,63,46,19,1,true);hanok(160,35,31,13,1)
        for(const x of [40,82,121,207,248,289])stall(x,rnd(69,75),pick(['df3747','158a87','ee7531']))
        for(let i=0;i<17;i++)person(rnd(20,301),rnd(75,86),pick(['d53948','455cad','28875e','f5edc2']))
        for(const x of [99,221])flag(x,64,x<160?1:-1,'c62a3a')
      }
    }
    // 성곽과 왕궁
    if(n===3||n===4){
      water(71)
      for(const x of [24,74,247,297])hanok(x,53,26,14,n===3?0:1)
      if(n===3){
        wall()
        hanok(160,54,43,15,0);hanok(160,29,30,13,0)
        for(const x of [56,99,221,264])flag(x,48,x<160?-1:1,x%2?'c52e28':'2f618e')
        for(const x of [101,213]){island(x,78);tree(x,76,29,2)}
        stairs(160,72,14)
      }else{
        r(0,55,W,16,'84464c')
        for(let x=0;x<W;x+=8){r(x,55,6,14,'a3372d');r(x,56,4,11,'f6ac51');r(x,58,4,2,'83293c')}
        r(0,68,W,3,'ffc479')
        for(const x of [78,242])hanok(x,67,33,18,0)
        hanok(160,69,58,20,1,true);hanok(160,33,41,15,1)
        for(const x of [105,215])flag(x,66,x<160?-1:1,'dc3924')
        stairs(160,69,28)
        for(const x of [58,90,224,260])lantern(x,56)
        for(const x of [25,285]){island(x,79);tree(x,77,42,1)}
      }
    }
    // 신선계의 부유하는 누각과 구름다리
    if(n===5){
      for(let x=0;x<345;x+=34)cloud(x,rnd(61,74),29)
      for(const d of [-1,1]){
        const x=160+d*107
        for(let i=0;i<30;i++){
          const w=34-i+rnd(-3,2)
          r(x-w,48+i,w*2,1,'443269')
          r(x-w+1,48+i,w,1,'654f9d')
          r(x+w*.5,48+i,w*.4,1,'503c88')
          r(x-w*.75,48+i,2,1,'9674c0')
          r(x+w*.5,48+i,1,1,'a18ccd')
        }
        r(x-32,48,65,3,'78dfc7');r(x-8,49,9,39,'78e5f7');r(x-7,49,3,39,'ffffff')
        for(let j=0;j<14;j++)r(x+rnd(-8,1),rnd(51,76),1,3,pick(['9cefff','dafcff','ffffff']))
        hanok(x,47,27,15,2)
        for(let i=0;i<7;i++)star(x+rnd(-42,42),rnd(10,76),gold)
      }
      hanok(160,68,49,20,2,true);hanok(160,33,34,14,1)
      for(const x of [116,204])tree(x,72,24,3)
      stairs(160,68,19)
      for(let x=0;x<355;x+=39)cloud(x,rnd(84,92),31)
      for(const x of [117,191,214])star(x,rnd(13,31),light)
    }
    if(n!==4){
      if(n===3){island(5,79);island(309,77)}
      tree(5,78,56,[0,0,1,2,1,3][n]);tree(309,76,50,[0,0,1,2,1,3][n])
    }
    for(const d of [-1,1])for(let i=0;i<48;i++){
      const x=rnd(0,61),y=85+Math.floor(x*.15)+rnd(-5,4)
      oval(d===1?x:319-x,y,7,5,pick(n===5?leaves[3]:n===3?leaves[2]:leaves[0]))
    }
    cache.set(variant,image);ctx.putImageData(image,0,0)
  }
})()
