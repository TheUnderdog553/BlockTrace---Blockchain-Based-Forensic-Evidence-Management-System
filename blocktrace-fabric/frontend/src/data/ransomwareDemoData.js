export const ransomwareDemoIncidents = [
  {
    incidentId: 'RW-2026-001',
    ransomwareFamily: 'LockBit Black',
    status: 'ACTIVE',
    discoveryDate: '2026-04-24T09:15:00.000Z',
    createdAt: '2026-04-24T09:15:00.000Z',
    walletAddresses: ['bc1q-demo-lockbit-intake-001', 'bc1q-demo-lockbit-hop-002'],
    metadata: {
      severity: 'CRITICAL',
      targetedSectors: ['Healthcare', 'Insurance'],
      ransomNote: 'Files encrypted across billing and patient intake systems. Threat actor demands payment within 72 hours.',
      encryptionType: 'AES-256 + RSA-4096',
      demandAmount: 7.25,
      demandCurrency: 'BTC'
    },
    infectedSystems: [
      { hostname: 'HOSP-BILLING-04', ipAddress: '10.14.22.41', osVersion: 'Windows Server 2019', recoveryStatus: 'Isolated' },
      { hostname: 'HOSP-EHR-02', ipAddress: '10.14.18.12', osVersion: 'Windows Server 2022', recoveryStatus: 'Forensic image captured' },
      { hostname: 'HOSP-FILE-01', ipAddress: '10.14.11.9', osVersion: 'Windows Server 2016', recoveryStatus: 'Restore in progress' }
    ],
    paymentTrail: [
      { amount: 0.75, currency: 'BTC', transactionHash: 'demo-tx-lockbit-001' },
      { amount: 1.5, currency: 'BTC', transactionHash: 'demo-tx-lockbit-002' }
    ],
    evidenceLinks: ['EV001', 'EV003'],
    timeline: [
      { action: 'Initial phishing attachment opened', timestamp: '2026-04-23T18:42:00.000Z' },
      { action: 'Encryption activity detected', timestamp: '2026-04-24T06:11:00.000Z' },
      { action: 'Wallet monitoring started', timestamp: '2026-04-24T10:05:00.000Z' }
    ]
  },
  {
    incidentId: 'RW-2026-002',
    ransomwareFamily: 'BlackCat',
    status: 'INVESTIGATING',
    discoveryDate: '2026-04-12T14:30:00.000Z',
    createdAt: '2026-04-12T14:30:00.000Z',
    walletAddresses: ['bc1q-demo-blackcat-primary-003'],
    metadata: {
      severity: 'HIGH',
      targetedSectors: ['Finance', 'SaaS'],
      ransomNote: 'Data leak threat posted to victim portal. Operators claim source code and customer exports were staged.',
      encryptionType: 'ChaCha20',
      demandAmount: 4.6,
      demandCurrency: 'BTC'
    },
    infectedSystems: [
      { hostname: 'FIN-APP-API-07', ipAddress: '10.32.7.80', osVersion: 'Ubuntu 22.04', recoveryStatus: 'Credentials rotated' },
      { hostname: 'FIN-JUMP-01', ipAddress: '10.32.2.10', osVersion: 'Windows 11', recoveryStatus: 'Under analysis' }
    ],
    paymentTrail: [
      { amount: 0.25, currency: 'BTC', transactionHash: 'demo-tx-blackcat-001' }
    ],
    evidenceLinks: ['EV004'],
    timeline: [
      { action: 'Suspicious VPN login confirmed', timestamp: '2026-04-11T22:17:00.000Z' },
      { action: 'Exfiltration indicators collected', timestamp: '2026-04-12T08:50:00.000Z' },
      { action: 'Incident escalated to cyber cell', timestamp: '2026-04-12T14:30:00.000Z' }
    ]
  },
  {
    incidentId: 'RW-2026-003',
    ransomwareFamily: 'Akira',
    status: 'CONTAINED',
    discoveryDate: '2026-03-27T11:05:00.000Z',
    createdAt: '2026-03-27T11:05:00.000Z',
    walletAddresses: ['bc1q-demo-akira-demand-004', 'bc1q-demo-akira-mixer-005'],
    metadata: {
      severity: 'HIGH',
      targetedSectors: ['Manufacturing', 'Logistics'],
      ransomNote: 'Production planning shares encrypted. Threat actor references stolen supplier contracts.',
      encryptionType: 'AES-256',
      demandAmount: 3.1,
      demandCurrency: 'BTC'
    },
    infectedSystems: [
      { hostname: 'MFG-FILE-02', ipAddress: '172.18.4.22', osVersion: 'Windows Server 2019', recoveryStatus: 'Recovered from backup' },
      { hostname: 'MFG-ERP-DB-01', ipAddress: '172.18.4.45', osVersion: 'Windows Server 2022', recoveryStatus: 'Contained' },
      { hostname: 'MFG-SCADA-HMI-03', ipAddress: '172.18.9.13', osVersion: 'Windows 10 IoT', recoveryStatus: 'Network blocked' },
      { hostname: 'MFG-PRINT-08', ipAddress: '172.18.12.8', osVersion: 'Windows 10', recoveryStatus: 'Reimaged' }
    ],
    paymentTrail: [],
    evidenceLinks: ['EV006'],
    timeline: [
      { action: 'Lateral movement stopped by firewall policy', timestamp: '2026-03-27T13:40:00.000Z' },
      { action: 'Impacted systems segmented', timestamp: '2026-03-27T15:20:00.000Z' },
      { action: 'Backup restoration validated', timestamp: '2026-03-28T09:00:00.000Z' }
    ]
  },
  {
    incidentId: 'RW-2026-004',
    ransomwareFamily: 'Royal',
    status: 'RESOLVED',
    discoveryDate: '2026-02-18T07:20:00.000Z',
    createdAt: '2026-02-18T07:20:00.000Z',
    walletAddresses: ['bc1q-demo-royal-006'],
    metadata: {
      severity: 'MEDIUM',
      targetedSectors: ['Education'],
      ransomNote: 'Shared drive encrypted. No evidence of payment after endpoint rebuild and backup restoration.',
      encryptionType: 'AES-128',
      demandAmount: 1.8,
      demandCurrency: 'BTC'
    },
    infectedSystems: [
      { hostname: 'UNI-LAB-12', ipAddress: '192.168.44.12', osVersion: 'Windows 10', recoveryStatus: 'Reimaged' }
    ],
    paymentTrail: [],
    evidenceLinks: ['EV007'],
    timeline: [
      { action: 'Malicious scheduled task removed', timestamp: '2026-02-18T10:10:00.000Z' },
      { action: 'Endpoint rebuilt', timestamp: '2026-02-18T16:15:00.000Z' },
      { action: 'Case resolved', timestamp: '2026-02-20T12:00:00.000Z' }
    ]
  },
  {
    incidentId: 'RW-2026-005',
    ransomwareFamily: 'Cl0p',
    status: 'ACTIVE',
    discoveryDate: '2026-01-29T20:45:00.000Z',
    createdAt: '2026-01-29T20:45:00.000Z',
    walletAddresses: ['bc1q-demo-clop-007', 'bc1q-demo-clop-008'],
    metadata: {
      severity: 'CRITICAL',
      targetedSectors: ['Government', 'Transportation'],
      ransomNote: 'Mass data theft claim involving procurement exports and employee identity documents.',
      encryptionType: 'Hybrid encryption',
      demandAmount: 9.9,
      demandCurrency: 'BTC'
    },
    infectedSystems: [
      { hostname: 'GOV-DOCS-01', ipAddress: '10.90.1.44', osVersion: 'Windows Server 2019', recoveryStatus: 'Isolated' },
      { hostname: 'GOV-MAIL-ARCHIVE', ipAddress: '10.90.6.21', osVersion: 'Windows Server 2016', recoveryStatus: 'Snapshot preserved' }
    ],
    paymentTrail: [
      { amount: 2.0, currency: 'BTC', transactionHash: 'demo-tx-clop-001' },
      { amount: 2.0, currency: 'BTC', transactionHash: 'demo-tx-clop-002' },
      { amount: 0.5, currency: 'BTC', transactionHash: 'demo-tx-clop-003' }
    ],
    evidenceLinks: ['EV008', 'EV009'],
    timeline: [
      { action: 'Data leak portal mention observed', timestamp: '2026-01-29T20:45:00.000Z' },
      { action: 'Wallet cluster tagged for monitoring', timestamp: '2026-01-30T04:25:00.000Z' },
      { action: 'Cross-agency evidence hold issued', timestamp: '2026-01-30T09:30:00.000Z' }
    ]
  },
  {
    incidentId: 'RW-2026-006',
    ransomwareFamily: 'Phobos',
    status: 'CLOSED',
    discoveryDate: '2026-01-09T06:35:00.000Z',
    createdAt: '2026-01-09T06:35:00.000Z',
    walletAddresses: ['bc1q-demo-phobos-009'],
    metadata: {
      severity: 'LOW',
      targetedSectors: ['Retail'],
      ransomNote: 'Single point-of-sale back office host encrypted after weak RDP credential reuse.',
      encryptionType: 'AES-256',
      demandAmount: 0.42,
      demandCurrency: 'BTC'
    },
    infectedSystems: [
      { hostname: 'STORE-BACKOFFICE-01', ipAddress: '192.168.7.24', osVersion: 'Windows 10', recoveryStatus: 'Closed' }
    ],
    paymentTrail: [],
    evidenceLinks: ['EV010'],
    timeline: [
      { action: 'RDP exposure confirmed', timestamp: '2026-01-09T07:10:00.000Z' },
      { action: 'Host restored from image', timestamp: '2026-01-09T15:30:00.000Z' },
      { action: 'Case closed after password reset audit', timestamp: '2026-01-11T11:00:00.000Z' }
    ]
  }
]

export function loadRansomwareIncidentsWithDemoData() {
  const savedIncidents = JSON.parse(localStorage.getItem('ransomwareIncidents') || '[]')
  const existingIds = new Set(savedIncidents.map((incident) => incident.incidentId))
  const missingDemoIncidents = ransomwareDemoIncidents.filter((incident) => !existingIds.has(incident.incidentId))
  const incidents = [...savedIncidents, ...missingDemoIncidents]

  if (missingDemoIncidents.length > 0) {
    localStorage.setItem('ransomwareIncidents', JSON.stringify(incidents))
  }

  return incidents
}
