// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The record viewer (part H) filled from the knowledge file. A page that lists records by tag
 * renders `<KnowledgeRecordViewer tag={open} onClose=... />` and gets the one viewer for every
 * type: title, summary, key facts, provenance line, related records and the actions.
 *
 * It reads `knowledge-core.json` through the shared reader, so a page does not keep its own
 * drawer for each type. A page may add facts, a source address or a type panel through `extra`.
 */
import * as React from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'
import { formatBytes, formatDate } from '@/lib/format'
import { countryName, recordTypeInfo } from '@/data/recordTypes'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import {
  ensureKnowledgeShard,
  loadKnowledgeReader,
  shardForTag,
  type KnowledgeReader,
} from '@/services/knowledge/knowledgeReader'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { buildEndorsementUrl, buildFlagUrl, type EndorsementCategory } from '@/utils/endorsement'
import { relatedFromLinks, relationTableOf } from './relatedAdapter'
import type { ChipProps } from './Chip'
import type { NextActionProps } from './LearningFrame'
import {
  RecordViewer,
  type ViewerFact,
  type ViewerNavigation,
  type ViewerRecord,
} from './RecordViewer'
import { askAboutRecord, readerNameLookup } from './askAboutRecord'
import { goPath } from './url/recordUrl'

/** What a page may add to the generic viewer for one record. */
export interface ViewerExtra {
  /** Where the record's source lives (the Source link of the provenance line). */
  sourceHref?: string
  /** Facts shown after the record's own fields (labels come from the dictionary). */
  facts?: ViewerFact[]
  /** The type's own detail panel (slot V6). */
  detail?: React.ReactNode
  /** The "Source & trust" body (slot V7). */
  sourceAndTrust?: React.ReactNode
  /** V1: the status chip, and more chips after it. A page whose records carry their own lifecycle sets them. */
  status?: ChipProps
  chips?: ChipProps[]
  /** V4: the summary, for a record whose file entry has none. */
  summary?: string
  /** Ladder level 3: optional next action (one Hub step + one own-tools step). */
  nextAction?: NextActionProps
  /** V3: one more line under the identity line. */
  identityNote?: string
  /** V3: the type in the page's own words, for a record whose file type is a table name. */
  typeLabel?: string
  /** V3: leave out the raw ID, for a record a reader never looks up by it. */
  hideTag?: boolean
  /** V4: leave out the review line; the page's own panel says what each fact rests on. */
  hideProvenance?: boolean
  /** V4: the page's own one line on what was checked and what was not, in place of the review line. */
  trustNote?: string
  /** V9: whether the page already keeps this record (Save then shows as pressed). */
  saved?: boolean
  /** The Endorse and Flag addresses the page prepared (they carry the record's own details); without them the viewer builds the plain ones. */
  endorseUrl?: string
  flagUrl?: string
  /** The document itself, when the record has a public link to it: the viewer's first, primary action. */
  openSource?: { href: string; label: string }
  /** What Ask Assistant sends, when the record's title alone is not the question to ask. */
  assistantQuestion?: string
  /** Own fields of the record the viewer leaves out of the key facts (the page shows its own version). */
  omitFacts?: string[]
}

export interface KnowledgeRecordViewerProps {
  /** The open record's tag, or null for closed. */
  tag: string | null
  onClose: () => void
  /** Called once the file has loaded and holds no record with this tag. */
  onNotFound?: (tag: string) => void
  /** Opening a related record; the default goes to its address (`/go/<tag>`). */
  onOpenRelated?: (tag: string) => void
  /** Extras for one record. */
  extra?: (record: KnowledgeRecord) => ViewerExtra | undefined
  /** Which feedback discussion Endorse and Flag open. */
  feedbackCategory?: EndorsementCategory
  /** The page the record opens on, for Endorse and Flag: "/library". */
  pagePath?: string
  /** Save (to My work): shows the Save action when given. */
  onSave?: (tag: string) => void
  navigation?: ViewerNavigation
  /** The document itself (the Library's public link): the viewer's first, primary action. */
  openSource?: { href: string; label: string }
  /**
   * The record as the page's own data holds it. It is shown when the knowledge file does not hold
   * the tag yet, or cannot load: a record the page lists always opens.
   */
  fallback?: KnowledgeRecord
}

/** Fields that stand for the identity line, so the facts list does not repeat them. */
const IDENTITY_KEYS = new Set([
  'OrgName',
  'authors_or_organization',
  'assignee',
  'StartYear',
  'issue_date',
  'initial_publication_date',
])

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const YEAR = /^\d{4}$/
const ISO_MONTH = /^\d{4}-\d{2}$/

function factValue(key: string, raw: string | string[]): string {
  const text = Array.isArray(raw) ? raw.join(', ') : raw
  if (ISO_DAY.test(text)) return formatDate(text, 'day', { relative: false })
  if (/_bytes$/.test(key) && text.trim() !== '' && Number.isFinite(Number(text)))
    return formatBytes(Number(text))
  if (key === 'Country' || key === 'countries' || key === 'hq_country') return countryName(text)
  return text
}

function sentenceCase(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text
}

/** The identity line of a record: who issued it and when. */
function identityOf(rec: KnowledgeRecord): { issuedBy?: string; date?: string } {
  const f = rec.fields ?? {}
  const pick = (k: string) => {
    const v = f[k]
    return Array.isArray(v) ? v.join(', ') : v
  }
  const issuedBy = pick('OrgName') ?? pick('authors_or_organization') ?? pick('assignee')
  const raw = pick('StartYear') ?? pick('issue_date') ?? pick('initial_publication_date')
  const date = !raw
    ? undefined
    : YEAR.test(raw)
      ? formatDate(raw, 'year')
      : ISO_MONTH.test(raw)
        ? formatDate(raw, 'month')
        : ISO_DAY.test(raw)
          ? formatDate(raw, 'day', { relative: false })
          : raw
  return { issuedBy: issuedBy || undefined, date }
}

/** The related records of one tag: links out and in, active records only, each once (the shared Related adapter). */
export const relatedOf = relatedFromLinks

/** Builds the viewer's record from a knowledge record. */
export function toViewerRecord(
  reader: KnowledgeReader | null,
  rec: KnowledgeRecord,
  extra?: ViewerExtra
): ViewerRecord {
  const { issuedBy, date } = identityOf(rec)
  const omit = new Set(extra?.omitFacts ?? [])
  const own: ViewerFact[] = Object.entries(rec.fields ?? {})
    .filter(
      ([k, v]) =>
        !IDENTITY_KEYS.has(k) && !omit.has(k) && (Array.isArray(v) ? v.length > 0 : v !== '')
    )
    .map(([k, v]) => ({ key: k, value: factValue(k, v) }))
  return {
    tag: rec.id,
    hideTag: extra?.hideTag,
    typeLabel:
      extra?.typeLabel ?? sentenceCase(rec.kind || recordTypeInfo(rec.type)?.type || rec.type),
    title: rec.label || null,
    titleFromSummary: !rec.label,
    status: extra?.status,
    chips: extra?.chips,
    issuedBy,
    date,
    identityNote: extra?.identityNote,
    saved: extra?.saved,
    // The page's own summary wins when it gives one (a page holds the full text; the file's extract is cut short).
    summary: extra?.summary || rec.extract,
    nextAction: extra?.nextAction,
    trustNote: extra?.trustNote,
    provenance: extra?.hideProvenance
      ? undefined
      : {
          reviewed: Boolean(rec.verified),
          verified: rec.verified ?? null,
          sourceHref: extra?.sourceHref,
        },
    facts: [...own, ...(extra?.facts ?? [])],
    detail: extra?.detail,
    sourceAndTrust: extra?.sourceAndTrust,
    related: reader ? relatedOf(reader, rec.id) : [],
    href: rec.link,
  }
}

export function KnowledgeRecordViewer({
  tag,
  onClose,
  onNotFound,
  onOpenRelated,
  extra,
  feedbackCategory,
  pagePath,
  onSave,
  navigation,
  openSource,
  fallback,
}: KnowledgeRecordViewerProps) {
  const navigate = useNavigate()
  const ask = useAskAssistant()
  const [loaded, setLoaded] = React.useState<{
    tag: string
    reader: KnowledgeReader
  } | null>(null)
  const [failed, setFailed] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!tag) return
    let cancelled = false
    loadKnowledgeReader()
      .then(async (reader) => {
        if (!reader.get(tag) && reader.core.shards) {
          const shard = shardForTag(tag)
          if (shard) await ensureKnowledgeShard(shard)
        }
        if (!cancelled) setLoaded({ tag, reader })
      })
      .catch(() => !cancelled && setFailed(tag))
    return () => {
      cancelled = true
    }
  }, [tag])

  const inFile = tag && loaded?.tag === tag ? loaded.reader.get(tag) : undefined
  const settled = Boolean(tag && (loaded?.tag === tag || failed === tag))
  const rec = inFile ?? (settled && fallback?.id === tag ? fallback : undefined)
  const missing = Boolean(tag && loaded?.tag === tag && !rec)
  React.useEffect(() => {
    if (missing && tag) onNotFound?.(tag)
  }, [missing, tag, onNotFound])

  const extras = React.useMemo(() => (rec && extra ? extra(rec) : undefined), [rec, extra])
  const record = React.useMemo(
    () => (rec ? toViewerRecord(loaded?.reader ?? null, rec, extras) : null),
    [rec, loaded, extras]
  )

  if (tag && failed === tag && !rec) return null
  if (tag && !record && !missing)
    return (
      <p role="status" className="sr-only">
        Opening…
      </p>
    )

  const copyLink = (t: string) => {
    const url = `${window.location.origin}${goPath(t)}`
    navigator.clipboard
      ?.writeText(url)
      .then(() => toast.success('Link copied'))
      .catch(() => toast.error('Could not copy the link'))
  }
  const feedback = (kind: 'endorse' | 'flag') => (t: string) => {
    if (!feedbackCategory || !record) return
    const prepared = kind === 'endorse' ? extras?.endorseUrl : extras?.flagUrl
    if (prepared) {
      window.open(prepared, '_blank', 'noopener,noreferrer')
      return
    }
    const params = {
      category: feedbackCategory,
      title: `${kind === 'endorse' ? 'Endorse' : 'Flag'}: ${record.title ?? t}`,
      resourceType: record.typeLabel,
      resourceId: t,
      resourceDetails: `**Record:** ${record.title ?? t}`,
      pageUrl: pagePath ?? goPath(t),
    }
    window.open(
      kind === 'endorse' ? buildEndorsementUrl(params) : buildFlagUrl(params),
      '_blank',
      'noopener,noreferrer'
    )
  }

  const fallbackHref = extras?.sourceHref?.trim()
  const resolvedOpenSource =
    openSource ??
    extras?.openSource ??
    (fallbackHref
      ? {
          href: fallbackHref,
          label: /^(PAT|ALG|LIB|CMP|THR|TIM):/i.test(tag ?? '') ? 'Open document' : 'Open source',
        }
      : undefined)

  return (
    <RecordViewer
      record={missing ? null : record}
      relations={loaded ? relationTableOf(loaded.reader) : undefined}
      onClose={onClose}
      onAskAssistant={() => {
        const question = extras?.assistantQuestion ?? record?.title ?? tag ?? ''
        ask(
          rec && loaded
            ? askAboutRecord(
                question,
                [rec.label, record?.title],
                rec.id,
                readerNameLookup(loaded.reader)
              )
            : question
        )
      }}
      onSave={onSave}
      navigation={navigation}
      openSource={resolvedOpenSource}
      onCopyLink={copyLink}
      onOpenRelated={(t) => (onOpenRelated ? onOpenRelated(t) : navigate(goPath(t)))}
      onEndorse={feedbackCategory ? feedback('endorse') : undefined}
      onFlag={feedbackCategory ? feedback('flag') : undefined}
    />
  )
}
