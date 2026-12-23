// 무료 선택 영입과 일반 윷뽑기의 서로 다른 선택지를 그린다.
window.InviteUI=(()=>{
  function cards(s){
    const pick=Invites.chosen(s)
    return '<div class="candidates">'+s.invite.ids.map(id=>{
      const name=DB.heroes[id][0],t=Tactics.get(id)
      const active=pick===id
      return '<button data-action="choose" data-value="'+id+'" aria-pressed="'+active+'">'+
        '<span>'+t.type+'</span>'+actor(id)+'<b>'+name+'</b><small>'+t.counter+'</small>'+
        '<em>'+(active?'선택함':'선택')+'</em></button>'
    }).join('')+'</div>'
  }
  // 두 면의 위치는 병종을 표시한다. 같은 병종의 두 클래스는 초상으로 확인한다.
  function lineup(selected){
    return '<div class="lineup pairs">'+Recruit.pairs.map(pair=>{
      const faces=Recruit.faces(pair[0])
      const marks=faces.map(face=>'<i class="'+(face?'light':'')+'"></i>').join('')
      const label=faces.flatMap((v,i)=>v?[i+1]:[]).join('번, ')+'번이 밝은 면'
      const members=pair.map(id=>'<div class="member '+(id===selected?'chosen':'')+'">'+actor(id)+DB.heroes[id][0]+'</div>').join('')
      return '<div class="'+(pair.includes(selected)?'picked':'')+'"><b>'+Tactics.get(pair[0]).type+'</b>'+
        members+'<span role="img" aria-label="'+label+'">'+marks+'</span></div>'
    }).join('')+'</div>'
  }
  function prompt(s){
    const id=Invites.chosen(s)
    return '<div class="pickHint"><b>'+s.stage+'고개 · 출전 '+Formation.cap(s.stage)+'명 개방</b><span>'+
      (id?DB.heroes[id][0]+' 선택 · '+DB.heroes[id][7]:'미보유 동료를 골라 윷으로 등급을 정하세요.')+
      '</span></div>'
  }
  return {cards,lineup,prompt}
})()
