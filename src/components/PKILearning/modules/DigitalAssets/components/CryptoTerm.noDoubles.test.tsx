// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import path from 'node:path'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CryptoTerm } from './CryptoTerm'
import { CRYPTO_TOOLTIPS, type CryptoTooltipKey } from '../utils/cryptoConstants'

const ROOT = path.resolve(__dirname, '..')
const FILES = [
  'components/BlockchainCryptoIntroduction.tsx',
  'components/PQCThreatSummary.tsx',
  'flows/BitcoinFlow.tsx',
  'flows/SolanaFlow.tsx',
  'flows/ethereum/useEthereumKeyGeneration.tsx',
  'flows/ethereum/useEthereumTransaction.tsx',
  'flows/ethereum/useEthereumVerification.tsx',
]

/** The text a step description shows: each CryptoTerm is replaced by what it renders. */
function shownText(jsx: string): string {
  return jsx
    .replace(/<CryptoTerm term="([\w-]+)" \/>/g, (_, term: string) => {
      const { container } = render(<CryptoTerm term={term as CryptoTooltipKey} />)
      return ` ${container.textContent ?? ''} `
    })
    .replace(/\{' '\}/g, ' ')
    .replace(/<CryptoTermsNote[^>]*\/>/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
}

/** Adjacent words that repeat each other ("Ed25519 Ed25519", "nonce Nonce", "instruction instructions"). */
function doubles(text: string): string[] {
  const key = (w: string) => w.toLowerCase().replace(/s$/, '')
  const out: string[] = []
  // Only words with nothing but space between them: "EdDSA. EdDSA derives" is fine prose.
  for (const [, a, b] of text.matchAll(/([A-Za-z][\w-]*)\s+(?=([A-Za-z][\w-]*))/g)) {
    if (b.length > 2 && key(a) === key(b)) out.push(`${a} ${b}`)
  }
  return out
}

/** Prose words as letters and digits only, so "Keccak - 256" and "Keccak-256" compare equal. */
function proseWords(jsx: string): string[] {
  return jsx
    .replace(/\{' '\}/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .split(/\s+/)
    .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(Boolean)
}

/**
 * A term repeats its prose when the words right before it end with the start of its rendered
 * label ("recovery parameter" + "Recovery Parameter (v)", "Keccak - 256" + "Keccak-256"), or the
 * words right after it begin with the end of the label.
 */
function repeatsProse(before: string, after: string, label: string): boolean {
  const lw = proseWords(label)
  // A sentence break between the term and the prose ends the comparison ("EdDSA. EdDSA derives").
  const bw = /[.;:!?]\s*$/.test(before.replace(/\{' '\}/g, ' ')) ? [] : proseWords(before)
  const aw = /^\s*[.;:!?]/.test(after) ? [] : proseWords(after)
  for (let k = 1; k <= lw.length; k++) {
    const head = lw.slice(0, k).join('')
    const tail = lw.slice(lw.length - k).join('')
    for (let j = 1; j <= Math.min(4, bw.length); j++) {
      if (bw.slice(bw.length - j).join('') === head) return true
    }
    for (let j = 1; j <= Math.min(4, aw.length); j++) {
      if (aw.slice(0, j).join('') === tail) return true
    }
  }
  return false
}

describe('Digital Assets terms are not printed twice', () => {
  it('no term sits next to prose that already names it', () => {
    const found: string[] = []
    for (const file of FILES) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8')
      for (const m of src.matchAll(/<CryptoTerm term="([\w-]+)" \/>/g)) {
        const { container } = render(<CryptoTerm term={m[1] as CryptoTooltipKey} />)
        const label = container.textContent ?? ''
        const at = m.index ?? 0
        const before = src.slice(Math.max(0, at - 80), at)
        const after = src.slice(at + m[0].length, at + m[0].length + 80)
        if (repeatsProse(before, after, label)) found.push(`${file}: ${m[1]} (${label})`)
      }
    }
    expect(found).toEqual([])
  })

  it('every term the lessons use has a definition', () => {
    for (const file of FILES) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8')
      for (const [, term] of src.matchAll(/<CryptoTerm term="([\w-]+)" \/>/g)) {
        expect(CRYPTO_TOOLTIPS, `${file}: ${term}`).toHaveProperty(term)
      }
    }
  })

  it('no description or section reads a term next to the same word', () => {
    const found: string[] = []
    for (const file of FILES) {
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8')
      // JSX fragments holding prose: step descriptions and introduction sections.
      for (const [, body] of src.matchAll(/<>([\s\S]*?)<\/>/g)) {
        if (!body.includes('CryptoTerm')) continue
        for (const d of doubles(shownText(body))) found.push(`${file}: ${d}`)
      }
    }
    expect(found).toEqual([])
  })
})
