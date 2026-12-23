// 대련 화면은 판정이 끝난 뒤 각 공방의 남은 체력을 차례로 보여 준다.
window.DuelUI=(()=>{
  const tag=RecruitUI.tag
  const fighter=id=>'<div class="fighter">'+actor('hwarang')+
    '<div class="hp"><em></em></div><b>'+tag(id)+'</b></div>'
  const stats=(health,power)=>'<div class="duelStats">'+
    icon('heart')+'<span aria-label="최대 체력">'+health+'</span>'+
    icon('fight')+'<span aria-label="공격력">'+power+'</span></div>'
  function arena(trial,count){
    const first=trial.frames[0]
    return '<div class="duelArena"><div class="duelSide">'+
      '<div class="duelTeam">'+fighter(trial.low).repeat(count)+'</div>'+
      stats(first.troop[0],trial.lowPower)+'</div>'+
      '<b class="versus">대</b><div class="duelSide rival">'+
      '<div class="duelTeam">'+fighter(trial.high)+'</div>'+
      stats(first.boss,trial.highPower)+'</div></div>'
  }
  function show(k,count=2){
    const last=Recruit.grades.length-2
    const rank=Math.max(0,Math.min(last,k)),trial=Duel.simulate(rank,count)
    const button=n=>btn('duel',n+' 대 1','mini '+(count===n?'active':''),rank+','+n)
    Dialogs.show('등급 대련',
      '<div class="rowBtns gradeSelect">'+btn('duel','◀','mini',(rank-1)+','+count,rank===0)+
      '<h3>'+tag(trial.low)+' 화랑 '+count+'명　대　'+tag(trial.high)+' 화랑 1명</h3>'+
      btn('duel','▶','mini',(rank+1)+','+count,rank===last)+'</div>'+
      arena(trial,count)+'<div id="score" role="status"></div>'+
      '<div class="rowBtns duels">'+button(1)+button(2)+'</div>'+
      '<p>한 등급마다 체력과 공격력이 <b>'+Recruit.increase+'%</b>씩 올라요. 각 편에 표시된 수치는 화랑 한 명의 최대 체력과 공격력이에요.</p>'+
      '<p class="note">레벨 1 화랑끼리 동시에 기본 공격만 주고받아요. 양쪽에 물리 방어 '+Tactics.get('hwarang').defense+'%를 적용하고 기술·치명타·피해 편차·유물·장비는 제외해요. 원정의 체력과 엽전은 그대로예요.</p>'+
      '<div class="rowBtns">'+btn('challenge','도전과 기록','mini')+btn('close','닫기','mini')+'</div>','duel')
    const scenery=Art.make(400,228)
    scenery.className='duelScenery'
    paintLandscape(scenery.getContext('2d'),7)
    $('modal').querySelector('.duelArena').prepend(scenery)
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
  return {show}
})()
