import assert from 'node:assert/strict'
import { packetSample } from '../src/data/packetSample.mjs'

for (const name of ['DNS', 'HTTP', 'TLS', 'ICMP']) {
  const [ethernet, ip, transport, payload] = packetSample(name)
  assert.equal(ip.offset, ethernet.bytes.length)
  assert.equal(transport.offset, ip.offset + ip.bytes.length)
  assert.equal(payload.offset, transport.offset + transport.bytes.length)
  assert.equal((ip.bytes[2] << 8) | ip.bytes[3], ip.bytes.length + transport.bytes.length + payload.bytes.length)
  if (name === 'DNS') assert.equal((transport.bytes[4] << 8) | transport.bytes[5], transport.bytes.length + payload.bytes.length)
  if (name === 'TLS') assert.equal((payload.bytes[3] << 8) | payload.bytes[4], payload.bytes.length - 5)
}
