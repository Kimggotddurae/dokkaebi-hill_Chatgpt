// 엽전은 지갑과 객주 금고 중 한 곳에만 있다. 거래는 마을에 머무는 동안만 가능하다.
window.Vault=(()=>{
  const empty=()=>({balance:0,interest:0,last:0})
  const valid=n=>Number.isSafeInteger(n)&&n>=0
  function restore(value){
    const account=empty()
    for(const key of Object.keys(account)){
      if(valid(value?.[key]))account[key]=value[key]
    }
    return account
  }
  // 입출금과 마을 재방문은 정산을 일으키지 않는다. 승리 보상을 저장할 때 한 번만 부른다.
  const rate=10
  function next(s){
    const {balance,interest}=s.vault
    const gain=Math.floor(balance/(100/rate))
    return Math.min(gain,Number.MAX_SAFE_INTEGER-balance,Number.MAX_SAFE_INTEGER-interest)
  }
  function settle(s,won){
    const account=s.vault
    account.last=won?next(s):0
    account.interest+=account.last
    account.balance+=account.last
    return account.last
  }
  const amounts=[1,10,50,100,'all']
  function move(s,direction,amount){
    if(!Village.open(s)||!['in','out'].includes(direction))return 0
    const {balance}=s.vault,deposit=direction==='in'
    const available=deposit?s.gold:balance
    const n=amount==='all'?available:amount
    if(!valid(n)||n===0||n>available)return 0
    const delta=deposit?n:-n
    if(!valid(s.gold-delta)||!valid(balance+delta))return 0
    s.gold-=delta
    s.vault.balance+=delta
    return n
  }
  return {empty,restore,amounts,move,rate,next,settle}
})()
