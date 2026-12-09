// SPDX-License-Identifier: AGPL-3.0-only
// The civilization view's buildings: which Industry Landscape use cases each building holds
// (from the 3D Industry Landscape plan's appendix) and which World scenes it opens.
// Prototype data: the Hub version reads it from the world_scenes and world_scene_objects sources.

export type BuildingShape =
  | 'classic'
  | 'vault'
  | 'tower'
  | 'datacenter'
  | 'dome'
  | 'hospital'
  | 'shop'
  | 'office'
  | 'street'
  | 'factory'
  | 'house'
  | 'cinema'
  | 'gate'
  | 'mast'
  | 'plant'
  | 'station'
  | 'campus'
  | 'water'
  | 'pqc'

export interface CityBuilding {
  id: string
  name: string
  shape: BuildingShape
  color: string
  x: number
  z: number
  /** World scene ids opened from this building (control rooms, the data centre, the team rooms). */
  rooms: string[]
  useCaseIds: string[]
}

export const CITY_BUILDINGS: CityBuilding[] = [
  {
    id: 'bank',
    name: 'Bank',
    shape: 'classic',
    color: '#2f6f9f',
    x: -28,
    z: -27,
    rooms: ['control-finance'],
    useCaseIds: [
      'fin-customer-authentication',
      'fin-customer',
      'fin-hsm',
      'fin-archives',
      'fin-open-banking',
      'fin-payments-readiness',
      'fin-instant-payments',
    ],
  },
  {
    id: 'digital-asset-exchange-custody-vault',
    name: 'Digital-asset exchange & custody vault',
    shape: 'vault',
    color: '#b8862b',
    x: -14,
    z: -27,
    rooms: ['control-digital-asset-custody'],
    useCaseIds: [
      'crypto-algorand-signing',
      'crypto-arbitrum-anytrust',
      'crypto-avalanche-signing',
      'crypto-avalanche-icm',
      'crypto-bip324-p2p-transport',
      'crypto-bitcoin-p2mr',
      'crypto-cardano-consensus',
      'crypto-cardano-signing',
      'crypto-cosmos-signing',
      'crypto-defi-bridge',
      'crypto-defi-multisig',
      'crypto-defi-oracle',
      'crypto-custody',
      'crypto-mpc-threshold-custody',
      'crypto-polkadot-signing',
      'crypto-solana-signing',
      'crypto-tx-signing',
      'crypto-consensus',
      'crypto-zk-kzg-commitments',
    ],
  },
  {
    id: 'office-tower-every-organisation',
    name: 'Office tower (every organisation)',
    shape: 'tower',
    color: '#5b6b7a',
    x: 0,
    z: -27,
    rooms: ['control-shared-security'],
    useCaseIds: [
      'cross-crypto-inventory',
      'cross-dnssec',
      'cross-data-at-rest-fde',
      'cross-database-storage',
      'cross-email',
      'cross-pki',
      'cross-openpgp',
      'cross-vpn',
      'cross-secure-messaging',
      'cross-code-signing',
      'cross-web-tls',
      'cross-web-tls-authentication',
      'telecom-wifi-wpa3-dpp',
    ],
  },
  {
    id: 'data-centre',
    name: 'Data centre',
    shape: 'datacenter',
    color: '#3a7d6b',
    x: 14,
    z: -27,
    rooms: ['data-center', 'control-cloud', 'control-hsm'],
    useCaseIds: [
      'cloud-backup',
      'cloud-hsm-roots',
      'cloud-kms',
      'cloud-confidential-attestation',
      'cloud-tenant-tls',
      'hsm-certified-product',
      'hsm-entropy',
      'hsm-api',
      'hsm-keygen',
      'hsm-root-of-trust-controller',
      'hsm-roots',
    ],
  },
  {
    id: 'government-defence-building',
    name: 'Government & defence building',
    shape: 'dome',
    color: '#6b5a8e',
    x: 28,
    z: -27,
    rooms: ['control-government-defense'],
    useCaseIds: [
      'gov-procurement',
      'gov-classified',
      'gov-dib-contractors',
      'gov-fpki',
      'gov-federal-civilian',
      'gov-nss-product-evaluation',
      'gov-nss-authentication',
      'gov-nss-firmware',
      'gov-nss',
      'gov-piv-credentials',
    ],
  },
  {
    id: 'hospital-pharmacy',
    name: 'Hospital & pharmacy',
    shape: 'hospital',
    color: '#c0504d',
    x: -28,
    z: -12,
    rooms: ['control-healthcare-pharma'],
    useCaseIds: [
      'hlth-clinician-identity',
      'hlth-dicom-tls',
      'hlth-ehr-authentication',
      'hlth-ehr',
      'hlth-implants',
      'hlth-medical-iot-wpa-enterprise',
      'hlth-devices',
      'hlth-supply',
      'hlth-us-epcs-prescribing',
    ],
  },
  {
    id: 'shop-till-card',
    name: 'Shop till & card',
    shape: 'shop',
    color: '#d08a3a',
    x: -14,
    z: -12,
    rooms: ['control-retail', 'control-payment-card'],
    useCaseIds: [
      'pci-emv',
      'pci-pboc-cards',
      'pci-ecommerce',
      'pci-tokenization-3ds',
      'pci-terminals',
      'retail-digital-wallet',
      'retail-checkout',
      'retail-pin-keys',
    ],
  },
  {
    id: 'software-company',
    name: 'Software company',
    shape: 'office',
    color: '#4f81bd',
    x: 0,
    z: -12,
    rooms: ['control-software-release'],
    useCaseIds: [
      'it-ssh',
      'it-composite-certs',
      'it-libraries-signatures',
      'it-libraries',
      'it-kerberos',
      'it-identity',
      'it-supplychain',
      'it-webpki',
    ],
  },
  {
    id: 'street-car',
    name: 'Street & car',
    shape: 'street',
    color: '#7a8c99',
    x: 14,
    z: -12,
    rooms: ['control-automotive'],
    useCaseIds: [
      'auto-tachograph',
      'auto-secure-boot',
      'auto-ev-charging',
      'auto-invehicle',
      'auto-digital-key',
      'auto-telematics-authentication',
      'auto-telematics',
      'auto-v2x',
    ],
  },
  {
    id: 'chip-factory',
    name: 'Chip factory',
    shape: 'factory',
    color: '#8064a2',
    x: 28,
    z: -12,
    rooms: ['control-semiconductor'],
    useCaseIds: [
      'semis-security-ic-certification',
      'semi-mobile-hardware-keystores',
      'hsm-security-controller-pqc',
      'semis-payment-card-chip',
      'semi-silicon-rot',
      'semis-tpm',
      'semis-euicc',
    ],
  },
  {
    id: 'smart-home-factory-floor',
    name: 'Smart home & factory floor',
    shape: 'house',
    color: '#9bbb59',
    x: -28,
    z: 12,
    rooms: ['control-iot-fleet'],
    useCaseIds: [
      'iot-bluetooth-le-pairing',
      'iot-provisioning',
      'iot-firmware',
      'iot-industrial',
      'iot-matter-session-setup',
      'iot-matter-attestation',
      'iot-esim-provisioning',
    ],
  },
  {
    id: 'cinema-broadcaster',
    name: 'Cinema & broadcaster',
    shape: 'cinema',
    color: '#c55a9a',
    x: -14,
    z: 12,
    rooms: ['control-media'],
    useCaseIds: [
      'media-broadcast',
      'media-drm',
      'media-content-provenance',
      'media-dci-cinema-kdm',
      'media-hdcp2-content-protection',
      'media-streaming',
    ],
  },
  {
    id: 'passport-office-border-gate',
    name: 'Passport office & border gate',
    shape: 'gate',
    color: '#4bacc6',
    x: 0,
    z: 12,
    rooms: ['control-government-id'],
    useCaseIds: [
      'id-eudi-wallet',
      'id-mobile-driving-licence',
      'id-national-eid',
      'id-emrtd-passport',
      'leg-wallet',
    ],
  },
  {
    id: 'telecom-mast-exchange',
    name: 'Telecom mast & exchange',
    shape: 'mast',
    color: '#2e8b8b',
    x: 14,
    z: 12,
    rooms: ['control-telecom', 'control-space'],
    useCaseIds: [
      'telco-air-interface',
      'telecom-stir-shaken',
      'telco-subscriber',
      'telco-certs',
      'telco-suci',
    ],
  },
  {
    id: 'insurance-office',
    name: 'Insurance office',
    shape: 'office',
    color: '#a67c52',
    x: 28,
    z: 12,
    rooms: ['control-insurance'],
    useCaseIds: [
      'ins-cyber-underwriting',
      'ins-policyholder-data',
      'ins-policyholder-data-authentication',
      'ins-regulator-crypto-expectations',
    ],
  },
  {
    id: 'notary-law-office',
    name: 'Notary & law office',
    shape: 'classic',
    color: '#7f6f5f',
    x: -28,
    z: 27,
    rooms: ['control-notary'],
    useCaseIds: ['leg-icp-brasil', 'leg-pdf-signing', 'leg-qes', 'leg-timestamp'],
  },
  {
    id: 'power-plant-substation',
    name: 'Power plant & substation',
    shape: 'plant',
    color: '#e0a030',
    x: -14,
    z: 27,
    rooms: ['control-utility', 'control-nuclear', 'control-pipeline'],
    useCaseIds: ['energy-der-ev-charging', 'energy-nuclear', 'energy-scada', 'energy-ami'],
  },
  {
    id: 'train-station-railway',
    name: 'Train station & railway',
    shape: 'station',
    color: '#557a95',
    x: 0,
    z: 27,
    rooms: ['control-rail', 'control-logistics', 'control-air-traffic'],
    useCaseIds: ['transit-fare-cards-desfire-calypso', 'rail-ptc', 'rail-frmcs', 'rail-etcs'],
  },
  {
    id: 'university-campus',
    name: 'University campus',
    shape: 'campus',
    color: '#6a8f3a',
    x: 14,
    z: 27,
    rooms: ['control-education'],
    useCaseIds: ['edu-credentials', 'edu-federation', 'edu-research-data', 'edu-sis'],
  },
  {
    id: 'water-treatment-plant-dam',
    name: 'Water treatment plant & dam',
    shape: 'water',
    color: '#3f8fc0',
    x: 28,
    z: 27,
    rooms: ['control-water'],
    useCaseIds: ['water-dams', 'water-scada', 'water-ami'],
  },
]

/** The PQC team's building, in the city's central square. */
export const PQC_TODAY_TOWER: CityBuilding = {
  id: 'pqc-today',
  name: 'PQC Today',
  shape: 'pqc',
  color: '#0b5f6f',
  x: 0,
  z: 0,
  rooms: [
    'persona-executive',
    'persona-cert-engineer',
    'persona-developer',
    'persona-ops',
    'persona-researcher',
    'persona-architect',
    'persona-grc',
    'persona-curious',
  ],
  useCaseIds: [],
}
