const checksum = bytes => {
  let sum = 0
  for (let i = 0; i < bytes.length; i += 2) {
    sum += (bytes[i] << 8) | (bytes[i + 1] ?? 0)
    sum = (sum & 65535) + (sum >>> 16)
  }
  return (~sum) & 65535
}
const word = value => [value >>> 8, value & 255]
const source = [192, 0, 2, 1]
const destination = [198, 51, 100, 2]
const ethernet = [0,0,94,0,83,2,0,0,94,0,83,1,8,0]
const mac = bytes => bytes.map(byte => byte.toString(16).padStart(2, '0')).join(':')

export function packetSample(name) {
  const protocol = name === 'ICMP' ? 1 : name === 'DNS' ? 17 : 6
  const port = name === 'DNS' ? 53 : name === 'HTTP' ? 80 : 443
  const payload = name === 'HTTP' ? [...new TextEncoder().encode('GET / HTTP/1.1\r\nHost: example.test\r\n\r\n')]
    : name === 'TLS' ? [23,3,3,0,24,...Array.from({ length: 24 }, (_, i) => (i * 71 + 37) % 256)]
    : name === 'DNS' ? [18,52,1,0,0,1,0,0,0,0,0,0,7,101,120,97,109,112,108,101,4,116,101,115,116,0,0,1,0,1]
    : [112,105,110,103]
  const header = protocol === 1 ? [8,0,0,0,0,1,0,1]
    : [...word(49152), ...word(port), ...(protocol === 17
      ? [...word(payload.length + 8),0,0]
      : [0,0,0,1,0,0,0,1,80,24,64,0,0,0,0,0])]
  const segmentLength = header.length + payload.length
  const ip = [69,0,...word(20 + segmentLength),0,1,64,0,64,protocol,0,0,...source,...destination]
  ip.splice(10, 2, ...word(checksum(ip)))
  const pseudo = protocol === 1 ? [] : [...source,...destination,0,protocol,...word(segmentLength)]
  const sum = checksum([...pseudo,...header,...payload])
  header.splice(protocol === 1 ? 2 : protocol === 17 ? 6 : 16, 2, ...word(protocol === 17 && sum === 0 ? 65535 : sum))
  const layers = [
    ['Ethernet', ethernet, 'Destination ' + mac(ethernet.slice(0,6)) + ' / Source ' + mac(ethernet.slice(6,12)) + ' / EtherType 0x0800'],
    ['IPv4', ip, source.join('.') + ' → ' + destination.join('.') + ' / TTL 64 / Total length ' + (20 + segmentLength) + ' bytes'],
    [protocol === 1 ? 'ICMP' : protocol === 17 ? 'UDP' : 'TCP', header, protocol === 1 ? 'Echo request / Type 8 / Code 0' : 'Source port 49152 → Destination port ' + port],
    [protocol === 1 ? 'Echo data' : name, payload, name === 'TLS' ? 'Record type 23 / Legacy version 0x0303 / 24 illustrative encrypted bytes' : name === 'DNS' ? 'Query 0x1234 / A record for example.test' : name === 'HTTP' ? 'GET / HTTP/1.1 / Host example.test' : '4 bytes of echo data'],
  ]
  let offset = 0
  return layers.map(([label, bytes, fields]) => {
    const layer = { label, bytes, fields, offset }
    offset += bytes.length
    return layer
  })
}
