// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The UX grammar's shared components (handoff v2.1). One copy of each piece; pages only compose.
 * See README.md for what each one is, its props and the handoff section it implements.
 */

// Element rules
export { Chip, ChipRow, ToneDot, chipLabel, type ChipProps } from './Chip'
export {
  GRAPH_SERIES_TOKENS,
  buildMermaidClassDef,
  chartCssColor,
  formatHslCss,
  readCssHslChannels,
  resolveChartColor,
  type ChartBorderStyle,
  type ChartTokenSpec,
  type HslTriple,
} from './chartTokens'
export {
  CHIP_FAMILIES,
  CHIP_FAMILY_NUMBER,
  EXCLUSIVE_FAMILIES,
  chipRowViolation,
  chipWordSpec,
  type ChipBorder,
  type ChipFamily,
  type ChipSpec,
  type ChipTone,
  type ChipWord,
  type ChipWordSpec,
} from './chipRegistry'
export {
  RoleButton,
  ROLE_VARIANT,
  roleButtonClass,
  type ButtonRole,
  type RoleButtonProps,
} from './RoleButton'
export { FacetPill, type FacetPillProps } from './FacetPill'
// The sort pill beside a list heading (first built for the Library; any list can pass its own options).
export { SortControl, type SortControlProps } from './SortControl'
export {
  VIEW_TOOL_CLASS,
  ViewSwitch,
  ViewToggle,
  type ViewSwitchProps,
  type ViewToggleProps,
} from './ViewTools'
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedOption,
} from './SegmentedControl'
export {
  WorkshopSchematicView,
  type WorkshopSchematicViewProps,
  type WorkshopViewMode,
  type SchematicOperationStep,
  type SchematicTermRow,
} from './WorkshopSchematicView'
export {
  ContentsRail,
  type ContentsItem as ContentsRailItem,
  type ContentsRailProps,
} from './ContentsRail'
export { SectionStepBar, type SectionStepBarProps } from './SectionStepBar'
export { ChoiceChips, type ChoiceChipOption, type ChoiceChipsProps } from './ChoiceChips'
export {
  ChoiceRows,
  FramePanel,
  FramePanels,
  MonoBox,
  OutputPane,
  type ChoiceRowOption,
  type ChoiceRowsProps,
  type FramePanelProps,
  type FramePanelsProps,
  type MonoBoxProps,
  type OutputPaneProps,
} from './panels'
export { VERBS, VERB_ICONS, verbIcon, verbLabel, type VerbKey, type VerbIconName } from './verbs'
export {
  DataSourceLine,
  EmptyState,
  Expander,
  NoticeLine,
  ProvenanceLine,
  provenanceText,
  type DataSourceLineProps,
  type EmptyReason,
  type EmptyStateProps,
  type ExpanderProps,
  type ExpanderPanelProps,
  type NoticeLineProps,
  type ProvenanceLineProps,
} from './FixedLines'

// Page parts A to I
export {
  FilterRow,
  LENS_DIMENSIONS,
  LensBar,
  ListFooter,
  ForYouLine,
  PageHeader,
  PageTabBar,
  RecordRow,
  TagChip,
  metaDate,
  type Crumb,
  type FacetOption,
  type FilterRowProps,
  type ForYouLineProps,
  type LensBarProps,
  type LensDimension,
  type LensDimensionState,
  type ListFooterProps,
  type PageHeaderProps,
  type PageTab,
  type PageTabBarProps,
  type RecordRowProps,
  CANVAS_PAGE_COLUMN,
  CANVAS_STAGE,
} from './parts'
export {
  RecordViewer,
  firstSentence,
  type RecordViewerProps,
  type ViewerFact,
  type ViewerRecord,
} from './RecordViewer'
export {
  relationApproved,
  relationSentence,
  type RelationTable,
  type RelationWording,
} from './relationPhrase'
export {
  DEFAULT_BLOCK_LEVEL,
  Heading,
  HeadingLevelBelow,
  HeadingLevelProvider,
  PageSection,
  nextHeadingLevel,
  useHeadingLevel,
  type HeadingLevel,
  type HeadingProps,
  type PageSectionProps,
} from './headingLevel'
export {
  relatedFromLinks,
  relationTableOf,
  useRelatedRecords,
  type RelatedRecords,
} from './relatedAdapter'
export {
  assistantShowing,
  useRecordReturnStore,
  useViewerReplaced,
  type RecordReturnTarget,
} from './recordReturn'
export { RecordReturnBar } from './RecordReturnBar'
export {
  KnowledgeRecordViewer,
  relatedOf,
  toViewerRecord,
  type KnowledgeRecordViewerProps,
  type ViewerExtra,
} from './KnowledgeRecordViewer'
export {
  RelatedPanel,
  groupRelated,
  type RelatedItem,
  type RelatedPanelProps,
} from './RelatedPanel'

export { FacetStrip, type FacetStripItem, type FacetStripProps } from './FacetStrip'
export { FeaturedRow, type FeaturedCard, type FeaturedRowProps } from './FeaturedRow'
export { RecordStrip, type RecordStripProps, type StripRecord } from './RecordStrip'
export {
  FacetColumn,
  type FacetColumnGroup,
  type FacetColumnItem,
  type FacetColumnProps,
} from './FacetColumn'

// Section blocks 1 to 12, and their four states
export {
  BlockFrame,
  BlockSkeleton,
  type BlockFrameProps,
  type BlockStateProps,
  type BlockStatus,
} from './BlockFrame'
export {
  AccordionGroup,
  CardGrid,
  ChartPanel,
  CompareBlock,
  ContentsNav,
  DataTable,
  ProgressLine,
  ProseBlock,
  RecordList,
  StatTiles,
  StepStrip,
  TimelineLanes,
  WizardOptions,
  WizardStep,
  Workbench,
  useActiveSection,
  useRouterHash,
  type AccordionGroupProps,
  type AccordionItem,
  type CardGridProps,
  type ChartPanelProps,
  type CompareBlockProps,
  type CompareColumn,
  type ContentsItem,
  type DataColumn,
  type DataTableProps,
  type DataSelect,
  type GridCard,
  type LaneItem,
  type ProgressLineProps,
  type ProseBlockProps,
  type ProseSection,
  type RecordListProps,
  type StatTile,
  type StatTilesProps,
  type StepStripProps,
  type StripStep,
  type TimelineLane,
  type TimelineLanesProps,
  type WizardOption,
  type WizardStepProps,
  type WorkbenchProps,
} from './blocks'

export {
  LanesChart,
  type LaneBar,
  type LaneMark,
  type LaneRow,
  type LanesChartProps,
} from './LanesChart'

export {
  CODE_SECTION_TITLE,
  CodeSection,
  FIELD_TABLE_HEADERS,
  FieldTable,
  type FieldRow,
  type FieldTableProps,
} from './FieldTable'
export { InlineCodeText, renderInlineCode } from './InlineCodeText'

export {
  NumberedProse,
  NumberedSection,
  numberedSectionId,
  type NumberedProseProps,
  type NumberedSectionProps,
} from './NumberedProse'

// URL contract
export {
  FACET_KEY_BY_PAGE,
  GRAMMAR_PARAMS,
  RECORD_KEY_ALIASES,
  TAB_KEY_ALIASES,
  applyGrammarChange,
  goPath,
  parseGrammarSearch,
  rewriteRecordAliases,
  slugify,
  type GrammarChange,
  type GrammarState,
  type GrammarUpdate,
  type HistoryMode,
  type RecordKeyAlias,
} from './url/recordUrl'
export { useGrammarUrl, useRecordParam, type GrammarUrl } from './url/useGrammarUrl'
export {
  TOOL_URL_KEYS,
  useToolStepParam,
  useToolUrlParam,
  useToolUrlParamOrLocal,
  withToolParam,
  type ToolUrlKey,
} from './url/useToolUrl'

// Tool frame (T1 to T12) and the shared tool components
export {
  ARCHETYPE_SLOTS,
  TOOL_SLOTS,
  ToolFrame,
  checkSlots,
  type BusinessArchetype,
  type PlaygroundArchetype,
  type ToolArchetype,
  type ToolFrameProps,
  type ToolFrameSlots,
  type ToolSlot,
} from './tool/ToolFrame'
export {
  BLANK_DOWNLOADS,
  CheckYourself,
  DOWNLOAD_FORMAT_LABELS,
  EngineBar,
  EvidenceChip,
  FormulaLine,
  HowItRunsChip,
  KnownAnswerTable,
  NextCards,
  OperationLog,
  OriginChip,
  OutputKindChip,
  PKCS11_ORIGIN_FILTERS,
  Pkcs11Panel,
  RecordExportBar,
  SeededFromLine,
  TamperTest,
  ToolBriefCard,
  ValueCard,
  Verdict,
  PINNED_NEXT_ON_PHONE,
  WizardFooter,
  type CheckQuestion,
  type CheckYourselfController,
  type DownloadFormat,
  type EngineBarProps,
  type KnownAnswerRow,
  type NextCard,
  type OperationEntry,
  type Pkcs11Call,
  type Pkcs11CallDetail,
  type Pkcs11Key,
  type Pkcs11Origin,
  type Pkcs11OriginFilter,
  type Pkcs11PanelProps,
  type Pkcs11Param,
  type RecordExportBarProps,
  type TamperTestProps,
  type ToolBriefCardProps,
  type ValueCardProps,
  type VerdictWord,
  type WizardFooterProps,
} from './tool/components'

// Setup fields of the tool frame (T5): the paired slider, the picker rule and the switch
export {
  NO_CHOICE_LABEL,
  PairedSlider,
  PickerField,
  SEGMENTED_MAX,
  SwitchField,
  pickerKind,
  type PairedSliderProps,
  type PickerKind,
  type PickerFieldProps,
  type PickerOption,
  type SwitchFieldProps,
} from './tool/fields'

// Tool output (T7), operation bar (T6) and the phone setup sheet (T5)
export {
  DeltaTable,
  OperationBar,
  SetupSheet,
  ToolOutput,
  nextOperation,
  type DeltaRow,
  type OperationBarProps,
  type SetupSheetProps,
  type ToolOperationSpec,
  type ToolOutputProps,
  type ToolOutputState,
  type VerdictRowData,
} from './tool/outputs'
// The pinned Save of the record bar (T12)
export { PinSaveOnPhoneContext } from './tool/components'

// Closed sections (decision 115) and the four page shapes (decisions 113 to 116)
export { ImageLightbox, type ImageLightboxProps } from './ImageLightbox'
export {
  ClosedSection,
  LADDER_LABELS,
  LADDER_ORDER,
  type ClosedSectionProps,
  type LadderLevel,
} from './ClosedSection'
export {
  CompletionLine,
  LearningFrame,
  NextAction,
  type CompletionLineProps,
  type FullLearningFrameProps,
  type LearningFrameProps,
  type LightLearningFrameProps,
  type NextActionProps,
  type NextActionStep,
} from './LearningFrame'
export {
  ActiveFilters,
  FIRST_SCREEN_SLOTS,
  ListPage,
  ReadingPage,
  SLOT_PARTS,
  ShapeSections,
  StepPage,
  ToolPage,
  checkFirstScreen,
  type ActiveFilter,
  type ActiveFiltersProps,
  type ListPageProps,
  type PageShape,
  type ReadingPageProps,
  type ShapeSection,
  type StepPageProps,
  type ToolPageProps,
} from './shapes'
export { withRoleNarrowing, type RoleNarrowing } from './roleNarrowing'

// Shared code-based infographic primitives for Learn sections and Visual tabs
export {
  ClaimScopeLadder,
  DecisionGateTree,
  ProportionalByteBar,
  ProtocolSequenceDiagram,
  ScopedSwimlaneTimeline,
  TrustBoundaryMap,
  type ByteBarRow,
  type ByteBarSegment,
  type ClaimLadderRung,
  type ClaimScopeLadderProps,
  type DecisionGate,
  type DecisionGateAnswer,
  type DecisionGateTreeProps,
  type DecisionScenario,
  type MoscaOverlaySpec,
  type ProportionalByteBarProps,
  type ProtocolSequenceActor,
  type ProtocolSequenceDiagramProps,
  type ProtocolSequenceMessage,
  type ProtocolSequenceVariant,
  type ScopedSwimlaneTimelineProps,
  type ScopedTimelineLane,
  type ScopedTimelineMilestone,
  type TrustBoundaryCrossing,
  type TrustBoundaryFlow,
  type TrustBoundaryMapProps,
  type TrustBoundaryNode,
  type TrustBoundaryVariant,
  type TrustBoundaryZone,
  type TrustZoneKind,
} from './infographics'
