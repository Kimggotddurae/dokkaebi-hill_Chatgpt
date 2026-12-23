// 화면 상태와 사용자 입력. 전투와 윷점 결과는 각각 독립적인 시스템에서 계산한다.
(() => {
  const opt={speed:1,music:true,sfx:true,muted:false,reduce:matchMedia("(prefers-reduced-motion: reduce)").matches,fx:{}}
  try{Object.assign(opt,JSON.parse(localStorage.getItem('palja.opts')||'{}'))}catch{}
  const g={s:null,opt,mode:'ready',paused:false,message:'',time:0,timer:0,go:false}
  const draw=()=>HUD.update(g)
  const pref=()=>{
    Sounds.settings(opt.music&&!opt.muted,opt.sfx&&!opt.muted)
    Impact.configure(opt)
    $('game').classList.toggle('reduce',opt.reduce)
    try{localStorage.setItem('palja.opts',JSON.stringify(opt))}catch{}
  }
  function ready(message=''){
    const s=g.s
    g.b=new Battle(s)
    g.accumulator=0
    g.mode='ready';g.paused=false;g.message=message;g.timer=0;g.go=false
    Effects.clear();HUD.notice('');draw();Sounds.scene(false)
    if(s.status!=='ready')Dialogs.end(s)
    else if(s.draft.length)Dialogs.draft(s)
    else if(s.arrival&&Village.open(s)){
      s.arrival=false;Run.save(s);town('inn')
    }
  }
  function toss(go=false){
    const due=Yut.cost(g.s)
    if(g.mode!=='ready'||g.paused||!Yut.toss(g.s))return
    window.Stats?.event('toss',g.s,!go,due)
    Run.save(g.s)
    g.throwPlan=ThrowTiming.plan(g.s.throws.at(-1),opt)
    g.mode='toss';g.timer=0;g.go=go;draw()
    Sounds.play('toss',{plan:g.throwPlan,duration:g.throwPlan.duration,reduce:opt.reduce})
  }
  function battle(){
    const s=g.s
    if(!s.party.length){
      s.auto=false;g.go=false
      return RecruitUI.show(s)
    }
    if(Invites.pending(s)&&!s.auto){
      g.go=false
      return RecruitUI.show(s)
    }
    if(Yut.cost(s)===0)return toss(true)
    const old=s.party.map(p=>Run.level(p))
    // 두 번째 전투부터 남은 무료 뽑기는 전투 시작 때 사용한다.
    g.message=''
    if(s.freeDraw){
      const card=Recruit.draw(s)
      if(!card){s.auto=false;g.go=false;return RecruitUI.show(s)}
      window.Stats?.event('draw',s,card,0)
      g.message='무료 뽑기 · '+card.grade+' '+DB.heroes[card.id][0]+(card.dup?' 경험치 +1':' 합류!')
      Run.save(s)
      if($('game').classList.contains('vertical')||['X','SSR','SR','S'].includes(card.grade))HUD.toast(g.message)
      if(['X','SSR','SR','S'].includes(card.grade))Sounds.play('jackpot')
    }
    const bonus=Yut.commit(s)
    g.accumulator=0
    g.b=new Battle(s,bonus,(type,data)=>{
      window.Stats?.event('effect',type,data,g.b.time)
      Effects.emit(type,data)
    })
    window.Stats?.event('start',s,g.b,bonus)
    g.mode='battle';g.timer=0;g.go=false
    g.paused=false;Sounds.scene(true);Sounds.play('start')
    for(let u of g.b.units.filter(v=>!v.enemy)){
      if(u.i>=old.length||old[u.i]<u.level){
        const message=u.i>=old.length?'합류!':old[u.i]<3&&u.level>=3?'전직!':'레벨 업!'
        Effects.emit('grow',{u,v:u,total:message})
        Sounds.play('evolve')
      }
    }
    draw()
  }
  function togglePause(){
    if(['after','toss'].includes(g.mode))return HUD.toast('잠시만 기다려 주세요.')
    g.paused=!g.paused;draw()
  }
  function start(){
    if(g.paused||g.mode==='battle')togglePause()
    else if(g.mode==='ready')battle()
  }
  function town(tab='inn',feedback=''){
    if(g.mode!=='ready'||!Village.open(g.s))return HUD.toast('고개를 넘은 뒤 다음 전투를 준비할 때 마을이 열려요.')
    g.timer=0;g.go=false
    VillageUI.show(g.s,tab,feedback)
  }
  function buy(id){
    if(Dialogs.current!=='town'||g.mode!=='ready')return
    const tab=$('modal').dataset.tab
    const before=g.s.gold,owned=Formation.all(g.s).some(p=>p.id===id)
    const msg=Village.buy(g.s,tab,id)
    if(!msg)return
    window.Stats?.event('buy',g.s,tab,id,before-g.s.gold,owned)
    ready(msg);town(tab,msg);Sounds.play('coin')
  }
  function switchRun(day,restart=false){
    if(g.mode!=='ready')return
    if(!restart&&(!g.s.day||g.s.day===Challenge.today()))Run.save(g.s)
    g.s=restart?Run.fresh(day):Run.load(day)
    Challenge.select(day)
    Run.save(g.s)
    Dialogs.close(true)
    ready(day?'오늘의 도전 · 시작 유물 '+DB.relics[Challenge.dailyGift(day)][0]:'무한 원정')
  }
  function click(action,v){
    const s=g.s
    if(['toss','after'].includes(g.mode)&&!['sound','auto','speed'].includes(action))return
    if(!['toss','start','sound','buy','vault','draw'].includes(action))Sounds.play('button')
    switch(action){
      case 'rules':YutUI.rules(s);break
      case 'help':Dialogs.help();break
      case 'matchups':MatchupUI.show();break
      case 'settings':Dialogs.settings(g);break
      case 'privacy':PrivacyUI.consent();break
      case 'survey':PrivacyUI.survey(s);break
      case 'consent':case 'rate':case 'reason':case 'respond':case 'back-end':
        PrivacyUI.action(action,v,s);break
      case 'close':Dialogs.close();break
      case 'opt':
        opt[v]=!opt[v]
        if(v!=='reduce'&&opt[v])opt.muted=false
        pref();Dialogs.settings(g);draw();break
      case 'impacts':ImpactUI.show(opt);break
      case 'fx':opt.fx[v]=opt.fx[v]===false;pref();ImpactUI.show(opt);break
      case 'sound':
        if(!opt.music&&!opt.sfx){opt.muted=false;opt.music=opt.sfx=true}
        else opt.muted=!opt.muted
        pref();Sounds.play('button')
        HUD.toast(opt.muted?'소리 꺼짐':'소리 켜짐');draw();break
      case 'speed':opt.speed=opt.speed===1?2:opt.speed===2?3:1;pref();$('speed').textContent=opt.speed+'×';break
      case 'pause':togglePause();break
      case 'toss':toss();break
      case 'start':start();break
      case 'auto':
        if(!s.party.length)return RecruitUI.show(s)
        s.auto=!s.auto
        if(g.mode==='ready')g.timer=0
        if(!s.auto)g.go=false
        $('auto').setAttribute('aria-checked',s.auto)
        HUD.toast(s.auto?'마을을 건너뛰고 첫 후보와 첫 유물을 자동 선택해요.':'연속 전투를 껐어요.')
        break
      case 'formation':
        if(g.mode==='ready'&&s.party.length){g.go=false;g.timer=0;FormationUI.show(s)}
        break
      case 'position':case 'inspect':
        if(g.mode==='ready'&&Dialogs.current==='formation')FormationUI.action(s,action,v,msg=>ready(msg))
        break
      case 'summon':if(g.mode==='ready'){g.go=false;g.timer=0;RecruitUI.show(s)}break
      case 'choose':
        if(g.mode==='ready'&&Dialogs.current==='summon'&&Invites.select(s,v)){
          Run.save(s);RecruitUI.show(s)
          $('modal').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
        }
        break
      case 'draw':{
        if(g.mode!=='ready'||Dialogs.current!=='summon')return
        const due=Recruit.cost(s)
        const card=Recruit.draw(s)
        if(!card)return
        window.Stats?.event('draw',s,card,due)
        // 공개 연출 중 닫아도 같은 동료와 차감된 비용이 남는다.
        Run.save(s)
        RecruitUI.cast(s,card,opt,()=>{ready();RecruitUI.show(s,true)})
        break
      }
      case 'rates':RecruitUI.rates(s);break
      case 'summoned':HeroUI.show(s,Number(v),null,()=>RecruitUI.show(s));break
      case 'challenge':ChallengeUI.show(g);break
      case 'duel':{
        const [rank,count]=v.split(',').map(Number)
        DuelUI.show(rank,count);break
      }
      case 'switch':switchRun(v==='daily'?Challenge.today():'');break
      case 'town':town(v||'inn');break
      case 'depart':
        if(Dialogs.current==='town'&&Village.open(s)){
          Dialogs.close();g.paused=false;start()
        }
        break
      case 'buy':buy(v);break
      case 'vault':{
        if(g.mode!=='ready'||Dialogs.current!=='town'||$('modal').dataset.tab!=='vault')return
        const msg=VaultUI.transfer(s,v)
        if(msg){draw();town('vault',msg);Sounds.play('coin')}
        break
      }
      case 'lives':HUD.toast('목숨 '+s.lives+'개 남음 · 패배 시 하나를 잃고 전원 회복합니다.');break
      case 'money':HUD.toast('지갑 '+s.gold+'냥 · 객주 금고 '+s.vault.balance+'냥 · 마을에서 입출금할 수 있어요.');break
      case 'luck':HUD.toast('행운 '+Run.luck(s)+'% 확률로 윷가락 통일 · 치명타 '+Run.crit(s)+'%');break
      case 'hero':HeroUI.show(s,Number(v),g.mode==='battle'?g.b:null);break
      case 'relic':Dialogs.show('보유 유물','<div class="detail">'+icon(v)+'<div><h3>'+DB.relics[v][0]+'</h3><p>'+DB.relics[v][1]+'</p></div></div>','relic');break
      case 'relics':HUD.toast('짝수 전투 승리 보상이나 마을 장터에서 유물을 얻을 수 있어요.');break
      case 'take':if(s.draft.includes(v)){
        s.relics.push(v);s.draft=[];Run.save(s);Dialogs.close(true);Sounds.play('evolve');ready(DB.relics[v][0]+' 획득!');break
      }break
      case 'reset':Dialogs.show('새 원정','<p>현재 모드의 동료와 엽전, 금고 잔액이 초기화돼요. 최고 기록을 남기고 다시 시작할까요?</p><div class="rowBtns">'+btn('close','취소','mini')+btn('new','처음부터','mini')+'</div>','reset');break
      case 'new':
        if(s.status==='lost')window.Stats?.event('retry',s)
        switchRun(s.day?Challenge.today():'',true);break
    }
  }
  function animate(dt){
    const s=g.s
    window.Stats?.event('seconds',dt)
    g.time+=dt
    g.timer+=dt
    if(g.mode==='ready'){
      const revealTime=Yut.last(s)?.extra ? 1.05 : .48
      if((g.go&&g.timer>revealTime)||(s.auto&&g.timer>(s.access&&!s.throws.length?2.4:1.35)))battle()
    }else if(g.mode==='toss'){
      const p=Math.min(1,g.timer/g.throwPlan.duration)
      YutUI.paint(s,p,g.throwPlan)
      if(p>=1){
        g.mode='ready';g.timer=0;g.throwPlan=null
        const row=Yut.last(s)
        const chain=s.throws.length>1&&Yut.result(s.throws.at(-2)).extra
        Sounds.play(row.extra?(chain?'combo':'jackpot'):s.throws.length>1?'pair':'coin')
        g.message=row.extra?'윷점 보상을 쌓고 무료로 한 번 더!':'윷점 보상은 전투 시작 때 적용돼요.'
        draw();YutUI.land(g)
      }
    }else{
      if(g.timer>.82&&g.mode==='battle'&&$('notice').firstChild)HUD.notice('')
      // 배속·프레임 속도에 상관없이 하루의 전투 판정을 일정하게 유지한다.
      const delta=1/60
      g.accumulator+=dt*opt.speed
      while(g.accumulator>=delta){
        Effects.tick(delta)
        if(g.mode==='battle'&&!Effects.freeze)g.b.tick(delta)
        if(g.mode==='after')g.b.time+=delta
        g.accumulator-=delta
      }
      HUD.hp(g)
      if(g.mode==='battle'&&g.b.done){
        g.mode='after';g.timer=0
        const won=g.b.done==='win'
        window.Stats?.event('finish',s,g.b,won,won?Journey.reward(s):0)
        draw()
        const king=s.stage%10===0
        const overtook=won&&s.target>0&&s.stage===s.target+1
        const label=king?'도깨비왕 격파!':s.stage+'고개 돌파!'
        HUD.notice(won?(overtook?'최고 기록 추월!':label):'원정대가 쓰러졌습니다',won?'경험치 +1　엽전 +'+Journey.reward(s)+'냥'+VaultUI.receipt(Vault.next(s)):'목숨 −1')
        Sounds.play(won?(king||overtook?'final':'win'):'lose')
      }else if(g.mode==='after'&&g.timer>1.45){
        const won=g.b.done==='win'
        s.report=g.b.report||''
        const result=Run.finish(s,g.b.units,won)
        let msg=won?'엽전 +'+result.gold+'냥 · 마을 방문 가능':s.report||'목숨 −1 · 모두 회복했어요.'
        if(won&&s.auto&&s.draft.length){
          const first=s.draft[0]
          s.relics.push(first);s.draft=[];Run.save(s)
          msg=DB.relics[first][0]+' 자동 획득'
        }
        if(won&&(s.stage-1)%5===0){
          msg=Journey.town(Journey.tier(s.stage))+' 도착!'
          if(s.auto)HUD.toast(msg)
        }
        if(result.passed)msg='이전 최고 기록 추월!'
        if(!won&&s.report)HUD.toast(s.report+' · 목숨 −1')
        ready(msg)
      }
    }
  }
  let last=0,dayCheck=0
  // 영입창 뒤의 전장은 이미 멈춰 있다. 새 전장을 만들었을 때만 배경을 다시 채운다.
  let paintedBattle=null
  function frame(now){
    const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now
    // 자정이 지나도 진행 중인 전투와 보상 선택을 끝낸 뒤에 모드를 바꾼다.
    if(g.s.day&&now>=dayCheck&&g.mode==='ready'&&!Dialogs.current&&!document.hidden){
      dayCheck=now+1000
      if(g.s.day!==Challenge.today()){
        switchRun('')
        if(!Dialogs.current)HUD.toast('날짜가 바뀌어 무한 원정으로 돌아왔어요.')
      }
    }
    if(!Dialogs.current&&!g.paused&&!document.hidden)animate(dt)
    if(!Dialogs.current||paintedBattle!==g.b){
      Field.paint(g.b,g.time)
      paintedBattle=g.b
    }
    YutSpirit.paint(g.time,!Dialogs.current&&!g.paused&&g.mode==='ready')
    requestAnimationFrame(frame)
  }
  document.addEventListener('click',e=>{
    if(!g.s)return
    Sounds.unlock()
    if(e.target===$('shade'))return Dialogs.close()
    if(e.target===$('world')&&!Dialogs.current){
      const index=Field.heroAt(e.clientX,e.clientY)
      if(index>=0)click('hero',index)
      return
    }
    const b=e.target.closest('button')
    if(b&&!b.disabled)click(b.dataset.action,b.dataset.value)
  })
  document.addEventListener('keydown',e=>{
    if(!g.s||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
    Sounds.unlock()
    if(e.key==='Escape'){Dialogs.current?Dialogs.close():click('pause');return}
    if(Dialogs.current){
      if(e.key==='Tab'){
        const btns=[...$('modal').querySelectorAll('button:enabled,a')]
        let idx=btns.indexOf(document.activeElement)
        btns[(idx+(e.shiftKey?-1:1)+btns.length)%btns.length]?.focus();e.preventDefault()
      }
      return
    }
    if(e.code==='Space'){e.preventDefault();click('start')}
    if(e.code==='KeyR')click('toss')
  })
  document.addEventListener('visibilitychange',()=>Sounds.suspend(document.hidden))
  window.addEventListener('resize',HUD.resize)
  TitleUI.open(opt,()=>{
    g.s=Run.load(Challenge.active())
    HUD.resize();pref();Art.roof();Art.logo();ready()
    Sounds.unlock();Sounds.play('button')
    requestAnimationFrame(frame)
  })
})()
