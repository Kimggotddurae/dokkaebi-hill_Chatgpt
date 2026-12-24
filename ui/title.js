// 타이틀이 닫힐 때만 원정을 연다. 이 화면에서는 뽑기, 시간, 전투를 진행하지 않는다.
window.TitleUI=(()=>{
  function open(enter){
    const screen=$('titleScreen'),button=$('enterGame'),scene=$('titleScene')
    let frame=0,previous=-1,paint
    function label(){
      const day=Challenge.active(),save=Challenge.get(Challenge.key(day))
      const saved=save&&[1,2,3].includes(save.version)&&(!day||save.day===day)
      button.querySelector('span').textContent=saved?'이어하기':'Game Start'
      $('titleSave').textContent=saved?(day?'오늘의 도전':'무한 원정')+'  ·  '+save.stage+'고개'+
        (save.status==='lost'?'  ·  원정 결과':'  ·  동료 '+(save.party.length+(save.reserve?.length||0))+'명'):''
    }
    function resize(){
      const ratio=screen.clientWidth/Math.max(1,screen.clientHeight)
      scene.height=Math.max(270,Math.min(620,Math.round(240/ratio)))
      scene.width=Math.max(1,Math.round(scene.height*ratio))
      paint=TitleArt.landscape(scene)
      paint(0)
    }
    function animate(t){
      if(screen.hidden)return
      if(t-previous>=56){paint(t*.001);previous=t}
      frame=requestAnimationFrame(animate)
    }
    function start(event){
      if(screen.hidden)return
      event.stopPropagation()
      event.preventDefault()
      screen.hidden=true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize',resize)
      window.removeEventListener('storage',label)
      document.removeEventListener('keydown',key)
      $('game').hidden=false
      enter()
    }
    function key(e){
      if(e.target!==$('learn')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['Enter','Space'].includes(e.code))start(e)
    }
    button.addEventListener('click',start,{once:true})
    window.addEventListener('resize',resize)
    window.addEventListener('storage',label)
    document.addEventListener('keydown',key)
    label();resize()
    frame=requestAnimationFrame(animate)
    document.fonts.load('bold 38px G','돗가비 고개').then(()=>{
      TitleArt.lettering($('titleWord'))
      $('gameName').classList.add('painted')
    }).catch(()=>{})
  }
  return {open}
})()
