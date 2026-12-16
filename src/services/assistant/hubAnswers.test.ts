// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FAQ_DATA } from '@/components/FAQ/faqData'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import needsFile from './data/needs.generated.json'
import { HubAnswers, type HubNeed, type HubQuantumData } from './engine/hubAnswers'
import { readable } from './engine/hubText'
import { hubQuantumData } from './hubQuantumData'

const json = <T>(name: string) => JSON.parse(readFileSync(`public/data/${name}`, 'utf8')) as T
const core = json<KnowledgeCore>('knowledge-core.json')
const text = json<KnowledgeTextFile>('knowledge-text.json')
const faq = FAQ_DATA.flatMap((c) => c.items)
const needs = needsFile as HubNeed[]
const quantum = hubQuantumData()
const squash = (s: string) => s.replace(/\s+/g, ' ').trim()
const build = (
  over: { core?: KnowledgeCore; faq?: typeof faq; quantum?: HubQuantumData; needs?: HubNeed[] } = {}
) =>
  new HubAnswers(
    over.core ?? core,
    text,
    over.faq ?? faq,
    over.quantum ?? quantum,
    over.needs ?? needs
  )

describe('answers are read from the Hub when the question is asked', () => {
  const hub = build()

  it('gives the sizes the records hold, and other sizes when the records change', () => {
    const q = 'What is the signature size of ML-DSA?'
    const rec = core.records.find((r) => r.id === 'ALG:ml-dsa-44')!
    const held = Number(rec.fields!.signature_ciphertext_bytes)
    expect(hub.answer(q)!.value).toContain(`${held.toLocaleString('en-US')} bytes`)
    const changed = build({
      core: {
        ...core,
        records: core.records.map((r) =>
          r.id === rec.id
            ? { ...r, fields: { ...r.fields, signature_ciphertext_bytes: '1234' } }
            : r
        ),
      },
    })
    expect(changed.answer(q)!.value).toContain('1,234 bytes')
  })

  it('says qubit counts are estimates, gives their range, and follows the data', () => {
    const q = 'How many qubits are needed to break RSA-2048?'
    const value = hub.answer(q)!.value
    expect(value).toMatch(/^Nobody knows/)
    expect(value).toMatch(/estimates/)
    const all = quantum.estimates.map((e) => e.physicalQubits)
    expect(value).toContain(Math.min(...all).toLocaleString('en-US'))
    expect(value).toContain(Math.max(...all).toLocaleString('en-US'))
    const none = build({ quantum: { ...quantum, estimates: [] }, needs: [] }).answer(q)
    expect(none?.reader).not.toBe('qubits')
  })

  it('gives no date for a quantum computer, only the forecast and who made it', () => {
    for (const q of ['When will quantum computers break RSA?', 'When is Q-Day?']) {
      const value = hub.answer(q)!.value
      expect(value, q).toMatch(/^Nobody knows; there are forecasts only/)
      expect(value, q).toMatch(/experts/)
    }
  })
})

describe('the ways people ask', () => {
  it('points every quote at a sentence that stands in the Hub', () => {
    const gone: string[] = []
    for (const n of needs) {
      expect(n.ask.length, n.need).toBeGreaterThan(0)
      expect(n.read.length, n.need).toBeGreaterThan(0)
      expect(n.quotes.length > 0, n.need).toBe(n.answerable)
      for (const x of n.quotes) {
        const entry = text.entries[x.id]
        const source =
          x.id === 'PAGE:faq'
            ? faq.find((f) => squash(f.question) === squash(x.question ?? ''))?.answer
            : x.question
              ? entry?.qa?.find((i) => squash(i.question) === squash(x.question!))?.answer
              : (entry?.full ?? core.records.find((r) => r.id === x.id)?.extract)
        if (!squash(source ?? '').includes(squash(x.text)))
          gone.push(`${n.need}: ${x.text.slice(0, 60)}`)
      }
    }
    expect(gone).toEqual([])
  })

  const one: HubNeed = {
    need: 'a test need',
    ask: ['why do zebras like lattices'],
    answerable: true,
    quotes: [{ id: 'PAGE:faq', question: 'Savanna?', text: 'Zebras like lattices.' }],
    read: [{ id: 'GL:ml-kem' }],
  }
  const zebra = { question: 'Savanna?', answer: 'Zebras like lattices. They do.' }

  it('gives no answer once the quoted sentence is no longer in its source', () => {
    const q = 'Why do zebras like lattices?'
    const held = build({ needs: [one], faq: [...faq, zebra as (typeof faq)[number]] })
    expect(held.answer(q)?.value).toBe('Zebras like lattices.')
    const edited = { ...zebra, answer: 'Zebras prefer grass.' } as (typeof faq)[number]
    expect(build({ needs: [one], faq: [...faq, edited] }).answer(q)?.reader).not.toBe('need')
  })

  it('answers a known gap with resources only', () => {
    const gap = build({ needs: [{ ...one, answerable: false, quotes: [] }] })
    const q = 'Why do zebras like lattices?'
    expect(gap.answer(q)).toBeNull()
    expect(gap.sources(q)[0].id).toBe('GL:ml-kem')
  })

  it('shows a quote without the marks that only style a page, and keeps its words', () => {
    expect(readable('Use `ML-KEM-768` &mdash; an attacker&apos;s **first** target &unknown;')).toBe(
      "Use ML-KEM-768 — an attacker's first target &unknown;"
    )
  })
})
