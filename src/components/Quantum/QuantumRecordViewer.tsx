// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A Quantum reference document in the one record viewer (part H), matching LibraryRecordViewer
 * parity: reviewed Quantum findings on top, existing Library DocumentAnalysis below, Learn module
 * links, Trust Score, Knowledge Map related records, primary Open document action, and
 * Endorse/Flag feedback links.
 */
import { Link, useNavigate } from 'react-router'
import { ExternalLink } from 'lucide-react'
import {
  RecordViewer,
  goPath,
  useRelatedRecords,
  type ViewerFact,
  type ViewerRecord,
} from '@/components/grammar'
import { DocumentAnalysis } from '@/components/common/DocumentAnalysis'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { formatLibDate, trustInfo } from '@/components/Library/redesign/libraryPills'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import {
  QUANTUM_DOCUMENTS,
  type QuantumArea,
  type QuantumDocument,
  type QuantumSide,
  type QuantumTopic,
} from '@/data/quantumReferencesData'
import type { QuantumDocExtraction } from '@/data/quantumFindingTypes'
import { logSourceOpened } from '@/utils/analytics'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { QuantumDocExtractionView, TOPIC_LABEL, directionCount } from './QuantumDocExtractionView'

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

const QUANTUM_IDS = new Set(QUANTUM_DOCUMENTS.map((d) => d.referenceId))

function Section({
  title,
  children,
  testId,
}: {
  title: string
  children: React.ReactNode
  testId?: string
}) {
  return (
    <section aria-label={title} data-testid={testId} className="flex flex-col gap-2">
      <h3 className="type-block-title">{title}</h3>
      {children}
    </section>
  )
}

function QuantumSourceAndTrust({ doc }: { doc: QuantumDocument }) {
  const trust = trustInfo(doc.referenceId)
  const rows: { label: string; value?: string }[] = [
    {
      label: 'Trust score',
      value: trust.score != null ? `${trust.score} (${trust.source})` : undefined,
    },
    { label: 'Publisher', value: doc.publisher || undefined },
    { label: 'Document type', value: doc.kind || undefined },
  ].filter((r) => r.value && r.value !== '—')

  return (
    <div className="flex flex-col gap-3" data-testid="quantum-viewer-trust">
      <p className="type-small text-muted-foreground">
        Trust rates how well this catalog record is sourced and checked. Quantum findings appear
        above only once reviewed against the source document.
      </p>
      {rows.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 type-small">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="type-eyebrow">{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {doc.url && (
        <a
          href={doc.url}
          onClick={() => logSourceOpened('Quantum', doc.referenceId, doc.kind)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 type-small font-bold text-primary-legible hover:underline"
        >
          <ExternalLink size={13} aria-hidden="true" />
          Open the source document
        </a>
      )}
    </div>
  )
}

export interface QuantumRecordViewerProps {
  doc: QuantumDocument | null
  topics: QuantumTopic[]
  extraction: QuantumDocExtraction | undefined
  onClose: () => void
  onAskAssistant: (title: string) => void
  onOpenTag: (tag: string) => void
}

export function QuantumRecordViewer({
  doc,
  topics,
  extraction,
  onClose,
  onAskAssistant,
  onOpenTag,
}: QuantumRecordViewerProps) {
  const navigate = useNavigate()
  // Quantum documents are registered in the knowledge map under the library family (`LIB:<id>`).
  const kmTag = doc ? `LIB:${doc.referenceId}` : null
  const related = useRelatedRecords(kmTag)

  const enrichment = doc ? libraryEnrichments[doc.referenceId] : undefined
  const hasExtraction = Boolean(
    extraction &&
    (extraction.findings.length > 0 ||
      Boolean(extraction.standard?.specifies) ||
      extraction.guidance.length > 0)
  )
  const learnModules = doc ? doc.moduleIds.filter(Boolean) : []

  const detail = doc ? (
    <div className="flex flex-col gap-5">
      {hasExtraction && extraction && <QuantumDocExtractionView extraction={extraction} />}
      {enrichment && (
        <Section title="Document analysis" testId="quantum-viewer-analysis">
          <DocumentAnalysis enrichment={enrichment} />
        </Section>
      )}
      {!hasExtraction && !enrichment && (
        <p
          data-testid="extraction-pending-note"
          className="rounded-xl border border-border bg-muted/40 px-3 py-2 type-small text-muted-foreground"
        >
          Reviewed findings are not yet published for this document. Use Open document to read the
          source directly.
        </p>
      )}
      {learnModules.length > 0 && (
        <Section
          title={`Learn modules that use this document (${learnModules.length})`}
          testId="quantum-viewer-learn-modules"
        >
          <ul className="flex flex-wrap gap-2">
            {learnModules.map((id) => (
              <li key={id}>
                <Link
                  to={`/learn/${id}`}
                  className="type-small underline underline-offset-2 text-primary-legible"
                >
                  {MODULE_CATALOG[id]?.title ?? id}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  ) : undefined

  const facts: ViewerFact[] = doc
    ? [
        {
          key: 'side',
          label: 'Side',
          value: doc.sides.map((x) => SIDE_LABEL[x]).join(', '),
        },
        { key: 'area', label: 'Technology', value: AREA_LABEL[doc.area] },
        {
          key: 'topics',
          label: 'Progress axes',
          value: topics.length ? topics.map((t) => TOPIC_LABEL[t]).join(', ') : 'None stated',
        },
        {
          key: 'findings',
          label: 'Findings',
          value:
            extraction && extraction.findings.length > 0
              ? `${extraction.findings.length} reviewed: ${directionCount(extraction, 'progress')} progress, ${directionCount(extraction, 'limitation')} limitation`
              : 'None reviewed yet',
        },
        ...(learnModules.length > 0
          ? [
              {
                key: 'modules',
                label: 'Learn modules',
                value: `${learnModules.length} linked`,
              },
            ]
          : []),
      ]
    : []

  const record: ViewerRecord | null = doc
    ? {
        tag: `QT:${doc.referenceId}`,
        typeLabel: doc.kind,
        status: hasExtraction
          ? { family: 'source', word: 'Reviewed' }
          : { family: 'source', word: 'Not yet reviewed' },
        title: doc.title,
        issuedBy: doc.publisher,
        date: doc.date ? formatLibDate(doc.date) : 'date not recorded',
        summary: doc.summary || 'No summary recorded.',
        facts,
        detail,
        sourceAndTrust: <QuantumSourceAndTrust doc={doc} />,
        related: related.items ?? undefined,
        href: doc.url,
      }
    : null

  const openFeedback = (kind: 'endorse' | 'flag') => (tag: string) => {
    if (!doc) return
    const params = {
      category: 'library-resource-endorsement' as const,
      title: `${kind === 'endorse' ? 'Endorse' : 'Flag'}: ${doc.title}`,
      resourceType: doc.kind,
      resourceId: tag,
      resourceDetails: `**Document:** ${doc.title} (\`${doc.referenceId}\`)`,
      pageUrl: `/quantum?id=${encodeURIComponent(tag)}`,
    }
    window.open(
      kind === 'endorse' ? buildEndorsementUrl(params) : buildFlagUrl(params),
      '_blank',
      'noopener,noreferrer'
    )
  }

  return (
    <RecordViewer
      record={record}
      relations={related.relations}
      onClose={onClose}
      onAskAssistant={() => doc && onAskAssistant(doc.title)}
      openSource={doc?.url ? { href: doc.url, label: 'Open document' } : undefined}
      onCopyLink={(tag) =>
        void navigator.clipboard
          ?.writeText(`${window.location.origin}/quantum?id=${encodeURIComponent(tag)}`)
          .catch(() => undefined)
      }
      onOpenRelated={(tag) => {
        if (tag.startsWith('LIB:')) {
          const id = tag.slice(4)
          if (QUANTUM_IDS.has(id)) {
            onOpenTag(`QT:${id}`)
            return
          }
        }
        if (tag.startsWith('QT:')) {
          onOpenTag(tag)
          return
        }
        navigate(goPath(tag))
      }}
      onEndorse={openFeedback('endorse')}
      onFlag={openFeedback('flag')}
    />
  )
}
