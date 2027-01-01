// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { ShamirSeedBackupWorkshop } from './workshop/ShamirSeedBackupWorkshop'
import { ACCOUNT_TYPE_PROFILES, HW_CLAIM_CARDS } from './data/custodyPqcData'
import { SOURCE_CLAIMS } from './data/sourceClaims'
import * as sectionQuestions from './data/sectionQuestions'
import ragSummary from './rag-summary.md?raw'

describe('CustodyPqcMigration content', () => {
  it('says SLIP-39 guesses can be tested below the threshold, with no outsider digest check', () => {
    const { container } = render(
      <MemoryRouter>
        <ShamirSeedBackupWorkshop />
      </MemoryRouter>
    )
    const text = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(text).toContain('not perfectly secret below t')
    expect(text).toContain('at least 128 bits')
    expect(text).not.toContain('True secret digest')
    expect(text).toContain('sign (the share or its encrypted envelope')
  })

  it('does not say draft EIP-7851 stops permit signatures', () => {
    expect(SOURCE_CLAIMS['DA-15.11'].text).toContain('permit functions, would still accept them')
    const profile = ACCOUNT_TYPE_PROFILES.find((p) => p.id === 'eip7702-eoa')
    expect(profile?.authorizationResidual.join(' ')).toContain('EIP-7851 would not change this')
  })

  it('does not file a key-establishment side-channel study as transaction signing', () => {
    for (const card of HW_CLAIM_CARDS.filter((c) => c.correctPart === 'transaction-signing')) {
      expect(card.statement).not.toMatch(/ML-KEM|side-channel/i)
    }
  })

  it('says Ethereum accounts are not switched to post-quantum signatures automatically', () => {
    for (const text of [JSON.stringify(sectionQuestions), ragSummary]) {
      expect(text).toContain('it will not switch accounts automatically')
      expect(text).not.toMatch(/upgrade existing accounts in place/)
    }
  })

  it('gives individual holders only the advice its sources carry', () => {
    for (const text of [JSON.stringify(sectionQuestions), ragSummary]) {
      expect(text).toContain('BTC holders can lower their risk by not reusing addresses')
      expect(text).toContain('unexpected message about a quantum migration as a likely scam')
      expect(text).not.toMatch(/holders on a Ledger do not need to migrate|products sold as making/)
    }
  })
})
