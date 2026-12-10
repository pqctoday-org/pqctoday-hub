// SPDX-License-Identifier: AGPL-3.0-only
// PROTOTYPE of the AI page (local only), built from the Library page's grammar: header, tabs,
// at-a-glance tiles, facet column, two-line record rows and the one record viewer.
// The AI list is its own CSV (src/data/aiReferencesData.ts); candidates, capabilities and
// proposed findings are still prototype data (src/data/aiPrototype.ts).
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import {
  AI_CAPABILITIES,
  AI_OWN_DOCS,
  type AiArea,
  type AiCapability,
  type AiEvidence,
  type AiTag,
} from '@/data/aiPrototype'
import { AI_EXTRACTIONS } from '@/data/aiExtractionPrototype'
import {
  Chip,
  DataTable,
  FacetColumn,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  PageTabBar,
  RecordList,
  RecordStrip,
  RecordViewer,
  StatTiles,
  type DataColumn,
  type FacetColumnGroup,
  type ShapeSection,
  type ViewerRecord,
} from '@/components/grammar'
import { formatLibDate } from '@/components/Library/redesign/libraryPills'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { AiDocExtractionView, answeredCount, relayedCount } from './AiDocExtractionView'

const WINDOW_DAYS = 365
const TAG_LABEL: Record<AiTag, string> = {
  threat: 'Threat',
  detection: 'Detection',
  remediation: 'Remediation',
  'protecting-ai': 'Protecting AI',
  governance: 'Governance',
}
const AREA_LABEL: Record<AiArea, string> = {
  agentic: 'Agentic',
  research: 'Research',
  'detection-remediation': 'Detection and remediation',
}
const EVIDENCE_LABEL: Record<AiEvidence, string> = {
  'independent-test': 'Independent test',
  'real-attacks': 'Real attacks',
  'developer-report': 'Developer’s own report',
}
const KIND_LABEL: Record<string, string> = {
  preprint: 'Preprint',
  'official-body': 'Official body',
}

// YYYY-MM-DD, or YYYY-MM counted from the 1st (a year alone is not a date).
function parseDate(value: string): number | null {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value.trim())
  if (!m) return null
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3] ?? '1'))
}
function inWindow(value: string, now: number): boolean {
  const t = parseDate(value)
  return t !== null && now - t <= WINDOW_DAYS * 86400000 && t <= now
}
interface Row {
  tag: string // AI:<id>; a document moved from the Library keeps its reference id
  title: string
  url: string
  publisher: string
  date: string
  kind: string
  tags: AiTag[]
  revised?: { date: string; version: string }
}

/** The first-publication date, and a later version when there is one (as the Library's "record updated"). */
const dateText = (r: Row) =>
  r.revised
    ? `${formatLibDate(r.date)} (revised ${formatLibDate(r.revised.date)}, ${r.revised.version})`
    : formatLibDate(r.date)

const capTag = (c: AiCapability) => `CAP:${c.date}:${c.model}`

export function AiView() {
  const [now] = useState(() => Date.now())
  const phone = useIsMobileShell()
  const [tab, setTab] = useState<'documents' | 'capabilities'>('documents')
  const [tags, setTags] = useState<AiTag[]>([])
  const [withFindings, setWithFindings] = useState(false)
  const [areas, setAreas] = useState<AiArea[]>([])
  const [models, setModels] = useState<string[]>([])
  const [evidence, setEvidence] = useState<AiEvidence[]>([])
  // A link such as /ai?id=AI:<doc id> (from the Threats page) opens that document.
  const [searchParams] = useSearchParams()
  const [openTag, setOpenTag] = useState<string | null>(() => searchParams.get('id'))
  const [query, setQuery] = useState('')

  const rows: Row[] = useMemo(() => {
    const out: Row[] = []
    for (const d of AI_DOCUMENTS) {
      // The AI list's own rows; one moved from the Library keeps its reference id.
      const x = AI_EXTRACTIONS.find((e) => e.docId === d.referenceId)
      out.push({
        tag: `AI:${d.referenceId}`,
        title: d.title,
        url: d.url,
        publisher: d.publisher,
        date: d.date,
        kind: d.kind,
        tags: x?.tags?.length ? x.tags : d.tags,
      })
    }
    for (const d of AI_OWN_DOCS) {
      // An extracted document carries its checked date and the topics of its kept findings.
      const x = AI_EXTRACTIONS.find((e) => e.docId === d.id)
      out.push({
        tag: `AI:${d.id}`,
        title: d.title,
        url: d.url,
        publisher: d.publisher,
        date: x?.date && /^\d{4}-\d{2}/.test(x.date) ? x.date : d.date,
        kind: KIND_LABEL[d.kind] ?? d.kind,
        tags: x?.tags?.length ? x.tags : d.tags,
        revised: x ? x.revised : d.revised,
      })
    }
    return out
      .filter((r) => inWindow(r.date, now))
      .sort((a, b) => (parseDate(b.date) ?? 0) - (parseDate(a.date) ?? 0))
  }, [now])

  const extractionOf = (tag: string) => AI_EXTRACTIONS.find((x) => tag === `AI:${x.docId}`)
  const shown = rows.filter(
    (r) =>
      (tags.length === 0 || tags.some((t) => r.tags.includes(t))) &&
      (!withFindings || extractionOf(r.tag) !== undefined) &&
      (query.trim() === '' ||
        `${r.title} ${r.publisher} ${r.tag}`.toLowerCase().includes(query.trim().toLowerCase()))
  )
  const caps = AI_CAPABILITIES.filter((c) => inWindow(c.date, now)).sort(
    (a, b) => (parseDate(b.date) ?? 0) - (parseDate(a.date) ?? 0)
  )
  const capsShown = caps.filter(
    (c) =>
      (areas.length === 0 || areas.includes(c.area)) &&
      (models.length === 0 || models.includes(c.model)) &&
      (evidence.length === 0 || evidence.includes(c.evidence)) &&
      (query.trim() === '' ||
        `${c.model} ${c.shown} ${c.source}`.toLowerCase().includes(query.trim().toLowerCase()))
  )
  const toggle =
    <T,>(set: React.Dispatch<React.SetStateAction<T[]>>, v: T) =>
    (on: boolean) =>
      set((xs) => (on ? [...xs, v] : xs.filter((x) => x !== v)))

  const clearAll = () => {
    setTags([])
    setWithFindings(false)
    setAreas([])
    setModels([])
    setEvidence([])
    setQuery('')
  }

  // ---- facets
  const docFacets: FacetColumnGroup[] = [
    {
      id: 'findings',
      title: 'Findings',
      active: withFindings,
      items: [
        {
          id: 'with-findings',
          label: 'With proposed findings',
          count: rows.filter((r) => extractionOf(r.tag)).length,
          pressed: withFindings,
          onToggle: setWithFindings,
        },
      ],
    },
  ]
  const capFacets: FacetColumnGroup[] = [
    {
      id: 'evidence',
      title: 'Evidence',
      active: evidence.length > 0,
      items: (Object.keys(EVIDENCE_LABEL) as AiEvidence[]).map((e) => ({
        id: e,
        label: EVIDENCE_LABEL[e],
        count: caps.filter((c) => c.evidence === e).length,
        pressed: evidence.includes(e),
        onToggle: toggle(setEvidence, e),
      })),
    },
    {
      id: 'model',
      title: 'Model or system',
      defaultOpen: false,
      active: models.length > 0,
      items: Array.from(new Set(caps.map((c) => c.model))).map((m) => ({
        id: m,
        label: m,
        count: caps.filter((c) => c.model === m).length,
        pressed: models.includes(m),
        onToggle: toggle(setModels, m),
      })),
    },
  ]

  // ---- the one filter row, as on the Library: topic pills (documents) or area pills, and search
  const filterRow =
    tab === 'documents' ? (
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
        search={{
          value: query,
          onChange: setQuery,
          label: 'Search AI documents',
          placeholder: 'Search AI documents',
        }}
      />
    ) : (
      <FilterRow
        facetKey="area"
        label="Area"
        facets={(Object.keys(AREA_LABEL) as AiArea[]).map((a) => ({
          slug: a,
          label: AREA_LABEL[a],
          count: caps.filter((c) => c.area === a).length,
        }))}
        value={areas.length === 1 ? areas[0] : null}
        onFacetChange={(slug) => setAreas(slug ? [slug as AiArea] : [])}
        search={{
          value: query,
          onChange: setQuery,
          label: 'Search capabilities',
          placeholder: 'Search models or results',
        }}
      />
    )

  // ---- active filter pills
  const activeFilters = [
    ...tags.map((t) => ({
      id: `topic-${t}`,
      label: `Topic: ${TAG_LABEL[t]}`,
      onClear: () => setTags((xs) => xs.filter((x) => x !== t)),
    })),
    ...(withFindings
      ? [{ id: 'findings', label: 'With proposed findings', onClear: () => setWithFindings(false) }]
      : []),
    ...areas.map((a) => ({
      id: `area-${a}`,
      label: `Area: ${AREA_LABEL[a]}`,
      onClear: () => setAreas((xs) => xs.filter((x) => x !== a)),
    })),
    ...evidence.map((e) => ({
      id: `ev-${e}`,
      label: `Evidence: ${EVIDENCE_LABEL[e]}`,
      onClear: () => setEvidence((xs) => xs.filter((x) => x !== e)),
    })),
    ...models.map((m) => ({
      id: `model-${m}`,
      label: `Model: ${m}`,
      onClear: () => setModels((xs) => xs.filter((x) => x !== m)),
    })),
  ]

  // ---- rows
  const toRow = (r: Row) => {
    const topicChips = r.tags.map((t) => TAG_LABEL[t])
    const x = extractionOf(r.tag)
    return {
      tag: r.tag,
      title: r.title,
      ladderOrder: true,
      before: <Chip family="category" word={r.kind} />,
      meta: [r.tag.slice(3), r.publisher, dateText(r)],
      metaLimit: 3,
      summary: x
        ? `${x.findings.length} proposed findings${
            relayedCount(x) ? ` (${relayedCount(x)} relayed from other sources)` : ''
          } · answers ${answeredCount(x)} questions`
        : 'Candidate source, not yet admitted. No findings extracted yet.',
      topics: topicChips,
      chips: x ? (
        <Chip family="source" word="Not yet reviewed" />
      ) : (
        <Chip family="evidence" word="Planned" />
      ),
    }
  }

  const documentsBlock = (
    <RecordList
      title="Documents"
      hideTitle={false}
      aside="newest first · last 12 months"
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

  const capColumns: DataColumn<AiCapability>[] = [
    { key: 'date', header: 'Date', render: (c) => formatLibDate(c.date), phone: 'meta' },
    {
      key: 'area',
      header: 'Area',
      render: (c) => <Chip family="category" word={AREA_LABEL[c.area]} />,
    },
    { key: 'model', header: 'Model or system', phone: 'meta' },
    { key: 'shown', header: 'What was shown', phone: 'title' },
    {
      key: 'evidence',
      header: 'Evidence',
      render: (c) => <Chip family="category" word={EVIDENCE_LABEL[c.evidence]} />,
      phone: 'status',
      phoneText: (c) => EVIDENCE_LABEL[c.evidence],
    },
    { key: 'source', header: 'Source' },
  ]
  const capabilitiesBlock = (
    <DataTable
      title="Capabilities"
      hideTitle={false}
      aside="figures come from different tests and are not comparable; there is no ranking"
      columns={capColumns}
      rows={capsShown}
      getTag={capTag}
      onOpen={(tag) => {
        const c = caps.find((x) => capTag(x) === tag)
        if (c?.referenceId) setOpenTag(`AI:${c.referenceId}`)
      }}
      openTag={openTag}
      caption="AI capabilities shown in the last 12 months"
      emptyThing="capabilities"
      errorThing="capabilities"
      onClearFilters={clearAll}
    />
  )

  // ---- tiles
  const withX = rows.filter((r) => extractionOf(r.tag)).length
  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="last 12 months"
      tiles={[
        {
          id: 'threat',
          label: 'Threat documents',
          value: String(rows.filter((r) => r.tags.includes('threat')).length),
          action: 'See the list ›',
          pressed: tags.length === 1 && tags[0] === 'threat',
          onSelect: () => {
            setTab('documents')
            setTags(['threat'])
          },
        },
        {
          id: 'defence',
          label: 'Detection and remediation',
          value: String(
            rows.filter((r) => r.tags.includes('detection') || r.tags.includes('remediation'))
              .length
          ),
          action: 'See the list ›',
          onSelect: () => {
            setTab('documents')
            setTags(['detection', 'remediation'])
          },
        },
        {
          id: 'findings',
          label: 'With proposed findings',
          value: String(withX),
          action: 'See the list ›',
          pressed: withFindings,
          onSelect: () => {
            setTab('documents')
            setWithFindings(true)
          },
        },
        {
          id: 'caps',
          label: 'Capabilities recorded',
          value: String(caps.length),
          action: 'See them ›',
          onSelect: () => setTab('capabilities'),
        },
      ]}
    />
  )

  // ---- recently added strip
  const sections: ShapeSection[] = [
    {
      id: 'recently-added',
      level: 'evidence',
      title: 'Recently added',
      summary: 'The newest documents on this page',
      count: `${Math.min(8, rows.length)} docs`,
      defaultOpen: true,
      content: (
        <RecordStrip
          title="Recently added"
          hideTitle
          count={`${rows.length} docs`}
          onOpen={setOpenTag}
          records={rows.slice(0, 8).map((r) => ({
            tag: r.tag,
            eyebrow: `${r.tags.map((t) => TAG_LABEL[t]).join(' · ')} · ${formatLibDate(r.date)}`,
            id: r.tag.slice(r.tag.indexOf(':') + 1),
            title: r.title,
          }))}
        />
      ),
    },
  ]

  // ---- viewer
  const openRow = rows.find((r) => r.tag === openTag)
  const aiRecord: ViewerRecord | null = openRow
    ? (() => {
        const x = extractionOf(openRow.tag)
        return {
          tag: openRow.tag,
          typeLabel: openRow.kind,
          status: x
            ? { family: 'source', word: 'Not yet reviewed' }
            : { family: 'evidence', word: 'Planned' },
          title: openRow.title,
          issuedBy: openRow.publisher,
          date: dateText(openRow),
          summary: x?.summary ?? 'A candidate source, not yet admitted. No findings extracted yet.',
          facts: [
            {
              key: 'topics',
              label: 'Topics',
              value: openRow.tags.map((t) => TAG_LABEL[t]).join(', '),
            },
            { key: 'kept', label: 'Kept in', value: 'AI references' },
          ],
          detail: x ? <AiDocExtractionView extraction={x} /> : undefined,
          sourceAndTrust: (
            <a
              href={openRow.url}
              target="_blank"
              rel="noopener noreferrer"
              className="type-small font-bold text-primary-legible hover:underline"
            >
              Open the source document ›
            </a>
          ),
          related: [],
          href: openRow.url,
        }
      })()
    : null

  const viewer = (
    <RecordViewer
      record={aiRecord}
      onClose={() => setOpenTag(null)}
      onAskAssistant={() => {}}
      onCopyLink={() => void navigator.clipboard?.writeText(window.location.href)}
      onOpenRelated={setOpenTag}
    />
  )

  const header = (
    <PageHeader
      title="AI in cybersecurity"
      titleClassName="page-title"
      decision="Your decision: which AI threats and AI defences your PQC plan must account for."
      takeaway="Threats, detection, remediation, protecting AI and governance, from the last 12 months, newest first."
      count={{
        value: rows.length,
        unit: 'documents',
        title: `${caps.length} capabilities recorded`,
      }}
    />
  )

  const tabBar = (
    <PageTabBar
      label="AI page sections"
      value={tab}
      onChange={(s) => setTab(s as 'documents' | 'capabilities')}
      tabs={[
        { slug: 'documents', label: 'Documents', count: rows.length },
        { slug: 'capabilities', label: 'Capabilities', count: caps.length },
      ]}
    />
  )

  return (
    <ListPage
      className="pb-24"
      header={header}
      tabs={tabBar}
      notice={
        <NoticeLine compact text="Prototype, local only: sample data, nothing here is published." />
      }
      filters={filterRow}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      facets={
        phone ? undefined : <FacetColumn groups={tab === 'documents' ? docFacets : capFacets} />
      }
      facetsLabel={tab === 'documents' ? 'Filter the documents' : 'Filter the capabilities'}
      main={tab === 'documents' ? documentsBlock : capabilitiesBlock}
      sections={tab === 'documents' ? sections : []}
      viewer={viewer}
    />
  )
}
