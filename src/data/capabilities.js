// Each row must be backed by a project in projects.js.
export const capabilities = [
  {
    domain: 'Network and OT segmentation',
    evidence: 'Separated simulated IT and OT zones with a default-deny forwarding policy.',
    tools: ['Linux namespaces', 'iptables'],
    project: 'sdwan-it-ot-security-lab',
  },
  {
    domain: 'Resilient connectivity',
    evidence: 'Built a controller that fails over between two WAN paths and fails back on recovery.',
    tools: ['Python', 'tc/netem'],
    project: 'sdwan-it-ot-security-lab',
  },
  {
    domain: 'Threat detection',
    evidence: 'Wrote detectors for link flooding, ARP spoofing and a rogue gateway.',
    tools: ['Python', 'Scapy', 'Flask'],
    project: 'sdwan-it-ot-security-lab',
  },
  {
    domain: 'Traffic analysis',
    evidence: 'Built a desktop workbench for authorized live capture and PCAP investigation.',
    tools: ['Scapy', 'Tkinter', 'Scikit-learn'],
    project: 'network-packet-sniffer',
  },
]

export const detections = [
  { threat: 'Link flooding', technique: 'T1498', signal: '300 packets per second or more from one source', response: 'Alert and block' },
  { threat: 'ARP spoofing (IT)', technique: 'T1557.002', signal: 'One IP address claimed by two MAC addresses', response: 'Alert' },
  { threat: 'Rogue gateway (OT)', technique: 'Not listed', signal: 'Gateway IP claimed by an untrusted MAC address', response: 'Alert' },
]
