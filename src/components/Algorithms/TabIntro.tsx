// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The one or two plain sentences that open each Algorithms tab: what the table shows and how to read
 * it, written for a reader who meets these words for the first time.
 */
import type { ReactNode } from 'react'
import { Chip, Expander, type ChipProps } from '@/components/grammar'
import type { AlgorithmTabId } from '@/data/personaConfig'
import { tierBadge, type AlgorithmStatusTier } from '@/data/algorithmStatusTier'
import { PILOT_ALGORITHMS } from '@/data/pilotGrammarCopy'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { tierChip } from './algorithmChips'

export const TAB_INTRO: Record<AlgorithmTabId, string> = {
  transition:
    'Each row starts with a classical algorithm in use today and shows the post-quantum algorithms it could move to: what could replace it, who says so, how finished that option is, and when to stop using the old one.',
  detailed:
    'Each row is one parameter set, a named size of an algorithm. Compare rows that do the same job at a similar security level: larger keys and signatures mean more data to send and store.',
  support:
    'Each row is a protocol, the agreed way two systems talk securely. For each, the list shows how far its post-quantum versions have got; for internet (IETF) protocols that is a stage from 1 to 7, where 7 is a published standard. KEM covers agreeing a secret key and Sig covers signatures; “hybrid” means a classical and a post-quantum algorithm used together.',
  landscape:
    'Pick an industry to see what it protects with cryptography today, what a quantum computer could break, and which post-quantum algorithm would replace it. Each card is one use case, with links to its standards, lesson and threat scenarios. Mechanism, Construction and Parameter set start from the cryptography instead.',
  validation:
    'A strong algorithm can still be built badly. This tab shows known ways implementations leak secrets, lets you run known-answer tests (fixed inputs with a known correct result) in your browser, and lists what those tests do and do not cover.',
}

/** The one sentence a phone shows above the first record; the rest waits behind "How to read this list". */
export const PHONE_INTRO: Record<AlgorithmTabId, string> = {
  transition: 'What you use today, and what could replace it.',
  detailed: 'One record per named size of an algorithm.',
  support: 'How far each protocol has got with post-quantum cryptography.',
  landscape: 'What each industry protects, and what would replace it.',
  validation: 'Known leaks, tests you can run, and what they cover.',
}

/** The status words of the Transition Guide, each with the sentence the row's own chip carries. */
const STATUS_TIERS: {
  tier: AlgorithmStatusTier
  region: string
  status?: string
  meaning?: string
}[] = [
  {
    tier: 'final',
    region: 'NIST',
    meaning: 'The standard is published. This says nothing about any one product.',
  },
  { tier: 'regional', region: 'BSI' },
  { tier: 'regional', region: 'KR' },
  { tier: 'fips-draft', region: 'NIST' },
  { tier: 'ietf-draft', region: 'IETF' },
  { tier: 'round2-candidate', region: 'NIST' },
  { tier: 'round4-not-selected', region: 'NIST' },
  { tier: 'eliminated', region: 'NIST', status: 'Withdrawn' },
  { tier: 'unverified', region: 'CN' },
]

export const STATUS_WORDS: { chip: ChipProps; meaning: string }[] = STATUS_TIERS.map(
  ({ tier, region, status, meaning }) => {
    const chip = tierChip(tier, region, status)
    return { chip, meaning: meaning ?? chip.title ?? tierBadge(tier)?.tooltip ?? '' }
  }
)

function StatusWords() {
  return (
    <Expander compact title="What the status words mean">
      <dl className="flex flex-col gap-1.5" data-testid="status-words">
        {STATUS_WORDS.map(({ chip, meaning }) => (
          <div key={String(chip.word)} className="flex flex-wrap items-baseline gap-2">
            <dt>
              <Chip {...chip} title={undefined} />
            </dt>
            <dd className="min-w-0 flex-1 basis-60 type-small">{meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 type-small">
        A closed row with several paths counts them by status, for example “2 Final”. Open the row
        to see each path with its own status, size and date.
      </p>
    </Expander>
  )
}

export function TabIntro({ tab, children }: { tab: AlgorithmTabId; children?: ReactNode }) {
  const isPhone = useIsMobileShell()
  if (isPhone)
    return (
      <div data-testid="tab-intro" className="flex flex-col">
        {/* eslint-disable-next-line security/detect-object-injection -- typed key of a constant map */}
        <p className="type-small text-foreground">{PHONE_INTRO[tab]}</p>
        <Expander compact title="How to read this list">
          <div className="flex flex-col gap-2">
            {/* eslint-disable-next-line security/detect-object-injection -- typed key of a constant map */}
            <p>{TAB_INTRO[tab]}</p>
            <p>{PILOT_ALGORITHMS.takeaway}</p>
            {tab === 'transition' && <StatusWords />}
            {children}
          </div>
        </Expander>
      </div>
    )
  return (
    <div data-testid="tab-intro" className="flex max-w-prose flex-col gap-1">
      {/* eslint-disable-next-line security/detect-object-injection -- typed key of a constant map */}
      <p className="type-body text-foreground">{TAB_INTRO[tab]}</p>
      {tab === 'transition' && <StatusWords />}
      {children}
    </div>
  )
}
