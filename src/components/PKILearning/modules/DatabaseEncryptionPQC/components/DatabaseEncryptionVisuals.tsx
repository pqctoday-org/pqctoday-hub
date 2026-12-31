// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceVariant,
  type TrustBoundaryNode,
  type TrustBoundaryVariant,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { getAlgorithm } from '@/data/algorithmProperties'
import { BYOK_ARCHITECTURES, DATABASE_PROFILES } from '../data/databaseConstants'

function buildKeyCustodyZones(): TrustBoundaryZone[] {
  const byId = (id: string) => BYOK_ARCHITECTURES.find((a) => a.id === id)
  const provider = byId('provider-managed')
  const byok = byId('byok')
  const hyok = byId('hyok')

  return [
    {
      id: 'custody-provider',
      label: provider?.pattern ?? 'Provider-Managed Keys',
      sublabel: 'Provider generates, stores, and rotates the master key',
      badge: 'Provider custody',
      kind: 'external',
      nodes: [
        {
          id: 'pm-kms',
          label: 'Cloud Provider KMS',
          sublabel: provider?.keyType ?? 'AES-256 symmetric (provider-generated)',
          badge: 'Opaque KEK',
          tone: 'warn',
          detail:
            provider?.description ??
            'Provider manages key custody and the provider database engine handles plaintext DEKs.',
          risk: 'Customer holds no master key to revoke independently and follows the provider PQC schedule.',
        },
      ],
    },
    {
      id: 'custody-byok',
      label: byok?.pattern ?? 'BYOK (Bring Your Own Key)',
      sublabel: 'Customer generates original on-prem; cloud KMS holds an imported copy',
      badge: 'Shared copy',
      kind: 'boundary',
      nodes: [
        {
          id: 'byok-import',
          label: 'Imported Master Key in Cloud KMS',
          sublabel: byok?.wrappingAlgorithm ?? 'RSA-OAEP import wrapping',
          badge: 'Revocable copy',
          tone: 'info',
          detail:
            byok?.description ??
            'Customer can expire or delete the imported copy in cloud KMS; cloud KMS and database engine still handle plaintext DEKs.',
          risk: 'Import wrapping is currently classical RSA on AWS and Azure; GCP HPKE import covers software keys only.',
        },
      ],
    },
    {
      id: 'custody-hyok',
      label: hyok?.pattern ?? 'HYOK (Hold Your Own Key)',
      sublabel: 'Master key stays in customer on-prem HSM; cloud DB receives unwrapped DEK',
      badge: 'Customer CMK',
      kind: 'protected',
      nodes: [
        {
          id: 'hyok-hsm',
          label: 'On-Premises Customer HSM',
          sublabel: hyok?.keyType ?? 'ML-KEM-1024 key pair (design target)',
          badge: 'Master key stays local',
          tone: 'ok',
          detail:
            hyok?.description ??
            'Master key remains on-prem. The cloud database engine sends the wrapped DEK to the on-premises service and receives the plaintext DEK after the on-premises unwrap.',
          risk: 'The cloud database receives the plaintext DEK after the on-premises unwrap to encrypt and decrypt data in use; stopping unwraps blocks new opens and backups.',
        },
      ],
    },
  ]
}

function buildEngineProtectorZones(): TrustBoundaryZone[] {
  const byId = (id: string) => DATABASE_PROFILES.find((p) => p.id === id)
  const oracle = byId('oracle')
  const postgres = byId('postgresql')
  const mongo = byId('mongodb')
  const sqlServer = byId('sqlserver')

  const symmetricNodes: TrustBoundaryNode[] = [
    {
      id: 'eng-oracle',
      label: oracle?.dbName ?? 'Oracle Database 21c/23ai',
      sublabel: 'Symmetric TDE master key in wallet or external key manager',
      badge: 'Symmetric TDE',
      tone: 'ok',
      detail:
        oracle?.tdeMechanism ??
        'AES tablespace encryption protected by a symmetric TDE master key.',
      risk: 'Check TLS/network links to the database and Oracle Key Vault; on older releases verify no legacy PKI TDE key remains.',
    },
    {
      id: 'eng-postgres',
      label: postgres?.dbName ?? 'PostgreSQL 17+ / pg_tde',
      sublabel: 'Principal key protects internal AES-CBC/CTR table & WAL keys',
      badge: 'Symmetric TDE',
      tone: 'ok',
      detail:
        postgres?.tdeMechanism ??
        'pg_tde protects internal file keys with a principal key in an external key provider.',
      risk: 'External KMIP/Vault transport links and pgcrypto public-key uses still require PQC TLS or algorithm review.',
    },
    {
      id: 'eng-mongo-wt',
      label: `${mongo?.dbName ?? 'MongoDB 9.0 Enterprise'} (WiredTiger TDE)`,
      sublabel: 'Symmetric master key encrypts database keys',
      badge: 'Symmetric TDE',
      tone: 'ok',
      detail:
        mongo?.tdeMechanism ??
        'WiredTiger encrypted storage engine uses AES-256-CBC at file level under a symmetric master key.',
      risk: 'Verify the TLS/KMIP channel to the key manager; separate WiredTiger TDE from FLE 2.0 KMS wrapping.',
    },
  ]

  const providerDependentNodes: TrustBoundaryNode[] = [
    {
      id: 'eng-mongo-fle',
      label: `${mongo?.dbName ?? 'MongoDB 9.0 Enterprise'} (FLE 2.0 / Queryable)`,
      sublabel: 'Data-key wrapping method depends on the chosen KMS provider',
      badge: 'KMS-dependent',
      tone: 'warn',
      detail:
        'Client-Side Field Level Encryption and Queryable Encryption use symmetric search tags; how data keys are wrapped depends on the configured KMS provider.',
      risk: 'Check whether your KMS provider wraps data keys with symmetric AES or an asymmetric key-transport step.',
    },
  ]

  const rsaNodes: TrustBoundaryNode[] = [
    {
      id: 'eng-sqlserver-tde',
      label: `${sqlServer?.dbName ?? 'SQL Server 2022 / Azure SQL'} (TDE)`,
      sublabel: 'Certificate or EKM asymmetric key (RSA) protects the AES-256 DEK',
      badge: 'RSA protector',
      tone: 'critical',
      detail:
        sqlServer?.tdeMechanism ??
        'AES-256 database encryption key protected by an RSA certificate in master or an EKM asymmetric key.',
      risk: 'RSA protector is exposed to a CRQC; Azure SQL Database can also use an AES key in Azure Key Vault Premium or Managed HSM.',
    },
    {
      id: 'eng-sqlserver-ae',
      label: `${sqlServer?.dbName ?? 'SQL Server 2022 / Azure SQL'} (Always Encrypted)`,
      sublabel: 'Column Master Key wraps Column Encryption Key with RSA-OAEP',
      badge: 'RSA-OAEP CMK',
      tone: 'critical',
      detail:
        sqlServer?.columnEncryption ??
        'Always Encrypted uses RSA-OAEP Column Master Key wrapping over Column Encryption Keys.',
      risk: 'RSA-OAEP CMK wrapping is quantum-vulnerable even when column ciphertext uses AES-256.',
    },
  ]

  return [
    {
      id: 'protectors-symmetric',
      label: 'Symmetric DEK Protectors',
      sublabel: 'Not broken by Shor; focus PQC upgrades on KMS/DB TLS links',
      badge: '3 engines',
      kind: 'protected',
      nodes: symmetricNodes,
    },
    {
      id: 'protectors-kms-dependent',
      label: 'KMS-Provider-Dependent Wrap',
      sublabel: 'Verify the wrapping algorithm of the connected KMS endpoint',
      badge: 'Check KMS',
      kind: 'boundary',
      nodes: providerDependentNodes,
    },
    {
      id: 'protectors-rsa',
      label: 'RSA DEK / CEK Protectors',
      sublabel: 'Quantum-vulnerable asymmetric wrapping layer',
      badge: 'Priority upgrade',
      kind: 'untrusted',
      nodes: rsaNodes,
    },
  ]
}

function buildDatabaseCustodyVariants(): TrustBoundaryVariant[] {
  return [
    {
      id: 'key-custody-models',
      label: 'Key Custody & Plaintext DEK Exposure (Provider / BYOK / HYOK)',
      summary:
        'Contrasts master-key custody, revocation control, and plaintext DEK exposure across Provider-Managed, BYOK, and HYOK. In all three models, the cloud database engine receives or holds the plaintext DEK while operating on data.',
      zones: buildKeyCustodyZones(),
      crossings: [
        {
          id: 'cross-byok-upload',
          from: 'custody-hyok',
          to: 'custody-byok',
          label: 'BYOK key import (on-prem HSM → cloud KMS wrapped upload)',
          tone: 'warn',
        },
        {
          id: 'cross-hyok-unwrap',
          from: 'custody-hyok',
          to: 'custody-provider',
          label: 'HYOK unwrap response (cloud DB receives plaintext DEK after on-prem unwrap)',
          tone: 'info',
        },
      ],
    },
    {
      id: 'dek-protector-engines',
      label: 'DEK Protector Boundary by Database Engine (Symmetric vs RSA)',
      summary:
        'Separates engines that protect TDE data keys with symmetric master keys (Oracle TDE, PostgreSQL pg_tde, MongoDB WiredTiger) from RSA-protected layers (SQL Server TDE and Always Encrypted).',
      zones: buildEngineProtectorZones(),
      crossings: [
        {
          id: 'cross-kms-tls',
          from: 'protectors-symmetric',
          to: 'protectors-kms-dependent',
          label:
            'DB ↔ KMS / KMIP transport (requires hybrid PQ TLS even when TDE master key is symmetric)',
          tone: 'info',
        },
      ],
    },
  ]
}

const BYOK_ACTORS: ProtocolSequenceActor[] = [
  { id: 'hsm', label: 'Customer On-Prem HSM', sublabel: 'Generates CMK', tone: 'ok' },
  { id: 'kms', label: 'Cloud KMS', sublabel: 'Holds wrapping key', tone: 'info' },
  {
    id: 'db',
    label: 'Cloud Database Engine',
    sublabel: 'Encrypts with AES-256 DEK',
    tone: 'neutral',
  },
]

function buildPqcByokVariants(): ProtocolSequenceVariant[] {
  const mlKem1024 = getAlgorithm('ML-KEM-1024')
  const pkStr = mlKem1024.publicKeyBytes.toLocaleString('en-US')
  const ctStr = mlKem1024.signatureOrCiphertextBytes.toLocaleString('en-US')

  return [
    {
      id: 'design-target-pqc-byok',
      label: 'Design-Target PQC BYOK (ML-KEM.Encaps → shared secret → AES-KWP wraps CMK)',
      badge: 'Design target',
      badgeTone: 'info',
      summary:
        'Shows how a KEM-based BYOK import derives a shared secret from an ML-KEM-1024 encapsulation key, wraps the 256-bit CMK with AES-KWP, and uploads the KEM ciphertext alongside the wrapped CMK.',
      messages: [
        {
          id: 'pqc-download-ek',
          from: 'kms',
          to: 'hsm',
          label: 'Download ML-KEM-1024 public encapsulation key (ek)',
          sublabel:
            'Cloud KMS publishes wrapping public key; customer generates 256-bit CMK on-prem',
          bytes: `${pkStr} B ek`,
          badge: 'Public ek',
          tone: 'info',
          rfcRef: 'FIPS 203',
          detail: `ML-KEM-1024 encapsulation key (${pkStr} B) establishes a post-quantum wrapping context; the customer HSM generates the 256-bit CMK locally.`,
        },
        {
          id: 'pqc-encaps-wrap',
          from: 'hsm',
          to: 'hsm',
          label: 'ML-KEM.Encaps(ek) → shared_secret → AES-KWP wraps 256-bit CMK',
          sublabel:
            'KEM establishes a shared secret; AES-KWP wraps the chosen CMK (KEM does not encrypt the CMK directly)',
          bytes: `${ctStr} B kemct + wrapped CMK`,
          badge: 'Local KEM + AES-KWP',
          tone: 'ok',
          detail: `ML-KEM.Encaps outputs a shared secret and a ${ctStr} B ciphertext; a KDF/AES-KWP step wraps the 256-bit CMK under that derived key.`,
        },
        {
          id: 'pqc-upload',
          from: 'hsm',
          to: 'kms',
          label: 'Upload KEM ciphertext + AES-KWP wrapped CMK',
          sublabel: 'Imported over hybrid PQ TLS API channel',
          bytes: `${ctStr} B kemct`,
          badge: 'Hybrid PQ TLS',
          tone: 'ok',
          detail:
            'Cloud KMS decapsulates the KEM ciphertext to recover the shared secret and unwraps the imported CMK inside KMS.',
        },
        {
          id: 'pqc-dek-use',
          from: 'kms',
          to: 'db',
          label: 'KMS wraps & unwraps AES-256 DEKs under imported CMK',
          sublabel:
            'Database engine encrypts data files with AES-256; bulk ciphertext stays symmetric',
          badge: 'DEK envelope',
          tone: 'neutral',
          detail:
            'Cloud KMS and the database engine still handle plaintext DEKs during active queries; the customer can expire or delete the imported CMK copy in KMS.',
        },
      ],
    },
    {
      id: 'current-cloud-import',
      label: 'Current Cloud Import Reality (AWS/Azure RSA-Only Wrap vs GCP HPKE Preview)',
      badge: 'Verify provider',
      badgeTone: 'warn',
      summary:
        'Contrasts current cloud BYOK import mechanisms: AWS KMS and Azure Key Vault wrap imported key material under classical RSA keys, while Google Cloud KMS offers HPKE ML-KEM/X-Wing import for software keys only.',
      messages: [
        {
          id: 'cur-aws-azure',
          from: 'kms',
          to: 'hsm',
          label: 'AWS KMS / Azure Key Vault: RSA-2048/3072/4096 wrapping key',
          sublabel:
            'AWS KMS uses RSA wrapping keys (SM2 in China Regions) and cannot import into ML-KEM/ML-DSA keys; Azure uses RSA-HSM wrap',
          badge: 'RSA-only wrap',
          tone: 'warn',
          warning: 'Import wrapping envelope remains classical RSA even over hybrid PQ TLS',
          detail:
            'AWS KMS supports ML-KEM key specs (generated inside AWS KMS), but external BYOK import wrapping remains RSA-only.',
        },
        {
          id: 'cur-gcp-hpke',
          from: 'hsm',
          to: 'kms',
          label: 'Google Cloud KMS: HPKE (RFC 9180) with ML-KEM / X-Wing (software keys only)',
          sublabel:
            'Quantum-safe import covers software-protected keys; verify HSM-backed import scope separately',
          phaseDivider: 'Google Cloud KMS comparison (software keys)',
          badge: 'HPKE software keys',
          tone: 'info',
          rfcRef: 'RFC 9180',
          detail:
            'Check each cloud provider’s current import documentation and protection level (SOFTWARE vs HSM) before assuming quantum-safe BYOK.',
        },
        {
          id: 'cur-db-dek',
          from: 'kms',
          to: 'db',
          label: 'Imported CMK protects database AES-256 DEKs',
          sublabel: 'Record the classical RSA import wrap boundary if AWS or Azure BYOK is used',
          badge: 'DEK envelope',
          tone: 'neutral',
          detail:
            'Hybrid PQ TLS protects the API call in transit, while the import envelope itself inherits the wrapping key algorithm.',
        },
      ],
    },
  ]
}

export const DatabaseKeyCustodyMap: FC = () => {
  const variants = useMemo(() => buildDatabaseCustodyVariants(), [])
  return (
    <TrustBoundaryMap
      title="Database Key Custody & DEK Protector Boundaries"
      description="Switch views to compare Provider-Managed, BYOK, and HYOK key custody (including plaintext DEK exposure) against symmetric vs RSA DEK protectors across database engines."
      variants={variants}
      variantLabel="Database boundary view"
      note="AES-256 bulk data encryption resists Shor; review both the DEK protector and the TLS/KMIP channel to the key manager."
      source="DatabaseEncryptionPQC module data (BYOK_ARCHITECTURES, DATABASE_PROFILES)"
    />
  )
}

export const PqcByokSequenceVisual: FC = () => {
  const variants = useMemo(() => buildPqcByokVariants(), [])
  return (
    <ProtocolSequenceDiagram
      title="PQC BYOK Migration Path vs Current Cloud Key-Import Reality"
      description="Switch between the design-target ML-KEM + AES-KWP import flow and current cloud provider import wrapping constraints."
      actors={BYOK_ACTORS}
      variants={variants}
      defaultVariantId="design-target-pqc-byok"
      variantLabel="BYOK import flow"
      source="FIPS 203, RFC 9180, AWS KMS / Azure Key Vault / Google Cloud KMS import documentation"
    />
  )
}
