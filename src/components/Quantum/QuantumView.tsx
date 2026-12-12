// SPDX-License-Identifier: AGPL-3.0-only
// The Quantum page, built like the AI page from the Library page's grammar: header, at-a-glance
// tiles, facet column, two-line record rows and the one viewer. The documents and their REVIEWED
// findings are the Quantum list's own CSVs (src/data/quantumReferencesData.ts); a finding appears
// here only once it has been reviewed.
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { useOpenDocumentParam } from '@/hooks/useOpenDocumentParam'
import {
  QUANTUM_AREAS,
  QUANTUM_DOCUMENTS,
  QUANTUM_REVIEWED_FINDINGS,
  type QuantumArea,
  type QuantumDirection,
  type QuantumSide,
  type QuantumTopic,
} from '@/data/quantumReferencesData'
import {
  buildQuantumCoverage,
  type QuantumAnswer,
  type QuantumDocExtraction,
} from '@/data/quantumFindingTypes'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import {
  Chip,
  FacetColumn,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  RecordStrip,
  RecordViewer,
  StatTiles,
  type FacetColumnGroup,
  type ShapeSection,
  type ViewerRecord,
} from '@/components/grammar'
import { formatLibDate } from '@/components/Library/redesign/libraryPills'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { logSourceOpened } from '@/utils/analytics'
import { QuantumDocExtractionView, TOPIC_LABEL, directionCount } from './QuantumDocExtractionView'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'

const DIRECTION_LABEL: Record<QuantumDirection, string> = {
  progress: 'Progress',
  limitation: 'Limitation',
}
const SIDE_LABEL: Record<QuantumSide, string> = {
  threat: 'Threat to cryptography',
  protection: 'Protection',
}
const AREA_LABEL: Record<QuantumArea, string> = {
  'quantum-computing': 'Quantum computing',
  qkd: 'QKD',
  qrng: 'QRNG',
  network: 'Quantum networks',
  'quantum-based-cryptography': 'Quantum-based cryptography',
  overview: 'Overview',
}

function parseDate(value: string): number {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(value.trim())
  if (!m) return 0
  return Date.UTC(Number(m[1]), Number(m[2] ?? '1') - 1, Number(m[3] ?? '1'))
}
interface Row {
  tag: string // QT:<id>; a document moved from the Library keeps its reference id
  title: string
  url: string
  publisher: string
  date: string
  kind: string
  sides: QuantumSide[]
  topics: QuantumTopic[]
  area: QuantumArea
  summary: string
  moduleIds: string[]
  reference: boolean
  fromLibrary: boolean
}

const idOf = (r: Row) => r.tag.slice(3)

const isAnswer = (a: unknown): a is QuantumAnswer =>
  typeof a === 'object' && a !== null && typeof (a as QuantumAnswer).question === 'number'
const isArea = (v: string): v is QuantumArea => (QUANTUM_AREAS as readonly string[]).includes(v)

/** A document's reviewed findings in the record viewer's shape; undefined while none is reviewed. */
function reviewedOf(id: string): QuantumDocExtraction | undefined {
  const fs = QUANTUM_REVIEWED_FINDINGS.filter((f) => f.referenceId === id)
  if (fs.length === 0) return undefined
  const findings = fs.map((f) => ({
    topic: f.topic,
    side: f.side,
    direction: f.direction,
    technology: isArea(f.technology) ? f.technology : undefined,
    shown: f.shown,
    when: f.date,
    organisation: f.organisation,
    status: f.claimStatus,
    claimSource: f.claimSource,
    quotes: f.quotes,
    answers: f.answers.filter(isAnswer),
  }))
  const latestReview = fs.find((f) => f.reviewedBy || f.reviewedAt)
  return {
    docId: id,
    summary: '',
    date: '',
    topics: fs.map((f) => f.topic).filter((t, i, all) => all.indexOf(t) === i),
    findings,
    guidance: [],
    coverage: buildQuantumCoverage(findings),
    reviewedBy: latestReview?.reviewedBy || undefined,
    reviewedAt: latestReview?.reviewedAt || undefined,
  }
}
const REVIEWED = new Map(QUANTUM_DOCUMENTS.map((d) => [d.referenceId, reviewedOf(d.referenceId)]))
const extractionOf = (tag: string) => REVIEWED.get(tag.slice(3))
/** The reviewed findings' progress axes join the ones set when the document was moved. */
const withTopics = (mine: QuantumTopic[], id: string) =>
  [...mine, ...(REVIEWED.get(id)?.topics ?? [])].filter((t, i, all) => all.indexOf(t) === i)

export function QuantumView() {
  const phone = useIsMobileShell()
  const [sides, setSides] = useState<QuantumSide[]>([])
  const [topics, setTopics] = useState<QuantumTopic[]>([])
  const [areas, setAreas] = useState<QuantumArea[]>([])
  const [directions, setDirections] = useState<QuantumDirection[]>([])
  const [openTag, setOpenTag] = useOpenDocumentParam()
  const askAssistant = useAskAssistant()
  const [query, setQuery] = useState('')

  const rows: Row[] = useMemo(() => {
    // The Quantum list's own rows: the reference work first, then newest first. A document moved
    // from the Library keeps its reference id.
    const out: Row[] = QUANTUM_DOCUMENTS.map((d) => {
      return {
        tag: `QT:${d.referenceId}`,
        title: d.title,
        url: d.url,
        publisher: d.publisher,
        date: d.date,
        kind: d.kind,
        sides: d.sides,
        topics: withTopics(d.topics, d.referenceId),
        area: d.area,
        summary: d.summary,
        moduleIds: d.moduleIds,
        reference: d.referenceWork,
        fromLibrary: d.origin === 'library',
      }
    })
    return [
      ...out.filter((r) => r.reference),
      ...out.filter((r) => !r.reference).sort((a, b) => parseDate(b.date) - parseDate(a.date)),
    ]
  }, [])

  const shown = rows.filter(
    (r) =>
      (sides.length === 0 || sides.some((x) => r.sides.includes(x))) &&
      (topics.length === 0 || topics.some((t) => r.topics.includes(t))) &&
      (areas.length === 0 || areas.includes(r.area)) &&
      (directions.length === 0 ||
        directions.some((d) =>
          (extractionOf(r.tag)?.findings ?? []).some((f) => f.direction === d)
        )) &&
      (query.trim() === '' ||
        `${r.title} ${r.publisher} ${r.tag}`.toLowerCase().includes(query.trim().toLowerCase()))
  )
  const toggle =
    <T,>(set: React.Dispatch<React.SetStateAction<T[]>>, v: T) =>
    (on: boolean) =>
      set((xs) => (on ? [...xs, v] : xs.filter((x) => x !== v)))
  const clearAll = () => {
    setSides([])
    setTopics([])
    setAreas([])
    setDirections([])
    setQuery('')
  }
  const countArea = (a: QuantumArea) => rows.filter((r) => r.area === a).length
  const countSide = (x: QuantumSide) => rows.filter((r) => r.sides.includes(x)).length
  const PROTECTION_AREAS: QuantumArea[] = ['qkd', 'qrng', 'network', 'quantum-based-cryptography']

  const findingsOf = (d: QuantumDirection) =>
    rows.reduce((n, r) => {
      const x = extractionOf(r.tag)
      return n + (x ? directionCount(x, d) : 0)
    }, 0)
  const docsWith = (d: QuantumDirection) =>
    rows.filter((r) => (extractionOf(r.tag)?.findings ?? []).some((f) => f.direction === d)).length

  const facets: FacetColumnGroup[] = [
    {
      id: 'direction',
      title: 'Findings show',
      active: directions.length > 0,
      items: (Object.keys(DIRECTION_LABEL) as QuantumDirection[]).map((d) => ({
        id: d,
        label: DIRECTION_LABEL[d],
        count: docsWith(d),
        pressed: directions.includes(d),
        onToggle: toggle(setDirections, d),
      })),
    },
    {
      id: 'area',
      title: 'Protection technology',
      active: areas.length > 0,
      items: PROTECTION_AREAS.map((a) => ({
        id: a,
        label: AREA_LABEL[a],
        count: countArea(a),
        pressed: areas.includes(a),
        onToggle: toggle(setAreas, a),
      })),
    },
    {
      id: 'topic',
      title: 'Progress axis',
      defaultOpen: false,
      active: topics.length > 0,
      items: (Object.keys(TOPIC_LABEL) as QuantumTopic[]).map((t) => ({
        id: t,
        label: TOPIC_LABEL[t],
        count: rows.filter((r) => r.topics.includes(t)).length,
        pressed: topics.includes(t),
        onToggle: toggle(setTopics, t),
      })),
    },
  ]

  const filterRow = (
    <FilterRow
      facetKey="side"
      label="Side"
      facets={(Object.keys(SIDE_LABEL) as QuantumSide[]).map((x) => ({
        slug: x,
        label: SIDE_LABEL[x],
        count: countSide(x),
      }))}
      value={sides.length === 1 ? sides[0] : null}
      onFacetChange={(slug) => setSides(slug ? [slug as QuantumSide] : [])}
      search={{
        value: query,
        onChange: setQuery,
        label: 'Search quantum documents',
        placeholder: 'Search quantum documents',
      }}
    />
  )

  const activeFilters = [
    ...sides.map((x) => ({
      id: `side-${x}`,
      label: SIDE_LABEL[x],
      onClear: () => setSides((xs) => xs.filter((y) => y !== x)),
    })),
    ...topics.map((t) => ({
      id: `topic-${t}`,
      label: `Topic: ${TOPIC_LABEL[t]}`,
      onClear: () => setTopics((xs) => xs.filter((x) => x !== t)),
    })),
    ...directions.map((d) => ({
      id: `direction-${d}`,
      label: `Findings show: ${DIRECTION_LABEL[d]}`,
      onClear: () => setDirections((xs) => xs.filter((x) => x !== d)),
    })),
    ...areas.map((a) => ({
      id: `area-${a}`,
      label: AREA_LABEL[a],
      onClear: () => setAreas((xs) => xs.filter((x) => x !== a)),
    })),
  ]

  const toRow = (r: Row) => {
    const x = extractionOf(r.tag)
    return {
      tag: r.tag,
      title: r.title,
      ladderOrder: true,
      before: <Chip family="category" word={r.kind} />,
      meta: [idOf(r), r.publisher, r.date ? formatLibDate(r.date) : 'date not recorded'],
      metaLimit: 3,
      summary: x
        ? `${x.findings.length} reviewed findings (${directionCount(x, 'progress')} progress, ${directionCount(x, 'limitation')} limitation)`
        : r.summary || 'No summary recorded.',
      topics: [
        ...r.sides.map((x) => SIDE_LABEL[x]),
        ...(r.area === 'overview' ? [] : [AREA_LABEL[r.area]]),
        ...r.topics.map((t) => TOPIC_LABEL[t]),
      ].filter((x, i, a) => a.indexOf(x) === i),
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
      aside="reference work first, then newest first"
      rows={shown}
      total={shown.length}
      toRow={toRow}
      onOpen={setOpenTag}
      openTag={openTag}
      emptyThing="quantum documents"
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
        ...(Object.keys(SIDE_LABEL) as QuantumSide[]).map((x) => ({
          id: x as string,
          label: x === 'threat' ? 'Threat-side documents' : 'Protection-side documents',
          value: String(countSide(x)),
          action: 'See the list ›',
          pressed: sides.length === 1 && sides[0] === x,
          onSelect: () => setSides([x]),
        })),
        ...(Object.keys(DIRECTION_LABEL) as QuantumDirection[]).map((d) => ({
          id: d as string,
          label: d === 'progress' ? 'Progress findings' : 'Limitation findings',
          value: String(findingsOf(d)),
          action: 'See the documents ›',
          pressed: directions.length === 1 && directions[0] === d,
          onSelect: () => setDirections([d]),
        })),
      ]}
    />
  )

  const newest = rows
    .filter((r) => r.date)
    .slice()
    .sort((a, b) => parseDate(b.date) - parseDate(a.date))
    .slice(0, 8)
  const sections: ShapeSection[] = [
    {
      id: 'recently-added',
      level: 'evidence',
      title: 'Most recent',
      summary: 'The newest documents on this page',
      count: `${newest.length} docs`,
      defaultOpen: true,
      content: (
        <RecordStrip
          title="Most recent"
          hideTitle
          count={`${rows.length} docs`}
          onOpen={setOpenTag}
          records={newest.map((r) => ({
            tag: r.tag,
            eyebrow: `${AREA_LABEL[r.area]} · ${formatLibDate(r.date)}`,
            id: idOf(r),
            title: r.title,
          }))}
        />
      ),
    },
  ]

  const openRow = rows.find((r) => r.tag === openTag)
  const openX = openRow ? extractionOf(openRow.tag) : undefined
  const openModules = (openRow?.moduleIds ?? [])
    .map((id) => {
      // eslint-disable-next-line security/detect-object-injection -- catalog lookup by id
      const mod = MODULE_CATALOG[id]
      return mod ? { id, title: mod.title } : null
    })
    .filter((m): m is { id: string; title: string } => m !== null)
  const detailNode =
    openX || openModules.length > 0 ? (
      <div className="flex flex-col gap-5">
        {openX && <QuantumDocExtractionView extraction={openX} />}
        {openModules.length > 0 && (
          <section aria-labelledby="quantum-learn-modules" className="flex flex-col gap-2">
            <h3 id="quantum-learn-modules" className="type-eyebrow text-muted-foreground">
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
            label: 'Progress axes',
            value: openRow.topics.length
              ? openRow.topics.map((t) => TOPIC_LABEL[t]).join(', ')
              : 'None stated',
          },
          {
            key: 'side',
            label: 'Side',
            value: openRow.sides.map((x) => SIDE_LABEL[x]).join(', '),
          },
          { key: 'area', label: 'Technology', value: AREA_LABEL[openRow.area] },
          { key: 'kept', label: 'Kept in', value: 'Quantum references' },
          {
            key: 'origin',
            label: 'Origin',
            value: openRow.reference
              ? 'Reference work for this page'
              : 'Moved from the Library, same id',
          },
          {
            key: 'findings',
            label: 'Findings',
            value: openX
              ? `${openX.findings.length} reviewed: ${directionCount(openX, 'progress')} progress, ${directionCount(openX, 'limitation')} limitation`
              : 'None reviewed yet',
          },
        ],
        detail: detailNode,
        sourceAndTrust: (
          <a
            href={openRow.url}
            onClick={() =>
              logSourceOpened('Quantum', openRow.tag.replace(/^QT:/, ''), openRow.kind)
            }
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
    : null

  const viewer = (
    <RecordViewer
      record={record}
      openSource={openRow?.url ? { href: openRow.url, label: 'Open document' } : undefined}
      onClose={() => setOpenTag(null)}
      onAskAssistant={() => openRow && askAssistant(openRow.title)}
      onCopyLink={(tag) =>
        void navigator.clipboard
          ?.writeText(`${window.location.origin}/quantum?id=${encodeURIComponent(tag)}`)
          .catch(() => undefined)
      }
      onOpenRelated={setOpenTag}
    />
  )

  const header = (
    <PageHeader
      title="Quantum computing and quantum cryptography"
      titleClassName="page-title"
      decision="Your decision: how fast your PQC plan must move, given where quantum computing actually is."
      takeaway="Progress and limits of quantum computing as a threat to today's cryptography, and of quantum technology that protects infrastructure (QKD, QRNG, quantum networks, quantum-based cryptography)."
      count={{ value: rows.length, unit: 'documents' }}
      actions={
        <WorldLinkPill
          to="/world?level=city&mode=quantum"
          label="See quantum exposure in the World"
          title="Open the World City in Quantum mode"
          testId="quantum-world-link"
        />
      }
    />
  )

  return (
    <ListPage
      className="pb-24"
      header={header}
      notice={
        <NoticeLine
          compact
          text="Documents on quantum computing and quantum technology (QKD, QRNG, quantum networks), moved from the Library with their ids. Findings on progress and limitations appear here once they have been reviewed."
        />
      }
      filters={filterRow}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      facets={phone ? undefined : <FacetColumn groups={facets} />}
      facetsLabel="Filter the documents"
      main={documentsBlock}
      sections={sections}
      viewer={viewer}
    />
  )
}
