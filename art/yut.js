// 144×126 윷판을 캔버스 아래 중앙에 놓는다. 위쪽 투명 여백만큼 높이 던질 수 있다.
(() => {
  const W=144, H=126;
  const {motion,placement}=ThrowTiming;
  function canvas(w,h) {
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    return c.getContext('2d');
  }
  const ink='#241831', brass='#ed9e42', gold='#ffd775', ivory='#fff3bf';

  // 명주 방석의 둘레와 자수는 처음에 한 번만 그려 둔다.
  function makeMat() {
    const g=canvas(W,H);
    const dot=(x,y,c,w=1,h=1)=>{
      g.fillStyle=c; g.fillRect(Math.floor(x),Math.floor(y),w,h);
    };
    let seed=191;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let j=0;j<H;j++) {
      const d=Math.min(j,H-1-j);
      dot(0,j, d<1?'#945231':d<2?'#ffefac':d<5?'#eeb661':d<10?'#f4c479':'#fbd88e',W);
    }
    for(let i=0;i<900;i++){
      dot(random()*W,random()*H,random()>.45?'#ab4a2322':'#fffddd4f',1+random()*3);
    }
    // 방석 주위 금박 문살
    for (const dx of [1,-1]) for (const dy of [1,-1]) {
      function point(x,y,col) {dot(dx===1?x:W-x-1,dy===1?y:H-1-y,col);}
      for(let i=4;i<66;i++) {
        point(i,4,'#a85232');point(4,i,'#a85232');
        if(i<30) {point(i,6,ivory);point(6,i,ivory)}
      }
      for(let x=0;x<21;x++) for(let y=0;y<21;y++) {
        const dist=Math.abs(x-10)+Math.abs(y-10);
        if(dist<10)point(x+3,y+3,
          dist===9?ink:dist===8?ivory:dist===7?brass:dist===6?'#823b35':dist>3?'#bb3532':dist===3?'#f3683d':dist===2?gold:ivory);
      }
      for(let x=0;x<2;x++)for(let y=0;y<2;y++)point(x+10,y+10,ivory);
    }
    // 깔개 외곽의 두께와 그림자
    const radius=(x,y)=>Math.hypot(x*.9,y);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
      const d=radius(x-73,y-66);
      if(d<60) dot(x,y,d<58?'#713532':d<59?'#aa583b':'#bf7b44');
    }
    for(let y=0;y<H;y++)for(let x=0;x<W;x++) {
      const dx=x-71.5,dy=y-61.5,d=radius(dx,dy);
      if(d>60.5)continue;
      const a=Math.atan2(dy,dx*.9), light=dx*.45+dy;
      const braid=Math.sin(a*80 + d*1.4);
      const luster=light<-35?ivory:light<20?gold:brass;
      let col;
      if(d>59) col=ink;
      else if(d>58)col=light<8?ivory:'#854132';
      else if(d>55)col=braid>0.35?luster:braid>-.35?'#f0a846':'#b06932';
      else if(d>54)col='#672932';
      else if(d>53)col='#cd4e3a';
      else if(d>49) {
        const e=Math.abs(d-51)+Math.abs(Math.sin(20*a))*2.5;
        col=e<.9?ivory:e<1.6?gold:e<2.1?brass:'#8d2533';
      }
      else if(d>48)col='#652636';
      else if(d>47)col=luster;
      else if(d>46)col='#7a442d';
      else if(d>45)col='#14243a';
      else if(d>44)col='#146064';
      else if(d>43)col=Math.sin(a*72)>0?'#58b0a0':'#165359';
      else if(d>42)col='#146064';
      else {
        col=d>40?'#12394a':d>37?'#13434d':d>33?'#134d53':'#16545a';
        if ((x+y)%8===0 && (x-y)%8===0)col='#296168';
        if(d>22&&d<23) col='#33736d';
        if(d>24&&d<25) col=Math.sin(a*32)>.08?'#33736d':col;
        if(d>29&&d<32)col=Math.sin(a*16)>0.93?'#2f696a':col;
        if(d<20) {
          const top=radius(dx+10,dy-4)<10,bottom=radius(dx-10,dy+4)<10;
          col= (top||(!bottom&&dy<dx*.4))?'#245961':'#18424f';
        }
        if(random()>.965)col='#194754';
      }
      dot(x,y,col);
    }
    // 네 방향 꽃매듭
    const motif=['....iii....','...igggi...','..igrrrgi..','.igrpiprgi.','igrrpwpprgi','igrwwgwwrgi','igrrpwpprgi','.igrpiprgi.','..igrrrgi..','...igggi...','....iii....'];
    const palette={i:ink,g:gold,w:ivory,p:'#ff8747',r:'#bc212f'};
    for(const [cx,cy] of [[72,10],[72,113],[15,62],[128,62]]) {
      motif.forEach((row,y)=>[...row].forEach((k,x)=>{
        if(palette[k])dot(cx+x-5,cy+y-5,palette[k]);
      }));
    }
    return g.canvas;
  }

  // 윷가락 앞면과 뒷면 그래픽. 세 개의 X는 등(둥근 쪽)에만 그린다.
  const thickness=16, length=60;
  function makeStick(flat) {
    const g=canvas(thickness,length);
    const pixel=(x,y,c)=>{g.fillStyle=c;g.fillRect(x,y,1,1)};
    const wood=flat
      ?[ink,'#c57838','#ffdc7c','#fff1ac','#fff6bf','#fff8cd','#fff8cd','#fff8cd','#fff4b8','#fff4b8','#fff3ac','#ffed9d','#ffe38a','#e6a64c','#a15a2b',ink]
      :[ink,'#b75b31','#ef9244','#ffbd60','#ffdc8e','#ffdc8e','#ffd172','#fec25a','#ffb852','#ffb14d','#fa9f45','#e38436','#cc652e','#a54a29','#743232',ink];
    const red=['#7d2231','#c52c39','#ff5444','#ffa35b','#891d35'];
    const blue=['#322457','#175489','#108fbb','#65deeb','#343155'];
    for (let y=0;y<length;y++) for (let x=0;x<thickness;x++) {
      const j=Math.min(y,length-1-y), i=Math.min(x,thickness-1-x);
      const bevel=i+j;
      if(bevel<3)continue;
      let c=wood[x];
      if(i===0||j===0||bevel===3)c=ink;
      else if(bevel===4||j===1)c=y<10?'#ffdc84':'#8e422d';
      else if(j===2)c=y<10?ivory:'#b1532b';
      else if(j===3&&y>10)c='#e79440';
      else if (j>=5&&j<=8) {
        const band=y<10?red:blue;
        c=band[x<2?0:x<4?2:x<6?3:x<11?2:x<13?1:4];
        if (j===5||j===8)c=band[x<12?0:4];
        if (x===4&&j===7)c=ivory;
      }
      // 짧게 끊어진 나뭇결
      else if ((x===4&&y>9&&y<19)||(x===10&&y>32&&y<40)||
               (x===7&&y>15&&y<19)||(x===12&&y>18&&y<27)||
               (x===5&&y>31&&y<37)||(x===4&&y>39&&y<49)||
               (x===7&&y>40&&y<44)||(x===8&&y>23&&y<25))
        c=flat?'#ffce74':'#ee9642';
      else if(flat&&((x===6&&y>24&&y<30)||(x===11&&y>26&&y<33)||(x===4&&y>31&&y<36)))c='#fff';
      pixel(x,y,c);
    }
    if(!flat){
      for(const cy of [16,30,44]) {
        for(let q=0;q<9;q++)for(const xx of [3+q,11-q]) {
          const yy=cy+q-4;
          pixel(xx,yy+1,'#67182a');pixel(xx+1,yy,'#9b202b');pixel(xx,yy,'#721927');
        }
      }
    }
    return g.canvas;
  }

  function makeShadow(stick) {
    const g=canvas(thickness,length);
    g.drawImage(stick,0,0);
    g.globalCompositeOperation='source-in';
    g.fillStyle='#120a1f';
    g.fillRect(0,0,thickness,length);
    return g.canvas;
  }
  // 양쪽 면마다 정면 도트 1장과 좌우 옆면 3장씩, 모두 14장을 미리 찍는다.
  const sideColors=['#582139','#963335','#bd6336','#e58c43','#ffbc5f','#ffe599','#fff6d2']
  function sideFrame(source,offset){
    if(!offset)return source
    const g=canvas(thickness,length),edge=Math.abs(offset)*2,side=offset<0?1:-1
    const left=side===1?0:edge
    g.imageSmoothingEnabled=false
    g.drawImage(source,left,0,thickness-edge,length)
    for(let j=0;j<edge;j++){
      const x=side===1?thickness-edge+j:edge-1-j
      for(let y=0;y<length;y++){
        const d=Math.min(y,length-1-y)
        if(d<1||d<=j/3)continue
        const shade=1+Math.round(3*(1-j/edge))
        g.fillStyle=j===edge-1||d===1?ink:d<9?
          (y<10?['#902440','#ff7b51'][j%2]:['#293260','#4288c3'][j%2]):
          sideColors[shade+(j===1?2:0)]
        g.fillRect(x,y,1,1)
      }
    }
    // 회전 방향을 읽을 수 있게 좁은 반사광을 다른 위치에 찍는다.
    const x=8+offset*2
    g.fillStyle='#fff4b6'
    g.fillRect(x,11+edge,1,7);g.fillRect(x,37-edge,1,4)
    return g.canvas
  }
  let mat, silhouette, rolls;
  const parabola=t=>4*t*(1-t);
  // 청실과 홍실의 궤적. 프레임 속도에 관계없이 직전 약 30ms를 그린다.
  function trails(ctx,p,space){
    for(let i=0;i<4;i++){
      for(let j=15;j>0;j--){
        const m=motion(i,p-.0023*j,space,false);
        if(m.air<.13)continue;
        ctx.globalAlpha=(16-j)*.053;
        for(const d of [-1,1]){
          const x=Math.round(m.x-d*25*Math.sin(m.angle)*m.height);
          const y=Math.round(m.y+d*25*Math.cos(m.angle)*m.height);
          ctx.fillStyle=d>0?'#61eeff':'#ff8b59';
          ctx.fillRect(x-1,y-1,3,3);
          ctx.fillStyle=ivory;ctx.fillRect(x,y,1,1);
        }
      }
    }
    ctx.globalAlpha=1;
  }
  // 이륙할 때 당겨지는 금실과 네 가락이 각각 바닥에 닿을 때 튀는 별.
  function accents(ctx,layout,p){
    layout.forEach(({x,landed},i)=>{
      const stick=placement[i];
      const lift=(p-stick.launch)/.15;
      if(lift>0&&lift<1){
        const len=Math.round(parabola(lift)*14);
        for(const sign of [-1,1]){
          ctx.fillStyle=sign===1?gold:ivory;
          const edge=stick.x+sign*8;
          const top=stick.y+17-Math.round(lift*36);
          ctx.fillRect(edge,top,1,len);
          ctx.fillRect(edge+sign*3,top+len+1,2,2);
        }
      }
      if(landed<0||landed>=.15)return;
      const t=landed/.15;
      const r=Math.round(4*(1-t));
      for(const sign of [-1,1]){
        const u=x+sign*Math.round(11+13*t);
        const v=stick.y+9-Math.round(parabola(t)*11);
        ctx.fillStyle=gold;
        ctx.fillRect(u-r,v,2*r+1,1);
        ctx.fillRect(u,v-r,1,2*r+1);
        ctx.fillStyle=ivory;
        ctx.fillRect(u,v,1,1);
        ctx.fillRect(u+sign*5,v+5,1,1);
      }
    });
  }
  // 가락은 높아져도 그림자는 방석에 남는다.
  function draw(ctx,m,i,face,shadow){
    const {x,y,groundX,angle,width,height,turned,air}=m;
    ctx.save();
    if(shadow) {
      ctx.translate(groundX+2,placement[i].y+3);
      ctx.globalAlpha*=.58-.33*air;
    }else ctx.translate(x,y);
    ctx.rotate(angle);
    const scale=shadow?1-.36*air:1;
    ctx.scale(width*scale,height*scale);
    const row=Number(Boolean(face)!==Boolean(turned))
    ctx.drawImage(shadow?silhouette:rolls[row][3+(m.faceStep||0)],-thickness/2,-length/2);
    ctx.restore();
  }
  window.paintYut=function paintYut(ctx,faces=[true,false,false,true],p=1,opt={}){
    if(!mat) {
      mat=makeMat();
      const sticks=[makeStick(false),makeStick(true)];
      rolls=sticks.map(sprite=>Array.from({length:7},(_,i)=>sideFrame(sprite,i-3)));
      silhouette=makeShadow(sticks[1]);
    }
    const {width,height}=ctx.canvas;
    const space={top:Math.max(0,height-H),side:Math.max(0,Math.floor((width-W)/2))};
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,width,height);
    ctx.translate(space.side,space.top);
    ctx.drawImage(mat,0,0);
    const layout=placement.map((_,i)=>motion(i,p,space,opt.reduce));
    layout.forEach((m,i)=>draw(ctx,m,i,faces[i],true));
    if(!opt.reduce&&opt.fx?.particles!==false&&p>0&&p<1){
      // 2장의 짧은 잔상. 동작 줄이기와 파편 설정을 그대로 따른다.
      layout.forEach((m,i)=>{
        if(m.air<.25)return
        for(const [delay,alpha] of [[.031,.13],[.016,.26]]){
          ctx.globalAlpha=alpha*m.air
          draw(ctx,motion(i,p-delay,space,false),i,faces[i],false)
        }
      })
      ctx.globalAlpha=1
      trails(ctx,p,space);
      accents(ctx,layout,p);
    }
    layout.forEach((m,i)=>draw(ctx,m,i,faces[i],false));
    if(opt.reduce&&p>0&&p<1) {
      // 네 칸이 하나씩 차는 정적인 진행 표시
      for(let i=0;i<4;i++){
        ctx.fillStyle=ink;ctx.fillRect(52+11*i,107,8,6);
        ctx.fillStyle=p>=i*.25?gold:'#886149';ctx.fillRect(53+11*i,108,6,4);
      }
    }
    ctx.restore();
  };
})();
