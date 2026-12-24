window.ImpactUI=(()=>{
  const names={stop:'순간 정지',flash:'피격 섬광',recoil:'밀려나는 동작',audio:'전투 효과음',shake:'화면 흔들림',particles:'불꽃과 파편',numbers:'피해·회복 수치',wave:'충격파 굴절'}
  function show(opt){
    const controls=Object.entries(names).map(([key,name])=>{
      const enabled=opt.fx[key]!==false
      return btn('fx',name+'　'+(enabled?'켜짐':'꺼짐'),'mini '+(enabled?'active':''),key)
    }).join('')
    Dialogs.show('타격 연출','<div class="fxControls">'+controls+'</div><p class="note">전투를 보면서 효과를 하나씩 바꿀 수 있어요. 전체 음소거나 효과음 끄기가 우선 적용돼요. 전투 판정과 능력치는 그대로 유지돼요.</p><div class="rowBtns">'+btn('settings','설정으로','mini')+btn('close','닫기','mini')+'</div>','impacts')
  }
  return {show}
})()
