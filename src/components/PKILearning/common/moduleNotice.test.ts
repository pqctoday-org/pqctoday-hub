// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { MANIFEST_BY_ID } from '../manifest/registry'
import { MODULE_VENDOR_NOTICE, VENDOR_NOTICE_NOT_A, moduleNoticeFor } from './moduleNotice'

describe('the one notice line that replaces the product-coverage box', () => {
  it('covers the 24 lessons that listed vendor products, and each is a real lesson', () => {
    const ids = Object.keys(MODULE_VENDOR_NOTICE)
    expect(ids).toHaveLength(24)
    for (const id of ids) expect(MANIFEST_BY_ID[id], id).toBeDefined()
  })

  it('says what the products could be mistaken for, in the words the old box used', () => {
    expect(VENDOR_NOTICE_NOT_A).toBe('an exhaustive list of products')
    expect(moduleNoticeFor('hsm-pqc')?.notA).toBe(VENDOR_NOTICE_NOT_A)
  })

  it('"More ›" opens the Migrate domain the old box opened', () => {
    expect(moduleNoticeFor('hsm-pqc')?.moreHref).toBe('/migrate?domain=hsm')
    expect(moduleNoticeFor('kms-pqc')?.moreHref).toBe('/migrate?domain=kms')
    expect(moduleNoticeFor('tls-basics')?.moreHref).toBe('/migrate?domain=tls')
    // a lesson with no domain of its own takes its layer's
    expect(moduleNoticeFor('crypto-dev-apis')?.moreHref).toMatch(/^\/migrate/)
  })

  it('a lesson that lists no products has none', () => {
    expect(moduleNoticeFor('quantum-threats')).toBeUndefined()
    expect(moduleNoticeFor('pqc-101')).toBeUndefined()
  })

  it('the old box is gone: nothing in src draws or imports it', () => {
    const root = join(process.cwd(), 'src')
    const hits: string[] = []
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.(tsx?|jsx?)$/.test(name) && !name.endsWith('moduleNotice.test.ts')) {
          if (/<VendorCoverageNotice|import .*VendorCoverageNotice/.test(readFileSync(p, 'utf8')))
            hits.push(p)
        }
      }
    }
    walk(root)
    expect(hits).toEqual([])
  })
})
