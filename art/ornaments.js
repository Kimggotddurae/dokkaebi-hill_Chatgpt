// 고유 장식. 1칸을 그래픽 원본의 1px로 맞춘다.
window.Art=(()=>{
  const make=(n=24,h=n)=>{const c=document.createElement('canvas');c.width=n;c.height=h;return c}
  const tools=['toss','play','pause','sound','mute','gear','fight']
  function symbol(ctx,k){
    if(!tools.includes(k)){drawIcon(ctx,k);return}
    function r(x,y,w,h,c='#ffedb4'){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function ln(a,b,x,y,c,w=2){
      const d=Math.max(1,Math.abs(x-a),Math.abs(y-b))
      for(let i=0;i<=d;i++)r(Math.round(a+i*(x-a)/d),Math.round(b+i*(y-b)/d),w,w,c)
    }
    if(k==='play'){for(let i=0;i<8;i++)r(6+i*1.5,4+i,2,16-2*i)}
    if(k==='pause'){r(5,4,5,16);r(14,4,5,16)}
    if(k==='sound'||k==='mute'){
      r(2,9,5,7);for(let i=0;i<6;i++)r(6+i,9-i,1,7+i*2)
      if(k==='mute'){ln(15,9,20,14,'#ff8b72');ln(20,9,15,14,'#ff8b72')}
      else{r(14,9,2,7);r(18,7,2,11);r(17,6,2,2);r(17,17,2,2)}
    }
    if(k==='gear'){
      for(let n=0;n<8;n++){
        r(Math.round(9.5+8*Math.cos(n*.7854)),Math.round(9.5+8*Math.sin(n*.7854)),5,5)
      }
      r(5,7,14,10);r(7,5,10,14);r(9,9,6,6,'#44384f')
    }
    if(k==='toss'){
      const ink='#532736'
      for(const [x,y] of [[2,5],[9,6]]){
        ln(x,y,x+6,y+12,ink,6)
        ln(x+1,y+1,x+7,y+13,x===2?'#fff1c7':'#cb6a31',4)
        ln(x+2,y+2,x+7,y+12,'#ffcd79',2)
        r(x+1,y+1,4,2,'#e53d30');r(x+7,y+15,4,2,'#3976b9')
      }
      r(18,0,2,7);r(16,2,6,3)
    }
    if(k==='fight'){
      for(let i=0;i<2;i++){
        ctx.save();if(i){ctx.translate(24,0);ctx.scale(-1,1)}
        ln(3,3,19,19,'#24554b',4);ln(4,4,15,15,'#eafaff',3);ln(3,4,15,16,'#a7d7e8')
        ln(12,18,18,12,'#6d4d37',3);ln(12,18,18,12,'#ffdc70');r(19,19,3,3,'#ffce55')
        ctx.restore()
      }
    }
  }
  function fill(node=document){
    for(let el of node.querySelectorAll('[data-art]')){
      const c=make();symbol(c.getContext('2d'),el.dataset.art);el.replaceChildren(c);el.removeAttribute('data-art')
    }
    for(let el of node.querySelectorAll('[data-actor]')){
      const c=make(32);drawActor(c.getContext('2d'),el.dataset.actor,'idle',el.dataset.ev==='1');el.replaceChildren(c);el.removeAttribute('data-actor')
    }
  }
  function roof(){
    const c=document.querySelector('#roof').getContext('2d')
    const r=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
    const ink='#21172a',gold='#ffcc69',light='#fff1a1',d='#873631'
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(180,0);c.scale(-1,1)}
      // 기와지붕의 용마루와 처마
      r(9,21,81,17,ink);r(8,22,82,10,d);r(11,30,79,3,'#cf5733');r(8,25,82,2,gold)
      for(let x=3;x<90;x+=6){
        const drop=Math.min(6,Math.floor((x-3)/3))
        const y=5+drop
        r(x,y,6,16,ink);r(x,y+2,6,10,'#24495c');r(x+1,y+2,3,10,'#387886');r(x+1,y+2,1,9,'#6ba59d')
        r(x,y+13,6,1,'#57a395');r(x+1,y+14,4,1,'#2b585d')
      }
      for(let x=18;x<89;x++){
        let y=Math.max(0,10-Math.floor((x-18)/3))
        r(x,y+3,1,6,ink);r(x,y+4,1,3,'#256171');r(x,y+4,1,1,'#6bae9c')
      }
      r(3,3,5,7,ink);r(4,4,3,4,gold);r(5,4,2,2,light)
      for(let j=0;j<4;j++){r(21+j*9,28,6,4,ink);r(22+j*9,28,4,3,'#429681');r(23+j*9,29,2,1,light)}
      r(33,25,57,24,ink);r(35,26,55,21,'#b06a39');r(36,27,54,19,'#ffdb7c');r(37,28,53,17,'#6d302c');r(39,29,51,15,'#46212d')
      r(42,36,14,1,'#ec9147');r(49,33,3,7,'#eda953');r(47,35,7,3,gold);r(50,36,1,1,light)
      // 붉은 매듭
      r(13,27,4,28,ink);r(14,28,2,26,'#ffc754');r(10,34,10,9,ink);r(11,33,8,10,'#ae302f');r(12,34,6,7,'#f15a39')
      r(13,34,2,7,'#ff9560');r(12,42,6,2,gold);r(10,47,10,14,ink);r(12,46,6,16,'#ab282e')
      r(12,47,2,13,'#f44331');r(15,47,2,15,'#e94432');r(11,47,8,2,'#efaa48')
      c.restore()
    }
    r(88,2,4,4,gold);r(86,4,8,2,gold);r(88,4,4,1,light)
  }
  async function logo(){
    const c=document.querySelector('#logo').getContext('2d')
    await document.fonts.load('bold 24px G','도깨비 고개')
    const stamp=make(145,36),g=stamp.getContext('2d')
    g.font='bold 24px G';g.textBaseline='middle';g.fillText('도깨비 고개',0,17,114)
    const data=g.getImageData(0,0,145,36).data
    // 글꼴을 한 번 도트로 고정한 뒤 외곽선과 금박을 입힌다.
    for(let [extra,dy,col] of [[2,2,'#100e20'],[2,0,'#221624'],[1,2,'#96462b'],[1,0,'#552737'],[0,0,null]]){
      for(let y=0;y<36;y++)for(let x=0;x<122;x++)if(data[(145*y+x)*4+3]>90){
        c.fillStyle=col||(y<13?'#fff9cf':y<19?'#ffe993':y<24?'#ffc862':'#ffa444')
        c.fillRect(38+x-extra,y+dy-extra,1+extra*2,1+extra*2)
      }
    }
    // 작은 청깨비
    const rows=['....a......a....','...aya....aya...','...ayaa..aaya...','...ayyyyyyyya...','..attggggggtta..','.atggggttggggta.','.agttggggggttga.','aaggaatggtaaggaa','atgwwaaggaaww gta'.replace(' ',''),'atgwwkggggkwwgta','aagppggggggppgaa','.attwwwwwwwwtta.','..atwakkkkawta..','...btwwkkwwtb...','....abbttbba....','.......aa.......']
    const pal={a:'#170f24',b:'#243656',t:'#126376',g:'#34c7b1',y:'#ffcf5b',w:'#fff2cd',p:'#ff7b65',k:'#462135'}
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(pal[v]){c.fillStyle=pal[v];c.fillRect(2+x*2,2+y*2,2,2)}}))
  }
  return {make,fill,roof,logo}
})()
