// 전투와 저장 상태를 건드리지 않는다. 닫기와 Esc 모두 안내서로 복귀한다.
window.MatchupUI=(()=>{
  const entry=()=>btn('matchups',actor('spear')+'<span>병종 상성도</span>'+actor('boar')+'<b aria-hidden="true">›</b>','matchupLink')
  function show(){
    const back=()=>{
      Dialogs.help()
      $('modal').querySelector('.matchupLink').focus({preventScroll:true})
    }
    Dialogs.show('고갯길 안내서','<canvas id="matchupChart" role="img" width="720" height="832"></canvas>'+
      btn('close','안내서로 돌아가기','mini guideBack'),'matchups',true,back)
    const chart=$('matchupChart')
    chart.setAttribute('aria-label',MatchupArt.describe())
    MatchupArt.render(chart)
    document.fonts.ready.then(()=>{if(chart.isConnected)MatchupArt.render(chart)})
  }
  return {entry,show}
})()
