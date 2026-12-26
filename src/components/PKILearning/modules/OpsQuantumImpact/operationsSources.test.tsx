// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TLSConfigGenerator } from '../TLSBasics/components/TLSConfigGenerator'
import { OPS_GUIDE_DATA } from './data'

vi.mock('@/components/PKILearning/common/OpsConfigGenerator', () => ({
  OpsConfigGenerator: ({
    generateConfig,
  }: {
    generateConfig: (values: Record<string, string>) => string
  }) => (
    <pre data-testid="maintained-tls-config">
      {generateConfig({ serverType: 'nginx', tlsMode: 'hybrid' })}
    </pre>
  ),
}))
vi.mock('@/components/PKILearning/common/KatValidationPanel', () => ({
  KatValidationPanel: () => null,
}))

// Fixed module source beside this test; not a learner-controlled filename.
// eslint-disable-next-line security/detect-non-literal-fs-filename
const summary = fs.readFileSync(path.resolve(__dirname, 'rag-summary.md'), 'utf8')
const concept = (title: string) =>
  summary.split('\n').find((line) => line.startsWith(`- **${title}**`))!

describe('Ops source-backed operational controls', () => {
  it('states current tool support for post-quantum keys and limits', () => {
    const vpnSsh = concept('VPN/SSH Algorithm Negotiation Changes')
    expect(vpnSsh).toContain('hybrid `ssh-mldsa44-ed25519` (it has no ML-DSA-only host key)')
    expect(vpnSsh).toContain('sntrup761x25519-sha512@openssh.com')
    expect(vpnSsh).not.toContain('kernel modules')
    const config = concept('Config Management PQC Defaults')
    expect(config).toContain('customer_master_key_spec = "ML_DSA_44"')
    expect(config).toContain('community.crypto 3.3.0 or later')
    expect(concept('ACME/EST for PQC Certs')).toContain(
      'behind the `MLDSAPrivateKeys` feature gate'
    )
    expect(summary).not.toContain('no PQC values yet')
    expect(summary).not.toContain('not yet available in cert-manager')
    expect(summary).not.toContain('8 KB → 32 KB')
    expect(summary).not.toContain('is the preferred enrollment protocol')
    const vendors = OPS_GUIDE_DATA.quickWins.find((win) => win.id === 'qw-vpn-vendor')!
    expect(vendors.description).toContain('Cisco has published a Secure Firewall PQC roadmap')
    expect(vendors.description).not.toContain('Fortinet have published')
  })

  it('keeps the maintained nginx hybrid group/fallback and configures TLS 1.3 suites separately', () => {
    render(<TLSConfigGenerator />)
    const maintained = screen.getByTestId('maintained-tls-config').textContent!
    const passage = concept('Config Management PQC Defaults')
    const groups = 'ssl_conf_command Groups X25519MLKEM768:X25519:P-256;'
    expect(maintained).toContain(groups)
    expect(passage).toContain(groups)
    expect(passage).toContain(
      'ssl_conf_command Ciphersuites TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256;'
    )
    expect(passage).not.toContain('ssl_ciphers TLS_AES_')
    expect(passage).toContain('explicit classical fallback')
    expect(passage).toContain('Certificate signatures are configured separately')
    expect(summary).toContain('-ciphersuites TLS_AES_256_GCM_SHA384 -groups X25519MLKEM768')
    expect(summary).toContain('Repeat with `-groups X25519`')
    expect(summary).toContain('a TLS group is not a cipher suite')
    expect(summary).toContain('does not run nginx')
    expect(summary).toContain('](/learn/tls-basics?tab=exercises)')
    expect(summary).not.toContain('](/learn/tls-basics?tab=workshop)')
    expect(screen.getByText('ssl_conf_command Ciphersuites')).toBeInTheDocument()
    expect(screen.queryByText('ssl_ciphersuites')).not.toBeInTheDocument()
  })

  it('distinguishes unchanged cipher suites from group fallback and counts complete hybrid shares', () => {
    const incident = concept('PQC Incident Response Runbooks')
    const monitoring = concept('Monitoring Threshold Recalibration')
    expect(incident).toContain('monitor the negotiated key-exchange group')
    expect(incident).toContain(
      'observing X25519 is not by itself evidence of an attack or policy violation'
    )
    expect(summary).not.toContain('pqc_tls_cipher_suite')
    expect(summary).not.toContain('QuantumVulnerableCipher')
    expect(summary).not.toContain('from x509-certificate-exporter')
    expect(summary).toContain('do not treat a missing observation as a compliant connection')
    expect(incident).toContain(
      'TLS_AES_256_GCM_SHA384 can remain the cipher suite with either X25519MLKEM768 or X25519'
    )
    expect(incident).not.toContain('classical-only cipher suites')
    // RFC group encoding includes the X25519 contribution at both peers.
    expect(32 + 1184).toBe(1216)
    expect(32 + 1088).toBe(1120)
    expect(1216 + 1120).toBe(2336)
    expect(2336 - 64).toBe(2272)
    expect(monitoring).toContain('1,216 B (32 B X25519 public value + 1,184 B')
    expect(monitoring).toContain('1,120 B (32 B X25519 public value + 1,088 B')
    expect(monitoring).toContain('2,336 B together, excluding KeyShareEntry/extension framing')
    expect(monitoring).toContain('hybrid shares add 2,272 B')
    expect(monitoring).not.toContain('approximately 3.5–4.5 KB')
  })

  it('teaches a measured compression improvement without passing an oversized decompressed message', () => {
    const incident = concept('PQC Incident Response Runbooks')
    expect(incident).toContain('11,100 B as a Certificate handshake')
    expect(incident).toContain('10,913 B as a zlib-level-6 CompressedCertificate handshake')
    expect(incident).toContain('original 11,096 B Certificate body')
    // RFC 8879 framing: original header=4; compressed header+algorithm+length+vector=12.
    const originalBody = 11100 - 4
    const compressedBody = 10913 - 4
    const illustrativeUncompressedCap = 11000
    expect(10913).toBeLessThan(11100)
    expect(compressedBody).toBeLessThan(illustrativeUncompressedCap)
    expect(originalBody).toBeGreaterThan(illustrativeUncompressedCap)
    expect(incident).toContain(
      'serialization measurements, not device or compression-negotiation results'
    )
    expect(incident).toContain(
      'OCSP must-staple requires certificate-status evidence; it does not shrink the chain'
    )
    expect(incident).not.toContain('mitigation: OCSP must-staple + compressed cert delivery')
    expect(summary).toContain('https://www.rfc-editor.org/rfc/rfc8879.html#section-4')
    expect(summary).toContain('https://www.rfc-editor.org/rfc/rfc7633.html#section-4')
  })
})
