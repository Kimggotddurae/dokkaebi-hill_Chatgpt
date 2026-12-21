window.Dialogs=(()=>{
  let current='',last='',onDismiss=null
  function show(title,content,mode,canClose=true,returnTo=null){
    if(!current)last=document.activeElement
    onDismiss=returnTo
    current=mode
    $('toast').classList.remove('show')
    $('shade').hidden=false
    $('modal').className='tray '+mode
    $('modal').scrollTop=0
    $('modal').innerHTML='<div class="modalTop"><h2 id="modalTitle">'+title+'</h2>'+(canClose?btn('close','×','close'):'')+'</div><div class="content">'+content+'</div>'
    Art.fill($('modal'))
    $('modal').querySelector('button')?.focus({preventScroll:true})
  }
  function close(force=false){
    if(!force&&['draft','won','lost'].includes(current))return
    if(!force&&onDismiss)return onDismiss()
    onDismiss=null
    current='';$('shade').hidden=true
    last?.focus?.({preventScroll:true})
  }
  function hero(s,i,b){
    const p=s.party[i],h=DB.heroes[p.id],evo=Run.level(p)>=3,live=b?.units[i]
    const format=n=>Math.round(n).toLocaleString('ko-KR')
    const hp=format(live?live.hp:p.hp)+' / '+format(Run.health(p))
    const power=format(live?live.power:Run.power(s,p))
    show('동료 정보','<div class="detail">'+actor(p.id,evo)+'<div><h3>'+RecruitUI.tag(p.grade)+' '+Run.names(p)+'　Lv.'+Run.level(p)+'</h3><p>체력 '+hp+'<br>공격력 '+power+'　치명타 '+Run.crit(s)+'%</p><p>경험치 '+(p.xp%3)+' / 3　'+(evo?'전직 완료':'Lv.3에 '+h[1]+' 전직')+'　장비 무기 '+s.weapon+'단 · 갑옷 '+s.armor+'단'+'</p></div></div><h3>'+h[7]+'</h3><p>'+h[8]+' 일반 공격 세 번마다 자동으로 사용합니다.'+(s.relics.includes('bead')?' 첫 기술은 두 번만 공격해도 발동합니다.':'')+'</p><p class="note">승리할 때마다 경험치를 1 얻습니다. 전직하면 모습이 바뀌고 체력과 공격력이 크게 오릅니다.</p>','hero')
  }
  function help(){
    show('고갯길 안내서','<h3>청깨비와 함께, 어디까지 갈 수 있을까?</h3><ol><li>첫 승리 후 마을이 열려요. 다섯 고개마다 더 큰 마을로 이동하고, 열 고개마다 도깨비왕과 맞섭니다. 고갯길은 끝없이 이어져요.</li><li>윷이나 모가 나오면 또 던져 보상을 모아요. 동료는 전투마다 한 번 무료로 뽑습니다. 전투 시작을 누르면 남은 무료 기회를 모두 쓰고 자동으로 싸워요.</li><li>승리하면 전원이 경험치 1을 얻고 최대 체력의 18%를 회복해요. 3레벨에 전직합니다. 마을에서 승급과 장비 강화를 해 보세요.</li><li>연속 전투는 마을을 건너뛰고 첫 유물을 고릅니다. 준비 중 마을 버튼을 누르면 쉬어갈 수 있어요. 전멸하거나 65초가 지나면 목숨을 하나 잃고 멈춰요.</li><li>왼쪽 위 금잔을 누르면 오늘의 도전과 등급 대련을 할 수 있어요. 기록은 현재 브라우저에 남아요.</li></ol><div class="rowBtns">'+btn('rules','윷점 족보','mini')+btn('challenge','도전과 기록','mini')+'</div><p class="note">스페이스바로 시작과 일시 정지 · R로 윷 던지기 · Esc로 닫기</p>','help')
  }
  function draft(s){
    show('유물을 하나 고르세요','<p>이번 원정이 끝날 때까지 효과가 유지됩니다.</p><div class="choices">'+s.draft.map(k=>btn('take',icon(k)+'<b>'+DB.relics[k][0]+'</b><span>'+DB.relics[k][1]+'</span>','choice',k)).join('')+'</div>','draft',false)
  }
  function settings(g){
    const opt=g.opt
    const line=(label,k)=>'<div class="setting">'+label+btn('opt',opt[k]?'켜짐':'꺼짐','mini '+(opt[k]?'active':''),k)+'</div>'
    const privacy=window.PrivacyUI?.setting()||''
    show('설정',line('배경 음악','music')+line('효과음','sfx')+line('동작 줄이기','reduce')+'<div class="setting">타격 연출'+btn('impacts','세부 설정','mini')+'</div>'+privacy+(opt.muted?'<p class="note">전체 음소거 중입니다. 상단 소리 버튼으로 해제할 수 있어요.</p>':'')+'<p class="note">원정은 이 브라우저에 자동 저장됩니다. 전투 중에 닫으면 직전 준비 단계부터 이어집니다.</p><div class="rowBtns">'+btn('reset','새 원정','mini')+(location.protocol.startsWith('http')&&document.querySelector('meta[name=download]')?'<a href="DokkaebiHill.zip" download class="mini">게임 다운로드</a>':'')+btn('close','닫기','mini')+'</div>','settings')
  }
  function end(s,answered=false){
    const heading=s.day?'오늘의 도전 종료':'원정 종료'
    const result=(s.stage-1)+'고개 돌파 · 최고 '+s.best+'고개'
    const actions=btn('new','다시 도전','mini active')+btn('switch',s.day?'무한 원정으로':'오늘의 도전','mini',s.day?'free':'daily')
    const survey=window.PrivacyUI?.invite(s,answered)||''
    show(heading,'<div class="ending"><div>'+s.party.map(p=>actor(p.id,Run.level(p)>=3)).join('')+'</div><h3>'+result+'</h3><p>물리친 요괴 '+s.kill+'마리 · 도깨비왕 '+Math.floor((s.stage-1)/10)+'회 격파</p></div><div class="rowBtns">'+actions+'</div>'+survey,'lost',false)
  }
  return {show,close,hero,help,draft,settings,end,get current(){return current}}
})()
