// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { PROTOCOL_MATRIX, type ProtocolMatrixRow } from '@/data/pqcProtocolMatrix'
import { protocolViewerExtra } from './ProtocolDetail'

describe('protocolViewerExtra openSource', () => {
  it('uses the first latestRelease URL with "Open document" when a finalized release exists', () => {
    const withRelease = PROTOCOL_MATRIX.find((p) => p.latestRelease.some((d) => Boolean(d.url)))
    expect(withRelease).toBeDefined()
    const extra = protocolViewerExtra(withRelease!)
    expect(extra.openSource).toEqual({
      href: withRelease!.latestRelease.find((d) => d.url)!.url,
      label: 'Open document',
    })
  })

  it('falls back to latestDraft when latestRelease has no URL, and then to sources', () => {
    const base = PROTOCOL_MATRIX[0]
    const draftOnly: ProtocolMatrixRow = {
      ...base,
      latestRelease: [],
      latestDraft: [
        {
          id: 'draft-test',
          title: 'Test Draft',
          date: '2026-12-01',
          url: 'https://datatracker.ietf.org/doc/draft-test/',
        },
      ],
      sources: [{ label: 'Source', url: 'https://example.org/source' }],
    }
    expect(protocolViewerExtra(draftOnly).openSource).toEqual({
      href: 'https://datatracker.ietf.org/doc/draft-test/',
      label: 'Open document',
    })

    const sourceOnly: ProtocolMatrixRow = {
      ...base,
      latestRelease: [],
      latestDraft: [],
      sources: [{ label: 'Source', url: 'https://example.org/source' }],
    }
    expect(protocolViewerExtra(sourceOnly).openSource).toEqual({
      href: 'https://example.org/source',
      label: 'Open document',
    })

    const noUrls: ProtocolMatrixRow = {
      ...base,
      latestRelease: [],
      latestDraft: [],
      sources: [],
    }
    expect(protocolViewerExtra(noUrls).openSource).toBeUndefined()
  })
})
