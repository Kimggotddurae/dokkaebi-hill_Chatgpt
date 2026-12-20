// 윷판과 윷가락. 144×126, 가락마다 중심 좌표와 기울기를 따로 정한다.
(() => {
  const W = 144, H = 126, TAU = Math.PI * 2;
  const placement = [
    {x:37, y:64, angle:14}, {x:61, y:52, angle:5},
    {x:84, y:72, angle:-10}, {x:107, y:58, angle:-20}
  ];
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
  let mat, sticks, silhouette;
  function motion(i,p) {
    const {x,y,angle}=placement[i];
    const t=Math.min(1,Math.max(0,(p-i*.022)/(.7+i*.07)));
    const arc=t<.74?Math.sin(t/.74*Math.PI):Math.sin((t-.74)/.26*Math.PI)*.16;
    const flight=Math.min(1,t/.74);
    const spread=Math.sin(flight*Math.PI);
    const roll=1-(1-flight)**1.25;
    const elevation=Math.round(arc*(i===1?15:20));
    const direction=i%2?-1:1;
    const flip=Math.cos(TAU*roll*(i%2?3:2));
    return {
      x:Math.round(x+direction*spread*6),
      y:y-elevation, elevation,
      angle:angle*Math.PI/180+direction*(TAU*roll+arc*.22),
      width: (1+.10*arc)*(.52+.48*Math.abs(flip)),
      height: 1+.10*arc, turned: flip<0, arc, t
    }
  }
  window.paintYut=function paintYut(ctx,faces=[true,false,false,true],p=1,opt={}){
    if(!mat) {
      mat=makeMat();
      sticks=[makeStick(false),makeStick(true)];
      silhouette=makeShadow(sticks[1]);
    }
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(mat,0,0);
    const layout=placement.map((_,i)=>motion(i,p));
    // 가락 양 끝의 청실과 홍실이 회전 궤적을 짧게 남긴다.
    const effects=!opt.reduce&&opt.fx?.particles!==false
    if(effects&&p>.06&&p<.78){
      for(let i=0;i<4;i++){
        for(let j=10;j>0;j--){
          const m=motion(i,p-.005*j)
          if(m.t<.055||m.t>.69)continue
          ctx.globalAlpha=(11-j)*.072
          for(const d of [-1,1]){
            const x=Math.round(m.x-d*23*Math.sin(m.angle)*m.height)
            const y=Math.round(m.y+d*23*Math.cos(m.angle)*m.height)
            ctx.fillStyle=d>0?'#61eeff':'#ff8b59'
            ctx.fillRect(x-1,y-1,3,3)
            ctx.fillStyle=ivory;ctx.fillRect(x,y,1,1)
          }
        }
      }
      ctx.globalAlpha=1
    }
    // 착지하는 순간 윷가락 양옆에 잠깐 나타나는 금실 반짝임
    if(effects)layout.forEach(({x,y,t})=>{
      if(t<.74||t>.98)return;
      const frame=(t-.74)/.24;
      const dist=Math.round(12+frame*10);
      const size=frame<.6?2:1;
      for (const dx of [-1,1]) {
        ctx.fillStyle=gold;
        ctx.fillRect(x+dx*dist,y+8-Math.round(Math.sin(Math.PI*frame)*8),size,size);
        ctx.fillStyle=ivory;
        ctx.fillRect(x+dx*(dist-3),y+13,1,1);
      }
    });
    for(const shadow of [true,false]) layout.forEach(({x,y,angle,width,height,turned,arc,elevation},i)=>{
      const flat=Boolean(faces[i])!==turned;
      ctx.save();
      if(shadow) {x+=2; y+=3+elevation}
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(width,height);
      if(shadow) ctx.globalAlpha*=.58-.34*arc;
      ctx.drawImage(shadow?silhouette:sticks[Number(flat)],-thickness/2,-length/2);
      ctx.restore();
    });
    ctx.restore();
  };
})();
