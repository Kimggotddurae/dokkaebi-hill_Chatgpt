// 도깨비 고개 소리. 음원 파일 없이 짧은 현, 북, 나무, 쇠울림을 합성한다.
window.Sounds = (() => {
  'use strict'
  let ctx, music, fx, string, air, timer
  let musicOn = true, fxOn = true, battle = false, sleeping = false
  let step = 0, nextBeat = 0
  const played = Object.create(null)
  const hz = n => 440 * Math.pow(2, (n - 69) / 12)
  const tau = 2 * Math.PI

  function buffer(seconds, sample) {
    const rate = 24000
    const data = ctx.createBuffer(1, rate * seconds, rate)
    const a = data.getChannelData(0)
    for(let i=0; i<a.length; i++) a[i] = sample(i/rate)
    return data
  }

  function makeInstruments() {
    air = buffer(1, () => Math.random()*2 - 1)
    // 가야금처럼 첫 소리가 조금 높고, 고음 배음부터 빨리 감쇠하는 짧은 현.
    string = buffer(2.4, t => {
      const p = tau * 294 * (t + 0.00066*(1-Math.exp(-43*t)))
      const note = .60*Math.sin(p)*Math.exp(-2.5*t)
        + .23*Math.sin(2.002*p)*Math.exp(-5*t)
        + .125*Math.sin(3.007*p)*Math.exp(-7*t)
        + .07*Math.sin(5.012*p)*Math.exp(-12*t)
        + .10*(Math.random()-.5)*Math.exp(-120*t)
      return note * Math.min(1, t*400, (2.4-t)*8)
    })
  }

  function channel(dest, volume) {
    const g = ctx.createGain()
    g.gain.value = volume
    g.connect(dest)
    return g
  }

  function unlock() {
    if(!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if(!Audio) return
      try {
        ctx = new Audio()
        const comp = ctx.createDynamicsCompressor()
        comp.threshold.value = -13
        comp.knee.value = 7
        comp.ratio.value = 6
        comp.attack.value = .002
        comp.release.value = .15
        comp.connect(ctx.destination)
        music = channel(comp, musicOn ? .47 : 0)
        fx = channel(comp, fxOn ? .66 : 0)
        makeInstruments()
      } catch { return }
    }
    if (sleeping) return
    if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(()=>{})
    startClock()
  }

  // 각각의 소리층마다 따로 타격 시점과 꼬리 길이를 준다.
  function envelope(bus, t, duration, level, rise=.003) {
    const amp = channel(bus,0)
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+rise)
    amp.gain.exponentialRampToValueAtTime(.00005,t+duration)
    return amp
  }

  function tone(bus, t, duration, vol, start, end=start, type='sine') {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(start,t)
    osc.frequency.exponentialRampToValueAtTime(end,t+duration*.70)
    osc.connect(envelope(bus,t,duration,vol))
    osc.start(t)
    osc.stop(t+duration+.005)
  }

  function noise(bus, t, duration, vol, freq, end=freq, rise=.003, offset=Math.random()*.5) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
    src.buffer = air
    filter.type = 'bandpass'
    filter.Q.value = .85
    filter.frequency.setValueAtTime(freq,t)
    filter.frequency.exponentialRampToValueAtTime(end,t+duration*.8)
    src.connect(filter)
    filter.connect(envelope(bus,t,duration,vol,rise))
    src.start(t,offset)
    src.stop(t+duration+.005)
  }

  function pluck(bus, t, midi, level, bend=0) {
    const src = ctx.createBufferSource()
    src.buffer = string
    const rate = hz(midi)/294
    src.playbackRate.setValueAtTime(rate,t)
    if (bend) {
      src.playbackRate.setValueAtTime(rate,t+.09)
      src.playbackRate.linearRampToValueAtTime(rate*2**(bend/12),t+.20)
      src.playbackRate.linearRampToValueAtTime(rate,t+.33)
    }
    const amp = channel(bus,level)
    amp.gain.setValueAtTime(level,t+.04)
    amp.gain.exponentialRampToValueAtTime(.0001,t+1.35)
    src.connect(amp)
    src.start(t)
    src.stop(t+1.36)
  }

  function drum(bus, t, volume, sharp=false) {
    tone(bus,t,sharp?.18:.36,volume,sharp?294:166,sharp?160:66)
    noise(bus,t,.11,volume*.8,sharp?1550:670,360)
  }

  // 12칸 장단. 전투에 들어가도 장단의 위치를 보존하고 선율과 북만 바꾼다.
  const restMelody = [
    [62,0,64,67,0,0,69,0,67,64,0,0],
    [62,0,0,59,0,57,55,0,0,0,0,59],
    [62,0,64,67,0,69,71,0,0,69,0,0],
    [67,0,0,0,64,62,0,0,0,0,0,0],
    [69,0,0,71,0,69,74,0,0,71,0,69],
    [67,0,64,62,0,0,59,0,0,62,0,64],
    [67,0,0,69,0,71,69,0,0,67,64,0],
    [62,0,0,0,0,59,62,0,0,0,0,0]
  ]
  const battleMelody = [
    [62,0,62,69,0,67,64,62,0,59,0,0],
    [62,0,67,69,0,71,69,0,0,67,0,64],
    [62,64,67,69,0,0,74,0,71,69,67,0],
    [64,0,62,59,0,57,62,0,0,0,0,0]
  ]
  function schedule() {
    if (!ctx || !musicOn || sleeping || ctx.state!=='running') return
    const now = ctx.currentTime
    if(nextBeat<now) nextBeat=now+.025
    while(nextBeat < now+.18) {
      const t = nextBeat, k = step%12, bar = Math.floor(step/12)
      const subdivision = battle?.159:.220
      const line = battle ? battleMelody : restMelody
      const note = line[bar%line.length][k]
      if(note) {
        pluck(music,t,note,k%3===0?.174:.128,note===67&&k%3===0?1.3:0)
        if(k===6 && !battle) pluck(music,t+subdivision*1.5,note,.036)
      }
      const root = [50,43,47,50,47,43,45,50][bar%8]
      if(k===0||k===6) pluck(music,t,root+(k?7:0),.15)
      if(k===0||battle&&[5,6,10].includes(k)) drum(music,t,k?.054:.082)
      if(battle&&[3,8,9].includes(k)) drum(music,t,.046,true)
      if(!battle&&k===9&&bar%2===0) drum(music,t,.025,true)
      nextBeat += subdivision
      step=(step+1)%96
    }
  }
  function startClock() {
    if(!ctx||!musicOn||sleeping||timer) return
    nextBeat=ctx.currentTime+.04
    schedule()
    timer=setInterval(schedule,78)
  }
  function stopClock(){
    clearInterval(timer)
    timer=null
  }

  function chime(t,n,v) {
    tone(fx,t,.42,v,hz(n))
    tone(fx,t,.18,v*.31,hz(n)*2.02)
  }

  // 마지막 한 가락이 다가오며 소리가 높아진다. 공중에 멎는 짧은 틈 뒤에 착지음을 낸다.
  // 윷·모 여부와 관계없이 같은 소리를 쓰고, 결과를 알리는 음악은 기존 판정에 맡긴다.
  function lastStick(focus,land) {
    const gap=land-focus
    noise(fx,focus+.04*gap,.52*gap,.21,290,3100,.42*gap,.18)
    tone(fx,focus+.11*gap,.42*gap,.049,198,596)
    noise(fx,land-.27*gap,.28*gap,.24,2900,410,.16*gap,.41)
    tone(fx,land,.19,.215,168,62)
    tone(fx,land+.012,.074,.066,890,1450,'triangle')
  }

  function toss(t,{plan=window.ThrowTiming.quick,duration=plan.duration,reduce=false,summon=false}={}) {
    // 영입과 윷점 모두 그림의 투척 시각을 쓴다. 바람의 샘플 위치를 지정해 게임 난수를 쓰지 않는다.
    if(reduce){
      tone(fx,t+duration*.86,.072,.098,710,456,'triangle')
      return
    }
    const {landings,rebound}=plan
    const at=phase=>t+phase*duration
    const release=at(plan.release)
    const flight=at(landings[0])-release
    // 처음 세 개가 닿을 때까지는 네 번째 착지 시각에 영향을 받지 않는다.
    const swishes=ThrowTiming.swishes.map(f=>t+f*ThrowTiming.battle)
    noise(fx,t,release-t+.02,.12,460,1720,(release-t)*.76,.61)
    tone(fx,release,.14,.144,206,74,'triangle')
    if(summon){
      for(const [i,n] of [62,69,74].entries())pluck(fx,swishes[i],n,.12)
      noise(fx,at(.65),.3*duration,.115,320,3800,.22*duration,.33)
    }
    for(const [i,when] of swishes.entries()){
      // 위로 갈수록 밝아지는 짧은 바람과, 조금 늦게 지나가는 낮은 바람.
      noise(fx,when,.30*flight,.20+i*.026,2480+i*570,535,.043,i*.22)
      noise(fx,when+.012,.28*flight,.138,930+i*90,215,.031,.17+i*.23)
    }
    if(plan.dramatic)lastStick(at(plan.focus),at(landings[3]))
    for(const [i,phase] of landings.entries()){
      const when=at(phase), pitch=[660,825,730,920][i]
      // 나무가 부딪히는 첫 소리, 높은 배음, 한 번 튀고 닿는 작은 소리.
      tone(fx,when,.095,.168,pitch,pitch*.62,'triangle')
      tone(fx,when,.045,.057,pitch*2.4,pitch*2.06)
      noise(fx,when,.054,.135,1850,465,.002,.08+.16*i)
      tone(fx,when+rebound*duration,.043,.046,pitch*1.12,pitch*.72,'triangle')
    }
  }

  const throttle = {hit:.068, crit:.10, magic:.14, death:.12, heal:.20, slam:.22, dash:.12, coin:.08}
  function play(id,options) {
    if(!ctx||!fxOn||sleeping||!fx) return
    const t=ctx.currentTime+.006
    if(t-played[id] < (throttle[id]||.026)) return
    played[id]=t
    const flourish=(notes,spacing=.082,volume=.235)=>{
      notes.forEach((n,i)=>pluck(fx,t+spacing*i,n,volume))
    }
    switch(id) {
      case 'button': tone(fx,t,.09,.126,640,421);break
      case 'toss': toss(t,options);break
      case 'pair': flourish([69,74]);chime(t+.09,78,.074);break
      case 'combo':
        drum(fx,t,.16);drum(fx,t+.1,.09,true)
        flourish([67,69,74,79,81,86,91],.067,.19)
        chime(t+.22,86,.083);chime(t+.43,91,.07);break
      case 'jackpot': flourish([62,67,69,71,74,79]);chime(t+.43,81,.095);break
      case 'start': drum(fx,t,.195);drum(fx,t+.164,.148,true);flourish([50,57,62],.088);break
      case 'hit': {
        const r=.88+Math.random()*.24
        tone(fx,t,.139,.148,264*r,73*r,'triangle')
        noise(fx,t,.108,.236,1580*r,492)
        break
      }
      case 'crit':
        tone(fx,t,.225,.226,256,58)
        noise(fx,t,.168,.257,2150,464)
        chime(t+.008,81,.061);break
      case 'magic': tone(fx,t,.246,.092,471,1175);noise(fx,t,.23,.104,940,2770);break
      case 'heal': flourish([67,71,74],.071,.166);chime(t+.151,79,.046);break
      case 'dash': noise(fx,t,.185,.183,1830,356,.047);break
      case 'slam': drum(fx,t,.23);noise(fx,t,.445,.246,971,139);tone(fx,t,.46,.175,104,40);break
      case 'death': tone(fx,t,.215,.088,380,97,'triangle');noise(fx,t,.21,.095,627,199);break
      case 'win': flourish([62,67,69,74],.118);chime(t+.345,81,.067);break
      case 'lose': flourish([62,59,55,50],.16,.217);break
      case 'evolve': flourish([62,64,67,71,74,76],.072);chime(t+.39,79,.064);break
      case 'coin': chime(t,81,.092);chime(t+.068,86,.078);break
      case 'final': flourish([50,57,62,67,69,71,74,79,74],.123);drum(fx,t,.126);drum(fx,t+.981,.18);break
      case 'shop': flourish([62,69,67],.073,.175);break
    }
  }
  function settings(song,effects) {
    musicOn=!!song
    fxOn=!!effects
    if(!ctx||!music||!fx)return
    music.gain.setTargetAtTime(musicOn?.47:0,ctx.currentTime,.03)
    fx.gain.setTargetAtTime(fxOn?.66:0,ctx.currentTime,.01)
    if(musicOn)startClock()
    else stopClock()
  }
  function suspend(value) {
    sleeping=!!value
    if(!ctx)return
    if(sleeping){
      stopClock()
      ctx.suspend().catch(()=>{})
    } else unlock()
  }
  return {unlock, play, settings, scene(value){battle=!!value}, suspend}
})()
