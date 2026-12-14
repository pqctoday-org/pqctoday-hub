// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'

/**
 * Renders prose containing inline markdown backtick spans (e.g. `` `ML-DSA-65` ``,
 * `` `CKM_ML_KEM` ``, `` `C_EncapsulateKey` ``) as `<code>` elements while preserving
 * all surrounding text and spaces verbatim.
 *
 * Plain strings without matched backtick spans are returned unchanged with zero
 * wrapper nodes. Unmatched single backticks are left intact as plain text.
 */
export function renderInlineCode(text: string): React.ReactNode {
  if (!text.includes('`')) return text
  const parts: React.ReactNode[] = []
  const pattern = /`([^`\n]+)`/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    parts.push(
      <code
        key={key++}
        className="rounded bg-muted px-1 py-0.5 type-code font-mono text-foreground"
      >
        {match[1]}
      </code>
    )
    lastIndex = match.index + match[0].length
  }
  if (lastIndex === 0) return text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

export function InlineCodeText({ text }: { text: string }) {
  return <>{renderInlineCode(text)}</>
}
