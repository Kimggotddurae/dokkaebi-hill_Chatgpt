// 같은 직업의 적군. 아군 등급과 장비를 복사하지 않고 고개의 성장 배율을 사용한다.
window.Rivals=(()=>{
  const hints={
    hwarang:'매화참은 가까운 동료를 함께 베요. 앞뒤로 나누세요.',
    shield:'방패장수는 뒤의 동료를 지켜요. 술법으로 공략하세요.',
    archer:'궁수는 연속 사격을 해요. 수비로 앞을 막으세요.',
    herbalist:'약초꾼은 부상자를 치료해요. 기습으로 먼저 노리세요.',
    reaper:'저승사자는 뒷줄을 먼저 노려요. 무사로 맞서세요.',
    dosa:'도사는 방어가 높은 적에 번개를 내려요. 사격이 유리해요.'
  }
  // 요괴 일부를 같은 수의 적군으로 교체한다. 첫 두 고개와 다섯 고개마다 만나는 보스전은 원형 유지.
  const mixed=[
    'imp shield ghost archer',
    'slime reaper slime ghost herbalist',
    'hwarang ghost boar dosa',
    'imp archer shield imp ghost',
    null,
    'boar shield ghost slime herbalist',
    'ghost hwarang imp herbalist boar',
    'reaper boar imp ghost archer',
    'boar shield dosa boar imp ghost',
    null
  ]
  const first={3:'hwarang ghost boar',4:'imp archer imp slime'}
  function wave(stage,regular){
    if(stage<=2)return regular
    const group=first[stage]||mixed[(stage-1)%10]
    return group?[regular[0],group]:regular
  }
  const has=id=>Object.hasOwn(hints,id)
  const name=id=>has(id)?'적 '+DB.heroes[id][0]:DB.foes[id][0]
  function foe(stage,id,strength){
    const [, ,hp,attack,cd,range,speed]=DB.heroes[id]
    const {ratio,kind}=Tactics.get(id)
    const max=Math.round(hp*strength*.52),power=attack*strength*.39
    const physical=kind==='물리'?power:power*ratio,magic=kind==='마법'?power:power*ratio
    return {id,rival:true,name:name(id),boss:false,max,hp:max,power,physical,magic,tempo:100/cd,cd,range,speed}
  }
  return {has,hints,name,wave,foe}
})()
