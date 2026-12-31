// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { loadGlossary } from '@/data/glossary'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'
import { buildGlossaryLookup } from '@/utils/glossaryLookup'
import { CityText } from './CityText'
import { libraryRecord, publisherInWords } from './cityRecords'
import { GLOSSARY_WORDS, algorithmShort, protocolInWords } from './cityWords'

async function glossaryLoaded() {
  const { unmount } = render(<InlineTooltip term="TLS" />)
  await act(async () => {
    await loadGlossary()
  })
  unmount()
}

describe('the words a City text explains', () => {
  it('are in the glossary when they say they are', async () => {
    const lookup = buildGlossaryLookup(await loadGlossary())
    const missing = Object.values(GLOSSARY_WORDS).filter((t) => !lookup.has(t.toLowerCase()))
    expect(missing).toEqual([])
  })

  it('are explained where they first stand, and only there', async () => {
    await glossaryLoaded()
    const { container } = render(
      <MemoryRouter>
        <CityText>TLS and PIV. TLS and PIV again, and ML-KEM-768.</CityText>
      </MemoryRouter>
    )
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(container).toHaveTextContent(
      'TLS and PIV (US federal staff smart card). TLS and PIV again, and ML-KEM-768.'
    )
  })

  it('show a protocol and an algorithm by name, never by id', () => {
    for (const { id } of PROTOCOL_MATRIX) expect(protocolInWords(id)).not.toMatch(/^[a-z0-9-]+$/)
    expect(protocolInWords('tls-1-3')).toBe('TLS 1.3 (secure connections)')
    expect(protocolInWords('no-such-id')).toBe('another protocol')
    expect(algorithmShort('RSA-kex')).toBe('RSA')
  })
})

describe('a Library document in the City', () => {
  it('is named by its title, and not at all when the Library does not hold it', () => {
    expect(libraryRecord('NIST IR 8547')?.title).toBe(
      'Transition to Post-Quantum Cryptography Standards'
    )
    expect(libraryRecord('no such document')).toBeUndefined()
  })

  it('names one or two publishers, and the first of more', () => {
    expect(publisherInWords('NIST')).toBe('NIST')
    expect(publisherInWords('OMB; White House')).toBe('OMB and White House')
    expect(publisherInWords('Ann Example (Lab A); Bo Example; Cy Example')).toBe(
      'Ann Example and others'
    )
  })
})
