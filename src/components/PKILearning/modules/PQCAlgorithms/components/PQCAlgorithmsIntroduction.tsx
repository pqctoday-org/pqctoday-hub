// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  KeyRound,
  Layers,
  Lock,
  PenLine,
  Hash,
  Landmark,
  AlertTriangle,
  Code2,
  ClipboardCheck,
  ArrowRight,
} from 'lucide-react'
import { Expander, RoleButton } from '@/components/grammar'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection, useActiveLearnPath } from '@/components/PKILearning/common/LearnSection'
import { LESSON_OUTLINE, type OutlineBlock, type OutlineSection } from '../data/lessonOutline'
import { ClaimLine, ReadingNote } from './ClaimLine'

interface Props {
  onNavigateToWorkshop: () => void
}

const SECTION_ICONS: Record<string, React.ReactNode> = {
  'two-jobs-new-tools': <KeyRound size={20} className="text-primary" />,
  'the-families-at-a-glance': <Layers size={20} className="text-primary" />,
  'ml-kem-fips-203': <Lock size={20} className="text-primary" />,
  'ml-dsa-fips-204': <PenLine size={20} className="text-primary" />,
  'hash-based-signatures-in-brief': <Hash size={20} className="text-primary" />,
  'how-standards-bodies-map-use-cases-to-algorithms': (
    <Landmark size={20} className="text-primary" />
  ),
  'common-pitfalls-noted-in-the-standards': <AlertTriangle size={20} className="text-primary" />,
}

const PANEL_LABEL = {
  developers: { label: 'For developers', icon: <Code2 size={16} className="text-primary" /> },
  validation: {
    label: 'For validation engineers',
    icon: <ClipboardCheck size={16} className="text-primary" />,
  },
} as const

const FAMILY_COMPARISON_ROWS = [
  {
    scheme: 'ML-KEM (FIPS 203)',
    role: 'Key establishment',
    foundation: 'Module lattices (MLWE)',
    state: 'Stateless',
    sizes: '800–1,568 B pk · 768–1,568 B ct',
  },
  {
    scheme: 'HQC (NIST IR 8545)',
    role: 'Key establishment (backup)',
    foundation: 'Error-correcting codes',
    state: 'Stateless',
    sizes: 'Draft FIPS pending as of Dec 2026',
  },
  {
    scheme: 'ML-DSA (FIPS 204)',
    role: 'Digital signature',
    foundation: 'Module lattices (MLWE + MSIS)',
    state: 'Stateless',
    sizes: '1,312–2,592 B pk · 2,420–4,627 B sig',
  },
  {
    scheme: 'FN-DSA / Falcon',
    role: 'Digital signature (compact)',
    foundation: 'Structured NTRU lattices',
    state: 'Stateless',
    sizes: 'FIPS 206 in development',
  },
  {
    scheme: 'SLH-DSA (FIPS 205)',
    role: 'Digital signature',
    foundation: 'Hash functions only (SPHINCS+)',
    state: 'Stateless',
    sizes: '32–64 B pk · 7,856–49,856 B sig',
  },
  {
    scheme: 'LMS / XMSS (SP 800-208)',
    role: 'Firmware & software signing',
    foundation: 'Hash functions only (Merkle trees)',
    state: 'Stateful (HSM state tracking required)',
    sizes:
      '60 B HSS-framed (56 B bare) LMS-H20/W8 pk · 68 B XMSS pk (64 B without the OID) · single-tree signatures with 32-byte SHA-256: 1,292–9,324 B (LMS), 2,500–2,820 B (XMSS)',
  },
] as const

const FamilySummaryTable: React.FC = () => (
  <ReadingNote title="Cross-family comparison at a glance">
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-1.5 pr-3">
              Algorithm / Standard
            </th>
            <th scope="col" className="py-1.5 pr-3">
              Primary Job
            </th>
            <th scope="col" className="py-1.5 pr-3">
              Hardness Foundation
            </th>
            <th scope="col" className="py-1.5 pr-3">
              Signer / Key State
            </th>
            <th scope="col" className="py-1.5">
              Public Key (pk) &amp; Wire Size (ct = ciphertext, sig = signature)
            </th>
          </tr>
        </thead>
        <tbody className="text-foreground">
          {FAMILY_COMPARISON_ROWS.map((row) => (
            <tr key={row.scheme} className="border-b border-border/50 last:border-b-0">
              <th scope="row" className="py-2 pr-3 font-semibold text-left">
                {row.scheme}
              </th>
              <td className="py-2 pr-3 text-muted-foreground">{row.role}</td>
              <td className="py-2 pr-3 text-muted-foreground">{row.foundation}</td>
              <td className="py-2 pr-3 text-muted-foreground">{row.state}</td>
              <td className="py-2 font-mono">{row.sizes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </ReadingNote>
)

const BlockBody: React.FC<{ block: OutlineBlock }> = ({ block }) => (
  <div className="space-y-2">
    <h3 className="type-block-title">{block.heading}</h3>
    {block.bridge ? <p className="text-sm text-muted-foreground">{block.bridge}</p> : null}
    {block.claims.map((id) => (
      <ClaimLine key={id} id={id} />
    ))}
  </div>
)

const Block: React.FC<{ block: OutlineBlock }> = ({ block }) => {
  if (block.panel === 'none') return <BlockBody block={block} />
  const { label, icon } = PANEL_LABEL[block.panel]
  return (
    <Expander
      title={
        <span className="inline-flex items-center gap-2">
          {icon}
          <span>{`${label}: ${block.heading}`}</span>
        </span>
      }
      className="rounded-lg border border-border bg-muted/30 px-4"
    >
      <div className="space-y-2 pt-1" data-panel={block.panel}>
        {block.bridge ? <p className="text-sm text-muted-foreground">{block.bridge}</p> : null}
        {block.claims.map((id) => (
          <ClaimLine key={id} id={id} />
        ))}
      </div>
    </Expander>
  )
}

const GoDeeper: React.FC<{ links: OutlineSection['goDeeper'] }> = ({ links }) => (
  <p className="text-sm text-muted-foreground">
    Go deeper:{' '}
    {links.map((m, i) => (
      <React.Fragment key={m.to}>
        {i > 0 ? ', ' : ''}
        <Link to={m.to} className="text-primary hover:underline">
          {m.label}
        </Link>
      </React.Fragment>
    ))}
  </p>
)

export const PQCAlgorithmsIntroduction: React.FC<Props> = ({ onNavigateToWorkshop }) => {
  useActiveLearnPath()

  return (
    <div className="w-full space-y-6">
      {LESSON_OUTLINE.map((section, i) => (
        <LearnSection
          key={section.id}
          sectionId={section.id}
          title={`${i + 1}. ${section.title}`}
          icon={SECTION_ICONS[section.id]}
        >
          <p className="text-muted-foreground">{section.lead}</p>
          {section.id === 'the-families-at-a-glance' ? <FamilySummaryTable /> : null}
          {section.blocks.map((block) => (
            <Block key={block.heading} block={block} />
          ))}
          <SectionQuestions section={section.id} />
          <GoDeeper links={section.goDeeper} />
          {i === LESSON_OUTLINE.length - 1 ? (
            <RoleButton
              emphasis="secondary"
              onClick={onNavigateToWorkshop}
              className="gap-1.5 text-sm"
            >
              Open the Workshop <ArrowRight size={14} />
            </RoleButton>
          ) : null}
        </LearnSection>
      ))}

      <ReadingCompleteButton />
    </div>
  )
}
