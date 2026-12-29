// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { Layers, ChevronRight } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  DATABASE_PROFILES,
  ENCRYPTION_LAYER_LABELS,
  getProfilePqcSupport,
  DATABASE_PQC_STATUS_LABELS,
  type EncryptionLayer,
  type DatabaseEncryptionProfile,
} from '../data/databaseConstants'
import { Button } from '@/components/ui/button'
import { TagChip } from '@/components/grammar'

interface LayerInfo {
  id: EncryptionLayer
  label: string
  shortLabel: string
  description: string
  whatItEncrypts: string
  classicalAlgorithm: string
  pqcUpgradePath: string
  depth: string
}

const LAYER_INFO: LayerInfo[] = [
  {
    id: 'application',
    label: 'Application Layer',
    shortLabel: 'Application',
    description: 'Encryption performed by the application before data reaches the database.',
    whatItEncrypts:
      'Individual fields, objects, or payloads — application controls all key material.',
    classicalAlgorithm:
      'AES-256-GCM for the data, with RSA-OAEP key wrapping or ECDH key agreement for the data key.',
    pqcUpgradePath:
      'Replace the RSA-OAEP or ECDH step with key encapsulation using ML-KEM-768 or ML-KEM-1024. Update application crypto library (OpenSSL 3.5+, Bouncy Castle 1.79+). Symmetric AES-256-GCM unchanged.',
    depth: 'Outermost',
  },
  {
    id: 'queryable',
    label: 'Queryable Encryption Layer',
    shortLabel: 'Queryable',
    description:
      'Structured encryption that allows specific query types (equality, range) on encrypted data without full decryption.',
    whatItEncrypts:
      'SQL Server: indexed fields use deterministic encryption; MongoDB: structured encryption that is randomized; non-indexed fields use random encryption.',
    classicalAlgorithm:
      'MongoDB Queryable Encryption (FLE 2.0): search tags + randomized encryption. SQL Server AE: RSA-OAEP (CMK) + AES-256 (CEK).',
    pqcUpgradePath:
      'CMK/DEK wrapping: where it uses RSA (SQL Server Always Encrypted), replace it with ML-KEM-1024 (key store and provider support required). For MongoDB, check what your KMS provider uses. Search tags and tokens use symmetric functions, which are already quantum-safe, so no change is needed. We found no post-quantum standard for range query schemes.',
    depth: 'Upper-middle',
  },
  {
    id: 'column',
    label: 'Column-Level Encryption (CLE)',
    shortLabel: 'Column',
    description:
      'Specific database columns are encrypted individually, enabling granular access control independent of TDE.',
    whatItEncrypts:
      'Sensitive columns (PAN, SSN, PHI) — encrypted with per-column keys (CEK) wrapped by a Column Master Key (CMK).',
    classicalAlgorithm:
      'AES-256-CBC or AES-256-GCM for data. SQL Server Always Encrypted wraps the column encryption key with RSA-OAEP. Oracle TDE column encryption uses a symmetric TDE master key.',
    pqcUpgradePath:
      'This module’s projection, not a Microsoft statement: CMK wrapping algorithm: RSA-OAEP → ML-KEM-1024. Requires CMK rotation which triggers CEK re-wrapping. Data encryption (AES-256) unchanged. Oracle TDE has no RSA wrap to replace at this layer.',
    depth: 'Middle',
  },
  {
    id: 'field',
    label: 'Field-Level Encryption (FLE)',
    shortLabel: 'Field',
    description:
      'Client-side encryption of individual document fields before data is written to the database. The server never sees plaintext.',
    whatItEncrypts:
      'Individual document fields (MongoDB FLE 1.0/2.0) or row cells. Key material managed entirely by the client.',
    classicalAlgorithm:
      'AEAD AES-256-CBC with an HMAC, using a deterministic or a random initialization vector. DEK wrapped by a Customer Master Key; the wrapping method depends on the KMS provider.',
    pqcUpgradePath:
      'Check how your KMS provider wraps DEKs. An RSA wrap needs a post-quantum replacement such as ML-KEM-1024, and the client encryption library must support it.',
    depth: 'Inner',
  },
  {
    id: 'tde',
    label: 'Transparent Data Encryption (TDE)',
    shortLabel: 'TDE',
    description:
      'Database engine encrypts data files, log files, and backups transparently. Application code requires no changes.',
    whatItEncrypts:
      'Entire database files (data pages, log files, backups) at the storage I/O layer. Protects against physical theft.',
    classicalAlgorithm:
      'AES-based encryption of data files (cipher and mode vary by product; for example AES-CBC in pg_tde). The DEK is wrapped by a higher key. In SQL Server TDE that is an RSA certificate or asymmetric key, which needs a post-quantum replacement. Oracle TDE, pg_tde and MongoDB encrypted storage use a symmetric master or principal key there.',
    pqcUpgradePath:
      'A sufficiently strong symmetric data cipher such as AES-256 is not broken by Shor’s algorithm. Review asymmetric key establishment and key wrapping across the database/KMS path. ML-KEM-1024 via an external KMS/HSM is a design proposal unless the named product documents support. Oracle online tablespace rekey and SQL Server DEK regeneration change/re-encrypt data keys; they are not simple protector re-wraps.',
    depth: 'Innermost (storage)',
  },
]

const DB_ITEMS = DATABASE_PROFILES.map((p) => ({ id: p.id, label: p.dbName }))

export const EncryptionLayerMapper: React.FC = () => {
  const [selectedLayer, setSelectedLayer] = useState<EncryptionLayer | null>(null)
  const [selectedDbId, setSelectedDbId] = useState<string>('oracle')

  const selectedDb: DatabaseEncryptionProfile | undefined = DATABASE_PROFILES.find(
    (p) => p.id === selectedDbId
  )

  const handleLayerClick = (layerId: EncryptionLayer) => {
    setSelectedLayer(selectedLayer === layerId ? null : layerId)
  }

  const activeLayerInfo = LAYER_INFO.find((l) => l.id === selectedLayer)

  return (
    <div className="space-y-6">
      {/* Database selector */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground font-medium">Database:</span>
        <FilterDropdown
          items={DB_ITEMS}
          selectedId={selectedDbId}
          onSelect={(id) => {
            if (id !== 'All') setSelectedDbId(id)
          }}
          defaultLabel="Select Database"
          label="Database"
          noContainer
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Layer cake diagram */}
        <div>
          <div className="text-sm font-bold text-foreground mb-3">
            Database Encryption Stack — click a layer to inspect
          </div>
          <div className="space-y-1.5">
            {LAYER_INFO.map((layer) => {
              const isSupported = selectedDb?.encryptionLayers.includes(layer.id)
              const isSelected = selectedLayer === layer.id
              return (
                <Button
                  variant="ghost"
                  key={layer.id}
                  onClick={() => handleLayerClick(layer.id)}
                  className={`max-md:min-h-touch w-full h-auto whitespace-normal text-left px-4 py-3 rounded-lg border transition-all text-sm font-medium flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary'
                      : isSupported
                        ? 'border-border bg-muted/30 hover:bg-muted/60 text-foreground'
                        : 'border-border/40 bg-muted/10 text-muted-foreground opacity-50 cursor-default'
                  }`}
                  disabled={!isSupported}
                >
                  <span className="flex items-center gap-3">
                    <Layers
                      size={16}
                      className={isSelected ? 'text-primary' : 'text-muted-foreground'}
                    />
                    <span>{layer.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {isSupported ? (
                      <TagChip className="px-1.5 py-0.5 rounded bg-status-success/15 text-status-success border border-status-success/30">
                        Supported
                      </TagChip>
                    ) : (
                      <TagChip className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                        Not Available
                      </TagChip>
                    )}
                    {isSelected && <ChevronRight size={14} className="rotate-90 text-primary" />}
                  </span>
                </Button>
              )
            })}
          </div>

          {/* Storage label */}
          <div className="mt-2 text-center">
            <div className="inline-block px-4 py-2 rounded bg-muted text-muted-foreground text-xs border border-border">
              Storage (Disk / Block / Object)
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {activeLayerInfo ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Layers size={18} className="text-primary" />
                  <h3 className="type-block-title">{activeLayerInfo.label}</h3>
                  <TagChip className="px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                    {activeLayerInfo.depth}
                  </TagChip>
                </div>
                <p className="text-sm text-muted-foreground">{activeLayerInfo.description}</p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <div>
                  <div className="text-xs font-bold text-foreground mb-1">What It Encrypts</div>
                  <p className="text-xs text-muted-foreground">{activeLayerInfo.whatItEncrypts}</p>
                </div>

                <div className="border-t border-border pt-3">
                  <div className="text-xs font-bold text-status-error mb-1">
                    Classical Algorithm
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {activeLayerInfo.classicalAlgorithm}
                  </p>
                </div>

                <div className="border-t border-border pt-3">
                  <div className="text-xs font-bold text-primary mb-1">PQC Upgrade Path</div>
                  <p className="text-xs text-muted-foreground">{activeLayerInfo.pqcUpgradePath}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-6 flex flex-col items-center justify-center min-h-[200px] text-center">
              <Layers size={32} className="text-muted-foreground mb-3" />
              <p className="text-muted-foreground text-sm">
                Select a layer from the stack to see details
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Gray layers are not supported by the selected database
              </p>
            </div>
          )}

          {/* Database coverage summary */}
          {selectedDb && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs font-bold text-foreground mb-3">
                {selectedDb.dbName} — Coverage Analysis
              </div>
              <div className="space-y-1.5">
                {LAYER_INFO.map((layer) => {
                  const supported = selectedDb.encryptionLayers.includes(layer.id)
                  return (
                    <div key={layer.id} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {ENCRYPTION_LAYER_LABELS[layer.id]}
                      </span>
                      <span
                        className={`font-bold ${supported ? 'text-status-success' : 'text-muted-foreground'}`}
                      >
                        {supported ? 'Yes' : 'No'}
                      </span>
                    </div>
                  )
                })}
                <div className="border-t border-border pt-2 mt-2 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">PQC Support</span>
                    <span
                      className={`font-bold ${DATABASE_PQC_STATUS_LABELS[getProfilePqcSupport(selectedDb)].className}`}
                    >
                      {DATABASE_PQC_STATUS_LABELS[getProfilePqcSupport(selectedDb)].label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">HSM Integration</span>
                    <span
                      className={`font-bold ${selectedDb.hsmIntegration ? 'text-status-success' : 'text-muted-foreground'}`}
                    >
                      {selectedDb.hsmIntegration ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="pt-1">
                    <div className="type-small text-muted-foreground">
                      FIPS 140 scope (module, certificate, configuration)
                    </div>
                    <div className="type-small text-foreground">{selectedDb.fipsScope}</div>
                  </div>
                  {selectedDb.pqcTimeline && (
                    <div className="pt-1">
                      <div className="type-small text-muted-foreground">PQC Timeline</div>
                      <div className="type-small text-primary">{selectedDb.pqcTimeline}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
