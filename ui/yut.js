window.YutUI=(()=>{
  const board=$('yutCanvas')
  const context=board.getContext('2d')
  const format=n=>Number(n.toFixed(4))+'%'
  let opt={}
  function streak(s){
    let n=0
    for(let i=s.throws.length-1;i>=0&&Yut.result(s.throws[i]).extra;i--)n++
    return n
  }
  function land(g){
    YutFx.play(Yut.last(g.s),streak(g.s),g.opt)
  }
  function paint(s,p=1){
    const reveal=opt.reduce ? .86 : .32
    paintYut(context,s.throws.at(p<reveal?-2:-1),p,opt)
  }
  function update(g){
    const s=g.s,busy=g.mode==='toss',idle=g.mode==='ready'
    const row=busy?null:Yut.last(s),cost=Yut.cost(s)
    opt=g.opt
    if(busy||g.paused||!row||opt.reduce)YutFx.cancel()
    const combo=busy?0:streak(s)
    const button=$('toss')
    paint(s,busy?0:1)
    $('mat').classList.toggle('lucky',!!row?.extra)
    $('mat').classList.toggle('chain',combo>1)
    $('streak').textContent=row?.extra?
      row.name+'! '+(combo>1?combo+'연속 · ':'')+'한 번 더':
      row&&s.throws.length>1?'누적 '+s.throws.length+'회':''
    $('yutCanvas').setAttribute('aria-label',row?'윷점 결과 '+row.name+(combo>1?', '+combo+'연속':''):'윷가락 네 개')
    $('faces').innerHTML=Yut.order.map(n=>{
      const item=Yut.table[n]
      return '<span class="'+(item===row?'lit':item.extra?'rare':'')+'">'+icon(item.art)+item.name+'</span>'
    }).join('')
    const rewards=Yut.rewards(s)
    const lines=Object.entries(rewards).filter(([,n])=>n).map(([k,n])=>Yut.describe(k,n))
    const summary=lines.length>2?lines.slice(0,2).join(' · ')+'<br>'+lines.slice(2).join(' · '):lines.join(' · ')
    $('info').innerHTML=busy?(opt.reduce?'윷점을 보는 중…':'윷가락이 날아오릅니다'):!row?'윷·모가 나오면 <b>한 번 더!</b>':
      '<b>'+row.name+'!</b> <span>'+summary+'</span>'
    $('info').classList.toggle('dense',lines.length>2)
    button.disabled=!idle||cost>s.gold||g.paused
    button.innerHTML=busy?'던지는 중':!idle?'윷점 발동':!Number.isFinite(cost)?'윷점 완료':
      icon('toss')+(row?.extra?'한 번 더':row?'추가 던지기':'윷 던지기')+'<small>'+(cost?cost+'냥':'무료')+'</small>'
  }
  function rules(s){
    const history=s.throws.map(f=>Yut.result(f).name).join(' → ')
    const rows=Yut.order.map(n=>{
      const row=Yut.table[n]
      return '<div>'+icon(row.art)+'<b>'+row.name+'　'+format(Yut.odds(s,row))+'</b><span>'+Yut.describe(row.reward,row.amount)+(row.extra?' · 한 번 더':'')+'</span></div>'
    }).join('')
    Dialogs.show('도깨비 윷점','<p>밝은 면이 1개면 도, 2개면 개, 3개면 걸, 4개면 윷이에요. 모두 가위표가 나오면 모예요.</p><div class="rows">'+rows+'</div><p>첫 던지기는 무료예요. 윷·모가 나올 때마다 무료로 또 던집니다. 추가 던지기는 전투당 한 번, 엽전 '+Yut.price+'냥이에요.</p><p>보상은 모두 쌓였다가 전투 시작 때 전원에게 적용돼요. 회복은 최대 100%까지, 공격력과 보호막은 이번 전투 동안 유지됩니다.</p>'+(history?'<h3>이번 윷점　'+history+'</h3>':'')+'<p class="note">현재 행운 '+Run.luck(s)+' 반영 · 각 면은 반반이고, 던질 때마다 '+Run.luck(s)+'% 확률로 도깨비가 모든 가락을 첫 가락과 같은 면으로 맞춰 줍니다.</p>','rules')
  }
  return {paint,update,land,rules}
})()
