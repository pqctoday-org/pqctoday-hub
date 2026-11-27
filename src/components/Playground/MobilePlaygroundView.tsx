// SPDX-License-Identifier: AGPL-3.0-only
import { CardGrid, Chip } from '@/components/grammar'
import { FlaskConical, Monitor } from 'lucide-react'

const FEATURES = [
  {
    title: 'ML-KEM Key Encapsulation',
    description:
      'Generate ML-KEM keypairs, encapsulate shared secrets, and decapsulate with FIPS 203.',
  },
  {
    title: 'ML-DSA Digital Signatures',
    description: 'Sign and verify messages using FIPS 204 post-quantum signatures.',
  },
  {
    title: 'AES Symmetric Encryption',
    description: 'Encrypt and decrypt data with AES-GCM and AES-CBC modes.',
  },
  {
    title: 'Hashing & HMAC',
    description: 'Compute SHA-2, SHA-3, and SHAKE digests plus HMAC authentication.',
  },
  {
    title: 'Key Store',
    description: 'Manage generated keys, export public keys, and track cryptographic artifacts.',
  },
  {
    title: 'Operation Logs',
    description: 'Inspect detailed logs of every cryptographic operation performed.',
  },
  {
    title: 'HSM Emulation',
    description:
      'PKCS#11 v3.2 hardware security module with C++ and Rust dual-engine parity testing.',
  },
  {
    title: 'Cryptographic Validation Workbench',
    description:
      'Run selected public NIST ACVP-Server reference samples, published-standard KATs, oracle comparisons and functional round-trips against the WASM crypto backends — each row labelled with its evidence class.',
  },
]

export const MobilePlaygroundView = () => {
  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero */}
      <div className="glass-panel p-6 text-center space-y-3">
        <div className="inline-flex items-center justify-center p-3 rounded-xl bg-secondary/10 border border-secondary/20">
          <FlaskConical size={28} className="text-secondary" />
        </div>
        <h2 className="type-section-title">Interactive Playground</h2>
        <p className="type-body text-muted-foreground">
          This is an information view of the workbench’s capabilities, not an operation result. The
          active workbench shows its selected execution mode; mock outputs are demonstrations. Open
          a desktop-sized screen for its full controls.
        </p>
        <div className="flex items-center justify-center gap-2 pt-2">
          <Monitor size={16} className="text-primary" />
          <span className="type-small font-semibold text-primary-legible">
            Open on desktop for the full experience
          </span>
        </div>
      </div>

      <CardGrid
        title="Desktop workbench capabilities"
        columns={1}
        cards={FEATURES.map((feature) => ({
          id: feature.title,
          title: feature.title,
          body: feature.description,
        }))}
      />

      {/* Tech Stack Note */}
      <div className="glass-panel p-4 space-y-2">
        <h2 className="type-block-title">Implementation references</h2>
        <div className="flex flex-wrap gap-2">
          {['OpenSSL 3.6.3 WASM', 'liboqs', 'PKCS#11 v3.2', 'Web Crypto API'].map((tech) => (
            <Chip key={tech} family="category" word={tech} />
          ))}
        </div>
        <p className="type-small italic text-muted-foreground">
          All cryptographic operations are for educational purposes only.
        </p>
      </div>
    </div>
  )
}
