import {assert, send, evaluate, go, resize, shot, until, sleep, errors, crashes, socket, out} from './browser.mjs'
const routes = ['/', '/about', '/projects', '/projects/network-packet-sniffer', '/projects/sdwan-it-ot-security-lab', '/experience', '/contact', '/insights', '/research', '/community', '/recruiter', '/missing-p5']
const settled = path => until(`location.pathname===${JSON.stringify(path)} && document.querySelector('.route-system').dataset.stage==='idle' && !!document.querySelector('main h1')`)
try {
  await resize(1440,900)
  for (const path of routes) {
    await go(path)
    await settled(path)
    console.log(path, await evaluate('document.querySelector("main h1").textContent.trim()'))
  }
  await go('/insights')
  const articles = await evaluate('[...new Set([...document.querySelectorAll("main a[href]")].map(a=>new URL(a.href).pathname).filter(path=>path.startsWith("/insights/")))]')
  for (const path of articles) { await go(path); await settled(path); console.log(path) }

  await go('/')
  const click = async path => {
    await evaluate(`[...document.querySelectorAll('a')].find(a=>a.getAttribute('href')===${JSON.stringify(path)}).click()`)
    await settled(path.split('#')[0])
  }
  async function memory() {
    await sleep(650)
    await send('HeapProfiler.collectGarbage')
    await sleep(120)
    await send('HeapProfiler.collectGarbage')
    return {...await send('Memory.getDOMCounters'), used: (await send('Runtime.getHeapUsage')).usedSize}
  }
  async function cycle() {
    await click('/projects')
    await click('/projects/network-packet-sniffer')
    await evaluate('history.back()')
    await settled('/projects')
    await evaluate('history.forward()')
    await settled('/projects/network-packet-sniffer')
    await click('/#work')
  }
  for (const path of ['/about','/projects','/experience','/contact','/research','/recruiter']) {
    await click(path)
    await evaluate('history.back()')
    await settled('/')
    await evaluate('history.forward()')
    await settled(path)
    await evaluate('history.back()')
    await settled('/')
  }
  await cycle()
  const samples = [await memory()]
  await cycle()
  samples.push(await memory())
  await cycle()
  samples.push(await memory())
  console.log('memory', samples)
  assert(samples.at(-1).jsEventListeners <= samples[0].jsEventListeners + 2)
  assert(samples.at(-1).nodes <= samples[0].nodes + 10)

  await go('/')
  const stats = await evaluate(`new Promise(resolve=>{const times=[]; let last; function tick(t){if(last)times.push(t-last);last=t;scrollBy({top:20,behavior:'instant'});if(times.length<180)requestAnimationFrame(tick);else{times.sort((a,b)=>a-b);resolve({median:times[90],p95:times[171],fps:1000/times[90]})}}requestAnimationFrame(tick)})`)
  console.log('frame timing',stats)
  const contrast = await evaluate(`(async()=>{const canvas=document.querySelector('.world-canvas canvas'), ctx=canvas.getContext('2d'); const lum=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);let max=0;for(const id of ['skills','about','it','work','ot','research','contact']){document.getElementById(id).scrollIntoView({behavior:'instant'});await new Promise(r=>setTimeout(r,450)); const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;const opacity=Number(getComputedStyle(canvas).opacity);for(let i=0;i<data.length;i+=4){const a=data[i+3]/255*opacity;if(a<.1)continue;max=Math.max(max,lum([0,1,2].map(j=>data[i+j]*a+[8,9,10][j]*(1-a))))}}return {peak:max,muted:(lum([165,167,163])+.05)/(max+.05),ink:(lum([234,234,230])+.05)/(max+.05)}})()`)
  console.log('worst canvas pixel contrast',contrast)
  assert(contrast.muted>=4.5 && contrast.ink>=4.5)
  for (const width of [1440,768,390]) {
    await resize(width,width===390?844:900)
    for (const path of routes.slice(0,-1)) {
      await go(path); await settled(path)
      const overflow = await evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
      assert(overflow<=0,`${path} at ${width}: ${overflow}px overflow`)
    }
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await go('/')
  await evaluate('document.fonts.ready'); await sleep(250)
  const paint = () => evaluate('document.querySelector(".world-canvas canvas").toDataURL()')
  const still = await paint(); await sleep(250); assert.equal(await paint(),still)
  await go('/projects/network-packet-sniffer')
  await settled('/projects/network-packet-sniffer')
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".packet-hex"),"::after").animationName'),'none')
  await shot('p5-reduced-motion-mobile')
  assert.deepEqual(errors,[]); assert.deepEqual(crashes,[])
  console.log('checks passed',out)
} finally {socket.close()}

