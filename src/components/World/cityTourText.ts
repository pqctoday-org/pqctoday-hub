// SPDX-License-Identifier: AGPL-3.0-only
// A plain title and one plain sentence for each Critical attack on the tour: what is at risk, and why
// it matters. Each shortens the record's own description. `recordHash` is the description it was written from, so a
// changed record fails cityTourText.test.ts until its sentence is read again.
import { hash32 } from '@/components/Assistant/askedKey'
import type { ThreatData } from '@/data/threatsData'
import { threatHeadline } from './cityThreats'

export interface TourSentence {
  /** What could happen, in a few plain words; the published title stands under the sentence. */
  title?: string
  text: string
  recordHash: string
}

export function threatRecordHash(t: Pick<ThreatData, 'description' | 'cryptoAtRisk'>): string {
  return hash32(`${t.description}\n${t.cryptoAtRisk}`)
}

export const TOUR_SENTENCES: Readonly<Record<string, TourSentence>> = {
  'CI-007': {
    title: 'Hidden malware could pass the start-up check',
    text: 'Secure Boot checks a machine’s software before it starts, and CISA warns that a quantum computer could let malware pass that check in industrial systems and stay hidden.',
    recordHash: 'a836e9c4',
  },
  'IT-011': {
    title: 'A fake update could take control of computers',
    text: 'Computers install any operating system update that carries a valid signature, and ENISA warns that a quantum computer could fake that signature and block later repairs.',
    recordHash: '55b120a4',
  },
  'CI-006': {
    title: 'Harmful code could carry a supplier’s signature',
    text: 'Software for power stations and control rooms is trusted because of its supplier’s signing key, which a quantum computer could work out and use to sign harmful code.',
    recordHash: '1047ec9a',
  },
  'RETAIL-001': {
    title: 'Card numbers rely on keys that are due to be retired',
    text: 'Card numbers sent over public networks rely on keys and certificates such as RSA and ECC, which NIST plans to stop allowing after 2035 because a quantum computer could break them.',
    recordHash: 'dee8bb4f',
  },
  'MEDIA-002': {
    title: 'Film and series copy protection is not ready for quantum computers',
    text: 'Three systems that stop films and series being copied, Widevine, FairPlay and PlayReady, run on billions of devices and have no post-quantum protection.',
    recordHash: 'ce4f7d9f',
  },
  'AUTO-001': {
    title: 'Fake certificates could pose as cars or roadside units',
    text: 'Cars and roadside units trust each other through certificates that a quantum computer could fake, and these devices may stay in use for about 20 years.',
    recordHash: 'aa22d4e4',
  },
  'CRYPTO-001': {
    title: 'The signatures behind some Bitcoin addresses could be broken',
    text: 'Some Bitcoin addresses, including early, reused and Taproot ones, rest on signatures that a quantum computer could break.',
    recordHash: 'ea13c7af',
  },
  'CRYPTO-002': {
    title: 'The key to an Ethereum account could be worked out',
    text: 'Once an Ethereum account has sent a transaction its public key can be seen by anyone, and a quantum computer could work out the private key that controls the account.',
    recordHash: 'fc60b0d9',
  },
  'CRYPTO-003': {
    title: 'A shared ledger copied today could be read later',
    text: 'An attacker can store a copy of the ledger today and reveal its protected data later, and a later move to new cryptography does not protect what was already recorded.',
    recordHash: '95df83a0',
  },
  'CROSS-009': {
    title: 'Internet addresses could be faked',
    text: 'The signatures that show an internet address record is genuine use RSA and ECDSA, which a quantum computer could forge, and post-quantum signatures are too large for a usual reply.',
    recordHash: 'a4fcb64e',
  },
  'FIN-002': {
    title: 'Financial records copied today could be read later',
    text: 'Financial records and long-term contracts kept on a blockchain can be stored by an attacker now and decrypted later with a quantum computer.',
    recordHash: '49383148',
  },
  'LEG-001': {
    title: 'Old signed documents could become hard to trust',
    text: 'Signed documents may need checking again years later, when a quantum computer could have made today’s RSA and ECDSA signatures insecure.',
    recordHash: '47ebbdad',
  },
  'GOV-001': {
    title: 'Keys on US national security systems could be broken',
    text: 'A future quantum computer could break the public-key cryptography still used on US National Security Systems, both classified and unclassified.',
    recordHash: '51ab246e',
  },
  'AUS-GOV-001': {
    title: 'Attackers could open Australian government messages',
    text: 'State-sponsored attackers routinely target Australian government networks, and a quantum computer could open communications that rely on today’s public-key cryptography.',
    recordHash: 'b3aa16c4',
  },
  'HLTH-002': {
    title: 'Health data in the cloud could be read later',
    text: 'Only 4% of healthcare and life sciences organizations have encrypted 80% or more of their sensitive cloud data, and 59% are concerned that today’s data will be decrypted in the future.',
    recordHash: 'e57486ad',
  },
  'GOVID-001': {
    title: 'Fraudulent passports could carry a genuine signature',
    text: 'A quantum attacker could work out an issuer’s private key from its certificate and issue fraudulent passports.',
    recordHash: 'db92a267',
  },
  'CROSS-010': {
    title: 'Internet traffic could be sent an attacker’s way',
    text: 'RSA signatures say which network may announce an internet route, and a quantum computer could forge one so that an attacker’s own route passes the check.',
    recordHash: 'deb059ad',
  },
  'TELCO-001': {
    title: 'Phone data recorded today could be read later',
    text: 'Operators store subscribers’ call and location history, and sensitive data on 5G links can be recorded now and decrypted later.',
    recordHash: 'd7650964',
  },
  'ENERGY-002': {
    text: 'US rules require nuclear plants to protect the digital systems behind safety, security and emergency preparedness, including the secrecy and accuracy of their data and software.',
    recordHash: '46210313',
  },
  'CRIT-002': {
    title: 'Messages between industrial machines could be read later',
    text: 'Many industrial control systems still use RSA, which a quantum computer could break, so encrypted messages collected today could be decrypted later.',
    recordHash: 'a2a3c762',
  },
}

/** The tour's sentence for a record; for one without its own, the start of its description. */
export function tourSentence(t: ThreatData): string {
  if (Object.hasOwn(TOUR_SENTENCES, t.threatId)) return TOUR_SENTENCES[t.threatId].text
  return t.description.split(/(?<=\.)\s/)[0] ?? t.description
}

/** What the tour calls an attack: its plain title, or the published one for a record without. */
export function tourTitle(t: ThreatData): string {
  const own = Object.hasOwn(TOUR_SENTENCES, t.threatId)
    ? TOUR_SENTENCES[t.threatId].title
    : undefined
  return own ?? publishedTitle(t)
}

/** The record's published title. Where it says “HNDL”, the City's own name for that attack stands. */
export function publishedTitle(t: ThreatData): string {
  return threatHeadline(t)
    .replace(/^HNDL\b/, '“Decrypt later”')
    .replace(/\bHNDL\b/g, '“decrypt later”')
}
