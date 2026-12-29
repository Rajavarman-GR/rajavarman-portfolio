import {go, resize, evaluate, send, socket, errors, assert, sleep} from './browser.mjs'

try {
  await resize(1440, 900)
  await go('/')
  await evaluate('document.fonts.ready')
  await sleep(2300)
  await send('Profiler.enable')
  await send('Profiler.start')
  const timing = await evaluate(`new Promise(resolve => {
    const intervals = [];
    let previous;
    const max = document.documentElement.scrollHeight - innerHeight;
    const tick = now => {
      if (previous !== undefined) intervals.push(now - previous);
      previous = now;
      const fraction = intervals.length / 360;
      scrollTo({top: max * (1 - Math.abs(2 * fraction - 1)), behavior: 'instant'});
      if (intervals.length < 360) requestAnimationFrame(tick);
      else {
        intervals.sort((a,b) => a-b);
        resolve({median: intervals[180], p95: intervals[341], dropped: intervals.filter(ms => ms > 20).length});
      }
    };
    requestAnimationFrame(tick);
  })`)
  const {profile} = await send('Profiler.stop')
  const hot = profile.nodes.filter(node => node.hitCount && node.callFrame.url.includes('/src/'))
    .sort((a,b) => b.hitCount - a.hitCount).slice(0,5)
    .map(({callFrame, hitCount}) => ({ name: callFrame.functionName, file: callFrame.url.split('/').at(-1), samples: hitCount }))
  console.log(JSON.stringify({timing, hot}, null, 2))
  assert.deepEqual(errors, [])
  if (process.env.REQUIRE_SCROLL_TARGET) assert(timing.p95 < 20, 'Desktop p95 exceeds 20 ms')
} finally { socket.close() }
