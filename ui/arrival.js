// 입장 연출은 전투 시계와 독립적이다. 첫 등장 때만 알리고 배속과 자동 진행을 막지 않는다.
window.Arrival=(()=>{
  function clear(){$('arrival')?.remove()}
  function announce(units){
    clear()
    const boss=units.find(u=>u.boss)
    const special=boss?[boss]:units.filter(u=>u.rival)
    if(!special.length)return
    const el=document.createElement('div')
    el.id='arrival'
    el.setAttribute('role','status')
    const names=boss?(boss.id==='boar'?'멧돼지 우두머리':boss.name):special.map(u=>DB.heroes[u.id][0]).join(' · ')
    el.innerHTML='<div>'+special.map(u=>actor(u.id)).join('')+'</div><strong>'+(boss?'두목':'적군')+' 출현!</strong><b>'+names+'</b>'
    document.querySelector('#arena .field').append(el)
    Art.fill(el)
    el.addEventListener('animationend',e=>{if(e.target===el)el.remove()})
  }
  return {announce,clear}
})()
