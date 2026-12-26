// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { ArrowRight, BookOpen } from 'lucide-react'
import { useNavigate } from 'react-router'
import { RoleButton, TagChip } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'
import { useEmbeddedLearn } from '../../../embeddedLearnContext'

interface MTCExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopStep?: (step: number) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  observe: string
  workshopStep: number
}

export const MTCExercises: React.FC<MTCExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopStep,
}) => {
  const navigate = useNavigate()
  const embeddedLearn = useEmbeddedLearn()
  const scenarios: Scenario[] = [
    {
      id: 'build-tree',
      title: '1. Build a Merkle Tree with 8 Certificates',
      description:
        'Add 8 certificate leaves to the tree builder — use a mix of ML-DSA-44, ML-DSA-65, and ML-DSA-87 algorithms. Build the tree and examine how the SHA-256 hashes propagate from leaves to root.',
      badge: 'Build',
      observe:
        'Note that changing any single certificate leaf (even one character in the subject) completely changes the root hash. This is the avalanche effect — the foundation of Merkle tree security. Then remove a leaf so the count is odd (say 7): there is no padding. The last node of an odd level is carried up unchanged (marked ↑), exactly as in an MTC issuance log (RFC 9162), so the right edge of the tree is shorter.',
      workshopStep: 0,
    },
    {
      id: 'generate-proof',
      title: '2. Generate and Examine an Inclusion Proof',
      description:
        'Build a tree with the sample certificates, then click different leaves to generate their inclusion proofs. Compare the authentication paths for leaves at different positions in the tree.',
      badge: 'Proof',
      observe:
        'With 8 leaves every proof has 3 sibling hashes, because 8 is a power of two and the tree is perfectly balanced. Now try 5 leaves in Step 1: leaves 1–4 still need 3 siblings, but leaf 5 needs only 1, because it is carried up the short right edge. A proof has at most ⌈log₂ N⌉ hashes, and its exact length depends on the leaf and the tree size, which is why a verifier needs both (RFC 9162 §2.1.3.2).',
      workshopStep: 1,
    },
    {
      id: 'tamper-test',
      title: '3. Tamper with a Proof and Observe Failure',
      description:
        'First verify a valid proof to see the step-by-step hash recomputation succeed. Then verify the tampered proof to see how changing a single hex character causes complete verification failure.',
      badge: 'Tamper',
      observe:
        'Flip any hex character in a sibling hash, or let Auto-Tamper pick one at random. Despite this tiny change, the computed root hash is entirely different from the expected root — demonstrating why, because of the hash function, it is computationally infeasible to forge a proof for a different entry.',
      workshopStep: 2,
    },
    {
      id: 'size-analysis',
      title: '4. Compare Authentication Components Across Algorithm Families',
      description:
        'Toggle between ECDSA, ML-DSA-44, ML-DSA-65, ML-DSA-87, and SLH-DSA-128s in the size comparison dashboard. Analyze how the MTC size advantage scales with signature size.',
      badge: 'Analysis',
      observe:
        "An inclusion proof depends only on how large its subtree is, never on the signature algorithm: ~96 B for this 8-leaf demo, 384 B for a standalone certificate reaching the latest checkpoint (~3,000 entries), 736 B for a landmark subtree of ~5.4M — the two figures the draft projects in §6.5. Every column also carries the server's public key and its CertificateVerify signature, and the traditional column is a leaf-plus-intermediate chain (the root is in the trust store). Because the proof is a fixed cost and the signatures it replaces are not, MTC savings scale with signature size: ECDSA (64 B sig) saves 183 B standalone, ~19%; ML-DSA-44 (2,420 B sig) saves 3,786 B, ~36% standalone (one CA cosignature) and 5,854 B, ~56% landmark; SLH-DSA-128s (7,856 B sig) saves 7,942 B, ~33% standalone and 15,446 B, ~64% landmark. Watch what landmark mode does to ECDSA: at 1,065 B it is LARGER than the 960 B traditional chain, because a 736 B landmark proof costs more than the two certificate signatures it replaces. This is the authored authentication-component model: raw keys/signatures (ECDSA fixed at 64 B with a 65 B public point), 200 B metadata per certificate and 2 × 119 B SCTs in the traditional chain. It excludes KEM shares, other handshake messages, DER/record/transport framing and background landmark synchronization. These are not whole TLS byte savings. For compact classical signatures, a landmark proof can be larger than the signatures it replaces.",
      workshopStep: 3,
    },
    {
      id: 'ct-log-consistency',
      title: '5. Run an Issuance Log: Checkpoints, Cosigners and Append-Only Growth',
      description:
        'Open the Issuance Log Simulator, generate the CA and cosigner keys (ML-DSA-65 via SoftHSMv3) and load the samples. Look at what the CA signed: a checkpoint for the whole log and the subtrees covering the new entries. Issue more certificates, then freeze a snapshot at 5 entries, grow the log to 9 and generate a consistency proof. Finally, edit an entry in the audit tab and re-audit.',
      badge: 'Issuance Log',
      observe:
        'An RFC 9162 consistency proof shows that the newer tree is an append-only extension of the older one: no earlier entry was changed. The external cosigner runs that check before it signs, and this sample relying party accepts a checkpoint only with both the CA and the cosigner signatures. Each signature covers a CosignedSubtree (draft §5.3.1). An altered entry no longer matches the signed checkpoint, but a monitor can only notice it if it can read the log: the draft also allows private logs.',
      workshopStep: 4,
    },
  ]

  const handleStartExercise = (scenario: Scenario) => {
    onSetWorkshopStep?.(scenario.workshopStep)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these exercises in order to understand how Merkle Tree Certificates work.
          Each exercise guides you through a specific Workshop step &mdash; click &ldquo;Start
          Exercise&rdquo; to jump to the right step.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip>{scenario.badge}</TagChip>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.workshopStep}
                onClick={() => handleStartExercise(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {!embeddedLearn && (
        <div className="glass-panel p-6 border-primary/20">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BookOpen size={24} className="text-primary" />
              <div>
                <h3 className="type-block-title">Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">
                  Take the Merkle Tree Certificates quiz to check your understanding of batch
                  issuance, inclusion proofs, and landmark tradeoffs.
                </p>
              </div>
            </div>
            <RoleButton
              emphasis="secondary"
              onClick={() => navigate('/learn/quiz?category=merkle-tree-certs')}
            >
              Take Quiz <ArrowRight size={14} />
            </RoleButton>
          </div>
        </div>
      )}
    </div>
  )
}
