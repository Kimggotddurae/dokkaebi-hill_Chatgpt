// 게임 배율과 관계없이 실제 버튼의 화면 좌표를 따라간다. 표시 전용으로 입력과 원정 상태를 바꾸지 않는다.
window.LessonFocus=(()=>{
  const pad=8,space=44
  const fit=(v,limit)=>Math.max(pad,Math.min(v,limit-pad))
  function action(el){
    const ids={summon:'동료 윷뽑기',enterGame:'Game Start',start:'전투 시작'}
    if(el.id==='toss'){
      if(el.textContent.includes('한 번 더'))return '한 번 더 버튼을 누르세요'
      return el.textContent.includes('추가 던지기')?'추가 던지기를 누르세요':'윷 던지기를 누르세요'
    }
    if(el.id==='endPractice')return '첫 화면으로 돌아가세요'
    if(ids[el.id])return ids[el.id]+' 버튼을 누르세요'
    if(el.dataset.action==='draw')return '윷 던져 뽑기를 누르세요'
    if(el.dataset.value==='forge')return '대장간을 누르세요'
    if(el.dataset.action==='buy')return '강화 가격을 누르세요'
    if(el.classList.contains('lessonInspect'))return '금빛 정보 칸을 누르세요'
    if(el.classList.contains('meetHero'))return '동료 그림을 누르세요'
    if(el.dataset.action==='close'&&el.closest('.heroProfile'))return '윷뽑기로 돌아가세요'
    if(el.closest('.drawBtns'))return '전투 준비를 누르세요'
    return '금빛 버튼을 누르세요'
  }
  function position(el,hole,box){
    const r=el.getBoundingClientRect(),w=innerWidth,h=innerHeight
    // 가장자리에 붙은 버튼은 바깥 여백만 좁혀 모서리 장식도 화면 안에 둔다.
    const edge=distance=>Math.min(distance,Math.max(11,distance-5))
    const x=edge(r.left),y=edge(r.top),bottom=h-edge(h-r.bottom),right=w-edge(w-r.right)
    const width=box.offsetWidth,height=box.offsetHeight
    const vertical=Math.max(y,h-bottom)-height-pad
    const lateral=Math.max(x,w-right)-width-pad
    const side=vertical<space&&lateral>vertical
    const gap=Math.max(6,Math.min(space,side?lateral:vertical))
    let left=(x+right-width)/2,top=(y+bottom-height)/2,dir
    if(side){
      dir=x>w-right?'right':'left'
      left=dir==='right'?x-width-gap:right+gap
    }else{
      dir=y>h-bottom?'down':'up'
      top=dir==='down'?y-height-gap:bottom+gap
    }
    if(hole.dataset.dir!==dir)hole.dataset.dir=dir
    hole.style.setProperty('--arrow-scale',String(Math.max(.45,Math.min(1,gap/space))))
    Object.assign(hole.style,{left:x+'px',top:y+'px',width:right-x+'px',height:bottom-y+'px'})
    box.style.left=fit(left,w-width)+'px'
    box.style.top=fit(top,h-height)+'px'
  }
  return {action,position}
})()
