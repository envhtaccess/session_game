/* Game rules. 0 = student, 1 = professor. The AI sees the counts, not the order. */
const Duel = (() => {
  const shuffle = values => {
    for(let i=values.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[values[i],values[j]]=[values[j],values[i]]
    }
    return values
  }
  const cap = () => 3
  function deal(s){
    const first = [[2,3],[3,3],[3,4]][s.level]
    const [easy,hard] = s.pack===0 ? first : [[2,2],[3,2],[1,3],[2,3]][Math.floor(Math.random()*4)]
    s.deck=shuffle(Array(easy).fill(0).concat(Array(hard).fill(1)))
    s.pack++
  }
  function open(level=0,tries=0,total=0) {
    const s={level,tries,total,pack:0,round:0,hp:[3,cap(level)],turn:0,phase:'play',
      items:[true,true,true],seen:false,double:false,reseat:false,aiNotes:level,aiPen:level===2,
      line:['hello',level],bank:[[],[]],last:null,first:level===0 && tries===0 ? 13 : 1+Math.floor(Math.random()*80)}
    deal(s)
    return s
  }
  function counts(s){
    const hard=s.deck.reduce((a,b)=>a+b,0)
    return [s.deck.length-hard,hard]
  }
  function canUse(s,id){
    return s.phase==='play' && s.items[id] && (id!==1 || s.hp[0]<3)
  }
  function use(s,id){
    if(!canUse(s,id))return
    s.items[id]=false
    if(id===0)s.seen=true
    if(id===1)s.hp[0]++
    if(id===2)s.double=true
    s.line=['item',id]
  }
  function give(s,to){
    if(!['play','think','trick'].includes(s.phase))return
    s.to=to
    s.phase='draw'
  }
  function reveal(s){
    const hard=s.deck.shift(), to=s.to
    const damage=hard*(s.double?2:1)
    if(!s.bank[hard].length)s.bank[hard]=shuffle([0,1,2,3,4,5,6,7])
    const q=s.bank[hard].pop()
    const heal=Number(!hard && s.turn===to && s.hp[to]<3)
    s.last={hard,damage,to,from:s.turn,q,heal}
    s.hp[to]=Math.max(0,s.hp[to]-damage)
    s.hp[to]+=heal
    s.line=[hard?(to?'ouch':'oops'):(to?'easy':'lucky'), Math.floor(Math.random()*7)]
    if(s.hp[to]===0)s.line=['end',to?s.level:3]
    s.seen=s.double=false
    s.total++
    s.round++
    s.turn=(!hard && to===s.turn)? s.turn : 1-s.turn
    s.phase='reveal'
  }
  function prepare(s){
    if(!s.hp[0] || !s.hp[1])s.phase=s.hp[0]?'won':'lost'
    else if(!s.deck.length){
      deal(s)
      s.phase='deal'
      s.line=['deal',Math.floor(Math.random()*4)]
    } else s.phase=s.turn?'think':'play'
  }
  function ai(s) {
    const [e,h]=counts(s)
    if(s.phase==='think' && e && h && s.aiNotes>0){
      s.aiNotes--
      s.seen=true
      s.phase='trick'
      s.line=['trick',0]
      return
    }
    // A public count of zero implies certainty even without notes.
    const chance = s.seen ? s.deck[0] : h/(e+h)
    if(s.aiPen && chance>=0.68){
      s.aiPen=false
      s.double=true
      s.phase='trick'
      s.line=['trick',1]
      return
    }
    let to=Number(chance<0.5 || chance===0.5 && Math.random()<0.32)
    if(s.level===0 && chance>0 && chance<1 && Math.random()<0.17)to=1-to
    give(s,to)
  }
  function step(s){
    if(s.phase==='draw')reveal(s)
    else if(s.phase==='deal'||s.phase==='reveal')prepare(s)
    else if(s.phase==='think'||s.phase==='trick')ai(s)
  }
  function restore(s){
    if(s.phase!=='lost' || s.reseat)return
    s.hp[0]=1
    s.turn=0
    s.reseat=true
    s.line=['item',3]
    prepare(s)
  }
  return {open,canUse,use,counts,cap,give,step,restore}
})()
