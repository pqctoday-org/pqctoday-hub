// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Related list of an open threat or AI case: every link the record itself shows (its source's
 * Library record, its standards, its lessons), then the links other records have to it. The list
 * can then never say "No linked records yet" below links that work.
 */
import type { RelatedItem } from '@/components/grammar'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { aiHadPart, type AiAttackRecord } from '@/data/aiAttackRecords'
import { findStandard, type StandardRef } from '@/data/standardsRegistry'
import { threatStandardLinks } from '@/data/threatRelatedStandards'
import { threatSourceRecord } from '@/data/threatSourceRecord'
import type { ThreatItem } from '@/data/threatsData'
import { AI_PART_LABEL } from './aiAttackLabels'
import { documentPageName } from './sourceRecordLabel'
import { aiAttacksHref } from './threatsUrlParams'

/** A document of the AI, Quantum or Migrate page is a source, not a Library document: it says where it opens. */
const documentItem = (d: StandardRef): RelatedItem => {
  const page = documentPageName(d.id)
  return {
    tag: `LIB:${d.id}`,
    title: d.title || d.id,
    type: page ? 'source' : 'document',
    href: d.deepLink,
    note: page ? `On our ${page} page` : undefined,
  }
}

const moduleItems = (slugs: readonly string[]): RelatedItem[] =>
  slugs.flatMap((slug) => {
    // eslint-disable-next-line security/detect-object-injection -- catalog lookup by id
    const mod = MODULE_CATALOG[slug]
    return mod
      ? [{ tag: `module:${slug}`, title: mod.title, type: 'module', href: `/learn/${slug}` }]
      : []
  })

const uniqueByTag = (items: RelatedItem[]): RelatedItem[] => [
  ...new Map(items.map((i) => [i.tag, i])).values(),
]

/** What a quantum record links to itself: its source first, then standards and lessons. */
export function threatOwnLinks(threat: ThreatItem): RelatedItem[] {
  const source = threatSourceRecord(threat)
  return uniqueByTag([
    ...(source ? [documentItem(source.record)] : []),
    ...threatStandardLinks(threat).map(documentItem),
    ...moduleItems(threat.relatedModules ?? []),
  ])
}

/** What an AI case links to itself: its source, and the lessons that use the source. */
export function aiCaseLinks(record: AiAttackRecord, moduleIds: readonly string[]): RelatedItem[] {
  const source = findStandard(record.libraryRecordId)
  return [...(source ? [documentItem(source)] : []), ...moduleItems(moduleIds)]
}

/** The AI cases on the Threats page that rest on one document. */
export function aiCasesOfDocument(
  documentId: string,
  records: readonly AiAttackRecord[]
): RelatedItem[] {
  return records
    .filter((r) => r.libraryRecordId === documentId)
    .map((r) => ({
      tag: r.id,
      title: r.title,
      type: 'threat',
      href: aiAttacksHref(r.id),
      note: aiHadPart(r, 'method') ? undefined : AI_PART_LABEL[r.aiPart],
    }))
}

/** The record's own links first, then the others, each record once (the same title is the same record). */
export function mergeRelated(own: RelatedItem[], others: readonly RelatedItem[]): RelatedItem[] {
  const key = (i: RelatedItem) =>
    `${i.type === 'source' ? 'document' : i.type}|${i.title.trim().toLowerCase()}`
  const titles = new Set(own.map(key))
  const tags = new Set(own.map((i) => i.tag))
  return [...own, ...others.filter((i) => !tags.has(i.tag) && !titles.has(key(i)))]
}

/** Where a related record opens: its own address, else the Hub's address for its tag. */
export const relatedHref = (
  items: readonly RelatedItem[] | undefined,
  tag: string
): string | undefined => items?.find((i) => i.tag === tag)?.href
