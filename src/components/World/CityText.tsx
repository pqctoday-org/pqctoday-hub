// SPDX-License-Identifier: AGPL-3.0-only
// A City text with its abbreviations explained where they first stand: by the Hub's glossary, or
// written out in brackets when the glossary does not hold the word. Not for the text of a button or
// a link, which cannot hold a button of its own: those are written in plain words instead.
import { Fragment } from 'react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { EXPLAINED_PATTERN, GLOSSARY_WORDS, WRITTEN_OUT } from './cityWords'

export function CityText({ children }: { children: string }) {
  // The pattern has one group, so every second part is a word to explain.
  const parts = children.split(EXPLAINED_PATTERN)
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i % 2 === 1 && parts.indexOf(part) === i ? (
            <Explained word={part} next={parts[i + 1]} />
          ) : (
            part
          )}
        </Fragment>
      ))}
    </>
  )
}

function Explained({ word, next }: { word: string; next: string }) {
  if (Object.hasOwn(GLOSSARY_WORDS, word))
    // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
    return <InlineTooltip term={GLOSSARY_WORDS[word]}>{word}</InlineTooltip>
  // The text itself may already write it out: "PIV (…)" or "personal identity verification (PIV)".
  if (/^( \(|\))/.test(next)) return <>{word}</>
  // eslint-disable-next-line security/detect-object-injection -- the pattern matches known words only
  return <>{`${word} (${WRITTEN_OUT[word]})`}</>
}
