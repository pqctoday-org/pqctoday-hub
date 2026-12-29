// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface DatabaseEncryptionExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: WorkshopConfig
}

export const DatabaseEncryptionExercises: React.FC<DatabaseEncryptionExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'encryption-layer-map',
      title: '1. Encryption Layer Coverage',
      description:
        'Use the Encryption Layer Mapper to compare Oracle Database 23ai vs PostgreSQL encryption coverage. Switch between databases using the dropdown. Observe which layers are supported and identify the PQC upgrade path for each supported layer.',
      badge: 'Layers',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Oracle supports 3 layers (TDE + Column + Application) while PostgreSQL also lists 3 (TDE via pg_tde, field-level via pgcrypto, and application-layer encryption). Oracle’s Transparent Data Encryption can use an HSM or external key manager; pg_tde reaches an HSM only through an external key provider such as a KMIP server, and Percona says it does not yet support post-quantum encryption. Where a DEK wrap uses RSA-OAEP, that wrap needs a post-quantum replacement; pg_tde protects its internal keys with a principal key from the key provider.',
      config: { step: 0 },
    },
    {
      id: 'tde-migration-plan',
      title: '2. TDE Migration Step-by-Step',
      description:
        "Walk through all 6 TDE migration steps for SQL Server. Pay attention to Step 3 (Master Key Rotation) and Step 4 (DEK Rotation and Bulk Rewrite). Compare SQL Server DEK regeneration with MongoDB Enterprise's KMIP master-key rotation, which re-encrypts the internal keystore without changing database keys.",
      badge: 'Migration',
      badgeColor: 'bg-status-warning/20 text-status-warning border-status-warning/50',
      observe:
        'Step 4 (DEK Rotation and Bulk Rewrite) is high risk because it changes the data-encryption key and may rewrite data files. Oracle online tablespace conversion needs temporary free space; SQL Server encryption operations have workload restrictions. In Percona pg_tde, changing a principal key re-wraps internal keys, while regenerating a table internal key through a file rewrite takes an exclusive lock. Test the exact engine/version and recovery procedure; do not assume a zero-downtime window.',
      config: { step: 1 },
    },
    {
      id: 'byok-architecture',
      title: '3. HYOK vs BYOK key custody',
      description:
        'Compare the three key ownership patterns in the BYOK Architecture Designer: Provider-Managed, BYOK and HYOK. For each, ask who holds the master key, whether the cloud database engine receives the plaintext DEK after the on-premises unwrap, and how access is revoked.',
      badge: 'Architecture',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        "The patterns differ in key custody and revocation, not in a measured readiness score. With HYOK the master key stays in the customer HSM, but the cloud database engine still receives the plaintext DEK after the on-premises unwrap. With BYOK the customer's key material is imported into the cloud KMS.",
      config: { step: 2 },
    },
    {
      id: 'queryable-encryption',
      title: '4. Queryable Encryption Compatibility Matrix',
      description:
        'Review the Query Compatibility Matrix in the Queryable Encryption Lab. Compare MongoDB FLE 2.0 vs SQL Server Always Encrypted vs pg_tde. Focus on the PQC compatibility column and understand why pg_tde shows a cross in every column, and read the condition notes under the matrix: "Unknown" means not verified here, not unsupported.',
      badge: 'Queryable',
      badgeColor: 'bg-status-success/20 text-status-success border-status-success/50',
      observe:
        'pg_tde shows no queryable encryption support because it is a TDE-only solution — queries run on plaintext after block-level decryption. The matrix compares documented conditions per operation, not an overall ranking. MongoDB documents equality queries from 7.0, range queries from 8.0, and prefix, suffix and substring queries as public preview in 8.2 and generally available in 9.0 with compatible 9.0 drivers. SQL Server Always Encrypted adds range and LIKE matching only with a secure enclave. None of these schemes is shown as PQC-ready.',
      config: { step: 3 },
    },
    {
      id: 'readiness-assessment',
      title: '5. Fleet Readiness Assessment',
      description:
        'Complete the Migration Readiness Checklist. Start by checking all Inventory items, then review the Technical items. Observe how the Priority Gaps section highlights unchecked Critical items. Note the migration complexity table at the bottom.',
      badge: 'Readiness',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'The two Critical inventory items (crypto audit, DEK hierarchy documentation) are prerequisites for all technical work. Oracle 23ai and SQL Server are rated "High" complexity — the sample rating assumes firmware and KMS work. MySQL rates &quot;Medium&quot; in this sample; MySQL Enterprise Edition can use external key managers through its keyring plugins and components.',
      config: { step: 4 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetWorkshopConfig?.(scenario.config)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to master database encryption layers, TDE migration
          procedures, BYOK/HYOK key ownership design, and fleet readiness assessment. Each exercise
          opens the relevant Workshop step &mdash; click &ldquo;Open step&rdquo; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip className={`px-2 py-0.5 rounded border ${scenario.badgeColor}`}>
                    {scenario.badge}
                  </TagChip>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.config.step ?? 0}
                prefills={Object.keys(scenario.config).some((k) => k !== 'step' && k !== 'part')}
                onClick={() => handleLoadAndRun(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Quiz link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about database encryption and
                quantum-safe key management.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=database-encryption-pqc')}
            className="max-md:min-h-touch flex items-center gap-2 px-4 py-2"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
