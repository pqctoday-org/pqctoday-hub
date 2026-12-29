// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React, { useState } from 'react'
import {
  Layers,
  KeyRound,
  ArrowRightLeft,
  Search,
  BookOpen,
  ArrowRight,
  HardDrive,
  RefreshCw,
  Lock,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection } from '@/components/PKILearning/common/LearnSection'
import { RoleButton } from '@/components/grammar'

interface DatabaseEncryptionIntroductionProps {
  onNavigateToWorkshop: () => void
}

// ─── Data-at-Rest Strategy Chooser (Applied Quantum §5.6) ────────────────────
// Maps three data-at-rest characteristics to one of four strategies:
// re-encrypt (rewrite ciphertext under PQC), key-wrap (re-wrap the DEK with an
// ML-KEM KEK, leaving bulk ciphertext in place), crypto-shred (destroy keys to
// render data unreadable) or accept and monitor. The framework's fifth, deleting
// data, is mentioned in the text. Pure UI; no persistence, fully keyboard-driven.

type AtRestStrategy = 'reencrypt' | 'keywrap' | 'cryptoshred' | 'accept'

const AT_REST_STRATEGIES: Record<
  AtRestStrategy,
  { label: string; how: string; icon: React.ReactNode; accent: string }
> = {
  reencrypt: {
    label: 'Re-encrypt in place',
    how: 'Decrypt and re-encrypt the bulk data under a PQC-wrapped key. Highest cost; required when the ciphertext itself must become quantum-safe.',
    icon: <RefreshCw size={16} className="text-status-warning" />,
    accent: 'border-status-warning/30 bg-status-warning/5',
  },
  keywrap: {
    label: 'PQC key-wrap (re-wrap the DEK)',
    how: 'Leave bulk ciphertext as-is; re-wrap the data-encryption key with an ML-KEM key-encryption key. Cheapest quantum-safe path when the symmetric layer already meets your policy.',
    icon: <KeyRound size={16} className="text-primary" />,
    accent: 'border-primary/30 bg-primary/5',
  },
  cryptoshred: {
    label: 'Crypto-shred',
    how: 'Destroy the keys so the data can no longer be read. Only for data with no business use and no duty to stay readable, and only if no key copy survives.',
    icon: <Lock size={16} className="text-destructive" />,
    accent: 'border-destructive/30 bg-destructive/5',
  },
  accept: {
    label: 'Accept and monitor',
    how: 'For low-sensitivity or short-lived data where migrating costs more than the risk. Record the decision and set a trigger to review it.',
    icon: <BookOpen size={16} className="text-muted-foreground" />,
    accent: 'border-border bg-muted/40',
  },
}

const DataAtRestStrategyChooser: React.FC = () => {
  const [retention, setRetention] = useState<'short' | 'long'>('long')
  const [symmetric, setSymmetric] = useState<'aes256' | 'weak'>('aes256')
  const [value, setValue] = useState<'active' | 'eol' | 'low'>('active')

  // Decision tree (Applied Quantum §5.6):
  //  - end of use, no retention duty → crypto-shred
  //  - low value → accept and record the risk
  //  - symmetric layer below policy OR ciphertext itself must change → re-encrypt
  //  - otherwise (meets policy, still in use) → key-wrap is the cheapest safe path
  // `retention` sharpens the urgency message but, with a strong symmetric layer,
  // key-wrap is the cheapest safe path regardless of lifetime.
  let strategy: AtRestStrategy
  if (value === 'eol') {
    strategy = 'cryptoshred'
  } else if (value === 'low') {
    strategy = 'accept'
  } else if (symmetric === 'weak') {
    strategy = 'reencrypt'
  } else {
    strategy = 'keywrap'
  }

  // eslint-disable-next-line security/detect-object-injection -- `strategy` is a typed union
  const rec = AT_REST_STRATEGIES[strategy]

  const choiceRow = (
    label: string,
    options: { id: string; label: string; active: boolean; onClick: () => void }[]
  ) => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground w-44 shrink-0">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <RoleButton
            emphasis="primary"
            key={o.id}
            dense
            onClick={o.onClick}
            aria-pressed={o.active}
          >
            {o.label}
          </RoleButton>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <p>
        Not all data-at-rest needs the same treatment. Describe the dataset and this chooser
        recommends a migration strategy. It simplifies a framework with five strategies: re-encrypt,
        key-wrap, crypto-shred (destroy the keys so the data can no longer be read), delete, and
        accept and monitor. If you may delete the data outright, do that.
      </p>

      <div className="space-y-3 p-4 rounded-lg bg-muted/40 border border-border">
        {choiceRow('Secrecy lifetime', [
          {
            id: 'short',
            label: 'Short (<1 yr)',
            active: retention === 'short',
            onClick: () => setRetention('short'),
          },
          {
            id: 'long',
            label: 'Long (years / HNDL-exposed)',
            active: retention === 'long',
            onClick: () => setRetention('long'),
          },
        ])}
        {choiceRow('Symmetric layer', [
          {
            id: 'aes256',
            label: 'Meets policy (e.g. AES-256)',
            active: symmetric === 'aes256',
            onClick: () => setSymmetric('aes256'),
          },
          {
            id: 'weak',
            label: 'Below your policy minimum',
            active: symmetric === 'weak',
            onClick: () => setSymmetric('weak'),
          },
        ])}
        {choiceRow('Data value', [
          {
            id: 'active',
            label: 'Active / in use',
            active: value === 'active',
            onClick: () => setValue('active'),
          },
          {
            id: 'eol',
            label: 'End of use, no retention duty',
            active: value === 'eol',
            onClick: () => setValue('eol'),
          },
          {
            id: 'low',
            label: 'Low value',
            active: value === 'low',
            onClick: () => setValue('low'),
          },
        ])}
      </div>

      <div className={`rounded-lg p-4 border ${rec.accent}`} role="status" aria-live="polite">
        <div className="flex items-center gap-2 mb-1">
          {rec.icon}
          <span className="text-sm font-bold text-foreground">Recommended: {rec.label}</span>
        </div>
        <p className="text-xs text-muted-foreground">{rec.how}</p>
        <p className="text-xs text-muted-foreground mt-2">
          {retention === 'long'
            ? 'Long secrecy lifetime: data stays exposed to harvest-now-decrypt-later, so plan this sooner.'
            : 'Short secrecy lifetime: the data may lose its value before a quantum attack is practical, so this can follow longer-lived data.'}
        </p>
      </div>

      <p className="type-small text-muted-foreground">
        CNSA 2.0 systems require AES-256; NIST rates AES-128 as security category 1. Neither
        re-wrapping nor re-encrypting protects a copy an adversary has already taken. Source:
        Applied Quantum PQC Migration Framework §5.6 (Data-at-rest strategy).
      </p>
    </div>
  )
}

export const DatabaseEncryptionIntroduction: React.FC<DatabaseEncryptionIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  return (
    <div className="space-y-8 w-full">
      {/* Section 1 */}
      <LearnSection
        sectionId="encryption-layers"
        icon={<Layers size={24} className="text-primary" />}
        title="Encryption Layers: TDE, CLE, Field-Level, Queryable"
        defaultOpen
      >
        <p>
          Database encryption is not a single switch &mdash; it is a layered architecture. Each
          layer addresses a different threat model. From innermost to outermost:
        </p>

        <div className="space-y-3">
          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              1. Transparent Data Encryption (TDE) &mdash; Innermost
            </div>
            <p>
              <InlineTooltip term="TDE">TDE</InlineTooltip> encrypts database files on disk (data
              pages, log files, backups). Supported ciphers vary by database engine and
              configuration; AES-256 is one common option. TDE protects against physical theft of
              storage media or backup exfiltration &mdash; but provides{' '}
              <strong>no protection against a privileged DBA</strong> who has direct database
              access. The database engine decrypts data transparently on read.
            </p>
            <div className="mt-2 text-xs bg-background rounded p-3 border border-border font-mono">
              Threat covered: stolen backup tapes, cloud storage files copied without the keys,
              decommissioned disks
              <br />
              Threat NOT covered: DBA with SELECT privilege, memory scraping, SQL injection
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              2. Column-Level Encryption (CLE) &mdash; Middle Layer
            </div>
            <p>
              <InlineTooltip term="CLE">CLE</InlineTooltip> encrypts specific columns (PAN, SSN,
              date-of-birth) using per-column keys. In{' '}
              <InlineTooltip term="Always Encrypted">Always Encrypted</InlineTooltip> (SQL Server),
              the Column Master Key (CMK) lives in Azure Key Vault or an HSM &mdash; the database
              engine never sees the plaintext CMK, only the Column Encryption Key (CEK) wrapped by
              it. A DBA without access to those keys sees only ciphertext. Where the database server
              itself holds the keys, as in Oracle TDE column encryption, column encryption does not
              hide the data from a DBA who is authorized to query it.
            </p>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              3. Field-Level Encryption (FLE) &mdash; Application-Controlled
            </div>
            <p>
              FLE encrypts document fields client-side before data reaches the database wire. The
              database stores encrypted fields and key-vault records; data keys are wrapped by a
              customer master key managed through a local key or supported KMS provider. The
              database server does not receive the field plaintext, while query capabilities depend
              on the selected FLE or Queryable Encryption mode.
            </p>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              4. Queryable Encryption &mdash; Structured Encryption
            </div>
            <p>
              <InlineTooltip term="Queryable Encryption">Queryable Encryption</InlineTooltip>{' '}
              (MongoDB FLE 2.0, SQL Server{' '}
              <InlineTooltip term="Always Encrypted">Always Encrypted</InlineTooltip> with secure
              enclaves) allows specific query types (equality, range) to execute on encrypted data
              without full decryption. MongoDB uses structured encryption over fully randomized
              ciphertext for both equality and range queries. SQL Server uses secure enclaves
              (virtualization-based security, VBS; Azure SQL Database also offers Intel SGX until 31
              October 2027) to execute queries on plaintext inside a trusted execution environment.
            </p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="text-xs font-bold text-foreground mb-2">
            PQC Impact on Encryption Layers
          </div>
          <p className="text-xs text-muted-foreground">
            Shor&apos;s algorithm does not break AES. Grover&apos;s algorithm can reduce the
            effective key-search strength, so AES-256 retains a 128-bit margin; the exact data
            cipher still depends on the database engine and configuration.
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="text-xs font-bold text-foreground mb-2">
            Which key protects the data key?
          </div>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>
              &bull; <strong>SQL Server TDE:</strong> a certificate or an asymmetric key in an
              external key module. Both use RSA, so a large quantum computer could break this layer.
              Azure SQL Database can also use an AES key in Azure Key Vault Premium or Managed HSM.
              Microsoft recommends AES-256 for new protectors.
            </li>
            <li>
              &bull; <strong>SQL Server Always Encrypted:</strong> an RSA column master key
              (RSA-OAEP). Exposed in the same way.
            </li>
            <li>
              &bull; <strong>Oracle TDE:</strong> a symmetric TDE master key, for tablespaces and
              columns. Oracle AI Database 26ai no longer supports public key (PKI) keys for TDE; on
              an older release, check that none is in use.
            </li>
            <li>
              &bull; <strong>PostgreSQL pg_tde:</strong> a principal key that encrypts the internal
              keys with AES-GCM.
            </li>
            <li>
              &bull; <strong>MongoDB encrypted storage:</strong> a symmetric master key encrypts the
              database keys.
            </li>
            <li>
              &bull; <strong>MongoDB field and Queryable Encryption:</strong> depends on the key
              management provider you choose.
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-2">
            A symmetric key at this layer does not finish the job: still check the public-key
            cryptography on the connections to the database and the key manager.
          </p>
        </div>
        <SectionQuestions section="encryption-layers" />
      </LearnSection>

      {/* Section 2 */}
      <LearnSection
        sectionId="byok-hyok"
        icon={<KeyRound size={24} className="text-primary" />}
        title="BYOK, HYOK, and External PQC Key Managers"
      >
        <p>
          Key ownership architecture determines who can access plaintext key material &mdash; and
          therefore who can decrypt your database. Three models exist, differing in who holds the
          key and who can revoke it:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-status-error/5 rounded-lg p-4 border border-status-error/20">
            <div className="text-xs font-bold text-status-error mb-2">
              Provider-Managed (Least Customer Control)
            </div>
            <p className="text-xs text-muted-foreground">
              The provider manages the keys for this example. Customers still need to confirm the
              service&apos;s PQC support, migration controls, import options and release schedule;
              they can also assess a different key-custody design or service.
            </p>
          </div>
          <div className="bg-status-warning/5 rounded-lg p-4 border border-status-warning/20">
            <div className="text-xs font-bold text-status-warning mb-2">
              <InlineTooltip term="BYOK">BYOK</InlineTooltip> (Bring Your Own Key)
            </div>
            <p className="text-xs text-muted-foreground">
              In this example, the customer generates key material in an on-prem HSM and imports it
              into a cloud KMS. ML-KEM import wrapping is a design target, not a generally available
              cloud-KMS capability; the service must support the required import format. AWS KMS
              offers ML-KEM key specifications, but its import wrapping keys are RSA (SM2 in the
              China Regions). Google Cloud KMS offers ML-KEM and X-Wing key import in Preview, for
              software keys only, using HPKE. Check each service&apos;s documentation before
              planning this flow.
            </p>
          </div>
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <div className="text-xs font-bold text-primary mb-2">
              <InlineTooltip term="HYOK">HYOK</InlineTooltip> (Hold Your Own Key)
            </div>
            <p className="text-xs text-muted-foreground">
              Customer key never leaves on-prem infrastructure. Cloud receives the plaintext{' '}
              <InlineTooltip term="DEK">DEK</InlineTooltip> after the on-premises unwrap. HYOK with
              a Thales Luna HSM (firmware 7.9 or later) or a Utimaco u.trust Se-Series HSM with the
              Quantum Protect package can host ML-KEM keys after a firmware or package upgrade;
              confirm the parameter set (ML-KEM-1024), PKCS#11 v3.2 support and FIPS 140-3
              validation status with the vendor.
            </p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="text-xs font-bold text-foreground mb-2">PQC BYOK Migration Path</div>
          <div className="space-y-2 text-center font-mono text-xs">
            <div className="p-2 rounded bg-muted border border-border text-foreground">
              Cloud KMS provides ML-KEM public encapsulation key (ek); Customer generates 256-bit
              customer master key (CMK) on-prem
            </div>
            <div className="text-muted-foreground">&darr;</div>
            <div className="p-2 rounded bg-primary/10 border border-primary/20 text-primary">
              Run ML-KEM.Encaps(ek) &rarr; shared_secret + KEM ciphertext
            </div>
            <div className="text-muted-foreground">&darr;</div>
            <div className="p-2 rounded bg-muted border border-border text-foreground">
              Wrap 256-bit CMK with shared_secret (AES-KWP); Upload KEM ciphertext + wrapped CMK
            </div>
            <div className="text-muted-foreground">&darr;</div>
            <div className="p-2 rounded bg-muted/50 border border-border text-foreground">
              Cloud KMS: decapsulates to recover shared_secret, unwraps CMK, uses it for DEKs
            </div>
          </div>
        </div>

        <p>
          HYOK with on-prem <InlineTooltip term="CMK">CMK</InlineTooltip> custody is one design for
          keeping key custody under your own control; it is not named as a requirement. DORA&apos;s
          ICT risk-management technical standard (Commission Delegated Regulation (EU) 2024/1774)
          requires financial entities to have a policy on encryption and cryptographic controls that
          covers &ldquo;the cryptographic key management referred to in Article 7, laying down rules
          on the correct use, protection, and lifecycle of cryptographic keys&rdquo;, and Article 7
          requires controls to protect keys through their whole lifecycle. How long RSA-2048 wrapped
          CMKs stay exposed to harvest-now-decrypt-later depends on how long the wrapped data must
          stay confidential; this module gives no figure. A database whose HYOK HSM supports
          ML-KEM-1024 can move its key wrapping to ML-KEM once that HSM is upgraded and the database
          or key manager integration accepts it.
        </p>
        <SectionQuestions section="byok-hyok" />
      </LearnSection>

      {/* Section 3 */}
      <LearnSection
        sectionId="online-migration"
        icon={<ArrowRightLeft size={24} className="text-primary" />}
        title="Online vs Offline Migration, Performance Overhead"
      >
        <p>
          For data at rest, a sufficiently strong symmetric cipher such as AES-256 is not broken by
          Shor&apos;s algorithm. A PQC migration must also review asymmetric key wrapping and key
          management links. Distinguish changing a key protector from changing a database data
          encryption key: the Oracle and SQL Server commands below can rewrite or re-encrypt data,
          while MongoDB&apos;s field-key rewrap operation changes the wrapping key. Online-capable
          commands do not guarantee zero workload impact or availability for every engine and
          version; test the exact operation and recovery plan.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-status-success/5 rounded-lg p-4 border border-status-success/20">
            <div className="text-xs font-bold text-status-success mb-2">
              Online-Capable Key Rotation Examples (Different Scopes)
            </div>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                &bull; Oracle:{' '}
                <code className="bg-muted px-1 rounded">
                  ALTER TABLESPACE ... ENCRYPTION ONLINE REKEY
                </code>
              </li>
              <li>
                &bull; SQL Server:{' '}
                <code className="bg-muted px-1 rounded">
                  ALTER DATABASE ENCRYPTION KEY REGENERATE WITH ALGORITHM = AES_256
                </code>
              </li>
              <li>
                &bull; MongoDB Enterprise KMIP master-key rotation:{' '}
                <code className="bg-muted px-1 rounded">security.kmip.rotateMasterKey</code>{' '}
                re-encrypts the internal keystore; database keys stay unchanged. The mongod process
                exits when the rotation completes and must be restarted, so rotate a replica set one
                member at a time. For client-side encrypted fields,{' '}
                <code className="bg-muted px-1 rounded">KeyVault.rewrapManyDataKey</code> re-wraps
                data keys under a new customer master key.
              </li>
              <li>
                &bull; Oracle&apos;s ONLINE conversion builds replacement datafiles and needs free
                space; SQL Server&apos;s encryption operations have workload and operation
                restrictions. Validate availability on the engine/version you run.
              </li>
              <li>
                &bull; Sample assumption: CPU overhead of 5&ndash;15% during the re-encryption
                window
              </li>
            </ul>
          </div>
          <div className="bg-status-warning/5 rounded-lg p-4 border border-status-warning/20">
            <div className="text-xs font-bold text-status-warning mb-2">Offline Migration</div>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                &bull; PostgreSQL pg_tde: converting existing tables rewrites them under an
                exclusive lock
              </li>
              <li>
                &bull; MySQL InnoDB: encrypting existing file-per-table tables needs ALTER TABLE for
                each one and rebuilds it; rotating the master key (ALTER INSTANCE ROTATE INNODB
                MASTER KEY) re-encrypts only the tablespace keys and supports concurrent DML
              </li>
              <li>
                &bull; Sample assumption: a maintenance window of 2&ndash;8 hours for a 1TB database
              </li>
              <li>&bull; Rollback by restoring old backup if failure occurs</li>
            </ul>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="text-xs font-bold text-foreground mb-3">
            Key Size Overhead: RSA vs ML-KEM
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-1.5 px-2 text-muted-foreground font-medium">
                    Algorithm
                  </th>
                  <th className="text-right py-1.5 px-2 text-muted-foreground font-medium">
                    Encoded Key / Share
                  </th>
                  <th className="text-right py-1.5 px-2 text-muted-foreground font-medium">
                    Ciphertext / Output
                  </th>
                  <th className="text-left py-1.5 px-2 text-muted-foreground font-medium">
                    Use Case
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    alg: 'RSA-2048',
                    pub: '256 B modulus',
                    ct: '256 B',
                    use: 'Example RSA-2048 encoding',
                    color: 'text-status-error',
                  },
                  {
                    alg: 'ECDH P-256',
                    pub: '65 B',
                    ct: '—',
                    use: '65 B uncompressed SEC1 point',
                    color: 'text-status-error',
                  },
                  {
                    alg: 'ML-KEM-768',
                    pub: '1,184 B',
                    ct: '1,088 B',
                    use: 'NIST default parameter set',
                    color: 'text-primary',
                  },
                  {
                    alg: 'ML-KEM-1024',
                    pub: '1,568 B',
                    ct: '1,568 B',
                    use: 'CNSA 2.0 profile',
                    color: 'text-primary',
                  },
                ].map((row) => (
                  <tr key={row.alg} className="border-b border-border/50">
                    <td className={`py-1.5 px-2 font-mono font-bold ${row.color}`}>{row.alg}</td>
                    <td className="py-1.5 px-2 text-right text-foreground">{row.pub}</td>
                    <td className="py-1.5 px-2 text-right text-foreground">{row.ct}</td>
                    <td className="py-1.5 px-2 text-muted-foreground">{row.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="type-small text-muted-foreground mt-2">
            Sizes are algorithm encodings, not complete serialized keys or certificates; ECDH
            produces a shared secret, not a ciphertext. Under this module&apos;s proposed per-DEK
            ML-KEM wrapping design, each stored ML-KEM-1024 ciphertext is 1,568 B; total metadata
            growth depends on the number of wrapped keys and the format. This is not a current
            database-engine command or a measured storage estimate.
          </p>
        </div>

        <p>
          Data-file ciphers and modes depend on the engine and its configuration. A protector change
          does not inherently change the data cipher, but performance and metadata effects depend on
          the implementation; measure them with the target database and workload.
        </p>
        <SectionQuestions section="online-migration" />
      </LearnSection>

      {/* Section 4 */}
      <LearnSection
        sectionId="queryable-pqc"
        icon={<Search size={24} className="text-primary" />}
        title="Queryable Encryption Patterns with PQC"
      >
        <p>
          Standard encryption prevents queries on ciphertext &mdash; you cannot{' '}
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded border border-border">
            WHERE encrypted_ssn = :value
          </code>{' '}
          if the field is randomly encrypted. Queryable encryption solves this by using structured
          encryption schemes that preserve query semantics while hiding plaintext values from the
          server.
        </p>

        <div className="space-y-3">
          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              MongoDB FLE 2.0: Queryable Encryption Indexes
            </div>
            <p className="text-xs text-muted-foreground">
              For equality queries, Queryable Encryption (FLE 2.0) stores cryptographic search tags
              in the document beside fully randomized ciphertext, so equal values do not produce
              equal stored values. The server matches the tags without seeing plaintext. For range
              queries, a structured encryption scheme over fully randomized ciphertext is used for
              the index &mdash; the server matches encrypted index tokens without learning plaintext
              order.
            </p>
            <div className="mt-2 type-code bg-background rounded p-2 border border-border font-mono text-muted-foreground">
              PQC Impact: the search tags and range indexes use symmetric primitives (quantum-safe).
              How data keys are wrapped depends on the KMS provider; an RSA wrap needs a replacement
              such as ML-KEM-1024 (this module&apos;s projection, not a MongoDB statement).
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-4 border border-border">
            <div className="text-xs font-bold text-foreground mb-2">
              SQL Server <InlineTooltip term="Always Encrypted">Always Encrypted</InlineTooltip>{' '}
              with Enclaves
            </div>
            <p className="text-xs text-muted-foreground">
              Secure enclaves (VBS; also Intel SGX in Azure SQL Database until 31 October 2027)
              execute a defined set of operations on plaintext decrypted inside the enclave:
              comparisons, range queries, LIKE pattern matching, DISTINCT, joins and, in SQL Server
              2022 and Azure SQL, ORDER BY and GROUP BY on randomized-encryption columns. The
              database engine never sees plaintext outside the enclave boundary.
            </p>
          </div>

          <div className="bg-status-warning/5 rounded-lg p-4 border border-status-warning/20">
            <div className="text-xs font-bold text-status-warning mb-2">
              PQC Challenge for{' '}
              <InlineTooltip term="Queryable Encryption">Queryable Encryption</InlineTooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              In this module's reading, equality queries are straightforward to make PQC-safe:
              search tags and tokens built from symmetric functions are quantum-safe, and DEK
              wrapping upgrades are independent. Range queries also rest on symmetric primitives,
              but structured encryption range schemes (MongoDB uses fully randomized ciphertext, not
              order-preserving encryption) are not standardized. This module cites no standard or
              date for PQC-compatible queryable encryption.
            </p>
          </div>
        </div>
        <SectionQuestions section="queryable-pqc" />
      </LearnSection>

      {/* Section 5 */}
      <LearnSection
        sectionId="compliance"
        icon={<BookOpen size={24} className="text-primary" />}
        title="GDPR, HIPAA, and Regulatory Requirements"
      >
        <p>
          Several regulatory frameworks require protection of sensitive data. GDPR Article 32(1)
          lists &ldquo;the state of the art&rdquo; among the factors for choosing appropriate
          technical and organizational measures, and DORA&apos;s technical standard requires
          provisions for &ldquo;updating or changing, where necessary, the cryptographic technology
          on the basis of developments in cryptanalysis&rdquo;; neither names a post-quantum
          algorithm or a date.
        </p>

        <div className="space-y-3">
          {[
            {
              framework: 'GDPR Art. 32',
              requirement: '"State of the art" technical measures for personal data.',
              pqcNote:
                'GDPR Article 32(1) names the state of the art among the factors and prescribes no algorithm or date. HYOK architecture keeps customer keys on-prem, so the cloud provider does not hold the key. This module advises that databases retaining PII beyond 2030 prioritize ML-KEM DEK wrapping.',
              color: 'border-primary/30 bg-primary/5',
              labelColor: 'text-primary',
            },
            {
              framework: 'HIPAA § 164.312',
              requirement: 'Encryption and decryption of ePHI at rest.',
              pqcNote:
                'Prioritize ePHI datasets whose confidentiality requirements extend for decades; retention periods vary by record type and jurisdiction. HIPAA’s Security Rule requires a risk analysis and treats encryption as an addressable implementation specification, which means you must assess whether it is reasonable and appropriate, not that it is optional. It names no PQC algorithm. Apply federal NSS requirements only where the system is in scope.',
              color: 'border-status-warning/30 bg-status-warning/5',
              labelColor: 'text-status-warning',
            },
            {
              framework: 'DORA Art. 9',
              requirement:
                'Policy on encryption and cryptographic controls, including key management (RTS 2024/1774 Articles 6 and 7).',
              pqcNote:
                'DORA applies from 17 January 2025. Its technical standard (2024/1774) requires a policy on encryption and cryptographic controls, with provisions for updating or changing, where necessary, the cryptographic technology on the basis of developments in cryptanalysis (Article 6), and key-lifecycle controls (Article 7). It names no algorithm and does not name HYOK; this module advises a PQC-capable HSM for financial databases as its own recommendation.',
              color: 'border-status-warning/30 bg-status-warning/5',
              labelColor: 'text-status-warning',
            },
            {
              framework: 'CNSSP 15 / CNSA 2.0',
              requirement:
                'CNSA 2.0 algorithms for NSS by 31 December 2031 unless otherwise noted.',
              pqcNote:
                'For in-scope National Security Systems, new acquisitions must be CNSA 2.0-compliant from 1 January 2027 unless otherwise noted, and equipment and services that cannot support CNSA 2.0 must be phased out by 31 December 2030 unless excepted. CNSA 2.0 specifies ML-KEM-1024 for key establishment, but the applicable architecture and validation policy determine how a database wraps DEKs and whether an HSM or HYOK design is required.',
              color: 'border-status-error/30 bg-status-error/5',
              labelColor: 'text-status-error',
            },
            {
              framework:
                'NIST IR 8547 (Final, Oct 2026) & U.S. Federal PQC (EO 14412 / OMB M-26-15)',
              requirement:
                'Deprecate quantum-vulnerable public-key algorithms after 2030 and disallow them after 2035. Federal agencies must use validated cryptographic modules (FIPS 140-3 for new systems).',
              pqcNote:
                'NIST IR 8547 (finalized October 2026) establishes the transition schedule for classical RSA/ECC key establishment and signatures, while EO 14412 and OMB M-26-15 drive civilian federal agency PQC migration planning and procurement. Because FIPS 140-2 certificates moved to the CMVP Historical List in September 2026, verify that any database KMS or HSM target carries an active FIPS 140-3 validation.',
              color: 'border-primary/30 bg-primary/5',
              labelColor: 'text-primary',
            },
          ].map((item) => (
            <div key={item.framework} className={`rounded-lg p-4 border ${item.color}`}>
              <div className={`text-xs font-bold mb-1 ${item.labelColor}`}>{item.framework}</div>
              <div className="text-xs text-foreground mb-2">{item.requirement}</div>
              <div className="text-xs text-muted-foreground">{item.pqcNote}</div>
            </div>
          ))}
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="text-xs font-bold text-foreground mb-2">
            HNDL Risk Window for Databases
          </div>
          <p className="text-xs text-muted-foreground">
            Exposure depends on how long the data must stay confidential, not on how long it is
            retained: a database with RSA-2048 wrapped DEKs and records that must stay confidential
            for 15 years has up to 15 years of exposure. If a cryptographically relevant quantum
            computer (CRQC) arrives in 2030, data collected today could be decrypted by 2030 via
            harvested ciphertext. Using <InlineTooltip term="BYOK">BYOK</InlineTooltip> or{' '}
            <InlineTooltip term="HYOK">HYOK</InlineTooltip> with ML-KEM wrapping protects keys
            wrapped from now on; ciphertext and old key envelopes that an adversary has already
            taken remain exposed, and re-encrypting the data protects only the copies the adversary
            has not yet taken.
          </p>
        </div>
        <SectionQuestions section="compliance" />
      </LearnSection>

      {/* Data-at-Rest Strategy Chooser (Applied Quantum §5.6) */}
      <LearnSection
        sectionId="data-at-rest-strategy-chooser"
        icon={<HardDrive size={24} className="text-primary" />}
        title="Lab: Data-at-Rest Strategy Chooser"
      >
        <DataAtRestStrategyChooser />
        <SectionQuestions section="data-at-rest-strategy-chooser" />
      </LearnSection>

      {/* CTA */}
      <div className="text-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToWorkshop}
          className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
        >
          Start Workshop <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Map encryption layers, plan TDE migration, design BYOK architecture, and assess your fleet
          readiness.
        </p>
      </div>

      <ReadingCompleteButton />
    </div>
  )
}
