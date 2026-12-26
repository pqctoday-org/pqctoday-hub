// SPDX-License-Identifier: AGPL-3.0-only
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { infographicAltText } from '../../common/curiousSummaryData'
import { INFOGRAPHIC_IMAGE_REVISIONS } from '@/data/infographicImageRevisions'

describe('Web Crypto & PQC visual summary', () => {
  it('ships its infographic for the Visual tab', () => {
    expect(
      existsSync(resolve(process.cwd(), 'public/images/infographics/pqcstd_web-crypto-pqc.webp'))
    ).toBe(true)
  })

  it('has its own alt text and an image revision', () => {
    expect(infographicAltText('web-crypto-pqc')).toMatch(/^Seven panels:/)
    expect(INFOGRAPHIC_IMAGE_REVISIONS['web-crypto-pqc']).toMatch(/^[0-9a-f]{16}$/)
  })
})
