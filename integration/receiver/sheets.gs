// 날짜 셀은 표시 형식에 따라 시트 일련번호 또는 Date로 반환된다.
function sameDay_(value, day, zone) {
  if (value instanceof Date) {
    return Utilities.formatDate(value,zone,'yyyy-MM-dd') === day.iso
  }
  return value === day.serial
}
function prepare_(book, name, merged, day) {
  const {sheet,width} = checkedTab_(book,name)
  const last = sheet.getLastRow()
  ensure_(last >= 5 && last <= LAST_ROW_)
  const spec = SCHEMA_[name]
  let first = last + 1
  if (last > 5) {
    const dates = sheet.getRange(6,1,last-5,1).getValues()
    // 같은 날짜의 마지막 블록만 재작성한다. 다른 날짜가 섞였으면 덮어쓰지 않는다.
    const cache = new Map(), zone = book.getSpreadsheetTimeZone()
    for (let i=0;i<dates.length;i++) {
      const v = dates[i][0]
      const key = v instanceof Date ? v.getTime() : v
      if (!cache.has(key)) cache.set(key,sameDay_(v,day,zone))
      if (cache.get(key)) first = Math.min(first,6+i)
      else ensure_(first > last)
    }
  }
  const old = first<=last ? sheet.getRange(first,1,last-first+1,width).getValues() : []
  const seen = new Set(), next = []
  for (const raw of old) {
    ensure_(String(raw[1]) === VERSION_)
    const row = raw.slice(2)
    const key = validateRow_(name,row,true)
    ensure_(!seen.has(key))
    seen.add(key)
    if (merged.has(key)) addRow_(spec,row,merged.get(key))
    next.push([day.serial,VERSION_,...row])
  }
  for (const [key,row] of merged) {
    if (!seen.has(key)) next.push([day.serial,VERSION_,...row])
  }
  ensure_(first+next.length-1 <= Math.min(LAST_ROW_,sheet.getMaxRows()))
  const range = sheet.getRange(first,1,next.length,width)
  ensure_(!range.getFormulas().some(row=>row.some(Boolean)))
  while (old.length<next.length) old.push(Array(width).fill(''))
  return {range,old,next}
}

function receive_(data) {
  const props = properties_(), p = props.getProperties()
  ensure_(p.HILL_DEST && p.HILL_ENABLED === 'yes')
  const cache = CacheService.getScriptCache()
  if (cache.get(data.tag)) return {ok:true}
  const serial = Math.floor((Date.now()+9*3600000)/86400000)+25569
  const iso = new Date((serial-25569)*86400000).toISOString().slice(0,10)
  const used = p.HILL_DAY===iso ? Number(p.HILL_USED) : 0
  ensure_(integer_(used,0,DAILY_LIMIT_-1))
  props.setProperties({HILL_DAY:iso,HILL_USED:String(used+1)})
  const book = SpreadsheetApp.openById(p.HILL_DEST)
  const plans = []
  for (const [name,rows] of data.inputs) plans.push(prepare_(book,name,rows,{iso,serial}))

  // SpreadsheetApp은 여러 탭의 원자적 쓰기를 지원하지 않는다. 사전 확인 후 각 탭을
  // 한 번씩 쓰고, 일반 오류 시 되돌린다. 실행 강제 종료와 캐시 조기 만료는 예외다.
  const changed=[]
  try {
    for (const plan of plans) {
      changed.push(plan)
      plan.range.setValues(plan.next)
    }
    SpreadsheetApp.flush()
  } catch (_) {
    let failed=false
    for (const plan of changed.reverse()) {
      try { plan.range.setValues(plan.old) } catch (_) { failed=true }
    }
    try { SpreadsheetApp.flush() } catch (_) { failed=true }
    if (failed) props.setProperty('HILL_ENABLED','no')
    return {ok:false}
  }
  cache.put(data.tag,'1',600)
  return {ok:true}
}
