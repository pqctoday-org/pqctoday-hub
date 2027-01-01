// SPDX-License-Identifier: AGPL-3.0-only
/**
 * General advice for the kind of attack an AI case is of, apart from what the case itself tells. It
 * says that it does not come from the source of the case, unless it does. Without a kind, or without
 * advice for it, nothing shows.
 */
import { Lightbulb } from 'lucide-react'
import { Link } from 'react-router'
import { Chip, Heading } from '@/components/grammar'
import { AI_ATTACK_KIND_LABEL, type AiAttackAdviceByKind } from '@/data/aiAttackKinds'
import type { AiAttackRecord } from '@/data/aiAttackRecords'
import { findStandard } from '@/data/standardsRegistry'
import { sameDocumentKey } from '@/data/threatSourceRecord'
import { documentPageName } from './sourceRecordLabel'

export const ADVICE_NOT_FROM_CASE = "not from this case's source"
export const ADVICE_FROM_CASE = 'This advice is in the source of this case.'

/** Whether the advice and the case rest on the same document: the same record, or the same address. */
function fromCaseSource(record: AiAttackRecord, adviceRecordId: string): boolean {
  if (adviceRecordId === record.libraryRecordId) return true
  const own = sameDocumentKey(record.sourceUrl)
  return own !== null && own === sameDocumentKey(findStandard(adviceRecordId)?.url)
}

/** Whether the source of the case itself gives the advice for one of its kinds. */
export function sourceGivesAdvice(record: AiAttackRecord, advice: AiAttackAdviceByKind): boolean {
  return (record.kinds ?? []).some((kind) => {
    // eslint-disable-next-line security/detect-object-injection -- closed union
    const found = advice[kind]
    return found !== undefined && fromCaseSource(record, found.libraryRecordId)
  })
}

export function AiAttackAdviceBlock({
  record,
  advice,
}: {
  record: AiAttackRecord
  advice: AiAttackAdviceByKind
}) {
  const lines = (record.kinds ?? []).flatMap((kind) => {
    // eslint-disable-next-line security/detect-object-injection -- closed union
    const found = advice[kind]
    return found ? [{ kind, ...found, own: fromCaseSource(record, found.libraryRecordId) }] : []
  })
  if (lines.length === 0) return null
  const noneOwn = lines.every((l) => !l.own)
  return (
    <section
      className="rounded-lg border border-border bg-muted/30 p-4"
      data-testid="ai-attack-advice"
    >
      <Heading className="type-eyebrow mb-2 flex items-start gap-2 text-heading">
        <Lightbulb size={14} className="shrink-0" aria-hidden="true" />
        <span>
          General advice for {lines.length > 1 ? 'these kinds' : 'this kind'} of attack
          {noneOwn && `, ${ADVICE_NOT_FROM_CASE}`}
        </span>
      </Heading>
      <ul className="flex flex-col gap-3">
        {lines.map((l) => {
          const document = findStandard(l.libraryRecordId)
          return (
            <li key={l.kind} data-attack-kind={l.kind}>
              <Chip family="category" word={AI_ATTACK_KIND_LABEL[l.kind]} />
              <p className="mt-1 type-body break-words">{l.text}</p>
              <p className="mt-1 type-small text-muted-foreground">
                {l.source}:{' '}
                <Link
                  to={document?.deepLink ?? `/library?ref=${encodeURIComponent(l.libraryRecordId)}`}
                  className="text-primary hover:underline max-md:inline-flex max-md:min-h-touch max-md:items-center"
                >
                  {document?.title ?? l.libraryRecordId}
                </Link>{' '}
                ({documentPageName(l.libraryRecordId) ?? 'Library'}).
                {!noneOwn &&
                  ` ${l.own ? ADVICE_FROM_CASE : "This advice is not from this case's source."}`}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
