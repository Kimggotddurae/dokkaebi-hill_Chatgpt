// 동료 윷뽑기의 무대. 추첨과 분리된 시간·좌표만 사용한다.
// 부적과 도깨비불은 한 칸 한 도트. 팔레트와 불꽃의 세 포즈를 여기서 고칠 수 있다.
window.SummonFx=(()=>{
  const paper=[
    '....kkk....','...krwrk...','....krk....','kkkkkkkkkkk',
    'khhhhhhhhyk','kyrhhrhhryk','kyhrhrhrhyk','kyhrrrrrhyk',
    'kyrhrrrhryk','kyrwwrwwryk','kyhrrrrrhyk','kyhrhhhrhyk',
    'kyhhrrrhhyk','kyhrhrhrhyk','kyrhhhhhryk','kyyyyyyyyyk',
    'kkkkkkkkkkk','....ktk....','...kgwgk...','....krk....',
    '...krork...','...krork...','...k.k.k...'
  ]
  const flame=[
    ['....t..','...gt..','..gg...','..gt.g.','.gtggg.','gttwtgg','gtwwwtg','.twwwt.','..ttt..'],
    ['..g....','..tg...','...tg..','.g.gt..','.gtgtg.','ggtwttg','gtwwwtg','.twwwt.','..ttt..'],
    ['.....g.','..g.g..','..gtg..','..ttg..','.gtgtg.','ggttwtg','gtwwwtg','.twwwt.','..ttt..']
  ]
  const colors={k:'#2b1733',w:'#fffcef',h:'#fff5ab',y:'#ffbc44',r:'#c6293d',o:'#ff774d',t:'#70fff1',g:'#117cb0'}
  const gold='#ffd170',white='#fffbd5',aqua='#70fff1'
  function sprite(rows){
    const c=Art.make(rows[0].length,rows.length),pen=c.getContext('2d')
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
      if(key!=='.'){pen.fillStyle=colors[key];pen.fillRect(x,y,1,1)}
    }))
    return c
  }
  const charm=sprite(paper),fire=flame.map(sprite)
  function star(c,x,y,r,color){
    x=Math.round(x);y=Math.round(y)
    c.fillStyle=color
    c.fillRect(x-r,y,2*r+1,1);c.fillRect(x,y-r,1,2*r+1)
    c.fillStyle=white;c.fillRect(x-1,y-1,3,3)
  }
  // 투척 중에는 두 도깨비불이 점점 빠르게 감기고, 착지 직후에는 커진 궤도를 빠져나온다.
  function orbit(c,t,r,spin,color,h=.35*r){
    for(let i=0;i<2;i++){
      const a=spin+Math.PI*i
      for(let j=26;j>0;j--){
        const b=a-j*.052
        c.globalAlpha=(27-j)/28
        c.fillStyle=i?color:aqua
        c.fillRect(Math.round(r*Math.cos(b)),Math.round(h*Math.sin(b)),2,2)
      }
      c.globalAlpha=1
      c.drawImage(fire[(Math.floor(t*11)+i)%3],Math.round(r*Math.cos(a))-7,Math.round(h*Math.sin(a))-12,14,18)
    }
  }
  function burst(c,t,color,lucky,wave){
    if(t<0||t>1)return
    const q=1-(1-t)**3
    if(wave){
      c.globalAlpha=1-t
      c.fillStyle=color
      for(let i=0;i<192;i++){
        const a=i*Math.PI/96,r=12+q*51
        c.fillRect(Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a)),2,2)
      }
    }
    const n=lucky?32:18
    for(let i=0;i<n;i++){
      const a=i*2.4,d=(44+i*31%40)*q
      c.globalAlpha=1-t*t
      star(c,d*Math.cos(a),d*Math.sin(a)+20*t*t,Math.ceil((1-t)*(2+i%5)),i%2?gold:color)
    }
    c.globalAlpha=1
  }
  function mount(stage,card,casting){
    const reduced=Impact.reduce,particles=Impact.enabled('particles'),wave=Impact.enabled('wave')
    const lucky=stage.classList.contains('lucky'),opening=stage.classList.contains('opening')
    const color=card?Recruit.detail(card.grade).color:gold
    stage.style.setProperty('--draw-color',color)
    if(Impact.enabled('flash'))stage.classList.add('lit')
    const anchor=stage.querySelector('.revealHero,.summonCharm')
    if(!anchor)return ()=>{}
    const canvas=Art.make(320,128),c=canvas.getContext('2d')
    canvas.className='summonFx';canvas.setAttribute('aria-hidden','true')
    stage.prepend(canvas)
    c.imageSmoothingEnabled=false
    const hero=anchor.querySelector('canvas'),evolved=hero?.parentElement.dataset.ev==='1'
    const start=performance.now()
    let pose='idle',vertical,x,y
    function draw(t,p=0){
      // 같은 레이아웃에서는 매 프레임 DOM 경계를 다시 읽지 않는다.
      const portrait=$('game').classList.contains('vertical')
      if(vertical!==portrait){
        const a=anchor.getBoundingClientRect(),s=stage.getBoundingClientRect()
        x=Math.round(320*(a.left+a.width/2-s.left)/s.width)
        y=Math.round(128*(a.top+a.height/2-s.top)/s.height)
        vertical=portrait
      }
      c.clearRect(0,0,320,128)
      if(particles){
        // 바람 따라 비스듬히 흘러가는 두 깊이의 불씨
        for(let i=0;i<28;i++){
          const u=(.13*i+t*(.07+.034*(i%2)))%1
          const a=(i*103+u*112+Math.sin(i+t*2)*6)%320
          c.globalAlpha=.7*Math.sin(u*Math.PI)
          c.fillStyle=i%3?gold:aqua
          c.fillRect(Math.round(a),Math.round(128*(1-u)),1+i%2,2)
        }
        c.globalAlpha=1
      }
      c.save();c.translate(x,y)
      if(!hero){
        const f=Math.sin(Math.PI*p),close=Math.max(0,(p-.72)/.28)
        if(particles)orbit(c,t,40+f*15-32*close,t*2.9+13*p*p,gold)
        c.translate(0,Math.round(Math.sin(t*3)*3))
        c.rotate(.09*Math.sin(t*3)+Math.sin(p*Math.PI*2)*f*.62)
        c.scale(1+.29*f-.7*close,1+.29*f-.7*close)
        c.drawImage(charm,-10,-23,22,46)
      }else{
        if(particles){
          const entrance=opening?Math.max(0,1-t/.83):0
          orbit(c,t,43+4*entrance,t*2.4-4*entrance*entrance,color,40+5*entrance)
          if(opening)burst(c,(t-.13)/.69,color,lucky,wave)
        }
        // 등장 직후의 기합과 인사 동작에는 캐릭터 원본의 다른 포즈를 사용한다.
        const next=opening&&t>.17&&t<.52?'attack':t%1.35>.99?'walk':'idle'
        if(next!==pose){
          const ctx=hero.getContext('2d')
          ctx.clearRect(0,0,32,32);drawActor(ctx,card.id,next,evolved);pose=next
        }
      }
      c.restore()
    }
    if(reduced){draw(0);return ()=>{}}
    if(casting)return p=>draw(p,p)
    draw(0)
    let last=start
    function loop(now){
      if(!stage.isConnected||$('shade').hidden)return
      const t=(now-start)/1000
      if(now-last>=(opening&&t<.9?15:33)){draw(t);last=now}
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  }
  return {mount}
})()
