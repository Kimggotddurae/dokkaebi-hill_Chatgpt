window.ChallengeUI=(()=>{
  function show(g){
    const s=g.s,day=Challenge.today(),gift=Challenge.dailyGift(day),mode=s.day?'오늘의 도전':'무한 원정'
    const saved=Challenge.get(Challenge.key(s.day?'':day))
    const hasSave=saved?.day===(s.day?'':day)&&saved.status==='ready'
    const target=s.target||0,cleared=s.stage-1
    const compare=target?(cleared>target?'이전 최고 기록을 '+(cleared-target)+'고개 앞섰어요!':'이전 최고 기록을 넘기려면 '+(1+target-cleared)+'승이 필요해요.'):'첫 원정 기록에 도전 중이에요.'
    const bar=Math.min(100,100*cleared/Math.max(1,target+1))
    const marker=Journey.nextBoss(s.stage)
    const canSwitch=g.mode==='ready'
    const swap=btn('switch',(s.day?'무한 원정':'오늘의 도전')+(hasSave?' 이어하기':' 시작'),'mini active',s.day?'free':'daily',!canSwitch)
    Dialogs.show('도전과 기록',
      '<div class="challengeHead">'+icon('trophy')+'<div><h3>'+mode+' · '+cleared+'고개 돌파</h3><span>도깨비왕 '+Math.floor(cleared/10)+'회 격파 · 다음 대결 '+marker+'고개</span></div></div>'+
      '<div class="bestGrid"><div>무한 원정 최고<b>'+Challenge.best('')+'고개</b></div><div>오늘의 최고<b>'+Challenge.best(day)+'고개</b></div></div>'+
      '<div class="pathMeter"><i style="width:'+bar+'%"></i></div><p>'+compare+'</p>'+
      '<div class="dailyGift">'+icon(gift)+'<div><h3>오늘의 도전 · '+day+'</h3><p>시작 유물 〈'+DB.relics[gift][0]+'〉 · 한국 시각 자정에 갱신돼요. 같은 날 같은 선택을 하면 윷점과 뽑기 결과도 같아요.</p></div></div>'+
      '<p class="note">이 브라우저에 두 원정의 진행과 최고 기록을 따로 저장해요. '+(canSwitch?'모드를 바꿔도 현재 원정을 이어갈 수 있어요.':'전투를 마치면 모드를 바꿀 수 있어요.')+'</p>'+
      '<div class="rowBtns">'+btn('duel','등급 대련','mini','0')+swap+'</div>','challenge')
  }
  return {show}
})()
