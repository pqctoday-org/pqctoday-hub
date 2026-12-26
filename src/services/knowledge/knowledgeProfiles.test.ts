// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  forgetKnowledgeProfiles,
  getEntityProfile,
  loadKnowledgeProfiles,
  type KnowledgeProfilesDoc,
} from './knowledgeProfiles'

const SAMPLE_DOC: KnowledgeProfilesDoc = {
  schema: 'knowledge-profiles/1',
  counts: { profiles: 1, facts: 2 },
  profiles: {
    'CMP:CNSA-2': {
      id: 'CMP:CNSA-2',
      type: 'compliance',
      label: 'CNSA 2.0',
      summary:
        'NSA post-quantum algorithm suite and migration milestones for national security systems.',
      time_span: '2025–2035',
      facts: [
        {
          text: 'Requires ML-KEM-1024 and ML-DSA-87 for NSS deployments.',
          source_id: 'CMP:CNSA-2',
        },
        {
          text: 'Software and firmware signing transitions begin in 2025.',
          source_id: 'LIB:CNSA-2-FAQ',
        },
      ],
    },
  },
}

afterEach(() => {
  forgetKnowledgeProfiles()
  vi.restoreAllMocks()
})

describe('knowledgeProfiles loader', () => {
  it('fetches /data/knowledge-profiles.json once and caches the result', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_DOC), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    const first = await loadKnowledgeProfiles()
    const second = await loadKnowledgeProfiles()
    const profile = await getEntityProfile('CMP:CNSA-2')

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(fetchSpy).toHaveBeenCalledWith('/data/knowledge-profiles.json')
    expect(first).toBe(second)
    expect(profile?.label).toBe('CNSA 2.0')
    expect(profile?.facts).toHaveLength(2)
  })

  it('returns null for unknown, empty, or prototype-named ids', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_DOC), { status: 200 })
    )

    expect(await getEntityProfile('UNKNOWN:1')).toBeNull()
    expect(await getEntityProfile('')).toBeNull()
    expect(await getEntityProfile('constructor')).toBeNull()
    expect(await getEntityProfile('toString')).toBeNull()
  })

  it('gracefully returns an empty map without throwing on HTTP 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Not found', { status: 404 }))

    const profiles = await loadKnowledgeProfiles()
    expect(profiles).toEqual({})
    expect(await getEntityProfile('CMP:CNSA-2')).toBeNull()
  })

  it('gracefully returns an empty map without throwing on network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network error'))

    const profiles = await loadKnowledgeProfiles()
    expect(profiles).toEqual({})
    expect(await getEntityProfile('CMP:CNSA-2')).toBeNull()
  })

  it('gracefully returns an empty map when payload lacks profiles', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ schema: 'knowledge-profiles/1' }), { status: 200 })
    )

    expect(await loadKnowledgeProfiles()).toEqual({})
  })

  it('forgetKnowledgeProfiles resets the cache so a subsequent call fetches again', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('Not found', { status: 404 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(SAMPLE_DOC), { status: 200 }))

    expect(await getEntityProfile('CMP:CNSA-2')).toBeNull()
    forgetKnowledgeProfiles()
    expect((await getEntityProfile('CMP:CNSA-2'))?.label).toBe('CNSA 2.0')
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })
})
