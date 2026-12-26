// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pronoun follow-ups ("Who enforces it?") put the previous answer's named entity in place of "it"/"its".
 * "it" is left alone only when it points at nothing: a dummy subject in front of "to ..."/"that ..."
 * ("Is it possible to ...", "Is it true that ..."), or in "is it worth doing", "is it time",
 * "is it too late", "does it matter".
 */
import { describe, expect, it } from 'vitest'
import { resolveFollowUp, type PriorTurnContext } from './followUp'

const after = (entity: string): PriorTurnContext => ({
  question: `What is ${entity}?`,
  entity,
  state: 'answered',
})

describe('pronoun follow-ups', () => {
  it.each([
    ['CNSA 2.0', 'Who enforces it?', 'Who enforces CNSA 2.0'],
    ['CNSA 2.0', 'What is its deadline?', 'What is the CNSA 2.0 deadline'],
    // the entity's own "IT" is not a pronoun to replace a second time
    [
      'German IT Security Act',
      'What is its deadline?',
      'What is the German IT Security Act deadline',
    ],
    ['German IT Security Act', 'Who enforces it?', 'Who enforces German IT Security Act'],
    ['BSI IT-Grundschutz', 'When was it updated?', 'When was BSI IT-Grundschutz updated'],
    // an entity that already starts with "the" does not get a second one
    [
      'the EU Cyber Resilience Act',
      'What is its scope?',
      'What is the EU Cyber Resilience Act scope',
    ],
  ])('after %s, "%s" asks "%s"', (entity, q, want) => {
    expect(resolveFollowUp(q, after(entity)).effectiveQuestion).toBe(want)
  })

  it.each([
    ['CNSA 2.0', 'Is it mandatory?', 'Is CNSA 2.0 mandatory'],
    ['FIPS 203', 'Is it required for federal systems?', 'Is FIPS 203 required for federal systems'],
    ['liboqs', 'Is it free?', 'Is liboqs free'],
    ['RSA-2048', 'Is it safe?', 'Is RSA-2048 safe'],
    ['ML-KEM', 'Will it replace ECDH?', 'Will ML-KEM replace ECDH'],
    // a word before "to" that is about the thing itself, not a judgement about an action
    [
      'RSA-2048',
      'Is it vulnerable to quantum attacks?',
      'Is RSA-2048 vulnerable to quantum attacks',
    ],
    ['ML-KEM', 'Is it similar to Kyber?', 'Is ML-KEM similar to Kyber'],
    ['ML-KEM', 'Was it submitted to NIST?', 'Was ML-KEM submitted to NIST'],
    ['ML-KEM', 'Will it be added to TLS 1.3?', 'Will ML-KEM be added to TLS 1.3'],
    ['CNSA 2.0', 'Is it related to FIPS 203?', 'Is CNSA 2.0 related to FIPS 203'],
    ['CNSA 2.0', 'Is it subject to DORA?', 'Is CNSA 2.0 subject to DORA'],
    ['CNSA 2.0', 'Is it mandatory for banks?', 'Is CNSA 2.0 mandatory for banks'],
    // a judgement with only "to <verb>" after it is about the thing itself
    ['RSA-2048', 'Is it safe to use?', 'Is RSA-2048 safe to use'],
    ['liboqs', 'Is it hard to implement?', 'Is liboqs hard to implement'],
    ['RSA-2048', 'Is it safe to use today?', 'Is RSA-2048 safe to use today'],
    ['RSA-2048', 'Is it safe to use in production?', 'Is RSA-2048 safe to use in production'],
    ['liboqs', 'Is it hard to implement in Java?', 'Is liboqs hard to implement in Java'],
    // "time" inside a hyphenated word is not "is it time"
    ['ML-KEM', 'Is it time-consuming?', 'Is ML-KEM time-consuming'],
    ['ML-KEM', 'Is it time-sensitive?', 'Is ML-KEM time-sensitive'],
    // "enough to <verb>" is about the thing itself, like "safe to use"
    [
      'AES-128',
      'Is it enough to resist quantum attacks?',
      'Is AES-128 enough to resist quantum attacks',
    ],
    // "to" in front of a noun phrase names who or what the judgement is for, not an action
    ['CNSA 2.0', 'Is it important to banks?', 'Is CNSA 2.0 important to banks'],
    ['CNSA 2.0', 'Is it important to the EU?', 'Is CNSA 2.0 important to the EU'],
    ['CNSA 2.0', 'Is it important to us?', 'Is CNSA 2.0 important to us'],
    ['CNSA 2.0', 'Is it important to NIST?', 'Is CNSA 2.0 important to NIST'],
    // a name followed by an ordinary preposition, a possessive or a comma is still a name
    ['CNSA 2.0', 'Is it important to NIST in 2026?', 'Is CNSA 2.0 important to NIST in 2026'],
    [
      'CNSA 2.0',
      'Is it important to OpenSSL with TLS 1.3?',
      'Is CNSA 2.0 important to OpenSSL with TLS 1.3',
    ],
    ['CNSA 2.0', "Is it important to NIST's roadmap?", "Is CNSA 2.0 important to NIST's roadmap"],
    [
      'CNSA 2.0',
      'Is it important to NIST, for example?',
      'Is CNSA 2.0 important to NIST, for example',
    ],
    [
      'CNSA 2.0',
      'Is it mandatory for federal systems connected to NSS?',
      'Is CNSA 2.0 mandatory for federal systems connected to NSS',
    ],
  ])('after %s, the referential "%s" is resolved', (entity, q, want) => {
    const r = resolveFollowUp(q, after(entity))
    expect(r.effectiveQuestion).toBe(want)
    expect(r.carriedSubject).toBe(entity)
  })

  it.each([
    'Is it possible to use ML-KEM in TLS today?',
    'Is it true that RSA is broken?',
    'Is it mandatory to migrate before 2030?',
    'Is it too late to start?',
    'Is it worth migrating now?',
    'Is it time to migrate?',
    'Does it matter which library I pick?',
    'Will it be necessary to replace our HSMs?',
    'Is it worth it?',
    'Is it a good idea to migrate now?',
    'Is it still possible to buy RSA-only HSMs?',
    'Is it possible for banks to migrate?',
    'Is it necessary for us to upgrade?',
    'Would it be worth migrating now?',
    'Is it still worth migrating?',
    'Will it matter which library I pick?',
    "Wouldn't it be better to migrate now?",
    "Doesn't it matter which library I pick?",
    'Is it possible for a small bank to migrate?',
    'Is it not possible to migrate now?',
    'Is it possible to migrate?',
    'Is it necessary to upgrade?',
    'Is it a good idea to wait?',
    'Is it safe for banks to wait?',
    // a "for" phrase of any length before "to <verb>"
    'Is it possible for a small regional bank to migrate?',
    'Is it safe for a small regional bank to wait?',
    'Is it enough for banks to wait?',
    'Is it enough that we use AES-256?',
    // "to <verb>" stays an action even when the verb ends in -s or -ss
    'Is it important to focus on key exchange first?',
    'Is it necessary to access the HSM directly?',
    'Is it important to know the deadlines?',
    // an adverb or an -as verb after "to" is not a plural noun
    'Is it necessary to always upgrade?',
    'Is it possible to alias keys?',
    // a "to <noun>" inside the "for" phrase does not hide the "to <verb>" after it
    'Is it mandatory for agencies reporting to NIST to migrate?',
    'Is it safe for links to the EU to fail?',
    // a capitalised word followed by a preposition or particle is a verb ("to SSH into")
    'Is it necessary to SSH into the server?',
    'Is it safe for admins to SSH into it?',
  ])('"%s" has a dummy "it" and is asked as typed', (q) => {
    const r = resolveFollowUp(q, after('CNSA 2.0'))
    expect(r.effectiveQuestion).toBe(q)
    expect(r.carriedSubject).toBeNull()
  })
})
