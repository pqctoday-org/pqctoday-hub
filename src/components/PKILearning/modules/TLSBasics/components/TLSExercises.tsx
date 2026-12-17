// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useEmbeddedLearn } from '../../../embeddedLearnContext'
import { Play, BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useTLSStore } from '@/store/tls-learning.store'
import {
  DEFAULT_SERVER_CERT,
  DEFAULT_SERVER_KEY,
  DEFAULT_CLIENT_CERT,
  DEFAULT_CLIENT_KEY,
  DEFAULT_ROOT_CA,
  DEFAULT_MLDSA87_SERVER_CERT,
  DEFAULT_MLDSA87_SERVER_KEY,
  DEFAULT_MLDSA87_CLIENT_CERT,
  DEFAULT_MLDSA87_CLIENT_KEY,
  DEFAULT_MLDSA87_ROOT_CA,
} from '../utils/defaultCertificates'
import * as ExpiredDefaultCerts from '../utils/defaultCertificates-expired'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface TLSExercisesProps {
  onNavigateToSimulate: () => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  apply: () => void
}

export const TLSExercises: React.FC<TLSExercisesProps> = ({ onNavigateToSimulate }) => {
  const { setClientConfig, setServerConfig } = useTLSStore()
  const navigate = useNavigate()
  const embeddedLearn = useEmbeddedLearn()

  const scenarios: Scenario[] = [
    {
      id: 'basic-rsa',
      title: '1. Basic RSA Handshake',
      description:
        'Run a standard TLS 1.3 handshake with RSA-2048 certificates and X25519 key exchange — the baseline configuration used by most websites today.',
      badge: 'Classical',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Record the baseline handshake byte count the simulator reports — you will compare it against every subsequent scenario. Note the RSA signature in the CertificateVerify message.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_CLIENT_CERT,
            keyPem: DEFAULT_CLIENT_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_SERVER_CERT,
            keyPem: DEFAULT_SERVER_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'pqc-certs',
      title: '2. PQC Certificates (ML-DSA-87)',
      description:
        'Switch to ML-DSA-87 post-quantum certificates while keeping classical X25519 key exchange. See how PQC signatures affect handshake overhead.',
      badge: 'PQC Signatures',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'Compare handshake bytes vs Scenario 1. ML-DSA-87 signatures are significantly larger than RSA, increasing the Certificate and CertificateVerify messages.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['mldsa87', 'rsa_pss_rsae_sha256'],
          certificates: {
            certPem: DEFAULT_MLDSA87_CLIENT_CERT,
            keyPem: DEFAULT_MLDSA87_CLIENT_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['mldsa87', 'rsa_pss_rsae_sha256'],
          certificates: {
            certPem: DEFAULT_MLDSA87_SERVER_CERT,
            keyPem: DEFAULT_MLDSA87_SERVER_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'hybrid-kex',
      title: '3. Hybrid Key Exchange',
      description:
        'Use X25519MLKEM768 hybrid key exchange with RSA certificates. This is the combination already deployed in Chrome and Firefox for quantum-safe key agreement.',
      badge: 'Hybrid',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Record the handshake bytes and check the "vs baseline" column in the Comparison Table — this shows the percentage increase from the ML-KEM key share (1,184 B, FIPS 203). The Key Exchange badge will show the hybrid group name. Forward secrecy note: because ML-KEM keys are generated fresh per handshake, compromising the server\'s long-term RSA signing key later cannot decrypt past sessions.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_CLIENT_CERT,
            keyPem: DEFAULT_CLIENT_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_SERVER_CERT,
            keyPem: DEFAULT_SERVER_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'full-pqc',
      title: '4. Full PQC (ML-DSA-87 + ML-KEM-1024)',
      description:
        'Maximum post-quantum configuration: ML-DSA-87 certificates with ML-KEM-1024 key exchange. See the full cost of a quantum-safe TLS connection.',
      badge: 'Full PQC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'This will have the largest handshake overhead. Compare the total bytes with Scenario 1 to quantify the PQC migration cost.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['MLKEM1024'],
          signatureAlgorithms: ['mldsa87'],
          certificates: {
            certPem: DEFAULT_MLDSA87_CLIENT_CERT,
            keyPem: DEFAULT_MLDSA87_CLIENT_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['MLKEM1024'],
          signatureAlgorithms: ['mldsa87'],
          certificates: {
            certPem: DEFAULT_MLDSA87_SERVER_CERT,
            keyPem: DEFAULT_MLDSA87_SERVER_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'mtls',
      title: '5. Mutual TLS (mTLS)',
      description:
        'Enable server-side client certificate verification. Both parties authenticate with certificates, commonly used in API security and zero-trust architectures.',
      badge: 'mTLS',
      badgeColor: 'bg-tertiary/20 text-tertiary border-tertiary/50',
      observe:
        'Watch for the CertificateRequest message from the server, and the client Certificate + CertificateVerify responses. Both cert verification statuses should show "Verified".',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_CLIENT_CERT,
            keyPem: DEFAULT_CLIENT_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_SERVER_CERT,
            keyPem: DEFAULT_SERVER_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
          verifyClient: true,
        })
      },
    },
    {
      id: 'pqc-mtls',
      title: '6. PQC Mutual TLS (ML-DSA-87 + Hybrid)',
      description:
        'The worst-case PQC overhead scenario: mutual authentication with ML-DSA-87 certificates on both sides, combined with X25519MLKEM768 hybrid key exchange.',
      badge: 'Full PQC mTLS',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'Compare total bytes with Scenario 5 (RSA mTLS) — both sides now send large PQC certificates and signatures, roughly doubling the PQC certificate overhead. Record the handshake bytes for the Comparison Table.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['mldsa87'],
          certificates: {
            certPem: DEFAULT_MLDSA87_CLIENT_CERT,
            keyPem: DEFAULT_MLDSA87_CLIENT_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['mldsa87'],
          certificates: {
            certPem: DEFAULT_MLDSA87_SERVER_CERT,
            keyPem: DEFAULT_MLDSA87_SERVER_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
          verifyClient: true,
        })
      },
    },
    {
      id: 'hrr-key-share',
      title: '7. HelloRetryRequest — Missing Key Share',
      description:
        'The client supports both X25519 and X25519MLKEM768 but lists X25519 first, so its ClientHello carries a key share only for X25519. The server supports only X25519MLKEM768. Because the client did list the hybrid group in supported_groups, the server replies with a HelloRetryRequest naming X25519MLKEM768, and the client resends its ClientHello with a hybrid key share.',
      badge: 'HRR',
      badgeColor: 'bg-status-warning/20 text-status-warning border-status-warning/50',
      observe:
        'Look for the "HRR" badge and the 2-RTT indicator in results. The Protocol Log shows two ClientHellos: a small first one (X25519 key share only) and a larger retry carrying the ML-KEM-768 + X25519 key share (in the Hub\'s sample capture the ClientHello was 159 B offering only X25519 and 1,337 B offering only the hybrid group; the simulator\'s own sizes may differ). The negotiated group is X25519MLKEM768. Compare with Scenario 3 (same group, 1-RTT): listing X25519MLKEM768 first on the client removes the retry.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519', 'X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_CLIENT_CERT,
            keyPem: DEFAULT_CLIENT_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_SERVER_CERT,
            keyPem: DEFAULT_SERVER_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'no-common-group',
      title: '8. No Common Group — Handshake Failure',
      description:
        'The client offers only pure ML-KEM-1024; the server supports only the hybrid X25519MLKEM768. These are different group codepoints, so the two sides share no group at all. A HelloRetryRequest cannot fix this — the server can only ask for a group the client listed — so the server aborts with a handshake_failure alert.',
      badge: 'Failure',
      badgeColor: 'bg-status-error/20 text-status-error border-status-error/50',
      observe:
        'The handshake fails with no HRR: the Protocol Log shows one ClientHello, then a fatal handshake_failure alert from the server ("no suitable key share"). A hybrid group does not match a pure ML-KEM or a pure X25519 offer. To fix it, add X25519MLKEM768 to the client groups: listed first it negotiates in 1-RTT; listed after ML-KEM-1024 it triggers an HRR, as in Scenario 7.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['MLKEM1024'],
          signatureAlgorithms: ['mldsa87', 'rsa_pss_rsae_sha256'],
          certificates: {
            certPem: DEFAULT_MLDSA87_CLIENT_CERT,
            keyPem: DEFAULT_MLDSA87_CLIENT_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['mldsa87', 'rsa_pss_rsae_sha256'],
          certificates: {
            certPem: DEFAULT_MLDSA87_SERVER_CERT,
            keyPem: DEFAULT_MLDSA87_SERVER_KEY,
            caPem: DEFAULT_MLDSA87_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'cipher-negotiation',
      title: '9. Cipher Suite Negotiation',
      description:
        'The client offers the four TLS 1.3 cipher suites the simulator supports; the server accepts only TLS_AES_128_GCM_SHA256. Observe which cipher is selected and why. Then swap the scenario to understand server-preference ordering.',
      badge: 'Negotiation',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The negotiated cipher in the result banner should be TLS_AES_128_GCM_SHA256 — the only cipher the server accepts, regardless of client ordering. This shows that the server controls cipher selection in TLS 1.3. To test ordering: add a second cipher to the server (e.g. TLS_AES_256_GCM_SHA384 first) and re-run to see which wins.',
      apply: () => {
        setClientConfig({
          trustSelection: 'sample-default',
          cipherSuites: [
            'TLS_AES_256_GCM_SHA384',
            'TLS_AES_128_GCM_SHA256',
            'TLS_CHACHA20_POLY1305_SHA256',
            'TLS_AES_128_CCM_SHA256',
          ],
          groups: ['X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_CLIENT_CERT,
            keyPem: DEFAULT_CLIENT_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_128_GCM_SHA256'],
          groups: ['X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: DEFAULT_SERVER_CERT,
            keyPem: DEFAULT_SERVER_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
    {
      id: 'expired-cert-rejection',
      title: '10. Expired Certificate Rejection',
      description:
        'Load an archived RSA-2048 server certificate whose notAfter validity window has passed, while trusting the exact Root CA that signed it. See how OpenSSL path validation rejects expired certificates even when the cryptographic signature and issuer chain match.',
      badge: 'Certificate Expiry',
      badgeColor: 'bg-status-error/20 text-status-error border-status-error/50',
      observe:
        'The handshake aborts during certificate verification: the Protocol Log reports "certificate has expired" (X509_V_ERR_CERT_HAS_EXPIRED) and the client sends a fatal certificate_expired alert — distinct from an "unable to get local issuer certificate" trust-anchor mismatch. In production, check upcoming expirations before an outage with: openssl x509 -checkend 2592000 -noout -in server.crt (exits non-zero if the certificate expires within 30 days).',
      apply: () => {
        setClientConfig({
          trustSelection: 'learner-selected',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768', 'X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: ExpiredDefaultCerts.DEFAULT_CLIENT_CERT,
            keyPem: ExpiredDefaultCerts.DEFAULT_CLIENT_KEY,
            caPem: ExpiredDefaultCerts.DEFAULT_ROOT_CA,
          },
        })
        setServerConfig({
          trustSelection: 'learner-selected',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768', 'X25519'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256', 'ecdsa_secp256r1_sha256'],
          certificates: {
            certPem: ExpiredDefaultCerts.DEFAULT_SERVER_CERT,
            keyPem: ExpiredDefaultCerts.DEFAULT_SERVER_KEY,
            caPem: ExpiredDefaultCerts.DEFAULT_ROOT_CA,
          },
          verifyClient: false,
        })
      },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    scenario.apply()
    onNavigateToSimulate()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm mb-4">
          Run these scenarios in order to compare classical, PQC, and hybrid TLS configurations.
          Each exercise pre-configures the simulator — click &quot;Load &amp; Run&quot; to apply the
          settings and switch to the Workshop tab (Step 1: Simulate). Use the Comparison Table to
          track overhead across runs.
        </p>
        {/* E4: Algorithm trade-off reference table */}
        <Expander title="Algorithm trade-off reference (level × size × speed)" compact>
          <div className="mt-3 space-y-3">
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="type-eyebrow bg-muted px-3 py-1.5 text-muted-foreground">
                Signature Algorithms (FIPS 204 / 205)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full type-small">
                  <thead>
                    <tr className="bg-muted/50 text-muted-foreground border-b border-border">
                      <th className="p-2 text-left font-medium">Algorithm</th>
                      <th className="p-2 text-center font-medium">NIST Level</th>
                      <th className="p-2 text-right font-medium">Sig Size</th>
                      <th className="p-2 text-right font-medium">Pub Key</th>
                      <th className="p-2 text-right font-medium">Sign Speed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        alg: 'ML-DSA-44',
                        level: 'L2 (~AES-128)',
                        sig: '2,420 B',
                        pub: '1,312 B',
                        speed: 'Fast',
                      },
                      {
                        alg: 'ML-DSA-65',
                        level: 'L3 (~AES-192)',
                        sig: '3,309 B',
                        pub: '1,952 B',
                        speed: 'Medium',
                      },
                      {
                        alg: 'ML-DSA-87',
                        level: 'L5 (~AES-256)',
                        sig: '4,627 B',
                        pub: '2,592 B',
                        speed: 'Slower',
                      },
                      {
                        alg: 'SLH-DSA-SHA2-128s',
                        level: 'L1',
                        sig: '7,856 B',
                        pub: '32 B',
                        speed: 'Slow (⚠ TLS use not standardized)',
                      },
                      {
                        alg: 'ECDSA P-256',
                        level: 'Classical',
                        sig: '~72 B',
                        pub: '64 B',
                        speed: 'Very fast',
                      },
                      {
                        alg: 'RSA-PSS 2048',
                        level: 'Classical',
                        sig: '256 B',
                        pub: '256 B',
                        speed: 'Fast',
                      },
                    ].map((row, i) => (
                      <tr
                        key={row.alg}
                        className={`border-t border-border ${i % 2 === 0 ? 'bg-card' : 'bg-muted/30'}`}
                      >
                        <td className="p-2 font-mono font-medium">{row.alg}</td>
                        <td className="p-2 text-center text-muted-foreground">{row.level}</td>
                        <td className="p-2 text-right font-mono">{row.sig}</td>
                        <td className="p-2 text-right font-mono">{row.pub}</td>
                        <td className="p-2 text-right text-muted-foreground">{row.speed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="type-eyebrow bg-muted px-3 py-1.5 text-muted-foreground">
                Key Exchange Groups (FIPS 203, RFC 10024 / draft-ietf-tls-mlkem)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full type-small">
                  <thead>
                    <tr className="bg-muted/50 text-muted-foreground border-b border-border">
                      <th className="p-2 text-left font-medium">Group</th>
                      <th className="p-2 text-center font-medium">NIST Level</th>
                      <th className="p-2 text-right font-medium">Key Share (pk + ct)</th>
                      <th className="p-2 text-right font-medium">Deployed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { grp: 'X25519', level: 'Classical', share: '32 + 32 B', dep: 'Universal' },
                      { grp: 'ML-KEM-512', level: 'L1', share: '800 + 768 B', dep: 'Experimental' },
                      {
                        grp: 'ML-KEM-768',
                        level: 'L3',
                        share: '1,184 + 1,088 B',
                        dep: 'Experimental',
                      },
                      {
                        grp: 'ML-KEM-1024',
                        level: 'L5',
                        share: '1,568 + 1,568 B',
                        dep: 'Experimental',
                      },
                      {
                        grp: 'X25519MLKEM768 (hybrid)',
                        level: 'L3',
                        share: '1,216 + 1,120 B',
                        dep: 'Chrome, Firefox',
                      },
                    ].map((row, i) => (
                      <tr
                        key={row.grp}
                        className={`border-t border-border ${i % 2 === 0 ? 'bg-card' : 'bg-muted/30'}`}
                      >
                        <td className="p-2 font-mono font-medium">{row.grp}</td>
                        <td className="p-2 text-center text-muted-foreground">{row.level}</td>
                        <td className="p-2 text-right font-mono">{row.share}</td>
                        <td className="p-2 text-right text-muted-foreground">{row.dep}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Expander>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span className={`type-chip px-2 py-0.5 rounded border ${scenario.badgeColor}`}>
                    {scenario.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => handleLoadAndRun(scenario)}
                className="btn btn-primary flex items-center gap-2 px-4 py-2 shrink-0 max-md:min-h-touch"
              >
                <Play size={14} fill="currentColor" /> Load & Run
              </Button>
            </div>
          </div>
        ))}
      </div>

      {!embeddedLearn && (
        <div className="glass-panel p-6 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen size={24} className="text-primary" />
              <div>
                <h3 className="type-block-title">Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">
                  Take the TLS Basics quiz to test what you&apos;ve learned.
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate('/learn/quiz?category=tls-basics')}
              className="btn btn-secondary flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
            >
              Take Quiz <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
