// 진형은 고개마다 다시 짤 수 있다. 이동과 교대 판정은 Formation이 담당한다.
window.FormationUI=(()=>{
  let selected=null
  const location=key=>/^r/.test(key)?'대기':(key<3?'앞줄 ':'뒷줄 ')+['왼쪽','가운데','오른쪽'][key%3]
  function scout(stage){
    const [name,ids]=Journey.wave(stage)
    const group=ids.split(' ')
    const report=group.filter(Rivals.has).map(id=>
      '<div class="rivalReport"><b>'+Rivals.name(id)+' · '+Tactics.get(id).type+'</b> '+Rivals.hints[id]+'</div>').join('')
    const symbols=group.map((id,i)=>'<span class="'+(Rivals.has(id)?'enemyFlag':'')+'" style="--delay:-'+(i*.24)+'s" title="'+
      Rivals.name(id)+'">'+actor(id)+'</span>').join('')
    return '<div class="recon"><div class="reconText"><b>'+stage+'고개　'+name+
      '</b><span>'+Tactics.scout(stage)+'</span></div><div class="reconFoes" role="img" aria-label="출현 적 '+
      group.map(id=>Rivals.name(id)).join(', ')+'">'+symbols+'</div></div>'+report
  }
  function card(s,key){
    const p=Formation.at(s,key)
    const reserve=key.startsWith('r')
    const picked=key===selected
    const spot=location(key)
    const className='placeCard'+(picked?' chosen':'')+(p?'':' noHero')
    const label=p?spot+' '+Run.names(p)+' '+Tactics.get(p.id).type+' '+p.grade+' 등급 레벨 '+Run.level(p):spot+' 빈칸'
    let html='<small>'+['왼쪽','가운데','오른쪽'][key%3]+'</small><b>+</b>'
    if(p){
      const level=Run.level(p)
      const detail=reserve?'':'<small>'+Tactics.get(p.id).type+'　Lv.'+level+'</small>'
      html=actor(p.id,level>=3)+'<span><b>'+Run.names(p)+'</b>'+detail+'</span>'+RecruitUI.tag(p.grade)
    }
    return '<button class="'+className+'" data-action="position" data-value="'+key+
      '" aria-label="'+label+'" aria-pressed="'+picked+'">'+html+'</button>'
  }
  function roster(s,feedback){
    const n=s.party.length,cap=Formation.cap(s.stage),next=Formation.next(s.stage)
    const row=i=>'<div class="rankLine '+(i?'rear':'front')+'"><b>'+(i?'뒷줄':'앞줄')+'</b>'+
      [0,1,2].map(j=>card(s,String(i+j))).join('')+'</div>'
    const reserve=s.reserve.length?'<div class="reserveList">'+s.reserve.map((_,i)=>card(s,'r'+i)).join('')+'</div>':
      '<div class="reserveEmpty">출전 인원이 가득 차면 새 동료는 여기서 기다려요.</div>'
    const p=Formation.at(s,selected)
    const canRest=n>1&&s.party.includes(p)
    const tip=p?'<b>'+Run.names(p)+' · '+location(selected)+'</b>　'+Tactics.get(p.id).counter:''
    const hint=selected===null?'동료를 고른 뒤 옮길 칸이나 교대할 동료를 누르세요.':
      p?'바꿀 자리를 선택하세요.':'이 칸으로 옮길 동료를 고르세요.'
    return '<div class="formationCount"><b>출전　'+n+' / '+cap+'명</b><span>'+(next?next+'고개에서 1명 추가 출전':'모든 자리 개방')+
      '</span></div>'+row(0)+row(3)+
      '<div class="formationCount"><b>대기　'+s.reserve.length+'명</b><span>자리를 바꾸면 바로 저장돼요.</span></div>'+
      reserve+'<div class="tacticTip" role="status">'+(feedback||tip||hint)+'</div>'+
      '<div class="formationActions">'+btn('inspect','동료 정보','mini','',!p)+
      btn('position','대기로','mini','bench',!canRest)+btn('close','편성 완료','primary green')+'</div>'
  }
  function show(s,key=null){
    selected=key
    Dialogs.show('원정대 편성',scout(s.stage)+'<div class="rankBoard">'+roster(s,'')+'</div>','formation')
    const scene=Art.make(400,228)
    paintLandscape(scene.getContext('2d'),Journey.chapter(s.stage))
    $('modal').querySelector('.recon').prepend(scene)
  }
  function action(s,action,key,updated){
    if(action==='inspect'){
      const p=Formation.at(s,selected)
      if(p)HeroUI.show(s,Formation.all(s).indexOf(p),null,()=>show(s,selected),'편성으로 돌아가기')
      return
    }
    let msg=''
    const a=Formation.at(s,selected),b=Formation.at(s,key)
    if(selected===key)selected=null
    else if(selected===null||(!a&&!b)||(s.reserve.includes(a)&&s.reserve.includes(b)))selected=key
    else{
      // 빈칸부터 고른 경우에도 똑같이 이동할 수 있다.
      msg=a?Formation.move(s,selected,key):Formation.move(s,key,selected)
      if(!msg){
        msg=key==='bench'?Run.names(a)+' 대기 중':a&&b?Run.names(a)+' ↔ '+Run.names(b)+' 교대':
          Run.names(a||b)+' · '+location(a?key:selected)+' 배치'
        selected=null
        Run.save(s)
        updated(msg)
      }
    }
    const board=$('modal').querySelector('.rankBoard')
    board.innerHTML=roster(s,msg)
    Art.fill(board)
    const focus=[...board.querySelectorAll('button:enabled')].find(b=>b.dataset.value===key)
    ;(focus||board.querySelector('button')).focus({preventScroll:true})
  }
  return {show,action}
})()
