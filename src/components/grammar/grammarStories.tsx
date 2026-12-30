// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The grammar's stories (WPT1 acceptance). The Hub has no Storybook: adding it is a heavy
 * dependency, so each story is a plain fixture here and `grammarStories.test.tsx` renders every
 * one in light and dark and runs an accessibility check on it. A story names the exports it
 * covers; the test fails when an exported component has no story.
 */
import { formatBytes } from '@/lib/format'
import * as React from 'react'
import { MemoryRouter, useInRouterContext } from 'react-router'
import {
  AccordionGroup,
  ClaimScopeLadder,
  DecisionGateTree,
  ProportionalByteBar,
  ProtocolSequenceDiagram,
  ScopedSwimlaneTimeline,
  TrustBoundaryMap,
  WorkshopSchematicView,
  CardGrid,
  ChartPanel,
  LanesChart,
  LearningFrame,
  NextAction,
  CheckYourself,
  Chip,
  ChipRow,
  ToneDot,
  CompareBlock,
  CompletionLine,
  DataSourceLine,
  CodeSection,
  DeltaTable,
  OperationBar,
  SetupSheet,
  ToolOutput,
  DataTable,
  EmptyState,
  EngineBar,
  EvidenceChip,
  Expander,
  ChoiceChips,
  FacetColumn,
  ChoiceRows,
  FramePanel,
  FramePanels,
  MonoBox,
  OutputPane,
  FacetPill,
  FacetStrip,
  SortControl,
  FeaturedRow,
  FormulaLine,
  FilterRow,
  FieldTable,
  Heading,
  HeadingLevelBelow,
  HeadingLevelProvider,
  HowItRunsChip,
  InlineCodeText,
  KnowledgeRecordViewer,
  KnownAnswerTable,
  LensBar,
  ListFooter,
  NoticeLine,
  OperationLog,
  OriginChip,
  OutputKindChip,
  PairedSlider,
  PickerField,
  NumberedProse,
  NumberedSection,
  PageHeader,
  PageSection,
  PageTabBar,
  Pkcs11Panel,
  ContentsNav,
  ProseBlock,
  ProvenanceLine,
  RecordExportBar,
  ToolBriefCard,
  NextCards,
  ForYouLine,
  RecordList,
  RecordReturnBar,
  RecordRow,
  RecordStrip,
  RecordViewer,
  RoleButton,
  SeededFromLine,
  PinSaveOnPhoneContext,
  SwitchField,
  StatTiles,
  StepStrip,
  ProgressLine,
  ContentsRail,
  SectionStepBar,
  ViewSwitch,
  ViewToggle,
  TagChip,
  ClosedSection,
  ImageLightbox,
  ListPage,
  StepPage,
  ReadingPage,
  ToolPage,
  ShapeSections,
  TamperTest,
  TimelineLanes,
  ToolFrame,
  ValueCard,
  Verdict,
  WizardFooter,
  WizardStep,
  Workbench,
  BlockFrame,
  BlockSkeleton,
  useRecordReturnStore,
  type ViewerRecord,
} from './index'

export interface GrammarStory {
  id: string
  /** The exported names this story shows. */
  covers: string[]
  render: () => React.ReactElement
}

const noop = () => {}

/** A story's own router, unless it is drawn inside the app (the gallery route) already. */
function InRouter({ children }: { children: React.ReactNode }) {
  return useInRouterContext() ? <>{children}</> : <MemoryRouter>{children}</MemoryRouter>
}

/** The three tool-frame fields hold their own value in a story, as a page would. */
function FieldsStory() {
  const [budget, setBudget] = React.useState(5)
  const [mode, setMode] = React.useState('hybrid')
  const [levels, setLevels] = React.useState<string[]>(['L1'])
  const [on, setOn] = React.useState(true)
  return (
    <div className="flex flex-col gap-4">
      <PairedSlider
        id="story-budget"
        label="IT budget"
        min={1}
        max={20}
        value={budget}
        onChange={setBudget}
        prefix="$"
        suffix="M"
      />
      <PickerField
        id="story-mode"
        label="Mode"
        options={[
          { value: 'hybrid', label: 'Hybrid' },
          { value: 'pure', label: 'Pure PQC' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <PickerField
        id="story-levels"
        label="Levels"
        multi
        options={[
          { value: 'L1', label: 'Level 1' },
          { value: 'L3', label: 'Level 3' },
        ]}
        value={levels}
        onChange={setLevels}
      />
      <SwitchField
        id="story-switch"
        label="Include the standing programme"
        checked={on}
        onChange={setOn}
      />
    </div>
  )
}

const viewerRecord: ViewerRecord = {
  tag: 'THR:CLOUD-001',
  typeLabel: 'Threat',
  status: { family: 'severity', word: 'High' },
  title: null,
  titleFromSummary: true,
  issuedBy: 'PQC Today',
  date: '18 Nov 2026',
  summary: 'Harvest now, decrypt later against cloud-stored archives. Keys stay valid for decades.',
  provenance: {
    reviewed: true,
    draftedByAi: true,
    verified: '2026-11-18',
    sourceHref: 'https://example.org',
  },
  facts: [
    { key: 'OrgName', value: 'PQC Today. A second sentence follows that the viewer cuts.' },
    { key: 'hybridKem', value: 'ML-KEM-768 with X25519' },
  ],
  sourceAndTrust: <p>Reviewed against its source.</p>,
  related: [
    {
      tag: 'ALG:ML-KEM',
      title: 'ML-KEM',
      type: 'algorithm',
      phrase: 'is mitigated by',
      relation: 'mitigated_by',
    },
    { tag: 'LIB:FIPS-203', title: 'FIPS 203', type: 'standard' },
  ],
}

/** The Assistant's "Back to record" bar, with the way back set as Ask Assistant sets it. */
function RecordReturnStory() {
  React.useEffect(() => {
    useRecordReturnStore.setState({
      target: {
        tag: 'THR:CLOUD-001',
        title: 'Archive exposure',
        path: '/threats?open=THR:CLOUD-001',
      },
    })
    return () => useRecordReturnStore.getState().clear()
  }, [])
  return (
    <InRouter>
      <RecordReturnBar />
    </InRouter>
  )
}

const rows = [
  { tag: 'THR:A', title: 'Archive exposure', issuer: 'PQC Today', severity: 'High' },
  { tag: 'THR:B', title: 'Signature forgery', issuer: 'NIST', severity: 'Low' },
]

function LightboxStory() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <RoleButton onClick={() => setOpen(true)}>View picture</RoleButton>
      <ImageLightbox
        open={open}
        onClose={() => setOpen(false)}
        src="/apple-touch-icon.png"
        alt="The site mark, shown full screen"
      />
    </>
  )
}

export const GRAMMAR_STORIES: GrammarStory[] = [
  {
    id: 'image-lightbox',
    covers: ['ImageLightbox'],
    render: () => <LightboxStory />,
  },
  {
    id: 'closed-section',
    covers: ['ClosedSection', 'ShapeSections'],
    render: () => (
      <div className="flex flex-col gap-3">
        <ClosedSection
          id="story-closed"
          title="Exposure clocks"
          summary="How long each sector's data must stay secret"
          count={12}
        >
          <p className="type-body">The clocks open in place.</p>
        </ClosedSection>
        <ShapeSections
          sections={[
            {
              id: 'story-open',
              title: 'Recently changed',
              summary: 'New and updated documents',
              count: '145 docs',
              defaultOpen: true,
              content: <p>Strip</p>,
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'page-shape-list',
    covers: ['ListPage', 'ActiveFilters'],
    render: () => (
      <InRouter>
        <ListPage
          header={
            <PageHeader
              title="Library"
              summary="The documents."
              count={{ value: 3, unit: 'records' }}
            />
          }
          notice={<NoticeLine notA="legal advice" />}
          filters={
            <FilterRow
              facetKey="type"
              facets={[{ slug: 'std', label: 'Standard', count: 2 }]}
              value={null}
              onFacetChange={noop}
            />
          }
          activeFilters={{
            filters: [{ id: 'type', label: 'Type: Standard', onClear: noop }],
            onClearAll: noop,
          }}
          tiles={
            <StatTiles title="At a glance" tiles={[{ id: 'all', label: 'records', value: '3' }]} />
          }
          main={
            <RecordList
              title="Documents"
              rows={['a']}
              total={1}
              toRow={(r) => ({ tag: `LIB:${r}`, title: r })}
              onOpen={noop}
            />
          }
          sections={[
            {
              id: 'shape-more',
              title: 'Start here',
              summary: 'Picked for your role',
              count: 3,
              content: <p>Cards</p>,
            },
          ]}
        />
      </InRouter>
    ),
  },
  {
    id: 'page-shape-step',
    covers: ['StepPage'],
    render: () => (
      <StepPage
        header={<PageHeader title="Assess" />}
        progress={<ProgressLine value={2} max={13} label="Answered" caption="2 of 13" />}
        step={<p className="type-body">One question.</p>}
      />
    ),
  },
  {
    id: 'page-shape-reading',
    covers: ['ReadingPage'],
    render: () => (
      <ReadingPage
        header={<PageHeader title="Terms" />}
        body={<p className="type-body">The text.</p>}
      />
    ),
  },
  {
    id: 'page-shape-tool',
    covers: ['ToolPage'],
    render: () => (
      <ToolPage
        archetype="calculator"
        header={<PageHeader title="Key size calculator" />}
        setup={<p>Setup</p>}
        output={<p>Output</p>}
      />
    ),
  },
  {
    id: 'lanes-chart',
    covers: ['LanesChart'],
    render: () => (
      <LanesChart
        title="Countries"
        rows={[
          {
            id: 'a',
            label: 'Alpha',
            sub: 'Sources checked 1 Nov 2026',
            count: 3,
            marks: [
              { id: 'a1', year: 2027, label: 'Milestone one', tag: 'TL:a1' },
              { id: 'a2', year: 2030, label: 'Milestone two', tag: 'TL:a2' },
            ],
            bars: [{ id: 'a3', start: 2028, end: 2031, label: 'Migration phase', tag: 'TL:a3' }],
          },
          {
            id: 'b',
            label: 'Beta',
            count: 1,
            marks: [{ id: 'b1', year: 2026, label: 'Only milestone', tag: 'TL:b1' }],
            bars: [],
          },
        ]}
        yearFrom={2024}
        yearTo={2033}
        today={2026.9}
        rowWord="Country"
        legend="Dots are milestones and bars are phases; the dashed line is today."
        table={{
          columns: ['Country', 'Records'],
          rows: [
            ['Alpha', 3],
            ['Beta', 1],
          ],
        }}
      />
    ),
  },

  {
    id: 'chips',
    covers: [
      'Chip',
      'ChipRow',
      'ToneDot',
      'OriginChip',
      'EvidenceChip',
      'HowItRunsChip',
      'OutputKindChip',
    ],
    render: () => (
      <div className="flex flex-col gap-2">
        <ChipRow
          label="Severity"
          chips={[
            { family: 'severity', word: 'Critical' },
            { family: 'severity', word: 'High' },
            { family: 'severity', word: 'Medium' },
            { family: 'severity', word: 'Low' },
          ]}
        />
        <ChipRow
          label="Status"
          chips={[
            { family: 'lifecycle', word: 'Active' },
            { family: 'source', word: 'Confidence', value: 84 },
            { family: 'freshness', word: 'Verified', date: '2026-11-18' },
            { family: 'category', word: 'Public sector' },
            { family: 'support', word: 'PSK only' },
            { family: 'verdict', word: 'Rejected as expected' },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <Chip family="verdict" word="Valid" />
          <OriginChip word="Needs data ›" />
          <OriginChip word="Yours" />
          <EvidenceChip word="Unknown" />
          <HowItRunsChip word="Real cryptography" />
          <OutputKindChip word="Design worksheet" />
          <Chip family="category" word="Security fix" tone="warn" />
          <Chip family="pqcStatus" word="Required" />
          <span className="type-small inline-flex items-center gap-1">
            <ToneDot tone="ok" /> Feature
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'buttons',
    covers: [
      'RoleButton',
      'FacetPill',
      'FacetColumn',
      'FacetStrip',
      'SortControl',
      'ViewSwitch',
      'ViewToggle',
      'TagChip',
    ],
    render: () => (
      <div className="flex flex-wrap items-center gap-2">
        <RoleButton emphasis="primary">Try it</RoleButton>
        <RoleButton>Open</RoleButton>
        <RoleButton emphasis="quiet">Source ›</RoleButton>
        <RoleButton dense>Dense</RoleButton>
        <RoleButton className="max-w-40">A long label that wraps onto more lines</RoleButton>
        <FacetPill label="High" pressed onToggle={noop} count={12} />
        <FacetStrip
          label="Quick views"
          items={[
            { id: 'all', label: 'All documents', count: 75, pressed: true, onToggle: noop },
            { id: 'new', label: 'New & updated', count: 4, pressed: false, onToggle: noop },
          ]}
        />
        <FacetColumn
          groups={[
            {
              id: 'quick',
              title: 'Quick views',
              items: [
                { id: 'all', label: 'All documents', count: 75, pressed: true, onToggle: noop },
                { id: 'new', label: 'New & updated', count: 4, pressed: false, onToggle: noop },
              ],
            },
            { id: 'org', title: 'Organization', defaultOpen: false, children: <p>Choices</p> },
          ]}
        />
        <FacetPill label="Low" pressed={false} onToggle={noop} />
        <ViewSwitch
          options={[
            { value: 'rows', label: 'Rows' },
            { value: 'cards', label: 'Cards' },
          ]}
          value="rows"
          onChange={noop}
        />
        <ViewToggle label="Advanced search" pressed={false} onToggle={noop} />
        <TagChip>Hybrid TLS</TagChip>
        <SortControl
          value="name"
          onChange={noop}
          options={[
            { id: 'name', label: 'Name A-Z' },
            { id: 'newest', label: 'Newest first' },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'choice-chips',
    covers: ['ChoiceChips'],
    render: () => (
      <ChoiceChips
        label="Choose what you want to do"
        value="b"
        onChange={noop}
        options={['a', 'b', 'c', 'd', 'e', 'f'].map((v) => ({
          value: v,
          label: `Option ${v.toUpperCase()}`,
        }))}
      />
    ),
  },
  {
    id: 'framed-panels',
    covers: ['FramePanel', 'FramePanels', 'ChoiceRows', 'MonoBox', 'OutputPane'],
    render: () => (
      <FramePanels
        start={
          <FramePanel label="Lessons">
            <ChoiceRows
              label="Lessons"
              value="a"
              onChange={noop}
              options={[
                { value: 'a', label: 'L1 First lesson' },
                { value: 'b', label: 'L2 Second lesson' },
              ]}
            />
          </FramePanel>
        }
        main={
          <FramePanel label="Command">
            <MonoBox>openssl version</MonoBox>
            <OutputPane emptyLine="Run the command to see its output here." />
          </FramePanel>
        }
        end={
          <FramePanel label="Side panel">
            <p className="type-small">Glossary</p>
          </FramePanel>
        }
      />
    ),
  },
  {
    id: 'fixed-lines',
    covers: ['ProvenanceLine', 'NoticeLine', 'EmptyState', 'Expander', 'DataSourceLine'],
    render: () => (
      <div className="flex flex-col gap-3">
        <ProvenanceLine
          reviewed
          verified="2026-08-11"
          draftedByAi
          sourceHref="https://example.org"
        />
        <ProvenanceLine reviewed={false} />
        <NoticeLine notA="legal advice" onMore={noop} />
        <NoticeLine
          notA="a certification"
          more={<p>The longer explanation, folded behind More ›.</p>}
        />
        <EmptyState
          thing="linked records"
          reason="not-recorded"
          action={{ label: 'Suggest a record', onClick: noop }}
        />
        <Expander title="Details">
          <p>Body text.</p>
        </Expander>
        <Expander title="Why we ask" compact>
          <p>It sets which steps your report puts first.</p>
        </Expander>
        <DataSourceLine name="quiz_11222026.csv" updated="2026-11-22" />
      </div>
    ),
  },
  {
    id: 'page-parts',
    covers: [
      'PageHeader',
      'PageTabBar',
      'LensBar',
      'FilterRow',
      'RecordRow',
      'ListFooter',
      'ContentsRail',
      'SectionStepBar',
    ],
    render: () => (
      <div className="flex flex-col gap-3">
        <PageHeader
          breadcrumb={[{ label: 'Hub', href: '/' }, { label: 'Threats' }]}
          title="Threats"
          summary="Risks to cryptography, by industry."
          count={{ value: 75, unit: 'threats' }}
          forYou={{ role: 'architect', content: <p>Start with the severity tiles.</p> }}
        />
        <PageTabBar
          label="Threats tabs"
          value="overview"
          onChange={noop}
          tabs={[
            { slug: 'overview', label: 'Overview' },
            { slug: 'industries', label: 'Industries', count: 12 },
          ]}
        />
        <LensBar
          onChange={noop}
          dimensions={[
            {
              dimension: 'Industry',
              options: ['Finance', 'Health'],
              value: null,
              available: true,
              notMappedPercent: 12,
            },
            {
              dimension: 'Geography',
              options: [],
              value: null,
              available: false,
              notMappedPercent: 100,
            },
          ]}
        />
        <FilterRow
          facetKey="severity"
          facets={[
            { slug: 'high', label: 'High', count: 3 },
            { slug: 'low', label: 'Low' },
          ]}
          value="high"
          onFacetChange={noop}
          search={{ value: '', onChange: noop, label: 'Search threats' }}
          view={{ value: 'cards', onChange: noop }}
        />
        <ul>
          <RecordRow
            tag="THR:A"
            title="Archive exposure"
            meta={['Issued by PQC Today', 'Published 18 Nov 2026']}
            chips={<Chip family="severity" word="High" />}
            onOpen={noop}
          />
          <RecordRow
            tag="THR:B"
            title="A rich row"
            before={<Chip family="category" word="Standard" />}
            meta={['FIPS 203', 'NIST', '13 Aug 2024', 'PDF · 1.2 MB · a long read']}
            metaLimit={4}
            summary="One line of what the record is."
            topics={['KEM', '2 revs']}
            chips={<Chip family="source" word="Trust" value={84} />}
            // eslint-disable-next-line no-restricted-syntax -- a stand-in control for the slot
            actions={<button type="button">Open source</button>}
            onOpen={noop}
          />
        </ul>
        <ListFooter shown={25} total={75} onShowMore={noop} />
        <ContentsRail
          items={[
            { id: 'a', label: 'The Crypto API Landscape' },
            { id: 'b', label: 'Common API Principles' },
          ]}
          currentId="a"
          doneIds={['b']}
          onSelect={noop}
        />
        <SectionStepBar
          index={1}
          total={3}
          title="Common API Principles"
          onBack={noop}
          onNext={noop}
        />
      </div>
    ),
  },
  {
    id: 'record-viewer',
    covers: ['RecordViewer', 'RelatedPanel', 'KnowledgeRecordViewer'],
    render: () => (
      <div className="relative min-h-[420px]">
        {/* The knowledge-file viewer draws the one RecordViewer; with no tag it is closed. */}
        <InRouter>
          <KnowledgeRecordViewer tag={null} onClose={noop} />
        </InRouter>
        <RecordViewer
          record={viewerRecord}
          onClose={noop}
          onAskAssistant={noop}
          onCopyLink={noop}
          onSave={noop}
          onOpenRelated={noop}
          relations={{ mitigated_by: { approved: true } }}
          onEndorse={noop}
          onFlag={noop}
        />
      </div>
    ),
  },
  {
    id: 'record-return',
    covers: ['RecordReturnBar'],
    render: () => <RecordReturnStory />,
  },
  {
    id: 'heading-contract',
    covers: ['Heading', 'HeadingLevelBelow', 'HeadingLevelProvider', 'PageSection'],
    render: () => (
      <div className="flex flex-col gap-4">
        <PageHeader title="Threats" summary="One H1; a section is H2, a block H3, a card H4." />
        <PageSection title="Exposure">
          <CardGrid title="Two clocks" cards={[{ id: 'c1', title: 'Archive exposure' }]} />
        </PageSection>
        <CardGrid
          title="A block straight under the page title"
          cards={[{ id: 'c2', title: 'Card' }]}
        />
        <HeadingLevelProvider level={3}>
          <Heading className="type-block-title">A heading set by the level above</Heading>
          <HeadingLevelBelow level={3}>
            <Heading className="type-eyebrow">One level below</Heading>
          </HeadingLevelBelow>
        </HeadingLevelProvider>
      </div>
    ),
  },
  {
    id: 'block-states',
    covers: ['BlockFrame', 'BlockSkeleton'],
    render: () => (
      <div className="flex flex-col gap-4">
        <BlockFrame title="Loading block" status="loading" />
        <BlockSkeleton rows={1} />
        <BlockFrame
          title="Empty block"
          status="empty"
          activeFilter="Severity: High"
          onClearFilters={noop}
        />
        <BlockFrame title="Error block" status="error" onRetry={noop} onReport={noop} />
        <BlockFrame
          title="Partial block"
          status="partial"
          partialNote="2 titles are taken from the summary."
        >
          <p>Content</p>
        </BlockFrame>
      </div>
    ),
  },
  {
    id: 'blocks-lists',
    covers: ['RecordList', 'DataTable', 'CompareBlock', 'StatTiles', 'RecordStrip', 'FeaturedRow'],
    render: () => (
      <div className="flex flex-col gap-4">
        <StatTiles
          title="Counts"
          tiles={[
            { id: 'a', label: 'Threats', value: '75', onSelect: noop },
            { id: 'b', label: 'Critical', value: '9' },
          ]}
        />
        <RecordStrip
          title="Recently changed"
          count="2 docs"
          onSeeAll={noop}
          onOpen={noop}
          records={[
            { tag: 'THR:A', eyebrow: 'New · 20 Nov 2026', id: 'THR-A', title: 'Archive exposure' },
            {
              tag: 'THR:B',
              eyebrow: 'Updated · 15 Nov 2026',
              id: 'THR-B',
              title: 'Signature forgery',
            },
          ]}
        />
        <FeaturedRow
          title="Start here — picked for Architect"
          onOpen={noop}
          cards={[
            {
              tag: 'THR:A',
              id: 'THR-A',
              title: 'Archive exposure',
              chips: <Chip family="lifecycle" word="Final" />,
              body: 'Why start here: it frames the rest.',
            },
          ]}
        />
        <RecordList
          title="Threat list"
          rows={rows}
          total={75}
          openTag="THR:A"
          onOpen={noop}
          toRow={(r) => ({ tag: r.tag, title: r.title, meta: [r.issuer] })}
        />
        <DataTable
          title="Threat table"
          rows={rows}
          getTag={(r) => r.tag}
          onOpen={noop}
          columns={[
            { key: 'title', header: 'Threat', phone: 'title' },
            { key: 'issuer', header: 'Issued by', phone: 'meta' },
            { key: 'severity', header: 'Severity', phone: 'status' },
          ]}
        />
        <CompareBlock
          title="Compare"
          onRemove={noop}
          fields={[
            { key: 'pk', label: 'Public key', numeric: true },
            { key: 'note', label: 'Note' },
          ]}
          columns={[
            { id: 'a', title: 'ML-KEM-768', values: { pk: 1184, note: 'Lattice' } },
            { id: 'b', title: 'HQC-128', values: { pk: 'Research needed', note: 'Code' } },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'blocks-visual',
    covers: ['ChartPanel', 'CardGrid', 'AccordionGroup', 'TimelineLanes'],
    render: () => (
      <div className="flex flex-col gap-4">
        <ChartPanel
          title="By region"
          source="Source: the Hub's timeline data"
          table={{
            columns: ['Region', 'Events'],
            rows: [
              ['EU', 64],
              ['APAC', 40],
            ],
          }}
          layout="columns"
          selectedBar="EU"
          onSelectBar={noop}
          note="Columns on a desktop, horizontal bars on a phone."
          bars={[
            { label: 'EU', value: 64 },
            { label: 'APAC', value: 40 },
          ]}
        />
        <CardGrid
          title="Pick an area"
          cards={[
            {
              id: 'c1',
              title: 'Inventory',
              body: 'Find what you use.',
              action: { label: 'Open', onClick: noop },
            },
          ]}
        />
        <AccordionGroup
          title="FAQ"
          items={[
            { id: 'q1', title: 'What is HNDL?', content: <p>Harvest now, decrypt later.</p> },
            { id: 'q2', title: 'Why now?', content: <p>Because data lives long.</p> },
          ]}
        />
        <TimelineLanes
          title="Deadlines"
          onOpen={noop}
          lanes={[
            {
              id: 'passed',
              label: 'Dates already passed',
              items: [{ id: 'i1', label: 'CNSA 2.0 start', date: '2025', tag: 'TL:1' }],
            },
            {
              id: 'ahead',
              label: 'Ahead',
              items: [{ id: 'i2', label: 'Ongoing guidance', date: null }],
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'numbered-prose',
    covers: ['NumberedProse', 'NumberedSection'],
    render: () => (
      <InRouter>
        <NumberedProse title="Policy" oldAnchorPrefix="policy-">
          <NumberedSection number={1} slug="scope" title="Scope">
            <p>What the policy covers.</p>
          </NumberedSection>
          <NumberedSection number={2} slug="use" title="Acceptable use">
            <p>How the Hub may be used.</p>
          </NumberedSection>
        </NumberedProse>
      </InRouter>
    ),
  },
  {
    id: 'blocks-flow',
    covers: [
      'WizardStep',
      'WizardOptions',
      'Workbench',
      'ProseBlock',
      'ContentsNav',
      'StepStrip',
      'ProgressLine',
    ],
    render: () => (
      <div className="flex flex-col gap-4">
        <WizardStep
          title="Assessment"
          step={2}
          total={5}
          question="Which data lives longest?"
          value="a"
          onChange={noop}
          onContinue={noop}
          onBack={noop}
          options={[
            { value: 'a', label: 'Records', description: 'Kept for years.' },
            { value: 'b', label: 'Logs' },
          ]}
          columns={2}
        />
        <Workbench
          title="Sign a message"
          controls={<p>Pick an algorithm</p>}
          run={<RoleButton emphasis="primary">Sign</RoleButton>}
          instrument={<p>Output</p>}
        />
        <ProseBlock
          title="Terms"
          sections={[
            { id: 'scope', heading: 'Scope', body: <p>What the Hub covers.</p> },
            { id: 'use', heading: 'Use', body: <p>How to use it.</p> },
          ]}
        />
        <ContentsNav
          label="Sections"
          items={[
            { id: 'scope', heading: 'Scope' },
            { id: 'use', heading: 'Use' },
          ]}
          active="scope"
        />
        <StepStrip
          label="Plan"
          arrows
          steps={[
            { id: 's1', label: 'Inventory', count: 4 },
            { id: 's2', label: 'Plan', countLabel: '0/2' },
          ]}
          currentId="s2"
          doneIds={['s1']}
          onSelect={noop}
        />
        <ProgressLine label="Progress" value={1} max={2} caption="1 of 2 done" />
      </div>
    ),
  },
  {
    id: 'tool-fields',
    covers: ['PairedSlider', 'PickerField', 'SwitchField', 'SegmentedControl'],
    render: () => <FieldsStory />,
  },
  {
    id: 'tool-brief-and-next-cards',
    covers: ['ToolBriefCard', 'NextCards', 'ForYouLine'],
    render: () => (
      <div className="flex flex-col gap-4">
        <ToolBriefCard
          whatYouWillDo="Generate random bytes from several sources and run the same statistical tests on each."
          more={<p>Insecure sources are included for educational comparison only.</p>}
          forYou={
            <ForYouLine
              roleName="Security Architect"
              content={
                <p className="type-small">
                  Check the entropy evidence behind a key-generation design.
                </p>
              }
            />
          }
          workedExample={`Generate ${formatBytes(128)} from the timestamp source and predict its next output.`}
          runtimeAndPrivacy="Runs in this browser; nothing is sent."
          practises={{ to: '/learn/entropy-randomness', title: 'Entropy & Randomness' }}
          runsLine={<span>Runs: In-browser</span>}
        />
        <NextCards
          cards={[
            {
              id: 'a',
              eyebrow: 'Practise in Learn',
              title: 'Entropy & Randomness',
              to: '/learn/entropy-randomness',
            },
            {
              id: 'b',
              eyebrow: 'Next in Entropy & Random',
              title: 'QRNG Demo',
              to: '/playground/qrng-demo',
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'tool-frame',
    covers: [
      'ToolFrame',
      'EngineBar',
      'Pkcs11Panel',
      'WizardFooter',
      'RecordExportBar',
      'SeededFromLine',
    ],
    render: () => (
      <ToolFrame
        archetype="cryptoLab"
        slots={{
          T1: <h1 className="type-section-title">SLH-DSA</h1>,
          T2: <p className="type-body">Sign and verify with a hash-based signature.</p>,
          T3: (
            <EngineBar
              status="Browser engine, session ready"
              usingBrowserHsm={false}
              onUseBrowserHsm={noop}
            />
          ),
          T5: (
            <SeededFromLine
              sources={['your assessment']}
              onStartBlank={noop}
              onLoadSample={noop}
              onSeedFromAssessment={noop}
            />
          ),
          T6: (
            <WizardFooter
              step={2}
              total={3}
              onBack={noop}
              onSkip={noop}
              onRunStep={noop}
              onNext={noop}
            />
          ),
          T9: (
            <Pkcs11Panel
              tab="calls"
              onTabChange={noop}
              origin="all"
              onOriginChange={noop}
              calls={[
                {
                  fn: 'C_Sign',
                  returned: 'CKR_OK',
                  count: 2,
                  cryptographic: true,
                  details: [
                    {
                      id: 'sign-1',
                      returned: 'CKR_OK',
                      time: '10:00:01',
                      ms: 12,
                      params: [{ section: 'Mechanism', name: 'Mechanism', value: 'CKM_ML_DSA' }],
                    },
                  ],
                },
              ]}
              keys={[{ handle: '17', label: 'demo', role: 'private', size: '64 B' }]}
            />
          ),
          T12: (
            <RecordExportBar
              onSave={noop}
              onCopySummary={noop}
              downloads={[{ id: 'j', label: 'Run record (JSON)', onSelect: noop }]}
              saved={{ store: 'My evidence', at: new Date(2026, 10, 26, 13, 24), onOpen: noop }}
            />
          ),
        }}
      />
    ),
  },
  {
    id: 'tool-setup-phone',
    covers: ['SetupSheet', 'PinSaveOnPhoneContext', 'FormulaLine'],
    render: () => (
      <PinSaveOnPhoneContext.Provider value>
        <div className="flex flex-col gap-3">
          <SetupSheet count={2} current="Average org">
            <PickerField
              id="story-setup-size"
              label="Organisation size"
              options={[
                { value: 'smb', label: 'SMB' },
                { value: 'avg', label: 'Average org' },
              ]}
              value="avg"
              onChange={noop}
            />
          </SetupSheet>
          <SeededFromLine
            sources={[]}
            onLoadSample={noop}
            onSeedFromAssessment={noop}
            assessmentReady={false}
          />
          <FormulaLine>6 systems × $75,000 = $450,000</FormulaLine>
          <RecordExportBar onSave={noop} />
        </div>
      </PinSaveOnPhoneContext.Provider>
    ),
  },
  {
    id: 'tool-output',
    covers: [
      'Verdict',
      'KnownAnswerTable',
      'TamperTest',
      'ValueCard',
      'OperationLog',
      'CheckYourself',
    ],
    render: () => (
      <div className="flex flex-col gap-3">
        <Verdict word="Mismatch" detail="Digest differs" />
        <KnownAnswerTable
          rows={[
            {
              id: 'k1',
              status: 'Pass',
              check: 'KAT 1',
              algorithm: 'ML-KEM-768',
              source: 'FIPS 203',
            },
            {
              id: 'k2',
              status: 'Fail',
              check: 'KAT 2',
              algorithm: 'ML-DSA-65',
              source: 'FIPS 204',
              detail: 'Digest differs',
            },
          ]}
        />
        <TamperTest
          changed="byte 12 of the signature"
          result={{ before: true, tampered: false, restored: true }}
        />
        <ValueCard
          label="Public key"
          value={Array.from({ length: 64 }, (_, i) => i)}
          note="The key others use to verify."
          onCopy={noop}
        />
        <OperationLog
          entries={[
            { id: 'o1', status: 'ok', label: 'C_GenerateKeyPair', durationMs: 48 },
            { id: 'o2', status: 'fail', label: 'C_Verify', durationMs: 0.4 },
          ]}
          onCopy={noop}
        />
        <CheckYourself
          questions={[
            {
              id: 'q1',
              prompt: 'Which is quantum-safe?',
              options: [
                { id: 'a', label: 'ML-KEM' },
                { id: 'b', label: 'RSA' },
              ],
              correctId: 'a',
              explanation: 'ML-KEM is a lattice scheme.',
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'tool-output-order',
    covers: ['ToolOutput', 'DeltaTable', 'OperationBar', 'SetupSheet'],
    render: () => (
      <div className="flex flex-col gap-4">
        <SetupSheet count={2} current="SHA2-128s">
          <p>Parameter set</p>
        </SetupSheet>
        <OperationBar
          ordered
          operations={[
            { id: 'keygen', label: 'Generate key pair', onRun: noop, done: true },
            { id: 'sign', label: 'Sign', onRun: noop },
            { id: 'verify', label: 'Verify', onRun: noop, disabled: true },
          ]}
          onStartOver={noop}
        />
        <ToolOutput state="ready" label="Signature output" firstVerb="Generate key pair" />
        <ToolOutput
          state="error"
          label="Key output"
          error="The HSM session is not ready."
          onRetry={noop}
        />
        <ToolOutput
          state="done"
          label="Verify output"
          operations={[{ id: 'o1', status: 'ok', label: 'C_Sign', durationMs: 48 }]}
          values={[
            { id: 'sig', label: 'Signature', value: [1, 2, 3, 4], note: 'What is verified.' },
          ]}
          verdicts={[{ id: 'v1', label: 'Signature', word: 'Valid' }]}
          tables={
            <DeltaTable
              caption="Sizes"
              rowHeader="Set"
              columns={['Signature']}
              rows={[
                { id: 'a', label: 'ML-DSA-65', cells: ['3,309 B'] },
                { id: 'b', label: 'SLH-DSA-128s', cells: ['7,856 B'], delta: '×2.4' },
              ]}
            />
          }
        />
      </div>
    ),
  },
  {
    id: 'guided-flow-step-parts',
    covers: ['FieldTable', 'CodeSection'],
    render: () => (
      <div className="flex flex-col gap-3">
        <FieldTable
          rows={[
            { field: 'ct', value: 'a1b2 c3d4', meaning: 'The KEM ciphertext.', type: 'octets' },
            { field: 'ss', value: 'e5f6 0718', meaning: 'The shared secret.', type: 'octets' },
          ]}
        />
        <CodeSection
          code={'// C_EncapsulateKey\nconst ct = encapsulate(pk)'}
          language="javascript"
        />
      </div>
    ),
  },
  {
    id: 'evolution-parts',
    covers: ['LearningFrame', 'NextAction', 'CompletionLine'],
    render: () => (
      <InRouter>
        <div className="flex flex-col gap-4">
          <PageHeader
            title="ML-KEM key exchange"
            decision="Your decision: whether ML-KEM-768 sizes fit your protocol messages."
            takeaway="ML-KEM-768 adds a 1,184-byte public key and a 1,088-byte ciphertext to each key exchange."
          />
          <NoticeLine compact text="Educational sample: test keys in your browser." />
          <LearningFrame
            shows="Both sides derive the same 32-byte shared secret using test keys in your browser."
            limits="Does not establish side-channel resistance or FIPS 140-3 validation of your module."
            withYourTools="Check ML-KEM-768 support in your TLS library or HSM release notes."
          />
          <LearningFrame
            variant="light"
            establishes="Which standards exist, who published them, and their status."
            doesNot="That a standard applies to your organisation or that a product complies."
            defaultOpen
          />
          <NextAction
            hubStep={{ label: 'Open the lesson: Key encapsulation', href: '/learn/hybrid-crypto' }}
            ownToolsStep="Check your TLS library release notes for X25519MLKEM768."
          />
          <CompletionLine text="Step done: key exchange run" progress="3 of 5 in this path" />
          <ShapeSections
            sections={[
              { id: 'rel', level: 'related', title: 'Related tools', content: <p>Hybrid TLS</p> },
              { id: 'ev', level: 'evidence', title: 'Operation log', content: <p>3 steps</p> },
              { id: 'lim', level: 'limits', title: 'Sources', content: <p>FIPS 203</p> },
            ]}
          />
        </div>
      </InRouter>
    ),
  },
  {
    id: 'inline-code-text',
    covers: ['InlineCodeText'],
    render: () => (
      <p className="type-body">
        <InlineCodeText text="Verify `ML-DSA-65` and `CKM_ML_KEM` support before migration." />
      </p>
    ),
  },
  {
    id: 'workshop-schematic-view',
    covers: ['WorkshopSchematicView'],
    render: () => (
      <WorkshopSchematicView
        defaultMode="schematic"
        steps={[
          {
            id: 'keygen',
            label: 'Generate keypair',
            standard: 'FIPS 203',
            state: 'done',
            detail: '1,184 B public key',
          },
          {
            id: 'encaps',
            label: 'Encapsulate secret',
            standard: 'FIPS 203',
            state: 'current',
            detail: '1,088 B ciphertext',
          },
        ]}
        terms={[
          {
            plain: 'Sealed envelope',
            engineering: 'ML-KEM ciphertext',
            note: 'Carries encapsulated secret',
          },
        ]}
      />
    ),
  },
  {
    id: 'learn-infographics',
    covers: [
      'ProtocolSequenceDiagram',
      'TrustBoundaryMap',
      'ProportionalByteBar',
      'ScopedSwimlaneTimeline',
      'DecisionGateTree',
      'ClaimScopeLadder',
    ],
    render: () => (
      <div className="flex flex-col gap-6">
        <ProtocolSequenceDiagram
          title="Sample handshake sequence"
          actors={[
            { id: 'c', label: 'Client', tone: 'info' },
            { id: 's', label: 'Server', tone: 'neutral' },
          ]}
          messages={[
            { id: 'm1', from: 'c', to: 's', label: 'ClientHello', bytes: '1,216 B' },
            { id: 'm2', from: 's', to: 'c', label: 'Finished', encrypted: true },
          ]}
        />
        <TrustBoundaryMap
          title="Sample boundary map"
          zones={[
            {
              id: 'u',
              label: 'Host',
              kind: 'untrusted',
              nodes: [{ id: 'n1', label: 'API Client', detail: 'Calls HSM over PKCS#11.' }],
            },
            {
              id: 'p',
              label: 'HSM',
              kind: 'protected',
              nodes: [{ id: 'n2', label: 'Signing Key', tone: 'ok' }],
            },
          ]}
        />
        <ProportionalByteBar
          title="Sample byte comparison"
          rows={[
            {
              id: 'r1',
              label: 'ML-DSA-44',
              segments: [
                { id: 'pk', label: 'Public key', bytes: 1312, tone: 'info' },
                { id: 'sig', label: 'Signature', bytes: 2420, tone: 'high' },
              ],
            },
          ]}
        />
        <ScopedSwimlaneTimeline
          title="Sample mandate clocks"
          yearFrom={2026}
          yearTo={2035}
          todayYear={2026.9}
          lanes={[
            {
              id: 'l1',
              label: 'CNSA 2.0',
              scopeBadge: 'US NSS only',
              scopeTone: 'critical',
              milestones: [{ id: 'ms1', year: 2027, label: 'New acquisitions' }],
            },
          ]}
        />
        <DecisionGateTree
          title="Sample legal-force test"
          gates={[{ id: 'g1', number: 1, question: 'Binding instrument?' }]}
          scenarios={[
            {
              id: 'sc1',
              label: 'Guideline',
              answers: [{ gateId: 'g1', answer: 'Recommendation', tone: 'info' }],
              verdict: 'Voluntary',
              verdictTone: 'info',
              explanation: 'No statute or contract incorporates it.',
            },
          ]}
        />
        <ClaimScopeLadder
          title="Sample claim ladder"
          rungs={[
            {
              id: 'cavp',
              rungNumber: 1,
              label: 'CAVP Algorithm Tested',
              tone: 'warn',
              proves: 'Algorithm passed vectors.',
              doesNotProve: 'Module boundary not validated.',
            },
          ]}
        />
      </div>
    ),
  },
]
