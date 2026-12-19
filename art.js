// Pixel sprites, drawn on small integer grids and kept sharp at any DPR.
const Art = (() => {
  function svg(w,h,paths){
    return '<svg viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'+paths+'</svg>'
  }
  function dots(colors,rows){
    const paths={}
    rows.forEach((s,y)=>[...s].forEach((a,x)=>{
      if(colors[a])paths[a]=(paths[a]||'')+'M'+x+' '+y+'h1v1h-1Z'
    }))
    return svg(Math.max(...rows.map(s=>s.length)),rows.length,
      Object.keys(paths).map(a=>'<path fill="'+colors[a]+'" d="'+paths[a]+'"/>').join(''))
  }
  const edge='#190f19'
  const heart = dots({x:edge,w:'#fff0cd',p:'#ffac9a',r:'#ff4641',d:'#d82432',b:'#8f1831'},[
    '..xxxx...xxxx..',
    '.xppprx.xrpppx.',
    'xppwwrrxrrrrrdx',
    'xpwwrrrrrrrrrdx',
    'xpwrrrrrrrrrddx',
    'xrrrrrrrrrrddbx',
    'xrrrrrrrrrdddbx',
    '.xdrrrrrrdddbx.',
    '..xdrrrrdddbx..',
    '...xdrrrddbx...',
    '....xdddbbx....',
    '.....xdbbx.....',
    '......xbx......',
    '.......x.......'
  ])
  const cap=dots({x:edge,k:'#212036',d:'#323658',p:'#555f8b',a:'#8b9ed0',g:'#fac34c',l:'#ffed94',b:'#bf6629'},[
    '.............xxxxxx.............',
    '..........xxxppaaaaxxx..........',
    '.......xxxppppddddpppaxxx.......',
    '....xxxapppddddddddddpppaxxx....',
    '.xxxapppdddddddggdddddddpppaxxx.',
    'xapppdddddddddgllgddddddddddddpx',
    'xdpddddddddggggbbdddddddddddddkx',
    '.xxkkdddgggdddddddddddddddkkkxx.',
    '...xxxggddkkdddddddddddkkkxx....',
    '.....xlxxxddkkddddddkkkxxx......',
    '.....xlxpxxxxdkkkkkkxxxddx......',
    '.....xlxpdddxxxxxxxxdppddx......',
    '.....xgxpddkkkkkkdddddppdx......',
    '.....xgxpddkkkkkkdddddppdx......',
    '....xlgxxpddkkkkkddddppxx.......',
    '....xgbx.xxpdkkkkkddpxx.........',
    '....xlgx...xxddddddxx...........',
    '...xlglgx....xxxxxx.............',
    '...xlgdgx.......................',
    '...xggbgx.......................',
    '...xgbbbx.......................',
    '....xxxx........................'
  ])
  const boy=dots({x:'#160f1d',a:'#321a25',b:'#59242a',c:'#8e3b24',d:'#c3632e',e:'#ffab53',f:'#f49952',g:'#ffca83',h:'#ffe6b4',r:'#de6a41',k:'#8b3941',w:'#fff4db',s:'#64546c',u:'#223969',v:'#326ac1',y:'#589ae1',z:'#95eeff',j:'#6b98a6'},[
    '............xxx.........xx....',
    '....xx.....xcbaxxx....xxcx....',
    '....xdxx...xdbbbabxxxxdcax....',
    '....xcdcxxxdcbbcbccddddbax....',
    '.....xcdeedcdddeedccccbbbaxx..',
    '..xxxxbcccdedcdddcccbbbbbccxx.',
    '..xedcbccdddcccccbbbbaaaaaabbx',
    '...xcdddbccccccbbbbbccbaaaxxx.',
    '....xcbbcbbbcbbbbbccbbbaaaax..',
    '..xxcdccbbccbbbaabcbaaaaabbax.',
    '.xdccbcbbcbbaaaabbbaarraabbax.',
    '.xxxbbabcbbaaaaxbbargggraaaxx.',
    '...xcaaabaarrraxaargghggraax..',
    '...xbaaaarrgggrxgghhggggrxx...',
    '...xaaxrggghhhgggggrkxxxgx....',
    '....xaxrgxxxxkrgggrxgwwwhx....',
    '...xfrxgrwwwwgrgggrwwwwxxwx...',
    '...xgrxrwwwxxwgggggwwwwxxwx...',
    '...xfrxrwwwxxwggggggwwwwwwx...',
    '....xkkrrwwwwgrgfggggrrkkx....',
    '.....xarfrrkrrrggrrrggggrx....',
    '....xvxrggggrgggggkxxkggfx....',
    '...xyvuxrrggggrgkxwwwxgrx.....',
    '..xyyvuxxrrfggrggkkkkfrx..z...',
    '..xyvvvuxxkkrrffgggffkx..zzz..',
    '.xyyvvvvuuxrrkkkkkkkxx...zzj..',
    '.xyvvuuuvvuxffrrrxuuvyx...j...',
    'xyvvvvyvuuuxxxfffxxuvvyx......',
    'xyvvvuvvyvvuuuxxxuvyvvyx......',
    'xvvvuuvvwuvvvvuuvvwuvvvvx.....',
    'xvvvuuvvwuuuvvuvuvwuvvvvx.....'
  ])
  const cheat=dots({x:edge,h:'#fff9d8',b:'#4172a1',p:'#8cb5c6',a:'#e0d1a2',g:'#b9986d',d:'#8e5752',r:'#de4d3e',s:'#efb46f'},[
    '...............xxxxxx...',
    '...........xxxxhhhhhhx..',
    '.......xxxxhhhrhhhaagx..',
    '...xxxxhhhrhhhrahhagdhx.',
    '..xhhhrhhhrhhhrahhgdddx.',
    '..xhhhrhhhrhhhrhhaaxxxx.',
    '..xhhhrhhhrppprbhhaax...',
    '..xhhhrppprhhhrhbhhax...',
    '..xhhbrhhhrhhhrhbbhax...',
    '...xhrhhhhrppprbhhhax...',
    '...xhrhppprhhhrhhhhaax..',
    '...xbrhhbhrhhhrppphaax..',
    '...xhrbbhhrppprhhbhaax..',
    '...xhrhbpprahhrhbbhaax..',
    '...xhraahhraaarhaaaaax..',
    '...xahraaaaraaggggxxxx..',
    '....xaraaaggggxxxxhhaax.',
    '....xgggggxxxxhhhbbbggx.',
    '....xxxxxxhhhbbbggggddx.',
    '....xhhhhbbbbgggddxxxx..',
    '....xaaaagggddxxxx......',
    '.....xddxxxxxx..........',
    '......xx................'
  ])
  const cup=dots({x:edge,h:'#fff4c9',a:'#eac588',g:'#b97451',r:'#ed5141',d:'#bd2937',b:'#84243a',k:'#442236',w:'#fff8eb',o:'#ff8662',s:'#d3c4b8',m:'#544356'},[
    '........h....s.......',
    '.......h....h........',
    '........s....h.......',
    '.....................',
    '....xxxxxxxxxxxxx....',
    '...xwwhhhhhhhaaagx...',
    '...xaaaaaaaaaagggx...',
    '..xxxxxxxxxxxxxxxxx..',
    '.xwwwhhhhhhhhhhaaagx.',
    '.xaaaaaaaggggggggggx.',
    '..xxxxxxxxxxxxxxxxx..',
    '...xoorrrrrrrrddbx...',
    '...xoorrrrrrrrddbx...',
    '...xoorhhrrhhrrdbx...',
    '...xoorwwhhwwrrdbx...',
    '....xorhwwwwhrdbx....',
    '....xorrhwwhrrdbx....',
    '....xorrrhhrdddbx....',
    '....xrrrddddddbbx....',
    '....xhhhhhhhhaggx....',
    '.....xhhhhhhaagx.....',
    '.....xaaaaaggggx.....',
    '......xxxxxxxxx......'
  ])
  const pen=dots({x:edge,p:'#ff9783',a:'#fff9ca',r:'#fa4745',d:'#c42240',b:'#7c1e39',g:'#ffd045',j:'#ce752d',w:'#b5dbde',u:'#537498'},[
    '..................xxx..',
    '.................xprdx.',
    '...............xxxrrdbx',
    '..............xagjxrdbx',
    '.............xpxagjxbx.',
    '............xprrxagjx..',
    '...........xprrdxwxx...',
    '..........xprrdxwx.....',
    '.........xprrdxwx......',
    '........xuxrdxwx.......',
    '.......xawuxbx.........',
    '......xpxawux..........',
    '.....xprrxux...........',
    '....xprrdbx............',
    '...xprrdbx.............',
    '...xrrdbx..............',
    '..xaxdbx...............',
    '..xagxx................',
    '.xajx..................',
    '.xux...................',
    'xx.....................'
  ])
  const icon = path => svg(16,16,'<path fill="currentColor" d="'+path+'"/>')
  const sound=icon('M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1z M10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-3h1V5h-1z')
  const mute=icon('M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zM10 5h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z')
  const help=icon('M5 2h6v1h2v5h-2v1H9v2H6V8h1V7h3V5H6v2H3V4h1V3h1zM6 12h3v3H6z')
  const pause=icon('M3 2h4v12H3z M9 2h4v12H9z')
  const close=icon('M3 2h2v2h2v2h2V4h2V2h2v1h1v2h-2v2h-2v2h2v2h2v2h-1v1h-2v-2H9v-2H7v2H5v2H3v-1H2v-2h2V9h2V7H4V5H2V3h1z')
  const arrow=icon('M6 1h4v5h5v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V6h5z')
  const okay=dots({x:edge,f:'#5cf1a3',h:'#c9ffba',d:'#23875d',b:'#1c533f'},[
    '...........xxx.',
    '..........xhfx.',
    '.........xhffdx',
    '........xhffdx.',
    '.......xhffdx..',
    '.xx...xhffdx...',
    'xhfx.xhffdx....',
    'xhffxhffdx.....',
    '.xffhffdx......',
    '..xffffdx......',
    '...xffdx.......',
    '....xxx........'
  ])
  const skull=dots({x:edge,p:'#ffb38b',r:'#ff6556',d:'#ec3a3b',b:'#aa2134'},[
    '....xxxxxxx....',
    '..xxppprrrdxx..',
    '.xppprrrrrrrdx.',
    '.xprrrrrrrrrdx.',
    'xprrrrrrrrrrddx',
    'xprxxxrrrxxxrdx',
    'xrrxxxrrrxxxrdx',
    'xrrxxxrrrxxxrdx',
    'xdrrrrrxrrrrddx',
    '.xddrrxxxrrddx.',
    '..xxrrrrrrrxx..',
    '...xdrdrdrdx...',
    '...xbxbxbxbx...',
    '....xxxxxxx....'
  ])
  const seal=svg(38,38,`<g stroke="#ad3727" fill="none" shape-rendering="geometricPrecision">
    <circle cx="19" cy="19" r="17" stroke-width="1.8"/><circle cx="19" cy="19" r="14" stroke-dasharray="1 1.6" stroke-width="1.6"/>
    <circle cx="19" cy="19" r="11"/>
    <path d="M19 10l2.4 6 6.6.4-5.3 4.2 1.8 6.4-5.5-3.8-5.5 3.8 1.8-6.4-5.3-4.2 6.6-.4z" fill="#ad3727" stroke="none"/>
  </g>`)
  return {heart,cap,boy,cheat,cup,pen,sound,mute,help,pause,close,arrow,okay,skull,seal}
})()
