// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { DatabaseEncryptionIntroduction } from './components/DatabaseEncryptionIntroduction'
import {
  BYOK_ARCHITECTURES,
  DATABASE_PROFILES,
  QUERYABLE_ENCRYPTION_SCHEMES,
  TDE_MIGRATION_STEPS,
} from './data/databaseConstants'
import mapperSource from './workshop/EncryptionLayerMapper.tsx?raw'
import labSource from './workshop/QueryableEncryptionLab.tsx?raw'

const profile = (id: string) => JSON.stringify(DATABASE_PROFILES.find((p) => p.id === id))

describe('which key protects the data key', () => {
  it('does not give Oracle TDE an RSA wrap', () => {
    expect(profile('oracle')).not.toMatch(/RSA/)
    expect(mapperSource).not.toContain('Oracle TCE')
    expect(TDE_MIGRATION_STEPS[0].classicalApproach).toContain('Oracle TDE master key (symmetric)')
  })

  it('does not say MongoDB always wraps data keys with RSA-OAEP', () => {
    expect(profile('mongodb')).not.toContain('RSA-OAEP')
    expect(mapperSource).not.toContain('using RSA-OAEP')
    expect(labSource).toContain('wraps (method set by the KMS provider)')
  })

  it('does not show ML-KEM encapsulating the data key itself', () => {
    const hyok = BYOK_ARCHITECTURES.find((a) => a.id === 'hyok')
    expect(hyok?.diagram.join(' ')).not.toContain('encapsulate DEK')
  })

  it('does not say MongoDB has no text search on encrypted fields', () => {
    expect(QUERYABLE_ENCRYPTION_SCHEMES[0].limitations).not.toMatch(/No text search/)
  })
})

describe('data-at-rest strategy chooser', () => {
  it('records low-value data as an accepted risk and keeps crypto-shred for end of use', () => {
    render(
      <MemoryRouter>
        <DatabaseEncryptionIntroduction onNavigateToWorkshop={vi.fn()} />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByText('Lab: Data-at-Rest Strategy Chooser'))
    fireEvent.click(screen.getByRole('button', { name: 'Low value' }))
    expect(screen.getByText('Recommended: Accept and monitor')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'End of use, no retention duty' }))
    expect(screen.getByText('Recommended: Crypto-shred')).toBeInTheDocument()
  })
})
