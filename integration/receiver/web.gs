function doPost(e) {
  try {
    const data = parse_(e)
    return json_(withLock_(()=>receive_(data)))
  } catch (_) {
    return json_({ok:false})
  }
}
