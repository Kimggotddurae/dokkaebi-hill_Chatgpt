/*
 * 도깨비 고개 3.1 · 개인을 구분하지 않는 일별 통계
 *
 * 1. 비공개 통계 시트의 확장 프로그램 → Apps Script를 엽니다.
 *    이 파일 전체를 붙여넣고 저장합니다. setup을 한 번 실행하고 권한을 승인합니다.
 * 2. 배포 → 새 배포 → 웹 앱에서 실행 사용자는 '나', 액세스 권한은 '모든 사용자'로
 *    선택합니다. 공개되는 것은 수신 주소뿐입니다. 시트의 공유 설정은 바꾸지 마세요.
 * 3. 웹 앱의 /exec 주소로 접속해 ready가 true인지 확인합니다.
 *    게임의 전송 설정에는 /exec 주소만 씁니다. 시트 ID와 인증 정보를 넣지 않습니다.
 * 4. 중지는 stopCollection, 재개는 startCollection을 편집기에서 직접 실행합니다.
 *    setup을 다시 실행해도 기록과 하루 한도가 초기화되지 않습니다.
 *
 * 이 스크립트는 요청 본문, 브라우저·세션 ID, IP, 기기, 원시 시각을 저장하지 않습니다.
 * 1회용 전송 번호만 짧게 캐시합니다. 사용자와 연결되는 값을 보내지 마세요.
 * 공개 주소이므로 허위 통계를 완전히 막을 수 없습니다. 순위나 보상 판정에 사용하지 마세요.
 * 한국 시각 하루 1,000건까지만 검증된 요청을 처리합니다. 외부 요청 자체와 구글의
 * 플랫폼 사용량은 통제할 수 없습니다. 과도한 호출이 계속되면 웹 앱 배포를 보관처리하세요.
 * 5행은 헤더이고 6~3000행은 일별 집계입니다. 이전 기록을 자동 삭제하지 않습니다.
 * 쓸 공간이 부족하면 기록을 거절합니다. 원본 행은 정렬하거나 직접 수정하지 마세요.
 */
const VERSION_ = '3.1'
const DAILY_LIMIT_ = 1000
const LAST_ROW_ = 3000
const MODES_ = ['무한','도전']
const HEROES_ = ['화랑','도사','무녀','승려','아기 범','궁수']
const GRADES_ = ['X','SSR','SR','S','R','A','B','C','D','E','F']
const REASONS_ = ['없음','전투 속도','난이도','뽑기','윷점','성장','반복','기타']
const STAGE_ = [1,51]
const N_ = 10000, SEC_ = 86400, HP_ = 1e15, GOLD_ = 1e8

// 각 배열은 날짜 및 버전을 제외한 C열 이후의 값이다.
// keys는 집계 기준으로 쓸 분류나 정수 범위, limits는 보낼 수 있는 항목별 상한이다.
const SCHEMA_ = {
  Users: {keys:[], limits:[N_,SEC_,N_,N_,N_,N_,N_,N_]},
  Stages: {keys:[MODES_,STAGE_], limits:[N_,N_,N_,SEC_,N_,N_,N_,N_,N_,N_]},
  Yut: {keys:[MODES_,[0,32]], limits:[N_,N_,N_,N_,N_,N_,N_,N_,N_,N_,N_], maximum:9},
  Gacha: {keys:[MODES_,STAGE_,HEROES_,GRADES_], limits:[N_,N_,N_,N_,N_]},
  Economy: {keys:[MODES_,STAGE_], limits:[GOLD_,GOLD_,GOLD_,GOLD_,GOLD_,GOLD_,GOLD_,GOLD_,GOLD_,GOLD_,N_]},
  Heroes: {keys:[MODES_,STAGE_,HEROES_,GRADES_], limits:[N_,N_,N_,HP_,HP_,HP_,HP_,N_,SEC_,N_]},
  Feedback: {keys:[MODES_,STAGE_,[1,4],REASONS_], limits:[N_]}
}

function ensure_(valid) {
  if (!valid) throw new Error('통계 설정 또는 입력값을 확인하세요.')
}
