// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The eight reading sections. The text and its claims are in ../data/readingSections.ts, the
 * sources of the claims in ../data/sourceClaims.ts.
 */
import type { FC } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  BookOpen,
  Building2,
  Cable,
  CheckCircle2,
  Globe,
  ListChecks,
  RadioTower,
  Server,
  Users,
} from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import { READING_SECTIONS, type ReadingSection } from '../data/readingSections'
import { EXTERNAL_SOURCES, SOURCE_CLAIMS, type ExternalSourceId } from '../data/sourceClaims'
import { TelecomEvidenceLadderVisual, TelecomNetworkBoundaryVisual } from './TelecomPqcVisuals'

interface Props {
  onNavigateToWorkshop: (step?: number) => void
}

const ICONS: Record<string, typeof Users> = {
  'not-alone': Users,
  'who-publishes-what': BookOpen,
  roaming: Globe,
  'radio-links': RadioTower,
  core: Server,
  'certificates-esim': Building2,
  planning: ListChecks,
  'fixed-and-business': Cable,
}

/** Lessons that teach a neighboring topic in full, so this lesson does not repeat it. */
const RELATED_LESSONS: Record<string, readonly { id: string; label: string }[]> = {
  'who-publishes-what': [
    { id: 'standards-bodies', label: 'Standards bodies' },
    { id: '5g-security', label: '5G subscriber security' },
  ],
  roaming: [{ id: 'tls-basics', label: 'TLS and hybrid key exchange' }],
  'radio-links': [{ id: 'vpn-pqc', label: 'IPsec and IKEv2' }],
  core: [{ id: 'api-security-jwt', label: 'Tokens and API security' }],
  'certificates-esim': [
    { id: 'pki-workshop', label: 'PKI and certificates' },
    { id: '5g-security', label: '5G subscriber security' },
  ],
  planning: [{ id: 'cbom', label: 'Cryptography Bill of Materials' }],
  'fixed-and-business': [{ id: 'qkd', label: 'Quantum key distribution' }],
}

/** Workshop step that practises a section (0-based). */
const PRACTICE: Record<string, { step: number; label: string }> = {
  roaming: { step: 0, label: 'Plan five roaming partners' },
  'radio-links': { step: 1, label: 'Read the test result' },
  planning: { step: 2, label: 'Place eight systems on the priority board' },
  'not-alone': { step: 3, label: 'Question a vendor claim' },
}

const GSMA_SERIES: readonly (readonly [string, string, string, string?])[] = [
  ['PQ.01', 'Post-quantum telco network impact assessment', 'February 2023'],
  ['PQ.02', 'Quantum risk management for telecom', 'September 2023'],
  ['PQ.03', 'Guidelines for telecom use cases', 'October 2024'],
  ['PQ.04', 'Post-quantum cryptography in the IoT ecosystem', 'February 2025', 'iot-pqc'],
  ['PQ.05', 'Quantum-safe cryptography for 4G and 5G roaming', 'June 2025'],
  ['PQ.06', 'Hybrid key exchange: implementation and prototype verification', 'May 2026'],
  [
    'PQ.07',
    'Post-quantum cryptography for non-terrestrial networks',
    'February 2026',
    'aerospace-pqc',
  ],
  [
    'PQ.08',
    'Post-quantum cryptography for automotive: impact assessment',
    'October 2026',
    'automotive-pqc',
  ],
]

const LessonLink: FC<{ id: string; label: string }> = ({ id, label }) => (
  <Link to={`/learn/${id}`} className="text-primary hover:underline">
    {label}
  </Link>
)

const GsmaSeriesTable: FC = () => (
  <ResponsiveTable
    caption="The GSMA post-quantum (PQ) document series"
    head={['Document', 'Topic', 'Published', 'Taught in']}
    size="sm"
    strongFirstColumn
    testId="gsma-series"
    rows={GSMA_SERIES.map(([doc, topic, date, lesson]) => [
      doc,
      topic,
      date,
      lesson ? <LessonLink id={lesson} label="Its own lesson" /> : 'This lesson',
    ])}
  />
)

const externalSourcesOf = (section: string): ExternalSourceId[] => [
  ...new Set(
    SOURCE_CLAIMS.flatMap((c) => (c.section === section && c.external ? [c.external] : []))
  ),
]

const Section: FC<{ section: ReadingSection } & Props> = ({ section, onNavigateToWorkshop }) => {
  const Icon = ICONS[section.id] ?? BookOpen
  const related = RELATED_LESSONS[section.id] ?? []
  const practice = PRACTICE[section.id]
  const external = externalSourcesOf(section.id)
  return (
    <ReaderSection sectionId={section.id} className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="shrink-0 rounded-lg bg-primary/10 p-2">
          <Icon size={22} className="text-primary" aria-hidden="true" />
        </div>
        <h2 className="type-section-title">{section.title}</h2>
      </div>
      <p className="type-body text-foreground/90">{section.intro}</p>

      {section.blocks.map((block) => (
        <div key={block.heading} className="space-y-2">
          <h3 className="type-block-title">{block.heading}</h3>
          {block.sentences.map((s) => (
            <p key={s.claims.join('-')} className="type-body text-foreground/90">
              {s.text}
            </p>
          ))}
          {block.table === 'gsma-series' && <GsmaSeriesTable />}
        </div>
      ))}

      {section.id === 'roaming' && <TelecomNetworkBoundaryVisual />}
      {section.id === 'who-publishes-what' && <TelecomEvidenceLadderVisual />}

      <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-4">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
        <p className="type-body text-foreground">
          <strong>To remember: </strong>
          {section.takeaway}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {practice && (
          <RoleButton
            emphasis="secondary"
            onClick={() => onNavigateToWorkshop(practice.step)}
            className="gap-1.5"
          >
            {practice.label} <ArrowRight size={14} aria-hidden="true" />
          </RoleButton>
        )}

        {related.length > 0 && (
          <p className="type-small text-muted-foreground">
            Related lessons:{' '}
            {related.map((l, i) => (
              <span key={l.id}>
                {i > 0 && ', '}
                <LessonLink id={l.id} label={l.label} />
              </span>
            ))}
          </p>
        )}
        {external.length > 0 && (
          <p className="type-small text-muted-foreground">
            Published sources used here, besides the References tab:{' '}
            {external.map((id, i) => (
              <span key={id}>
                {i > 0 && '; '}
                <a
                  href={EXTERNAL_SOURCES[id].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {EXTERNAL_SOURCES[id].title}
                </a>
              </span>
            ))}
          </p>
        )}
      </div>
      <SectionQuestions section={section.id} />
    </ReaderSection>
  )
}

export const TelecomIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="w-full space-y-8">
      {READING_SECTIONS.map((section) => (
        <Section key={section.id} section={section} onNavigateToWorkshop={onNavigateToWorkshop} />
      ))}
      <ReadingCompleteButton />
    </div>
  )
}
