export const scapyLines = [
  'from scapy.all import rdpcap',
  'pkts = rdpcap("lab.pcap")',
  'print(pkts[0].summary())',
]

const tau = Math.PI * 2
const lerp = (a, b, t) => a + (b - a) * t

function trace(vertices, t) {
  const edge = t * (vertices.length - 1), i = Math.floor(edge)
  return vertices[i].map((v, k) => lerp(v, vertices[i + 1][k], edge - i))
}

const frame = [[-.41,-.56],[.41,-.56],[.41,.56],[-.41,.56],[-.41,-.56]]
const shield = [[-.5,-.46],[0,-.66],[.5,-.46],[.46,.11],[.32,.42],[0,.68],[-.32,.42],[-.46,.11],[-.5,-.46]]
const lock = [[-.38,-.04],[.38,-.04],[.38,.57],[-.38,.57],[-.38,-.04]]
const diamond = [[-.8,0],[-.2,-.19],[.8,0],[.2,.19],[-.8,0]]
const zigzag = [[-.32,.11],[-.19,.11],[-.08,-.22],[.03,.25],[.13,-.1],[.21,.11],[.32,.11]]

function card(i, u, v) {
  const panel = i % 3
  let xy
  if (i % 7 < 4) xy = trace(frame, u)
  else if (panel === 0) xy = trace(zigzag, u)
  else if (panel === 1) xy = [lerp(-.3,.3,u), (i % 2 ? -.19 : .19) + (u > .44 && u < .56 ? .18 : 0)]
  else xy = trace(shield, u).map(n => n * .53)
  return [xy[0] + (panel - 1) * .98, xy[1], (v - .5) * .045]
}

function security(i, u, v) {
  let xy
  if (i % 2) {
    xy = trace(shield, u)
    if (i % 7 === 0) xy = trace([[-.23,.03],[-.05,.23],[.27,-.17]],u)
    return [.58 + xy[0], xy[1], (v - .5) * .12]
  }
  if (i % 5 < 2) xy = trace(lock, u)
  else if (i % 5 === 2) xy = [0,lerp(.13,.34,u)]
  else {
    const a = u * Math.PI
    xy = [.27 * Math.cos(a), -.075 - .42 * Math.sin(a)]
  }
  return [xy[0] - .62, xy[1], (v - .5) * .15]
}

// Stratified lanes give the tube longitudinal grain. Its centreline bends with depth.
export function tubePosition(angle, along, variation, travel, out) {
  const phase = along + travel
  const z = -11 + 14 * (phase - Math.floor(phase))
  const a = angle + z * .25 + .23 * Math.sin(z * .67 + angle)
  const radius = 1.55 + .18 * Math.sin(a * 3 + z) + variation * .17
  out[0] = Math.cos(a) * radius + .34 * Math.sin(z * .51)
  out[1] = Math.sin(a) * radius + .28 * Math.cos(z * .58)
  out[2] = z
}

export function attachJourneyTargets(points, codeInk) {
  for (let i = 0; i < points.length; i++) {
    const q = points[i], u = q.seed, v = (i * .618033989) % 1
    const a = u * tau
    q.angle = (i % 79 + .34 * u) * tau / 79
    q.along = v
    const x = (v - .5) * 2.8, z = ((i % 35) / 34 - .5) * 1.8
    const code = codeInk[(i * 397) % codeInk.length]
    const layer = i % 4
    const plane = trace(diamond, u)
    const packet = [plane[0] - .28, plane[1] + (layer - 1.5) * .44, (v - .5) * .03]
    // Finer interior traces follow the same offset as their enclosing header.
    if (i % 7 < 2) { packet[0] = (u - .5) * .96 - .29; packet[1] = (layer - 1.5) * .44 + (i % 3 - 1) * .04 }
    const lane = i % 2 ? 1 : -1
    const path = [(v - .5) * 2.55, lane * (.08 + .51 * Math.sin(v * Math.PI)), (u - .5) * .05]
    const station = i % 3 - 1
    const timeline = i % 5 < 2 ? [(v - .5) * 2.48, .055 * Math.sin(v * tau), 0]
      : [station + .093 * Math.cos(a), .093 * Math.sin(a), (v - .5) * .07]
    q.shapes = [card(i,u,v), [x,z * .46,z], [code[0],code[1],0], [0,0,0], packet, path, security(i,u,v), timeline, [q.x,q.y,q.z]]
  }
  return points
}
