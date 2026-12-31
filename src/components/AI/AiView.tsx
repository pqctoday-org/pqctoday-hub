// SPDX-License-Identifier: AGPL-3.0-only
// The AI page, built from the Library page's grammar: header, at-a-glance tiles, facet column,
// two-line record rows and the one record viewer. The documents and their REVIEWED findings are
// the AI list's own CSVs (src/data/aiReferencesData.ts); a finding appears here only once it has
// been reviewed.
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { aiCasesOfDocument, relatedHref } from '@/components/Threats/threatRelatedItems'
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { useOpenDocumentParam } from '@/hooks/useOpenDocumentParam'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { askAboutRecord, readerNameLookup } from '@/components/grammar/askAboutRecord'
import { loadedKnowledgeReader } from '@/services/knowledge/knowledgeReader'
import { DocumentAnalysis } from '@/components/common/DocumentAnalysis'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import { AI_DOCUMENTS, AI_REVIEWED_FINDINGS, type AiTag } from '@/data/aiReferencesData'
import {
  buildAiCoverage,
  type AiAnswer,
  type AiDocExtraction,
  type AiGuidance,
} from '@/data/aiFindingTypes'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import {
  Chip,
  FacetPill,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  RecordStrip,
  RecordViewer,
  StatTiles,
  type ShapeSection,
  type ViewerRecord,
} from '@/components/grammar'
import { formatLibDate } from '@/components/Library/redesign/libraryPills'
import { logSourceOpened } from '@/utils/analytics'
import { AiDocExtractionView, relayedCount } from './AiDocExtractionView'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { worldGlobeLayerHref } from '@/components/World/worldHref'

const TAG_LABEL: Record<AiTag, string> = {
  threat: 'Threat',
  detection: 'Detection',
  remediation: 'Remediation',
  'protecting-ai': 'Protecting AI',
  governance: 'Governance',
}

// YYYY, YYYY-MM or YYYY-MM-DD; a missing part counts from the 1st.
function parseDate(value: string): number {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(value.trim())
  if (!m) return 0
  return Date.UTC(Number(m[1]), Number(m[2] ?? '1') - 1, Number(m[3] ?? '1'))
}

interface Row {
  tag: string // AI:<id>; a document moved from the Library keeps its reference id
  title: string
  url: string
  publisher: string
  date: string
  kind: string
  tags: AiTag[]
  summary: string
  moduleIds: string[]
  fromLibrary: boolean
}

const isAnswer = (a: unknown): a is AiAnswer =>
  typeof a === 'object' && a !== null && typeof (a as AiAnswer).question === 'number'

const isGuidance = (g: unknown): g is AiGuidance =>
  typeof g === 'object' &&
  g !== null &&
  typeof (g as AiGuidance).whatToDo === 'string' &&
  (g as AiGuidance).whatToDo.trim() !== ''

/** A document's reviewed findings in the record viewer's shape; undefined while none is reviewed. */
function reviewedOf(id: string): AiDocExtraction | undefined {
  const fs = AI_REVIEWED_FINDINGS.filter((f) => f.referenceId === id)
  if (fs.length === 0) return undefined
  const findings = fs.map((f) => ({
    topic: f.topic,
    claimSource: f.claimSource,
    area: '',
    shown: f.shown,
    models: f.models,
    evidence: f.evidenceKind,
    result: f.result,
    conditions: f.conditions,
    quotes: f.quotes,
    answers: f.answers.filter(isAnswer),
    rubric: f.rubric ?? undefined,
  }))
  const seenGuidance = new Set<string>()
  const guidance: AiGuidance[] = []
  for (const f of fs) {
    for (const g of f.guidance) {
      if (!isGuidance(g)) continue
      const key = `${g.issuer ?? ''}|${g.whatToDo}`
      if (seenGuidance.has(key)) continue
      seenGuidance.add(key)
      guidance.push({
        issuer: g.issuer ?? '',
        whatToDo: g.whatToDo,
        deadline: g.deadline ?? 'not stated',
        quotes: Array.isArray(g.quotes) ? g.quotes : [],
      })
    }
  }
  const latestReview = fs.find((f) => f.reviewedBy || f.reviewedAt)
  return {
    docId: id,
    summary: '',
    tags: fs.map((f) => f.topic).filter((t, i, all) => all.indexOf(t) === i),
    findings,
    guidance,
    coverage: buildAiCoverage(findings),
    reviewedBy: latestReview?.reviewedBy || undefined,
    reviewedAt: latestReview?.reviewedAt || undefined,
  }
}
const REVIEWED = new Map(AI_DOCUMENTS.map((d) => [d.referenceId, reviewedOf(d.referenceId)]))
const reviewedFor = (tag: string) => REVIEWED.get(tag.slice(3))

export function AiView() {
  const phoneGutter = usePhoneGutter()
  const [tags, setTags] = useState<AiTag[]>([])
  const [withFindings, setWithFindings] = useState(false)
  // A link such as /ai?id=AI:<doc id> (search, a lesson's references) opens that document, and so
  // does the Hub's common form /ai?open=<doc id>.
  const [openTag, setOpenTag] = useOpenDocumentParam('AI:')
  const navigate = useNavigate()
  const askAssistant = useAskAssistant()
  const [query, setQuery] = useState('')

  const rows: Row[] = useMemo(
    () =>
      AI_DOCUMENTS.map((d) => ({
        tag: `AI:${d.referenceId}`,
        title: d.title,
        url: d.url,
        publisher: d.publisher,
        date: d.date,
        kind: d.kind,
        tags: d.tags,
        summary: d.summary,
        moduleIds: d.moduleIds,
        fromLibrary: d.origin === 'library',
      })).sort((a, b) => parseDate(b.date) - parseDate(a.date)),
    []
  )

  const shown = rows.filter(
    (r) =>
      (tags.length === 0 || tags.some((t) => r.tags.includes(t))) &&
      (!withFindings || reviewedFor(r.tag) !== undefined) &&
      (query.trim() === '' ||
        `${r.title} ${r.publisher} ${r.tag}`.toLowerCase().includes(query.trim().toLowerCase()))
  )

  const clearAll = () => {
    setTags([])
    setWithFindings(false)
    setQuery('')
  }

  const withReviewed = rows.filter((r) => reviewedFor(r.tag)).length

  const filterRow = (
    <FilterRow
      facetKey="topic"
      label="Topic"
      facets={(Object.keys(TAG_LABEL) as AiTag[]).map((t) => ({
        slug: t,
        label: TAG_LABEL[t],
        count: rows.filter((r) => r.tags.includes(t)).length,
      }))}
      value={tags.length === 1 ? tags[0] : null}
      onFacetChange={(slug) => setTags(slug ? [slug as AiTag] : [])}
      extra={
        <FacetPill
          label="With reviewed findings"
          count={withReviewed}
          pressed={withFindings}
          onToggle={setWithFindings}
        />
      }
      search={{
        value: query,
        onChange: setQuery,
        label: 'Search AI documents',
        placeholder: 'Search AI documents',
      }}
    />
  )

  const activeFilters = [
    ...tags.map((t) => ({
      id: `topic-${t}`,
      label: `Topic: ${TAG_LABEL[t]}`,
      onClear: () => setTags((xs) => xs.filter((x) => x !== t)),
    })),
    ...(withFindings
      ? [{ id: 'findings', label: 'With reviewed findings', onClear: () => setWithFindings(false) }]
      : []),
  ]

  const toRow = (r: Row) => {
    const x = reviewedFor(r.tag)
    return {
      tag: r.tag,
      title: r.title,
      ladderOrder: true,
      before: <Chip family="category" word={r.kind} />,
      meta: [r.tag.slice(3), r.publisher, r.date ? formatLibDate(r.date) : 'date not recorded'],
      metaLimit: 3,
      summary: x
        ? `${x.findings.length} reviewed findings${
            relayedCount(x) ? ` (${relayedCount(x)} relayed from other sources)` : ''
          }`
        : r.summary || 'No summary recorded.',
      topics: r.tags.map((t) => TAG_LABEL[t]),
      chips: x ? (
        <Chip family="source" word="Reviewed" />
      ) : (
        <Chip family="source" word="Not yet reviewed" />
      ),
    }
  }

  const documentsBlock = (
    <RecordList
      title="Documents"
      hideTitle={false}
      aside="newest first"
      rows={shown}
      total={shown.length}
      toRow={toRow}
      onOpen={setOpenTag}
      openTag={openTag}
      emptyThing="AI documents"
      errorThing="documents"
      onClearFilters={clearAll}
    />
  )

  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="documents on this page"
      tiles={[
        {
          id: 'threat',
          label: 'Threat documents',
          value: String(rows.filter((r) => r.tags.includes('threat')).length),
          action: 'See the list ›',
          pressed: tags.length === 1 && tags[0] === 'threat',
          onSelect: () => setTags(['threat']),
        },
        {
          id: 'defence',
          label: 'Detection and remediation',
          value: String(
            rows.filter((r) => r.tags.includes('detection') || r.tags.includes('remediation'))
              .length
          ),
          action: 'See the list ›',
          onSelect: () => setTags(['detection', 'remediation']),
        },
        {
          id: 'findings',
          label: 'With reviewed findings',
          value: String(withReviewed),
          action: 'See the list ›',
          pressed: withFindings,
          onSelect: () => setWithFindings(true),
        },
      ]}
    />
  )

  const newest = rows.filter((r) => r.date).slice(0, 8)
  const sections: ShapeSection[] = [
    {
      id: 'recently-added',
      level: 'evidence',
      title: 'Most recent',
      summary: 'The newest documents on this page',
      count: `${newest.length} docs`,
      defaultOpen: false,
      content: (
        <RecordStrip
          title="Most recent"
          hideTitle
          count={`${rows.length} docs`}
          onOpen={setOpenTag}
          records={newest.map((r) => ({
            tag: r.tag,
            eyebrow: `${r.tags.map((t) => TAG_LABEL[t]).join(' · ')} · ${formatLibDate(r.date)}`,
            id: r.tag.slice(3),
            title: r.title,
          }))}
        />
      ),
    },
  ]

  const openRow = rows.find((r) => r.tag === openTag)
  // The cases on the Threats page that rest on this document.
  const related = openRow ? aiCasesOfDocument(openRow.tag.slice(3), AI_ATTACK_RECORDS) : []
  const openX = openRow ? reviewedFor(openRow.tag) : undefined
  const openRefId = openRow ? openRow.tag.slice(3) : undefined
  // eslint-disable-next-line security/detect-object-injection -- catalog lookup by reference id
  const openEnrichment = openRefId ? libraryEnrichments[openRefId] : undefined
  const openModules = (openRow?.moduleIds ?? [])
    .map((id) => {
      // eslint-disable-next-line security/detect-object-injection -- catalog lookup by id
      const mod = MODULE_CATALOG[id]
      return mod ? { id, title: mod.title } : null
    })
    .filter((m): m is { id: string; title: string } => m !== null)
  const detailNode = openRow ? (
    <div className="flex flex-col gap-5">
      {openX && <AiDocExtractionView extraction={openX} />}
      {openEnrichment && (
        <section aria-labelledby="ai-doc-analysis" className="flex flex-col gap-2">
          <h3 id="ai-doc-analysis" className="type-eyebrow text-muted-foreground">
            Document analysis
          </h3>
          <DocumentAnalysis enrichment={openEnrichment} />
        </section>
      )}
      {!openX && !openEnrichment && (
        <p
          data-testid="extraction-pending-note"
          className="rounded-xl border border-border bg-muted/40 px-3 py-2 type-small text-muted-foreground"
        >
          Reviewed findings are not yet published for this document. Use Open document to read the
          source directly.
        </p>
      )}
      {openModules.length > 0 && (
        <section aria-labelledby="ai-learn-modules" className="flex flex-col gap-2">
          <h3 id="ai-learn-modules" className="type-eyebrow text-muted-foreground">
            Learn modules
          </h3>
          <ul className="flex flex-col gap-1">
            {openModules.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/learn/${encodeURIComponent(m.id)}`}
                  className="type-small font-semibold text-primary-legible hover:underline"
                >
                  {m.title} ›
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  ) : undefined
  const record: ViewerRecord | null = openRow
    ? {
        tag: openRow.tag,
        typeLabel: openRow.kind,
        status: openX
          ? { family: 'source', word: 'Reviewed' }
          : { family: 'source', word: 'Not yet reviewed' },
        title: openRow.title,
        issuedBy: openRow.publisher,
        date: openRow.date ? formatLibDate(openRow.date) : 'date not recorded',
        summary: openRow.summary || 'No summary recorded.',
        facts: [
          {
            key: 'topics',
            label: 'Topics',
            value: openRow.tags.map((t) => TAG_LABEL[t]).join(', '),
          },
          { key: 'kept', label: 'Kept in', value: 'AI references' },
          {
            key: 'origin',
            label: 'Origin',
            value: openRow.fromLibrary ? 'Moved from the Library, same id' : 'Added to this page',
          },
          {
            key: 'findings',
            label: 'Findings',
            value: openX ? `${openX.findings.length} reviewed` : 'None reviewed yet',
          },
        ],
        detail: detailNode,
        sourceAndTrust: (
          <a
            href={openRow.url}
            onClick={() => logSourceOpened('AI', openRow.tag.replace(/^AI:/, ''), openRow.kind)}
            target="_blank"
            rel="noopener noreferrer"
            className="type-small font-bold text-primary-legible hover:underline"
          >
            Open the source document ›
          </a>
        ),
        related,
        href: openRow.url,
      }
    : null

  const viewer = (
    <RecordViewer
      record={record}
      openSource={openRow?.url ? { href: openRow.url, label: 'Open document' } : undefined}
      onClose={() => setOpenTag(null)}
      onAskAssistant={() => {
        if (!openRow) return
        const reader = loadedKnowledgeReader()
        const tag = `LIB:${openRow.tag.replace(/^AI:/, '')}`
        const q = reader
          ? askAboutRecord(openRow.title, [openRow.title], tag, readerNameLookup(reader))
          : openRow.title
        askAssistant(q)
      }}
      onCopyLink={(tag) =>
        void navigator.clipboard
          ?.writeText(`${window.location.origin}/ai?id=${encodeURIComponent(tag)}`)
          .catch(() => undefined)
      }
      onOpenRelated={(tag) => {
        const href = relatedHref(related, tag)
        if (href) navigate(href)
        else setOpenTag(tag)
      }}
    />
  )

  const header = (
    <PageHeader
      title="AI in cybersecurity"
      titleClassName="page-title"
      decision="Which AI threats and AI defenses your PQC plan must account for."
      takeaway="Threats, detection, remediation, protecting AI and governance, newest first."
      count={{ value: rows.length, unit: 'documents' }}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <WorldLinkPill
            to="/world?level=city&mode=ai"
            label="See AI attacks in the World"
            title="Open the World City in AI-assisted attack mode"
            testId="ai-world-link"
          />
          <WorldLinkPill
            to={worldGlobeLayerHref('commercial-security-llms')}
            label="AI labs on the Globe"
            title="Open the World Globe filtered to AI security model labs"
            testId="ai-world-globe-link"
          />
        </div>
      }
    />
  )

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
      header={header}
      notice={
        <>
          <NoticeLine
            compact
            text="Documents on AI in cybersecurity, including those moved from the Library with their ids. Findings appear here once they have been reviewed."
          />
          {openTag && !openRow && (
            <div data-notice>
              <DeepLinkNotice
                kind="not-found"
                message={`The AI document "${openTag.slice(3)}" was not found. The link may be mistyped, or the document was renamed or retired.`}
                onDismiss={() => setOpenTag(null)}
              />
            </div>
          )}
        </>
      }
      filters={filterRow}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={query.trim().length > 0 ? null : tiles}
      main={documentsBlock}
      sections={sections}
      viewer={viewer}
    />
  )
}
