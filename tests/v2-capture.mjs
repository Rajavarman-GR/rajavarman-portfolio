import {go, resize, evaluate, shot, sleep, socket, out} from './browser.mjs'
try {
  for (const [width,height] of [[1440,900],[390,844]]) {
    await resize(width,height)
    await go('/')
    await evaluate('document.fonts.ready')
    await sleep(1450)
    for (const id of ['home','descent','skills','it','work','research','ot','experience','contact']) {
      await evaluate(`{const section=document.getElementById('${id}'); const box=section.getBoundingClientRect(); scrollTo({top:${id === 'home' ? '0' : 'scrollY + box.top + Math.max(0,(box.height-innerHeight)*.4)'},behavior:'instant'})}`)
      await sleep(550)
      await shot(`v2-${width}-${id}`)
    }
  }
  console.log(out)
} finally { socket.close() }
