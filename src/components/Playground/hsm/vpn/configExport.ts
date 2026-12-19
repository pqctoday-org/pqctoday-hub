// SPDX-License-Identifier: AGPL-3.0-only
import { vpnExchangeLabel } from './exchangeDescription'
import { authKeyLabel } from './authKeys'
import { buildSwanctlConf } from './swanctlConf'
/**
 * Export the current VPN simulator configuration as a downloadable bundle.
 * Produces a .zip containing swanctl.conf (the complete connection), strongswan.conf,
 * the legacy ipsec.conf, ipsec.secrets (for PSK mode), peer certs (for dual auth), and a README.
 */
import { ESP_PROPOSAL } from './ikeSuite'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import type { IKEv2Mode } from '@/components/PKILearning/modules/VPNSSHModule/data/ikev2Constants'
import { EDUCATION_NOTICE, withEducationNoticeComment } from '@/data/educationNotice'

export interface VpnConfigExport {
  mode: IKEv2Mode
  authMode: 'psk' | 'dual'
  mtu: number
  allowFragmentation: boolean
  clientAlg: string
  clientSize: string
  clientClassAlg: string
  serverAlg: string
  serverSize: string
  serverClassAlg: string
  clientPsk: string
  serverPsk: string
  /** IKE proposal each peer runs. */
  initiatorProposal: string
  responderProposal: string
  /** RFC 8784 pre-shared key, when switched on. An empty secret = that peer has none. */
  ppk?: { id: string; initiatorSecret: string; responderSecret: string; required: boolean }
  /** Timed rekey, when switched on (started by the initiator). */
  rekey?: { ikeSecs: number; childSecs: number }
  strongswanConfInit: string
  strongswanConfResp: string
  ipsecConfInit: string
  ipsecConfResp: string
  initiatorCertPem?: string | null
  responderCertPem?: string | null
  initiatorCkaId?: string | null
  responderCkaId?: string | null
}

/** The oldest strongSwan release whose release notes list what this configuration uses. */
function minimumStrongSwan(cfg: VpnConfigExport): string {
  const algs = cfg.authMode === 'dual' ? [cfg.clientAlg, cfg.serverAlg] : []
  if (algs.includes('SLH-DSA'))
    return 'strongSwan 6.2.0 plus SLH-DSA support. The 6.2.0 release notes list ML-DSA and composite signatures but not SLH-DSA, which this workshop adds to its own build, so a stock 6.2.0 is not expected to load these certificates'
  if (algs.includes('ML-DSA') || algs.includes('COMPOSITE'))
    return 'strongSwan 6.2.0 or later (first release with ML-DSA and composite signatures)'
  if (cfg.mode !== 'classical')
    return 'strongSwan 6.0.0 or later (first release with ML-KEM and RFC 9370)'
  return 'any supported strongSwan release'
}

const authLines = (cfg: VpnConfigExport) =>
  cfg.authMode === 'psk'
    ? '- Peer authentication: pre-shared key (no signature is made in this mode)'
    : `- Initiator signature: ${authKeyLabel(cfg.clientAlg, cfg.clientSize, cfg.clientClassAlg)}
- Responder signature: ${authKeyLabel(cfg.serverAlg, cfg.serverSize, cfg.serverClassAlg)}`

const ppkLine = (cfg: VpnConfigExport) => {
  if (!cfg.ppk) return '- Post-quantum pre-shared key (RFC 8784): off'
  const holders = [
    cfg.ppk.initiatorSecret && 'initiator',
    cfg.ppk.responderSecret && 'responder',
  ].filter(Boolean)
  return `- Post-quantum pre-shared key (RFC 8784): id \`${cfg.ppk.id}\`, ${cfg.ppk.required ? 'required' : 'optional'}, held by ${holders.join(' and ') || 'neither peer'}`
}

const keySection = (cfg: VpnConfigExport) => {
  if (cfg.authMode === 'psk') return ''
  const composite = cfg.clientAlg === 'COMPOSITE'
  const large = [cfg.clientAlg, cfg.serverAlg].some((a) => a !== 'RSA')
  return `
## Private keys are not in this bundle

${
  composite
    ? 'The composite private keys were made and held inside the two VPN daemons in your browser tab, not in a PKCS#11 token (strongSwan 6.2.0 loads composite keys only from a key file).'
    : "The private keys were made in each daemon's PKCS#11 token in your browser tab."
} They cannot be exported and are gone when the tab closes, so the certificates in
\`certs/\` are samples to read, not credentials you can use. To run this on a lab
host, make your own keys and certificates and put them in place of these.
${
  composite
    ? ''
    : `
Key ids (CKA_ID, hex) the workshop used. Each certificate's SubjectKeyIdentifier
is the same value, which is how the pkcs11 plugin finds the private key:

- Initiator key: \`${cfg.initiatorCkaId ?? '(certificates not generated yet)'}\`
- Responder key: \`${cfg.responderCkaId ?? '(certificates not generated yet)'}\`
`
}${
    large
      ? `
Post-quantum certificates and signatures make IKE_AUTH large. strongSwan rejects
messages over \`charon.max_packet\` (10000 bytes by default); its 6.2.0 release
notes say that can be too small for ML-DSA and used 12000 in their tests. SLH-DSA
needs far more.
`
      : ''
  }`
}

const README = (cfg: VpnConfigExport) => `# PQC VPN Configuration Bundle

> **Notice — ${EDUCATION_NOTICE}**
>
> This bundle is a teaching artefact. The pre-shared keys in it were handled by a
> web page and are not secrets; the peer certificates are self-signed by a
> simulated, unaudited token. Do not install this configuration on a host that
> carries real traffic, and do not reuse any key it contains.

Exported from the pqctoday-hub PKCS#11 VPN simulator.

## Selected configuration

- IKE mode: \`${cfg.mode}\`
- IKE proposal (initiator): \`${cfg.initiatorProposal}\`
- IKE proposal (responder): \`${cfg.responderProposal}\`
- IPsec (ESP) proposal: \`${ESP_PROPOSAL}\`${cfg.initiatorProposal.startsWith('aes256gcm16') ? ' (the CNSA 2.0 profile draft requires `aes256gcm16`)' : ''}
- Auth mode: \`${cfg.authMode}\`
${authLines(cfg)}
${ppkLine(cfg)}
- Timed rekey: ${cfg.rekey ? `CHILD_SA after ${cfg.rekey.childSecs} s, IKE_SA after ${cfg.rekey.ikeSecs} s, started by the initiator` : 'off'}
- MTU: ${cfg.mtu}
- Fragmentation: ${cfg.allowFragmentation ? 'enabled' : 'disabled'}

## Files

- \`initiator/swanctl.conf\`, \`responder/swanctl.conf\` — the complete connection,
  with every option above and the pre-shared keys. Use these.
- \`initiator/strongswan.conf\`, \`responder/strongswan.conf\` — charon daemon options
- \`initiator/ipsec.conf\`, \`responder/ipsec.conf\` — the same connection in strongSwan's
  legacy format, as shown in the workshop. It has no setting for a post-quantum
  pre-shared key and does not carry the timed rekey.
${
  cfg.authMode === 'psk'
    ? '- `initiator/ipsec.secrets` + `responder/ipsec.secrets` — PSK material for the legacy format'
    : '- `initiator/certs/*.crt`, `responder/certs/*.crt` — generated self-signed certificates'
}

## Before you follow the next section

${EDUCATION_NOTICE}

The steps below exist so you can see how these files would be wired up, on a
throw-away lab host you are willing to lose. They are **not** a deployment
procedure: nothing in this bundle — configuration, PSK, certificate or key — is
fit to protect real data, and the "Simulator caveats" section below scopes what
the simulator does, not whether the result is safe to run. It is not.

## How to run against a real strongSwan daemon (lab hosts only)

1. Install ${minimumStrongSwan(cfg)}.
2. Copy \`swanctl.conf\` from the \`initiator/\` or \`responder/\` folder to
   \`/etc/swanctl/\` on the target host (path may vary by distribution) and change
   the addresses. The \`strongswan.conf\` files name the browser token; adapt them
   rather than copying them as they are.
3. ${
  cfg.authMode === 'dual'
    ? 'Put your own certificates in `/etc/swanctl/x509/` and your own private keys in `/etc/swanctl/private/` or on a token (see the next section).'
    : 'Replace the pre-shared keys with new ones made on that host.'
}
4. Start charon, then run \`swanctl --load-all\` and \`swanctl --list-sas\`.
${keySection(cfg)}
## Simulator caveats

- Normal selector proposal: ${vpnExchangeLabel(cfg.mode, undefined, undefined, cfg.initiatorProposal.includes('ecp384') ? 'cnsa2' : 'default')}. This describes the
  selected mode, not proof of a completed negotiation. Custom URL proposal overrides
  require inspecting the actual negotiation trace; this bundle does not attest their order.
- The WASM simulator implements IKEv2 exchanges including IKE_INTERMEDIATE
  (RFC 9242/9370), RFC 7383 fragmentation, and CHILD_SA negotiation
  (stub-kernel SPIs; no ESP data plane). strongSwan 6.0.0+ supports RFC 9370
  multiple key exchanges, the \`mlkem512/768/1024\` proposal keywords, and
  \`ke1_\`–\`ke7_\` additional-KE prefixes. The ML-KEM IKEv2 Key Exchange Method
  IDs (35/36/37) are IANA-assigned.
- ML-DSA certificate OIDs follow RFC 9881 (ML-DSA in X.509) — verify your
  peer strongSwan understands these OIDs. ML-DSA signs IKE_AUTH through the
  existing Digital Signature method (RFC 7427), as set out in
  draft-ietf-ipsecme-ikev2-pqc-auth (RFC Editor queue); no new IANA assignment
  is needed. Composite certificates follow RFC 10073; their use in IKEv2 is not
  yet standardised.

Generated ${new Date().toISOString()}.
`

export async function exportVpnConfigBundle(cfg: VpnConfigExport): Promise<void> {
  const zip = new JSZip()

  zip.file('README.md', README(cfg))

  // Every file in the bundle carries the notice, not just the README: these are
  // the files someone copies to a host, and the README is the one they leave
  // behind (education-notice remediation 2026-09-26).
  const noticed = (body: string) => withEducationNoticeComment(body, '#')

  const swanctl = (role: 'initiator' | 'responder') => {
    const initiator = role === 'initiator'
    return buildSwanctlConf({
      role,
      proposal: initiator ? cfg.initiatorProposal : cfg.responderProposal,
      authMode: cfg.authMode,
      allowFragmentation: cfg.allowFragmentation,
      psk: initiator ? cfg.clientPsk : cfg.serverPsk,
      ppk: cfg.ppk && {
        id: cfg.ppk.id,
        secret: initiator ? cfg.ppk.initiatorSecret : cfg.ppk.responderSecret,
        required: cfg.ppk.required,
      },
      rekey: cfg.rekey,
    })
  }
  zip.file('initiator/swanctl.conf', noticed(swanctl('initiator')))
  zip.file('responder/swanctl.conf', noticed(swanctl('responder')))

  zip.file('initiator/strongswan.conf', noticed(cfg.strongswanConfInit))
  zip.file('initiator/ipsec.conf', noticed(cfg.ipsecConfInit))

  zip.file('responder/strongswan.conf', noticed(cfg.strongswanConfResp))
  zip.file('responder/ipsec.conf', noticed(cfg.ipsecConfResp))

  if (cfg.authMode === 'psk') {
    zip.file(
      'initiator/ipsec.secrets',
      noticed(
        `# PSK for outbound connection — simulator-generated, NOT a secret.\n: PSK "${cfg.clientPsk}"\n`
      )
    )
    zip.file(
      'responder/ipsec.secrets',
      noticed(
        `# PSK for inbound connection — simulator-generated, NOT a secret.\n: PSK "${cfg.serverPsk}"\n`
      )
    )
  }

  if (cfg.authMode === 'dual') {
    // Each side needs BOTH certs: its own (leftcert=) and the peer's
    // (rightcert= / trust anchor for the self-signed peer cert) — mirrors
    // the worker provisioning flow in VpnSimulationPanel.
    if (cfg.initiatorCertPem) {
      zip.file('initiator/certs/initiator.crt', cfg.initiatorCertPem)
      zip.file('responder/certs/initiator.crt', cfg.initiatorCertPem)
    }
    if (cfg.responderCertPem) {
      zip.file('responder/certs/responder.crt', cfg.responderCertPem)
      zip.file('initiator/certs/responder.crt', cfg.responderCertPem)
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  saveAs(blob, `pqc-vpn-config-${cfg.mode}-${cfg.authMode}-${stamp}.zip`)
}
