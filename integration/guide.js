// 공개 소스만 읽는다. 모듈 하나라도 빠졌으면 복사 버튼을 열지 않는다.
;(async()=>{
  const button=document.getElementById('copy')
  const status=document.getElementById('status')
  const box=document.querySelector('textarea')
  try{
    const parts=await Promise.all(receiverModules.map(async name=>{
      const response=await fetch('./receiver/'+name+'.gs',{credentials:'omit'})
      if(!response.ok)throw Error()
      const text=await response.text()
      if(!text.includes('function ')||text.trimStart().startsWith('<'))throw Error()
      return text
    }))
    box.value=parts.join('\n')
    button.disabled=false
    status.textContent='파일 5개 준비 완료'
    button.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(box.value)
        status.textContent='복사했어요. 아래 2단계로 이동하세요.'
      }catch{
        box.parentElement.open=true
        box.focus()
        box.select()
        status.textContent='선택된 내용을 Ctrl+C 또는 ⌘C로 복사하세요.'
      }
    }
  }catch{
    status.textContent='수신 코드를 불러오지 못했습니다. 새로고침 후 다시 시도하세요.'
  }
})()
