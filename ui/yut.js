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
    if(g.opt.reduce||!Yut.summary(g.s,false).gain)return
    const target=$('yutTotals').querySelector('.latest')
    if(!target)return
    target.classList.add('gain')
    YutSpirit.collect(target,g.time)
  }
  function paint(s,p=1,plan){
    const reveal=opt.reduce ? .86 : .32
    paintYut(context,s.throws.at(p<reveal?-2:-1),p,opt,plan)
    if(plan?.dramatic&&p>=plan.focus&&p<plan.landings[3]&&!$('mat').classList.contains('lastStick')){
      $('mat').classList.add('lastStick')
      $('info').textContent='마지막 한 가락!'
    }
  }
  // 아래에는 직전 증가량을, 전장 위에는 지금까지 쌓인 실제 합을 표시한다.
  const rewardNames={attack:'공격력',shield:'보호막',heal:'회복',xp:'경험치',gold:'엽전'}
  const units={attack:'%',shield:'%',heal:'%',xp:'',gold:'냥'}
  function totals(g,busy){
    const {n,total,latest,gain}=Yut.summary(g.s,busy)
    const out=$('yutTotals'),info=$('info')
    const applied=g.mode==='battle'||g.mode==='after'
    const kind=latest?.reward
    out.hidden=!n||g.mode==='after'
    if(!out.hidden){
      const items=Object.keys(rewardNames).filter(key=>total[key]>0)
      out.classList.toggle('many',items.length>=4)
      out.innerHTML='<b>'+n+'회 '+(applied?'적용':'누적')+'</b>'+items.map(key=>{
        const fresh=!busy&&!applied&&kind===key
        const image=Yut.table.find(item=>item.reward===key).art
        return '<span class="'+key+(fresh?' latest':'')+'">'+icon(image)+rewardNames[key]+
          '<strong>+'+total[key]+units[key]+'</strong></span>'
      }).join('')
    }else out.replaceChildren()
    if(busy)info.textContent=opt.reduce?'윷점을 보는 중…':
      $('mat').classList.contains('lastStick')?'마지막 한 가락!':'윷가락이 날아오릅니다'
    else if(!latest)info.innerHTML='윷·모가 나오면 <b>한 번 더!</b>'
    else{
      const change=gain?'+'+gain+units[kind]:'최대'
      info.innerHTML='<b>'+latest.name+'!</b> '+rewardNames[kind]+' <strong>'+change+'</strong>'
    }
  }
  function update(g){
    const s=g.s,busy=g.mode==='toss',idle=g.mode==='ready'
    const row=busy?null:Yut.last(s),cost=Yut.cost(s)
    opt=g.opt
    if(!idle||g.paused||!row||opt.reduce){YutFx.cancel();YutSpirit.clear()}
    const combo=busy?0:streak(s)
    const button=$('toss')
    if(!busy)$('mat').classList.remove('lastStick')
    paint(s,busy?Math.min(1,g.timer/g.throwPlan.duration):1,busy?g.throwPlan:null)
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
    totals(g,busy)
    button.disabled=!idle||cost>s.gold||g.paused
    $('mat').classList.toggle('free',!button.disabled&&cost===0)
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
