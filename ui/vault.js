// 마을 금고의 표시와 입력만 처리한다. 금액 검사는 systems/vault.js에서 한다.
window.VaultUI=(()=>{
  const money=n=>n.toLocaleString('ko-KR')+'냥'
  function actions(direction,label,available){
    const buttons=Vault.amounts.map(amount=>{
      const all=amount==='all'
      return btn('vault',all?'전액':money(amount),'mini',direction+'/'+amount,available<(all?1:amount))
    }).join('')
    return '<div class="vaultActions" role="group" aria-label="'+label+'"><b>'+label+'</b>'+buttons+'</div>'
  }
  function content(s){
    const a=s.vault
    return '<div class="vaultHead">'+icon('vault')+
      '<div><b>객주 금고</b><strong id="balance">'+money(a.balance)+'</strong></div>'+
      '<div class="vaultYield"><span>다음 승리 <b id="nextYield">+'+money(Vault.next(s))+'</b></span>'+
      '<span>누적 이자 <b id="earned">'+money(a.interest)+'</b></span></div></div>'+
      actions('in','맡기기',s.gold)+actions('out','찾기',a.balance)+
      '<p class="note">승리마다 잔액의 '+Vault.rate+'% 적립 · 1냥 미만 버림 · 새 원정 시 초기화</p>'
  }
  function transfer(s,value){
    const [direction,raw]=value.split('/')
    const n=Vault.move(s,direction,raw==='all'?raw:Number(raw))
    if(!n)return
    Run.save(s)
    return money(n)+(direction==='in'?' 맡겼어요':' 찾았어요')
  }
  const receipt=n=>n?' · 금고 이자 +'+Journey.short(n)+'냥':''
  return {content,transfer,receipt}
})()
