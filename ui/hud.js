const $=id=>document.getElementById(id)
const icon=(id,cl='')=>'<i class="'+cl+'" data-art="'+id+'"></i>'
const actor=(id,ev=false)=>'<i data-actor="'+id+'" data-ev="'+Number(ev)+'"></i>'
const btn=(what,txt,cl='',value='',disabled=false)=>'<button class="'+cl+'" data-action="'+what+'" data-value="'+value+'" '+(disabled?'disabled':'')+'>'+txt+'</button>'
window.HUD=(()=>{
  const root=$('game')
  function resize(){
    // 모바일에서는 배율 적용 전 캔버스가 window.innerWidth를 넓힐 수 있다.
    const {clientWidth:width,clientHeight:height}=document.documentElement
    const vertical=height>width*.97
    const tall=height>width*1.62
    root.classList.toggle('tall',tall)
    root.classList.toggle('vertical',vertical)
    root.style.setProperty('--z',Math.min(width/(vertical?796:1344),height/(tall?1364:vertical?1138:808)))
  }
  function roster(s,idle){
    const cap=Formation.cap(s.stage)
    $('partyCount').textContent=s.party.length+' / '+cap+(s.reserve.length?' · 대기 '+s.reserve.length:'')
    $('formation').disabled=!idle||!s.party.length
    $('relicCount').textContent=s.relics.length+' / 5'
    $('crew').innerHTML=Array.from({length:6},(_,i)=>{
      const p=s.party[i]
      if(i>=cap)return btn('formation',Formation.stages[i]+'고개','portrait closedSlot','',true)
      if(!p)return btn(s.reserve.length?'formation':'summon',s.reserve.length?'교대':'+ 영입','portrait openSlot','',!idle)
      return btn('hero',actor(p.id,Run.level(p)>=3)+'<span class="ct"><b>'+Run.names(p)+'</b><small class="tight">Lv.'+Run.level(p)+' '+RecruitUI.tag(p.grade)+'</small><span class="hp"><em></em></span></span>','portrait',i)
    }).join('')
    $('treasures').innerHTML=Array.from({length:5},(_,i)=>s.relics[i]?btn('relic',icon(s.relics[i]),'slot',s.relics[i]):btn('relics','','slot empty')).join('')
    ;[...$('treasures').children].forEach((e,i)=>e.setAttribute('aria-label',s.relics[i]?DB.relics[s.relics[i]][0]:'유물 안내'))
  }
  function hp(g){
    const s=g.s,live=g.mode==='battle'||g.mode==='after'
    ;[...$('crew').querySelectorAll('em')].forEach((e,i)=>{
      const p=live?g.b.units[i]:s.party[i]
      const f=p.hp/(live?p.max:Run.health(p))
      e.style.width=f*100+'%';e.style.backgroundColor=f<.3?'#f26a5d':''
      e.parentNode.parentNode.parentNode.style.opacity=f<=0?.46:1
    })
    const boss=g.b.units.find(u=>u.boss)
    $('boss').innerHTML=boss?boss.name+'<div class="hp"><em style="background:#fe6358;width:'+boss.hp/boss.max*100+'%"></em></div>':''
  }
  function update(g){
    const s=g.s,idle=g.mode==='ready',busy=g.mode==='toss',battling=g.mode==='battle'
    $('gold').textContent=Journey.short(s.gold)
    $('lives').innerHTML=Array.from({length:3},(_,i)=>icon('heart',s.lives<=i?'spent':'')).join('')
    $('luck').textContent=Run.luck(s)
    const round=Journey.chapter(s.stage),tier=Journey.tier(s.stage)
    $('place').innerHTML=Journey.wave(s.stage)[0]+'<small>'+s.stage+'고개</small>'
    $('stage').classList.toggle('daily',!!s.day)
    $('route').innerHTML=DB.waves.map((w,i)=>{
      const reached=s.stage-round+i+1
      const mark=s.target===reached&&s.target>=s.stage?' target':''
      const state=i===round-1?'here':i<round-1?'past':i===9?'last':i===4?'fifth':''
      return '<i class="'+state+mark+'"></i>'
    }).join('')
    $('trail').textContent=tier+'구역 · '+Journey.town(tier)
    $('challenge').classList.toggle('daily',!!s.day)
    $('challenge').innerHTML=icon('trophy')+(s.day?'오늘':'도전')+'<small>최고 '+s.best+'</small>'
    $('town').classList.toggle('locked',!idle||!s.access)
    $('town').title=idle&&s.access?Journey.town(tier):'전투에서 승리한 뒤 방문하세요'
    $('speed').textContent=g.opt.speed+'×'
    $('pause').setAttribute('aria-label',g.paused?'계속하기':'일시 정지')
    $('pause').innerHTML=icon(g.paused?'play':'pause')
    const audible=!g.opt.muted&&(g.opt.sfx||g.opt.music)
    $('sound').innerHTML=icon(audible?'sound':'mute')
    $('sound').setAttribute('aria-label',audible?'소리 끄기':'소리 켜기')
    $('auto').setAttribute('aria-checked',s.auto)
    YutUI.update(g)
    const empty=!s.party.length
    $('auto').disabled=empty
    $('summon').disabled=!idle
    $('summon').innerHTML=RecruitUI.tile(s,idle)
    $('log').textContent=g.paused?'일시 정지':battling?g.message||'자동 전투 중':idle?g.message||(empty?'첫 동료를 뽑아 보세요!':s.stage===1&&!s.throws.length?'첫 고개를 넘으면 마을이 열려요!':''):''
    $('start').disabled=busy||g.mode==='after'
    $('start').innerHTML=g.paused?icon('play')+'계속하기':battling?icon('pause')+'일시 정지':busy?'준비 중':empty?icon('toss')+'첫 동료 뽑기':Invites.pending(s)&&!s.auto?icon('toss')+'동료 선택':icon('fight')+'전투 시작'
    $('cover').innerHTML=g.paused?btn('pause',icon('play')+' 계속하기','resume'):''
    roster(s,idle);hp(g);Art.fill()
  }
  let timeout
  function toast(txt){
    $('toast').textContent=txt;$('toast').classList.add('show')
    clearTimeout(timeout);timeout=setTimeout(()=>$('toast').classList.remove('show'),1950)
  }
  function notice(text,body=''){
    $('notice').innerHTML=text?'<strong>'+text+'</strong>'+(body?'<br><small>'+body+'</small>':''):''
  }
  return {resize,update,hp,toast,notice}
})()
