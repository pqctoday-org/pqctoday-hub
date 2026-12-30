// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'database-encryption-pqc',
  whyThisMatters:
    "Database encryption keys often outlive the application built around them — a TDE re-key done wrong doesn't just risk downtime, it risks re-encrypting data that was never at risk while missing the columns that were.",
  learnSections: [
    { id: 'encryption-layers', label: 'TDE, CLE & Queryable' },
    { id: 'byok-hyok', label: 'BYOK, HYOK & PQC Keys' },
    { id: 'online-migration', label: 'Online vs Offline' },
    { id: 'queryable-pqc', label: 'Queryable Encryption PQC' },
    { id: 'compliance', label: 'GDPR, HIPAA & Regulatory' },
    { id: 'data-at-rest-strategy-chooser', label: 'Lab: Data-at-Rest Strategy Chooser' },
  ],
  workshopSteps: [
    { id: 'encryption-layer-mapper', label: 'Encryption Layer Mapper' },
    { id: 'tde-migration-planner', label: 'TDE Migration Planner' },
    { id: 'byok-key-designer', label: 'BYOK Architecture Designer' },
    { id: 'queryable-encryption-lab', label: 'Queryable Encryption Lab' },
    { id: 'database-readiness', label: 'Migration Readiness Assessment' },
  ],
  startHere: {
    step: 'tde-migration-planner',
    text: 'Step through the TDE Migration Planner: in its backup exercise a data key moves from one AES wrapping key to another, the data is not re-encrypted, and an older backup still needs the old key.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.DatabaseEncryptionPQCModule })),
  tabs: withQaTab(),
}

export default manifest
