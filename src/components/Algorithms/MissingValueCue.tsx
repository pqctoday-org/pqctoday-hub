// SPDX-License-Identifier: AGPL-3.0-only
import { isMissingDataLabel } from '@/components/ui/missingData'

/** What an empty cell means, in words a reader can use. The data keeps its own state names. */
const READER_WORDS: Record<string, string> = {
  'Research needed': 'Not recorded yet',
  'Not applicable': 'Does not apply',
}

/**
 * A value's text; when it is one of the missing-data words, the reader's word for it in muted italics,
 * so it never reads as a measured value.
 */
export function SpacedMissingAwareText({ text }: { text: string }) {
  if (!isMissingDataLabel(text)) return <>{text}</>
  const word = text.trim()
  return (
    <span className="italic text-muted-foreground" data-testid="missing-value">
      {/* eslint-disable-next-line security/detect-object-injection -- one of four fixed words */}
      {Object.hasOwn(READER_WORDS, word) ? READER_WORDS[word] : word}
    </span>
  )
}
