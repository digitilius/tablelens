/** Minimal RFC 4180 CSV parser for quoted F1DB dumps. */
export function parseCsv(text) {
  const rows = []
  let i = 0
  const len = text.length

  const parseRow = () => {
    const fields = []
    let field = ''
    let inQuotes = false
    while (i < len) {
      const c = text[i]
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"'
            i += 2
            continue
          }
          inQuotes = false
          i += 1
          continue
        }
        field += c
        i += 1
        continue
      }
      if (c === '"') {
        inQuotes = true
        i += 1
        continue
      }
      if (c === ',') {
        fields.push(field)
        field = ''
        i += 1
        continue
      }
      if (c === '\n') {
        i += 1
        fields.push(field)
        return fields
      }
      if (c === '\r') {
        i += 1
        continue
      }
      field += c
      i += 1
    }
    if (field.length || fields.length) fields.push(field)
    return fields.length ? fields : null
  }

  const header = parseRow()
  if (!header) return []
  while (i < len) {
    if (text[i] === '\n' || text[i] === '\r') {
      i += 1
      continue
    }
    const fields = parseRow()
    if (!fields) break
    if (fields.length === 1 && fields[0] === '') continue
    const obj = {}
    for (let h = 0; h < header.length; h++) obj[header[h]] = fields[h] ?? ''
    rows.push(obj)
  }
  return rows
}

export function toNumber(value) {
  if (value === '' || value == null) return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function round2(value) {
  return Math.round(value * 100) / 100
}
