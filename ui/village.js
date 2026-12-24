window.VillageUI=(()=>{
  const tabs=[['inn','주막'],['hire','연무장'],['shop','장터'],['forge','대장간'],['vault','금고']]
  function offer(s,o){
    const portrait=o.actor?actor(o.id,Run.level(Formation.all(s).find(p=>p.id===o.id))>=3):icon(o.icon||o.id)
    return '<div class="offer">'+portrait+'<div><b>'+o.title+'</b><p>'+o.info+'</p></div>'+
      btn('buy',o.lock||o.price+'냥','mini',o.id,!!o.lock||s.gold<o.price)+'</div>'
  }
  function show(s,tab='inn',message=''){
    if(!Village.open(s))return
    Village.prepare(s,tab)
    const n=Journey.tier(s.stage),cleared=s.stage-1
    const title=Journey.town(n),next=Journey.town(n+1)
    const headline=message||(tab==='hire'?'보유 동료 승급 · '+Recruit.at(Village.rank(s)).id+' 등급까지':
      (cleared%5===0?title+' 도착!':cleared+'고개 돌파!')+VaultUI.receipt(s.vault.last))
    const market=tabs.map(([id,name])=>btn('town',name,'mini '+(id===tab?'active':''),id)).join('')
    const hdr='<div class="villageTop"><b>'+headline+'</b><span>'+icon('coin')+s.gold+'냥</span></div>'
    const offers=tab==='vault'?VaultUI.content(s):Village.offers(s,tab).map(o=>offer(s,o)).join('')
    const progress='<div class="villageRoute"><span>'+n+'구역 · '+s.stage+'고개</span><span>'+next+'까지 '+(5*n-cleared)+'승</span></div>'
    const report=tab==='inn'?'<div class="tacticNote"><b>'+(s.report||'다음 고개')+'</b><span>'+Tactics.scout(s.stage)+'</span></div>':''
    const draw=s.freeDraw?btn('summon','무료 뽑기','mini drawLink'):''
    const action=btn('depart',s.stage+'고개 출전','mini active')
    const foot='<div class="rowBtns townFoot">'+btn('close','돌아가기','mini')+btn('formation','편성','mini')+draw+action+'</div>'
    Dialogs.show(title,'<div class="panorama"></div>'+hdr+progress+report+'<div class="rowBtns tabs">'+market+
      '</div><div class="tradeList '+tab+'">'+offers+'</div>'+foot,'town')
    $('modal').dataset.tab=tab
    const c=Art.make(320,88)
    paintVillage(c.getContext('2d'),n)
    document.querySelector('.panorama').append(c)
  }
  return {show}
})()
