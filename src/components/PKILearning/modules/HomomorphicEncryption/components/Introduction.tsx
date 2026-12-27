// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import { SECTION_QUESTIONS } from '../data/sectionQuestions'
import React from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Binary,
  Gauge,
  KeyRound,
  ListChecks,
  Scale,
  Server,
  ShieldCheck,
  Sigma,
} from 'lucide-react'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RecordDecisionLink } from '@/components/PKILearning/RecordDecisionLink'
import { LearnSection, useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import {
  FheCustodySection,
  FheFundamentalsSection,
  FheImplementationsSection,
  FheKeysOperationsSection,
  FheQuantumSection,
  FheSchemesSection,
} from './FheSections'
import {
  FheCostSection,
  FheReferencesList,
  FheStandardsSection,
  FheUseCasesSection,
} from './FheContextSections'
import type { OpenLifecycleView } from '../workshop/fheRotationSharedData'
import { RoleButton } from '@/components/grammar'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
  /** Open the key-rotation or shared-decryption view in the concepts or the flows step. */
  onOpenLifecycleView?: OpenLifecycleView
  /** False on the foundations path, where the rotation and shared-decryption cards are hidden. */
  showAdvancedViews?: boolean
}

export const Introduction: React.FC<IntroductionProps> = ({
  onNavigateToWorkshop,
  onOpenLifecycleView,
  showAdvancedViews = true,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      <LearnSection
        sectionId="fhe-fundamentals"
        title="What FHE Is, and What It Promises"
        icon={<Sigma size={24} className="text-primary" />}
        defaultOpen={true}
      >
        <FheFundamentalsSection />
        <SectionQuestions section="fhe-fundamentals" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-schemes"
        title="Schemes, Data Types and Noisy Results"
        icon={<Binary size={24} className="text-primary" />}
      >
        <FheSchemesSection />
        <SectionQuestions section="fhe-schemes" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-use-cases"
        title="Where FHE Is Used"
        icon={<ListChecks size={24} className="text-primary" />}
      >
        <FheUseCasesSection />
        <SectionQuestions section="fhe-use-cases" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-cost"
        title="The Cost, and How It Is Being Reduced"
        icon={<Gauge size={24} className="text-primary" />}
      >
        <FheCostSection />
        <SectionQuestions section="fhe-cost" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-keys-operations"
        title="Keys, Operations and AES Data"
        icon={<KeyRound size={24} className="text-primary" />}
      >
        <FheKeysOperationsSection />
        <SectionQuestions section="fhe-keys-operations" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-quantum"
        title="FHE Against the Quantum Threat"
        icon={<AlertTriangle size={24} className="text-primary" />}
      >
        <FheQuantumSection />
        <SectionQuestions section="fhe-quantum" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-standards"
        title="Standards and Compliance"
        icon={<Scale size={24} className="text-primary" />}
      >
        <FheStandardsSection />
        <SectionQuestions section="fhe-standards" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-implementations"
        title="Open-Source Implementations"
        icon={<Server size={24} className="text-primary" />}
      >
        <FheImplementationsSection
          onOpenLifecycleView={onOpenLifecycleView}
          showAdvancedViews={showAdvancedViews}
        />
        <SectionQuestions section="fhe-implementations" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="fhe-hsm-custody"
        title="Advanced: HSM Custody and Assurance"
        icon={<ShieldCheck size={24} className="text-primary" />}
      >
        <FheCustodySection onOpenLifecycleView={onOpenLifecycleView} />
        <SectionQuestions section="fhe-hsm-custody" items={SECTION_QUESTIONS} />
      </LearnSection>

      <FheReferencesList />

      {/* ── Workshop CTA ────────────────────────────────────────────────── */}
      <ReaderSection sectionId="end-of-module" kind="end" className="border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="type-block-title">Ready to test the concepts?</h3>
            <p className="text-sm text-muted-foreground">
              Start with noise, encoding and circuit design. The advanced path then follows HSM
              custody, controlled decryption, rotation and shared decryption.
            </p>
          </div>
          <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="shrink-0">
            Open Workshop <ArrowRight size={14} className="ml-1" />
          </RoleButton>
        </div>
      </ReaderSection>

      {/* ── Reading Complete ─────────────────────────────────────────────── */}
      <RecordDecisionLink topic="kms-design" />
      <ReadingCompleteButton />
    </div>
  )
}
