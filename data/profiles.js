// 동료 카드의 소개글과 초상화 배경. 전투 수치와 기술 설명은 data/game.js를 쓴다.
window.HeroProfiles={
  hwarang:{
    role:'검객',trait:'광역 베기',icon:'fight',scene:1,
    story:'매화가 지기 전에 검을 거두겠다고 스승과 약속한 소년이에요.'
  },
  dosa:{
    role:'술사',trait:'연쇄 번개',icon:'scroll',scene:4,
    story:'천둥을 종이에 접어 두는 재주가 있어요. 재채기를 하면 가끔 비가 와요.'
  },
  mudang:{
    role:'치유사',trait:'전체 회복',icon:'flower',scene:8,
    story:'마른 연못에 꽃을 피운 무녀예요. 아픈 이의 이름을 노래에 담아요.'
  },
  monk:{
    role:'수호자',trait:'전체 보호막',icon:'jade',scene:6,
    story:'산사의 종소리가 닿지 않는 고개까지 동료들을 지키러 내려왔어요.'
  },
  tiger:{
    role:'추격자',trait:'약한 적 추격',icon:'bell',scene:2,
    story:'산신의 심부름을 나왔다가 곶감 냄새를 따라 원정대에 합류했어요.'
  },
  archer:{
    role:'사수',trait:'연속 사격',icon:'fan',scene:7,
    story:'날아가는 단풍잎에 화살 세 발을 꿰었다는 산골 마을의 명궁이에요.'
  },
  spear:{
    role:'창술가',trait:'돌진 차단',icon:'fight',scene:5,
    story:'흙길을 울리는 발굽 소리만 듣고도 어디에 창을 세울지 알아요.'
  },
  shield:{
    role:'호위병',trait:'뒤 동료 호위',icon:'jade',scene:3,
    story:'등에 멘 방패로 개울에 다리를 놓아 아기 토끼들을 건네주곤 해요.'
  },
  gunner:{
    role:'포수',trait:'관통 사격',icon:'drum',scene:6,
    story:'산 너머 어머니께 들리도록 명절마다 축포를 한 발씩 쏘아 올려요.'
  },
  herbalist:{
    role:'의원',trait:'응급 해독',icon:'leaf',scene:2,
    story:'다친 까치를 고쳐 줬더니 해마다 꼭꼭 숨은 산삼밭을 알려 준대요.'
  },
  fox:{
    role:'요술사',trait:'홀리기',icon:'bead',scene:7,
    story:'구슬에 달빛을 모아요. 가끔 달이 두 개 뜨는 건 이 여우의 장난이에요.'
  },
  reaper:{
    role:'차사',trait:'주문 차단',icon:'scroll',scene:9,
    story:'길 잃은 혼을 집까지 바래다주느라 늘 저승 문이 닫힐 때쯤 돌아가요.'
  }
}

Object.assign(HeroProfiles,{
  blade:{role:'검사',trait:'두 번 베기',icon:'fight',scene:1,story:'우물에 비친 달을 베었더니 반달 두 개가 떠올랐대요.'},
  biseong:{role:'귀신 장수',trait:'저항 관통',icon:'fight',scene:7,story:'하룻밤에 귀신을 부려 다리를 놓았어요. 지금도 밤마다 돌을 하나씩 옮겨요.'},
  guard:{role:'방패병',trait:'앞줄 호위',icon:'scroll',scene:3,story:'둥근 팽배를 들고 빗속을 달려요. 뒤따르는 강아지는 비 한 방울 맞지 않지요.'},
  haetae:{role:'수호신',trait:'정화와 보호',icon:'bead',scene:5,story:'나쁜 기운을 한입에 삼켜요. 가끔 딸꾹질과 함께 푸른 불꽃이 새어 나와요.'},
  scout:{role:'사냥꾼',trait:'약한 적 추격',icon:'leaf',scene:2,story:'숲에서 자란 사냥꾼이에요. 발소리만 듣고도 다친 짐승을 알아본대요.'},
  goblin:{role:'탈꾼',trait:'보호막 훔치기',icon:'bead',scene:6,story:'탈을 쓰고 덩실덩실 한 바퀴 돌면 남의 갑옷이 제 몸에 딱 맞아요.'},
  crossbow:{role:'쇠뇌병',trait:'방어 관통',icon:'fight',scene:3,story:'대장간 심부름을 하다 남은 쇳조각으로 연달아 두 발 쏘는 쇠뇌를 만들었어요.'},
  sunbow:{role:'신궁',trait:'필중 사격',icon:'flower',scene:1,story:'새벽마다 해를 향해 활시위를 당겨요. 화살이 떨어지는 곳에서 아침이 시작된대요.'},
  talisman:{role:'부적술사',trait:'기술 지연',icon:'scroll',scene:9,story:'느릿느릿 글을 쓰는 선비예요. 부적에 붙잡힌 적도 덩달아 굼떠져요.'},
  dragon:{role:'물의 정령',trait:'전체 물결',icon:'bead',scene:4,story:'용이 될 날을 기다리며 매일 연못에서 파도 만드는 연습을 해요.'},
  medic:{role:'침술사',trait:'두 명 치료',icon:'leaf',scene:2,story:'장터에서 작은 침통을 든 의원을 찾아보세요. 앓던 이도 방긋 웃게 된대요.'},
  seonnyeo:{role:'하늘의 의원',trait:'치료와 보호',icon:'flower',scene:8,story:'구름을 한 올씩 풀어 비단을 짜요. 가장 아픈 이에게 첫 자락을 덮어 줘요.'}
})
