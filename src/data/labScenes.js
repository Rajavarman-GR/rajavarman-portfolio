// Values come from the sdwan-it-ot-security-lab README and docs/sample_results.
// `at` is seconds into the scene. camera = [yaw, pitch, zoom, focusX, focusZ].
export const labScenes = [
  {
    tag: 'TOPOLOGY', title: 'One machine. Seven namespaces.',
    text: 'IT, OT and HQ zones built with Linux network namespaces, veth pairs and three bridges. The branch router connects to HQ over two WAN paths.',
    facts: ['7 namespaces', '3 bridges', '2 WAN paths'], camera: [-0.35, 0.78, 0.9, 0, 0], duration: 8,
    log: [
      { at: 0.4, level: 'INFO', text: 'IT zone 10.10.1.0/24: it_pc .11, it_srv .12' },
      { at: 1.6, level: 'INFO', text: 'OT zone 10.10.2.0/24: ot_plc .21, ot_hmi .22' },
      { at: 2.8, level: 'INFO', text: 'HQ zone 10.10.9.0/24: hq_srv .50' },
    ],
  },
  {
    tag: 'SEGMENT', title: 'IT and OT never talk directly.',
    text: 'The FORWARD policy on branch_rtr is DROP. Both zones may reach HQ, but IT-to-OT and OT-to-IT traffic is blocked.',
    facts: ['iptables', 'Default deny', 'IT ↔ OT dropped'], camera: [0.05, 0.55, 1.35, 0, 0.1], duration: 9,
    log: [
      { at: 0.5, level: 'INFO', text: 'FORWARD policy: DROP' },
      { at: 2, level: 'INFO', text: 'it_pc → hq_srv: allowed' },
      { at: 4, level: 'CRITICAL', text: 'itlink → otlink: DROP' },
    ],
  },
  {
    tag: 'FAILOVER', title: 'WAN1 fails. WAN2 takes over.',
    text: 'controller.py checks WAN1 every 3 s. It fails over at 30% loss or more and fails back at 10% or less. This sample used an injected outage.',
    facts: ['3 s poll', 'Fail over ≥ 30%', 'Fail back ≤ 10%'], camera: [-0.6, 0.62, 1.3, -0.55, -0.75], duration: 11,
    log: [
      { at: 0.3, level: 'INFO', text: 'Controller started. Active path: WAN1' },
      { at: 2.5, level: 'WARNING', text: 'WAN1 degraded (loss=90%). Failing over to WAN2.' },
      { at: 8, level: 'INFO', text: 'WAN1 recovered (loss=0%). Failing back to WAN1.' },
    ],
  },
  {
    tag: 'LINK FLOOD', title: 'A flood is caught and cut off.',
    text: 'it_pc streams 1400-byte UDP packets toward HQ. The detector counts packets per source in 2 s windows and blocks any source reaching 300 pps.',
    facts: ['T1498', 'Threshold 300 pps', 'Detect and block'], camera: [0.45, 0.58, 1.2, -0.4, -0.2], duration: 11,
    log: [
      { at: 0.3, level: 'INFO', text: 'Flood detector started (threshold=300 pps, window=2s)' },
      { at: 3, level: 'WARNING', text: 'Link flooding suspected from 10.10.1.11 (~375 pkt/s).' },
      { at: 4.6, level: 'CRITICAL', text: 'Blocked 10.10.1.11 at branch_rtr (iptables FORWARD DROP).' },
    ],
  },
  {
    tag: 'ARP SPOOF', title: 'A forged gateway in the IT zone.',
    text: 'it_srv tells it_pc that the gateway address belongs to the attacker. The detector sees one IP claimed by two MAC addresses and raises an alert.',
    facts: ['T1557.002', 'Sensor on br-it', 'Alert only'], camera: [0.55, 0.5, 1.65, -1.55, 0.35], duration: 10,
    log: [
      { at: 0.3, level: 'INFO', text: 'ARP spoof detector started on br-it (IT zone).' },
      { at: 2.4, level: 'WARNING', text: 'attacker: 10.10.1.1 is at ca:ba:60:c9:c5:b8' },
      { at: 4.5, level: 'CRITICAL', text: 'ARP spoofing suspected in IT: 10.10.1.1 claimed by two MACs.' },
    ],
  },
  {
    tag: 'ROGUE GATEWAY', title: 'An impostor in the OT zone.',
    text: 'ot_hmi broadcasts a gratuitous ARP claiming the OT gateway. The detector compares it with the trusted MAC and alerts on the mismatch.',
    facts: ['Sensor on br-ot', 'Trusted-MAC baseline', 'Alert only'], camera: [-0.55, 0.5, 1.65, 1.55, 0.35], duration: 10,
    log: [
      { at: 0.3, level: 'INFO', text: 'Trusted MAC for 10.10.2.1 is 2a:a6:e2:41:e4:5c.' },
      { at: 2.4, level: 'WARNING', text: 'attacker: 10.10.2.1 is at 1e:af:66:c2:a2:f0' },
      { at: 4.5, level: 'CRITICAL', text: 'Rogue gateway detected: expected 2a:a6:e2:41:e4:5c.' },
    ],
  },
  {
    tag: 'DASHBOARD', title: 'Every signal in one view.',
    text: 'A Flask dashboard shows the active WAN path and alerts from the shared log, refreshing every 3 seconds.',
    facts: ['Flask', 'JSON API', '3 s refresh'], camera: [0, 0.95, 0.88, 0, 0], duration: 8,
    log: [
      { at: 0.5, level: 'INFO', text: 'Active path: WAN1' },
      { at: 1.8, level: 'CRITICAL', text: 'flood_detector: source blocked' },
      { at: 3, level: 'CRITICAL', text: 'arp_detector and rogue_gateway_detector: alerts raised' },
    ],
  },
]
