// 동작을 날짜별 시트 형식에 맞춰 메모리에서 합친다. 게임 저장 파일과 분리한다.
window.StatsQueue=(()=>{
  const dimensions={Users:0,Stages:2,Yut:2,Gacha:4,Economy:2,Heroes:4,Feedback:4}
  function create({version,endpoint}){
    const groups=new Map()
    function add(tab,row){
      const size=dimensions[tab]
      if(!Number.isInteger(size)||!Array.isArray(row))return
      const key=JSON.stringify([tab,...row.slice(0,size)])
      if(!groups.has(key)){
        if(groups.size>=200)return
        groups.set(key,{tab,values:row.slice()})
        return
      }
      const {values}=groups.get(key)
      for(let i=size;i<row.length;i++){
        if(tab==='Yut'&&i===11)values[i]=Math.max(values[i],row[i])
        else values[i]=Math.min(1e15,values[i]+row[i])
      }
    }
    function flush(){
      if(!groups.size)return
      const rows={}
      for(const {tab,values} of groups.values())(rows[tab]??=[]).push(values)
      groups.clear()
      try{
        // 매 요청마다 새로 만들며, 중복 요청 확인 외에는 쓰지 않는다.
        const batch=Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
        const body=JSON.stringify({version,batch,rows})
        if(new TextEncoder().encode(body).length>49152)return
        // Google의 응답은 브라우저에서 읽을 수 없다. 재시도나 로컬 저장은 하지 않는다.
        fetch(endpoint,{method:'POST',body,headers:{'Content-Type':'text/plain;charset=UTF-8'},
          credentials:'omit',referrerPolicy:'no-referrer',mode:'no-cors',cache:'no-store',keepalive:true}).catch(()=>{})
      }catch{}
    }
    return {add,flush,clear:()=>groups.clear()}
  }
  return {create}
})()
