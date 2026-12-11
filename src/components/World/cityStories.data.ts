// SPDX-License-Identifier: AGPL-3.0-only
// The picture stories. Each retells what a documented record states: `recordId` is a Threats record
// or a Library record, and the use case names the algorithms involved. The setting and the people
// are illustrative; numbers, sums and consequences only come from the record.
import type { CityStory } from './cityStories'

export const CITY_STORIES: Omit<CityStory, 'quantumAttack'>[] = [
  {
    id: 'power',
    title: 'Forged commands take over substation equipment',
    kind: 'quantum',
    buildingId: 'power-plant-substation',
    recordId: 'CROS-002',
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a grid control approval.',
    gain: {
      actor: 'Saboteur',
      gain: 'They control grid equipment and can damage it or put people at risk.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The neighborhood has power',
        text: 'Homes and streetlights are lit during normal service.',
        image: 'power-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A forged command is accepted',
        text: 'A forged control command is accepted as genuine.',
        image: 'power-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker controls the substation',
        text: 'The attacker takes effective control of substation equipment through forged messages.',
        image: 'power-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Equipment and people are at risk',
        text: "With that control, the attacker can damage the systems it runs or threaten people's safety.",
        image: 'power-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Operators separate the control network from the rest, use quantum-resistant algorithms where appropriate, and plan the change into equipment upgrade cycles.',
        role: 'ops',
        lesson: 'ot-pqc',
        image: 'power-fix.webp',
      },
    ],
  },
  {
    id: 'bitcoin',
    title: 'The company treasury signs a payment nobody approved',
    kind: 'quantum',
    useCaseId: 'crypto-tx-signing',
    recordId: 'CROS-008',
    cause:
      "A future quantum computer recovers a wallet's private key from its exposed public key, letting the attacker sign a transfer nobody approved.",
    gain: {
      actor: 'Criminal group',
      gain: 'They empty the treasury, and can do the same to any wallet whose public key is exposed.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The wallet shows its balance',
        text: 'The company keeps funds in its treasury wallet.',
        image: 'bitcoin-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A transfer nobody approved is accepted',
        text: 'A sufficiently capable quantum computer works out the private key from the exposed public key. The network accepts a forged signature on a transfer nobody approved.',
        image: 'bitcoin-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker signs the balance over',
        text: 'With the recovered key, the attacker signs the whole balance over to their own address.',
        image: 'bitcoin-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The wallet balance is drained',
        text: 'The unauthorised transfer is confirmed. Any other wallet whose public key has been exposed is open to the same theft.',
        image: 'bitcoin-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: "Quantum-resistant signatures are added alongside the existing ones, starting with NIST's approved algorithms, and new systems are built so the algorithm can be changed.",
        role: 'architect',
        lesson: 'digital-assets',
        image: 'bitcoin-fix.webp',
      },
    ],
  },
  {
    id: 'scada',
    title: 'False controller software reaches the substations',
    kind: 'quantum',
    useCaseId: 'energy-scada',
    recordId: 'CROS-008',
    cause:
      "A future quantum computer recovers the maker's private key, letting the attacker forge software that substation controllers accept.",
    gain: {
      actor: 'Saboteur',
      gain: "They can put their own software on every controller that trusts the maker's key.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The controllers run signed software',
        text: "The utility's substation controllers run the maker's signed software, and power flows.",
        image: 'scada-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Unreleased software is accepted',
        text: 'Substation controllers accept software that the maker never released.',
        image: 'scada-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker signs as the maker',
        text: 'With the recovered key, the attacker signs altered controller software as the maker. Every substation unit that trusts that key will accept it.',
        image: 'scada-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The controllers cannot be trusted',
        text: 'The operator cannot trust any controller that relies on that key, in the substations that keep power flowing.',
        image: 'scada-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The maker signs controller software with a quantum-resistant algorithm added beside the existing one.',
        role: 'developer',
        lesson: 'ot-pqc',
        image: 'scada-fix.webp',
      },
    ],
  },
  {
    id: 'ami',
    title: 'False meters report to the grid',
    kind: 'quantum',
    useCaseId: 'energy-ami',
    recordId: 'Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr',
    cause:
      "A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a smart meter's identity and readings.",
    gain: {
      actor: 'Fraudster',
      gain: 'They feed false data into the utility.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The meter reading is accepted',
        text: 'The utility accepts a reading from the authenticated smart meter and bills from it.',
        image: 'ami-normal.webp',
      },
      {
        phase: 'breach',
        title: 'False meters are accepted',
        text: 'The utility accepts readings from devices that only claim to be its meters.',
        image: 'ami-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker poses as meters',
        text: "With forged certificates, the attacker poses as meters and sends false readings into the utility's system.",
        image: 'ami-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The meter data cannot be trusted',
        text: 'The operator can no longer trust its meter data.',
        image: 'ami-impact.webp',
      },
    ],
  },
  {
    id: 'charging',
    title: 'EV charging infrastructure and OCPP',
    kind: 'quantum',
    useCaseId: 'auto-ev-charging',
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker pose as a legitimate charging station.',
    gain: {
      actor: 'Competitor',
      gain: 'They force a rival charging station offline and push stranded drivers to other networks.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The charge starts',
        text: "The charging station and its management system establish trust. The driver's requested session starts.",
        image: 'charging-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A false station identity is accepted',
        text: 'An impostor passes as the charging station. When the two identities clash, the operator suspends the station.',
        image: 'charging-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Fake charger knocks rival station offline',
        text: 'The attacker connects with a forged station certificate so the network sees two conflicting chargers. Operators shut the real post down, sending drivers elsewhere to charge.',
        image: 'charging-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The driver cannot start a charge',
        text: 'The isolated charger is unavailable. A driver has to use another station.',
        image: 'charging-impact.webp',
      },
    ],
  },
  {
    id: 'medical_device',
    title: "Bedside monitors accept an attacker's firmware",
    kind: 'quantum',
    useCaseId: 'hlth-devices',
    recordId: 'CROS-008',
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker sign unapproved bedside-monitor firmware.',
    gain: {
      actor: 'Saboteur',
      gain: "They can put their firmware on every device that trusts the maker's key.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The approved firmware checks out',
        text: 'A service laptop checks the approved firmware image for the bedside monitor.',
        image: 'medical_device-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Unreleased firmware is accepted',
        text: 'Bedside monitors accept firmware that the maker never released.',
        image: 'medical_device-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker signs as the maker',
        text: 'With the recovered key, the attacker signs altered firmware as the maker. Every monitor that trusts that key will accept it, in every hospital that uses the model.',
        image: 'medical_device-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The monitors cannot be trusted',
        text: "Bedside monitors that trust the maker's key can no longer be trusted.",
        image: 'medical_device-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Monitor firmware is signed with ML-DSA or LMS.',
        role: 'cert-engineer',
        lesson: 'healthcare-pqc',
      },
    ],
  },
  {
    id: 'vehicle_update',
    title: 'A forged update reaches every car of one model',
    kind: 'quantum',
    useCaseId: 'auto-secure-boot',
    recordId: 'Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr',
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a signed vehicle firmware update.',
    gain: {
      actor: 'Insider',
      gain: 'They put their own software into the control units of vehicles that trust the key.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The approved update checks out',
        text: 'The update monitor shows the approved firmware and verified startup for the parked vehicle.',
        image: 'vehicle_update-normal.webp',
      },
      {
        phase: 'breach',
        title: 'An unreleased update is accepted',
        text: 'Cars accept a software update that the maker never released.',
        image: 'vehicle_update-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker publishes altered firmware',
        text: "With the recovered signing key, the attacker publishes altered firmware that the vehicles' own check accepts.",
        image: 'vehicle_update-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The control units cannot be trusted',
        text: 'Control units in the cars that took it cannot be trusted.',
        image: 'vehicle_update-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Vehicle firmware is signed with ML-DSA or LMS.',
        role: 'cert-engineer',
        lesson: 'automotive-pqc',
        image: 'vehicle_update-fix.webp',
      },
    ],
  },
  {
    id: 'iot_firmware',
    title: 'Every sensor of one make takes false firmware',
    kind: 'quantum',
    useCaseId: 'iot-firmware',
    recordId: 'CROS-008',
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker sign an unauthorized sensor firmware package.',
    gain: {
      actor: 'Criminal group',
      gain: "They take control of every sensor that trusts the maker's key.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The sensors accept an approved update',
        text: 'The warehouse sensors accept an authenticated manifest and its corresponding approved image. Their readings reach the console.',
        image: 'iot_firmware-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Unreleased firmware is accepted',
        text: 'Sensors of this make accept a firmware package that the maker never released.',
        image: 'iot_firmware-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker signs altered firmware',
        text: 'The attacker signs altered firmware with the recovered key. Every sensor that trusts the maker takes it as genuine, across all the sites that use them.',
        image: 'iot_firmware-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The sensors cannot be trusted',
        text: "Sensors that trust the maker's key can no longer be trusted.",
        image: 'iot_firmware-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Sensor firmware is signed with ML-DSA or LMS.',
        role: 'cert-engineer',
        lesson: 'iot-pqc',
        image: 'iot_firmware-fix.webp',
      },
    ],
  },
  {
    id: 'national_eid',
    title: 'False identity cards pass the checks',
    kind: 'quantum',
    useCaseId: 'id-national-eid',
    recordId: 'Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr',
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker forge a valid electronic identity credential.',
    gain: {
      actor: 'Fraudster',
      gain: 'They pass as other people wherever the card is trusted, for identity fraud and to get round entry restrictions.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The identity card is verified',
        text: 'The public-service counter recognizes the authentic eID card and lets the request proceed.',
        image: 'national_eid-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A forged card passes the check',
        text: 'A forged electronic identity card passes the automated check.',
        image: 'national_eid-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attackers make identity cards',
        text: 'With the recovered signing key, the group makes identity cards that every system trusting that issuer accepts.',
        image: 'national_eid-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Counterfeit cards keep passing',
        text: 'Counterfeit identity cards pass the automated checks that trust the issuer.',
        image: 'national_eid-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Identity cards move to ML-DSA signatures and ML-KEM key exchange.',
        role: 'architect',
        lesson: 'digital-id',
      },
    ],
  },
  {
    id: 'qualified_signature',
    title: 'Altered contracts and rulings look genuine',
    kind: 'quantum',
    useCaseId: 'leg-qes',
    recordId: 'Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr',
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker forge a binding signature on an altered contract.',
    gain: {
      actor: 'Insider',
      gain: 'They change contracts, invoices or rulings so that they still look authentic.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The signature and terms match',
        text: 'The signing desk verifies the signer and the agreed contract terms.',
        image: 'qualified_signature-normal.webp',
      },
      {
        phase: 'breach',
        title: 'An altered document checks out',
        text: 'An altered document carries a signature that checks out.',
        image: 'qualified_signature-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker signs as the real signer',
        text: 'With the recovered key, the attacker changes contracts and signs them as the real signer.',
        image: 'qualified_signature-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Documents resting on it can be altered',
        text: 'Any document that rests on that signature can be tampered with while still appearing authentic.',
        image: 'qualified_signature-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Binding signatures move to ML-DSA, SLH-DSA or hash-based signatures.',
        role: 'grc',
        lesson: 'trust-services-pqc',
        image: 'qualified_signature-fix.webp',
      },
    ],
  },
  {
    id: 'ehr_exchange',
    title: 'Years of patient records are read',
    kind: 'quantum',
    useCaseId: 'hlth-ehr',
    recordId: 'CISA-Insight-PQC-Critical-Infrastructure-2022',
    cause:
      'A future quantum computer recovers the private keys of recorded exchanges, letting the attacker decrypt patient records captured years ago.',
    gain: {
      actor: 'State intelligence service',
      gain: 'They hold the private health histories of the patients whose records were captured.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The referral travels protected',
        text: 'The clinic sends a protected referral to the hospital over an authenticated exchange.',
        image: 'ehr_exchange-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Old records become readable',
        text: 'Patient records recorded in transit years ago become readable.',
        image: 'ehr_exchange-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The recorded traffic is opened',
        text: 'The group works through the traffic it captured and opens referrals and records, still private after all those years.',
        image: 'ehr_exchange-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The health history is exposed',
        text: 'Patients whose records crossed that link have their health history exposed, and it cannot be taken back.',
        image: 'ehr_exchange-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The exchange moves to ML-KEM key exchange.',
        role: 'ops',
        lesson: 'healthcare-pqc',
      },
    ],
  },
  {
    id: 'cloud_backup',
    title: 'Years of backups are opened',
    kind: 'quantum',
    useCaseId: 'cloud-backup',
    recordId: 'CLOUD-001',
    cause:
      'A future quantum computer recovers the private key from a recorded backup transfer, letting the attacker decrypt the captured archive.',
    gain: {
      actor: 'Criminal group',
      gain: 'They hold private records taken from the backups.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The backup reaches the offsite vault',
        text: 'An authenticated backup transfer carries a sealed archive to offsite recovery storage.',
        image: 'cloud_backup-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Copied transfers become readable',
        text: 'Backup transfers copied in transit years ago become readable.',
        image: 'cloud_backup-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The stored archives are opened',
        text: 'The group works through its stored copies, recovering the keys transfer by transfer, and opens the archives inside.',
        image: 'cloud_backup-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The backups may be exposed',
        text: 'The company learns that the backups carried over that link may be exposed. What was copied cannot be taken back.',
        image: 'cloud_backup-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Backup keys are re-wrapped with ML-KEM-derived keys, with AES-256 for the data.',
        role: 'ops',
        lesson: 'kms-pqc',
        image: 'cloud_backup-fix.webp',
      },
    ],
  },
  {
    id: 'bank_archive',
    title: 'Years of bank records become readable',
    kind: 'quantum',
    useCaseId: 'fin-archives',
    recordId: 'APRA-McCarthy-Hockey-AFIA-Risk-Summit-2026-Remarks',
    cause:
      'A future quantum computer recovers the keys of recorded transfers, letting the attacker decrypt years of customer records.',
    gain: {
      actor: 'State intelligence service',
      gain: 'They hold years of sensitive financial and personal information.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The records go to the archive',
        text: 'A protected transfer carries long-lived customer records to the archive.',
        image: 'bank_archive-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Recorded transfers become readable',
        text: 'Customer records from archive transfers recorded long ago become readable, and they are still sensitive.',
        image: 'bank_archive-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attackers unpack the records',
        text: 'The attackers work through the stored transfers, recovering the keys one by one, and unpack years of customer records.',
        image: 'bank_archive-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The information cannot be recalled',
        text: "Years of customers' financial and personal information could be read, and it cannot be recalled.",
        image: 'bank_archive-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Archive transfers move to ML-KEM key exchange.',
        role: 'architect',
        lesson: 'tls-basics',
      },
    ],
  },
  {
    id: 'passport_gate',
    title: 'Forged passports from one issuer pass the gates',
    kind: 'quantum',
    useCaseId: 'id-emrtd-passport',
    recordId: 'ICAO-TAG-TRIP-5-WP-18',
    cause:
      'A future quantum computer recovers the ECDSA signing private key, letting the attacker forge a passport chip record that passes the automated gate.',
    gain: {
      actor: 'State intelligence service',
      gain: 'They move people across borders under false identities.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The passport is verified',
        text: 'The e-gate verifies the issuing signature and the document can proceed through the automated lane.',
        image: 'passport_gate-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A forged chip record passes',
        text: 'A forged chip record passes the automated gate.',
        image: 'passport_gate-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The group signs passport chips',
        text: "With the issuer's signing key, the group signs passport chips that automated gates anywhere accept.",
        image: 'passport_gate-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The chips have to be doubted',
        text: 'Every passport chip signed by that issuer has to be doubted, and gates cannot tell which are false.',
        image: 'passport_gate-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Passport signing moves to post-quantum signatures such as ML-DSA or SLH-DSA.',
        role: 'architect',
        lesson: 'digital-id',
        image: 'passport_gate-fix.webp',
      },
    ],
  },
  {
    id: 'emv_card',
    title: 'Counterfeit cards pass at offline terminals',
    kind: 'quantum',
    useCaseId: 'pci-emv',
    recordId: 'Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr',
    cause:
      'A future quantum computer recovers the RSA private key used for offline card checks, letting the attacker make a counterfeit chip card.',
    gain: {
      actor: 'Fraudster',
      gain: 'They take goods and services with counterfeit cards wherever cards are checked offline.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The card passes the local check',
        text: 'The chip card passes the local authenticity check. The sale still has a separate authorization decision.',
        image: 'emv_card-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A counterfeit card passes',
        text: 'A counterfeit card passes the offline check undetected.',
        image: 'emv_card-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The criminals make cards',
        text: 'The criminals use the recovered key to make cards that offline terminals accept as genuine.',
        image: 'emv_card-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Goods are handed over first',
        text: 'Shops and transport systems that check cards offline hand over goods and rides before anyone can tell.',
        image: 'emv_card-impact.webp',
      },
    ],
  },
  {
    id: 'v2x',
    title: 'Cars believe forged road warnings',
    kind: 'quantum',
    useCaseId: 'auto-v2x',
    recordId: 'AUTO-001',
    cause:
      'A future quantum computer recovers the private key behind road messages, letting the attacker forge warnings and pose as a trusted sender.',
    gain: {
      actor: 'Saboteur',
      gain: 'They make cars act on false warnings and destroy trust in the system.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The road warning is verified',
        text: 'Cars receive signed road warnings and show them to their drivers.',
        image: 'v2x-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A forged warning is accepted',
        text: 'Cars across the area accept signed warnings that no road authority ever sent.',
        image: 'v2x-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker sends false warnings',
        text: 'With the recovered signing key, the attacker sends forged hazard warnings that cars treat as genuine.',
        image: 'v2x-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The warning system has to be set aside',
        text: "Cars can no longer trust each other's messages or the road side's, so the whole warning system has to be set aside.",
        image: 'v2x-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Road messages move from ECDSA to a quantum-safe signature of equal strength; which one is not yet settled.',
        role: 'architect',
        lesson: 'automotive-pqc',
      },
    ],
  },
  {
    id: 'dnssec',
    title: "A bank's address leads to the attacker",
    kind: 'quantum',
    useCaseId: 'cross-dnssec',
    recordId: 'arXiv-2603-28728',
    cause:
      'A future quantum computer recovers the zone-signing RSA or ECDSA private key from its published public key, letting the attacker sign altered DNS answers.',
    gain: {
      actor: 'Criminal group',
      gain: 'They receive the visitors meant for the bank.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The address is verified',
        text: 'People everywhere reach their bank at its real address after the resolver checks the signed DNS records.',
        image: 'dnssec-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A false answer is accepted',
        text: "A signed but false answer for the bank's domain is accepted.",
        image: 'dnssec-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The group signs its own answers',
        text: "With the recovered zone key, the group signs its own answers for the bank's domain. Customers who look the bank up connect to the attacker's address.",
        image: 'dnssec-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Customers reach the attacker',
        text: 'People who believe they are at their bank are connected to the attacker instead, and the signature check does not warn them.',
        image: 'dnssec-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The domain is signed with a post-quantum signature such as ML-DSA or SLH-DSA, beside the traditional one during the change.',
        role: 'ops',
        lesson: 'dnssec-pqc',
        image: 'dnssec-fix.webp',
      },
    ],
  },
  {
    id: 'cloud_kms',
    title: "One broken wrapping key opens a tenant's data",
    kind: 'quantum',
    useCaseId: 'cloud-kms',
    recordId: 'CSA-PQ-Key-Management-Root-2026',
    cause:
      'A future quantum computer recovers the RSA private key used for key wrapping, letting the attacker unwrap a captured encryption key.',
    gain: {
      actor: 'State intelligence service',
      gain: 'They reach the keys below and the data they protect.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The tenant submits a sealed key',
        text: 'The tenant submits sealed key material for an authorized import.',
        image: 'cloud_kms-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A captured key can be unwrapped',
        text: 'A wrapped encryption key captured earlier can now be unwrapped, unlocking any captured data it protects.',
        image: 'cloud_kms-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The wrapping key is recovered',
        text: "Analysts recover the wrapping key from a previously captured cloud import and extract the tenant's own key.",
        image: 'cloud_kms-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The data below it is open',
        text: 'Everything encrypted under the keys below it is open.',
        image: 'cloud_kms-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Key imports use ML-KEM for key exchange, with ML-DSA for signatures.',
        role: 'architect',
        lesson: 'kms-pqc',
      },
    ],
  },
  {
    id: 'secure_mail',
    title: 'Years of encrypted email are read',
    kind: 'quantum',
    useCaseId: 'cross-email',
    recordId: 'NIST IR 8547',
    cause:
      "A future quantum computer recovers the recipient's RSA private key from their public key, letting the attacker decrypt a captured email and its attachment.",
    gain: {
      actor: 'Competitor',
      gain: 'They read the confidential mail protected by that key.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The email travels protected',
        text: 'The recipient recognizes the verified sender and the attachment is protected in transit.',
        image: 'secure_mail-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A captured email becomes readable',
        text: 'An email and its attachment, captured earlier, become readable.',
        image: 'secure_mail-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker opens stored mail',
        text: 'The attacker keeps the encrypted mail captured earlier and, with the key, opens it.',
        image: 'secure_mail-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Years of mail are exposed',
        text: 'Confidential messages and attachments sent earlier are exposed.',
        image: 'secure_mail-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Email uses ML-KEM for key exchange and ML-DSA for signatures.',
        role: 'ops',
        lesson: 'email-signing',
        image: 'secure_mail-fix.webp',
      },
    ],
  },
  {
    id: 'signed_code',
    title: "A publisher's signature installs the attacker's software everywhere",
    kind: 'quantum',
    useCaseId: 'cross-code-signing',
    recordId: 'CROS-008',
    cause:
      'A future quantum computer recovers the RSA private key of a software publisher, letting the attacker sign a fake release.',
    gain: {
      actor: 'Criminal group',
      gain: 'They put their own software on every machine that trusts the publisher.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The signed release checks out',
        text: 'The distribution team verifies the signed software and the recorded release evidence.',
        image: 'signed_code-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A fake release passes the check',
        text: 'A fake release passes the signature check on every machine that trusts this publisher.',
        image: 'signed_code-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The group signs a tampered build',
        text: 'The group signs a tampered build with the recovered key, so update systems everywhere treat it as an official release and install it on their own.',
        image: 'signed_code-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Machines install the forged software',
        text: "Machines that trust the publisher's signature accept and install the forged software.",
        image: 'signed_code-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The publisher signs releases with ML-DSA, SLH-DSA or LMS.',
        role: 'developer',
        lesson: 'code-signing',
        image: 'signed_code-fix.webp',
      },
    ],
  },
  {
    id: 'tpm_attest',
    title: 'False firmware for the security chip',
    kind: 'quantum',
    useCaseId: 'semis-tpm',
    recordId: 'HSM-003',
    cause:
      "A future quantum computer recovers the maker's signing key, letting the attacker forge firmware that the security chip accepts.",
    gain: {
      actor: 'Competitor',
      gain: 'They control the firmware of security chips that take the update.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The chip takes signed updates',
        text: 'The security chip in my laptop takes firmware updates signed by its maker.',
        image: 'tpm_attest-normal.webp',
      },
      {
        phase: 'breach',
        title: 'An update the maker never signed passes',
        text: 'The security chip accepts a firmware update its maker never signed.',
        image: 'tpm_attest-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker publishes altered firmware',
        text: 'With the recovered signing key, the attacker publishes altered firmware that every chip of that make will accept.',
        image: 'tpm_attest-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The chips cannot be trusted',
        text: 'Keys and other security properties held by those chips can no longer be trusted, on every machine that took the update.',
        image: 'tpm_attest-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Firmware updates are signed with a post-quantum signature, and private keys travel over post-quantum key exchange.',
        role: 'cert-engineer',
        lesson: 'hsm-pqc',
      },
    ],
  },
  {
    id: 'diploma',
    title: 'A forged degree passes the check',
    kind: 'quantum',
    useCaseId: 'edu-credentials',
    citedSource: {
      url: 'https://w3c.github.io/vc-forgery-defense/',
      savedOn: '2026-12-10',
    },
    cause:
      'A powerful quantum computer breaks the signature that secures a digital degree, so a forged one can pass the signature check.',
    gain: {
      actor: 'Forger',
      gain: 'Credentials that pass signature verification alone.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'My degree is signed',
        text: 'A university issues a degree as a digital credential protected by a digital signature.',
        image: 'diploma-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The signature can be broken',
        text: 'A powerful quantum computer could break the digital signatures that secure those credentials.',
        image: 'diploma-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Credentials are forged',
        text: 'The attacker then forges credentials.',
        image: 'diploma-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The check cannot tell',
        text: 'The signature check alone cannot tell the fakes from genuine degrees.',
        image: 'diploma-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'A list of issued credentials can be signed with a quantum-resistant signature.',
        role: 'developer',
        lesson: 'digital-id',
        image: 'diploma-fix.webp',
      },
    ],
  },
  {
    id: 'software_supplychain',
    title: "A genuine signed update lets attackers into customers' networks",
    kind: 'other',
    useCaseId: 'it-supplychain',
    recordId: 'CISA-AA20-352A',
    cause:
      "The cryptography holds, but an attacker puts code into an update before the maker's genuine key signs it.",
    gain: {
      actor: 'Saboteur',
      gain: 'They get a way into the networks of organisations that install the update.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The update carries a genuine signature',
        text: "Customers install the maker's updates because each one carries its genuine signature.",
        image: 'software_supplychain-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The signed update already holds bad code',
        text: "The maker's genuine key signs an update that already contains the attacker's code, and every check passes.",
        image: 'software_supplychain-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Code goes in before signing',
        text: 'The attacker slips code into the update before it is signed, and the release system signs it as usual.',
        image: 'software_supplychain-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Customers have installed it',
        text: 'Customers have installed it. In the real SolarWinds case, the company said in a public filing that fewer than 18,000 customers may have had it.',
        image: 'software_supplychain-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Signing is not enough here. The build platform is hardened and records where each release came from, with the signing secret kept away from the build steps.',
        role: 'developer',
        lesson: 'code-signing',
        image: 'software_supplychain-fix.webp',
      },
    ],
  },
  {
    id: 'instant_payment',
    title: 'Payments the bank never meant to send',
    kind: 'other',
    useCaseId: 'fin-instant-payments',
    citedSource: {
      url: 'https://repository.gatech.edu/server/api/core/bitstreams/df3d1c19-47be-4738-a855-9c049b709d52/content',
      savedOn: '2026-12-10',
    },
    cause:
      "The cryptography holds, but attackers inside the bank's own network send payment instructions that the bank's systems treat as genuine.",
    gain: {
      actor: 'Fraudster',
      gain: "They try to move the bank's money out through its own payment gateway.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The bank sends its instructions',
        text: 'The bank sends its transfer instructions through its payment gateway.',
        image: 'instant_payment-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Instructions come from inside the network',
        text: "Payment instructions are sent in the bank's own name from inside its network.",
        image: 'instant_payment-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Fraudulent transfers go out',
        text: "The attackers get into the bank's network and send fraudulent transfers through its payment gateway.",
        image: 'instant_payment-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The money can be lost',
        text: 'In one real case, the 2016 attack on Bangladesh Bank, the bank lost 81 million dollars.',
        image: 'instant_payment-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The bank restricts outgoing transactions as tightly as its business allows, which leaves less room to send fraudulent transfers.',
        role: 'ops',
        image: 'instant_payment-fix.webp',
      },
    ],
  },
  {
    id: 'water_control',
    title: 'False reports hide what the water plant is doing',
    kind: 'quantum',
    useCaseId: 'water-scada',
    recordId: 'CROS-002',
    cause:
      "A future quantum computer recovers the control link's ECDSA private signing key, letting an attacker forge false plant status reports.",
    gain: {
      actor: 'Saboteur',
      gain: 'They control equipment while operators see something else.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The operator compares two readings',
        text: 'The operator compares routine status arriving through the protected operations connection with an independent local indication.',
        image: 'water_control-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Altered reports pass as genuine',
        text: 'Altered reports pass as genuine messages from plant equipment.',
        image: 'water_control-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker changes what is reported',
        text: 'The attacker sits on the control link and changes commands and reports, virtually undetected.',
        image: 'water_control-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The status does not match the plant',
        text: 'Operators see a status that does not match the real plant.',
        image: 'water_control-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Operators separate the control network from the rest, use quantum-resistant algorithms where appropriate, and plan the change into equipment upgrade cycles.',
        role: 'ops',
        lesson: 'ot-pqc',
        image: 'water_control-fix.webp',
      },
    ],
  },
  {
    id: 'suci_privacy',
    title: 'Old 5G registrations reveal who was there',
    kind: 'quantum',
    useCaseId: 'telco-suci',
    recordId: 'PQ-SUCI-MLKEM-Profile-C-2025',
    cause:
      "A future quantum computer recovers the network's private key, letting the attacker decrypt the subscriber identities in old registrations.",
    gain: {
      actor: 'State intelligence service',
      gain: 'They unmask the subscribers behind recorded registrations.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'My phone registers concealed',
        text: 'A supported concealed-registration configuration protects my permanent subscriber identity on the relevant radio exchange.',
        image: 'suci_privacy-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Recorded subscriber identities become readable',
        text: 'The concealed subscriber identities in recorded registrations become readable.',
        image: 'suci_privacy-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The identities are opened',
        text: "With the network's private key, the group opens the subscriber identities in every registration it recorded under that key.",
        image: 'suci_privacy-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Earlier registrations name people',
        text: 'Subscribers can be identified in registrations recorded earlier.',
        image: 'suci_privacy-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The network conceals subscriber identities with ML-KEM.',
        role: 'architect',
        lesson: '5g-security',
        image: 'suci_privacy-fix.webp',
      },
    ],
  },
  {
    id: 'retail_checkout',
    title: 'A checkout page copies the cards typed into it',
    kind: 'other',
    useCaseId: 'retail-checkout',
    citedSource: {
      url: 'https://niccs.cisa.gov/sites/default/files/documents/pdf/ncsam_eskimming_508.pdf?trackDocs=ncsam_eskimming_508.pdf',
      savedOn: '2026-12-10',
    },
    cause:
      "The cryptography holds, but skimming code on the shop's payment page copies what customers type.",
    gain: {
      actor: 'Fraudster',
      gain: 'They collect the card and personal details typed into the payment page.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'I pay on the shop page',
        text: "I type my card details into the shop's payment page, over a protected connection.",
        image: 'retail_checkout-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Skimming code runs as I pay',
        text: "Skimming code hidden in the shop's payment page runs when a customer pays.",
        image: 'retail_checkout-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The criminals collect the details',
        text: "The criminals plant their code on the shop's payment page and collect the card and personal details of each shopper.",
        image: 'retail_checkout-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'My card details are with them',
        text: 'The card and personal details captured on that page are now with the criminals.',
        image: 'retail_checkout-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The shop makes sure only authorised, unaltered scripts run on its payment page and watches that page for tampering.',
        role: 'developer',
        image: 'retail_checkout-fix.webp',
      },
    ],
  },
  {
    id: 'classified_comms',
    title: 'Long-secret government dispatches are read',
    kind: 'quantum',
    useCaseId: 'gov-classified',
    recordId: 'NIST IR 8547',
    cause:
      "A future quantum computer recovers the link's ECDH private key, letting an attacker decrypt a saved confidential dispatch years later.",
    gain: {
      actor: 'State intelligence service',
      gain: 'They read long-secret government dispatches.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'A confidential dispatch is sent and opened',
        text: 'The sender submits a confidential dispatch and the intended recipient opens it through authorized access.',
        image: 'classified_comms-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Old messages can be read',
        text: 'Encrypted government messages recorded as they were sent, and still sensitive, can now be read.',
        image: 'classified_comms-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Stored recordings are opened',
        text: 'Analysts at a foreign service work through their stored recordings, recovering the keys one by one. Dispatches that officials still treat as secret open.',
        image: 'classified_comms-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The exposure cannot be undone',
        text: 'The government has to assume that what it sent over those links is exposed, and it cannot take any of it back.',
        image: 'classified_comms-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The link moves to ML-KEM key exchange.',
        role: 'architect',
        lesson: 'government-defense-pqc',
        image: 'classified_comms-fix.webp',
      },
    ],
  },
  {
    id: 'pharma_trace',
    title: 'Counterfeit medicine reaches pharmacy shelves',
    kind: 'other',
    useCaseId: 'hlth-supply',
    citedSource: {
      url: 'https://www.fda.gov/drugs/drug-alerts-and-statements/fda-warns-consumers-not-use-counterfeit-ozempic-semaglutide-found-us-drug-supply-chain',
      savedOn: '2026-12-10',
    },
    cause:
      'The cryptography holds, but counterfeit stock carrying a genuine lot number gets into the legitimate supply chain.',
    gain: {
      actor: 'Criminal group',
      gain: 'They sell counterfeit medicine through the legitimate supply chain.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The pharmacist checks the lot number',
        text: 'The pharmacist checks a package and its lot number when it arrives.',
        image: 'pharma_trace-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Counterfeit stock gets in',
        text: 'Counterfeit pens carrying a genuine lot number are accepted into the legitimate supply chain.',
        image: 'pharma_trace-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Packaging and lot number are copied',
        text: 'The counterfeiters copy the packaging and a real lot number so the stock looks genuine to wholesalers and pharmacies.',
        image: 'pharma_trace-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The stock has to be seized',
        text: 'Thousands of units have to be found and seized, and patients are told to check what they were given.',
        image: 'pharma_trace-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'In the EU each medicine pack has its own barcode and serial number in a shared system; scanned fakes showed up as inactive.',
        role: 'grc',
        image: 'pharma_trace-fix.webp',
      },
    ],
  },
  {
    id: 'private_messaging',
    title: 'Spyware reads messages on the phone',
    kind: 'other',
    useCaseId: 'cross-secure-messaging',
    citedSource: {
      url: 'https://www.cisa.gov/news-events/alerts/2025/11/24/spyware-allows-cyber-threat-actors-target-users-messaging-applications',
      savedOn: '2026-12-10',
    },
    cause:
      "The cryptography holds, but spyware on the recipient's compromised device reads the private meeting note right after decryption.",
    gain: {
      actor: 'Competitor',
      gain: 'They read private messages on the phones of the people they target.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The note travels encrypted',
        text: 'End-to-end encryption protects the note as it travels between the two chat devices.',
        image: 'private_messaging-normal.webp',
      },
      {
        phase: 'breach',
        title: 'Spyware reads the note',
        text: "Spyware on the recipient's own device reads the meeting note just after it is decrypted.",
        image: 'private_messaging-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The competitor collects it',
        text: 'The competitor collects the meeting note from the compromised phone after the chat app decrypts it. They read the private plans even though encryption protects the message in transit.',
        image: 'private_messaging-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The messages are exposed',
        text: 'Messages on the phone are exposed, and the encryption never had to be broken.',
        image: 'private_messaging-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'On an iPhone, Lockdown Mode limits or switches off features that attackers could use to get into the phone.',
        role: 'curious',
        image: 'private_messaging-fix.webp',
      },
    ],
  },
  {
    id: 'matter_enrollment',
    title: "Rogue devices join people's homes",
    kind: 'quantum',
    useCaseId: 'iot-matter-attestation',
    recordId: 'Mapping-Quantum-Threats-An-Engineering-Inventory-of-Cryptogr',
    cause:
      "A future quantum computer recovers the manufacturer's ECDSA private key, letting an attacker forge a fake smart-home sensor's certificate.",
    gain: {
      actor: 'Saboteur',
      gain: 'They get their own devices inside homes to take data or disrupt them.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'Attestation helps confirm who made the sensor',
        text: 'Device attestation helps the commissioner establish that the sensor is from the claimed certified manufacturer. The paired sensor reports occupancy to the household automation.',
        image: 'matter_enrollment-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A rogue device is accepted',
        text: 'A rogue device with a forged maker certificate is accepted into homes as genuine.',
        image: 'matter_enrollment-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker builds false devices',
        text: 'The attacker builds devices carrying certificates signed with the recovered key, so smart-home hubs enrol them.',
        image: 'matter_enrollment-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Rogue devices can collect data and interfere',
        text: 'Devices inside the home can collect data and interfere with the automation people rely on.',
        image: 'matter_enrollment-impact.webp',
      },
    ],
  },
  {
    id: 'routing_origin',
    title: "A payment service's traffic goes to the attacker",
    kind: 'quantum',
    useCaseId: 'telco-routing',
    recordId: 'CROSS-010',
    cause:
      "A future quantum computer recovers the routing authority's RSA private key, letting an attacker forge an origin record and hijack traffic.",
    gain: {
      actor: 'Competitor',
      gain: 'They can intercept or alter the traffic meant for the service.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'Traffic takes the right route',
        text: 'People reach a payment service online. Networks use signed origin records to check which network may carry its addresses.',
        image: 'routing_origin-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A forged origin record passes',
        text: "A forged origin record passes the check, and networks send the service's traffic the wrong way.",
        image: 'routing_origin-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker claims the addresses',
        text: "The attacker publishes a signed record claiming the service's addresses. Networks that check origins now trust the false route, and traffic meant for the whole service flows to the attacker.",
        image: 'routing_origin-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Traffic reaches the attacker',
        text: 'Traffic meant for the service reaches the attacker, who can intercept it, read it or change it.',
        image: 'routing_origin-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Route records move from RSA to a post-quantum signature combined with a traditional one.',
        role: 'ops',
        image: 'routing_origin-fix.webp',
      },
    ],
  },
  {
    id: 'pdf_archive',
    title: 'A forged contract carries a genuine-looking signature',
    kind: 'quantum',
    useCaseId: 'leg-pdf-signing',
    recordId: 'ETSI-TR-119-476',
    cause:
      "A future quantum computer recovers the signer's private key, letting the attacker forge a signed document that looks genuine.",
    gain: {
      actor: 'Fraudster',
      gain: "They present forged documents under another person's signature.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The signed contract is archived',
        text: 'A signed contract is kept in the archive with a trusted time-stamp.',
        image: 'pdf_archive-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A forged contract is accepted',
        text: 'A forged contract carrying a genuine-looking signature is accepted by a check that does not consult the archive.',
        image: 'pdf_archive-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The attacker signs a new contract',
        text: 'With the recovered key, the attacker writes a new contract and signs it as the real signer.',
        image: 'pdf_archive-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The forged copy can pass some checks',
        text: 'A check that ignores the archive accepts the forged copy. To get past the archived time-stamp too, the attacker would also have to attack the time-stamping authority.',
        image: 'pdf_archive-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Documents are signed with ML-DSA or SLH-DSA.',
        role: 'grc',
        lesson: 'trust-services-pqc',
      },
    ],
  },
  {
    id: 'bank-ai',
    title: 'Cloned voices open bank accounts',
    kind: 'ai',
    buildingId: 'bank',
    recordId: 'FBI-IC3-PSA241203-Criminals-Use-Generative-Artificial-Intell',
    cause: "AI imitates the customer's voice, so the caller gets into the bank account.",
    gain: {
      actor: 'Fraudster',
      gain: "They gain access to customers' bank accounts.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'I send money from my account',
        text: 'The bank checks that it is really me, then signs the transfer and sends it to the person I chose.',
        image: 'bank-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The voice on the phone is not mine',
        text: 'A caller uses AI to sound like me and gains access to my account.',
        image: 'bank-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The criminals clone voices',
        text: 'The criminals build AI voice clips of customers and call the bank pretending to be them.',
        image: 'bank-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The bank cannot tell the difference',
        text: "They get into customers' accounts, and the bank cannot tell their voices from the real ones on the phone.",
        image: 'bank-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'People limit how much of their voice and image is online.',
        role: 'curious',
        lesson: 'ai-crypto-attacks',
        image: 'bank-ai-fix.webp',
      },
    ],
  },
  {
    id: 'passport-ai',
    title: 'One passport photo, two faces',
    kind: 'ai',
    buildingId: 'passport-office-border-gate',
    citedSource: {
      url: 'https://www.dhs.gov/sites/default/files/2023-12/23_1222_st_risks_mitigation_strategies.pdf',
      savedOn: '2026-12-10',
    },
    cause:
      'AI blends two faces into one photo, so a genuine passport is issued that a second person can use.',
    gain: {
      actor: 'State intelligence service',
      gain: "A second person travels on a genuine passport under someone else's name.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'My passport is checked',
        text: 'The gate reads my passport, matches my face to its photo, and opens.',
        image: 'passport-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'A blended photo passes',
        text: 'An AI-blended photo of two faces passes the check, and a genuine passport is issued with it.',
        image: 'passport-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The application goes by mail',
        text: 'The attacker sends the blended photo with a mailed application. The passport comes back genuine and both people can use it.',
        image: 'passport-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Two people can use one passport',
        text: 'At the automated gate the second person can pass as the holder. More than a thousand morphed documents have already been found in the European Union.',
        image: 'passport-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The passport photo is taken live in front of a trusted attendant, which helps stop a blended photo getting into the system.',
        role: 'architect',
        image: 'passport-ai-fix.webp',
      },
    ],
  },
  {
    id: 'server-ai',
    title: 'An AI agent breaks in and takes the databases',
    kind: 'ai',
    buildingId: 'data-centre',
    recordId: 'Anthropic-Disrupting-AI-Orchestrated-Espionage-2025',
    cause:
      'AI finds and exploits weaknesses in servers, letting the attacker take their databases.',
    gain: {
      actor: 'Criminal group',
      gain: "They take private data from the organisation's servers.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'My data is hosted',
        text: 'The server hall keeps customer databases on servers behind access controls.',
        image: 'server-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'AI finds a way in',
        text: 'AI finds and tests a weakness in a server and writes the code to get in.',
        image: 'server-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The agent copies the databases',
        text: 'The AI agent collects passwords, finds the most valuable databases and copies them out with little human help.',
        image: 'server-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The data is in their hands',
        text: "Private data from the organisation's servers is in the attacker's hands.",
        image: 'server-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The operator uses phishing-resistant sign-in, removes old sign-in methods and splits up the network to limit the damage.',
        role: 'ops',
        image: 'server-ai-fix.webp',
      },
    ],
  },
  {
    id: 'telecom-ai',
    title: 'A cloned voice calls the voters',
    kind: 'ai',
    buildingId: 'telecom-mast-exchange',
    citedSource: {
      url: 'https://docs.fcc.gov/public/attachments/DOC-404951A1.pdf',
      alsoUrl: 'https://docs.fcc.gov/public/attachments/DOC-402765A1.pdf',
      savedOn: '2026-12-10',
    },
    cause: "AI copies a leader's voice, and the carrier marks the false calls as trusted.",
    gain: {
      actor: 'Political consultant',
      gain: 'Voters are told not to vote.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'My phone rings',
        text: 'The carrier passes on a call and marks how far it trusts the number shown.',
        image: 'telecom-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The voice is a copy',
        text: 'An AI-cloned voice of the US President tells voters not to vote, from a false number.',
        image: 'telecom-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The calls get the top trust mark',
        text: 'The carrier labels the calls with its highest level of caller ID trust.',
        image: 'telecom-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Other networks may miss it',
        text: 'Other providers are less likely to spot the calls as false. The carrier was set to pay a $1 million civil penalty.',
        image: 'telecom-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The carrier checks who its customers are before it vouches for the numbers they show.',
        role: 'ops',
        image: 'telecom-ai-fix.webp',
      },
    ],
  },
  {
    id: 'notary-ai',
    title: 'A changed face asks for my signature',
    kind: 'ai',
    buildingId: 'notary-law-office',
    citedSource: {
      url: 'https://www.interior.gob.es/opencms/es/detalle/articulo/La-Policia-Nacional-detiene-a-un-ciberdelincuente-que-utilizaba-una-tecnica-pionera-mediante-IA-para-obtener-certificados-de-firma-electronica/',
      savedOn: '2026-12-10',
    },
    cause:
      "AI changes an attacker's face during a video identity check, so they pass as someone else.",
    gain: {
      actor: 'Fraudster',
      gain: "Digital signatures in other people's names, for later fraud.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'I prove who I am on video',
        text: 'To get an electronic signature certificate, I show my identity card to the camera.',
        image: 'notary-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The face on screen is not real',
        text: "AI changes a stranger's face in real time to match the photo on a forged identity card.",
        image: 'notary-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Many tries, many names',
        text: 'The attacker made 38 attempts on more than 30 real identities.',
        image: 'notary-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Other people are impersonated',
        text: 'The attacker passed as several of them, to get digital signatures for later fraud. The attacker was exposed when the digital mask slipped for a moment.',
        image: 'notary-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The certificate issuer uses tools that detect AI-altered faces and block injected, artificially generated video during the identity check.',
        role: 'architect',
        image: 'notary-ai-fix.webp',
      },
    ],
  },
  {
    id: 'government-ai',
    title: 'AI helps raid citizen records',
    kind: 'ai',
    buildingId: 'government-defence-building',
    citedSource: {
      url: 'https://www.anthropic.com/threat-intelligence-report-september-2026',
      savedOn: '2026-12-10',
    },
    cause: 'Attackers direct an AI model to look for weak points and to build ways in.',
    gain: {
      actor: 'Espionage group',
      gain: "Citizens' names, phone numbers and home addresses.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The agency holds my record',
        text: 'A government agency keeps my name, phone number and home address.',
        image: 'government-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'An AI model hunts for weak points',
        text: 'Attackers direct an AI model to research flaws and build ways to use them, around the clock.',
        image: 'government-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'The records are pulled out',
        text: 'The same group targets a Southeast Asian government agency and retrieves citizen records.',
        image: 'government-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: "Citizens' details are taken",
        text: 'Names, phone numbers and home addresses are now with the attackers.',
        image: 'government-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The agency knows what it exposes to the internet and patches those systems fast enough to keep pace with AI agents.',
        role: 'ops',
        image: 'government-ai-fix.webp',
      },
    ],
  },
  {
    id: 'hospital-ai',
    title: 'AI helps steal patient data for ransom',
    kind: 'ai',
    buildingId: 'hospital-pharmacy',
    citedSource: {
      url: 'https://www.anthropic.com/news/detecting-countering-misuse-aug-2025',
      savedOn: '2026-12-10',
    },
    cause: 'An AI coding agent scouts the network, collects passwords and breaks in.',
    gain: {
      actor: 'Extortionist',
      gain: 'A ransom for not publishing the data.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The hospital keeps my record',
        text: 'The hospital keeps records about its patients and staff.',
        image: 'hospital-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'An AI agent breaks in',
        text: 'An attacker uses an AI coding agent to scout the network, collect passwords and get in.',
      },
      {
        phase: 'attacker',
        title: 'The data is taken, not locked',
        text: 'Instead of locking the files, the attacker threatens to publish them.',
        image: 'hospital-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'A demand for money',
        text: 'At least 17 organisations were targeted, including in healthcare. Some ransom demands passed $500,000.',
        image: 'hospital-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The hospital uses phishing-resistant sign-in and watches outgoing network traffic for data leaving.',
        role: 'ops',
      },
    ],
  },
  {
    id: 'software-ai',
    title: "One provider, many customers' data",
    kind: 'ai',
    buildingId: 'software-company',
    citedSource: {
      url: 'https://www.anthropic.com/threat-intelligence-report-september-2026',
      savedOn: '2026-12-10',
    },
    cause:
      'AI agents do nearly all the work of taking customer data from a provider that was broken into.',
    gain: {
      actor: 'Attackers',
      gain: 'Data of the customers of the provider.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'My company uses a software service',
        text: 'The service keeps data for many customer organisations.',
        image: 'software-ai-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The provider is broken into',
        text: 'Attackers break into a software-as-a-service provider.',
        image: 'software-ai-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'AI agents do the work',
        text: "AI agents use that foothold to pull out the customers' data, doing nearly all of the work.",
        image: 'software-ai-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'Their customers are hit too',
        text: "Data belonging to roughly 200 of the provider's customer organisations is taken.",
        image: 'software-ai-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The provider gives every account the least access it needs and sets its defences as if attackers are already inside.',
        role: 'architect',
      },
    ],
  },
  {
    id: 'airport-q',
    title: 'A faked aircraft identity',
    kind: 'quantum',
    buildingId: 'airport',
    citedSource: {
      url: 'https://sam.gov/api/prod/opps/v3/opportunities/resources/files/036a3ef22f4f43589f8edad59e3a8943/download',
      savedOn: '2026-12-10',
    },
    cause:
      'A powerful quantum computer breaks the classical cryptography air traffic data would rely on, so an aircraft identity could be forged.',
    gain: {
      actor: 'Attacker',
      gain: 'Passes as an aircraft that they are not.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'My flight reports where it is',
        text: 'At the airport, aircraft broadcast their identity and position, and controllers and pilots swap digital text messages.',
        image: 'airport-q-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The protection can be broken',
        text: 'A powerful quantum computer would break the classical cryptography this traffic would rely on.',
        image: 'airport-q-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'An identity is faked',
        text: "An attacker with one could fake an aircraft's identity.",
        image: 'airport-q-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The whole network is at risk',
        text: 'That could compromise the whole air traffic network.',
        image: 'airport-q-impact.webp',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'The FAA says any transition plan must move the signature that authenticates aircraft position broadcasts to post-quantum cryptography.',
        role: 'architect',
        lesson: 'aerospace-pqc',
        image: 'airport-q-fix.webp',
      },
    ],
  },
  {
    id: 'port-q',
    title: 'A forged trade signature',
    kind: 'quantum',
    buildingId: 'container-port',
    citedSource: {
      url: 'https://ieeexplore.ieee.org/document/9965491/',
      savedOn: '2026-12-10',
    },
    cause:
      'A large enough quantum computer breaks the digital signatures on electronic trade documents, so signatures can be faked.',
    gain: {
      actor: 'Attacker',
      gain: 'Fake signatures on electronic trade documents.',
    },
    steps: [
      {
        phase: 'normal',
        title: 'The cargo document is signed',
        text: 'Cargo moves through the port on an electronic bill of lading that can be checked and used to pass on title.',
        image: 'port-q-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The signature can be broken',
        text: 'A large enough quantum computer would compromise the digital signatures that show such electronic documents are valid.',
        image: 'port-q-breach.webp',
      },
      {
        phase: 'attacker',
        title: 'Fake signatures are made',
        text: 'An attacker with one could easily generate fake digital signatures.',
        image: 'port-q-attacker.webp',
      },
      {
        phase: 'impact',
        title: 'The signature proves nothing',
        text: 'Electronic transactions could then lose their guarantee of being authentic and impossible to disown.',
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'Electronic documents need a standard quantum-resistant digital signature.',
        role: 'architect',
        lesson: 'trust-services-pqc',
        image: 'port-q-fix.webp',
      },
    ],
  },
  {
    id: 'satellite-q',
    title: 'A false update for a satellite',
    kind: 'quantum',
    buildingId: 'launch-site',
    citedSource: {
      url: 'https://indico.esa.int/event/528/attachments/5988/10187/A_Preliminary_Study_of_PQC_Implementations_for_Satellite_Communication_Networks.pdf',
      savedOn: '2026-12-10',
    },
    cause:
      "A large enough quantum computer breaks the signature on a satellite's software updates, so harmful code could pass as genuine.",
    gain: {
      actor: 'Attacker',
      gain: "Harmful code that can corrupt the satellite's operations.",
    },
    steps: [
      {
        phase: 'normal',
        title: 'The satellite takes an update',
        text: 'After launch, a satellite gets software updates over the air and checks a digital signature before running the new code.',
      },
      {
        phase: 'breach',
        title: "Today's signatures would not hold",
        text: "A large enough quantum computer would make today's RSA and elliptic-curve signatures insecure.",
      },
      {
        phase: 'attacker',
        title: 'Harmful code looks genuine',
        text: 'If such signatures could be forged, an attacker could send malicious code that looks like a genuine update.',
      },
      {
        phase: 'impact',
        title: "The satellite's work is corrupted",
        text: "Malicious software on board can corrupt the satellite's operations.",
      },
      {
        phase: 'fix',
        title: 'What protects it',
        text: 'New algorithms are used together with the conventional ones, as hybrid signatures.',
        role: 'developer',
        lesson: 'code-signing',
      },
    ],
  },
]
