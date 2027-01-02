// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, beforeEach } from 'vitest'
import mermaid from 'mermaid'
import {
  buildMermaid,
  type ArchComponent,
} from '@/components/PKILearning/modules/CryptoMgmtModernization/components/CryptoArchitectureDiagram'
import { useModuleStore } from '@/store/useModuleStore'
import { BUSINESS_TOOL_EXERCISES } from '@/data/businessToolExercises'
import { assessPlanAlignment } from '@/components/PKILearning/modules/ComplianceStrategy/components/compliancePlanAlignment'
import { DEFAULT_MILESTONES } from '@/components/PKILearning/modules/MigrationProgram/components/RoadmapBuilder'

describe('Wave 1 Business Tools audit fixes', () => {
  describe('#26 CryptoArchitectureDiagram — Mermaid 11.17.2 parser & multi-algo edges', () => {
    const sampleSeed: ArchComponent[] = [
      {
        id: 'app-1',
        kind: 'application',
        name: 'Customer-facing web app',
        detail: 'Public TLS endpoint',
        dependsOn: 'lib-1: TLS 1.3 (X25519+ML-KEM-768, ML-DSA-65), ca-1',
        edgeProtocol: '',
      },
      {
        id: 'lib-1',
        kind: 'library',
        name: 'OpenSSL',
        detail: '3.5 LTS',
        dependsOn: 'hsm-1',
        edgeProtocol: 'PKCS#11 (RSA-2048 / ECDSA P-256)',
      },
      {
        id: 'lib_1',
        kind: 'library',
        name: 'AWS-LC',
        detail: 'FIPS 140-3',
        dependsOn: '',
        edgeProtocol: '',
      },
      {
        id: 'hsm-1',
        kind: 'hsm',
        name: 'Network HSM',
        detail: 'FIPS 140-3 L3',
        dependsOn: '',
        edgeProtocol: '',
      },
      {
        id: 'ca-1',
        kind: 'certificate-authority',
        name: 'Internal Root CA',
        detail: 'RSA-3072',
        dependsOn: '',
        edgeProtocol: '',
      },
    ]

    it('parses cleanly in Mermaid 11.17.2 for both light and dark themes and keeps multi-algo inline edge labels intact', async () => {
      mermaid.initialize({ startOnLoad: false, suppressErrorRendering: true, htmlLabels: false })
      for (const theme of ['light', 'dark'] as const) {
        const src = buildMermaid(sampleSeed, theme)
        expect(src).not.toContain('var(--')
        expect(src).toContain('TLS 1.3 (X25519+ML-KEM-768, ML-DSA-65)')
        expect(src).toContain('app_1 --> ca_1')
        expect(src).toContain('lib_1_2["AWS-LC"]')
        await expect(mermaid.parse(src)).resolves.toBeTruthy()
      }
    })
  })

  describe('useModuleStore.addExecutiveDocument — stable identity, coalesced revisions & approval invalidation', () => {
    beforeEach(() => {
      useModuleStore.getState().resetProgress()
    })

    it('preserves document id/createdAt, resets approved status on content edits, and coalesces rapid autosaves', () => {
      const baseTime = 1_700_000_000_000
      useModuleStore.getState().addExecutiveDocument({
        id: 'doc-initial-1',
        moduleId: 'pqc-governance',
        type: 'raci-matrix',
        title: 'RACI v1',
        data: '# RACI v1',
        createdAt: baseTime,
        updatedAt: baseTime,
        approvalStatus: 'approved',
        reviewer: 'CISO Role',
        approvedAt: baseTime,
      })

      // Re-save with changed content (>60s after baseTime) -> preserves id & createdAt, appends 1 revision, resets approval to draft
      useModuleStore.getState().addExecutiveDocument({
        id: 'doc-new-transient-id',
        moduleId: 'pqc-governance',
        type: 'raci-matrix',
        title: 'RACI v2',
        data: '# RACI v2',
        createdAt: Date.now(),
      })

      const docsAfterFirstEdit = useModuleStore.getState().artifacts.executiveDocuments ?? []
      expect(docsAfterFirstEdit).toHaveLength(1)
      expect(docsAfterFirstEdit[0].id).toBe('doc-initial-1')
      expect(docsAfterFirstEdit[0].createdAt).toBe(baseTime)
      expect(docsAfterFirstEdit[0].approvalStatus).toBe('draft')
      expect(docsAfterFirstEdit[0].reviewer).toBeUndefined()
      expect(docsAfterFirstEdit[0].revisions).toHaveLength(1)

      // Immediate second autosave (<60s) -> updates data without flooding revisions[]
      useModuleStore.getState().addExecutiveDocument({
        id: 'doc-new-transient-id-2',
        moduleId: 'pqc-governance',
        type: 'raci-matrix',
        title: 'RACI v3',
        data: '# RACI v3',
        createdAt: Date.now(),
      })
      const docsAfterAutosave = useModuleStore.getState().artifacts.executiveDocuments ?? []
      expect(docsAfterAutosave[0].id).toBe('doc-initial-1')
      expect(docsAfterAutosave[0].data).toBe('# RACI v3')
      expect(docsAfterAutosave[0].revisions).toHaveLength(1)
    })
  })

  describe('2027+ year-rollover invariants', () => {
    it('#11 compliance-timeline CheckYourself uses a non-past milestone year that evaluates to Planned by reference year', () => {
      const nowYear = new Date().getFullYear()
      const q = BUSINESS_TOOL_EXERCISES['compliance-timeline'][0]
      const match = q.prompt.match(/for (\d{4}) and tick/)
      expect(match).not.toBeNull()
      const exerciseYear = Number(match![1])
      expect(exerciseYear).toBeGreaterThanOrEqual(nowYear)

      const alignment = assessPlanAlignment(
        'cnsa-2031',
        2031,
        [
          {
            id: 'm1',
            label: 'Complete crypto inventory',
            year: exerciseYear,
            completed: false,
            obligationKeys: ['cnsa-2031'],
          },
        ],
        nowYear
      )
      expect(alignment.status).toBe('on-track')
      expect(alignment.alignmentLabel).toBe('Planned by reference year')
    })

    it('#18 DEFAULT_MILESTONES starts at or after the current calendar year', () => {
      const nowYear = new Date().getFullYear()
      for (const m of DEFAULT_MILESTONES) {
        expect(m.year).toBeGreaterThanOrEqual(nowYear)
      }
    })
  })
})
