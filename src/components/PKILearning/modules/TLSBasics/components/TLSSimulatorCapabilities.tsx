// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'

export const TLSSimulatorCapabilities = () => (
  <div className="rounded-xl border border-border bg-card p-4 border-l-4 border-l-primary/50">
    <h3 className="type-block-title mb-2">TLS 1.3 key exchange and authentication</h3>
    <ul className="text-xs text-muted-foreground space-y-2">
      <li>
        <strong>Key exchange.</strong> Try X25519 for a classical baseline, or X25519MLKEM768,
        SecP256r1MLKEM768, or SecP384r1MLKEM1024 for hybrid key agreement (
        <a className="text-primary underline" href="https://www.rfc-editor.org/info/rfc10024">
          RFC 10024
        </a>
        ). Standalone ML-KEM groups are also available.
      </li>
      <li>
        <strong>Sample certificates.</strong> The client and server offer 11 X.509 v3 identities:
        eight classical (RSA-2048, RSA-PSS 2048, RSA-3072, RSA-4096, ECDSA P-256, ECDSA P-384, ECDSA
        P-521, Ed25519) and three post-quantum (ML-DSA-44, ML-DSA-65, ML-DSA-87). They come in both
        3-tier (Root CA → Intermediate CA → Leaf, default) and 2-tier (Root CA → Leaf) chains. The
        peers negotiate a handshake signature independently of the key exchange group.
      </li>
      <li>
        <strong>Composite certificates.</strong> Explore X.509 Composite ML-DSA (
        <a className="text-primary underline" href="https://www.rfc-editor.org/info/rfc10073">
          RFC 10073
        </a>
        ) in the{' '}
        <Link to="/playground/hybrid-certs" className="text-primary underline">
          Hybrid Certificates Playground
        </Link>
        . The{' '}
        <a
          className="text-primary underline"
          href="https://datatracker.ietf.org/doc/draft-ietf-tls-composite-mldsa/"
        >
          TLS working group’s Composite ML-DSA draft
        </a>{' '}
        proposes the handshake signature schemes. Here the simulator runs the RSA and
        single-algorithm ML-DSA identities listed above.
      </li>
    </ul>
  </div>
)
