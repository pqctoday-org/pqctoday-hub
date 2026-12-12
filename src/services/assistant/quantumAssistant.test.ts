// SPDX-License-Identifier: AGPL-3.0-only
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { answer, forgetAssistant } from './adapter'
import type { AssistantAnswer } from './contract'
import { stubKnowledgeFetch } from './testSupport'

type Held = Exclude<AssistantAnswer, { state: 'data-not-loaded' }>
const held = (a: AssistantAnswer | undefined): Held => {
  if (!a || a.state === 'data-not-loaded') throw new Error('the data did not load')
  return a
}

function allLinks(res: Held): string[] {
  const out: string[] = []
  if ('direct' in res && res.direct?.goLink) out.push(res.direct.goLink)
  for (const g of res.groups) {
    for (const r of g.rows) out.push(r.link)
  }
  return out
}

describe('Quantum Assistant direct answers and resource redirection', () => {
  beforeAll(() => {
    forgetAssistant()
    stubKnowledgeFetch()
  })

  afterAll(() => {
    vi.unstubAllGlobals()
    forgetAssistant()
  })

  it('redirects ETSI GS QKD 002 questions to /quantum?id=QT%3AETSI-GS-QKD-002 in References', async () => {
    const res = held(await answer('What is ETSI GS QKD 002?'))
    const links = allLinks(res)
    expect(links.some((l) => l === '/quantum?id=QT%3AETSI-GS-QKD-002')).toBe(true)
    expect(links.some((l) => l.includes('/library?ref=ETSI-GS-QKD-002'))).toBe(false)
    const refGroup = res.groups.find((g) => g.name === 'References')
    expect(refGroup?.rows.some((r) => r.link === '/quantum?id=QT%3AETSI-GS-QKD-002')).toBe(true)
  })

  it('redirects Understanding Quantum Technologies 2026 to /quantum?id=QT%3AQT-0001', async () => {
    const res = held(await answer('Tell me about Understanding Quantum Technologies 2026'))
    const links = allLinks(res)
    expect(links.some((l) => l === '/quantum?id=QT%3AQT-0001')).toBe(true)
    expect(links.some((l) => l.includes('/library?ref=QT-0001'))).toBe(false)
  })

  it('routes quantum computing progress questions to /quantum resources', async () => {
    const res = held(await answer('quantum computing progress'))
    const links = allLinks(res)
    expect(links.some((l) => l === '/quantum' || l.startsWith('/quantum?'))).toBe(true)
  })
})
