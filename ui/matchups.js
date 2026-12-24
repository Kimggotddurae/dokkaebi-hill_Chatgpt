// 전투와 저장 상태를 건드리지 않는다. 닫기와 Esc 모두 안내서로 복귀한다.
window.MatchupUI=(()=>{
  const entry=()=>btn('matchups',actor('spear')+'<span>병종 상성도</span>'+actor('boar')+'<b aria-hidden="true">›</b>','matchupLink')
  function table(){
    const representatives=Object.fromEntries(Jobs.byRole.map(([id])=>[Tactics.get(id).type,id]))
    const job=type=>actor(representatives[type])+type
    const rows=Object.entries(MatchupBonus.table).map(([type,r])=>
      '<tr><th scope="row">'+job(type)+'</th><td>'+job(r.strong)+'</td><td>'+job(r.soft)+'</td></tr>'+
      '<tr><td colspan="3">'+r.why+'</td></tr>').join('')
    return '<table class="roleChart"><caption>병종끼리 싸울 때의 추가 피해</caption><thead><tr>'+
      '<th>공격 병종</th><th>상성 +'+MatchupBonus.strong+'%</th><th>준상성 +'+MatchupBonus.soft+'%</th></tr></thead><tbody>'+rows+
      '</tbody></table><p class="roleNote">아군과 적군 모두 왼쪽에서 오른쪽으로 읽어요. 표에 없는 조합은 기본 피해를 줘요. 요괴는 아래 전술을 참고하세요.</p>'
  }
  function show(){
    const back=()=>{
      Dialogs.help()
      $('modal').querySelector('.matchupLink').focus({preventScroll:true})
    }
    Dialogs.show('고갯길 안내서',table()+'<canvas id="matchupChart" role="img" width="720" height="832"></canvas>'+
      btn('close','안내서로 돌아가기','mini guideBack'),'matchups',true,back)
    const chart=$('matchupChart')
    chart.setAttribute('aria-label',MatchupArt.describe())
    MatchupArt.render(chart)
    document.fonts.ready.then(()=>{if(chart.isConnected)MatchupArt.render(chart)})
  }
  return {entry,show}
})()
