// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Expander } from '@/components/grammar'
import { CRYPTO_TOOLTIPS, type CryptoTooltipKey } from '../utils/cryptoConstants'

/** A cryptographic term shown as plain inline text; the definition sits in the section's CryptoTermsNote. */
export const CryptoTerm: React.FC<{ term: CryptoTooltipKey }> = ({ term }) => {
  // eslint-disable-next-line security/detect-object-injection
  const entry = CRYPTO_TOOLTIPS[term]
  if (!entry) return null
  return <span className="font-mono text-primary">{entry.title}</span>
}

/** One click-open list of the definitions for the terms used in the text above it. */
export const CryptoTermsNote: React.FC<{ terms: CryptoTooltipKey[] }> = ({ terms }) => {
  const unique = Array.from(new Set(terms)).filter((t) => t in CRYPTO_TOOLTIPS)
  if (unique.length === 0) return null
  return (
    <Expander title="Terms used here" className="mt-3">
      <dl className="space-y-2 type-small text-muted-foreground">
        {unique.map((t) => (
          <div key={t}>
            {/* eslint-disable-next-line security/detect-object-injection */}
            <dt className="font-mono text-foreground">{CRYPTO_TOOLTIPS[t].title}</dt>
            {/* eslint-disable-next-line security/detect-object-injection */}
            <dd>{CRYPTO_TOOLTIPS[t].description}</dd>
          </div>
        ))}
      </dl>
    </Expander>
  )
}
