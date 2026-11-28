// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { RecordViewer, type ViewerRecord } from './RecordViewer'
import { fipsViewerFacts } from '@/data/fipsStatus'

/** The product's FIPS status and its "via module" note reach the record viewer's key facts, the note in full. */
const NOTE =
  'via module: Ubuntu 24.04 OpenSSL Cryptographic Module (CMVP #5115); Ubuntu 24.04 GnuTLS Cryptographic Module (CMVP #5163); Ubuntu 24.04 Kernel Crypto API Cryptographic Module (CMVP #5215)'

function record(facts: ViewerRecord['facts']): ViewerRecord {
  return {
    tag: 'PRD:ubuntu-24-04-lts',
    typeLabel: 'Product',
    title: 'Ubuntu 24.04 LTS',
    provenance: { reviewed: true },
    facts,
  }
}

function renderViewer(r: ViewerRecord) {
  return render(
    <MemoryRouter>
      <RecordViewer
        record={r}
        onClose={vi.fn()}
        onAskAssistant={vi.fn()}
        onCopyLink={vi.fn()}
        onOpenRelated={vi.fn()}
      />
    </MemoryRouter>
  )
}

describe('RecordViewer: FIPS status and its via-module note', () => {
  it('shows the status word and the whole note, not one cut sentence', () => {
    renderViewer(record(fipsViewerFacts({ fipsStatus: 'Validated', fipsStatusNote: NOTE })))
    const aside = screen.getByRole('complementary')
    expect(within(aside).getByText('FIPS status')).toBeInTheDocument()
    expect(within(aside).getByText('Validated')).toBeInTheDocument()
    expect(within(aside).getByText('FIPS note')).toBeInTheDocument()
    expect(within(aside).getByText(NOTE)).toBeInTheDocument()
  })

  it('shows no FIPS fact for a product without a status', () => {
    renderViewer(record(fipsViewerFacts({})))
    expect(screen.queryByText('FIPS status')).not.toBeInTheDocument()
  })
})
