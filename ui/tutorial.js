// 첫 원정에서는 실제 입력을 안내한다. 다시 배우기는 저장과 집계에서 분리한 연습 전투다.
window.Tutorial=(()=>{
  const steps=[
    ['#enterGame','첫 고개로 떠나요','동료를 만나고 윷을 던지면 원정대가 알아서 싸워요.'],
    ['#summon','첫 동료와 인연 맺기','동료 윷뽑기를 열어요. 전투마다 첫 뽑기는 무료예요.'],
    ['#modal [data-action="draw"]','윷을 던져 동료를 뽑아요','윷이나 모가 뜨면 한 번 더! 윷·윷 또는 모·모면 희귀 직업이 나와요.'],
    ['#modal .drawBtns .green','첫 동료가 합류했어요','전투 준비로 돌아가세요. 이후에는 동료를 눌러 특기와 상성을 볼 수 있어요.'],
    ['#toss','이번엔 전투용 윷이에요','개는 보호막, 모는 공격력! 윷과 모가 나오면 무료로 한 번 더 던져요.'],
    ['#start','자동 전투를 시작하세요','남은 무료 윷은 자동으로 던져요. 승리하면 마을에서 쉬거나 장비를 강화할 수 있어요.']
  ]
  let practice=false,active=false,focus=null,raf=0
  const seen='hill.taught'
  function boot(g){
    const layer=$('lesson'),hole=$('spot'),box=$('lessonCard'),skip=$('skipLesson')
    const learn=$('learn')
    function finish(){
      cancelAnimationFrame(raf)
      active=false;focus=null;layer.hidden=true
      if(practice)location.reload()
      else Challenge.set(seen,true)
    }
    function next(){
      if(!g.s)return 0
      if(g.mode==='toss'||Dialogs.current==='casting'||g.go)return -1
      if(g.mode==='battle'||g.mode==='after')return 6
      if(Dialogs.current==='summon')return g.s.party.length?3:2
      if(!g.s.party.length)return 1
      return g.s.throws.length?5:4
    }
    function position(el){
      const r=el.getBoundingClientRect(),w=innerWidth,h=innerHeight
      const x=Math.max(5,r.left-5),y=Math.max(5,r.top-5)
      const bottom=Math.min(h-5,r.bottom+5)
      Object.assign(hole.style,{left:x+'px',top:y+'px',width:Math.min(w-5,r.right+5)-x+'px',height:bottom-y+'px'})
      const left=Math.max(9,Math.min(w-9-box.offsetWidth,(r.left+r.right-box.offsetWidth)/2))
      const above=y>h-bottom
      const top=Math.max(7,Math.min(h-7-box.offsetHeight,above?y-box.offsetHeight-15:bottom+15))
      box.style.left=left+'px';box.style.top=top+'px'
    }
    let revealUntil=0
    function tick(){
      if(!active)return
      const i=next()
      if(i===steps.length){
        if(!practice)return finish()
        layer.hidden=true;focus=null
        $('endPractice').hidden=false
        return
      }
      const step=steps[i],el=step&&document.querySelector(step[0])
      // 공개 순간에는 결과가 보이도록 먼저 음영을 걷고 다음 버튼의 입력은 바로 받는다.
      if(el!==focus)revealUntil=performance.now()+(i===3?1450:i===5?900:0)
      layer.hidden=!el||performance.now()<revealUntil
      if(el){
        if(el!==focus){
          $('lessonIndex').textContent=(i+1)+' / '+steps.length
          $('lessonTitle').textContent=step[1]
          $('lessonHint').textContent=step[2]
          if(i===2||i===3)el.scrollIntoView({block:'nearest',inline:'nearest'})
          el.focus({preventScroll:true})
        }
        position(el)
      }
      focus=el
      raf=requestAnimationFrame(tick)
    }
    // 안내 중에는 강조한 버튼과 건너뛰기만 활성화한다. 드래그와 스크롤은 그대로 허용한다.
    const allowed=el=>el===skip||el===$('endPractice')||focus?.contains(el)
    document.addEventListener('click',e=>{
      if(!active||allowed(e.target))return
      e.stopImmediatePropagation();e.preventDefault()
    },true)
    document.addEventListener('keydown',e=>{
      if(!active||e.altKey||e.ctrlKey||e.metaKey)return
      const exit=$('endPractice').hidden?skip:$('endPractice')
      if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();finish();return}
      if(e.key==='Tab'){
        e.preventDefault();e.stopImmediatePropagation()
        if(!layer.hidden)(document.activeElement===focus?exit:focus)?.focus({preventScroll:true})
        else if(!exit.hidden)exit.focus()
      }else if(['Enter','Space','KeyR'].includes(e.code)){
        e.preventDefault();e.stopImmediatePropagation()
        if(e.repeat)return
        if(document.activeElement===exit&&!exit.hidden)exit.click()
        else if(e.code!=='KeyR'||focus?.id==='toss')focus?.click()
      }
    },true)
    skip.onclick=finish
    $('endPractice').onclick=finish
    learn.onclick=()=>{
      practice=true;active=true;focus=$('enterGame')
      skip.textContent='연습 끝내기'
      $('enterGame').click()
      tick()
    }
    if(!Challenge.get(seen)&&!Challenge.get(Challenge.key(''))&&!Challenge.get(Challenge.key(Challenge.today()))){
      active=true
      tick()
    }
  }
  return {boot,get practice(){return practice}}
})()
