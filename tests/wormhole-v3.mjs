import { assert, evaluate, go, resize, shot, until, sleep, socket, errors, out } from './browser.mjs'

try {
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    await resize(width, height)
    await go('/')
    await evaluate('document.fonts.ready')
    await sleep(2250)
    assert(await evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
    await shot('v3-' + width + '-arrival')
    for (const id of ['descent','work','ot','contact']) {
      await evaluate(`document.getElementById('${id}').scrollIntoView({behavior:'instant'})`)
      await sleep(800)
      await shot('v3-' + width + '-' + id)
    }
    await evaluate('document.querySelector(".wan-paths button").click()')
    assert(await evaluate('document.querySelector(".wan-paths [aria-live]").textContent.includes("WAN2")'))
    await go('/projects/network-packet-sniffer')
    await until('!!document.querySelector(".packet-journey")')
    await evaluate('document.querySelector(".packet-journey-controls button:nth-child(2)").click()')
    await evaluate('document.querySelector(".packet-journey-controls button:last-child").click()')
    assert(await evaluate('!!document.querySelector(".packet-stages [aria-current]")'))
    assert.equal(await evaluate('document.querySelector(".packet-stages [aria-current]").textContent'), 'Decoder')
    assert.equal(await evaluate('document.querySelector(".packet-layers [aria-pressed=true]").textContent'), 'Ethernet')
    await evaluate('document.querySelector(".packet-layers button:nth-child(2)").click()')
    assert.equal(await evaluate('document.querySelector(".packet-layers [aria-pressed=true]").textContent'), 'IPv4')
    assert.equal(await evaluate('document.querySelector(".packet-stages [aria-current]").textContent'), 'Decoder')
    await evaluate('document.querySelector(".packet-journey").scrollIntoView({behavior:"instant"})')
    await sleep(450)
    await shot('v3-' + width + '-packet')
  }
  assert.deepEqual(errors, [])
  console.log(out)
} finally { socket.close() }
