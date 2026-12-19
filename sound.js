// Tiny synthesized score and effects. The audio context starts on user input.
const AudioDesk=(()=>{
  let ctx,master,hiss,muted=false,paused=false,beat=0
  function init(){
    if(muted || paused)return
    if(!ctx){
      const Engine=window.AudioContext||window.webkitAudioContext
      if(!Engine)return
      try{
        ctx=new Engine()
        master=ctx.createGain()
        master.gain.value=.46
        master.connect(ctx.destination)
        hiss=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
        const clip=hiss.getChannelData(0)
        for(let i=0;i<clip.length;i++)clip[i]=Math.random()*2-1
        setInterval(music,440)
      }catch{ctx=null;return}
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function chord(f,len=.1,gain=.08,delay=0,wave='triangle',end=0){
    if(!ctx || paused || muted)return
    const t=ctx.currentTime+delay, v=ctx.createGain()
    const o=ctx.createOscillator()
    o.type=wave
    o.frequency.value=f
    if(end)o.frequency.exponentialRampToValueAtTime(end,t+len)
    v.gain.setValueAtTime(.0001,t)
    v.gain.exponentialRampToValueAtTime(gain,t+.007)
    v.gain.exponentialRampToValueAtTime(.0001,t+len)
    o.connect(v);v.connect(master);o.start(t);o.stop(t+len+.02)
  }
  function noise(freq,len,volume,delay=0){
    if(!ctx || paused || muted)return
    const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),v=ctx.createGain(),t=ctx.currentTime+delay
    bp.type='bandpass';bp.frequency.value=freq;src.buffer=hiss
    v.gain.setValueAtTime(volume,t);v.gain.exponentialRampToValueAtTime(.0001,t+len)
    src.connect(bp);bp.connect(v);v.connect(master)
    src.start(t);src.stop(t+len)
  }
  function music(){
    if(!ctx || paused || muted || ctx.state!=='running')return
    const n=beat++%32,base=[110,87.31,73.42,82.41][Math.floor(n/8)]
    if(n%4===0)chord(base,.95,.055)
    if(n%8===2)chord(base*1.5,.65,.032)
    const melody=[659,0,622,0,523,494,0,0,440,0,523,0,0,0,0,0]
    if(n%2 && melody[(n-1)/2])chord(melody[(n-1)/2],.54,.013)
    noise(n%2?1750:1200,.038,.033)
  }
  function play(name){
    if(!ctx||paused||muted)return
    switch(name){
      case 'draw':case 'deal':case 'cheat':
        noise(1450,.24,.28);noise(3600,.22,.21,.08)
        if(name==='deal')noise(2700,.19,.28,.22)
        if(name==='cheat')chord(690,.31,.08,.08,'sine',1250)
        break
      case 'hit':
        chord(180,.4,.42,0,'triangle',46);noise(400,.28,.6);noise(2900,.15,.13,.06)
        chord(137,.3,.071,.11,'square',82);break
      case 'heal': case 'easy':
        chord(493,.28,.11);chord(659,.36,.1,.09)
        if(name==='heal')chord(987,.41,.075,.19)
        break
      case 'pen':noise(3800,.11,.39);noise(3200,.12,.43,.09);chord(290,.2,.17,.12,'square',135);break
      case 'win':case 'lose':
        ;(name==='win'?[392,494,587,784,988,1175]:[392,370,294,220,196]).forEach((f,i)=>{
          chord(f,.5,.16,.12*i);chord(f/2,.45,.039,.12*i,'square')
        });break
      case 'poke':chord(130,.23,.26,0,'triangle',360);chord(220,.15,.14,.07,'triangle',135);break
      default:chord(320,.105,.15,0,'triangle',188);noise(1250,.069,.17)
    }
  }
  function set(off,hidden){
    muted=off;paused=hidden
    if(!ctx)return
    if(paused||muted){master.gain.value=0;ctx.suspend().catch(()=>{})}
    else{master.gain.value=.46;init()}
  }
  return {init,play,set}
})()
