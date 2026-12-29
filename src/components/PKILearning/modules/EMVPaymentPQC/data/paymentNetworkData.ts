// SPDX-License-Identifier: AGPL-3.0-only
import type { PaymentNetwork } from './emvConstants'

export const PAYMENT_NETWORKS: PaymentNetwork[] = [
  {
    id: 'visa',
    name: 'Visa',
    abbreviation: 'V',
    headquartersRegion: 'Americas',
    cardsInCirculation: '5.142 billion issued Visa card accounts (31 Dec 2025)',
    cardsInCirculationNum: 5_142_000_000,
    annualTransactionVolume: '$14.567 trillion purchases (calendar 2025)',
    figures: {
      cards: {
        asOf: '2025-12-31',
        scope:
          'Visa-brand card accounts. Not unique physical cards, and not cards that depend on RSA.',
        lowerBound: false,
      },
      volume: {
        usdBn: 14_567,
        metric: 'purchase-volume',
        periodStart: '2025-01-01',
        periodEnd: '2025-12-31',
        currency: 'USD',
        lowerBound: false,
        scope:
          'Visa credit, debit and prepaid brand family, purchases only. Excludes Europe co-badged payments.',
        cashIncluded: false,
      },
      volumeNote:
        'Visa reports this in its own column of a table whose other columns come from a third-party source, so only the Visa column is used.',
      otherFacts: ['Including cash advances, Visa reports $17,100 billion for calendar 2025.'],
      source: {
        label: 'Visa — Form 10-K (2026), calendar 2025 network table',
        url: 'https://d18rn0p25nwr6d.cloudfront.net/CIK-0001403161/6d43a75a-f15b-4455-b507-a8132440be5a.pdf',
        published: '2026-11-05',
        checked: null,
        location: 'Printed page 18, Visa column only',
      },
    },
    offlineAuthSupported: true,
    tokenizationPlatform: 'Visa Token Service (VTS)',
    emvcoMember: true,
    currentCrypto: {
      offlineAuth: ['RSA, up to 1984 bits (CDA)', 'RSA-1024 (legacy DDA)'],
      onlineAuth: ['3DES DUKPT', 'AES DUKPT (migration)'],
      keyManagement: ['RSA-2048 key transport'],
      ecommerce: [
        'TLS 1.2/1.3 ((EC)DHE key exchange, RSA/ECDSA certificate signatures)',
        '3-D Secure 2.x (signing details unverified)',
      ],
    },
    pqcPosture: 'published-guidance',
    pqcStance:
      'Published guidance only: Visa says that where it still uses asymmetric encryption it is moving to quantum-resistant alternatives, and it has published a practical roadmap for its clients. Its stablecoin guidance calls for cryptographic inventory, agile key management, standards coordination and non-production testing. No card-network rollout commitment has been published.',
    pqcInitiatives: [
      'Visa Research lists quantum-safe payments as a Quantum Security focus area',
      'A ten-step client roadmap runs from naming a program owner and building a cryptographic inventory to hybrid pilots and full adoption',
      'The stablecoin guidance calls for cryptographic inventory, algorithm evaluation, agile key management, standards coordination and non-production testing',
      'Visa is an equal owner of EMVCo, whose Security Working Group is assessing quantum risk to EMV Chip',
    ],
    pqcTimeline:
      'The client roadmap gives ten phases without dates. Published near-term plan for stablecoins: inventory vulnerable cryptography, prepare agile key management, join standards work and test in non-production. No public Visa card-network rollout sequence or commitment was found.',
    evidenceBasis:
      'Direct Visa publications plus EMVCo documents. The module does not treat Visa’s client roadmap or stablecoin guidance as a card-network deployment claim.',
    officialSources: [
      {
        label: 'Visa — A practical path from inventory to post-quantum (2026)',
        url: 'https://corporate.visa.com/content/dam/VCOM/corporate/visa-perspectives/security-and-trust/documents/a-practical-path-from-inventory-to-post-quantum.pdf',
      },
      {
        label: 'Visa — Preparing stablecoins for the quantum era (2026)',
        url: 'https://global-corporate.review.visa.com/en/sites/visa-perspectives/trends-insights/stablecoins-post-quantum-cryptography-threats.html',
      },
      {
        label: 'Visa Research — Quantum information and computation',
        url: 'https://usa.visa.com/about-visa/visa-research/research-areas.html',
      },
    ],
    radarScores: {
      scale: 5,
      offlineExposure: null,
      tokenization: null,
      pqcReadiness: 3,
      regulatoryPressure: null,
      legacyBurden: null,
    },
    radarBasis: {
      scale:
        'Score 5: 5,142M card accounts at 31 Dec 2025 is the largest dated, comparable count (100% of the largest, which is 75% or more).',
      offlineExposure:
        'Not scored: no network figure on this page shows how much of its card-present estate uses offline authentication.',
      tokenization:
        'Not scored: the page names a token platform but gives no figure or source for its reach.',
      pqcReadiness:
        'Score 3: Visa’s ten-step post-quantum roadmap for its payment clients gives concrete steps, and no dated card-network rollout is public.',
      regulatoryPressure:
        'Not scored: no network-specific regulatory evidence is shown on this page.',
      legacyBurden:
        'Not scored: the page lists methods for this network but gives no source for them, and no figure shows how large the legacy base is.',
    },
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    abbreviation: 'MC',
    headquartersRegion: 'Americas',
    cardsInCirculation:
      '3.391 billion Mastercard-branded cards, including virtual accounts (31 Dec 2025)',
    cardsInCirculationNum: 3_391_000_000,
    annualTransactionVolume: '$8.799 trillion purchases (calendar 2025; excludes cash)',
    figures: {
      cards: {
        asOf: '2025-12-31',
        scope:
          'Credit, charge, debit and prepaid Mastercard-branded cards; excludes Maestro and Cirrus. Mastercard discloses that some portfolios may be counted more than once.',
        lowerBound: false,
      },
      volume: {
        usdBn: 8_799,
        metric: 'purchase-volume',
        periodStart: '2025-01-01',
        periodEnd: '2025-12-31',
        currency: 'USD',
        lowerBound: false,
        scope:
          'Mastercard-branded credit, charge, debit and prepaid purchases; excludes Maestro and Cirrus and includes some transactions Mastercard does not switch.',
        cashIncluded: false,
      },
      volumeNote:
        'Later revisions of these figures are possible. Gross dollar volume is a different measure and is not used for the purchase comparison.',
      otherFacts: [
        'Gross dollar volume was $10,632 billion for calendar 2025: $8,799 billion of purchases plus $1,833 billion of cash.',
      ],
      source: {
        label: 'Mastercard — Q4 2025 supplemental operational performance data',
        url: 'https://s25.q4cdn.com/479285134/files/doc_financials/2025/q4/4Q25-Mastercard-Supplemental-Operational-Performance-Data.pdf',
        published: '2026-01-29',
        checked: null,
        location: 'Pages 1, 2, 5, 6 and 7',
      },
    },
    offlineAuthSupported: true,
    tokenizationPlatform: 'Mastercard Digital Enablement Service (MDES)',
    emvcoMember: true,
    currentCrypto: {
      offlineAuth: ['RSA, up to 1984 bits (CDA)', 'RSA-1024 (legacy DDA)'],
      onlineAuth: ['3DES DUKPT', 'AES DUKPT (adoption growing)'],
      keyManagement: ['RSA-2048 key transport'],
      ecommerce: [
        'TLS 1.2/1.3 ((EC)DHE key exchange, RSA/ECDSA certificate signatures)',
        '3-D Secure 2.x (signing details unverified)',
      ],
    },
    pqcPosture: 'prototype-testing',
    pqcStance:
      'Mastercard calls the threat urgent and says financial organizations should plan a migration. It has publicly described laboratory and cloud prototypes, but not a production card-network pilot or rollout commitment.',
    /**
     * PROOF NOTE (2026-07-31, updated). The "Migration to Post-Quantum
     * Cryptography" white paper (Mastercard R&D, 2025) was manually acquired
     * — mastercard.com bot-blocks the automated pipeline — and is now cached
     * (industry-landscape evidence manifest, sha256 3ac0c764...). Read in
     * full. Claims below are what the paper actually says, not what earlier
     * secondary reporting implied:
     *
     * - The "double-digit % of TLS 1.3 connections secured with PQC by end
     *   2024" figure IS in the paper — but it is Cloudflare's internet-wide
     *   adoption statistic, which the paper CITES, not a claim about
     *   Mastercard's own network. Attributed correctly below.
     * - No QKD trial or pilot is described anywhere in the paper — that
     *   claim had no basis and stays dropped.
     * - No specific FI-readiness timeline (3 years, 5 years, or otherwise)
     *   appears anywhere in the text. The paper's one concrete
     *   recommendation is to invest in cryptographic inventory tooling
     *   immediately, independent of an institution's own migration
     *   timeline — quoted below instead of the invented "5 years".
     */
    pqcInitiatives: [
      'Launched a Quantum Security and Communications project in 2021',
      'Built a cloud virtual network to test NIST candidate PQC algorithms between simulated businesses',
      'Tested whether existing network hardware could add PQC through software updates and separately modeled QKD',
      'Published "Migration to Post-Quantum Cryptography" guidance for financial institutions in 2025',
      'Paper frames HNDL as the central driver and compares PQC against Quantum Key Distribution (QKD), favoring PQC for deployability',
      'Cites Cloudflare’s internet-wide TLS 1.3 PQC adoption data (~2% of connections by March 2024, reaching double digits by end of 2024) as evidence of momentum — an industry-wide figure the paper quotes, not a claim about Mastercard’s own network',
    ],
    pqcTimeline:
      'Public sequence: inventory cryptography now, continue prototype and hardware-integration testing, and prepare migration away from RSA/ECC. No production rollout date or network-wide deployment commitment is public.',
    evidenceBasis:
      'Direct Mastercard newsroom and white-paper evidence. “Prototype testing” replaces the unsupported “Active Pilot” label.',
    officialSources: [
      {
        label: 'Mastercard — Quantum cyber security and a post-quantum world (2024)',
        url: 'https://www.mastercard.com/news/perspectives/2024/quantum-cyber-threats-are-likely-years-away-why-and-how-we-re-working-today-to-stop-them',
      },
      {
        label: 'Mastercard — Migration to post-quantum cryptography (2025)',
        url: 'https://www.mastercard.com/global/en/news-and-trends/Insights/2025/post-quantum-cryptography-white-paper.html',
      },
    ],
    radarScores: {
      scale: 4,
      offlineExposure: null,
      tokenization: null,
      pqcReadiness: 4,
      regulatoryPressure: null,
      legacyBurden: null,
    },
    radarBasis: {
      scale:
        'Score 4: 3,391M cards at 31 Dec 2025 is 66% of the largest dated, comparable count (50% to under 75%).',
      offlineExposure:
        'Not scored: no network figure on this page shows how much of its card-present estate uses offline authentication.',
      tokenization:
        'Not scored: the page names a token platform but gives no figure or source for its reach.',
      pqcReadiness:
        'Score 4: publicly described laboratory and cloud prototypes together with published migration guidance (general to financial institutions), with no committed rollout; the prototypes lift it above anchor 3, and it stays below 5.',
      regulatoryPressure:
        'Not scored: no network-specific regulatory evidence is shown on this page.',
      legacyBurden:
        'Not scored: the page lists methods for this network but gives no source for them, and no figure shows how large the legacy base is.',
    },
  },
  {
    id: 'amex',
    name: 'American Express',
    abbreviation: 'AMEX',
    headquartersRegion: 'Americas',
    cardsInCirculation: '152.8 million issued and outstanding cards (31 Dec 2025)',
    cardsInCirculationNum: 152_800_000,
    annualTransactionVolume:
      '$1.897 trillion network volume (calendar 2025; includes cash advances and alternative payments)',
    figures: {
      cards: {
        asOf: '2025-12-31',
        scope:
          '86.6 million proprietary cards plus 66.2 million partner-issued cards. Excludes some inactive retail co-brand cards; a different count of basic cards (128.9 million) also exists.',
        lowerBound: false,
      },
      volume: {
        usdBn: 1_897,
        metric: 'network-volume-incl-cash-and-alternative-payments',
        periodStart: '2025-01-01',
        periodEnd: '2025-12-31',
        currency: 'USD',
        lowerBound: false,
        scope:
          'American Express-issued and partner-issued payment products plus alternative payment solutions, including cash advances.',
        cashIncluded: true,
      },
      volumeNote:
        'This is network volume, not purchases only, so it is not added to the purchase-volume comparison.',
      otherFacts: [
        'Proprietary billed business was $1,669.8 billion for calendar 2025. It covers only part of the network.',
      ],
      source: {
        label: 'American Express — 2025 annual report',
        url: 'https://s26.q4cdn.com/747928648/files/doc_financials/2025/ar/American-Express-Annual-Report-2025.pdf',
        published: null,
        checked: null,
        location: 'Printed page 48 (Table 5), definitions on pages 81 to 82',
      },
    },
    offlineAuthSupported: true,
    tokenizationPlatform: 'American Express Token Service (AETS)',
    emvcoMember: true,
    currentCrypto: {
      offlineAuth: ['RSA, up to 1984 bits (CDA)'],
      onlineAuth: ['3DES DUKPT', 'AES DUKPT'],
      keyManagement: ['RSA-2048 key transport'],
      ecommerce: [
        'TLS 1.2/1.3 ((EC)DHE key exchange, RSA/ECDSA certificate signatures)',
        'SafeKey 2.x (3DS-based)',
      ],
    },
    pqcPosture: 'readiness-program',
    pqcStance:
      'American Express publicly describes post-quantum readiness and crypto-agility as an enterprise architecture responsibility spanning payment and non-payment systems. It has not published a network rollout commitment.',
    pqcInitiatives: [
      'A 2026 cryptographic architecture role is charged with leading PQC readiness and crypto-agility',
      'The stated work includes cryptographic inventory and CBOM, vulnerable-implementation discovery, migration patterns and modernization roadmaps',
      'The role connects standards to architecture-as-code, reusable patterns, enterprise services and automated assurance',
      'American Express is an equal owner of EMVCo and contributes experts to its working groups',
    ],
    pqcTimeline:
      'Publicly observable plan: build inventory and CBOM capability, identify vulnerable implementations, define migration patterns, and turn them into reusable engineering services and automated assurance. No Amex network deployment sequence or date is public.',
    evidenceBasis:
      'Direct American Express careers material is evidence of an active readiness capability, not proof of a deployed network migration.',
    officialSources: [
      {
        label: 'American Express — Director, Cryptographic Architecture & Engineering (2026)',
        url: 'https://careers.americanexpress.com/en/sites/CX_1/job/26014795',
      },
      {
        label: 'EMVCo — Organisation structure',
        url: 'https://www.emvco.com/about-us/organization-structure/',
      },
    ],
    radarScores: {
      scale: 1,
      offlineExposure: null,
      tokenization: null,
      pqcReadiness: 1,
      regulatoryPressure: null,
      legacyBurden: null,
    },
    radarBasis: {
      scale:
        'Score 1: 152.8M cards at 31 Dec 2025 is 3% of the largest dated, comparable count (under 10%).',
      offlineExposure:
        'Not scored: no network figure on this page shows how much of its card-present estate uses offline authentication.',
      tokenization:
        'Not scored: the page names a token platform but gives no figure or source for its reach.',
      pqcReadiness:
        'Score 1: an internal readiness program only, with no network-specific public plan.',
      regulatoryPressure:
        'Not scored: no network-specific regulatory evidence is shown on this page.',
      legacyBurden:
        'Not scored: the page lists methods for this network but gives no source for them, and no figure shows how large the legacy base is.',
    },
  },
  {
    id: 'unionpay',
    name: 'China UnionPay',
    abbreviation: 'CUP',
    headquartersRegion: 'Asia-Pacific',
    cardsInCirculation: '9.4 billion (older figure; date and scope not established)',
    cardsInCirculationNum: 9_400_000_000,
    annualTransactionVolume: '$21 trillion (older figure; period and scope not established)',
    figures: {
      cards: {
        asOf: null,
        scope:
          'Older worldwide figure kept for context. No primary source on this page establishes its date or scope.',
        lowerBound: false,
      },
      volume: null,
      volumeNote:
        'No same-scope, dated annual worldwide purchase volume was established from a primary source, so UnionPay is not part of the purchase-volume comparison. That does not show the older figure is wrong.',
      otherFacts: [
        'An official release of 12 April 2025 reports more than 260 million cards issued outside mainland China in 83 markets. That is cumulative overseas issuance, not worldwide circulation.',
      ],
      source: {
        label: 'UnionPay International — overseas issuance release (12 April 2025)',
        url: 'https://m.unionpayintl.com/wap/en/mediaCenter/newsCenter/companyNews/3016146.shtml',
        published: '2025-04-12',
        checked: null,
        location: 'Release text',
      },
    },
    offlineAuthSupported: true,
    tokenizationPlatform: 'UnionPay Online Payment (UPOP) Token Service',
    emvcoMember: true,
    currentCrypto: {
      offlineAuth: ['RSA, up to 1984 bits (CDA)', 'SM2 (China national standard)'],
      onlineAuth: ['3DES DUKPT', 'SM4 (China national standard)'],
      keyManagement: ['RSA-2048 key transport', 'SM2 key exchange'],
      ecommerce: ['TLS 1.2/1.3 RSA/SM2', 'UnionPay 3DS-like protocol'],
    },
    pqcPosture: 'shared-standards',
    pqcStance:
      'No network-specific UnionPay PQC stance or roadmap was found on official UnionPay properties. UnionPay is an equal owner of EMVCo, so the verified public baseline is the shared EMVCo position—not a UnionPay deployment claim.',
    pqcInitiatives: [
      'UnionPay representatives participate in EMVCo governance and working groups',
      'EMVCo is monitoring the quantum threat, considering mitigations for vulnerable offline authentication, and expects PQC algorithms to enter e-commerce protection in due course',
      'No official UnionPay publication was found that commits its SM2/SM9 or card-network estate to a named PQC algorithm, pilot or schedule',
    ],
    // The "2029-2034, 80%+ migration" figure previously carried here traces to
    // an academic recommendation, not a published national commitment, and had
    // no cached source. Dropped 2026-07-31 rather than re-attributed.
    pqcTimeline:
      'Tentative dependency-led plan: participate in EMVCo assessment, preserve crypto agility, then test and adopt future EMV mitigations and applicable Chinese standards. This is an inference from standards dependencies; UnionPay has not published its own sequence.',
    evidenceBasis:
      'EMVCo ownership and working-group evidence only. Earlier national-standard forecasts were removed because they were not an official UnionPay roadmap.',
    officialSources: [
      {
        label: 'EMVCo — Organisation structure',
        url: 'https://www.emvco.com/about-us/organization-structure/',
      },
      {
        label: 'EMVCo — Quantum Computing and EMV Chip: What’s the Threat? (updated 2026)',
        url: 'https://www.emvco.com/news-publications/quantum-computing-and-emv-chip-whats-the-threat/',
      },
    ],
    radarScores: {
      scale: null,
      offlineExposure: null,
      tokenization: null,
      pqcReadiness: 1,
      regulatoryPressure: null,
      legacyBurden: null,
    },
    radarBasis: {
      scale:
        'Not scored: no dated, comparable card count is established for this network, so its share of the largest cannot be worked out.',
      offlineExposure:
        'Not scored: no network figure on this page shows how much of its card-present estate uses offline authentication.',
      tokenization:
        'Not scored: the page names a token platform but gives no figure or source for its reach.',
      pqcReadiness:
        'Score 1: shared EMVCo standards work only; no network-specific public stance was found.',
      regulatoryPressure:
        'Not scored: no network-specific regulatory evidence is shown on this page.',
      legacyBurden:
        'Not scored: the page lists methods for this network but gives no source for them, and no figure shows how large the legacy base is.',
    },
  },
  {
    id: 'discover',
    name: 'Discover / Diners Club',
    abbreviation: 'DFS',
    headquartersRegion: 'Americas',
    cardsInCirculation: '70 million (older figure; date and scope not established)',
    cardsInCirculationNum: 70_000_000,
    annualTransactionVolume: '$200 billion (older figure; period and scope not established)',
    figures: {
      cards: {
        asOf: null,
        scope:
          'Older figure for the narrower Discover and Diners Club cards, kept for context. No primary source on this page establishes its date or scope.',
        lowerBound: false,
      },
      volume: null,
      volumeNote:
        'The current official page describes a broader population than the older row (see the separate figures below), so it is not swapped in and no dated same-scope volume is added to the comparison.',
      otherFacts: [
        'The official Discover Global Network page reports more than 439 million open cards on the network, including network alliances, and says customers spent over $634 billion across Discover Network, Diners Club International and PULSE in 2025. The page is undated, its footnotes mix December 2025 participant data with a December 2024 ATM study, and it was checked on 12 November 2026.',
      ],
      source: {
        label: 'Discover Global Network — official homepage',
        url: 'https://www.discoverglobalnetwork.com/',
        published: null,
        checked: '2026-11-12',
        location: 'Scale figures and footnotes 1 and 3',
      },
    },
    offlineAuthSupported: true,
    tokenizationPlatform: 'Discover Digital Exchange (DDX) tokenization',
    emvcoMember: true,
    currentCrypto: {
      offlineAuth: ['RSA, up to 1984 bits (DDA primarily)'],
      onlineAuth: ['3DES DUKPT'],
      keyManagement: ['RSA-2048 key transport'],
      ecommerce: [
        'TLS 1.2/1.3 ((EC)DHE key exchange, RSA/ECDSA certificate signatures)',
        'ProtectBuy (3DS-based)',
      ],
    },
    pqcPosture: 'shared-standards',
    pqcStance:
      'No network-specific Discover PQC stance or roadmap was found on official Discover or Capital One properties. Discover Network remains operationally distinct inside Capital One and is an equal owner of EMVCo.',
    pqcInitiatives: [
      'Discover representatives participate in EMVCo governance and standards work',
      'The verified shared baseline is EMVCo’s ongoing assessment of offline public-key risk and future protection of remote payments',
      'Capital One says Discover Network, PULSE and Diners Club continue to operate independently after the acquisition',
    ],
    pqcTimeline:
      'Tentative dependency-led plan: continue EMVCo standards work, inventory Discover-specific dependencies, then test and adopt future EMV and payment-security changes. This is an inference; no Discover-specific rollout sequence is public.',
    evidenceBasis:
      'Direct EMVCo and Capital One evidence. The absence of a public Discover roadmap is stated explicitly rather than scored as inactivity.',
    officialSources: [
      {
        label: 'EMVCo — Organisation structure',
        url: 'https://www.emvco.com/about-us/organization-structure/',
      },
      {
        label: 'Capital One — Discover is now part of Capital One',
        url: 'https://www.capitalone.com/about/capital-one-discover/',
      },
      {
        label: 'EMVCo — Quantum Computing and EMV Chip: What’s the Threat? (updated 2026)',
        url: 'https://www.emvco.com/news-publications/quantum-computing-and-emv-chip-whats-the-threat/',
      },
    ],
    radarScores: {
      scale: null,
      offlineExposure: null,
      tokenization: null,
      pqcReadiness: 1,
      regulatoryPressure: null,
      legacyBurden: null,
    },
    radarBasis: {
      scale:
        'Not scored: no dated, comparable card count is established for this network, so its share of the largest cannot be worked out.',
      offlineExposure:
        'Not scored: no network figure on this page shows how much of its card-present estate uses offline authentication.',
      tokenization:
        'Not scored: the page names a token platform but gives no figure or source for its reach.',
      pqcReadiness:
        'Score 1: shared EMVCo standards work only; no network-specific public stance was found.',
      regulatoryPressure:
        'Not scored: no network-specific regulatory evidence is shown on this page.',
      legacyBurden:
        'Not scored: the page lists methods for this network but gives no source for them, and no figure shows how large the legacy base is.',
    },
  },
]
