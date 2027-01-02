import { attachJourneyTargets, scapyLines } from './journeyShapes'
const tau = Math.PI * 2
const intro = ["I'm Rajavarman,", 'a cybersecurity student', 'in Chennai.']
export const introLines = intro

// Read the ink bounds so the sampled shape, not its typographic baseline, is centred.
function ink(lines, font, lineHeight, span) {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 400
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.font = font
  const code = lines === scapyLines
  ctx.textAlign = code ? 'left' : 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => ctx.fillText(line, code ? 12 : 480, 200 + (i - (lines.length - 1) / 2) * lineHeight))
  const pixels = ctx.getImageData(0, 0, 960, 400).data
  const dots = []
  let left = 960, right = 0, top = 400, bottom = 0
  for (let y = 1; y < 400; y += 2) for (let x = 1; x < 960; x += 2) {
    if (pixels[(960 * y + x) * 4 + 3] < 140) continue
    left = Math.min(left, x); right = Math.max(right, x)
    top = Math.min(top, y); bottom = Math.max(bottom, y)
    dots.push([x, y])
  }
  return dots.map(([x, y]) => [(x - (right + left) / 2) * span / (right - left), (y - (bottom + top) / 2) * span / (right - left)])
}

function network() {
  const nodes = Array.from({ length: 48 }, (_, i) => {
    const y = (i + .5) / 24 - 1
    const r = Math.sqrt(1 - y * y), az = i * 2.399963
    return [Math.cos(az) * r, y, Math.sin(az) * r]
  })
  const edges = []
  for (const [i, a] of nodes.entries()) for (const b of nodes.slice(i + 1)) {
    if (Math.hypot(...a.map((v, k) => v - b[k])) < .63) edges.push([a, b])
  }
  return { edges, nodes }
}

export function openingShapes(compact) {
  let state = 38621
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const glyph = ink(['GR'], '700 345px "IBM Plex Sans Condensed", sans-serif', 0, 2.52)
  const letters = ink(intro, '500 75px "IBM Plex Sans", sans-serif', 78, 2.75)
  const { edges, nodes } = network()
  const pick = list => list[Math.floor(random() * list.length)]
  const points = Array.from({ length: compact ? 3900 : 9200 }, (_, i) => {
    const seed = random()
    if (i % 8 === 0) {
      const z = random() * 8 - 6, angle = random() * tau + z * .82
      const radius = 2.45 + .26 * Math.sin(angle * 3 + z) + .21 * random()
      return { wall: true, x: .24 * Math.sin(z) + radius * Math.cos(angle), y: radius * Math.sin(angle), z, seed, tint: .15, target: [0, 0, 0] }
    }
    const [x, y] = pick(glyph)
    const [a, b] = pick(edges), f = random()
    const node = i % 5 === 0
    const target = node ? pick(nodes).slice() : a.map((v, k) => v + (b[k] - v) * f)
    const length = Math.hypot(...target)
    for (let k = 0; k < 3; k++) target[k] = target[k] / length + (random() - .5) * (node ? .049 : .009)
    return { x, y, z: (random() - .5) * .24, seed, target, letter: i % 4 === 0 ? pick(letters) : null, tint: node ? .95 : random() * .22 }
  })
  return attachJourneyTargets(points, ink(scapyLines, '700 49px "IBM Plex Mono", monospace', 76, 2.98))
}
