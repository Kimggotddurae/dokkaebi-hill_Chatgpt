function integer_(value, low, high) {
  return Number.isSafeInteger(value) && value >= low && value <= high
}
function validateRow_(name, row, stored) {
  const spec = SCHEMA_[name]
  ensure_(Array.isArray(row) && row.length === spec.keys.length + spec.limits.length)
  spec.keys.forEach((allowed,i)=>{
    if (typeof allowed[0] === 'string') ensure_(allowed.includes(row[i]))
    else ensure_(integer_(row[i],allowed[0],allowed[1]))
  })
  const metrics = row.slice(spec.keys.length)
  spec.limits.forEach((upper,i)=>ensure_(integer_(metrics[i],0,stored ? Number.MAX_SAFE_INTEGER : upper)))
  ensure_(metrics.some(v=>v>0))
  const [a,b,c,d] = metrics
  if (name === 'Yut') {
    ensure_(a === b+c && d <= a && a === metrics.slice(4,9).reduce((x,y)=>x+y,0))
  } else if (name === 'Gacha') {
    ensure_(a === b+c && d <= a && metrics[4] <= a)
  } else if (name === 'Heroes') {
    ensure_(a > 0 && b <= a && c <= a)
  } else if (name === 'Economy') {
    ensure_(metrics[8] === metrics.slice(1,8).reduce((x,y)=>x+y,0))
  }
  return JSON.stringify(row.slice(0,spec.keys.length))
}

function addRow_(spec, dest, row) {
  spec.limits.forEach((_,i)=>{
    const j = spec.keys.length+i
    const n = i===spec.maximum ? Math.max(dest[j],row[j]) : dest[j]+row[j]
    ensure_(Number.isSafeInteger(n))
    dest[j] = n
  })
}

function parse_(event) {
  const post = event && event.postData
  ensure_(post && /^text\/plain(?:\s*;|$)/i.test(post.type))
  const body = post.contents
  ensure_(typeof body === 'string' && body.length <= 49152 && Utilities.newBlob(body).getBytes().length <= 49152)
  const packet = JSON.parse(body)
  ensure_(packet && Object.keys(packet).sort().join(',') === 'batch,rows,version')
  ensure_(packet.version === VERSION_ && typeof packet.batch === 'string' && /^[a-f0-9]{24}$/.test(packet.batch))
  ensure_(packet.rows && typeof packet.rows === 'object' && !Array.isArray(packet.rows))
  const inputs = new Map()
  let count = 0
  for (const name of Object.keys(packet.rows)) {
    ensure_(Object.prototype.hasOwnProperty.call(SCHEMA_,name))
    const rows = packet.rows[name]
    ensure_(Array.isArray(rows) && rows.length && rows.length+count <= 200)
    count += rows.length
    const merged = new Map()
    for (const row of rows) {
      const key = validateRow_(name,row,false)
      if (!merged.has(key)) merged.set(key,row)
      else {
        addRow_(SCHEMA_[name],merged.get(key),row)
        validateRow_(name,merged.get(key),false)
      }
    }
    inputs.set(name,merged)
  }
  ensure_(count > 0)
  return {tag:'hill-batch-'+packet.batch,inputs}
}
