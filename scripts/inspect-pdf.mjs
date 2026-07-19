/**
 * Inspect a PDF page for building mapping.json entries.
 *
 * Two modes:
 *
 * 1) List lines with normalized Y (quick overview):
 *      node scripts/inspect-pdf.mjs public/your-file.pdf 1
 *
 * 2) Find a text phrase and compute its exact normalized rectangle:
 *      node scripts/inspect-pdf.mjs public/your-file.pdf 1 --find "a total of 291 papers were initially retrieved"
 *
 * All coordinates are normalized 0-1, top-origin (0 = top, 1 = bottom),
 * matching this app's mapping.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const pdfPath = process.argv[2]
const pageNumber = Number(process.argv[3] || '1')

const findFlagIndex = process.argv.indexOf('--find')
const findPhrase = findFlagIndex !== -1 ? process.argv.slice(findFlagIndex + 1).join(' ') : null

if (!pdfPath) {
  console.error('Usage: node scripts/inspect-pdf.mjs <path-to-pdf> [pageNumber] [--find "text phrase"]')
  process.exit(1)
}

const absolute = path.resolve(pdfPath)
if (!fs.existsSync(absolute)) {
  console.error(`File not found: ${absolute}`)
  process.exit(1)
}

const data = new Uint8Array(fs.readFileSync(absolute))
const doc = await getDocument({ data, disableWorker: true }).promise

if (pageNumber < 1 || pageNumber > doc.numPages) {
  console.error(`Page ${pageNumber} out of range. PDF has ${doc.numPages} pages.`)
  process.exit(1)
}

const page = await doc.getPage(pageNumber)
const viewport = page.getViewport({ scale: 1 })
const content = await page.getTextContent()

/** Per-item normalized geometry, top-origin. */
const items = []
for (const item of content.items) {
  if (!('str' in item) || !item.str.length) continue
  const width = item.width / viewport.width
  const height = item.height / viewport.height
  const x = item.transform[4] / viewport.width
  const baselineY = 1 - item.transform[5] / viewport.height
  items.push({
    str: item.str,
    x,
    y: baselineY - height, // top edge of the glyph box
    right: x + width,
    bottom: baselineY,
  })
}

const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase()

if (findPhrase) {
  runFind(items, findPhrase)
} else {
  listLines(items)
}

function listLines(items) {
  const rows = [...items].sort((a, b) => a.y - b.y || a.x - b.x)
  const merged = []
  for (const row of rows) {
    const last = merged[merged.length - 1]
    if (last && Math.abs(last.y - row.y) < 0.008) last.str += ` ${row.str}`
    else merged.push({ y: row.y, str: row.str })
  }
  console.log(`PDF: ${path.basename(absolute)}`)
  console.log(`Pages: ${doc.numPages}  |  Inspecting page: ${pageNumber}`)
  console.log('---')
  console.log('y     text')
  for (const line of merged) {
    console.log(`${line.y.toFixed(3)} ${line.str.slice(0, 140)}`)
  }
  console.log('---')
  console.log('Tip: pass --find "some phrase" to get exact bounds for a passage.')
}

function runFind(items, phrase) {
  // Reading order: group into line buckets, then left-to-right within a line.
  const ordered = [...items].sort((a, b) => {
    const lineA = Math.round(a.y / 0.012)
    const lineB = Math.round(b.y / 0.012)
    if (lineA !== lineB) return lineA - lineB
    return a.x - b.x
  })

  // Build a normalized haystack while tracking which item each char came from.
  let haystack = ''
  const charToItem = []
  ordered.forEach((item, index) => {
    const piece = item.str.replace(/\s+/g, ' ')
    if (!piece) return
    if (haystack.length > 0) {
      haystack += ' '
      charToItem.push(-1)
    }
    for (const ch of piece) {
      haystack += ch
      charToItem.push(index)
    }
  })

  const target = norm(phrase)
  const hayNorm = haystack.toLowerCase()
  const at = hayNorm.indexOf(target)

  if (at === -1) {
    console.log(`Phrase not found on page ${pageNumber}.`)
    console.log('Try a shorter, distinctive substring (one line is usually enough).')
    return
  }

  const involved = new Set()
  for (let i = at; i < at + target.length; i++) {
    const idx = charToItem[i]
    if (idx >= 0) involved.add(idx)
  }

  let minX = 1
  let minY = 1
  let maxX = 0
  let maxY = 0
  for (const idx of involved) {
    const it = ordered[idx]
    minX = Math.min(minX, it.x)
    minY = Math.min(minY, it.y)
    maxX = Math.max(maxX, it.right)
    maxY = Math.max(maxY, it.bottom)
  }

  // Small padding so the highlight doesn't clip the glyphs.
  const pad = 0.004
  const bounds = {
    x: +Math.max(0, minX - pad).toFixed(3),
    y: +Math.max(0, minY - pad).toFixed(3),
    width: +Math.min(1, maxX - minX + pad * 2).toFixed(3),
    height: +Math.min(1, maxY - minY + pad * 2).toFixed(3),
  }

  console.log(`PDF: ${path.basename(absolute)}  |  page ${pageNumber}`)
  console.log(`Matched ${involved.size} text fragments.`)
  console.log('---')
  console.log('Normalized bounds (top-origin, 0-1):')
  console.log(JSON.stringify(bounds))
  console.log('---')
  console.log('Ready-to-paste mapping.json entry:')
  console.log(
    JSON.stringify(
      {
        fieldId: 'CHANGE_ME',
        page: pageNumber,
        bounds,
      },
      null,
      2,
    ),
  )
}
