// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { CopyButton } from '@/components/ui/CopyButton'
import { Expander } from '@/components/grammar'
import {
  detectCryptoType,
  getCryptoColorClass,
  isBitcoinAddress,
  isEthereumAddress,
  isSolanaAddress,
  isHexValue,
} from '../utils/outputFormatters'
import { loadPkcs11Glossary } from '@/data/glossary'

interface OutputFormatterProps {
  output: string
  className?: string
}

let _pkcs11Loaded = false
let GLOSSARY_LOOKUP: Record<string, string> = {}
let GLOSSARY_REGEX = /(?:)/

const ensurePkcs11Glossary = async () => {
  if (_pkcs11Loaded) return
  const terms = await loadPkcs11Glossary()
  GLOSSARY_LOOKUP = terms.reduce(
    (acc, t) => ({ ...acc, [t.term]: t.definition }),
    {} as Record<string, string>
  )
  if (terms.length > 0) {
    GLOSSARY_REGEX = new RegExp(
      '(' +
        [...terms]
          .sort((a, b) => b.term.length - a.term.length)
          .map((t) => t.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('|') +
        ')',
      'g'
    )
  }
  _pkcs11Loaded = true
}

/** The glossary terms that appear in the log text, in order of first appearance. */
const glossaryTermsIn = (text: string): string[] => {
  if (!text || !_pkcs11Loaded) return []
  const found: string[] = []
  for (const part of text.split(GLOSSARY_REGEX)) {
    if (Object.prototype.hasOwnProperty.call(GLOSSARY_LOOKUP, part) && !found.includes(part)) {
      found.push(part)
    }
  }
  return found
}

export const OutputFormatter: React.FC<OutputFormatterProps> = ({ output, className = '' }) => {
  const [, setReady] = React.useState(_pkcs11Loaded)

  React.useEffect(() => {
    if (!_pkcs11Loaded) {
      ensurePkcs11Glossary().then(() => setReady(true))
    }
  }, [])

  const lines = output.split('\n')

  const formatLine = (line: string, index: number) => {
    // Check for labeled values (e.g., "Address: 1A1zP1...")
    const labelMatch = line.match(/^([^:]+):\s*(.+)$/)

    if (labelMatch) {
      const [, label, value] = labelMatch
      const trimmedValue = value.trim()

      // Detect crypto type
      if (isBitcoinAddress(trimmedValue)) {
        return (
          <div key={index} className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
            <span className="text-muted-foreground">{label}:</span>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <code className="text-warning font-mono text-sm break-all">{trimmedValue}</code>
              <CopyButton
                text={trimmedValue}
                label=""
                ariaLabel={`Copy ${label}`}
                className="shrink-0"
              />
            </div>
          </div>
        )
      }

      if (isEthereumAddress(trimmedValue)) {
        return (
          <div key={index} className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
            <span className="text-muted-foreground">{label}:</span>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <code className="text-primary font-mono text-sm break-all">{trimmedValue}</code>
              <CopyButton
                text={trimmedValue}
                label=""
                ariaLabel={`Copy ${label}`}
                className="shrink-0"
              />
            </div>
          </div>
        )
      }

      if (isSolanaAddress(trimmedValue)) {
        return (
          <div key={index} className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
            <span className="text-muted-foreground">{label}:</span>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <code className="text-secondary font-mono text-sm break-all">{trimmedValue}</code>
              <CopyButton
                text={trimmedValue}
                label=""
                ariaLabel={`Copy ${label}`}
                className="shrink-0"
              />
            </div>
          </div>
        )
      }

      if (isHexValue(trimmedValue)) {
        return (
          <div key={index} className="flex flex-col sm:flex-row sm:items-start gap-2 mb-2">
            <span className="text-muted-foreground shrink-0">{label}:</span>
            <div className="flex items-start gap-2 flex-1 min-w-0">
              <code className="text-accent font-mono text-sm break-all">{trimmedValue}</code>
              <CopyButton
                text={trimmedValue}
                label=""
                ariaLabel={`Copy ${label}`}
                className="shrink-0"
              />
            </div>
          </div>
        )
      }

      // Regular labeled value
      return (
        <div key={index} className="mb-1">
          <span className="text-muted-foreground">{label}:</span>{' '}
          <span className="text-foreground">{trimmedValue}</span>
        </div>
      )
    }

    // Check for standalone crypto values or hex strings in the line
    const words = line.split(/\s+/)
    const hasCryptoValue = words.some(
      (word) =>
        isBitcoinAddress(word) ||
        isEthereumAddress(word) ||
        isSolanaAddress(word) ||
        isHexValue(word)
    )

    if (hasCryptoValue) {
      return (
        <div key={index} className="flex items-start gap-2 mb-2">
          <div className="flex-1 min-w-0">
            {words.map((word, wordIndex) => {
              const type = detectCryptoType(word)
              if (type !== 'unknown') {
                const colorClass = getCryptoColorClass(type)
                return (
                  <span key={wordIndex} className="inline-flex items-center gap-1 mr-2">
                    <code className={`${colorClass} font-mono text-sm break-all`}>{word}</code>
                    <CopyButton text={word} label="" className="shrink-0" />
                  </span>
                )
              }
              // Check if word is a long hex string (even without 0x prefix)
              if (isHexValue(word)) {
                return (
                  <span key={wordIndex} className="inline-flex items-center gap-1 mr-2">
                    <code className="text-accent font-mono text-sm break-all">{word}</code>
                    <CopyButton text={word} label="" className="shrink-0" />
                  </span>
                )
              }
              return <span key={wordIndex}>{word} </span>
            })}
          </div>
        </div>
      )
    }

    // Regular text line
    return (
      <div key={index} className="text-foreground mb-1">
        {line}
      </div>
    )
  }

  const terms = glossaryTermsIn(output)

  return (
    <div className={`space-y-1 ${className}`}>
      {lines.map((line, index) => formatLine(line, index))}
      {terms.length > 0 && (
        <Expander title="PKCS#11 terms in this log" className="mt-3 font-sans">
          <dl className="space-y-2 type-small text-muted-foreground">
            {terms.map((t) => (
              <div key={t}>
                <dt className="font-mono text-foreground">{t}</dt>
                {/* eslint-disable-next-line security/detect-object-injection */}
                <dd>{GLOSSARY_LOOKUP[t]}</dd>
              </div>
            ))}
          </dl>
        </Expander>
      )}
    </div>
  )
}
