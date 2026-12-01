
import fs from 'node:fs/promises'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const out = process.env.TEST_ARTIFACT_DIR || await fs.mkdtemp(tmpdir() + '/portfolio-review-')
const debug = process.env.TEST_CDP_URL || 'http://127.0.0.1:9335'
await fs.mkdir(out, { recursive: true })

const tab = await (await fetch(debug + '/json/new?about:blank', { method: 'PUT' })).json()
const socket = new WebSocket(tab.webSocketDebuggerUrl)
await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }))
const pending = new Map()
const errors = []
const crashes = []
let id = 0
socket.addEventListener('message', ({ data }) => {
  const event = JSON.parse(data)
  if (event.id) {
    const { resolve, reject } = pending.get(event.id) ?? {}
    pending.delete(event.id)
    if (event.error) reject?.(Error(event.error.message))
    else resolve?.(event.result)
  }
  if (event.method === 'Runtime.exceptionThrown') errors.push(event.params.exceptionDetails.exception?.description ?? event.params.exceptionDetails.text)
  if (event.method === 'Runtime.consoleAPICalled' && event.params.type === 'error') errors.push(event.params.args.map(value => value.description ?? value.value).join(' '))
  if (event.method === 'Log.entryAdded' && event.params.entry.level === 'error') errors.push({ text: event.params.entry.text, url: event.params.entry.url })
  if (event.method === 'Network.responseReceived' && event.params.response.status >= 400) errors.push({ status: event.params.response.status, url: event.params.response.url })
  if (event.method === 'Network.loadingFailed' && !event.params.canceled && event.params.errorText !== 'net::ERR_ABORTED') errors.push(event.params.errorText)
  if (event.method === 'Inspector.targetCrashed') crashes.push(event.method)
})
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params }))
  })
}
async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description)
  return r.result.value
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
async function until(expression, timeout = 12000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    if (await evaluate(expression).catch(() => false)) return
    await sleep(60)
  }
  throw Error('Timed out: ' + expression)
}
const base = process.env.TEST_PORTFOLIO_BASE || 'http://127.0.0.1:5194'
async function go(path) {
  await send('Page.navigate', { url: base + path })
  await until('document.readyState === "complete" && !!document.querySelector("main h1")')
}
async function resize(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 390, screenWidth: width, screenHeight: height, dontSetVisibleSize: false })
  await send('Emulation.setTouchEmulationEnabled', { enabled: width <= 390 })
}
async function shot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png', fromSurface: true })
  await fs.writeFile(out + '/' + name + '.png', Buffer.from(data, 'base64'))
}
await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');


export {assert,out,fs,send,evaluate,go,resize,shot,until,sleep,errors,crashes,socket}
