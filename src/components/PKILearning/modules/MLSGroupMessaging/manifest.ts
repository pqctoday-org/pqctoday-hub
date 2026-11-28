// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'mls-group-messaging',
  whyThisMatters:
    "MLS's TreeKEM provides forward secrecy and, conditionally, post-compromise security (once a committed fresh leaf key replaces the compromised one) for groups from two to thousands, and the draft PQ MLS cipher suites (draft-ietf-mls-pq-ciphersuites-07) have been sent to the IESG with a request for publication.",
  learnSections: [
    { id: 'group-messaging-at-scale', label: 'Group messaging at scale, with PQC custody' },
    { id: 'what-is-mls', label: 'What MLS solves' },
    { id: 'mls-overview', label: 'TreeKEM & HPKE (RFC 9420)' },
    { id: 'key-schedule', label: 'Key schedule — from group secret to keys' },
    { id: 'pq-mls', label: 'PQ Ciphersuites & Crypto' },
    { id: 'provider-architecture', label: 'How our HSM provider plugs into OpenMLS' },
    { id: 'pq-roadmap', label: 'The road to PQ MLS' },
    { id: 'ciphersuites-at-a-glance', label: 'Ciphersuites at a glance' },
  ],
  workshopSteps: [
    { id: 'treekem', label: 'TreeKEM Ratchet Tree Visualizer' },
    { id: 'provider-arch', label: 'OpenMLS ↔ PKCS#11 Provider Architecture' },
    { id: 'crypto-operations', label: 'Live MLS crypto primitives' },
    { id: 'reinitialization', label: 'Check a proposed group reinitialization' },
  ],
  startHere: {
    step: 'treekem',
    text: 'Alice and Bob start the group in the TreeKEM visualizer; add a third member and see which nodes on the direct path have to re-key.',
  },
  // reduced 5-tab set (no Exercises) — matches the original render
  tabs: [
    { value: 'learn', label: 'Learn' },
    { value: 'visual', label: 'Visual' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'references', label: 'References' },
    { value: 'tools', label: 'Tools & Products' },
  ],
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.MLSGroupMessagingModule })),
}

export default manifest
