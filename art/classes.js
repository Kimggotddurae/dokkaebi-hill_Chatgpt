// 32×32 원정대 도트. stamp와 공통 색상표는 art/actors.js에서 전달한다.
// 표식 한 칸은 한 픽셀, 점은 투명이다. colors와 trim이 옷 색과 전직 후 장식 색을 정한다.
window.ClassArt=(()=>{
  const colors={
    spear:     {d:'n',r:'B',R:'D',V:'L',Y:'y',y:'b'},
    shield:    {d:'a',r:'b',R:'y',V:'Y',Y:'H',y:'W'},
    gunner:    {d:'e',r:'d',R:'r',V:'V',Y:'Y',y:'y'},
    herbalist: {d:'g',r:'G',R:'c',V:'C',Y:'W',y:'w'},
    reaper:    {d:'#',r:'x',R:'n',V:'m',Y:'i',y:'L'}
  }
  const trim={
    spear:{L:'Y',D:'b',B:'a',I:'H',i:'y',R:'J',r:'T',d:'g'},
    shield:{M:'Y',m:'y',n:'a',N:'W',V:'J',R:'T',r:'t',d:'g'},
    gunner:{M:'b',N:'Y',m:'a',n:'e',R:'y',r:'b',V:'H',d:'a'},
    herbalist:{c:'T',C:'J',G:'t',g:'g',A:'I',r:'f',R:'F',V:'h'},
    reaper:{M:'l',m:'v',D:'l',L:'X',i:'j',B:'v',T:'y',J:'H',t:'b'},
    fox:{u:'v',f:'l',F:'X',h:'i',j:'I',r:'B',R:'D',V:'L',w:'i'}
  }
  // 인체의 중심은 뒤꿈치에 고정하고 상체만 숙인다.
  function body({put,id,x,y,walk,hit,hurt,up}){
    const cloth=colors[id]
    put(8,27,walk?[
      '.#nnn....#mm#','nmmm#....nNMm','####.....#mmm','..........###'
    ]:[
      '..#nn....#nn.','..nmn....nmn.','.nmmM#..#mmmM','.#####..#####'
    ])
    put(x-1,19,[
      '...ddrrrrrrrrdd...', '..dRRVVRW#WWRVrd.', '.dRVVRRrRWwWRVVr.',
      '.rRRRrdRR#WRRrRd.', '.dRRrd#rrrdRRrrd.', '..ddd#x#yyYyy##d.',
      '..dRrdyYyyYyyybd.', '..rrdrRrrRrRRRrd.', '.dRrdRRdrVRrRVrrd',
      '.rrdrVRdrVRRrRRrd','.ddyYYyyyyyyyYyyd.'
    ],cloth)
    if(id==='spear'||id==='shield'){
      put(x+4,20,[
        '#MNmmMNmmNm#','mNm#mNm#mNm#','NmmMNmmMNmmy',
        'mmmNmmMNmmm#','###xxYyx###x','bbbyYHYyybbb','##m#m#m#m#m#',
        'mMmNmMmNmMmM','NmmMmmMmmMmm'
      ],up?{M:'y',N:'H',m:'b'}:{})
    }
    if(up)put(x,27,['yYy..yYy..yYy.Yy','abyyaabyyaabyyy.'])
    put(x+1,21,['.drrd.','rRVVRd','RRVRrd','rRRrW#','drWwPS','.dPpPp','..ppp.'],cloth)
    put(x+13,21,hit?[
      'drRRVVVWp.', 'rRVVRRWWSP', 'rRRrrrwPSP', 'ddrrrd.ppp'
    ]:[
      '.drddd', 'dRVVRd', 'dRRRrd', 'drRRw#', '.dWPSp', '..pPp.'
    ],cloth)
    // 얼굴과 눈. 저승사자는 달빛이 비치는 푸른 얼굴을 쓴다.
    put(x,y,[
      '....xxxxxxx.....','..xkkkkxxxxxx...', '.xkxPPSSSSSSPx..',
      '.xPPSSSSSSSSSSP.', 'xPSSSSSSSSSSSSSP','xPSSSSSSSSSSSSSP',
      'xPSSSSSSSSSSSSSP','xPSSSSSSSSSSSSSP','xpPSSSSSSSSSSSSP',
      'spPSSSSSSSSSSSSP','.ppPSSSSSSSSSSSP','..ppPSSSSSSSSSP.',
      '....pPSSSSSSSP..','.....ppPPPPPp...'
    ],id==='reaper'?{P:'i',S:'I',p:'N',s:'M'}:{})
    put(x+5,y+6,hurt?[
      '...........','.#......#..','..#....#...','.#......#..','..q.....q..'
    ]:[
      '...........','..##....##.','..W#....W#.','..##....##.','.qq.....qq.'
    ],id==='reaper'?{q:'L',W:'T'}:{})
    if(!hurt&&id!=='herbalist')put(x+6,y+5,['##.......#','..x.....x.'])
    put(x+9,y+10,hit?['.###','.rVr']:hurt?['.##.','#..#']:['....','.uu.'])
  }
  // 청철 투구와 붉은 상모. 평소 비스듬히 든 창을 공격할 때 수평으로 내지른다.
  function spear({put,x,y,hit,walk,hurt,edge,up}){
    put(x-3,y-6,walk||hit?[
      '....VRRV..R..','r.RVRrrRRRVR.','drrrddrrrRRR.','............r'
    ]:[
      '........VRRRV.','......rRRrrRR.','.....rRrdd..r.',
      '...drRr......','..drrd.......','..rd.........'
    ],edge)
    put(x-2,y-4,[
      '.........yYy........','.......nnnyynn......',
      '.....nmMNLyYLmn.....','....nmMNLDyyLDmm....',
      '...nmMIILBybLDLmn...','..nmNILLDBybDDDBmn..',
      '.nmNLLLDDBYHyDDDBmn.', '.nmmBBDDyYYHYYyDDmm.',
      'nnmNNNyybbbybbbyyyyb','nMNNmn#.............',
      'nMNmn#..............','nmMm##..............',
      'nmmny...............','.nny................'
    ],edge)
    if(up)put(x-4,y-5,['.W.....','iIW....','.iIW...','.LiIW..','..LLii.','...DLDL','....LyH'])
    if(!hit){
      const sx=24+(hurt?-1:0)
      put(sx-5,2+(walk?-1:0),[
        '.........I.','........iI.','.......iIL.','......iIIL.',
        '......IiLD.','......iLD..','......by...','....RRyy...',
        '...VRRRrd..','..Rrdybr...','..rd.yar...','.Rd.by.r...',
        '.r..ya.....','...by......','...ya......','..by.......',
        '..ya.......','.by........','.ya........','by.........',
        'ya.........','b..........'
      ],edge)
      put(sx-8,22+(walk?-1:0),['..bya','..yPp','.bPSS','.yPpp','by...','ya...','a....'])
    }else{
      put(1,21,[
        '..................V.RRV........',
        '....WWPp.......PP..RrrRV..ii...',
        'ayyyWPSPyyyyyyyPSPyyryyyiIIIii.',
        'abbbPpppbbbbbbbpppbbrybbLLLD...',
        '.................drrr.....D....',
        '................rRd............'
      ],edge)
    }
  }
  // 홍모와 찰갑. 방패 문양은 조각으로 분리해 전직해도 위아래의 색을 보존한다.
  function shield({put,x,y,hit,hurt,edge,up}){
    put(x-2,y-5,[
      '.........RVR........','.......RRVRrrr......','.......rdrrrd.......',
      '.......byYYyb.......','.....nMMMbyMMMnn....','...nMMNNMbyMNmMmn...',
      '..nMNNMmmbyMmmMMmn..','.nNNMmmnmbyMmnmmMmn.',
      '.nMmmnnnyHHHyynnmmn.','byYyyyyyyYRYyyyyyyyy',
      'mnm#.....byb........','MNn#................',
      'Mnn#................','Nmn#................',
      'mnn#................','nn#.................'
    ],edge)
    if(up)put(x-4,y-4,['Y.......','yH...Y..','.yY.YH..','..ybHY..','...byYyb','....byyb'])
    // 등 뒤 갑옷 끈
    put(x-4,y+9,['..Rr','..dr','.Rrr','VRr.','rRd.','dd..'],edge)
    const sx=hit?18:hurt?13:15,sy=hit?16:hurt?19:18
    put(sx,sy,[
      '...byYHHYYYyb..','..yHyybbbbbyYy.', '.yYbMMNNMmmmbyb',
      'bYbnNmnnnnnmnby','yYnmnnnnnnnnmny','ybnmnnnnnnnnmny',
      'ybnnnnnnnnnnnmy','bynnmnnnnnnnnmy','bybnnnnnnnnnmyb',
      '.bynnnnnmnnmyb.','..byynnmnnmyb..','....byyyybb....','......bb.......'
    ],up?{m:'D',M:'L',N:'i',n:'B'}:{})
    put(sx+4,sy+2,[
      '..rrr..','.rRVRr.','rRRRRrr','LLBRRRr',
      'LDDBBBB','.LDDDB.','..BBB..'
    ])
    if(up)put(sx+6,sy+10,['YHY','.y.'])
  }
  function gunner({put,x,y,hit,hurt,walk,up,edge}){
    // 전립 위 공작 깃과 드림 장식
    put(x-2,y-5,[
      '....rVRr.............','..rVRrrr.............','..rrd#yr.............',
      '.....nYyxxmmxxx......','....nMMmMxxxxxxx.....','...nNNMmmmxxxxxxx....',
      '...nMmmmxxxxnxnxx....','..rRRRVyyHyRRRRrrd...',
      '.xmmmmmmmbbmmxxxxxx..','nMNNMMMMMMMMMMMMMmmmn',
      'xxxnnnnnnnnnnnnnnnnnx','..xkx#...............',
      '..xx##...............','..xx#................'
    ],edge)
    put(x-3,y+5,['yYb','.yb','.r.','Vrr','Rrd','rdd','rd.'],edge)
    if(up)put(x-3,y-6,['.Lii..','LiTJL.','.LTTT.','..gT..','...g..','....y.'])
    put(x+7,y+10,['.....','..kkxkk.','.xk..#x#','.#.##..#','...xx...'])
    put(x-1,22,['by.....','aby....','.aby...','..aby..','...aby.'])
    // 휴대용 총통의 황동 고리, 총구와 발사 불꽃
    if(hit){
      put(8,19,[
        '...bb...............H..','..byYyyyyyyybbyy..yHHY.',
        'ayMMNyyMNMMMbyHyybHHYYY','byNMMbyMMMMmybybybYHYy.',
        'abmmmbymmmmmbyyb..Vy.H.','..xxxxx#######.....V...',
        '..WWPp....PPp..........','...pp.....pp...........'
      ],edge)
    }else{
      put(14,15+(walk?-1:hurt?1:0),[
        '.............bYYb','............yHnnY','...........byMnnY',
        '..........mNyyMby','........bNMmnyyb.','......byHbmmnnb..',
        '.....MNyyymmnn...','...mMNmmnyy#.....','..byymmnnn.......',
        '.byHyyynn........','aNyyPPS..........','abm#pp...........',
        'xx#..............'
      ],edge)
      put(x+3,23,['.RRRrWwPp','..rrrWPSP','...dr#pp.'])
    }
  }
  function basket({put,y,edge}){
    put(1,y+3,[
      '..RR....c.','.RRR..cCC.','..g..cCcg.','Ccgc.cg...',
      '.cGggG..CA','..gGg.cCc.','...gGccg..','..cgcg....',
      'byYYYYyyb.','ababbabba.','abybybyba.','abbbbbbba.',
      'abybybyba.','abbbbbbba.','.bybybyb..','.abbbba...'
    ],edge)
  }
  function herbalist({put,x,y,hit,hurt,up,edge}){
    // 머릿수건과 산삼꽃
    put(x-1,y-3,[
      '......WWww....','...WWWWWWwwwN.', '..WwWWWWwwwwwwN.',
      '.WwWWWWwWWwwwNNN.','WWwWwwWwwwwNNNNNN', 'WwwwwNNNNNNNMnnnn',
      'wNNxxkKKkkxxxkkkx','NNxkxkkxx##xxx##x',
      'Nxkkxxx##..#..#..','xxkx##x..........','xkx#.............','xk#..............'
    ],up?{W:'H',w:'Y',N:'y',M:'b'}:{})
    put(x-3,y-3,[
      '.Cg.......','.Ccg...Cc.','..CcggcCC.',
      '..gRRRcg..','.RVVYRr...', '..RYYRr...', '...rrr....'
    ],edge)
    put(x+1,y+8,['kxx','xx.','cg.','kxx','xx.','gT.','kkx','.x.'],edge)
    if(!hurt)put(x+6,y+7,['###....##.'])
    if(hit)put(24,11,['..CA....','..cCc.CC','...gcCc.','....Gg..','.W.gG...','..cG..W.','...g....'],edge)
    // 약사발
    put(hit?21:19,hit?18:21,[
      '......bY..','.....by...','...ccy....','gWIIIWWWWg',
      'gciiJJTTtg','.gtTJTttg.','..gggggg..','..tJJJtg..'
    ],edge)
  }
  function reaper({put,x,y,hit,walk,up,edge}){
    // 흑립, 양쪽의 갓끈, 허리의 명부
    put(x-5,y-6,[
      '..........mMmmnnn..........','..........Mmnnxxx..........',
      '..........Mmnxxnx..........','.........nmnnxxxxn.........',
      '.........nmnnxxxxn.........','.........mmnnxxxnn.........',
      '.........ttTTJTTtt.........','.......nnnnxtTtxxnnn.......',
      '...nmmMMMMMmnnnmmMMmmmx....','.mmNNMmmmmmmNNNmmmmmmmmmxx.',
      'nnnnnnnnnnnnnnnnnnnnnnnnnnn','..xxxxxxxxxxxxxxxxxxxxxx...',
      '.....xxmmnx............x...','.....xxx#..............x...'
    ],edge)
    put(x,y+5,['.R..','..x.','..R.','...x','...Y','...x','...R','...x','...T','....x','....r'],edge)
    put(x+16,y+6,['R.','x.','Y.','x.','R.','x.','T.','x.','r.'],edge)
    if(up)put(x+3,y-4,['..T.........T','J.TJ...H...JT','TgTJJ.YHY.JJT','.tTtTTTYTTTtg'],edge)
    put(x+1,23,['byyb.', 'bYHyb','aHWYr','.yWYb','.byba','..ab.'])
    if(!hit)put(23,16+Number(walk),[
      '.....i.','....iI.','..i.LI.','..iiILL','.iLIILB','.LILLB.',
      '..BLD..','..by...','.by....','bPp....','PSP....','pp.....'
    ],edge)
    else put(17,15,[
      '............L.', '...........iI.', '..........iIi.', '.........iIiL.',
      '......iiiIILD.', '...LLIiIILLD..','..IIIIILLLD...','bybLLLLDD.....'
    ],edge)
  }
  function fox({put,x,y,walk,hit,hurt,up,edge}){
    // 부채처럼 뒤로 펼친 아홉 꼬리와 끝의 붉은 술
    const tail=['R....','Rr...','hRr..','jwhu.','WWjju','wWWju','.jWWu','..jwh','...jh']
    for(let n=0;n<9;n++){
      const dx=[10,6,3,1,8,1,5,2,8][n]
      const dy=[4,6,9,12,13,16,18,21,20][n]
      put(dx+(hit?1:0),dy+(walk?-(n%2):0),tail,edge)
    }
    put(x-1,16,[
      '.....jwwjjj......', '...jwWWWWWWwu....', '..jwWWWWWWWWwju..',
      '.jwWWWWWWWWWWWju.', 'jwwWWWWWWWWWWWWju','jwWWWWWWWWWWWWWjj',
      'jwwWWWWWWWWWWWjhu','jjwwWWWWWWWWWWjhu','hjjwwwwWWWWwwjhu.',
      'uhhjjjwwwwwwjhu..','.uuhhhjjjjjjhu...','...uuuuuuuuuu...'
    ],edge)
    for(const dx of [walk?-2:0,walk?11:9])put(x+dx,26,[
      'jwwwj','hwwWj','hWWwj','wWWWw','rRrrr'
    ],edge)
    put(x+1,21,['rRRRRRryyyyrrr','..rrrbyYHYyb..','......yHTHy...','.......byb....'],edge)
    put(x-1,y-4,[
      '.R...............R.', '.RR.............RR.', '.rRr...........rRr.',
      '.jWRr.........rRWj.', '.jWwRr.......rRwWj.', '.jWwhrjwwwwwjrhwwj.',
      '.jwWjwwWWWWWwwjWwj.','.jwwWWWWWWWWWWWwwj.','.jwWWWWWWWWWWWWWwj.',
      '..wWWWWWWWRWWWWWw..','..wWWWWWWrVRWWWWw..','..wWWWWWWWRWWWWWw..',
      '.jwWWWWWWWWWWWWWwj.', 'jwWWWWWWWWWWWWWWWwj','.jwWWWWWWWWWWWWWwj.',
      '..jwwWWWWWWWWWWwj..', '...jwwWWWWWWWWwj...', '....jjwWWWWWWwj....',
      '......hjjjjjhh.....'
    ],edge)
    put(x+3,y+8,hurt?['..#.......#..','...#.....#...','..#.......#..']: [
      '.r##......##r','..W#......W#.','..##......##.','RR...#u#...RR'
    ],edge)
    put(x+8,y+12,hit?['.###.','.#Rf.']:['..#..','.#.#.'])
    if(up)put(x+4,y-2,['.Y...Y...Y','.yY.yHy.Yy','.byyYHYyyb','..bbbybbb.'])
    put(hit?25:22,hit?15:21,['..LL..','.LiIiL.','LiWIiD','LiiLDD','.LDDD.','..DB..'],up?{L:'Y',i:'H',I:'W',D:'y',B:'b'}:{})
  }
  const paint={spear,shield,gunner,herbalist,fox,reaper}
  return (id,put,frame,up)=>{
    if(!Object.hasOwn(paint,id))return
    const walk=frame==='walk',hit=frame==='attack',hurt=frame==='hurt'
    const x=(id==='fox'||id==='herbalist'?8:6)+(hit?1:hurt?-1:0)
    const y=7+(walk?-1:hurt?1:0)
    const pose={put,x,y,id,walk,hit,hurt,up,edge:up?trim[id]:{}}
    if(id==='herbalist')basket(pose)
    if(id!=='fox')body(pose)
    paint[id](pose)
  }
})()
