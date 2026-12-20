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
  function duel(k,count=6){
    const rank=Math.max(0,Math.min(9,k)),trial=Duel.simulate(rank,count)
    const tag=RecruitUI.tag
    const button=(n)=>btn('duel',n+' 대 1','mini '+(count===n?'active':''),rank+','+n)
    const fighter=(id)=>'<div class="fighter">'+actor('hwarang')+'<div class="hp"><em></em></div><b>'+tag(id)+'</b></div>'
    const preview='<div class="duelArena"><div class="duelTeam">'+Array.from({length:count},()=>fighter(trial.low)).join('')+'</div><b>대</b>'+fighter(trial.high)+'</div>'
    Dialogs.show('등급 대련',
      '<div class="rowBtns gradeSelect">'+btn('duel','◀','mini',(rank-1)+','+count,rank===0)+
      '<h3>'+tag(trial.low)+' 화랑 '+count+'명　대　'+tag(trial.high)+' 화랑 1명</h3>'+btn('duel','▶','mini',(rank+1)+','+count,rank===9)+'</div>'+
      preview+'<div id="score" role="status"></div><div class="rowBtns">'+button(5)+button(6)+'</div>'+
      '<p>같은 레벨에서 등급이 하나 오르면 체력과 공격력이 각각 '+Recruit.step+'배가 돼요. 좌우 화살표로 비교할 등급을 바꾸세요.</p>'+
      '<p class="note">레벨 1 화랑이 동시에 기본 공격을 주고받습니다. 기술·치명타·피해 편차·유물·장비는 제외해요. 원정의 체력과 엽전은 그대로입니다.</p>'+
      '<div class="rowBtns">'+btn('challenge','도전과 기록','mini')+btn('close','닫기','mini')+'</div>','duel')
    const score=$('score'),fighters=[...$('modal').querySelectorAll('.fighter')]
    const frames=trial.frames
    function paint(i){
      if(!score.isConnected||!$('shade').offsetWidth)return
      const frame=frames[i],health=[...frame.troop,frame.boss]
      fighters.forEach((el,j)=>{
        const max=j===count?frames[0].boss:frames[0].troop[j]
        el.querySelector('em').style.width=100*health[j]/max+'%'
        el.classList.toggle('defeated',!health[j])
      })
      if(i===frames.length-1){
        const living=frame.troop.filter(n=>n>0).length
        score.textContent=(trial.win?trial.low:trial.high)+' 등급 승리!　'+(trial.win?living+'명 생존':'남은 체력 '+Math.ceil(100*frame.boss/frames[0].boss)+'%')
      }else{
        score.textContent=(i+1)+'차 공방'
        setTimeout(()=>paint(i+1),175)
      }
    }
    paint($('game').classList.contains('reduce')?frames.length-1:0)
  }
  return {show,duel}
})()
