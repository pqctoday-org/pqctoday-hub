// SPDX-License-Identifier: AGPL-3.0-only
// One plain sentence for each Critical attack on the tour: what is at risk, and why it matters. Each
// shortens the record's own description. `recordHash` is the description it was written from, so a
// changed record fails cityTourText.test.ts until its sentence is read again.
import { hash32 } from '@/components/Assistant/askedKey'
import type { ThreatData } from '@/data/threatsData'

export interface TourSentence {
  text: string
  recordHash: string
}

export function threatRecordHash(t: Pick<ThreatData, 'description' | 'cryptoAtRisk'>): string {
  return hash32(`${t.description}\n${t.cryptoAtRisk}`)
}

export const TOUR_SENTENCES: Readonly<Record<string, TourSentence>> = {
  'CI-007': {
    text: 'Secure Boot checks a machine’s software before it starts, and CISA warns that a quantum computer could let malware pass that check in industrial systems and stay hidden.',
    recordHash: 'a836e9c4',
  },
  'IT-011': {
    text: 'Computers install any operating system update that carries a valid signature, and ENISA warns that a quantum computer could fake that signature and block later repairs.',
    recordHash: '55b120a4',
  },
  'CI-006': {
    text: 'Software for power stations and control rooms is trusted because of its supplier’s signing key, which a quantum computer could work out and use to sign harmful code.',
    recordHash: '1047ec9a',
  },
  'RETAIL-001': {
    text: 'Card numbers sent over public networks rely on keys and certificates such as RSA and ECC, which NIST plans to stop allowing after 2035 because a quantum computer could break them.',
    recordHash: 'dee8bb4f',
  },
  'MEDIA-002': {
    text: 'Three systems that stop films and series being copied, Widevine, FairPlay and PlayReady, run on billions of devices and have no post-quantum protection.',
    recordHash: 'ce4f7d9f',
  },
  'AUTO-001': {
    text: 'Cars and roadside units trust each other through certificates that a quantum computer could fake, and these devices may stay in use for about 20 years.',
    recordHash: 'aa22d4e4',
  },
  'CRYPTO-001': {
    text: 'Some Bitcoin addresses, including early, reused and Taproot ones, rest on signatures that a quantum computer could break.',
    recordHash: 'ea13c7af',
  },
  'CRYPTO-002': {
    text: 'Once an Ethereum account has sent a transaction its public key can be seen by anyone, and a quantum computer could work out the private key that controls the account.',
    recordHash: 'd39c1a69',
  },
  'CRYPTO-003': {
    text: 'An attacker can store a copy of the ledger today and reveal its protected data later, and a later move to new cryptography does not protect what was already recorded.',
    recordHash: '95df83a0',
  },
  'CROSS-009': {
    text: 'The signatures that show an internet address record is genuine use RSA and ECDSA, which a quantum computer could forge, and post-quantum signatures are too large for a usual reply.',
    recordHash: 'a4fcb64e',
  },
  'FIN-002': {
    text: 'Financial records and long-term contracts kept on a blockchain can be stored by an attacker now and decrypted later with a quantum computer.',
    recordHash: '49383148',
  },
  'LEG-001': {
    text: 'Signed documents may need checking again years later, when a quantum computer could have made today’s RSA and ECDSA signatures insecure.',
    recordHash: '47ebbdad',
  },
  'GOV-001': {
    text: 'A future quantum computer could break the public-key cryptography still used on US National Security Systems, both classified and unclassified.',
    recordHash: '51ab246e',
  },
  'AUS-GOV-001': {
    text: 'State-sponsored attackers routinely target Australian government networks, and a quantum computer could open communications that rely on today’s public-key cryptography.',
    recordHash: 'b3aa16c4',
  },
  'HLTH-002': {
    text: 'Only 4% of healthcare and life sciences organizations have encrypted 80% or more of their sensitive cloud data, and 59% are concerned that today’s data will be decrypted in the future.',
    recordHash: 'd5dfa17a',
  },
  'GOVID-001': {
    text: 'A quantum attacker could work out an issuer’s private key from its certificate and issue fraudulent passports.',
    recordHash: 'db92a267',
  },
  'CROSS-010': {
    text: 'RSA signatures say which network may announce an internet route, and a quantum computer could forge one so that an attacker’s own route passes the check.',
    recordHash: 'deb059ad',
  },
  'TELCO-001': {
    text: 'Operators store subscribers’ call and location history, and sensitive data on 5G links can be recorded now and decrypted later.',
    recordHash: 'd7650964',
  },
  'ENERGY-002': {
    text: 'US rules require nuclear plants to protect the digital systems behind safety, security and emergency preparedness, including the secrecy and accuracy of their data and software.',
    recordHash: '46210313',
  },
  'CRIT-002': {
    text: 'Many industrial control systems still use RSA, which a quantum computer could break, so encrypted messages collected today could be decrypted later.',
    recordHash: '17e7f053',
  },
}

/** The tour's sentence for a record; for one without its own, the start of its description. */
export function tourSentence(t: ThreatData): string {
  if (Object.hasOwn(TOUR_SENTENCES, t.threatId)) return TOUR_SENTENCES[t.threatId].text
  return t.description.split(/(?<=\.)\s/)[0] ?? t.description
}
