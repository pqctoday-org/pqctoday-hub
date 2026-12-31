// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { GitBranch, MessageSquare, Shield, Network } from 'lucide-react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { LEARN_CHAPTERS } from '../content'
import { MLS_CIPHERSUITES } from '../data/mlsData'
import { RoleButton } from '@/components/grammar'
import { MLSPostCompromiseSequenceVisual, MLSProviderBoundaryVisual } from './MLSVisuals'

interface MLSIntroductionProps {
  onNavigateToWorkshop: () => void
}

/** Chapters whose manifest learn section (`learnSections[].id`) is not the chapter's own id. */
const SECTION_FOR_CHAPTER = new Map<string, string>([
  ['treekem', 'mls-overview'],
  ['ciphersuites', 'pq-mls'],
])

const statusLabel: Record<string, { label: string; cls: string }> = {
  baseline: { label: 'RFC 9420 baseline', cls: 'bg-primary/15 text-primary' },
  'draft-pq': {
    label: 'PQ draft',
    cls: 'bg-status-info/15 text-status-info',
  },
  'draft-hybrid': {
    label: 'Hybrid combiner draft',
    cls: 'bg-status-warning/15 text-status-warning',
  },
}

export const MLSIntroduction: React.FC<MLSIntroductionProps> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="space-y-8">
      <ReaderSection sectionId="group-messaging-at-scale" bare>
        <div className="glass-panel p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <Network size={28} />
            </div>
            <div className="flex-1">
              <h2 className="type-section-title">
                Group messaging at scale, with PKCS#11 key custody
              </h2>
              <p className="mt-2 text-muted-foreground">
                The Messaging Layer Security protocol (RFC 9420) provides asynchronous group key
                establishment with forward secrecy and, conditionally, post-compromise security
                (once a committed fresh leaf key replaces the compromised one) for groups from two
                to thousands. Our
                <span className="text-primary"> openmls_pqctoday_crypto</span> Rust provider wires
                the OpenMLS library to PKCS#11 v3.2 so signature keys are held as token objects of a
                PKCS#11 module (a software token in this sample).
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-panel p-4">
            <MessageSquare size={20} className="text-primary mb-2" />
            <h3 className="type-block-title">RFC 9420 baseline</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Asynchronous group key agreement via TreeKEM. Forward secrecy + conditional
              post-compromise security (once a committed fresh leaf key replaces the compromised
              one) with O(log N) Commit cost.
            </p>
          </div>
          <div className="glass-panel p-4">
            <GitBranch size={20} className="text-primary mb-2" />
            <h3 className="type-block-title">PQ ciphersuites</h3>
            <p className="text-sm text-muted-foreground mt-1">
              <span className="text-foreground">draft-ietf-mls-pq-ciphersuites-09</span> (23
              December 2026) proposes eleven hybrid and pure ML-KEM cipher suites. The first eight
              retain traditional signatures. Their post-quantum confidentiality claim covers passive
              attackers.
            </p>
          </div>
          <div className="glass-panel p-4">
            <Shield size={20} className="text-primary mb-2" />
            <h3 className="type-block-title">HSM custody</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Our PKCS#11 provider holds signature keys as token objects with{' '}
              <span className="text-foreground">CKA_SENSITIVE=TRUE</span>. OpenMLS sees opaque
              handles; raw private-key bytes are not returned through this interface (the sample
              token is software in the same process).
            </p>
          </div>
        </div>
        <SectionQuestions section="group-messaging-at-scale" />
      </ReaderSection>

      <div className="space-y-6">
        {LEARN_CHAPTERS.map((ch) => (
          <ReaderSection key={ch.id} sectionId={SECTION_FOR_CHAPTER.get(ch.id) ?? ch.id}>
            <h3 className="type-block-title">{ch.title}</h3>
            <div className="mt-3 space-y-3 text-muted-foreground">
              {ch.body.map((para, i) => (
                <p key={`${ch.id}-${i}`} className="leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
            {ch.id === 'treekem' && (
              <div className="mt-4">
                <MLSPostCompromiseSequenceVisual />
              </div>
            )}
            {ch.id === 'provider-architecture' && (
              <div className="mt-4">
                <MLSProviderBoundaryVisual />
              </div>
            )}
            <SectionQuestions section={SECTION_FOR_CHAPTER.get(ch.id) ?? ch.id} />
          </ReaderSection>
        ))}
      </div>

      <ReaderSection sectionId="ciphersuites-at-a-glance">
        <h3 className="type-block-title">Ciphersuites at a glance</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground border-b border-border">
              <tr>
                <th className="py-2 pr-4">Suite</th>
                <th className="py-2 pr-4">KEM</th>
                <th className="py-2 pr-4">Signature</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Reference</th>
              </tr>
            </thead>
            <tbody>
              {MLS_CIPHERSUITES.map((s) => {
                const badge = statusLabel[s.status]
                return (
                  <tr key={s.id} className="border-b border-border/40">
                    <td className="py-3 pr-4 font-mono text-xs text-foreground">{s.label}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{s.kem}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{s.signature}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-1 rounded text-xs ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">{s.referenceId}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <SectionQuestions section="ciphersuites-at-a-glance" />
      </ReaderSection>

      <div className="flex justify-end">
        <RoleButton emphasis="primary" onClick={onNavigateToWorkshop}>
          Open the workshop →
        </RoleButton>
      </div>
    </div>
  )
}
