// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import { RoleIntroduction } from '../../../common/roleGuide'
import { ARCH_GUIDE_DATA } from '../data'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { SourcedSectionPanel } from '@/components/PKILearning/common/SourcedSection'
import { SYSTEM_DESIGN_STANDARDS_SECTION } from '../data/systemDesignStandardsSection'

interface Props {
  onNavigateToWorkshop: () => void
}

export const Introduction: React.FC<Props> = ({ onNavigateToWorkshop }) => (
  <>
    <RoleIntroduction data={ARCH_GUIDE_DATA} onNavigateToWorkshop={onNavigateToWorkshop} />
    <SourcedSectionPanel section={SYSTEM_DESIGN_STANDARDS_SECTION} />
    <ReaderSection sectionId="hub-tools" kind="end" className="mt-6">
      <h2 className="type-block-title">Architect Design &amp; Migration Tools</h2>
      <p className="text-xs text-muted-foreground">
        Model architecture boundaries, protocol negotiation, and refactor scope with sample inputs
        in the Business Center before applying those checks to your own repositories and ADRs:
      </p>
      <div className="flex flex-wrap gap-3 text-xs font-medium">
        <Link
          to="/business/tools/crypto-architecture-diagram"
          className="text-primary underline underline-offset-2"
        >
          Crypto Architecture Diagrammer
        </Link>
        <Link
          to="/business/tools/hybrid-transition-planner"
          className="text-primary underline underline-offset-2"
        >
          Hybrid Transition Planner
        </Link>
        <Link
          to="/business/tools/mti-negotiator"
          className="text-primary underline underline-offset-2"
        >
          MTI Protocol Negotiator
        </Link>
        <Link
          to="/business/tools/crypto-api-refactor-audit"
          className="text-primary underline underline-offset-2"
        >
          Crypto API Refactor Audit
        </Link>
      </div>
    </ReaderSection>
  </>
)
