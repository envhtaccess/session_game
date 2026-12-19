(() => {
'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const board=$('#board'), overlay=$('#overlay'), panel=$('#panel'), items=all('.slot')
const menu=$('#mainMenu')
const file='finals-showdown-v1', dur={draw:415,reveal:2250,deal:1050,think:850,trick:1390}
let data
try{data=JSON.parse(localStorage.getItem(file))}catch{}
let game=data?.game||Duel.open(), muted=data?.muted||false, cleared=data?.cleared||0, lang=data?.lang||null
// Older saves lacked a started flag, and even an untouched board was saved on load.
let started=data?.started??Boolean(data?.game&&(game.level||game.tries||game.total||game.phase!=='play'||game.items.some(x=>!x)))
let words=lang==='en'?EN:RU, sdk=null, ready=false, running=false, blocked=false, advertising=false
let modal='',item=0,pokes=0,focused=null,hadFocus=document.hasFocus(), timer=0, due=0, remaining=0
let previous=''

const lbKey='examScoreV1', lbStore=file+'-local-best'
const lbMax=999999, lbBase=1000000
let lbBest=0
try{const n=Number(localStorage.getItem(lbStore));if(Number.isInteger(n)&&n>=lbBase&&n<4*lbBase)lbBest=n}catch{}
const lbT=(ru,en)=>words===RU?ru:en
const lbScore=(exams,moves)=>exams*lbBase+lbMax-Math.min(lbMax,Math.max(0,Math.floor(moves)))
const lbFormat=n=>Number.isSafeInteger(n)&&n>=lbBase&&n<4*lbBase
  ?Math.floor(n/lbBase)+'/3 · '+(lbMax-n%lbBase)+' '+lbT('ходов','moves'):'—'
function lbRemember(){
  if(!started||game.phase!=='won'||!Number.isFinite(game.total))return
  const score=lbScore(game.level+1,game.total)
  if(score<=lbBest)return
  lbBest=score
  try{localStorage.setItem(lbStore,String(score))}catch{}
}
const pic=key=>Art[key]
const choose=()=>game.phase==='play'
const finished=()=>['won','lost'].includes(game.phase)
const hidden=()=>document.hidden||!hadFocus||blocked||advertising
const stopped=()=>!ready || !menu.hidden || !!modal || hidden()
function save(){
  try{localStorage.setItem(file,JSON.stringify({game,muted,cleared,lang,started}))}catch{}
}
function animate(el,name){
  el.classList.remove(name)
  void el.offsetWidth
  el.classList.add(name)
}
function report(){
  const shouldRun=!stopped()&&!finished()
  if(shouldRun===running)return
  running=shouldRun
  try{
    if(running)sdk?.features.GameplayAPI?.start()
    else sdk?.features.GameplayAPI?.stop()
  }catch{}
}
function cancel(){
  if(timer)clearTimeout(timer)
  timer=0
}
function sync(){
  report()
  board.classList.toggle('sleep',stopped())
  AudioDesk.set(muted,hidden() || ['pause','reset','help'].includes(modal))
  if(stopped()){
    if(timer){remaining=Math.max(1,due-performance.now());cancel()}
    return
  }
  if(!timer && remaining>0){
    due=performance.now()+remaining
    timer=setTimeout(()=>{timer=remaining=0;advance()},remaining)
  }
}
function nextPhase(){
  cancel()
  remaining=dur[game.phase]||0
  save()
  render()
  if(finished())show('result')
  else sync()
}
function strike(player,delta){
  const who=$(player?'#rival':'#student')
  animate(who,delta>0?'shine':'hit')
  if(!player && delta<0)animate($('#flash'),'danger')
  const number=document.createElement('span')
  number.className='damage '+(player?'rival':'self')+(delta>0?' heal':'')
  number.textContent=delta>0?'+1':'−'+Math.abs(delta)
  board.append(number)
  setTimeout(()=>number.remove(),1440)
}
function advance(){
  if(stopped()||finished()||choose())return
  const was=game.phase
  Duel.step(game)
  if(game.phase==='won'&&game.level===2)cleared++
  lbRemember()
  nextPhase()
  switch(game.phase){
    case 'draw':AudioDesk.play('draw');break
    case 'deal':AudioDesk.play('deal');animate($('#stack'),'dealing');break
    case 'trick':AudioDesk.play(game.line[1]?'pen':'cheat');break
    case 'reveal':{
      const {hard,damage,heal,to}=game.last
      AudioDesk.play(hard?'hit':heal?'heal':'easy')
      if(damage||heal)strike(to,heal-damage)
      animate($('#card'),'flip')
      break
    }
    case 'won':AudioDesk.play('win');break
    case 'lost':AudioDesk.play('lose');break
    default:if(was==='deal')AudioDesk.play('click')
  }
}
function deal(to){
  if(!choose()||stopped())return
  AudioDesk.play('draw')
  Duel.give(game,to)
  nextPhase()
}
function say(){
  const [kind,i]=game.line
  const txt=words.voices?.[game.level]?.[kind]?.[i]||words[kind][i]
  $('#line').textContent=txt
  $('#line').classList.toggle('long',txt.length>30)
  if(previous!==txt)animate($('#bubble'),'speak')
  previous=txt
}
function turnText(){
  const s=game,t=words,last=s.last
  switch(s.phase){
    case 'think':return t.wait
    case 'draw':return t.draw[s.turn*2+s.to]
    case 'reveal':
      if(last.damage)return (last.to?t.prof:t.you)+'  −'+last.damage+' '+(last.damage>1?t.two:t.hurt)
      return (last.heal?'+1  ♥   ':'')+(last.to===last.from?t.againTurn[s.turn]:t.swapped[s.turn])
    case 'trick':return t===RU&&s.level===1?'Она подсмотрела билет!':t.aiTool[s.line[1]]
    case 'deal':return t.dealText
    case 'won':return t.win
    case 'lost':return t.lost
    default:return s.double?t.double:t.turn
  }
}
function labelTurn(hint=''){
  const el=$('#turntext'),p=game.phase
  el.textContent=hint||turnText()
  el.className=hint?'hint':p==='reveal'?game.last.hard?'redText':'greenText':game.double?'redText':''
  el.classList.toggle('small',el.textContent.length>25)
}
function buttonLabel(btn,label){
  btn.setAttribute('aria-label',label)
}
function soundIcon(){
  for(const btn of [$('#sound'),$('#mainSound')]){
    buttonLabel(btn,muted?words.sound:words.mute)
    btn.innerHTML=muted?Art.mute:Art.sound
  }
}
function canResume(){
  return started && !(game.phase==='won' && game.level===2)
}
function menuLabels(){
  const t=words,ru=t===RU,resume=canResume()
  menu.classList.toggle('saved',resume)
  $('#gameName').setAttribute('aria-label',t.title)
  all('#gameName span').forEach((el,i)=>{
    el.textContent=el.dataset.label=(ru?['СЕССИЯ','НА ВЫЛЕТ']:['FINALS','SHOWDOWN'])[i]
  })
  $('#mainPlay b').textContent=resume?(ru?'Продолжить':'Continue'):(ru?'Играть':'Play')
  $('#mainNew').hidden=!resume
  $('#mainNew b').textContent=t.restart
  $('#mainHelp b').textContent=t.help
  $('#mainLang b').textContent=ru?'RU':'EN'
  buttonLabel($('#mainLang'),ru?'Switch to English':'Переключить на русский')
  $('#mainLeaders b').textContent=lbT('Рейтинг','Ranking')
  soundIcon()
}
function mainMenu(){
  menu.hidden=false
  focused=null
  menuLabels()
  close()
}
function enterGame(){
  if(menu.hidden||modal||hidden()||!ready)return
  menu.hidden=true
  if(!canResume())newGame(Duel.open())
  else if(finished())show('result')
  else{
    close()
    AudioDesk.play('click')
  }
}
function changeLanguage(){
  lang=words===RU?'en':'ru'
  words=lang==='ru'?RU:EN
  save()
  render()
  if(!menu.hidden)menuLabels()
  else show('pause')
}
function render(){
  const t=words,s=game,playing=choose(),reveal=s.phase==='reveal'||finished()
  board.dataset.level=s.level
  document.documentElement.lang=t===RU?'ru':'en'
  document.title=t.title
  $('#stack').style.cursor=playing||reveal?'pointer':'default'
  $('#progress').textContent=t.exam+' '+(s.level+1)+'/3'
  $('#subject').textContent=t.course[s.level]
  soundIcon()
  buttonLabel($('#help'),t.help)
  buttonLabel($('#pause'),t.pause)
  say()
  ;['#student','#rival'].forEach((selector,i)=>{
    const el=$(selector)
    el.querySelector('.who').textContent=i?t.prof:t.you
    const life=el.querySelector('.life')
    life.innerHTML=Art.heart.repeat(3)
    ;[...life.children].forEach((icon,n)=>icon.classList.toggle('gone',n>=s.hp[i]))
    life.setAttribute('aria-label',s.hp[i]+' / 3')
    life.setAttribute('role','img')
  })
  const counts=Duel.counts(s)
  all('.count').forEach((el,i)=>{
    el.querySelector('strong').textContent=counts[i]
    el.querySelector('.kind').textContent=t.count[i][counts[i]]
  })
  $('.third').hidden=s.deck.length+(reveal?1:0)<3
  $('.second').hidden=s.deck.length+(reveal?1:0)<2
  $('.head').textContent=t.ticket+(t===RU?' № ':' #')+((s.first+s.round-1)%99+1)
  $('#boost').hidden=!s.double
  const flip=reveal||s.seen,hard=reveal?s.last.hard:s.deck[0]
  $('#card').className='sheet first'+(flip?' show':'')+(hard?' bad':'')+(s.phase==='draw'?' throw'+s.to:'')
  $('#stack').classList.toggle('peeked',s.seen)
  $('#difficulty').textContent=flip?(hard?t.danger:t.safe):''
  if(reveal)$('#question').textContent=t.q[s.level][hard][s.last.q]
  else $('#question').innerHTML=s.seen?(hard?Art.skull:Art.okay):''
  $('#question').style.fontSize=''
  if(reveal){
    const q=$('#question'),paper=$('.paper'),text=$('.face-up')
    for(let i=1.22; i>1.0 && text.offsetHeight>paper.clientHeight-2; i-=.04)q.style.fontSize=i+'em'
  }
  $('#take b').textContent=t.self
  $('#give b').textContent=t.other
  $('#take').disabled=$('#give').disabled=!playing
  items.forEach((el,id)=>{
    buttonLabel(el,t.kit[id])
    el.dataset.key=id+1
    el.disabled=!playing
    el.classList.toggle('spent',!s.items[id])
  })
  $('#tip').hidden=true
  labelTurn()
}
function detail(i){
  if(!game.items[i])return words.used
  if(i===1&&game.hp[0]===3)return words.full
  return ''
}
function createBtn(key,text,color='green'){
  return '<button class="action '+color+'" data-act="'+key+'"><b>'+text+'</b></button>'
}
function heading(text){return '<h2 id="modalHeading">'+text+'</h2>'}
function paragraph(text,cl=''){return '<p class="'+cl+'">'+text+'</p>'}
function mark(img,cl=''){return '<span class="mark '+cl+'">'+img+'</span>'}
function show(which){
  const s=game,t=words,isWin=s.phase==='won',final=isWin&&s.level===2
  const homeLink='<button class="homeLink" data-act="home">'+(t===RU?'В главное меню':'Main menu')+'</button>'
  if(!modal)focused=document.activeElement
  modal=which
  $('#tip').hidden=true
  overlay.hidden=false
  board.inert=true
  menu.inert=true
  panel.className=which==='help'?'wide':which==='leaderboard'?'leaderboard':''
  let html=''
  if(['help','pause','item'].includes(which))html+='<button class="tile" data-act="back" aria-label="'+t.no+'">'+Art.close+'</button>'
  switch(which){
    case 'pause':
      html+=mark(Art.cap)+heading(t.title)+paragraph(t.course[s.level]+' · '+t.pause,'note')+
        createBtn('back',t.go)+createBtn('reset',t.again,'slate')+homeLink+
        '<button class="lang" data-act="lang">'+(t===RU?'English':'Русский')+'</button>'
      break
    case 'help':
      html+=heading(t.help)
      html+=t.rules.concat(t.once).map((text,i)=>'<div class="row"><span>'+[Art.heart,Art.okay,Art.skull,Art.cap,Art.cheat][i]+'</span>'+paragraph(text)+'</div>').join('')
      html+=paragraph(t.tip[s.level],'note')+createBtn('back',t.ok)
      break
    case 'item':
      html+=mark([Art.cheat,Art.cup,Art.pen][item],'itemIcon')+heading(t.kit[item])+paragraph(t.desc[item])
      html+=detail(item)?paragraph(detail(item),'note')+createBtn('back',t.ok,'slate'):createBtn('use',t.use)+createBtn('back',t.no,'slate')
      break
    case 'reset':
      html+=heading(t.again)+paragraph(t.reset)+createBtn('back',t.no)+createBtn('restart',t.again,'red')
      break
      case 'leaderboard':
      html+=heading(lbT('Таблица лидеров','Leaderboard'))+
        paragraph(lbT('Больше экзаменов, затем меньше ходов. Пересдачи и ходы после восстановления учитываются.','More exams first, then fewer moves. Retries and resumed moves count.'),'note')+
        paragraph(lbT('Рекорд на устройстве: ','Local best: ')+lbFormat(lbBest))+
        paragraph(lbT('Этот рекорд хранится в браузере на этом устройстве.','This record is saved in this browser on this device.'))+
        createBtn('back',t.no,'slate')
      break
    case 'result':{
      const next=isWin&&!final
      const rows=[[t.total,s.total],[t.fails,s.tries]]
      if(final)rows.push([t.best,cleared])
      html+=mark(isWin?Art.cap:Art.skull)+heading(isWin?(final?t.done:t.win):t.lost)
      html+=paragraph(t.results[isWin?s.level:3],'quote')
      html+='<div class="results">'+rows.map(([k,n])=>'<div><span>'+k+'</span><b>'+n+'</b></div>').join('')+'</div>'
      if(next)html+=paragraph(t.tip[s.level+1],'note')
      html+=createBtn(final?'restart':next?'next':'retry',final?t.restart:next?t.pass+' · '+t.course[s.level+1]:t.retry)
      html+=homeLink
      break
    }
  }
  panel.innerHTML=html
  overlay.scrollTop=0
  sync()
  panel.querySelector('.action:not([hidden])')?.focus({preventScroll:true})
}
function close(){
  modal=''
  overlay.hidden=true
  board.inert=!menu.hidden
  menu.inert=menu.hidden
  if(focused?.isConnected && !focused.disabled)focused.focus({preventScroll:true})
  focused=null
  sync()
}
function newGame(s){
  started=true
  menu.hidden=true
  all('.damage').forEach(el=>el.remove())
  game=s
  cancel()
  remaining=0
  close()
  nextPhase()
  animate($('#stack'),'dealing')
  AudioDesk.play('deal')
}
function openItem(id){
  if(!choose()||stopped())return
  item=id
  AudioDesk.play('click')
  show('item')
}
function use(){
  if(!Duel.canUse(game,item))return
  Duel.use(game,item)
  close()
  nextPhase()
  if(item===1)strike(0,1)
  if(item===0)animate($('#card'),'flip')
  AudioDesk.play(['cheat','heal','pen'][item])
}
function toggle(){
  muted=!muted
  save()
  soundIcon()
  sync()
  AudioDesk.init()
  AudioDesk.play('click')
}
function back(){
  if(['pause','help','item','leaderboard'].includes(modal))close()
  else if(modal==='reset')menu.hidden?show('pause'):close()
}
function action(key){
  if(advertising||hidden())return
  if(key!=='use')AudioDesk.play('click')
  switch(key){
    case 'back':back();break
    case 'use':use();break
    case 'home':mainMenu();break
    case 'reset':show('reset');break
    case 'restart':newGame(Duel.open());break
    case 'retry':newGame(Duel.open(game.level,game.tries+1,game.total));break
    case 'next':newGame(Duel.open(game.level+1,game.tries,game.total));break
    case 'lang':changeLanguage();break
    case 'result':show('result');break
  }
}
function listen(){
  document.addEventListener('contextmenu',ev=>ev.preventDefault())
  document.addEventListener('dragstart',ev=>ev.preventDefault())
  document.addEventListener('selectstart',ev=>ev.preventDefault())
  window.addEventListener('blur',()=>{hadFocus=false;sync()})
  window.addEventListener('focus',()=>{hadFocus=true;sync()})
  document.addEventListener('visibilitychange',()=>{hadFocus=document.hasFocus();sync()})
  window.addEventListener('pagehide',()=>{hadFocus=false;sync()})
  window.addEventListener('pageshow',()=>{hadFocus=document.hasFocus();sync()})
  document.addEventListener('pointerdown',()=>{
    if(!hadFocus && !document.hidden){hadFocus=true;sync()}
    AudioDesk.init()
  },true)
  overlay.onclick=e=>{if(e.target===overlay&&!advertising)back()}
  panel.onclick=e=>{
    const el=e.target.closest('[data-act]')
    if(el)action(el.dataset.act)
  }
  $('#sound').onclick=toggle
  $('#mainSound').onclick=toggle
  $('#mainLang').onclick=changeLanguage
  $('#mainPlay').onclick=enterGame
  $('#mainNew').onclick=()=>show('reset')
  $('#mainHelp').onclick=()=>show('help')
  $('#mainLeaders').onclick=()=>show('leaderboard')
  $('#pause').onclick=()=>show('pause')
  $('#help').onclick=()=>show('help')
  $('#face').onclick=()=>{
    if(stopped()||!choose())return
    game.line=['poke',pokes++%4]
    say()
    AudioDesk.play('poke')
  }
  ;['#take','#give'].forEach((k,i)=>{
    $(k).onclick=()=>deal(i)
    $(k).onpointerenter=e=>{if(e.pointerType==='mouse'&&choose()&&!game.seen&&!game.double)labelTurn(i?words.hardHint:words.easyHint)}
    $(k).onpointerleave=()=>labelTurn()
  })
  items.forEach((el,i)=>{
    el.onclick=()=>openItem(i)
    el.onpointerenter=e=>{
      if(e.pointerType!=='mouse'||stopped()||!choose())return
      $('#tip').innerHTML='<strong>'+words.kit[i]+'</strong>'+(detail(i)||words.desc[i])
      $('#tip').hidden=false
    }
    el.onpointerleave=()=>{$('#tip').hidden=true}
  })
  $('#stack').onclick=()=>{
    if(stopped())return
    if(game.phase==='reveal')advance()
    else if(choose())show('help')
  }
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||hidden())return
    AudioDesk.init()
    if(modal){
      if(e.code==='Escape'){e.preventDefault();back()}
      return
    }
    if(!menu.hidden){
      if(e.code==='KeyM')toggle()
      if(e.code==='KeyH')show('help')
      if(e.code==='Enter'&&!menu.contains(document.activeElement)){e.preventDefault();enterGame()}
      if(['ArrowDown','ArrowUp'].includes(e.code)){
        e.preventDefault()
        const choices=all('.menuChoices button:not([hidden])')
        const index=choices.indexOf(document.activeElement)
        choices[index<0?0:(index+(e.code==='ArrowDown'?1:-1)+choices.length)%choices.length].focus()
      }
      return
    }
    const shortcuts={
      KeyA:()=>deal(0),KeyD:()=>deal(1),ArrowDown:()=>deal(0),ArrowUp:()=>deal(1),
      Digit1:()=>openItem(0),Digit2:()=>openItem(1),Digit3:()=>openItem(2),
      Escape:()=>show('pause'),KeyP:()=>show('pause'),KeyH:()=>show('help'),KeyM:toggle
    }
    if(e.code==='Space'&&game.phase==='reveal'){e.preventDefault();advance()}
    else if(shortcuts[e.code]){e.preventDefault();shortcuts[e.code]()}
  })
}
async function start(){
  all('[data-pic]').forEach(el=>{el.innerHTML=pic(el.dataset.pic)})
  for(let i=0;i<24;i++){
    const dot=document.createElement('i')
    dot.style.cssText='left:'+Math.random()*100+'%;top:'+(Math.random()*48+7)+'%;animation-delay:-'+Math.random()*10+'s'
    $('#dust').append(dot)
  }
  render()
  menuLabels()
  const pendingFonts=Promise.all([document.fonts.load('bold 18px Pixel'),document.fonts.load('16px Press')]).catch(()=>{})
  const image=new Image()
  const artURL=getComputedStyle($('#art')).backgroundImage
  image.src=artURL.slice(4,-1).replace(/^["']|["']$/g,'')
  const artReady=image.decode().catch(()=>{})
  const cover=new Image()
  cover.src=getComputedStyle($('.keyArt')).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'')
  const coverReady=cover.decode().catch(()=>{})
  await Promise.all([pendingFonts,artReady,coverReady])
  render()
  menuLabels()
  listen()
  menu.inert=false
  remaining=dur[game.phase]||0
  hadFocus=document.hasFocus()
  ready=true
  try{sdk?.features.LoadingAPI?.ready()}catch{}
  lbRemember()
  save()
  sync()
}
start()
})()
