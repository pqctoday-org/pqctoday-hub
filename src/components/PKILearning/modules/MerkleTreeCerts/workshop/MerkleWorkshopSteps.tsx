// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useState, useCallback } from 'react'
import { Link } from 'react-router'
import { useSkippedSteps } from '@/components/PKILearning/common/useSkippedSteps'
import {
  TreePine,
  Search,
  ShieldCheck,
  BarChart3,
  FileCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MerkleTreeBuilder } from './MerkleTreeBuilder'
import { InclusionProofGenerator } from './InclusionProofGenerator'
import { ProofVerifier } from './ProofVerifier'
import { SizeComparison } from './SizeComparison'
import { CTLogSimulator } from './CTLogSimulator'
import { WorkshopStepHeader } from '../../../common/WorkshopStepHeader'
import { WorkshopStepFooter } from '../../../common/WorkshopStepNav'
import { RoleButton, verbLabel } from '@/components/grammar'
import type { MerkleNode, CertLeaf } from '../utils/merkleTree'
import { useSyncedToolStep } from '@/components/Playground/toolFrame/toolAddress'

const MODULE_ID = 'merkle-tree-certs'

const PARTS = [
  {
    id: 'build-tree',
    title: 'Step 1: Build Tree',
    description: 'Add certificate leaves and build a Merkle tree with SHA-256 hashing.',
    icon: TreePine,
  },
  {
    id: 'inclusion-proof',
    title: 'Step 2: Inclusion Proof',
    description: 'Select a leaf and generate its authentication path through the tree.',
    icon: Search,
  },
  {
    id: 'verify-proof',
    title: 'Step 3: Verify Proof',
    description: 'Walk through proof verification step-by-step and test tampering.',
    icon: ShieldCheck,
  },
  {
    id: 'size-comparison',
    title: 'Step 4: Size Comparison',
    description: 'Compare handshake sizes: traditional X.509 chains vs Merkle Tree Certificates.',
    icon: BarChart3,
  },
  {
    id: 'ct-log',
    title: 'Step 5: Issuance Log Simulator',
    description:
      'Simulate an MTC issuance log where the CA and an external cosigner sign subtrees (ML-DSA-65 via SoftHSMv3, configurable), with consistency proofs and misissuance detection.',
    icon: FileCheck,
  },
]

/**
 * Standalone 5-step Merkle Tree workshop for the Playground.
 * Contains only the simulation steps — no Learn/Visual/Exercises/References tabs.
 */
export const MerkleWorkshopSteps: React.FC<{ initialStep?: number }> = ({ initialStep = 0 }) => {
  const [currentPart, setCurrentPart] = useSyncedToolStep(PARTS.length, initialStep)
  const [configKey, setConfigKey] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const { skipped, skip } = useSkippedSteps(
    PARTS.filter((_, index) => completedSteps.has(index)).map((step) => step.id)
  )
  // Shared tree built in Step 1 — passed to Step 2 so the user proves their own certificates.
  const [sharedLevels, setSharedLevels] = useState<MerkleNode[][] | null>(null)
  const [sharedCerts, setSharedCerts] = useState<CertLeaf[] | null>(null)
  const [treeInvalidated, setTreeInvalidated] = useState(false)
  const [confirmingReset, setConfirmingReset] = useState(false)

  const handlePartChange = useCallback(
    (newPart: number) => {
      if (newPart > currentPart) {
        setCompletedSteps((prev) => new Set(prev).add(currentPart))
      }
      setCurrentPart(newPart)
    },
    [currentPart, setCurrentPart]
  )

  const handleReset = () => {
    setCurrentPart(0)
    setConfigKey((prev) => prev + 1)
    setCompletedSteps(new Set())
    setSharedLevels(null)
    setSharedCerts(null)
    setTreeInvalidated(false)
    setConfirmingReset(false)
  }

  return (
    <div className="space-y-6">
      {/* Reset button */}
      <div className="flex justify-end">
        {confirmingReset ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Reset all steps?</span>
            <Button variant="destructive" size="sm" onClick={handleReset} className="h-7 text-xs">
              Yes, reset
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmingReset(false)}
              className="h-7 text-xs max-md:min-h-touch"
            >
              Cancel
            </Button>
          </div>
        ) : (
          <RoleButton emphasis="quiet" onClick={() => setConfirmingReset(true)}>
            {verbLabel('startOver')}
          </RoleButton>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Progress marks page review, not successful tree, proof or signing operations.
      </p>

      {/* Content Area */}
      <div className="rounded-xl border border-border bg-card p-4 sm:p-6 md:p-8 min-h-[400px] md:min-h-[600px]">
        <WorkshopStepHeader
          moduleId={MODULE_ID}
          stepId={PARTS[currentPart].id}
          stepTitle={PARTS[currentPart].title}
          stepDescription={PARTS[currentPart].description}
          stepIndex={currentPart}
          totalSteps={PARTS.length}
          steps={PARTS.map((p) => ({ id: p.id, label: p.title }))}
          completedSteps={PARTS.filter((_, index) => completedSteps.has(index)).map(
            (step) => step.id
          )}
          skippedSteps={skipped}
          onStepClick={setCurrentPart}
        />
        {(currentPart === 1 || currentPart === 2) && !sharedLevels && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-sm text-muted-foreground">
            <AlertTriangle size={14} className="shrink-0 text-warning" />
            <span>
              Complete{' '}
              <Button
                variant="link"
                className="h-auto p-0 text-sm underline text-primary hover:text-primary-hover max-md:min-h-touch"
                onClick={() => setCurrentPart(0)}
              >
                Step 1: Build Tree
              </Button>{' '}
              first — this step uses the tree you build there.
            </span>
          </div>
        )}
        {(currentPart === 1 || currentPart === 2) && treeInvalidated && (
          <p role="status">
            Certificate entries changed—rebuild the tree in Step 1 before generating or verifying
            another proof.
          </p>
        )}
        {currentPart === 0 && (
          <MerkleTreeBuilder
            key={`build-${configKey}`}
            initialCerts={sharedCerts}
            onTreeInvalidated={() => {
              setSharedLevels(null)
              setSharedCerts(null)
              setTreeInvalidated(true)
              setCompletedSteps((prev) => new Set([...prev].filter((step) => step > 2)))
            }}
            onTreeBuilt={(levels, certs) => {
              setTreeInvalidated(false)
              setSharedLevels(levels)
              setSharedCerts(certs)
            }}
          />
        )}
        {currentPart === 1 && !treeInvalidated && (
          <InclusionProofGenerator
            key={`proof-${configKey}`}
            sharedLevels={sharedLevels}
            sharedCerts={sharedCerts}
          />
        )}
        {currentPart === 2 && !treeInvalidated && (
          <ProofVerifier
            key={`verify-${configKey}`}
            sharedLevels={sharedLevels}
            sharedCerts={sharedCerts}
          />
        )}
        {currentPart === 3 && <SizeComparison key={`size-${configKey}`} />}
        {currentPart === 4 && <CTLogSimulator key={`ctlog-${configKey}`} />}
        {completedSteps.has(4) && currentPart === 4 && (
          <div className="mt-4 rounded-lg border border-success/30 bg-success/5 px-4 py-3 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-success">
              <CheckCircle2 size={16} />
              Workshop review marked complete
            </div>
            <p className="text-xs text-muted-foreground">
              This records your self-marked review of the workshop pages. Navigation and this button
              do not establish that a tree was built, a proof verified or a signature created.
              Inspect each exercise&apos;s actual result and selected algorithm separately; use your
              production tools to evaluate proof validation, signed log updates and tampered
              samples.
            </p>
            <Link
              to="/learn/merkle-tree-certs"
              className="text-xs text-primary underline hover:text-primary-hover w-fit"
            >
              Explore the theory in the Learn module →
            </Link>
          </div>
        )}
      </div>

      {/* Part Navigation */}
      <WorkshopStepFooter
        position={currentPart}
        total={PARTS.length}
        onBack={() => handlePartChange(Math.max(0, currentPart - 1))}
        onSkip={() => {
          skip(PARTS[currentPart].id)
          setCurrentPart(Math.min(PARTS.length - 1, currentPart + 1))
        }}
        onNext={() => handlePartChange(currentPart + 1)}
        onFinish={() => setCompletedSteps((prev) => new Set(prev).add(currentPart))}
      />
    </div>
  )
}
