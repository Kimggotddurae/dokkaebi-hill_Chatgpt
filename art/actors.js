/* 캐릭터 도트 원본 · 32×32
   stamp(x, y, 행 배열, 선택 색 교체표)로 그림을 층층이 쌓는다.
   문자열 한 줄은 가로 한 행, 한 글자는 한 픽셀이다. 마침표는 아래층을 그대로 둔다.
   예를 들어 {R:'L'}은 해당 층의 붉은색 R을 밝은 파랑 L로 교체한다.
   몸, 얼굴, 머리 장식, 소품을 고치고 새로 고침하면 원본에서 모든 포즈가 재생성된다.
   frame = idle · walk · attack · hurt, evolved = 전직 여부. */
(() => {
  const ink = '#241b2e';
  const palette = {
    // 테두리, 머리카락 및 그림자
    '#':ink, x:'#392b48', k:'#504059', K:'#796078', z:'#82606b',
    // 피부, 볼, 흰색
    s:'#bd5e48', p:'#ea8a5b', P:'#ffbc78', S:'#ffe0a0', q:'#ff866c', W:'#fffef1', w:'#ffe4be',
    // 금색, 적색, 분홍
    a:'#924526', b:'#d17b22', y:'#ffbc29', Y:'#ffe766', H:'#fff5aa',
    d:'#8e2541', r:'#cd263f', R:'#f6483b', V:'#ff8c50',
    u:'#96365b', f:'#d9407c', F:'#fa6790', h:'#ffafbd', j:'#ffdae1',
    // 파랑, 보라, 청록
    n:'#252851', m:'#384172', M:'#626690', N:'#929ab1',
    B:'#2658b6', D:'#2485d9', L:'#46cafa', i:'#a4f4ff', I:'#edffff',
    v:'#653e92', l:'#9862cd', X:'#e9acff',
    g:'#17555d', t:'#20867c', T:'#2ed0b2', J:'#87f4bf',
    // 풀색, 갈색
    G:'#34703d', c:'#5aaa35', C:'#93df43', A:'#d3fc76',
    e:'#65304a', E:'#9c4752', o:'#bd5d38', O:'#eb8626', U:'#ffad37'
  };
  const celCache = new Map();
  function makePose(id, frame, evolved) {
    const rows = Array.from({length:32}, () => []);
    const walk = frame==='walk', recoil = frame==='hurt', strike = frame==='attack';
    const rise = walk ? -1 : (recoil ? 1 : 0);
    const lean = strike ? 2 : recoil ? -1 : 0;
    function stamp(x, y, lines, colors={}) {
      lines.forEach((line, j) => {
        if(y+j<0 || y+j>31) return;
        for(let i=0; i<line.length; i++) {
          const symbol = line[i];
          if(symbol!=='.' && x+i>=0 && x+i<32) {
            rows[y+j][x+i] = palette[colors[symbol] || symbol];
          }
        }
      });
    }
    // 직업별 도트는 같은 팔레트와 캐시, 외곽선 처리를 사용한다.
    window.ClassArt(id,stamp,frame,evolved);
    window.NewHeroArt(id,stamp,frame,evolved);
    const hero = id==='hwarang';
    const shaman = id==='mudang';
    const sage = id==='dosa';
    const monk = id==='monk';
    const archer = id==='archer';

    // 화랑의 머리띠
    if(hero){
      stamp(1,10+rise, walk || strike ? [
        'V..........', 'RRV..VRV...', 'rRRRRRRRr..', '.drrd###rR.',
        '..#..Rd..#r','.RrRRr.....','Vrdd.......','d..........'
      ] : [
        '.........RRr','V......VRRr','RRRV.VRRrd.', '.dRRRRrd#..',
        '..ddrd#d...','.....rRr...','...VRRr....','..Rrd......','..r........'
      ]);
    }
    if(hero||sage||shaman||monk||archer) {
      const x = archer ? 5+(recoil?-1:0) : 6 + lean, y = 5 + rise;
      const clothes = hero ? {} :
        sage ? {d:'n',r:'B',R:'D',V:'L',y:'T',Y:'J'} :
        shaman ? {d:'u',r:'f',R:'F',V:'h'} :
        archer ? {d:'g',r:'t',R:'T',V:'J'} :
        {d:'a',r:'b',R:'y',V:'Y',y:'R',Y:'V'};
      // 신발과 걸음
      stamp(walk ? 8 : 10,27,walk ? [
        'xxkxx........', '##xx#...#kx..', '.###...#xmM#.', '........####.'
      ] : [
        '.xxkx..#kkx.', '.###x..###x.', 'xmmk#.#mMmmx','#####.######'
      ]);
      // 등 뒤의 머리카락
      if(shaman || sage) stamp(x-1,y+7, [
        '.###xxxx#####....', '.xkxxxx########..', 'xkkxxxx#####x##..',
        'xMxx###xx#####x..', 'xkx###xxx#####x..', 'xmx###x#########.',
        '.x##xxk###xx###x.', '.###xx##..#xxx#..', '..####.....#x##..'
      ], sage?{x:'M',k:'N',M:'W'}:{});
      // 궁수의 화살통과 흰 깃
      if(archer)stamp(1,11+rise,[
        '...Ww..','Ww.WwW.','Ww.wNWw','.wNWbWw','.b..bb.',
        '.byyyyb','.ybrrbb','.axxxxa','.axMMxa','.axMMxa',
        '.axmmxa','..byyyb','..aybba','...axx#','...#bba'
      ],evolved?{r:'T',M:'g',m:'t',W:'H',w:'Y',N:'y'}:{});
      // 옷과 허리띠
      stamp(x,19, [
        '.....#######......','...drRR#w#wRR##..','..dRRRrRwWRVVRr..',
        '..dRRrRR#WWRRRr..','.drRrdRRR#WRRrd..','.ddrd#xxxbbxx##..',
        '..#d#r#yyHYyb#...', '..dRrRdRRbRRrr#..','.drRrRdRVybRVRr#.',
        '.rdRRrdRVRbRRVr#.', '..#dbbbyyyyyyyb#.'
      ],clothes);
      if(shaman) {
        stamp(x-1,25, [
          '....#uyyyYyyYu#....','...#fFFRrFhFFhu#...', '..#fFFfRFhFfFFhu#..',
          '.#fFFfRFhFFFfFFhu#.','#fFFffFFhFFFfFFhhu#','.uFffFFhFFFfhFFhFu.',
        ]);
        stamp(x+10,21,['TtT','tYTT','Tt.','Jt.','T..']);
      }
      if(hero) {
        stamp(x+6,21,['rRwy#Wy##','rr#wy#yb#','xx##wy#xb','xby#byby#','##g#yy###','#yTg#..']);
        stamp(x+7,26,['xMxMxMxMx','bybybybyb','rxMxMxMxr']);
      }
      if(archer){
        stamp(x+6,20,[
          'Ww..wW#TT','TWwwW#JTT','tTW#aaygT','gt#bya#tt',
          '#aayb####','byyYRyybb','TTtyy#Ttg','JTT#r#Ttg','yybyryybb'
        ],evolved?{W:'H',w:'y',a:'b',T:'t',R:'J',r:'T'}:{});
      }
      if(monk) stamp(x+5,21, ['#d#....#r','#R#....#d','.#r#..#V#','..#V#R##.','...#rd#..']);
      if(evolved) {
        stamp(x,22, ['..bYYY#.','..yHHyb.','..dbyd#.']);
        if(shaman)stamp(x,28, ['.byb...bbb...byb.', '..YyyyyyyyyyyyY..']);
        if(sage)stamp(x+2,27, ['.LLW..byb..WL.', 'ybyW..bYb..Wby']);
        if(monk)stamp(x,26, ['..rRrRRRyyRRRr...', '..dRrRyRYYRyRr...', '..dRrRRRyyRRRr...']);
      }
      // 손
      if(!archer||!strike)stamp(x+1,22, [
        '..#rr#.', '.#RVVR#', '#RRVRr#', 'drRRrW#', '.drrWPp', '..##pS#', '....##.'
      ],clothes);
      if(!archer)stamp(x+14,22,strike?[
        '##rr##...', 'VRVVW#Pp.', 'RRRrW#SSp', 'rrrdr#Pp.', '#####....'
      ]:['#r#...', 'VRr#..', 'Rrr#..','rrW#p.', '#WPSp.', '.#pp..'],clothes);

      // 공통 얼굴
      stamp(x,y,[
        '......ppppp.....', '....pPSSSSSPp...', '...pPSSSSSSSPp..', '..pPSSSSSSSSSPp.',
        '.pPSSSSSSSSSSSPp', '.pSSSSSSSSSSSSSP', 'pPSSSSSSSSSSSSSPp','pPSSSSSSSSSSSSSSP',
        'pPSSSSSSSSSSSSSSP','sPppSSSSSSSSSSSSP','sPpPSSSSSSSSSSSSP','.spPSSSSSSSSSSSSP',
        '...pPSSSSSSSSSSPp','....pPPSSSSSSSPp.', '......spPPPPpp...'
      ]);
      if(archer){
        // 활을 맨 무사의 붉은 머리띠, 뒤묶음과 잔머리
        stamp(x-2,y-2,[
          '......xxxxx#.......','....xkKKkxxxx#.....',
          '..xxkKkxxxkkxxx#...','.xkKKkkxxxxxxxkx#..',
          '.xkkxxxkxx#xxxxxkx.','xkk#xxx#xxx##x#xxx#',
          'xkxx##xx#xxx#x#xxx#','xdrrRRRRVVVRRRRrrd.',
          'xrRRRVVVRRRRRyyyrr.','xk#ddrrrrddrbyHyb#.',
          'xk#xx##.....#byb.#.','.x##x##............',
          '..#px#.............','...#p#.............'
        ],evolved?{R:'y',r:'b',V:'Y',d:'a',y:'T',H:'I',b:'g'}:{});
        stamp(x-4,y-1,[
          '...#xx#..','..xKkxx#.','.xkkxxxx.','.xxx##x#.',
          'xkxxx##x.','xkxx##rd.','.x#rdRVr.','.#xrrdrd.',
          '...rVrd..','..rrr#...'
        ],evolved?{R:'y',r:'b',V:'H',d:'a'}:{});
        stamp(1,11+rise,[
           '..Ww.','WwWwW','WwwNN','wNbb.','.bb..'
        ],evolved?{W:'I',w:'i',N:'L'}:{});
        if(evolved)stamp(x-3,y-4,[
          'W......','WI..W..','IiI.WI.','.iLIIi.',
          '.iTLiL.','..TiLT.','..gTTg.','...byy.','...yHY.','....yb.'
        ]);
      }
      if (hero) {
        // 상투, 금장, 머리띠, 앞머리
        stamp(x-2,y-4,[
          '.......#xxx##......','......#kKxxkx#.....','......xKk#x#x#.....',
          '.......#yyyy#......','.....x###bb##xx....','...xxkkxxxxx##xx...',
          '..xkKKkkxxkx####x..','.xkKkx#xxx#xkx###x.', '.xkxx#xk#xx#xxx###x',
          '.xxx#xx#xx#x#xxx##x', '.drRRVVVVRRRRRRRrd.', '.rrddrrRRRRVVRRRRR.',
          '.x###xxx#ddrryyyrd.', '.xx#x#xx#....bHb...', '..x#x.#x......b....',
          '..##..#............'
        ],evolved?{V:'H',R:'y',r:'b',d:'a',y:'T',H:'I'}:{});
        stamp(x-1,y+9,['.p#x#...', '.ps##...','.s.#....']);
        if(evolved) stamp(x-3,y+1,['.Y...','HY.y.','.YYy.','..byH','...bb']);
      }
      if(sage) {
        stamp(x,y+5,[
          '.NNNWwWNNNNwWNNw.', 'NWWwwN....NN.N..N', 'NWwNN...........N',
          'NWwN.............','NWNN.............','NNN..............',
          '.NWN.............', '.NWwWN...NNNN...N','.NNwWWNNWwwwwWNNW',
          '..NNwWWNNN..NNWWN','...NNwWWWwwwWWWN.', '.....NNwWWWWwN...',
          '.......NNwWN.....','.........NN......'
        ]);
        // 갓
        if(evolved)stamp(x+13,y-4,['....Y.','...YH.','..Yy..','.Yb...','yT....']);
        stamp(x-6,y-4,[
          '...........######............','..........#mMMmxx#...........',
          '..........#mmxxxx#...........','.........#mMxxxxxx#..........',
          '.........#mmxxxxxx#..........','........#mmxxxxxx###.........',
          '........#BDDLLDDDB#..........','.....###nnBByHYBBnn###.......',
          '..##mMmmnnnnbYbnnnmmmmx##....','xmmmmmmmmmmmmmmmmmmmmmmmx#...',
          'nxxxxxxxnnnnnnnnnnnnxxxxnn#..','..######xxxxxxxxxxxx####.....'
        ],evolved?{B:'b',D:'y',L:'H',m:'n',M:'L'}:{});
        stamp(x+2,y+8,['#T','.#','y.','#.','T.','#.','y.']);
      }
      if(shaman) {
        stamp(x-2,y-1,[
          '..........#r#.....', '.......xxxRVRxxx..','.....xxkkxxxxxxx#.',
          '...xxkKkkxxxxxkxx#','..xkKkkx##xxxkx#xx#','..xkkxx##xx###xx#xx',
          '.xkxxx#xxx#x###xxx#', '.xxx##xx###x###xx##', '.xxxx##x##..#...##.',
          '..x##xx##....#...#.','...x###............','....##.............'
        ]);
        stamp(x-3,y+1,[
          '...#xxx#.', '..xkKKkx#', '.xKkkxx##','.#kx###x.', '..xx##.##',
          '..#f##f#.','.fFhffhf.','#fFHYhf#.','.fFffFhF.', '..#d#u#..',
          '...y..F..', '...t..y..','...T.....','...Y.....'
        ],evolved?{F:'y',f:'b',h:'Y',y:'T'}:{});
        stamp(x+16,y+3,['.y.', 'fFf','FhH','fFf']);
        if(evolved) stamp(x+4,y-4,['Y.....Y.....Y','bY...YHY...Yb','.bYyYHfHYyYb.','..ybYhHhYby..','...byyYyyb...']);
      }
      if(monk){
        stamp(x+4,y+2,['.ww.', 'wWWw','ww..']);
        stamp(x+10,y+6,['.r.','rVr','.r.']);
        stamp(x+1,y+10,['Yw','bY']);
        if(evolved)stamp(x+3,y+3, ['Y..........Y','bY...rRr..Yb','byYYrYYYrYyb','..bbyYYYybb.','.....byb....']);
      }
      // 소품 · 깃발, 부채, 방울, 염주
      if(!strike){
        if(hero) {
          stamp(24,10+rise, [
            '..Y....', '.yHy...', '..y....', '..yyYYy','..yrRRR','..bRVrR',
            '..bRyYR', '..bRRyR', '..brrRr', '..bdrrd', '..b..dr', '..b...r',
            '..b....', '..a....', '..b....', '..p....', '..b....', '..a....'
          ],evolved?{R:'T',r:'t',V:'J',d:'g'}:{});
          stamp(24,24,['.Pb.', '.SSp','.pp.']);
        }
        if(sage) {
          stamp(21,18+rise,[
            '...#yyyb.', '.#yyWWIyL', 'byWwIWIiL', 'yWwWIiILb', 'byWwiiLb.',
            '.byNNNb..', '..#Yb....', '..b......', '.b.......'
          ],evolved?{L:'T',i:'J',I:'H',W:'Y'}:{});
        }
        if(shaman){
          stamp(22,18+rise,[
            '...RRR.t.', '..Y.rdJT.', '.yHY#Tg..', '.bYbyYY..','..byYHHy.', '..#bbYyb.',
            '.#y..bb..', '.b.......'
          ]);
        }
        if(monk)stamp(23,22+rise,['#r.r#.', '.r..r.', '....d.', '...#V.', '..r#..', '.rd...', '.V....']);
      } else {
        if(hero) stamp(27,21,['..Yy', '.Ryy','.yRb']);
        if(sage) stamp(27,21,['..Ii', '.iLL','.LDD']);
        if(shaman) stamp(27,21,['..Wj', '.jhh','.hFF']);
      }
      if(archer){
        const wood=evolved?{a:'g',o:'t',b:'y',y:'Y',Y:'H',V:'J',r:'T',d:'g',w:'I'}:{};
        // 각궁의 위아래 고자와 활시위. 공격할 때에는 시위를 뒤로 당긴다.
        if(!strike){
          stamp(recoil?21:22,11+rise,[
            '..YYb....','..wbyy...','..w..by..','..w..aoy.',
            '..w...ao.','..w...ao.','..w..aoy.','..w..by..',
            '..w.ayb..','..w.ard..','..w.aVr..','..w.ard..',
            '..w.ayb..','..w..by..','..w..aoy.','..w...ao.',
            '..w..aoy.','..w..by..','..wbyy...','..YYb....'
          ],wood);
          stamp(recoil?19:20,21+rise,[
            '#TTtg#..','tJJTtWy.','TTTtWPSP','gttgWpPp','.gg##p#.'
          ]);
        } else {
          stamp(15,9,[
            '........YYyb....','........wbbyb...','.......w....oy..',
            '......w.....aoy.','.....w.......ao.','....w........ao.',
            '...w........aoy.','..w.........by..','.w.........byb..',
            'w..........ard..','w..........aVr..','w..........ard..',
            '.w.........byb..','..w.........by..','...w........aoy.',
            '....w........ao.','.....w.......ao.','......w.....aoy.',
            '.......w....oy..','........wbbyb...','........YYyb....'
          ],wood);
          stamp(7,20, [
            '....#TTg#.....#TtWSPp.','..#tJTTtWPSs..tTtWPp..',
            '.#TJTtTgWPp#..ggg##...','..#ttg##pp#...........',
            '...#gg##..............'
          ]);
          stamp(13,18,['WW.............ii.','.wwyyyyyyyyyyyyIWi','WW.............LL.']);
        }
      }
      // 눈과 표정
      stamp(x+6,y+8,recoil ? [
        '..........', '.#.......#','..#.....#.','.#.......#','q........q'
      ]: [
        '..........', '.##....##.','.W#....W#.','.##....##.', 'qq.....qq.'
      ]);
      if(!recoil && !shaman && !sage) stamp(x+6,y+7,['xx......x.','..x....x..']);
      if(shaman&&!recoil) stamp(x+6,y+9,['###....##.','....S.....']);
      if(strike) stamp(x+10,y+12,['#d#','sqs']);
      else if(shaman||monk||archer)stamp(x+10,y+12,['uu']);
    }
    const royal = id==='king';
    if (id==='imp' || royal) {
      const x = (strike ? 6 : 5), y = (royal ? 4 : 6)+rise;
      const hide = royal ? {V:'f',R:'r',r:'d',d:'u',x:'n',k:'v',K:'l',P:'V'} : {};
      // 도깨비 · 다리, 허리띠, 주먹
      stamp(10,27,walk?[
        '.drdr....dr...', 'rrrrr...rrR#..', '#####..rrRR#..', '.......####...'
      ]:[
        '..rdrrd.drdrr.', '.rRRr#..rRRrd.', 'rRRRR#..rRRRRd','##dd##..##dd##'
      ],hide);
      stamp(7,18,[
        '...xrdrrRRRRrd#....', '..rdrrrRRRRRRrd#...', '.rdrrrRRRRRVRRrr#..',
        '.drrRdrrrrRRRRdr#..', '.drRRddRRRVRRrdrd..', '..#r#rrrrRRrrrr##..',
        '...#xy#yy#yyy##y...', '...#yy#yb#yyy#yy...', '...#y##yyyy#yyy#...',
        '....####b#b##bb....'
      ],hide);
      stamp(x,22,[
        '..rRRr#', '.rRVRRr#','drRRRrd#','drRrrrd#','.drrdd#.'
      ],hide);
      stamp(21, strike?19:22,strike?[
        '....#rrr#.', '...#rRRVRr', '.rrrRVVRRr','rRRrRRRRrr','rrrdrrrdrd', '..##ddd##.'
      ]:[
        '#rRRr.', '#RRVRr','#rRRrr','#rrrrd','.#ddd.'
      ],hide);
      if(royal) {
        stamp(5,16,['..#D##n.....#', '.DBbbbyYyyyb#..','DByHYyb#y#y#...', 'nBbyyb##yby#...','nnBBB#.#yby#...']);
        stamp(22,17,['..#y#Yb.', '.#bYHHyb','.#bYYYb.','..#bbb#.']);
      }
      // 귀, 눈썹, 머리카락
      stamp(x-3,y+4,[
        'VrR.......................Vr','rRVRrr................rrRVRr',
        'rVrdrrr...............rrrdrr','.rrrdRr...............rRrrr.',
        '..drRr.................rrd..','...dd...................d...'
      ],hide);
      stamp(x+1,y,[
        '......#xxx#xx##.....', '...#xxkkXxxKkkxx##..', '..xKKxxxkkxkkxxKkx#.',
        '.xkxx##xx####xxkxkx#', 'xkx#KKx#x###xkxxx##x', 'xx#xkx##xrrrx#x#xx##',
        '.#x###rrrRVVRrrr#x#.', '.#x#drRRRRRRVRRrrr#.', '.#rdrrRRRRRRRRRRRRr.',
        '.drdrRRRRRRRRRRRRRR.', '.rdrRRRRRVRRVRRVVRR.', '.drRRRRRRRRRRRRRRRr.',
        '.drRRVPRRRRRRRRRVPr.', '..rrRRRRRRRRRRRRrr..', '...drRRRRRRRRRRrr...',
        '....ddrrRRRRRrrd....','......ddddrrdd......'
      ],hide);
      stamp(x+3,y-2,[
        'Y..............H', 'Hy............yY', 'HYy..........yYy', 'YYyb........byYb','yby#........#byb', '.bb..........bb.'
      ]);
      stamp(x+7,y+7,recoil?[
        '.............', '..##......##.', '...#......#..','..#........#.'
      ]:[
        '.##.........#', '..##......##.', 'Ww###....###w', '.W##w....w##W','.w##......##w'
      ]);
      stamp(x+10,y+12,strike?['#######','#W#r#W#','.#qVq#.','..ddd..']:['######','.W..W.']);
      if(royal){
        stamp(x+5,y+7,['Y..............Y.','.YY..........YY..','..HYy......yYH...']);
        stamp(x+6,y-3,[
          '....Y.........','Y..YHY..Y....','bYyyryyYb....','byyrHrYYb....','byyyryyYb....','bbbyyybbb....'
        ]);
        stamp(x+4,y+12,[
          '#xx#...........#x#','xxKk#.........#kx#', '.xkkx#.......#kx#.',
          '..#xxxk#xxxxkkx#..','....##xxkkxxx##...','.......#xx##......'
        ]);
      }
    }
    if(id==='ghost') {
      // 도깨비불
      const x=3+lean, y=2+rise;
      stamp(x,y,[
        '..........L...............', '.........LD...............','........DiD...............',
        '.......BLiD.....L.........', '......BDiiLD...DL.........','......BLiiLD...DL.........',
        '....L.BLiiiLDBDD..D.......', '...DB.BLiiiLLDiLD.BL......','..BL.BDLLiiiiiLLLDLD......',
        '..BDDLLiiiiiiiLLLLLDB.....','..BLiLiiiiiiiiiiiLLDD.....','..BLiiiiiiiiiIiiiiLLDB....',
        '.BLiiiIIIiiiIIIIiiiLLD....','.BLiiiIIIIIIIIIIIIIiLD....','BLiiiIIIIIIIIIIIIIIiiLB...',
        'BLiiiIIIIIIIIIIIIIIIiiD...','BLiIIIIIIIIIIIIIIIIIiiD...','.BLiIIIIIIIIIIIIIIIIiiB...',
        '.BLiIIIIIIIIIIIIIIIIiLD...','.BDLiIIIIIIIIIIIIIIiiLB...','..BDLiiIIIIIIIIIIIIiLD....',
        '...BDLLiiIIIIIiiiiLLDB....','....BDDiiiiiiiLLLLDDB.....','......BLiLLDLLDBiDB.......',
        '.......BLDDBDBBDDB........','......DDDB.........D......','.....BB...................',
        '...DD.....................'
      ]);
      stamp(x+9,y+14,recoil?['.n.....n.', '..n...n..', '.n.....n.']:['nn.....nn', 'nm.....nm', 'nn.....nn']);
      stamp(x+7,y+17,['hFh.......hFh']);
      stamp(x+12,y+17,strike?['nnn','nfN','nfn']:['.n.','l.l']);
      if(walk)stamp(x+3,y+1,['..L','..D','..B']);
      if(strike)stamp(x+21,y+14,['...L..','..DLi.','.DLiiL','DLiiLD','.BLDDB']);
    }
    if(id==='slime') {
      const x=3+lean, y=(strike ? 5 : 7)+rise;
      // 새싹과 떡
      stamp(x+5,y,[
        '..cCCc....gCCA...', '.cACCCc..gCAAAc..', '.GCcCCCgcCCAAcc..',
        '..GcgcCgCCcGcg...', '...GGcgGcGGG.....','.....GccG........','......Gc.........'
      ]);
      stamp(x,y+6,[
        '.........cgggc..........', '.......cCCCCCCcg........','......cCAAAAAACCc.......',
        '....gcCAAACCCCCCCC......','...gCAAWWACCCCCCCCc.....','...cCAWWHACCCCCCCCCc....',
        '..gCAAWWCCCCAAAACCCcc...','..cCAAACCAAAAAAAACCCcg..', '.gcCCCCCAAAAAAAAAACCCc..',
        '.cCCCCCAAAAAAAAAAAACCc..','.cCCCCCAAAAAAAAAAAACCcg.', 'gcCCCCCAAAAAAAAAAAACCcg.',
        'gcCCCccCAAAAAAAAAACcccg.', 'gcCcccCcAAAAAAAAAACcccg.', '.ggcccCCCCCCCCCCCCccgg..',
        '...gggccccccccccccgg.....','......gggggggggggg.......'
      ]);
      stamp(x+9,y+13,recoil?['g.......g','.g.....g.', 'g.......g']:['##.....##','W#.....W#','##.....##']);
      stamp(x+7,y+16,['qqq.......qqq']);
      stamp(x+12,y+16,strike?['###','rfr','###']:['#.#','.#.']);
      if(strike)stamp(x+4,y+22,['..ggccccgggccgg.','....gggggg.gg...']);
    }
    if (id==='tiger' || id==='boar'){
      const pig = id==='boar';
      const x = (strike ? 10 : 8)+ (recoil ? -1 : 0), y = (strike?8:6)+rise;
      const stripes = pig ? {O:'k',U:'K',b:'x',Y:'N',a:'#',P:'z',w:'k',W:'K'} :
                      evolved ? {O:'N',U:'W',Y:'I',a:'m',b:'M',P:'i',w:'i',W:'I',x:'B'} : {};
      // 꼬리
      stamp(1,walk?13:15,pig?[
        '..KKk..', '.K..Kk.', '.k.kKk.', '..kKkk.', '...xxk.',
        '....xkx', '....xxk'
      ]:[
        '.xxx...','x##x...','x###...', 'Oxxb...', 'UOOb...', 'UOOb...',
        'x##x...', '.x#x...','.OUOb..','..Ox##.','...OOOb'
      ],stripes);
      stamp(6,15,[
        '......xOOUxxOOOb....', '....UxxOOUxxUOOOxx..','...OUxxUUOxxOUOOxOb.',
        '..OUOxxOOOxxUUOOxOb.','.OUUOxxOOOxOOOUOxxOb', '.UUUUOxOOOOOOOUUUUOb',
        'bbbOOOOUOOOOOOUUUUOb', 'bOOOOUUUOOObbOOwwwwb', 'bOOOOUUOOObOOUwwwwwb',
        'b#xOOOOOObOOOUwwwwwb','bOObOOOOObOOOwwwwwbb','aOObbbbbbaOOOOwwwbb.',
        '.bbbaaaaabOOOOObbb..'
      ],stripes);
      // 발과 걸음
      stamp(walk?16:14,26, ['bbbba','bbbba','wwwwa','wwwwa'],pig?{b:'x',a:'#',w:'k'}:stripes);
      for (const [dx,dy] of [[walk?-2:0,0],[walk?17:15,walk?-1:0]]) {
        stamp(5+dx,27+dy,['#bOOOb','#bUUUb','#wWWWw','#WWwWw'],pig ? {b:'x',U:'k',O:'k',W:'#',w:'x'} : stripes);
      }

      if(pig) {
        stamp(x-3,y-2,[
          '.....x........xx.......', '....xxkxxkxx..xKx......','..#xkKkKxkkxxKkkx.......',
          '.#xxkkKkxkxxkxKxx.......','xxkkxxkkxxkxxxxxx.......', 'xxkxxxkkxxxxxxkxxx......',
          '.xxxxxxxxxxx##xxxx......', '...xxxxxx######.........'
        ]);
      }
      stamp(x,y,[
        '.xxx..........xxx...', 'xOOOx........xOOOx..','xUwwOxxxxxxxxOUwwx..',
        'xUUxxUUUxUUUUxxUUx..', 'xOxxUUUxxUUUUUxxOx..', '.xOOOOOxxxOOOOOOx...',
        '.OUUUUUUxUUUUUUUUO..', 'bOUUOxxx#xxxOOOOOOb.', 'bOUOOOOOxOOOOOOOOOb.',
        'bxxOOOOUUUUUUOOOOOb.', 'bOOxxOUUUUUUUUUxxOb.', 'bOOOOUUUUUUUUUUUUOb.',
        'bxOOOOUwwwUwwwUOOxb.', 'bOOOwwWWWWWWWWWwwOb.', '.bowWWWWWWWWWWWWWb..',
        '.bwwWWWWWWWWWWWWwb..','..bwWWWWWWWWWWWwb...', '...bbwWWWWWWWwbb....',
        '.....abbbbbbbb......'
      ],stripes);
      if(pig) {
        stamp(x-1,y,[
          'KK..............NKk..','kKKK...........Kkkx..', 'kzuuKK........Kuzux..',
          'xzuuuk.......Kzuux...','.xkzxkxx.....xkkx....', '..xxxxx.......xx.....'
        ]);
        stamp(x+1,y+5,[
          '.KKkKkkKkKkkKkkKKk..', 'KkkKkKKKKzKKKKKkKk..', 'kkkKKkkKKKKKKkkkkk..',
          'kkkxKKKKkkkKKKKkxk..','kkxxKKkkkkkkkkKxxk..', 'kKKKkkkkkkkkkkkkkk..',
          'kkkkkkkKKKkkkkkkk...'
        ]);
        stamp(x+2,y+10,[
          'W...............W.', 'W...............W.', 'wW.....uuuuu...Ww.',
          'wW....uhhhhhhuwWw.', '.wWW.uhFFPFPPFUw..', '..wWWuF#fFF#fFU...',
          '...wWuF#uFF#uFU...', '.....ufFFFFFfu....','......uuuuuuu.....'
        ]);
      } else {
        stamp(x+8,y+12,['..udu..','..#u#..','...#...','.##.##.']);
        if (evolved) stamp(x+1,y+18,['byYbbbyyyyYybyby','......yHYHy.....','......bHYHb.....','.......byb......']);
      }
      if (!recoil && pig) stamp(x+4,y+7, ['x...........x.', '.##.......##..']);
      stamp(x+5,y+9,recoil?['#.......#', '##.....##','#.......#']:['##......##','W#......W#','##......##']);
      if (strike && !pig) stamp(x+8,y+15,['######','#WhWW#','.#ff#.']);
      if (!pig) stamp(x+3,y+12,['qV.........Vq']);
    }
    // 모든 포즈의 외곽선을 한 번만 계산하고 32×32 원본으로 보관한다.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const pen = sprite.getContext('2d');
    for (let y=0; y<32; y++) {
      for (let x=0; x<32; x++) {
        let color = rows[y][x];
        const border = rows[y][x-1] || rows[y][x+1] || rows[y-1]?.[x] || rows[y+1]?.[x];
        if (!color && border) color = ink;
        if (color) {
          pen.fillStyle = color;
          pen.fillRect(x, y, 1, 1);
        }
      }
    }
    return sprite;
  }

  // 먼저 원본 전체를 완성한 뒤 확대해 픽셀 경계에 틈이 생기지 않게 한다.
  window.drawActor = function drawActor(ctx,id,frame='idle',evolved=false) {
    const key = id+':'+frame+(evolved?'+':'');
    if (!celCache.has(key)) celCache.set(key,makePose(id,frame,evolved));
    const smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(celCache.get(key), 0, 0);
    ctx.imageSmoothingEnabled = smooth;
  };
})();
