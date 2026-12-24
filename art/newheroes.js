// 32×32 직업 도트. 점은 투명, 한 글자는 한 칸이다. 공통 팔레트는 actors.js에 있다.
// 옷과 무기의 1234는 어두운색부터 밝은색, 56은 장식색. 왼쪽은 기본, 오른쪽은 전직이다.
window.NewHeroArt=(()=>{
  const fabric={
    blade:   ['nBDLyi','nBLiYH'],
    guard:   ['edrVby','eabYYH'],
    scout:   ['gGcCAU','ntTJYH'],
    crossbow:['nvlXyY','nmMLYi'],
    talisman:['drRVyY','dvfhyH'],
    medic:   ['gtTiNW','gtJWHy'],
    biseong: ['nvlXTi','vmLiyH'],
    haetae:  ['nBDLiI','nBLiYH'],
    goblin:  ['drRVyY','dRVOYH'],
    sunbow:  ['dROYHW','dVYHWi'],
    dragon:  ['ngtTJH','nDLiYH'],
    seonnyeo:['ufFhij','vliIYH']
  }
  function clothing(id,up){
    const key=fabric[id][Number(up)]
    return {1:key[0],2:key[1],3:key[2],4:key[3],5:key[4],6:key[5]}
  }

  // 사람의 손발과 얼굴. 숙이는 상체와 땅을 딛는 발을 나눠 그린다.
  function human({s,id,x,y,walk,hit,hurt,up}){
    s(walk?7:9,27,walk?[
      '.#kk#.....#xx','.mMm#.....#MM','###.......#MM','...........##'
    ]:[
      '.#xx#...#xx#.','.nmn#...#nmn.','mNMmn...nmMNm','#####...#####'
    ])
    s(x-1,19,[
      '...1112222222111','..1233W33#W33432','.123432W3W33#3321',
      '.1233212WI3333211','.12211#1w33#22211','..1##xx15566xxx1','...1255556555151',
      '..123113232132321','.12321133321343221','.12221334321333221','..155555555555551'
    ])
    if(up)s(x-1,26,['..YHHY......yHY.','.yY.YHy...bYy.Yy','yb...bYYYYyb...bY'])
    s(x-1,21,[
      '..12321.','.1234321','12343221','1223321W','.1221WwP','..11WPPS','....ppp.'
    ])
    s(x+14,21,hit?[
      '123332W..','344332WPp','332222WSP','211111Ppp'
    ]:[
      '12221.','234321','233321','1221W.','.1WPPp','..pSp.'
    ])
    const ghost=id==='biseong'
    s(x,y,[
      '....xxxxxxxx....','..xkkkkxxxxxxx..','.xkPPSSSSSSSSPx.',
      'xkPSSSSSSSSSSSP.','xxPSSSSSSSSSSSSP','xxPSSSSSSSSSSSSP',
      'xpPSSSSSSSSSSSSP','spPSSSSSSSSSSSSP','sppPSSSSSSSSSSSP',
      '.ppPSSSSSSSSSSSP','.ppPSSSSSSSSSSSP','..ppPSSSSSSSSSP.',
      '...ppPSSSSSSSP..','.....pPPPPPp....'
    ],ghost?{p:'M',P:'i',S:'I',s:'m'}:{})
    const soft=id==='seonnyeo'||id==='medic'||id==='talisman'
    if(!soft&&!hurt)s(x+6,y+5,['kx......x.','..x....x..'])
    s(x+6,y+7,hurt?['.#......#.','..#....#..','.#......#.','qq......qq']:
      ['.##....##.','.W#....W#.','.##....##.','qq......qq'],ghost?{q:'X',W:'T'}:{})
    s(x+9,y+11,hit?['.###','.dfV']:hurt?['.##.','#..#']:soft?['.uu.']:['.#..'])
  }

  // 검객 · 흰 머리띠의 긴 두 끝과 청강검.
  function blade({s,x,y,hit,hurt,up}){
    s(x-1,y-4,[
      '......xkkx.......','.....xkx#xx......','.....#xx#x#......',
      '.....bYHYby......','....xkkkxxxxxx...','..xkMkxxxkxxx#x..',
      '.xkMkkxx#xxkxxxx.','xkMkkxx#x#xx##xx#','xkkxx#xx#xx#x#xx#',
      'xwWIIIIIIWWwWwwWw','xxwNNIIIIIIWWWWww','xkxx#x#x#....#...',
      '.xxx#..#.........','.xx#.............','..x..............'
    ],up?{W:'y',w:'b',I:'H',N:'b',k:'B',M:'L'}:{})
    s(x+4,21,['#IL#xxIL#','B#IL#IL#B','xx#ILI#xx','BBx#b#xxn'])
    if(up)s(x-3,y-5,['i.......','LiI..I..','.LLiiL.I','..DLLiL.','...DBDby','....byYH'])
    if(hit){
      s(11,20,[
        '.........by.......iI','.....y....y....iIIIL','.PSPyYyyyHYIIIIILDB.',
        '.PPpybybybyLLLDB....','........by..........','........b...........'
      ])
      s(2,23,['D........','BDLiiiiII','..BDDLLLL'])
    }else{
      s(hurt?19:20,y+1,[
        '..........I','.........iI','........wiL','........IiL','.......IiLD',
        '.......IiLD','......IiLD.','......IiLD.','.....IiLD..','.....IiLD..',
        '....IiLD...','....IiLD...','...IiLD....','...IiLD....','.y.IiLD....',
        '.bYbyH.....','..byyyyb...','..PSb..y...','..pP.......','.by........','by.........'
      ],up?{L:'T',D:'g',i:'J',w:'H'}:{})
    }
  }
  // 팽배수 · 가죽 투구와 팽배의 나무 결, 전직 시 금장과 청동 징.
  function guard({s,x,y,hit,hurt,up}){
    s(x-2,y-5,[
      '.....3433............','...3443322...........','..332211222..........',
      '..21.....yYy.........','.........byb.........','......abUyyybb.......',
      '....abUUbyHYbaaab....','...aUUOabyYybaOOaa...', '..aUOaaabyYybaaaaab..',
      '.abaaaabbyHybbbaaaaa.','ayyyYYyYYHHYyyyYYyby.','aaabbbabyYHYybbbbbaa.',
      '.#aa##...aba.........','.aaba#...............','.bUab................',
      '.aOaa................','..ayb................'
    ],up?{a:'n',O:'D',b:'B',U:'L'}:{})
    if(up)s(x+3,y-4,['Y....Y....Y','HY..YHY..YH','yYByYHYyBYy','.byyYHYyyb.','..bbbybbb..'])
    s(x+4,21,['xybxybxyb','mm#mm#mm#','yyxyyxyyx','yybybbyyb'])
    const sx=hit?15:hurt?12:14,sy=hit?14:16
    s(sx,sy,[
      '.....abyyyba....','...byYHHHHYyb...','..yYyaOOaOOayy..','.yYbOaUOaUOaaby.',
      '.YbUOaUOaUOaOOy.','bYaOOaooaOOaOayb','yHaOOaUOaUOaOayy','yYaoOaUOaUOaOaby',
      'yyaUOaUOaUOaOaby','bybUOaOOaOOaOaba','.yyOOaOOaOOaoby.',
      '.byyOaOoaOoaaya.','..byybaaaaabby..','...abbyyyybba...','.....aabbba.....'
    ],up?{a:'n',o:'B',O:'t',U:'T',b:'b',y:'Y',Y:'H',H:'W'}:{})
    s(sx+4,sy+3,['...bb...','..bYYb..','.bYHHYb.','bYH22Yyb','byY22yyb','.byYyyb.','..byyb..','...bb...'])
    if(up)s(sx+2,sy+1,['.....YH.....','..H......H..','..Y......Y..','............','............','Y..........Y','Y..........Y','............','..H......H..','..Y......Y..','.....yY.....'])
  }
  // 산척 · 호피 모자, 복면과 쌍수 단도.
  function scout({s,x,y,hit,hurt,up}){
    s(x-2,y-4,[
      '.xbUbx.......xbUbx.','xUwUOox.....xoUwUOx','ObbOUUOxxxxOOUUOObb',
      '.bUUxUUUxxUUUUxUOb.','..OOxxUUxxUUUxxUOb.','.bUUUxxUUUUUxxUUUOb',
      '.UUUUUUUxxxUUUUUUOb','bUUxxUwWWWWWwUxxOOb','OUUUwWww#u#wwWwUUOb',
      'OxOUwxxx###xxxwwwOa','OoxOxx..#......xx..','xObax..............',
      'Ubxox..............','OxxUo..............','.UObx..............','.aax...............'
    ],up?{o:'M',O:'N',U:'I',x:'B',b:'m',a:'n'}:{})
    s(x+3,y+10,['#xxxxxxxxxx##','xkxxxkmmkx##','xxkxxxxxx##.','..xxx####...'])
    s(x+1,20,['..3CC2..3C...','...3C2.2C....','....22C2.....','...134321....'])
    const steel=up?{i:'Y',I:'H',L:'y',D:'b'}:{}
    if(hit){
      s(9,16,['.................IIiii','.............IIIIIIL..','..........IIIIIILLD...','.......IIIIIILLDD.....','..PPayyiiLLDDD........','..Sp.byDDD............','.yy....b..............'],steel)
      s(10,24,['...b..............','..PSyyiLLLD.......','.pPbyIIIIIIIIIIIIi','..y...LLLiiiiiIII.','.......DDDDDDD....'],steel)
    }else{
      s(hurt?21:22,y+6,['........I','.......iI','......iIL','.....iILD','.....iILD','....iILD.','...iILD..','..biLD...','..yyyu...','.PSbby...','.pP......','by.......'],steel)
      s(1,y+12,['I........','Ii.......','LII......','DLIi...b.','.DLIiyyb.','..DyybPS.','...b..pP.','..b......'],steel)
    }
    if(up)s(x-4,y-5,['.C.....','CAC....','.CA..C.','..cCCA.','...cCgc','...yYyb'])
  }
  // 쇠뇌수 · 투구 양쪽 날개와 수평 쇠뇌.
  function crossbow({s,x,y,hit,up}){
    s(x-1,y-5,[
      '.......Iii.......','......iNNNM......','......NMMMm......','.....xmmnmnx.....',
      '....MMNNNNNMM....','..mNNNM43MNMMm...','.mNNM334433MNMm..','.NMm23322332mMm..',
      'mNnm32111123nmMm.','nmMM22yYHy22MMMmn','mmnnn22byb22nnnm#','mMn#.............',
      'nMm#.............','mNmn.............','.mn#.............'
    ],up?{M:'b',N:'Y',m:'a',n:'e'}:{})
    s(x-4,y-3,['WI.......','NiI......','.NNIiI...','..NMMIi..','..INNMm..','...NMmny.','.....yyY.'],up?{N:'Y',i:'H',M:'y',m:'b'}:{})
    if(up)s(x+13,y-4,['....W','..Wii','.IiN.','iNN..','MM...'])
    s(hit?6:4,hit?17:19,[
      '..............mNM.......','.............NMyb.......','...........w.Mby........',
      '.........ww..nby....i...','..i....ww....nby....Ii..','...iiyyYYYYyyYyyYYyyIIi.',
      '..i.aoyyyybbbbybbbbba...','..abyybaaaaaabybaaaa....','.abbaoPSp.ww.ayb........',
      'aa...ppp....wbyb........','.............byy........','..............bbb.......'
    ],up?{a:'n',b:'L',m:'y',N:'Y',M:'y'}:{})
    if(hit)s(27,20,['.H..','YYHY','.H..'])
  }
  // 부적사 · 건모와 주사로 쓴 황색 부적.
  function talisman({s,x,y,hit,up}){
    s(x-1,y-5,[
      '...n.........n....','..nMn...n...nMn...', '..nNmmnMnmnmmMn...', '..nMmmnnnnnmmmn...',
      '..nmxxmmmxxxmmn...', '..nmxx3333xxmmn...', '..nxx366663xxxn...', '..nxx366663xxxn...',
      '.3xx33322333xx33..','3222265RR56222223.','2122255bb55222111.','xxkxxx#....#...x..',
      '.xx##..........#..','.xx#..............','.x#...............'
    ],up?{N:'H',M:'Y',m:'b',n:'v'}:{})
    s(x-2,y+4,['Yy','.b','yy','YH','yy','b.','33','21','1.'])
    const paper=['bYYYYYb','yHHYHHy','yHrrrHy','yHHrHHy','yHrdrHy','yHrrrHy','yHrHrHy','yHHrHHy','yHrHrHy','yHHHHHy','byyyyyb']
    s(hit?24:23,y+(hit?2:8),paper,up?{H:'I',Y:'i',r:'f',d:'u'}:{})
    if(hit||up)s(1,y+(hit?2:6),['.bYYyb','yHrrHy','yHHrHy','yHrdrb','yHHrHy','yHrrHb','byyyy.'],up?{H:'J',Y:'T'}:{})
    s(x+3,21,['..Wii..W','.y.WiiW.','yy...W..','byyyyyyb'])
    s(x+4,26,['YHyb.','YrHy.','Yrry.','byyb.'])
  }
  // 의원 · 백의에 옥색 깃, 동그란 안경과 청자 약병.
  function medic({s,x,y,hit,up}){
    s(x-1,y-6,[
      '......xxkx.......','.....xKKkkx......','.....xxkxxx......','......tTTt.......',
      '....xkMMkxxxx....','..xxkMMkxxxxkx...','.xkMkkxxxxxx#xx..','xkkxxxx#xxx##xxx.',
      'WWWwWWWwWWWWWWWw.','WwWwwwwwwwwwwwwN.','wNNwxx##..#xx#xx.', 'xMxx#..........x.',
      'xxk#.............','xkx..............','.xx..............'
    ],up?{t:'b',T:'y',w:'J',W:'I',k:'M',x:'m',M:'N'}:{})
    s(x-3,y-3,['.3..4...','34.44..3','.4344334','..33223.','...221..','....2...'],up?{3:'y',4:'H'}:{})
    s(x+4,y+6,['..aaa...aaa.','.a...aaa...a','a.....a....a','a.....a....a','.a...a.a..a.','..aaa...aa..'])
    s(x+1,21,['..WWWTW..t.','..WwWTWtWW.','.NWWwTTWWwW','WwWWwTTWwWW','NNNNggtgNNw','WwWwWtgWWww','WWWWWtgWwwW','WwWWwggWwWW'])
    s(x+1,25,['.abbab..','ayYyyyya','ayyyRyya','ayyRRRya','ayyyRyya','aabbbbba'])
    s(hit?21:20,hit?15:19,[
      '...UUU...','...bab...','..tJJJt..','..gTTTg..','.tWWiiTt.','tWIJJiTTg',
      'tI3ccCC3g','gTCAACCGg','gTccGcGgg','.gtttttg.'
    ],up?{C:'h',A:'j',G:'u',c:'f'}:{})
    if(hit){
      s(19,17,['..........iI','........iI..','......iI....','....iI......','..YY........','bb..........'])
      s(23,10,['.C.','CWC','.C.'])
    }
  }

  // 비형랑 · 푸른 귀화로 벼린 칼, 뿔처럼 벌어지는 금관.
  function biseong({s,x,y,hit,hurt,up}){
    s(x-2,y-2,[
      '.....miIiiLMMm.....','....miiIiiiiLMM....','...MiiIiiiiiiiLM...',
      '..MiiIIIiiIIiiiLM..','.MiIIiiIiLLiIiiiLM.','MiIiiLLiLMLLiiIIiM.',
      'MiLLMMLLMmmMLLiLLM.','MLMMmMmmmn..mMLLMm.','LMmmmMm.n......Mm..',
      'MmmnMm.............','MmnLM..............','mnLMm..............',
      'nMLM...............','mMM................','mM.................'
    ],up?{L:'X',M:'l',m:'v'}:{})
    s(x,y-6,[
      '........y........','....y..yHy..y....','y...b..bYb..b...y',
      'YybyYb.bYb.bYybyY','by..ybyYHYybY..yb','.b..bbYRRRYbb..b.',
      '.byyYYRHRHRYYyyb.','..bbbyYRRRYybbb..','...v..byYyb..v...'
    ],up?{R:'T',H:'I',y:'H',b:'Y',Y:'W'}:{})
    s(x,20,['.1b655b11bi..b65','.2b55b11bii.b55b','23b5b11biib.bb1.','2bbb11biib1b51..','...11biib1b5b...'])
    const fire=up?{B:'d',D:'R',L:'O',i:'H',I:'W'}:{}
    if(hit){
      s(10,17,[
        '........L.......D....','.....i...Li.....iL.D.','......iLLiLi...DLiiL.',
        '.......LiIiLLLiiiiiLi','..iii...IIIIIIIIIIiiL','..TiiiTiiiiiiiLLLDDB.',
        '..gTTgTBBDDBBBBBB....','.PP.gi..DiLL..LLLD...','...Ti....L.....D.....'
      ],fire)
    }else{
      s(hurt?18:20,y-4,[
        '.........L.','........L..','........iL.','......D.iiL','......LDiiL',
        '......LiIii','....D.LiIiL','....LLiIiiL','....DiIIiLD','....LiIiLD.',
        '...DLiIiLD.','...LiIiiLD.','...LiIiLLD.','...LiIiLDL.','..DiIiiDD..',
        '..LiIiLBD..','..LiIiLD...','..LiIiLB...','..LiIiB..J.','J.iIiLB.JT.',
        '.TTJiiJTT..','..ggTJgg...','...bYb.....','...PSP.....','...pP......'
      ],fire)
    }
    if(up)s(1,y+1,['..L.','.i..','.iL.','iIiL','LiLD','.DD.'])
  }

  // 해태 · 나선형 갈기와 외뿔, 가슴에 방울을 단 돌짐승.
  function haetae({s,x,y,walk,hit,hurt,up}){
    const hx=x+1,hy=y-1
    s(1,walk?12:14,[
      '...32....','..3432...','.34242...','343232...','34321....',
      '2321.....','.2343432.','..122321.'
    ])
    const paw=['23332','12332','byYYb','2III2','IWIWI']
    s(walk?4:6,26,paw)
    s(hit?22:walk?19:17,hit?24:26,paw)
    s(5,20,[
      '....22333332222....','..23344333222221...', '.2343322344433222..',
      '134324334555433221.','1323344344455532221','1222322244453322211','12211222244212221..'
    ])
    if(up)s(5,22,['.YYb..YY.y','YbYH..bYYb','ybyb..byb.','byYyyyYb..'])
    s(hx-4,hy,[
      '..23332....2333332....','..344333222344444322..','.34322333444433334432.',
      '.34343233432223332443.','..3322332323344422333.','..2322333334444333323.',
      '.23333234444434443332.','232224333443443344432.','234332334443444344433.',
      '2334323344433344433332','.222332233333333333332','..23232223333333333332',
      '.23443222333333333332.','.23224322223333333332.','..23443222222222222...',
      '...22222334223332.....','......223333232.......'
    ])
    s(hx,hy-2,[
      'H..............H..','YYy...........YHy.','bYHYy.......yyYb..',
      '.bYybyyyyyyyYbb...','..bbyyYHHHYyyb....','....bbbyyybbb.....'
    ])
    s(hx+5,hy-5,['.......YH','......yYb','.....yHYb','....YHYb.','...yHYb..','..bYYb...','..byyb...','...bb....'])
    s(hx+2,hy+5,['WWw.........WWw','.wwww.....www..','...ww.....ww...'])
    s(hx+4,hy+7,hurt?['.##......##.', '..##....##..','.##......##.']:['.###.....###','.W##.....W##','.###.....###'])
    s(hx+1,hy+10,['..qq..WWww...qq....','W..wWW####wwWW...W.','wWwwWWwxxwWWwwwwWw.','.wwwWww..wwwWwww...'])
    s(hx+5,hy+13,hit?['##I####I##','.#I####I#.','.#ffFFff#.','..######..']:['.W#....#W.','.w.####.w.'])
    s(hx,hy+16,['byyb.......byyb','..byyybbbbyyb..','....bbbybb.....','.....YHYy......','.....YYyy......','......bb.......'])
    if(up)s(hx-2,hy-3,['.H..y.....','YHy.YH....','.y.yHY...y','...yYHyyYy','...byYyyY.','....bbyy..'])
  }

  // 깨비탈꾼 · 붉은 탈에 금눈썹과 송곳니, 가시 달린 방망이.
  function goblin({s,x,y,hit,hurt,up}){
    s(x-2,y-4,[
      '...yy...........yy..','..yHY...........YHy.','..YYb...........bYY.',
      'x.byYb..xxkx...byYb.','xx.bybxkkxkkkxxbyb.x','kxkxbbxkx#xxkxkbbxkx',
      'xkkxx#122222221#xkxk','x#xx1233444344321#xx','xx#123443323334321x#',
      'kx#1yy233424433yy1x#','x#12yYY2332332YYy21#','#x123byY22122Yyb321#',
      'x#1233#bYy1yYb#33321','x#123###31113###3321','.x123W##34443W##3321',
      '.#123###24442###3321','..122332211122233221','..12WW2#######2WW221',
      '...1wW#########Ww21.','....1w##FFfFF##w21..','.....122222222221...','......111111111.....'
    ],up?{x:'v',k:'X'}:{})
    if(hurt)s(x+3,y+9,['.RR..RR..RR','R##.R..R.##','...#....#..','R##......##'])
    s(x-1,22,['.DDDD..','DDDDDD.','CCCCC..','CCCCC..','yyyy...','yyyy...','RRR....'])
    const club=up?{a:'m',O:'L',o:'B',b:'n',Y:'i'}:{}
    if(hit)s(15,17,['........Y...Y...','.......yYb.yYb..','.....aoOOOOOOOa.','.yyyaOyYyoyYyOob','byyyyOOyOOOyOOob','.aaaaoooooooooa.','.......byb.byb..','........b...b...'],club)
    else s(hurt?19:21,y+2,[
      '.....Y....','....yYb...','...aoOoa..','..aOOYOoa.','Y.aOyYyob.',
      'byaOOyOobY','.aoOOOOoyb','.aOyYyOob.','yaOOyOOob.','byaOOOobyy',
      '..aOOoobb.','...baab...','...yyb....','...yyb....','...yyb....','..pPPp....','...yp.....','..yb......'
    ],club)
    if(up)s(x-2,y-6,['...H...H...H....H..','.yHYy..YH.HY...yYH.','..Yy.yYYHyHYYy..yY.','.....byyRRRyyb.....','......byYRyYb......','.......bbybb.......'])
  }

  // 신궁의 후예 · 해를 품은 깃 관, 불붙은 금빛 시위.
  function sunbow({s,x,y,hit,up}){
    s(x-2,y-3,[
      '.......kkxkkx......','.....kKKkxxkkxx....','....kKkkxxxxxxxk...',
      '...kkKkxx##xxkxxk..','..kKkx#xxkxx##xxxk.','.xkkxx#xx#xxx#x#xx.',
      '.xkxx#xxxxxxxxxxx#x','xkxx#dRRRRRRRRRRRdr','xxx##drbyyYHyyybbrd',
      '#xk##xR..bbyb....r.','xxx#x..............','kx#x...............',
      'xxkx...............','xkx................','xx.................'
    ],up?{x:'b',k:'y',K:'H',R:'T',r:'t',d:'g'}:{})
    s(x-4,y-6,[
      '............Y........','I.........yyYyy....I.','wWw....Y.yYYHYYy.YW..',
      '.wWWw..yYHYHIHYHYyWw.','wWwWWwbyYHYHIHYHYbW..','.wwwwWWyyYHHHHHYy....',
      '..wwwwwbbyyYYYybb....','...wwwbbyybyYybyyb...','....wbyyb..byb..byyb.'
    ],up?{w:'L',W:'i',I:'J'}:{})
    s(x+1,21,['.WWyy...yWy.','..WWyy.yWy..','...WWyyWy...','....WWy.....'])
    const flame=up?{r:'B',R:'D',O:'L',y:'T',Y:'i'}:{}
    s(hit?18:17,y-1,[
      '..yy........','...bYy......','...wbyYy....','...w..bYy.R.','..w....byyR.',
      '..w....bYy.R','.w....bYyRR.','.w....bYyR..','w....byYyR..','w....bYyR...',
      'w....bYy....','w....byb....','w....byb....','w....bYy....','.w...bYyR...',
      '.w....bYyR..','..w....bYyR.','..w....bYyRR','...w...byyR.','...w..bYy.R.',
      '...wbyYy....','...bYy......','..yy........'
    ],flame)
    s(hit?14:12,y+8,hit?[
      '...........Y.....','..........yHy.H..','..yYy....yYHYyyH.',
      'yyyyYYHHHHHIHHHHW','..yYy....yYHYyyH.','..........yHy.H..','...........Y.....'
    ]:['..............Y...','..Y...........yY..','yYyYYYYYYYYYYYHHY.','.yy...........yY..','..............Y...'],flame)
    if(up)s(x-3,y+3,['...yYy','..yyby','.ybYb.','yyYb..','yyb...','yb....'])
  }

  // 이무기 · 꼬리를 말아 감은 뱀, 여의주를 문 모습과 공격 자세.
  function dragon({s,x,y,walk,hit,hurt,up}){
    s(1,walk?16:17,[
      '..3.....................','..43....................','.3442...................',
      '344322..................','343211.....22222222.....','3421.....233333333322...',
      '3432...233444433344432..','234322234433334333344321','.23433343344234334434321',
      '..2333322244333333334321','...12221123442222222321.','..........233333333321..',
      '...........122222221....','.............11111......'
    ])
    s(6,16,[
      '.....12222222222....','....12343344333221..','...1234344333333221.',
      '..12343422211..2221.','.12343321.....123321','.2333321.....1234321',
      '.2343221111112333321','.234333233333333321.','..2334333344444321..',
      '...22233333333321...','.....1222222221.....'
    ])
    s(13,17,[
      '...wWWWWw...','....ywWWww..','.....byyww..','.....wWWWWw.','.....byyyyw.',
      '....wWWWWw..','...byyyyw...','..wWWWWw....','.byyyyw.....','wwWWWw......'
    ],up?{b:'y',w:'H'}:{})
    const hx=x-2,hy=y+1
    s(hx,hy-4,[
      'W....W.....W......W.....','wW..WW....WW.....WW.W...',
      '.WW.W...wWWww....WWWW...','..WWw..wWWWWwww..WWw....','w..wwwWWWWWwwwwwww.ww...',
      'wWWwWWWwwwwwwwwWWWw.....','.wWWww23333333333ww.....',
      '..ww2344444334443321....','.ww233333443333333321...','ww23443333333333333321..',
      'w234233334443333333322..','.2323344433333344333332.',
      '..2333333333333344444432','..2332233333322444433432','...232223322223333333321',
      '....22222222222wWWWWWWw.','........22222wWWWWwww...'
    ])
    s(hx+4,hy-7,['...y......y...','y..Yy.....Y..y','Yy.YH.....Yy.Y','.yYYYb....bYYy','...bYy.....yYb','....byy...byb.','.....bbyyyyb..'])
    s(hx+5,hy+4,['WIw.........WIw.','.www......www...'])
    s(hx+7,hy+6,hurt?['.##....##.', '...#..#...','.##....##.']:['###....###','W##....W##','###....###'])
    s(hx+17,hy+8,['.####.','.#xx#.'])
    s(hx+8,hy+10,hit?['..ww##########w','.ww###W####W##w','..w##ffFFff###w','...wwWWWWWWwww.']:['.ww...########w','..wwwwWWWWWWww.'])
    s(hx,hy+9,['W..............','wW....wWWWww...','.wwWWww....www.','..ww.........w.'])
    const pearl=up?{r:'v',R:'l',V:'X',Y:'i'}:{}
    s(hit?24:5,hit?22:walk?18:20,['..rr..','.rVVRr','rVYYVR','rVYYVR','.rRRr.','..rr..'],pearl)
    if(up)s(hx+3,hy-5,['..y....YYy.....y..','..Yyb.yYHYy..byY..','...bybYHRHYbbyb...','....byYHHHYyyb....','.......byb........'])
  }

  // 선녀 · 머리 위 연꽃과 바람에 나부끼는 비단 띠.
  function seonnyeo({s,x,y,hit,walk,up}){
    s(x-1,y-6,[
      '.....xmmmx.......','....xmMMmmx......','....xMMmmmx......','.....xmmxx.......',
      '.....yyYyy.......','...nmmMMmmnnn....','..nmmMMmmmmmmnn..','.nmmMmmnnmnnmmmn.',
      'nmmMmnmnnnnnnnmmn','nmmmnmmn.....nnmn','mmmnmmn........nm','mmnmmn..........n',
      'mnnmn...........n','mnmn.............','nmn..............','mmn..............',
      'mmn..............','mn...............'
    ],up?{M:'X',m:'l',n:'v',x:'n'}:{})
    s(x-2,y-4,[
      '...h..........h...','...Fh..h.....hF...','j.hFh.jFj...hFhj..',
      'hjFjFhFhFh.hFjFjh.','.FFYFFhFhFFhjYFh..','..fFf.byyYybbbFf..',
      '...y.....b....y...'
    ],up?{h:'Y',F:'y',f:'b',j:'H'}:{})
    s(x-1,y+3,['..yy.','..b..','..H..','.yy..','.iI..','IiI..','.ii..'])
    s(x-1,21,[
      '..WW3WWWW4WWWW33..','..wW33WW4WW3WW32..','.WW4W33WWW3WWW232.',
      '.W43W66W66WW43332.','..3W3Tg55tTgWW3...','.W343W555W343WW2..',
      '.W434WiJiW434WW32.','WW434WiJiW3444WW3.','4WW4WWiJiWW44W4WW3','3344WWiJiWWW444332'
    ])
    const silk=up?{J:'h',T:'F',t:'f',g:'u'}:{}
    s(1,walk?15:17,['.JJ........','.TJJ.......','..TJ......J','..TJ.....TJ',
      '..TJ.....TJ','..TJ...JTJ.','.JTJ..JTJ..','.TJJ.JTJ...','.TJ.JtJ....',
      'TJ.JtJ.....','TJJtJ......','TtJJ.......','tJJ........','gJ.........'],silk)
    s(hit?19:18,walk?18:19,['...J........','...J.....J..','...TJ...TJ..','...TJ..TJ...',
      '...TJ..TJ...','...TJ..TJ...','....TJJTJ...','.....TJJTJ..','......TJJTJ.','.......TJTTJ','.........Ttt'],silk)
    s(hit?24:22,hit?9:14,['...y...','...H...','..YHY..','yYHIHYy','..YHY..','...H...','...y...'],up?{y:'L',Y:'i',H:'I'}:{})
  }

  // 소품과 머리카락 중 몸 뒤로 넘어가는 층.
  function back({s,id,x,y,up}){
    if(id==='blade')s(Math.max(1,x-5),y+2,['w.........','WW..wWWWW.','.WWWWwwwww','..wwwwwwWW','....wWWWww','..wWWww...','.Www......','w.........'],up?{W:'H',w:'y'}:{})
    if(id==='seonnyeo'||id==='biseong'||id==='sunbow')s(x-4,y+4,[
      '.....1222222222221.....','....122222222222221....','....122222222222221....',
      '...12212222222222211...','...12212222222222211...','...12112222222222221...',
      '..122112222222222221...','..1221122222222222211..','..1211122222222222221..',
      '..1211122222222222221..','.122111222222222222221.','.121112222222222222221.',
      '.122112222222222222221.','12111222222222222222221','12111222222222222222221',
      '11111222222222222211111','111122111111111111..11.','1.1111................1'
    ],id==='biseong'?{1:up?'v':'M',2:up?'X':'i'}:id==='sunbow'?{1:up?'b':'#',2:up?'y':'x'}:{1:up?'v':'n',2:up?'l':'m'})
  }

  const painters={blade,guard,scout,crossbow,talisman,medic,biseong,haetae,goblin,sunbow,dragon,seonnyeo}
  return (id,stamp,frame,up=false)=>{
    if(!Object.prototype.hasOwnProperty.call(painters,id))return
    const walk=frame==='walk',hit=frame==='attack',hurt=frame==='hurt'
    const x=6+(hit?1:hurt?-1:0),y=7+(walk?-1:hurt?1:0)
    const colors=clothing(id,up)
    // 장신구가 긴 직업도 외곽선용 한 칸은 남겨 둔다.
    const s=(x,y,rows,extra)=>stamp(x,Math.max(1,y),rows,extra?{...colors,...extra}:colors)
    const pose={id,x,y,walk,hit,hurt,up,s}
    back(pose)
    if(id!=='haetae'&&id!=='dragon')human(pose)
    painters[id](pose)
  }
})()
