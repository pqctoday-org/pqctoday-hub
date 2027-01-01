// SPDX-License-Identifier: AGPL-3.0-only
import { ImplementationAvailabilityEvidence } from '@/components/common/ImplementationAvailabilityEvidence'
import { useMemo } from 'react'
import { Link } from 'react-router'
import {
  ExternalLink,
  FileText,
  FlaskConical,
  GitBranch,
  Rocket,
  AlertTriangle,
  Globe2,
  Star,
  BookOpen,
} from 'lucide-react'
import {
  PROTOCOL_MATRIX,
  DRAFT_STAGE_LEVEL,
  type DeploymentPosture,
  type DimensionRef,
  type DimensionStatus,
  type DimensionStatusValue,
  type LiveDeployment,
  type OssLibrary,
  type PlaygroundTool,
  type ProtocolDoc,
  type ProtocolMatrixRow,
  type RowSource,
  type TestabilityValue,
} from '../../data/pqcProtocolMatrix'
import { KnowledgeRecordViewer, RoleButton, type ViewerExtra } from '@/components/grammar'
import { SpecLink } from './SpecLink'
import {
  protocolReviewNote,
  specOwner,
  stageFacts,
  stageLabel,
  type SpecOwner,
} from './protocolStageWords'
import { resolveToolLink, toolLinkLabel, toolLinkTitle } from './matrixToolLink'
import { SuccessorButton } from './SuccessorButton'
import { replacedRows, successorOf } from './protocolMatrixState'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { hasWorldProtocol } from '@/components/World/worldCoverage'
import { worldProtocolHref } from '@/components/World/worldHref'

interface ProtocolDetailProps {
  protocol: ProtocolMatrixRow
  /** Opens another protocol in the same viewer (the successor of a deprecated row, or a
   *  row it replaces). Omit to leave those names as plain text. */
  onSelectProtocol?: (row: ProtocolMatrixRow) => void
}

function dimensionTone(value: DimensionStatusValue): string {
  switch (value) {
    case 'rfc':
      return 'bg-status-success/15 text-status-success border-status-success/30'
    case 'draft':
      return 'bg-primary/15 text-primary border-primary/30'
    case 'experimental':
      return 'bg-status-warning/15 text-status-warning border-status-warning/30'
    case 'none':
      return 'bg-status-error/10 text-status-error border-status-error/30'
    case 'na':
      return 'bg-muted text-muted-foreground border-border'
  }
}

function dimensionStageTone(status: DimensionStatus): string {
  if (!status.stage) return dimensionTone(status.value)
  const level = DRAFT_STAGE_LEVEL[status.stage]
  switch (level) {
    case 0:
      return 'bg-muted text-muted-foreground border-border'
    case 1:
      return 'bg-status-error/15 text-status-error border-status-error/30'
    case 2:
      return 'bg-status-warning/10 text-status-warning border-status-warning/30'
    case 3:
      return 'bg-status-warning/20 text-status-warning border-status-warning/40'
    case 4:
      return 'bg-primary/10 text-primary border-primary/30'
    case 5:
      return 'bg-primary/20 text-primary border-primary/40'
    case 6:
      return 'bg-status-success/15 text-status-success border-status-success/30'
    case 7:
      return 'bg-status-success/30 text-status-success border-status-success/50'
    default:
      return dimensionTone(status.value)
  }
}

function deploymentPostureClass(posture: DeploymentPosture): string {
  switch (posture) {
    case 'production':
      return 'bg-status-success/20 text-status-success border-status-success/40'
    case 'pilot':
      return 'bg-status-warning/20 text-status-warning border-status-warning/40'
    case 'experimental':
      return 'bg-muted text-muted-foreground border-border'
  }
}

function testabilityLabel(value: TestabilityValue): string {
  switch (value) {
    case 'full':
      return 'Full'
    case 'partial':
      return 'Partial'
    case 'none':
      return 'No'
    case 'na':
      return 'N/A'
  }
}

function testabilityTone(value: TestabilityValue): string {
  switch (value) {
    case 'full':
      return 'text-status-success'
    case 'partial':
      return 'text-status-warning'
    case 'none':
      return 'text-status-error'
    case 'na':
      return 'text-muted-foreground'
  }
}

interface DimensionPanelProps {
  label: string
  owner: SpecOwner
  status: DimensionStatus
}

function DimensionRefRow({ cellRef }: { cellRef: DimensionRef }) {
  const tone =
    cellRef.kind === 'rfc'
      ? 'border-status-success/30 hover:bg-status-success/10'
      : cellRef.kind === 'spec'
        ? 'border-accent/30 hover:bg-accent/10'
        : 'border-primary/30 hover:bg-primary/10'
  const body = (
    <>
      <FileText size={12} className="mt-0.5 shrink-0 text-primary" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 text-xs font-medium text-foreground">
          <span className="truncate">{cellRef.id}</span>
        </div>
        {cellRef.title && (
          <div className="type-small leading-tight text-muted-foreground line-clamp-2">
            {cellRef.title}
          </div>
        )}
        {cellRef.publishedOn && (
          <div className="type-small leading-tight text-muted-foreground mt-0.5">
            {cellRef.publishedOn}
          </div>
        )}
      </div>
    </>
  )
  // The Library entry in the app when there is one; the cited page otherwise.
  return (
    <SpecLink
      docId={cellRef.id}
      url={cellRef.url}
      className={`group flex items-start gap-2 rounded-md border bg-card/50 p-2 transition-colors ${tone}`}
    >
      {body}
    </SpecLink>
  )
}

function DimensionPanel({ label, status, owner }: DimensionPanelProps) {
  const useStage = Boolean(status.stage)
  const toneClass = useStage ? dimensionStageTone(status) : dimensionTone(status.value)
  const stage = stageLabel(status, owner)
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="type-eyebrow font-extrabold text-heading">{label}</span>
        <span
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${toneClass}`}
        >
          {stage.level !== null && (
            <>
              <span className="font-semibold tabular-nums">{stage.level}</span>
              <span>·</span>
            </>
          )}
          {stage.mark && <span aria-hidden="true">{stage.mark}</span>}
          <span>{stage.word}</span>
        </span>
      </div>
      {status.stageNote && useStage && (
        <p className="mb-2 type-small leading-relaxed text-muted-foreground italic">
          {status.stageNote}
        </p>
      )}
      {status.note && (
        <p className="text-xs text-muted-foreground leading-relaxed">{status.note}</p>
      )}
      {status.lastReviewed && (
        <p className="mt-1.5 type-small text-muted-foreground">
          Last reviewed: <span className="tabular-nums">{status.lastReviewed}</span>
        </p>
      )}
      {status.refs && status.refs.length > 0 && (
        <div className="mt-2 flex flex-col gap-1.5">
          {status.refs.map((r) => (
            <DimensionRefRow key={r.id} cellRef={r} />
          ))}
        </div>
      )}
      {status.deploymentPosture && (
        <div className="mt-2 flex items-start gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0 type-small font-medium ${deploymentPostureClass(
              status.deploymentPosture
            )}`}
          >
            <Rocket size={9} />
            {status.deploymentPosture === 'production'
              ? 'Production'
              : status.deploymentPosture === 'pilot'
                ? 'Pilot'
                : 'Experimental'}
          </span>
          {status.deploymentNote && (
            <span className="type-small leading-tight text-muted-foreground">
              {status.deploymentNote}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function DocCard({ doc, label }: { doc: ProtocolDoc; label: string }) {
  return (
    <a
      href={doc.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-2 rounded-md border border-border bg-card/50 p-2.5 transition-colors hover:border-primary/30 hover:bg-primary/5"
      title={`${label}: ${doc.title}`}
    >
      <FileText size={14} className="mt-0.5 shrink-0 text-primary" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 text-xs font-medium text-foreground group-hover:text-primary">
          <span className="truncate">{doc.id}</span>
          <ExternalLink size={10} className="shrink-0 opacity-60" />
        </div>
        <div className="type-small leading-tight text-muted-foreground line-clamp-2">
          {doc.title}
        </div>
        <div className="type-small leading-tight text-muted-foreground mt-0.5">{doc.date}</div>
      </div>
    </a>
  )
}

function LibraryRow({ lib, tone }: { lib: OssLibrary; tone: 'oss' | 'commercial' }) {
  const toneClass =
    tone === 'oss'
      ? 'border-primary/20 hover:border-primary/40 bg-primary/5 hover:bg-primary/10'
      : 'border-accent/20 hover:border-accent/40 bg-accent/5 hover:bg-accent/10'
  return (
    <Link
      to={`/migrate?product=${encodeURIComponent(lib.productId)}`}
      className={`group flex items-center justify-between gap-2 rounded-md border px-3 py-2 transition-colors ${toneClass}`}
    >
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium text-foreground truncate">{lib.name}</span>
        {lib.versionNote && (
          <span className="type-small leading-tight text-muted-foreground truncate">
            {lib.versionNote}
          </span>
        )}
      </div>
      <ExternalLink size={11} className="shrink-0 opacity-40 group-hover:opacity-80" />
    </Link>
  )
}

function DeploymentRow({ deployment }: { deployment: LiveDeployment }) {
  return (
    <a
      href={deployment.referenceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start justify-between gap-2 rounded-md border border-status-success/20 bg-status-success/5 px-3 py-2 transition-colors hover:border-status-success/40 hover:bg-status-success/10"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <Globe2 size={12} className="shrink-0 text-status-success" />
          <span className="text-sm font-semibold text-foreground truncate">
            {deployment.provider}
          </span>
          {deployment.since && (
            <span className="type-small text-muted-foreground whitespace-nowrap">
              since {deployment.since}
            </span>
          )}
        </div>
        <p className="mt-0.5 type-small leading-snug text-muted-foreground line-clamp-3">
          {deployment.what}
        </p>
      </div>
      <ExternalLink
        size={11}
        className="mt-0.5 shrink-0 opacity-40 group-hover:opacity-80"
        aria-label="Open reference"
      />
    </a>
  )
}

function PlaygroundCard({ tool }: { tool: PlaygroundTool }) {
  // The same destination, label and title as the matrix's own chip for this tool.
  const href = resolveToolLink(tool)
  return (
    <Link
      to={href}
      title={toolLinkTitle(tool, href)}
      className="block rounded-md border border-primary/30 bg-primary/10 p-3 transition-colors hover:border-primary/50 hover:bg-primary/20"
    >
      <div className="mb-1.5 flex items-center gap-2">
        <FlaskConical size={14} className="text-primary" />
        <span className="text-sm font-semibold text-primary">{toolLinkLabel(tool, href)}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 type-small">
        <span className="text-muted-foreground">
          Pure KEM:{' '}
          <span className={testabilityTone(tool.testability.pureKem)}>
            {testabilityLabel(tool.testability.pureKem)}
          </span>
        </span>
        <span className="text-muted-foreground">
          Hybrid KEM:{' '}
          <span className={testabilityTone(tool.testability.hybridKem)}>
            {testabilityLabel(tool.testability.hybridKem)}
          </span>
        </span>
        <span className="text-muted-foreground">
          Pure signature:{' '}
          <span className={testabilityTone(tool.testability.pureSig)}>
            {testabilityLabel(tool.testability.pureSig)}
          </span>
        </span>
        <span className="text-muted-foreground">
          Hybrid signature:{' '}
          <span className={testabilityTone(tool.testability.hybridSig)}>
            {testabilityLabel(tool.testability.hybridSig)}
          </span>
        </span>
      </div>
    </Link>
  )
}

/** Normalize a URL for dedup comparison (trim, drop trailing slash, lowercase). */
function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase()
}

/** Every URL already surfaced elsewhere in the modal — per-cell refs, release /
 *  draft docs, and deployment references. Used to dedup the Sources section so
 *  it only shows citations that don't already have a home in the row. */
function collectShownUrls(protocol: ProtocolMatrixRow): Set<string> {
  const urls = new Set<string>()
  const add = (u?: string) => {
    if (u) urls.add(normalizeUrl(u))
  }
  protocol.latestRelease.forEach((d) => add(d.url))
  protocol.latestDraft.forEach((d) => add(d.url))
  Object.values(protocol.dimensions).forEach((dim) => dim.refs?.forEach((r) => add(r.url)))
  protocol.liveDeployments?.forEach((d) => add(d.referenceUrl))
  protocol.implementationAvailability?.forEach((d) => add(d.referenceUrl))
  return urls
}

function SourceRow({ source }: { source: RowSource }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-2 rounded-md border border-border bg-card/50 px-3 py-2 transition-colors hover:border-primary/30 hover:bg-primary/5"
    >
      <BookOpen size={12} className="mt-0.5 shrink-0 text-primary" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 text-xs font-medium text-foreground group-hover:text-primary">
          <span className="truncate">{source.label}</span>
          <ExternalLink size={10} className="shrink-0 opacity-60" />
        </div>
        {source.note && (
          <div className="type-small leading-tight text-muted-foreground">{source.note}</div>
        )}
      </div>
    </a>
  )
}

/** The protocol's own panels for the one record viewer (slot V6): lineage, the four standardization dimensions, documents, implementations, deployments, playgrounds and sources. */
export function ProtocolDetail({ protocol, onSelectProtocol }: ProtocolDetailProps) {
  const parent = useMemo(
    () =>
      protocol.inheritsFromProtocolId
        ? PROTOCOL_MATRIX.find((r) => r.id === protocol.inheritsFromProtocolId)
        : undefined,
    [protocol]
  )
  const owner = specOwner(protocol)
  const successor = successorOf(protocol)
  const replaces = useMemo(() => replacedRows(protocol), [protocol])

  // Row-level sources, deduped against every URL already shown — only citations that aren't
  // already linked per-cell are surfaced.
  const extraSources = useMemo(() => {
    if (!protocol.sources?.length) return []
    const shown = collectShownUrls(protocol)
    return protocol.sources.filter((s) => !shown.has(normalizeUrl(s.url)))
  }, [protocol])

  return (
    <div className="flex flex-col gap-6" data-testid="protocol-detail">
      {(parent ||
        (protocol.inheritedBy && protocol.inheritedBy.length > 0) ||
        successor ||
        replaces.length > 0 ||
        (protocol.recommended && protocol.recommendedReason)) && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {parent && (
              <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 type-small text-muted-foreground">
                <GitBranch size={11} />
                inherits from <span className="font-medium text-foreground">{parent.name}</span>
              </span>
            )}
            {protocol.inheritedBy && protocol.inheritedBy.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md border border-accent/30 bg-accent/10 px-2 py-0.5 type-small text-accent-legible">
                <GitBranch size={11} />
                inherited by: {protocol.inheritedBy.join(', ')}
              </span>
            )}
            {successor && onSelectProtocol && (
              <SuccessorButton from={protocol} successor={successor} onOpen={onSelectProtocol} />
            )}
            {successor && !onSelectProtocol && (
              <span className="type-small text-status-warning">no PQC path → {successor.name}</span>
            )}
            {replaces.length > 0 && (
              <span className="inline-flex flex-wrap items-center gap-1 type-small text-muted-foreground">
                replaces
                {replaces.map((r) =>
                  onSelectProtocol ? (
                    <RoleButton
                      key={r.id}
                      emphasis="quiet"
                      dense
                      onClick={() => onSelectProtocol(r)}
                    >
                      {r.name}
                    </RoleButton>
                  ) : (
                    <span key={r.id} className="font-medium text-foreground">
                      {r.name}
                    </span>
                  )
                )}
              </span>
            )}
          </div>
          {protocol.recommended && protocol.recommendedReason && (
            <div className="flex items-start gap-1.5 rounded-md border border-status-warning/30 bg-status-warning/8 px-2.5 py-2">
              <Star size={12} className="mt-0.5 shrink-0 text-status-warning" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-medium text-status-warning">
                  Reviewed deployment evidence —{' '}
                </span>
                {protocol.recommendedReason}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Standardization dimensions */}
      <section>
        <h3 className="type-block-title mb-2">Standardization status</h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <DimensionPanel label="Pure KEM" status={protocol.dimensions.pureKem} owner={owner} />
          <DimensionPanel label="Hybrid KEM" status={protocol.dimensions.hybridKem} owner={owner} />
          <DimensionPanel
            label="Pure signature"
            status={protocol.dimensions.pureSig}
            owner={owner}
          />
          <DimensionPanel
            label="Hybrid signature"
            status={protocol.dimensions.hybridSig}
            owner={owner}
          />
        </div>
      </section>

      {/* Documents */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <h3 className="type-block-title mb-2">
            Latest releases ({protocol.latestRelease.length})
          </h3>
          {protocol.latestRelease.length === 0 ? (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
              <AlertTriangle size={12} /> None
            </div>
          ) : (
            <div className="space-y-2">
              {protocol.latestRelease.map((d) => (
                <DocCard key={d.id} doc={d} label="Release" />
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="type-block-title mb-2">Latest drafts ({protocol.latestDraft.length})</h3>
          {protocol.latestDraft.length === 0 ? (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
              <AlertTriangle size={12} /> None
            </div>
          ) : (
            <div className="space-y-2">
              {protocol.latestDraft.map((d) => (
                <DocCard key={d.id} doc={d} label="Draft" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Implementations */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <h3 className="type-block-title mb-2">Open source ({protocol.ossLibraries.length})</h3>
          {protocol.ossLibraries.length === 0 ? (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
              <AlertTriangle size={12} /> None shipped
            </div>
          ) : (
            <div className="space-y-1.5">
              {protocol.ossLibraries.map((lib) => (
                <LibraryRow key={lib.productId} lib={lib} tone="oss" />
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="type-block-title mb-2">
            Commercial ({protocol.commercialLibraries.length})
          </h3>
          {protocol.commercialLibraries.length === 0 ? (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
              <AlertTriangle size={12} /> None shipped
            </div>
          ) : (
            <div className="space-y-1.5">
              {protocol.commercialLibraries.map((lib) => (
                <LibraryRow key={lib.productId} lib={lib} tone="commercial" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Live deployments */}
      <section>
        <h3 className="type-block-title mb-2">
          Live deployments ({protocol.liveDeployments?.length ?? 0})
        </h3>
        {!protocol.liveDeployments || protocol.liveDeployments.length === 0 ? (
          <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
            <div className="inline-flex items-center gap-1.5">
              <Globe2 size={12} className="shrink-0" /> No reviewed production-deployment evidence
              {parent && (
                <span className="ml-1">
                  — see <span className="font-medium text-foreground">{parent.name}</span> for
                  inherited deployments
                </span>
              )}
            </div>
            {protocol.noDeploymentReason && (
              <p className="leading-relaxed text-muted-foreground/90">
                {protocol.noDeploymentReason}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {protocol.liveDeployments.map((d, idx) => (
              <DeploymentRow key={`${d.provider}-${idx}`} deployment={d} />
            ))}
          </div>
        )}
      </section>

      <div>
        <ImplementationAvailabilityEvidence entries={protocol.implementationAvailability ?? []} />
      </div>

      {/* Playgrounds */}
      <section>
        <h3 className="type-block-title mb-2">Playground tools ({protocol.playgrounds.length})</h3>
        {protocol.playgrounds.length === 0 ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
            <AlertTriangle size={12} /> No in-browser playground for this protocol
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {protocol.playgrounds.map((tool) => (
              <PlaygroundCard key={tool.toolId} tool={tool} />
            ))}
          </div>
        )}
      </section>

      {hasWorldProtocol(protocol.id) && (
        <div>
          <WorldLinkPill
            to={worldProtocolHref(protocol.id)}
            label={`See ${protocol.name} in the World`}
            title={`Open the City building whose services run ${protocol.name}`}
            testId="protocol-world-link"
          />
        </div>
      )}

      {/* Sources & further reading — deduped against links shown above */}
      {extraSources.length > 0 && (
        <section>
          <h3 className="type-block-title mb-2 flex items-center gap-1.5">
            <BookOpen size={13} /> Sources &amp; further reading ({extraSources.length})
          </h3>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {extraSources.map((s) => (
              <SourceRow key={s.url} source={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

/** The knowledge-file tag of a protocol row. */
export const protocolTag = (row: Pick<ProtocolMatrixRow, 'id'>) => `protocol:${row.id}`

export function protocolViewerExtra(
  protocol: ProtocolMatrixRow,
  onSelectProtocol?: (row: ProtocolMatrixRow) => void
): ViewerExtra {
  const details = [
    `**Protocol:** ${protocol.name}`,
    protocol.description ? `**Summary:** ${protocol.description}` : '',
  ]
    .filter(Boolean)
    .join('\n')
  const base = {
    category: 'algorithm-endorsement' as const,
    resourceType: 'Protocol',
    resourceId: protocol.name,
    resourceDetails: details,
    pageUrl: `/algorithms?tab=support&protocol=${encodeURIComponent(protocol.id)}`,
  }
  const primaryDocUrl =
    protocol.latestRelease.find((d) => d.url)?.url ??
    protocol.latestDraft.find((d) => d.url)?.url ??
    protocol.sources?.find((s) => s.url)?.url
  const successor = successorOf(protocol)
  return {
    summary: protocol.description,
    typeLabel: 'Protocol',
    // A reader knows a protocol by its name; the address and Copy link carry the ID.
    hideTag: true,
    trustNote: protocolReviewNote(protocol),
    // The file's coarse values ("experimental") are replaced by the stages the row itself shows.
    omitFacts: ['list', 'pureKem', 'hybridKem', 'pureSig', 'hybridSig', 'supersededByProtocolId'],
    facts: [
      ...stageFacts(protocol),
      ...(successor ? [{ key: 'successor', label: 'Move to', value: successor.name }] : []),
    ],
    detail: <ProtocolDetail protocol={protocol} onSelectProtocol={onSelectProtocol} />,
    openSource: primaryDocUrl ? { href: primaryDocUrl, label: 'Open document' } : undefined,
    endorseUrl: buildEndorsementUrl({
      ...base,
      title: `Endorse: ${protocol.name} protocol support`,
    }),
    flagUrl: buildFlagUrl({ ...base, title: `Flag: ${protocol.name} protocol support` }),
  }
}

export interface ProtocolViewerProps {
  /** The open protocol row, or null for closed. */
  protocol: ProtocolMatrixRow | null
  onClose: () => void
  /** Opens another protocol (a successor, or a row this one replaces). */
  onSelectProtocol?: (row: ProtocolMatrixRow) => void
}

/** A protocol in the one record viewer. */
export function ProtocolViewer({ protocol, onClose, onSelectProtocol }: ProtocolViewerProps) {
  const extra = useMemo(
    () => (protocol ? () => protocolViewerExtra(protocol, onSelectProtocol) : undefined),
    [protocol, onSelectProtocol]
  )
  return (
    <KnowledgeRecordViewer
      tag={protocol ? protocolTag(protocol) : null}
      onClose={onClose}
      onOpenRelated={(tag) => window.location.assign(`/go/${encodeURIComponent(tag)}`)}
      extra={extra}
      feedbackCategory="algorithm-endorsement"
      pagePath="/algorithms?tab=support"
    />
  )
}
