function properties_() { return PropertiesService.getScriptProperties() }
function withLock_(fn) {
  const lock = LockService.getScriptLock()
  ensure_(lock.tryLock(4000))
  try { return fn() } finally { lock.releaseLock() }
}
function checkedTab_(book, name) {
  const sheet = book.getSheetByName(name)
  const spec = SCHEMA_[name], width = 2 + spec.keys.length + spec.limits.length
  ensure_(sheet && sheet.getMaxColumns() >= width && sheet.getMaxRows() >= 6)
  const headers = sheet.getRange(5,1,1,width).getValues()[0]
  ensure_(headers[0] === '날짜' && headers[1] === '버전' && headers.every(v=>typeof v === 'string' && v.trim()))
  return {sheet, width}
}

function setup() {
  return withLock_(()=>{
    const book = SpreadsheetApp.getActiveSpreadsheet()
    ensure_(book && book.getSheetByName('Dashboard'))
    const props = properties_()
    const current = props.getProperty('HILL_DEST')
    ensure_(!current || current === book.getId())
    for (const name of Object.keys(SCHEMA_)) checkedTab_(book, name)
    if (!current) props.setProperties({HILL_DEST:book.getId(), HILL_ENABLED:'yes'})
    return '설정 확인 완료'
  })
}
function stopCollection() {
  return withLock_(()=>{ properties_().setProperty('HILL_ENABLED','no') })
}
function startCollection() {
  return withLock_(()=>{
    const props=properties_()
    ensure_(props.getProperty('HILL_DEST'))
    props.setProperty('HILL_ENABLED','yes')
  })
}
function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)
}
function doGet() {
  let ready = false
  try {
    const p = properties_().getProperties()
    ready = !!p.HILL_DEST && p.HILL_ENABLED === 'yes'
  } catch (_) {}
  return json_({version:VERSION_,ready})
}
