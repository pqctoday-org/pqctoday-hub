// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useState, type FC } from 'react'
import { TreePine, Search, ShieldCheck, BarChart3, FileCheck } from 'lucide-react'
import { MTCIntroduction } from './components/MTCIntroduction'
import { MTCExercises } from './components/MTCExercises'
import { MtcHandshakeSizeVisual } from './components/MTCVisuals'
import { MerkleTreeBuilder } from './workshop/MerkleTreeBuilder'
import { InclusionProofGenerator } from './workshop/InclusionProofGenerator'
import { ProofVerifier } from './workshop/ProofVerifier'
import { SizeComparison } from './workshop/SizeComparison'
import { CTLogSimulator } from './workshop/CTLogSimulator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'
import type { CertLeaf, MerkleNode } from './utils/merkleTree'

const PARTS: WorkshopPart[] = [
  {
    id: 'build-tree',
    frame: {
      shows:
        'A Merkle tree built over sample certificate entries with real SHA-256 hashing using the RFC 9162 leaf and node prefixes, each leaf binding a freshly generated subject public key, with an uneven tree left unpadded.',
      limits:
        "The subject keys and hashes are real, but the leaf encoding is the lesson's own teaching tuple, not the MTC wire format, and nothing proves the subject holds the private key. The tree root is unsigned here; signing comes in Step 5.",
      withYourTools:
        "Hash a leaf yourself with the 0x00 prefix, for example printf '\\x00hello' | openssl dgst -sha256, and compare it with the prefix-less hash to see why domain separation matters.",
    },
    title: 'Step 1: Build Tree',
    description: 'Add certificate leaves and build a Merkle tree with SHA-256 hashing.',
    icon: TreePine,
  },
  {
    id: 'inclusion-proof',
    frame: {
      shows:
        'The sibling hashes on the path from one chosen leaf of the Step 1 tree (or eight sample certificates if none was built) up to the root, with the leaf index and tree size, and an exportable proof.',
      limits:
        "The proof is only a list of hashes from the lesson's own leaf encoding, and the root it leads to is unsigned, so it proves membership in this local tree and nothing about who published it. The exported format is the lesson's version 2 envelope, not a standard certificate field.",
      withYourTools:
        "Fetch an inclusion proof for a certificate from a public Certificate Transparency log with its get-proof-by-hash endpoint and count the hashes against the log's tree size.",
    },
    title: 'Step 2: Inclusion Proof',
    description: 'Select a leaf and generate its authentication path through the tree.',
    icon: Search,
  },
  {
    id: 'verify-proof',
    frame: {
      shows:
        'A proof checked by recomputing hashes from the leaf up to the expected root, and what happens to the computed root when you flip hex characters in the sibling hashes.',
      limits:
        'This step checks the hash path only. The root it compares against is one built locally and unsigned, so a pass shows the entry is in that tree, not that any CA published it. On a phone the hex characters are too small to tap; use Auto-Tamper instead.',
      withYourTools:
        'Recompute a root from a leaf hash and its proof hashes with a small script using SHA-256 and the 0x01 node prefix, then change one input byte and watch the result change.',
    },
    title: 'Step 3: Verify Proof',
    description: 'Walk through proof verification step-by-step and test tampering.',
    icon: ShieldCheck,
  },
  {
    id: 'size-comparison',
    frame: {
      shows:
        'The authentication bytes of a leaf-plus-intermediate X.509 chain next to two Merkle Tree Certificate cases, standalone (about 3,000 certificates per subtree) and landmark-relative (about 5.4 million), for classical and post-quantum signature algorithms.',
      limits:
        'The figures are authored component estimates from raw key and signature sizes, with fixed 200 B metadata per certificate and two 119 B SCTs on the traditional side, not measured DER or full TLS bytes. The two subtree sizes come from one version of the IETF draft and may change with it.',
      withYourTools:
        'Run openssl s_client -connect host:443 -showcerts against one of your servers and add up the DER sizes of the leaf and intermediate to compare with the estimate.',
    },
    title: 'Step 4: Size Comparison',
    description: 'Compare handshake sizes: traditional X.509 chains vs Merkle Tree Certificates.',
    icon: BarChart3,
  },
  {
    id: 'ct-log',
    frame: {
      shows:
        'An issuance log in which a CA signs checkpoints and subtrees with real ML-DSA signatures on a browser-local PKCS#11 token, an external cosigner signs only after checking the log grew append-only, and edits to a certificate show up in an audit.',
      limits:
        "The signatures and the signed CosignedSubtree bytes follow the draft and are real, but the leaves are the lesson's teaching tuple, not the draft's log entry, and both signers use one parameter set on one page. A content mismatch alone does not prove misissuance.",
      withYourTools:
        'Request two signed tree heads from a Certificate Transparency log a day apart with its get-sth endpoint and ask the log for a consistency proof between them.',
    },
    title: 'Step 5: Issuance Log',
    description:
      'Run an MTC issuance log: the CA signs checkpoints and subtrees with ML-DSA-65 via SoftHSMv3 (configurable), an external cosigner checks append-only growth before cosigning, and you prove consistency and spot altered entries.',
    icon: FileCheck,
  },
]

/** The tree the learner builds in Step 1, kept for the workshop run (configKey) that built it. */
interface SharedTree {
  configKey: number
  levels: MerkleNode[][]
  certs: CertLeaf[]
}

export const MerkleTreeCertsModule: FC = () => {
  // Steps 2 and 3 prove and verify the learner's own Step 1 tree (same wiring as the
  // Playground's MerkleWorkshopSteps); a reset or a new exercise config starts fresh.
  const [sharedTree, setSharedTree] = useState<SharedTree | null>(null)
  const [invalidatedFor, setInvalidatedFor] = useState<number | null>(null)
  const treeFor = useCallback(
    (configKey: number) => (sharedTree?.configKey === configKey ? sharedTree : null),
    [sharedTree]
  )

  return (
    <ModuleShell
      manifest={manifest}
      description="Build Merkle trees interactively, generate and verify inclusion proofs, and compare MTC vs traditional PKI for post-quantum TLS."
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<MtcHandshakeSizeVisual />} />}
      learn={(api) => <MTCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
      exercises={(api) => (
        <MTCExercises
          onNavigateToWorkshop={api.goToWorkshop}
          onSetWorkshopStep={(step) => api.openWorkshopStep(step)}
        />
      )}
      workshopParts={PARTS}
      renderWorkshopStep={(index, configKey) => {
        const tree = treeFor(configKey)
        if ((index === 1 || index === 2) && invalidatedFor === configKey) {
          return (
            <p role="status">
              Certificate entries changed—rebuild the tree in Step 1 before generating or verifying
              another proof.
            </p>
          )
        }
        switch (index) {
          case 0:
            return (
              <MerkleTreeBuilder
                key={`build-${configKey}`}
                initialCerts={tree?.certs}
                onTreeInvalidated={() => {
                  setSharedTree(null)
                  setInvalidatedFor(configKey)
                }}
                onTreeBuilt={(levels, certs) => {
                  setSharedTree({ configKey, levels, certs })
                  setInvalidatedFor(null)
                }}
              />
            )
          case 1:
            return (
              <InclusionProofGenerator
                key={`proof-${configKey}`}
                sharedLevels={tree?.levels ?? null}
                sharedCerts={tree?.certs ?? null}
              />
            )
          case 2:
            return (
              <ProofVerifier
                key={`verify-${configKey}`}
                sharedLevels={tree?.levels ?? null}
                sharedCerts={tree?.certs ?? null}
              />
            )
          case 3:
            return <SizeComparison key={`size-${configKey}`} />
          case 4:
            return <CTLogSimulator key={`ctlog-${configKey}`} />
          default:
            return null
        }
      }}
    />
  )
}
