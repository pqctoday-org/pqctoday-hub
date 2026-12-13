// SPDX-License-Identifier: AGPL-3.0-only
// The Quantum page, built like the AI page from the Library page's grammar: header, at-a-glance
// tiles, facet column, two-line record rows and the one viewer. The documents and their REVIEWED
// findings are the Quantum list's own CSVs (src/data/quantumReferencesData.ts); a finding appears
// here only once it has been reviewed.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { useOpenDocumentParam } from '@/hooks/useOpenDocumentParam'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { askAboutRecord, readerNameLookup } from '@/components/grammar/askAboutRecord'
import { loadedKnowledgeReader } from '@/services/knowledge/knowledgeReader'
import {
  QUANTUM_AREAS,
  QUANTUM_DIRECTIONS,
  QUANTUM_DOCUMENTS,
  QUANTUM_REVIEWED_FINDINGS,
  QUANTUM_SIDES,
  QUANTUM_TOPICS,
  normalizeQuantumArea,
  type QuantumArea,
  type QuantumDirection,
  type QuantumDocument,
  type QuantumSide,
  type QuantumTopic,
} from '@/data/quantumReferencesData'
import {
  buildQuantumCoverage,
  type QuantumAnswer,
  type QuantumDocExtraction,
} from '@/data/quantumFindingTypes'
import {
  Chip,
  FacetColumn,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  RecordStrip,
  StatTiles,
  type FacetColumnGroup,
  type ShapeSection,
} from '@/components/grammar'
import { formatLibDate } from '@/components/Library/redesign/libraryPills'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { TOPIC_LABEL, directionCount } from './QuantumDocExtractionView'
import { QuantumRecordViewer } from './QuantumRecordViewer'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { worldGlobeLayerHref } from '@/components/World/worldHref'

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
  reference: boolean
  fromLibrary: boolean
}

const idOf = (r: Row) => r.tag.slice(3)

const isAnswer = (a: unknown): a is QuantumAnswer =>
  typeof a === 'object' && a !== null && typeof (a as QuantumAnswer).question === 'number'

/** A document's reviewed findings, standard and guidance in the record viewer's shape; undefined while none is reviewed. */
function reviewedOf(doc: QuantumDocument): QuantumDocExtraction | undefined {
  const fs = QUANTUM_REVIEWED_FINDINGS.filter((f) => f.referenceId === doc.referenceId)
  const hasDocReview = Boolean(doc.standard?.specifies) || doc.guidance.length > 0
  if (fs.length === 0 && !hasDocReview) return undefined
  const findings = fs.map((f) => ({
    topic: f.topic,
    side: f.side,
    direction: f.direction,
    technology: normalizeQuantumArea(f.technology),
    shown: f.shown,
    when: f.date,
    organisation: f.organisation,
    status: f.claimStatus,
    claimSource: f.claimSource,
    physicalQubits: f.physicalQubits,
    logicalQubits: f.logicalQubits,
    errorRate: f.errorRate,
    algorithmThreatened: f.algorithmThreatened,
    resourcesNeeded: f.resourcesNeeded,
    crqcExpected: f.crqcExpected,
    quotes: f.quotes,
    answers: f.answers.filter(isAnswer),
    reviewedBy: f.reviewedBy,
    reviewedAt: f.reviewedAt,
  }))
  return {
    docId: doc.referenceId,
    summary: doc.summary,
    date: doc.date,
    topics: findings.map((f) => f.topic).filter((t, i, all) => all.indexOf(t) === i),
    findings,
    standard: doc.standard,
    guidance: doc.guidance,
    coverage: buildQuantumCoverage(findings),
  }
}
const DOCS_BY_ID = new Map(QUANTUM_DOCUMENTS.map((d) => [d.referenceId, d]))
const REVIEWED = new Map(QUANTUM_DOCUMENTS.map((d) => [d.referenceId, reviewedOf(d)]))
const extractionOf = (tag: string) => REVIEWED.get(tag.slice(3))
/** The reviewed findings' progress axes join the ones set when the document was moved. */
const withTopics = (mine: QuantumTopic[], id: string) =>
  [...mine, ...(REVIEWED.get(id)?.topics ?? [])].filter((t, i, all) => all.indexOf(t) === i)

function parseParamList<T extends string>(
  raw: string | null,
  allowed: readonly T[],
  normalize?: (v: string) => T | undefined
): T[] {
  if (!raw) return []
  const out: T[] = []
  for (const part of raw.split(',')) {
    const trimmed = part.trim().toLowerCase()
    if (!trimmed) continue
    const val = normalize
      ? normalize(trimmed)
      : (allowed as readonly string[]).includes(trimmed)
        ? (trimmed as T)
        : undefined
    if (val && !out.includes(val)) out.push(val)
  }
  return out
}

export function QuantumView() {
  const phone = useIsMobileShell()
  const phoneGutter = usePhoneGutter()
  const [searchParams] = useSearchParams()
  const [sides, setSides] = useState<QuantumSide[]>(() =>
    parseParamList(searchParams.get('side'), QUANTUM_SIDES)
  )
  const [topics, setTopics] = useState<QuantumTopic[]>(() =>
    parseParamList(searchParams.get('topic'), QUANTUM_TOPICS)
  )
  const [areas, setAreas] = useState<QuantumArea[]>(() =>
    parseParamList(searchParams.get('area'), QUANTUM_AREAS, normalizeQuantumArea)
  )
  const [directions, setDirections] = useState<QuantumDirection[]>(() =>
    parseParamList(searchParams.get('direction'), QUANTUM_DIRECTIONS)
  )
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
        [
          r.title,
          r.publisher,
          r.tag,
          r.summary,
          AREA_LABEL[r.area],
          ...r.topics.map((t) => TOPIC_LABEL[t]),
          ...(extractionOf(r.tag)?.findings.map((f) => f.shown) ?? []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()))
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
  const openDoc = openRow ? (DOCS_BY_ID.get(idOf(openRow)) ?? null) : null
  const openX = openRow ? extractionOf(openRow.tag) : undefined

  const viewer = (
    <QuantumRecordViewer
      doc={openDoc}
      topics={openRow?.topics ?? []}
      extraction={openX}
      onClose={() => setOpenTag(null)}
      onAskAssistant={(title) => {
        const reader = loadedKnowledgeReader()
        const q =
          openDoc && reader
            ? askAboutRecord(title, [title], `LIB:${openDoc.referenceId}`, readerNameLookup(reader))
            : title
        askAssistant(q)
      }}
      onOpenTag={setOpenTag}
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
        <div className="flex flex-wrap items-center gap-2">
          <WorldLinkPill
            to="/world?level=city&mode=quantum"
            label="See quantum exposure in the World"
            title="Open the World City in Quantum mode"
            testId="quantum-world-link"
          />
          <WorldLinkPill
            to={worldGlobeLayerHref('quantum-manufacturer-hq')}
            label="Quantum makers on the Globe"
            title="Open the World Globe filtered to quantum computer manufacturers"
            testId="quantum-world-globe-link"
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
        <NoticeLine
          compact
          text="Documents on quantum computing and quantum technology (QKD, QRNG, quantum networks), moved from the Library with their ids. Findings on progress and limitations appear here once they have been reviewed."
        />
      }
      filters={filterRow}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={query.trim().length > 0 ? null : tiles}
      facets={phone ? undefined : <FacetColumn groups={facets} />}
      facetsLabel="Filter the documents"
      main={documentsBlock}
      sections={sections}
      viewer={viewer}
    />
  )
}
