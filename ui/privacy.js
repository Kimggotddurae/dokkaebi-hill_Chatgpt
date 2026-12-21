// 통계 동의와 원정 후 선택형 설문. 전송과 동의 상태 관리는 Stats에서 담당한다.
window.PrivacyUI=(()=>{
  const ratings=['아쉬워요','보통이에요','재밌어요','아주 좋아요']
  const reasons=['없음','전투 속도','난이도','뽑기','윷점','성장','반복','기타']
  const ready=()=>Boolean(window.Stats?.ready())
  const enabled=()=>ready()&&Stats.enabled()
  const eligible=s=>enabled()&&Stats.canAnswer(s)

  function setting(){
    const label=!ready()?'연결 대기':enabled()?'켜짐':'꺼짐'
    return '<div class="setting">플레이 통계'+btn('privacy',label,'mini'+(enabled()?' active':''))+'</div>'
  }
  function consent(){
    const back=btn('settings','설정으로','mini')
    if(!ready()){
      Dialogs.show('플레이 통계','<div class="privacyState">'+icon('scroll')+
        '<h3>연결 대기</h3></div><p>통계 수집이 꺼져 있어요. 플레이 기록은 전송되지 않으며 설문도 열리지 않아요.</p>'+
        '<p class="note">원정 진행 상황은 이 브라우저에 계속 저장돼요.</p>'+
        '<div class="rowBtns">'+back+'</div>','privacy')
      return
    }
    const active=enabled()
    const decision=active?btn('consent','동의 철회하고 끄기','mini','off'):btn('consent','동의하고 켜기','mini','on')
    Dialogs.show('플레이 통계','<div class="privacyState">'+icon('scroll')+'<h3>'+
      (active?'통계 전송 켜짐':'통계 전송 꺼짐')+'</h3></div>'+
      '<p>게임 밸런스를 개선하기 위해 통계를 모아요. 동의하지 않아도 원정과 도전을 그대로 즐길 수 있어요.</p>'+
      '<div class="privacyDetails"><h3>전송하는 항목</h3>'+
      '<p>접속 횟수와 플레이 시간, 전투 결과, 윷점, 뽑기, 엽전 사용, 동료 활약과 직접 제출한 설문 답변</p>'+
      '<p>Google 서버로 보내 비공개 스프레드시트에 한국 시각 기준 날짜와 게임 버전별로 합산해요.</p></div>'+
      '<p>브라우저 ID를 만들거나 재방문을 추적하지 않아요. 원정 저장 파일도 보내지 않아요.</p>'+
      '<p class="note">설정에서 동의를 철회하면 전송이 중지돼요. 이미 합산한 통계에서 개인의 기록만 따로 지울 수는 없어요.</p>'+
      '<div class="rowBtns">'+(active?back:btn('settings','동의하지 않기','mini'))+decision+'</div>','privacy')
  }
  function invite(s,answered){
    if(answered)return '<p class="surveyThanks" role="status">의견을 남겨 줘서 고마워요!</p>'
    if(!eligible(s))return ''
    return '<div class="surveyInvite">'+icon('flower')+'이번 원정은 어땠나요?'+btn('survey','설문 참여 (선택)','mini')+'</div>'
  }
  function survey(s){
    if(Dialogs.current!=='lost'||!eligible(s))return
    const options=(type,labels)=>labels.map((label,i)=>btn(type,
      type==='rate'?'<b>'+(i+1)+'점</b>'+label:label,'mini',type==='rate'?i+1:label)).join('')
    Dialogs.show('원정 후 설문','<h3 id="rateTitle">이번 원정은 어땠나요?</h3>'+
      '<div class="surveyGrid ratings" role="group" aria-labelledby="rateTitle">'+options('rate',ratings)+'</div>'+
      '<h3 id="reasonTitle">가장 아쉬웠던 점은 무엇인가요?</h3>'+
      '<div class="surveyGrid" role="group" aria-labelledby="reasonTitle">'+options('reason',reasons)+'</div>'+
      '<p class="note" role="status" id="surveyNote">만족도와 아쉬운 점을 하나씩 골라 주세요. 설문을 건너뛸 수도 있어요.</p>'+
      '<div class="rowBtns">'+btn('back-end','건너뛰기','mini')+btn('respond','답변 보내기','mini active','',true)+'</div>',
      'survey',true,()=>Dialogs.end(s))
    for(const b of $('modal').querySelectorAll('.surveyGrid button'))b.setAttribute('aria-pressed','false')
  }
  function action(k,v,s){
    if(k==='consent'){
      if(Dialogs.current!=='privacy'||!['on','off'].includes(v)||!ready())return
      Stats.setConsent(v==='on')
      Dialogs.close()
      HUD.toast(enabled()?'플레이 통계를 켰어요.':'플레이 통계가 꺼져 있어요.')
      return
    }
    if(Dialogs.current!=='survey')return
    if(k==='back-end'||!eligible(s))return Dialogs.end(s)
    const modal=$('modal')
    if(k==='rate'||k==='reason'){
      for(const b of modal.querySelectorAll('.surveyGrid [data-action="'+k+'"]')){
        const selected=b.dataset.value===v
        b.setAttribute('aria-pressed',String(selected))
        b.classList.toggle('active',selected)
      }
    }
    const selected=name=>modal.querySelector('[data-action="'+name+'"][aria-pressed="true"]')?.dataset.value
    const rating=Number(selected('rate')),reason=selected('reason')
    const valid=Number.isInteger(rating)&&rating>=1&&rating<=ratings.length&&reasons.includes(reason)
    const submit=modal.querySelector('[data-action="respond"]')
    submit.disabled=!valid
    if(k!=='respond'||!valid)return
    submit.disabled=true
    if(Stats.answer(s,rating,reason))return Dialogs.end(s,true)
    $('surveyNote').textContent='지금은 답변을 보낼 수 없어요. 잠시 후 다시 시도하거나 설문을 건너뛰세요.'
    submit.disabled=false
  }
  return {setting,consent,invite,survey,action}
})()
