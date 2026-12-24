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
    if(!force&&['draft','won','lost','casting'].includes(current))return
    if(!force&&onDismiss)return onDismiss()
    onDismiss=null
    current='';$('shade').hidden=true
    last?.focus?.({preventScroll:true})
  }
  function help(){
    show('고갯길 안내서','<h3>청깨비와 함께, 어디까지 갈 수 있을까?</h3>'+MatchupUI.entry()+'<ol><li>첫 윷으로 한 명을 뽑아 1대1로 시작해요. 2·3·5·7·9고개마다 한 명씩 더 출전할 수 있어요. 새 칸이 열려도 동료는 무작위로 뽑아요. 같은 직업이 나오면 빈칸은 그대로 두고 높은 등급을 유지하며 경험치 1을 얻어요.</li><li>동료 윷뽑기에서 윷이나 모가 나오면 자동으로 한 번 더 던져요. 윷·윷 또는 모·모만 희귀 6직업 중 한 명이 나와요('+Recruit.rarePercent+'%). 나머지는 일반 18직업 중 한 명이에요. 희귀 직업은 짝이 되는 일반 직업보다 기본 체력과 공격력이 약 '+Jobs.bonus+'% 높고 고유 기술을 써요. F~X 등급은 따로 정해져요.</li><li>3고개부터 붉은 표식을 단 적군이 요괴와 섞여 나와요. 양쪽 모두 병종에 따라 피해가 '+MatchupBonus.strong+'% 또는 '+MatchupBonus.soft+'% 늘어요. 위의 병종 상성도를 확인하세요.</li><li>편성에서 다음 적을 보고 동료와 이동할 칸을 차례로 눌러요. 대기 동료와 출전 동료를 누르면 교대합니다. 초상화에서 능력치와 특기를 확인하세요.</li><li>첫 승리 후 마을이 열려요. 연무장에서는 보유 동료만 승급해요. 다섯 고개마다 더 큰 마을로 이동하고, 열 고개마다 도깨비왕과 맞섭니다. 고갯길은 끝없이 이어져요.</li><li>전투용 윷점에서 윷이나 모가 나오면 한 번 더 던져요. 동료 윷뽑기는 따로 전투마다 한 번 무료예요. 남은 무료 뽑기는 전투 시작 때 사용해요.</li><li>승리하면 출전한 동료가 경험치 1을 얻고 최대 체력의 18%를 회복해요. 3레벨에 전직합니다. 마을에서 승급과 장비 강화를 해 보세요. 객주 금고에 맡긴 돈은 승리마다 잔액의 '+Vault.rate+'%가 더해져요. 1냥 미만은 버리고, 새 원정을 시작하면 금고도 비워져요.</li><li>연속 전투는 마을을 건너뛰고 동료를 자동으로 뽑아요. 유물은 첫 번째를 고릅니다. 준비 중 마을 버튼을 누르면 쉬어갈 수 있어요. 전멸하거나 65초가 지나면 목숨을 하나 잃고 멈춰요.</li><li>왼쪽 위 금잔을 누르면 오늘의 도전과 등급 대련을 할 수 있어요. 기록은 현재 브라우저에 남아요.</li></ol><div class="rowBtns">'+btn('rules','윷점 족보','mini')+btn('challenge','도전과 기록','mini')+'</div><p class="note">스페이스바로 시작과 일시 정지 · R로 윷 던지기 · Esc로 닫기</p>','help')
  }
  function draft(s){
    show('유물을 하나 고르세요','<p>이번 원정이 끝날 때까지 효과가 유지됩니다.</p><div class="choices">'+s.draft.map(k=>btn('take',icon(k)+'<b>'+DB.relics[k][0]+'</b><span>'+DB.relics[k][1]+'</span>','choice',k)).join('')+'</div>','draft',false)
  }
  function settings(g){
    const opt=g.opt
    const line=(label,k)=>'<div class="setting">'+label+btn('opt',opt[k]?'켜짐':'꺼짐','mini '+(opt[k]?'active':''),k)+'</div>'
    const privacy=window.PrivacyUI?.setting()||''
    show('설정',line('배경 음악','music')+line('효과음','sfx')+'<div class="setting">타격 연출'+btn('impacts','세부 설정','mini')+'</div>'+privacy+(opt.muted?'<p class="note">전체 음소거 중입니다. 상단 소리 버튼으로 해제할 수 있어요.</p>':'')+'<p class="note">원정은 이 브라우저에 자동 저장됩니다. 전투 중에 닫으면 직전 준비 단계부터 이어집니다.</p><div class="rowBtns">'+btn('reset','새 원정','mini')+(location.protocol.startsWith('http')&&document.querySelector('meta[name=download]')?'<a href="DokkaebiHill.zip" download class="mini">게임 다운로드</a>':'')+btn('close','닫기','mini')+'</div>','settings')
  }
  function end(s,answered=false){
    const heading=s.day?'오늘의 도전 종료':'원정 종료'
    const result=(s.stage-1)+'고개 돌파 · 최고 '+s.best+'고개'
    const actions=btn('new','다시 도전','mini active')+btn('switch',s.day?'무한 원정으로':'오늘의 도전','mini',s.day?'free':'daily')
    const survey=window.PrivacyUI?.invite(s,answered)||''
    show(heading,'<div class="ending"><div>'+s.party.map(p=>actor(p.id,Run.level(p)>=3)).join('')+'</div><h3>'+result+'</h3><p>물리친 요괴 '+s.kill+'마리 · 도깨비왕 '+Math.floor((s.stage-1)/10)+'회 격파</p></div><div class="rowBtns">'+actions+'</div>'+survey,'lost',false)
  }
  return {show,close,help,draft,settings,end,get current(){return current}}
})()
