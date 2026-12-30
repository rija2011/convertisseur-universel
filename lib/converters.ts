// ============================================
// CONVERTISSEURS PURS — Zéro dépendance, zéro effet de bord
// ============================================

export type ConverterCategory = 
  | 'colors' 
  | 'units' 
  | 'encoding' 
  | 'data' 
  | 'time' 
  | 'crypto' 
  | 'text' 
  | 'network'

export interface Converter {
  id: string
  name: string
  description: string
  category: ConverterCategory
  inputLabel: string
  outputLabel: string
  placeholder?: string
  convert: (input: string) => string | Promise<string>
  validate?: (input: string) => boolean
  copyButton?: boolean
  downloadButton?: boolean
  multiOutput?: boolean
  outputs?: { label: string; convert: (input: string) => string | Promise<string> }[]
}

// ============================================
// UTILITAIRES
// ============================================

const safeConvert = (fn: (input: string) => string | Promise<string>, fallback = 'Erreur de conversion') => async (input: string) => {
  try {
    const result = await fn(input)
    return result === '' ? fallback : result
  } catch {
    return fallback
  }
}

const formatJson = (obj: unknown) => JSON.stringify(obj, null, 2)

// ============================================
// 1. COULEURS
// ============================================

const hexToRgb = (hex: string) => {
  const clean = hex.replace('#', '')
  if (clean.length === 3) {
    return clean.split('').map(c => parseInt(c + c, 16)).join(', ')
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16)
    const g = parseInt(clean.slice(2, 4), 16)
    const b = parseInt(clean.slice(4, 6), 16)
    return `${r}, ${g}, ${b}`
  }
  if (clean.length === 8) {
    const r = parseInt(clean.slice(0, 2), 16)
    const g = parseInt(clean.slice(2, 4), 16)
    const b = parseInt(clean.slice(4, 6), 16)
    const a = Math.round(parseInt(clean.slice(6, 8), 16) / 255 * 100) / 100
    return `${r}, ${g}, ${b}, ${a}`
  }
  throw new Error('Format hex invalide')
}

const rgbToHex = (rgb: string) => {
  const match = rgb.match(/rgba?\(?\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)?/i)
  if (!match) throw new Error('Format RGB invalide')
  const [, r, g, b, a] = match
  const toHex = (n: string) => parseInt(n).toString(16).padStart(2, '0')
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`
  return a ? `${hex}${Math.round(parseFloat(a) * 255).toString(16).padStart(2, '0')}` : hex
}

const rgbToHsl = (rgb: string) => {
  const match = rgb.match(/rgba?\(?\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)?/i)
  if (!match) throw new Error('Format RGB invalide')
  const r = parseInt(match[1]) / 255
  const g = parseInt(match[2]) / 255
  const b = parseInt(match[3]) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0, s = 0, l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return `${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`
}

const hslToRgb = (hsl: string) => {
  const match = hsl.match(/hsla?\(?\s*(\d+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*([\d.]+))?\s*\)?/i)
  if (!match) throw new Error('Format HSL invalide')
  const h = parseFloat(match[1]) / 360
  const s = parseFloat(match[2]) / 100
  const l = parseFloat(match[3]) / 100
  const a = match[4] ? parseFloat(match[4]) : undefined
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1
    if (t < 1/6) return p + (q - p) * 6 * t
    if (t < 1/2) return q
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
    return p
  }
  let r, g, b
  if (s === 0) { r = g = b = l }
  else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }
  const to255 = (n: number) => Math.round(n * 255)
  return a !== undefined 
    ? `rgba(${to255(r)}, ${to255(g)}, ${to255(b)}, ${a})`
    : `rgb(${to255(r)}, ${to255(g)}, ${to255(b)})`
}

const hexToHsl = (hex: string) => rgbToHsl(hexToRgb(hex))
const hslToHex = (hsl: string) => rgbToHex(hslToRgb(hsl))

// ============================================
// 2. UNITÉS CSS
// ============================================

const pxToRem = (px: string) => {
  const val = parseFloat(px)
  if (isNaN(val)) throw new Error('Valeur invalide')
  return `${(val / 16).toFixed(4).replace(/\.?0+$/, '')}rem`
}

const remToPx = (rem: string) => {
  const val = parseFloat(rem)
  if (isNaN(val)) throw new Error('Valeur invalide')
  return `${val * 16}px`
}

const pxToEm = (px: string, base = 16) => {
  const val = parseFloat(px)
  if (isNaN(val)) throw new Error('Valeur invalide')
  return `${(val / base).toFixed(4).replace(/\.?0+$/, '')}em`
}

const emToPx = (em: string, base = 16) => {
  const val = parseFloat(em)
  if (isNaN(val)) throw new Error('Valeur invalide')
  return `${val * base}px`
}

// ============================================
// 3. ENCODAGE
// ============================================

const toBase64 = (str: string) => btoa(unescape(encodeURIComponent(str)))
const fromBase64 = (str: string) => decodeURIComponent(escape(atob(str)))

const urlEncode = (str: string) => encodeURIComponent(str)
const urlDecode = (str: string) => decodeURIComponent(str)

const toHtmlEntities = (str: string) => str.replace(/[\u00A0-\u9999<>&]/g, c => `&#${c.charCodeAt(0)};`)
const fromHtmlEntities = (str: string) => str.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n)))

const toUnicode = (str: string) => str.split('').map(c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`).join('')
const fromUnicode = (str: string) => str.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))

// ============================================
// 4. DONNÉES (JSON, CSV, YAML, etc.)
// ============================================

const jsonToCsv = (json: string) => {
  const data = JSON.parse(json)
  if (!Array.isArray(data) || data.length === 0) throw new Error('JSON doit être un tableau non vide')
  const headers = Object.keys(data[0])
  const rows = data.map(obj => headers.map(h => {
    const val = obj[h]
    if (val === null || val === undefined) return ''
    const str = String(val)
    return str.includes(',') || str.includes('"') || str.includes('\n') ? `"${str.replace(/"/g, '""')}"` : str
  }).join(','))
  return [headers.join(','), ...rows].join('\n')
}

const csvToJson = (csv: string) => {
  const lines = csv.trim().split('\n')
  if (lines.length < 2) throw new Error('CSV invalide')
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  const data = lines.slice(1).map(line => {
    const values: string[] = []
    let current = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++ }
        else inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        values.push(current); current = ''
      } else current += char
    }
    values.push(current)
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => { obj[h] = values[i]?.replace(/^"|"$/g, '') || '' })
    return obj
  })
  return formatJson(data)
}

const jsonToYaml = (json: string) => {
  const data = JSON.parse(json)
  const stringify = (obj: unknown, indent = 0): string => {
    const spaces = '  '.repeat(indent)
    if (obj === null) return 'null'
    if (Array.isArray(obj)) return obj.map(v => `${spaces}- ${stringify(v, indent + 1).trimStart()}`).join('\n')
    if (typeof obj === 'object') return Object.entries(obj as Record<string, unknown>)
      .map(([k, v]) => `${spaces}${k}: ${stringify(v, indent + 1).trimStart()}`).join('\n')
    if (typeof obj === 'string') return obj.includes('\n') || obj.includes(':') ? `"${obj}"` : obj
    return String(obj)
  }
  return stringify(data)
}

const yamlToJson = (yaml: string) => {
  // Simple YAML parser pour objets plats/tableaux
  try {
    const lines = yaml.split('\n').filter(l => l.trim() && !l.trim().startsWith('#'))
    const result: Record<string, unknown> = {}
    let currentArray: string[] | null = null
    let currentKey = ''
    for (const line of lines) {
      const indent = line.search(/\S/)
      const trimmed = line.trim()
      if (trimmed.startsWith('- ')) {
        if (currentArray !== null) currentArray.push(trimmed.slice(2).trim())
      } else {
        const [key, ...valParts] = trimmed.split(':')
        const val = valParts.join(':').trim()
        if (val === '' || val === '[]') {
          currentArray = []
          result[key.trim()] = currentArray
          currentKey = key.trim()
        } else {
          currentArray = null
          result[key.trim()] = val.replace(/^"|"$/g, '')
        }
      }
    }
    return formatJson(result)
  } catch {
    throw new Error('YAML invalide (parser simple)')
  }
}

const jsonToTypescript = (json: string) => {
  const data = JSON.parse(json)
  const toType = (obj: unknown, name = 'Root'): string => {
    if (obj === null) return 'null'
    if (Array.isArray(obj)) {
      if (obj.length === 0) return `${name}[]`
      return `${name}[]` // Simplifié
    }
    if (typeof obj === 'object') {
      const entries = Object.entries(obj as Record<string, unknown>)
      const props = entries.map(([k, v]) => `  ${k}: ${typeof v === 'object' && v !== null ? toType(v, k.charAt(0).toUpperCase() + k.slice(1)) : typeof v};`).join('\n')
      return `{\n${props}\n}`
    }
    return typeof obj
  }
  return `interface ${toType(data, 'Data').replace(/^\{/, '').replace(/\}$/, '').trim()}`
}

const minifyJson = (json: string) => JSON.stringify(JSON.parse(json))
const prettifyJson = (json: string) => formatJson(JSON.parse(json))

// ============================================
// 5. TEMPS / TIMESTAMPS
// ============================================

const timestampToDate = (ts: string) => {
  const num = parseInt(ts)
  if (isNaN(num)) throw new Error('Timestamp invalide')
  const date = num > 1e12 ? new Date(num) : new Date(num * 1000)
  return date.toISOString().replace('T', ' ').slice(0, 19) + ` (UTC)`
}

const dateToTimestamp = (dateStr: string) => {
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) throw new Error('Date invalide (format: YYYY-MM-DD HH:mm:ss ou ISO)')
  return String(Math.floor(date.getTime() / 1000))
}

const nowTimestamp = () => String(Math.floor(Date.now() / 1000))
const nowIso = () => new Date().toISOString()

// ============================================
// 6. CRYPTO / HASH / JWT
// ============================================

const generateHash = async (str: string, algo: string) => {
  const encoder = new TextEncoder()
  const data = encoder.encode(str)
  const hashBuffer = await crypto.subtle.digest(algo, data)
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('')
}

const md5 = (str: string) => generateHash(str, 'MD5')
const sha1 = (str: string) => generateHash(str, 'SHA-1')
const sha256 = (str: string) => generateHash(str, 'SHA-256')
const sha512 = (str: string) => generateHash(str, 'SHA-512')

const decodeJwt = (token: string) => {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('JWT invalide (3 parties attendues)')
  const decode = (part: string) => JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, '+').replace(/_/g, '/')))))
  const header = decode(parts[0])
  const payload = decode(parts[1])
  return `HEADER:\n${formatJson(header)}\n\nPAYLOAD:\n${formatJson(payload)}\n\nSIGNATURE: ${parts[2]}`
}

const generateUuid = () => crypto.randomUUID()

// ============================================
// 7. TEXTE
// ============================================

const countChars = (str: string) => `Caractères: ${str.length}\nMots: ${str.trim() ? str.trim().split(/\s+/).length : 0}\nLignes: ${str.split('\n').length}\nOctets (UTF-8): ${new TextEncoder().encode(str).length}`

const slugify = (str: string) => str.toLowerCase().trim()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const toKebabCase = (str: string) => str.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase()
const toSnakeCase = (str: string) => str.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/[\s-]+/g, '_').toLowerCase()
const toCamelCase = (str: string) => str.replace(/[-_\s](.)/g, (_, c) => c.toUpperCase()).replace(/[-_\s]/g, '')
const toPascalCase = (str: string) => toCamelCase(str).charAt(0).toUpperCase() + toCamelCase(str).slice(1)

const reverseString = (str: string) => str.split('').reverse().join('')
const shuffleString = (str: string) => str.split('').sort(() => Math.random() - 0.5).join('')

// ============================================
// 8. RÉSEAU
// ============================================

const parseUrl = (url: string) => {
  try {
    const u = new URL(url)
    const params = Array.from(u.searchParams.entries()).map(([k, v]) => `  ${k}: ${v}`).join('\n')
    return `Protocol: ${u.protocol}\nHost: ${u.host}\nHostname: ${u.hostname}\nPort: ${u.port || 'default'}\nPathname: ${u.pathname}\nSearch: ${u.search}\nHash: ${u.hash}\n\nSearch Params:\n${params || '  (aucun)'}`
  } catch {
    throw new Error('URL invalide')
  }
}

const buildUrl = (base: string, params: string) => {
  try {
    const u = new URL(base)
    for (const line of params.split('\n')) {
      const [k, ...v] = line.split('=')
      if (k && v.length) u.searchParams.set(k.trim(), v.join('=').trim())
    }
    return u.toString()
  } catch {
    throw new Error('Base URL invalide')
  }
}

// ============================================
// REGISTRE DES CONVERTISSEURS
// ============================================

export const converters: Converter[] = [
  // --- COULEURS ---
  { id: 'hex-to-rgb', name: 'Hex → RGB', description: 'Convertit #ff0000 en rgb(255, 0, 0)', category: 'colors', inputLabel: 'Hex', outputLabel: 'RGB', placeholder: '#ff0000 ou ff0000', convert: safeConvert(hexToRgb), copyButton: true },
  { id: 'hex-to-hsl', name: 'Hex → HSL', description: 'Convertit #ff0000 en hsl(0, 100%, 50%)', category: 'colors', inputLabel: 'Hex', outputLabel: 'HSL', placeholder: '#ff0000', convert: safeConvert(hexToHsl), copyButton: true },
  { id: 'rgb-to-hex', name: 'RGB → Hex', description: 'Convertit rgb(255, 0, 0) en #ff0000', category: 'colors', inputLabel: 'RGB', outputLabel: 'Hex', placeholder: 'rgb(255, 0, 0) ou 255, 0, 0', convert: safeConvert(rgbToHex), copyButton: true },
  { id: 'rgb-to-hsl', name: 'RGB → HSL', description: 'Convertit rgb(255, 0, 0) en hsl(0, 100%, 50%)', category: 'colors', inputLabel: 'RGB', outputLabel: 'HSL', placeholder: 'rgb(255, 0, 0)', convert: safeConvert(rgbToHsl), copyButton: true },
  { id: 'hsl-to-hex', name: 'HSL → Hex', description: 'Convertit hsl(0, 100%, 50%) en #ff0000', category: 'colors', inputLabel: 'HSL', outputLabel: 'Hex', placeholder: 'hsl(0, 100%, 50%)', convert: safeConvert(hslToHex), copyButton: true },
  { id: 'hsl-to-rgb', name: 'HSL → RGB', description: 'Convertit hsl(0, 100%, 50%) en rgb(255, 0, 0)', category: 'colors', inputLabel: 'HSL', outputLabel: 'RGB', placeholder: 'hsl(0, 100%, 50%)', convert: safeConvert(hslToRgb), copyButton: true },

  // --- UNITÉS ---
  { id: 'px-to-rem', name: 'Px → Rem', description: 'Convertit pixels en rem (base 16px)', category: 'units', inputLabel: 'Pixels', outputLabel: 'Rem', placeholder: '16', convert: safeConvert(pxToRem), copyButton: true },
  { id: 'rem-to-px', name: 'Rem → Px', description: 'Convertit rem en pixels (base 16px)', category: 'units', inputLabel: 'Rem', outputLabel: 'Pixels', placeholder: '1', convert: safeConvert(remToPx), copyButton: true },
  { id: 'px-to-em', name: 'Px → Em', description: 'Convertit pixels en em (base configurable)', category: 'units', inputLabel: 'Pixels', outputLabel: 'Em', placeholder: '16', convert: safeConvert(pxToEm), copyButton: true },
  { id: 'em-to-px', name: 'Em → Px', description: 'Convertit em en pixels (base configurable)', category: 'units', inputLabel: 'Em', outputLabel: 'Pixels', placeholder: '1', convert: safeConvert(emToPx), copyButton: true },

  // --- ENCODAGE ---
  { id: 'to-base64', name: 'Texte → Base64', description: 'Encode en Base64 (UTF-8)', category: 'encoding', inputLabel: 'Texte', outputLabel: 'Base64', placeholder: 'Hello World', convert: safeConvert(toBase64), copyButton: true },
  { id: 'from-base64', name: 'Base64 → Texte', description: 'Décode depuis Base64 (UTF-8)', category: 'encoding', inputLabel: 'Base64', outputLabel: 'Texte', placeholder: 'SGVsbG8gV29ybGQ=', convert: safeConvert(fromBase64), copyButton: true },
  { id: 'url-encode', name: 'URL Encode', description: 'Encode les caractères spéciaux pour URL', category: 'encoding', inputLabel: 'Texte', outputLabel: 'URL Encoded', placeholder: 'https://exemple.com?q=hello world', convert: safeConvert(urlEncode), copyButton: true },
  { id: 'url-decode', name: 'URL Decode', description: 'Décode une URL encodée', category: 'encoding', inputLabel: 'URL Encoded', outputLabel: 'Texte', placeholder: 'https%3A%2F%2Fexemple.com%3Fq%3Dhello%20world', convert: safeConvert(urlDecode), copyButton: true },
  { id: 'to-html-entities', name: 'Texte → Entités HTML', description: 'Convertit caractères spéciaux en entités HTML', category: 'encoding', inputLabel: 'Texte', outputLabel: 'Entités HTML', placeholder: '<div>Hello & "World"</div>', convert: safeConvert(toHtmlEntities), copyButton: true },
  { id: 'from-html-entities', name: 'Entités HTML → Texte', description: 'Convertit entités HTML en caractères', category: 'encoding', inputLabel: 'Entités HTML', outputLabel: 'Texte', placeholder: '&lt;div&gt;Hello &amp; &quot;World&quot;&lt;/div&gt;', convert: safeConvert(fromHtmlEntities), copyButton: true },
  { id: 'to-unicode', name: 'Texte → Unicode', description: 'Convertit en séquences \\uXXXX', category: 'encoding', inputLabel: 'Texte', outputLabel: 'Unicode', placeholder: 'Hello 👋', convert: safeConvert(toUnicode), copyButton: true },
  { id: 'from-unicode', name: 'Unicode → Texte', description: 'Convertit séquences \\uXXXX en texte', category: 'encoding', inputLabel: 'Unicode', outputLabel: 'Texte', placeholder: '\\u0048\\u0065\\u006C\\u006C\\u006F', convert: safeConvert(fromUnicode), copyButton: true },

  // --- DONNÉES ---
  { id: 'json-to-csv', name: 'JSON → CSV', description: 'Convertit tableau d\'objets JSON en CSV', category: 'data', inputLabel: 'JSON', outputLabel: 'CSV', placeholder: '[{"name":"John","age":30},{"name":"Jane","age":25}]', convert: safeConvert(jsonToCsv), copyButton: true, downloadButton: true },
  { id: 'csv-to-json', name: 'CSV → JSON', description: 'Convertit CSV en tableau d\'objets JSON', category: 'data', inputLabel: 'CSV', outputLabel: 'JSON', placeholder: 'name,age\nJohn,30\nJane,25', convert: safeConvert(csvToJson), copyButton: true, downloadButton: true },
  { id: 'json-to-yaml', name: 'JSON → YAML', description: 'Convertit JSON en YAML', category: 'data', inputLabel: 'JSON', outputLabel: 'YAML', placeholder: '{"name":"John","age":30,"active":true}', convert: safeConvert(jsonToYaml), copyButton: true, downloadButton: true },
  { id: 'yaml-to-json', name: 'YAML → JSON', description: 'Convertit YAML simple en JSON', category: 'data', inputLabel: 'YAML', outputLabel: 'JSON', placeholder: 'name: John\nage: 30\nactive: true', convert: safeConvert(yamlToJson), copyButton: true, downloadButton: true },
  { id: 'json-to-ts', name: 'JSON → TypeScript', description: 'Génère interface TypeScript depuis JSON', category: 'data', inputLabel: 'JSON', outputLabel: 'TypeScript', placeholder: '{"user":{"name":"John","age":30}}', convert: safeConvert(jsonToTypescript), copyButton: true, downloadButton: true },
  { id: 'minify-json', name: 'Minifier JSON', description: 'Supprime espaces et retours à la ligne', category: 'data', inputLabel: 'JSON', outputLabel: 'JSON Minifié', placeholder: '{\n  "name": "John"\n}', convert: safeConvert(minifyJson), copyButton: true },
  { id: 'prettify-json', name: 'Prétifier JSON', description: 'Formate JSON avec indentation', category: 'data', inputLabel: 'JSON', outputLabel: 'JSON Formaté', placeholder: '{"name":"John","age":30}', convert: safeConvert(prettifyJson), copyButton: true, downloadButton: true },

  // --- TEMPS ---
  { id: 'timestamp-to-date', name: 'Timestamp → Date', description: 'Convertit timestamp Unix en date lisible', category: 'time', inputLabel: 'Timestamp', outputLabel: 'Date', placeholder: '1704067200 ou 1704067200000', convert: safeConvert(timestampToDate), copyButton: true },
  { id: 'date-to-timestamp', name: 'Date → Timestamp', description: 'Convertit date en timestamp Unix', category: 'time', inputLabel: 'Date', outputLabel: 'Timestamp', placeholder: '2024-01-01 00:00:00 ou 2024-01-01T00:00:00Z', convert: safeConvert(dateToTimestamp), copyButton: true },
  { id: 'now-timestamp', name: 'Maintenant (Timestamp)', description: 'Timestamp Unix actuel', category: 'time', inputLabel: '', outputLabel: 'Timestamp', placeholder: '', convert: () => nowTimestamp(), copyButton: true },
  { id: 'now-iso', name: 'Maintenant (ISO)', description: 'Date ISO 8601 actuelle', category: 'time', inputLabel: '', outputLabel: 'ISO Date', placeholder: '', convert: () => nowIso(), copyButton: true },

  // --- CRYPTO ---
  { id: 'md5', name: 'MD5 Hash', description: 'Génère hash MD5 (non cryptographique)', category: 'crypto', inputLabel: 'Texte', outputLabel: 'MD5', placeholder: 'Hello World', convert: safeConvert(async (s) => await md5(s)), copyButton: true },
  { id: 'sha1', name: 'SHA-1 Hash', description: 'Génère hash SHA-1', category: 'crypto', inputLabel: 'Texte', outputLabel: 'SHA-1', placeholder: 'Hello World', convert: safeConvert(async (s) => await sha1(s)), copyButton: true },
  { id: 'sha256', name: 'SHA-256 Hash', description: 'Génère hash SHA-256', category: 'crypto', inputLabel: 'Texte', outputLabel: 'SHA-256', placeholder: 'Hello World', convert: safeConvert(async (s) => await sha256(s)), copyButton: true },
  { id: 'sha512', name: 'SHA-512 Hash', description: 'Génère hash SHA-512', category: 'crypto', inputLabel: 'Texte', outputLabel: 'SHA-512', placeholder: 'Hello World', convert: safeConvert(async (s) => await sha512(s)), copyButton: true },
  { id: 'jwt-decode', name: 'JWT Decode', description: 'Décode header + payload d\'un JWT (sans vérifier signature)', category: 'crypto', inputLabel: 'JWT Token', outputLabel: 'Décodé', placeholder: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', convert: safeConvert(decodeJwt), copyButton: true },
  { id: 'uuid', name: 'Générer UUID v4', description: 'Génère un UUID v4 aléatoire', category: 'crypto', inputLabel: '', outputLabel: 'UUID', placeholder: '', convert: () => generateUuid(), copyButton: true },

  // --- TEXTE ---
  { id: 'count-chars', name: 'Compteur caractères/mots', description: 'Compte caractères, mots, lignes, octets', category: 'text', inputLabel: 'Texte', outputLabel: 'Statistiques', placeholder: 'Collez votre texte ici...', convert: safeConvert(countChars) },
  { id: 'slugify', name: 'Slugify', description: 'Convertit en slug URL-friendly', category: 'text', inputLabel: 'Texte', outputLabel: 'Slug', placeholder: 'Mon Super Article !', convert: safeConvert(slugify), copyButton: true },
  { id: 'kebab-case', name: 'Kebab Case', description: 'convertit-en-kebab-case', category: 'text', inputLabel: 'Texte', outputLabel: 'Kebab Case', placeholder: 'maVariable', convert: safeConvert(toKebabCase), copyButton: true },
  { id: 'snake-case', name: 'Snake Case', description: 'convertit_en_snake_case', category: 'text', inputLabel: 'Texte', outputLabel: 'Snake Case', placeholder: 'maVariable', convert: safeConvert(toSnakeCase), copyButton: true },
  { id: 'camel-case', name: 'Camel Case', description: 'convertitEnCamelCase', category: 'text', inputLabel: 'Texte', outputLabel: 'Camel Case', placeholder: 'ma_variable', convert: safeConvert(toCamelCase), copyButton: true },
  { id: 'pascal-case', name: 'Pascal Case', description: 'ConvertitEnPascalCase', category: 'text', inputLabel: 'Texte', outputLabel: 'Pascal Case', placeholder: 'ma_variable', convert: safeConvert(toPascalCase), copyButton: true },
  { id: 'reverse', name: 'Inverser texte', description: 'Inverse l\'ordre des caractères', category: 'text', inputLabel: 'Texte', outputLabel: 'Inversé', placeholder: 'Hello', convert: safeConvert(reverseString), copyButton: true },
  { id: 'shuffle', name: 'Mélanger texte', description: 'Mélange les caractères aléatoirement', category: 'text', inputLabel: 'Texte', outputLabel: 'Mélangé', placeholder: 'Hello', convert: safeConvert(shuffleString), copyButton: true },

  // --- RÉSEAU ---
  { id: 'parse-url', name: 'Parser URL', description: 'Décompose une URL en ses composants', category: 'network', inputLabel: 'URL', outputLabel: 'Détails', placeholder: 'https://exemple.com:8080/path?query=value#hash', convert: safeConvert(parseUrl), copyButton: true },
  { id: 'build-url', name: 'Construire URL', description: 'Ajoute des paramètres à une URL de base', category: 'network', inputLabel: 'URL de base + paramètres (clé=valeur par ligne)', outputLabel: 'URL', placeholder: 'https://api.exemple.com\npage=1\nlimit=20\nsort=desc', convert: safeConvert((s) => {
    const lines = s.split('\n').filter(l => l.trim())
    if (lines.length < 1) return ''
    return buildUrl(lines[0], lines.slice(1).join('\n'))
  }), copyButton: true },
]

export const categories: { id: ConverterCategory; name: string; icon: string; description: string }[] = [
  { id: 'colors', name: 'Couleurs', icon: 'palette', description: 'Hex, RGB, HSL — conversions bidirectionnelles' },
  { id: 'units', name: 'Unités CSS', icon: 'ruler', description: 'Px, Rem, Em — conversions responsives' },
  { id: 'encoding', name: 'Encodage', icon: 'key', description: 'Base64, URL, HTML Entities, Unicode' },
  { id: 'data', name: 'Données', icon: 'database', description: 'JSON, CSV, YAML, TypeScript, Minify/Prettify' },
  { id: 'time', name: 'Temps', icon: 'clock', description: 'Timestamps Unix, Dates ISO, Maintenant' },
  { id: 'crypto', name: 'Crypto', icon: 'shield', description: 'Hash MD5/SHA, JWT Decode, UUID' },
  { id: 'text', name: 'Texte', icon: 'type', description: 'Compteur, Slug, Casings, Reverse, Shuffle' },
  { id: 'network', name: 'Réseau', icon: 'globe', description: 'Parse URL, Build URL avec params' },
]

export function getConverter(id: string): Converter | undefined {
  return converters.find(c => c.id === id)
}

export function getConvertersByCategory(category: ConverterCategory): Converter[] {
  return converters.filter(c => c.category === category)
}