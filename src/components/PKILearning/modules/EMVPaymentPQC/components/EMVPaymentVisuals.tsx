// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  ProtocolSequenceDiagram,
  type ClaimLadderRung,
  type ProtocolSequenceActor,
  type ProtocolSequenceVariant,
} from '@/components/grammar/infographics'
import { TRANSACTION_FLOWS } from '../data/transactionFlowData'
import { CARD_AUTH_SPECS } from '../data/cardCryptoData'
import { SECTOR_BODIES } from '../data/bankingData'
import { MIGRATION_VECTORS } from '../data/migrationRiskData'
import { EMV_CARD_POPULATION } from '../data/emvCardPopulation'

function buildEmvTransactionSequence(): {
  actors: ProtocolSequenceActor[]
  variants: ProtocolSequenceVariant[]
  flowCount: number
} {
  const actors: ProtocolSequenceActor[] = [
    {
      id: 'card',
      label: 'Card / Wallet',
      sublabel: 'Chip ICC or SE token',
      tone: 'info',
    },
    {
      id: 'terminal',
      label: 'POS Terminal',
      sublabel: 'Merchant reader & CA keys',
      tone: 'warn',
    },
    {
      id: 'acquirer-network',
      label: 'Acquirer & Network',
      sublabel: 'Switch, ISO 8583 & TLS hop',
      tone: 'neutral',
    },
    {
      id: 'issuer',
      label: 'Issuer HSM',
      sublabel: 'ARQC/ARPC & key custody',
      tone: 'ok',
    },
  ]

  const onlineFlow = TRANSACTION_FLOWS.find((f) => f.id === 'online')
  const cdaFlow = TRANSACTION_FLOWS.find((f) => f.id === 'offline-cda')
  const ddaSpec = CARD_AUTH_SPECS.find((s) => s.id === 'dda')
  const rsaKeyBits = ddaSpec?.keySize ?? 1984
  const rsaSigBytes = ddaSpec?.signatureBytes ?? 248

  const variants: ProtocolSequenceVariant[] = [
    {
      id: 'online-auth',
      label: 'Online Authorization & Transit Hops',
      badge: 'HNDL on TLS',
      badgeTone: 'warn',
      summary:
        onlineFlow?.description ??
        'Online EMV authorization combines symmetric card cryptograms with TLS transit hops across acquirer, network, and issuer.',
      messages: [
        {
          id: 'emv-on-cert',
          from: 'card',
          to: 'terminal',
          phaseDivider: 'Card-to-terminal authentication & cryptogram',
          label: 'Prepare offline card authentication (SDA / DDA / CDA)',
          sublabel: `Modeled RSA (up to ${rsaKeyBits} bits / ${rsaSigBytes} B) or Book 2 v4.4 XDA / Kernel 8 ECC`,
          badge: 'Forgery vector',
          tone: 'warn',
          detail:
            'SDA presents issuer-signed static data; DDA and CDA produce Signed Dynamic Application Data (SDAD) with the card’s own key. Breaking signature keys enables card forgery when a CRQC exists, not HNDL decryption of recorded traffic.',
        },
        {
          id: 'emv-on-arqc',
          from: 'card',
          to: 'terminal',
          label: 'Generate symmetric ARQC cryptogram',
          sublabel: 'AES-CMAC or legacy 3DES-CBC MAC from derived session key',
          badge: 'Symmetric',
          tone: 'ok',
          detail:
            'Per-transaction Authorization Request Cryptograms (ARQC) use symmetric keys derived from the card master key and are not broken by Shor’s algorithm.',
        },
        {
          id: 'emv-on-tls',
          from: 'terminal',
          to: 'acquirer-network',
          phaseDivider: 'Transit hops & issuer HSM verification',
          label: 'Terminal → Acquirer & Network switch (TLS + ISO 8583)',
          sublabel:
            'Classical (EC)DHE key exchange is the HNDL target → migrate to RFC 10024 hybrid ML-KEM',
          badge: 'HNDL target',
          tone: 'critical',
          warning:
            'Recorded TLS sessions with classical (EC)DHE key exchange face HNDL exposure; certificate signatures authenticate endpoints separately while ISO 8583 MACs stay symmetric.',
          detail:
            'Upgrading transit links to hybrid ML-KEM TLS 1.3 (RFC 10024) addresses HNDL confidentiality exposure without replacing symmetric ISO 8583 message authentication codes.',
        },
        {
          id: 'emv-on-issuer',
          from: 'acquirer-network',
          to: 'issuer',
          label: 'Forward authorization & verify ARQC in Issuer HSM',
          sublabel: 'Symmetric ARQC check under HSM-derived session key',
          badge: 'Symmetric HSM',
          tone: 'ok',
          detail:
            'Payment HSMs verify the ARQC and generate the Authorization Response Cryptogram (ARPC) using symmetric key hierarchies protected under the Local Master Key (LMK).',
        },
        {
          id: 'emv-on-arpc',
          from: 'issuer',
          to: 'terminal',
          label: 'Return ARPC authorization response',
          sublabel: 'Approve/decline with symmetric 3DES/AES ARPC MAC verified by card',
          badge: 'Symmetric',
          tone: 'ok',
          detail:
            'Real-time issuer verification provides an online defense layer beyond the card’s offline certificate chain.',
        },
      ],
    },
    {
      id: 'offline-cda',
      label: 'Offline CDA (Combined Dynamic Auth)',
      badge: 'Forgery risk',
      badgeTone: 'critical',
      summary:
        cdaFlow?.description ??
        'Offline CDA binds card authentication and transaction integrity into Signed Dynamic Application Data (SDAD) without contacting the issuer.',
      messages: [
        {
          id: 'emv-cda-chain',
          from: 'card',
          to: 'terminal',
          phaseDivider: 'Offline ICC certificate chain & dynamic signature',
          label: 'Present Issuer & ICC certificates to terminal',
          sublabel: `3-level chain up to scheme CA key held in terminal (modeled RSA ${rsaKeyBits}-bit / ${rsaSigBytes} B; Book 2 v4.4 XDA uses ECC)`,
          badge: 'Cert chain',
          tone: 'warn',
          detail:
            'EMV is not RSA-only: Book 2 v4.4 adds ECC-based XDA and Kernel 8 uses blinded ECDH + AES MAC, both also broken by Shor’s algorithm.',
        },
        {
          id: 'emv-cda-sdad',
          from: 'card',
          to: 'terminal',
          label: 'Generate AC + Signed Dynamic Application Data (SDAD)',
          sublabel:
            'Symmetric Application Cryptogram bound to transaction hash via card dynamic signature',
          badge: 'SDAD (CDA)',
          tone: 'critical',
          warning:
            'Offline CDA depends on asymmetric signatures: a CRQC breaking scheme or issuer keys could forge cards passing offline checks — this is a forgery risk, not HNDL.',
          detail:
            'Unlike SDA’s static issuer signature, CDA signs dynamic data including the terminal unpredictable number, Cryptogram Information Data, and transaction hash.',
        },
        {
          id: 'emv-cda-verify',
          from: 'terminal',
          to: 'terminal',
          label: 'Verify SDAD & transaction hash locally',
          sublabel: 'Terminal checks recovered ICC public key and dynamic signature',
          badge: 'Local verify',
          tone: 'info',
          detail:
            'No network round trip occurs during offline approval; terminal firmware and stored scheme CA public keys enforce the entire check.',
        },
        {
          id: 'emv-cda-approve',
          from: 'terminal',
          to: 'card',
          label: 'Offline approval within terminal floor limits',
          sublabel: 'Transaction log stored for later batch clearing without live issuer ARPC',
          badge: 'Offline',
          tone: 'neutral',
          detail:
            'Because the issuer HSM is not contacted in real time, offline transactions have a larger quantum signature-forgery surface than online authorizations.',
        },
      ],
    },
  ]

  return { actors, variants, flowCount: TRANSACTION_FLOWS.length }
}

function buildEmvRegulationLadder(): {
  rungs: ClaimLadderRung[]
  bodyCount: number
  vectorCount: number
} {
  const regionalIds = new Set(['dora', 'mas', 'eu-nis-cg-roadmap'])
  const regionalBodies = SECTOR_BODIES.filter((b) => regionalIds.has(b.id))
  const nonBindingBodies = SECTOR_BODIES.filter((b) => !regionalIds.has(b.id))
  const hndlVectors = MIGRATION_VECTORS.filter((v) => v.hndlExposure)

  const rungs: ClaimLadderRung[] = [
    {
      id: 'emv-rung-nonbinding',
      rungNumber: 1,
      label: 'Non-Binding Sector Horizons & Technical Experiments',
      badge: `${nonBindingBodies.length} of ${SECTOR_BODIES.length} catalogued bodies`,
      tone: 'neutral',
      proves:
        'Shared financial-sector coordination framing and prototype evidence (G7 CEG, UK CMORG, Europol QSFF, FS-ISAC, Nacha roadmap, and BIS Project Leap Phase 2 testing pre-standard CRYSTALS-Dilithium on payment headers).',
      doesNotProve: `Does not impose a legally binding compliance date or uniform algorithm mandate across the global fleet (${EMV_CARD_POPULATION.count} EMV Chip cards as of ${EMV_CARD_POPULATION.asOf} is global context, not a count of RSA or offline-auth cards).`,
      checkHow:
        'G7 CEG roadmap explicitly prioritizes risk-based sequencing rather than fixed regulatory deadlines.',
    },
    {
      id: 'emv-rung-regional',
      rungNumber: 2,
      label: 'Regional Roadmaps & Operational Resilience (NIS2 / DORA / MAS)',
      badge: `${regionalBodies.length} regional / supervisory instruments`,
      tone: 'info',
      proves:
        'Supervisory expectation that regulated institutions maintain cryptographic resilience and transition plans (EU NIS CG end-2030 high-risk transition expectation reaching banks via NIS2/DORA; MAS November 2026 consultation targeting 31 Dec 2030 for critical systems).',
      doesNotProve:
        'Does not establish a single global CNSA-style algorithm mandate or let one bank migrate a multi-hop correspondent settlement chain unilaterally.',
      checkHow:
        'Documented jurisdiction mapping linking DORA/NIS2 cryptographic-agility controls to bank inventory and partner roadmaps.',
    },
    {
      id: 'emv-rung-device',
      rungNumber: 3,
      label: 'Device Approval Regimes vs PQC Mandates',
      badge: 'PCI PTS HSM / POI & EMVCo',
      tone: 'warn',
      proves:
        'PCI PTS HSM and POI approval lifecycles and PCI PIN Security v3.1 rules (Key Blocks under Req. 18-3; Base Derivation Key custody under Req. 20-3) govern any hardware or firmware change.',
      doesNotProve:
        'A PCI listing PQC flag alone does not prove which algorithms are approved (check the device PCI HSM Security Policy), and EMVCo has not yet published a post-quantum card certificate format while FN-DSA (FIPS 206) remains in development.',
      checkHow:
        'Device PCI HSM Security Policy naming supported mechanisms alongside POI firmware approval dates.',
    },
    {
      id: 'emv-rung-enablers',
      rungNumber: 4,
      label: 'Standards-Track Enablers Available Now',
      badge: `${hndlVectors.length} of ${MIGRATION_VECTORS.length} HNDL vectors`,
      tone: 'ok',
      proves:
        'Deployable standards already exist for transit and HSM layers: RFC 10024 (hybrid ML-KEM TLS 1.3 for gateway and network hops), PKCS#11 v3.2 (OASIS ML-KEM mechanisms), and ANSI X9.143 (current key-block standard superseding ANSI X9 TR-31). For terminal remote key loading, the Base Derivation Key (BDK) stays inside the authorized HSM; any conceptual ML-KEM wrap of a derived initial key uses a key-derivation function (KDF) and an authenticated key wrap.',
      doesNotProve:
        'Does not prove end-to-end card-to-issuer PQC readiness without card chip profiles, terminal verification firmware, and cross-network interoperability testing.',
      checkHow:
        'Live hybrid ML-KEM TLS 1.3 handshake telemetry on payment gateways paired with ANSI X9.143 key-block validation in HSMs.',
    },
  ]

  return {
    rungs,
    bodyCount: SECTOR_BODIES.length,
    vectorCount: MIGRATION_VECTORS.length,
  }
}

export const EmvTransactionSequenceVisual: FC = () => {
  const { actors, variants, flowCount } = useMemo(() => buildEmvTransactionSequence(), [])
  return (
    <ProtocolSequenceDiagram
      title="Four-Party EMV Payment Flows: Offline Card Auth, Symmetric ARQC & TLS Transit"
      description="Separates asymmetric offline card authentication (forgery risk), symmetric ARQC/ARPC cryptograms, and classical (EC)DHE TLS transit hops (HNDL target)."
      actors={actors}
      variants={variants}
      variantLabel="Payment authorization mode"
      note={`The four parties are the cardholder, merchant, acquirer, and issuer, connected by the payment network. Summarizes the core cryptography across ${flowCount} workshop flows (${CARD_AUTH_SPECS.length} offline card auth specs: SDA, DDA, CDA) — step through full sequences in Workshop Step 2.`}
      source={`EMVPaymentPQC TRANSACTION_FLOWS (${flowCount}) & CARD_AUTH_SPECS (${CARD_AUTH_SPECS.length})`}
    />
  )
}

export const EmvRegulationLadderVisual: FC = () => {
  const { rungs, bodyCount, vectorCount } = useMemo(() => buildEmvRegulationLadder(), [])
  return (
    <ClaimScopeLadder
      title="Payments PQC Governance & Standards Readiness Ladder"
      description="Distinguishes non-binding sector horizons and regional operational-resilience rules from device approvals and standards-track technical enablers available today."
      rungs={rungs}
      note={`Reconciles all ${bodyCount} catalogued financial-sector bodies and ${vectorCount} payment migration vectors. Global context: ${EMV_CARD_POPULATION.count} EMV Chip cards (${EMV_CARD_POPULATION.asOf}, EMVCo).`}
      source={`EMVPaymentPQC SECTOR_BODIES (${bodyCount}), MIGRATION_VECTORS (${vectorCount}) & EMV_CARD_POPULATION`}
    />
  )
}
