// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { SshPqcSequenceVisual } from './SshPqcSequenceVisual'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { ArrowRight, ListChecks, Lock, Ruler, Search, Server, Terminal } from 'lucide-react'
import { RoleButton } from '@/components/grammar'

interface SshIntroductionProps {
  onNavigateToSimulate: () => void
}

export const SshIntroduction: React.FC<SshIntroductionProps> = ({ onNavigateToSimulate }) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* Key exchange */}
      <section data-section-id="ssh" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Terminal size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            <InlineTooltip term="SSH">SSH</InlineTooltip> Key Exchange with{' '}
            <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip>
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            OpenSSH 9.0 (2022-04-08) made the hybrid key exchange{' '}
            <code className="text-xs bg-muted px-1 rounded">
              sntrup761x25519-sha512@openssh.com
            </code>{' '}
            the default to defend against &quot;capture now, decrypt later&quot; attacks. OpenSSH
            9.9 (2024-09-19) added the IANA-assigned name{' '}
            <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code> and
            introduced <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>,
            which combines ML-KEM with X25519. OpenSSH 10.0 (2025-04-09) made{' '}
            <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> the default
            key agreement method. OpenSSH 10.1 (2025-10-06) added client warnings for
            non-post-quantum key exchange. By OpenSSH 10.6 (2026-10-06), the server could log such
            connections too and enabled the hybrid{' '}
            <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> signature
            algorithm.
          </p>
          <div className="divide-y divide-border">
            {[
              {
                version: 'OpenSSH 8.5',
                year: '2021',
                kex: 'sntrup761x25519-sha512@openssh.com',
                status: 'Off by default',
                statusColor: 'text-warning',
              },
              {
                version: 'OpenSSH 9.0',
                year: '2022',
                kex: 'sntrup761x25519-sha512@openssh.com',
                status: 'Default (9.0–9.9)',
                statusColor: 'text-success',
              },
              {
                version: 'OpenSSH 9.9',
                year: '2024',
                kex: 'mlkem768x25519-sha256',
                status: 'Available',
                statusColor: 'text-primary',
              },
              {
                version: 'OpenSSH 10.0',
                year: '2025',
                kex: 'mlkem768x25519-sha256',
                status: 'Default (10.0+)',
                statusColor: 'text-success',
              },
              {
                version: 'OpenSSH 10.1',
                year: '2025',
                kex: 'WarnWeakCrypto (client)',
                status: 'Warning on by default',
                statusColor: 'text-warning',
              },
              {
                version: 'OpenSSH 10.4',
                year: '2026',
                kex: 'ML-DSA-44 + Ed25519 signatures',
                status: 'Experimental, off by default',
                statusColor: 'text-warning',
              },
              {
                version: 'OpenSSH 10.6',
                year: '2026',
                kex: 'ssh-mldsa44-ed25519 · WarnWeakCrypto (server)',
                status: 'Enabled',
                statusColor: 'text-success',
              },
              {
                version: 'OpenSSH 10.6p2',
                year: '2026',
                kex: 'ssh-mldsa44-ed25519 for CA signatures',
                status: 'Allowed',
                statusColor: 'text-primary',
              },
            ].map((entry) => (
              <div key={entry.version} className="flex items-center gap-3 py-3">
                <span className="text-sm font-bold text-primary shrink-0 w-28">
                  {entry.version}
                </span>
                <div className="flex-1">
                  <code className="text-xs bg-muted px-1 rounded">{entry.kex}</code>
                </div>
                <span className={`text-xs font-bold ${entry.statusColor}`}>
                  {entry.status} ({entry.year})
                </span>
              </div>
            ))}
          </div>
          <div>
            <h3 className="type-block-title mb-1">Standardized hybrid key exchanges</h3>
            <p className="text-xs text-muted-foreground">
              Two Informational RFCs specify hybrid post-quantum key exchange for SSH. RFC 9941
              (April 2026) defines{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>, pairing
              Streamlined NTRU Prime{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761</code> with X25519 and
              SHA-512. It keeps the message names{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_ECDH_INIT</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_ECDH_REPLY</code>, though
              implementations may use{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_INIT</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_REPLY</code> with
              identical wire encoding. RFC 10042 (August 2026) defines three ML-KEM hybrids:{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>, and{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>.
              OpenSSH 10.6p2 implements three of these four methods. It offers{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code> by
              default, and an administrator can switch on{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>. It
              does not implement{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">How a hybrid exchange works</h3>
            <div className="mb-3">
              <SshPqcSequenceVisual />
            </div>
            <p className="text-xs text-muted-foreground">
              In RFC 10042 (August 2026), the client sends{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_INIT</code>{' '}
              containing <code className="text-xs bg-muted px-1 rounded">C_INIT</code>, formed by
              concatenating the ephemeral ML-KEM public key (
              <code className="text-xs bg-muted px-1 rounded">C_PK2</code>) followed by the
              classical ECDH public key (
              <code className="text-xs bg-muted px-1 rounded">C_PK1</code>). The server replies with{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_REPLY</code>,
              containing its host public key{' '}
              <code className="text-xs bg-muted px-1 rounded">K_S</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">S_REPLY</code>, and a signature on the
              exchange hash. <code className="text-xs bg-muted px-1 rounded">S_REPLY</code>{' '}
              concatenates the ML-KEM ciphertext (
              <code className="text-xs bg-muted px-1 rounded">S_CT2</code>) followed by the
              server&apos;s classical ECDH public key (
              <code className="text-xs bg-muted px-1 rounded">S_PK1</code>). Both sides compute{' '}
              <code className="text-xs bg-muted px-1 rounded">
                K = HASH(K_PQ {'|'}
                {'|'} K_CL)
              </code>
              : they join the ML-KEM shared secret (K_PQ) and the ECDH shared secret (K_CL), then
              hash the result.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">ML-KEM alone</h3>
            <p className="text-xs text-muted-foreground">
              The individual Internet-Draft{' '}
              <code className="text-xs bg-muted px-1 rounded">draft-harrison-sshm-mlkem-04</code>{' '}
              (18 December 2026) defines standalone ML-KEM methods:{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem512-sha256</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768-sha256</code>, and{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024-sha384</code>. They use{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_KEM_INIT</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_KEM_REPLY</code>, and
              place <code className="text-xs bg-muted px-1 rounded">K_PQ</code> directly into the
              exchange hash <code className="text-xs bg-muted px-1 rounded">H</code>. Without a
              classical exchange as a backstop, security depends solely on ML-KEM; a hybrid stays at
              least as secure as its stronger component.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Warnings for connections that are not post-quantum
            </h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH 10.1 (2025-10-06) added a client warning when a connection negotiates a
              non-post-quantum key agreement algorithm. The{' '}
              <code className="text-xs bg-muted px-1 rounded">WarnWeakCrypto</code> option in{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh_config</code> controls it and
              defaults to on. OpenSSH 10.6 (2026-10-06) added{' '}
              <code className="text-xs bg-muted px-1 rounded">WarnWeakCrypto</code> to{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd_config</code>, also on by
              default, to log such connections on the server.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Choose 10.6p2, not 10.6p1</h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH 10.6p2 (2026-11-05) works around a critical flaw: on some Linux systems that
              use the musl C library, as Alpine does, an{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd</code> built and run without PAM
              support can let an attacker bypass password authentication. The OpenSSH team places
              the root cause outside <code className="text-xs bg-muted px-1 rounded">sshd</code>.
              The flaw is in password sign-in, not in the post-quantum algorithms. If you run{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd</code> in Alpine containers,
              check the version and how it was built.
            </p>
          </div>
        </div>
        <SectionQuestions section="ssh" />
      </section>

      {/* CNSA 2.0 profile (draft-becker-cnsa2-ssh-profile-08) */}
      <section data-section-id="ssh-cnsa2" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <ListChecks size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">The CNSA 2.0 Profile for SSH</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <code className="text-xs bg-muted px-1 rounded">draft-becker-cnsa2-ssh-profile-08</code>{' '}
            (3 December 2026) defines a base SSH profile for the NSA Commercial National Security
            Algorithm (CNSA) 2.0 Suite. It applies to all components of US National Security Systems
            that employ SSH and is also appropriate for US Government systems processing high-value
            information. It is an Independent Submission, not an IETF standard, and has no IETF
            community consensus. If approved, it would obsolete RFC 9212. The draft states this
            suite is not appropriate for all use cases and encourages other data owners to do their
            own risk assessments.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Part of the connection</th>
                  <th className="p-2 font-bold text-foreground">What the draft says</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                {[
                  [
                    'Key exchange',
                    'mlkem1024-sha384 must be first in kex_algorithms; ML-KEM-1024 is required, and no other key exchange may be negotiated.',
                  ],
                  [
                    'Exchange hash',
                    'SHA-384 or SHA-512 must be used, or the connection must end (mlkem1024-sha384 uses SHA-384).',
                  ],
                  [
                    'Host key',
                    'ML-DSA-87 (ssh-mldsa-87) must be first in server_host_key_algorithms and used for server signatures.',
                  ],
                  [
                    'User sign-in',
                    'Users must authenticate; public-key sign-in is recommended, with ML-DSA-87 keys; passwords allowed; keyboard-interactive, hostbased, and none are not.',
                  ],
                  [
                    'Session cipher',
                    'AEAD_AES_256_GCM or aes256-gcm@openssh.com (256-bit key, 16-octet tag, non-repeating counter); no other cipher or MAC is allowed.',
                  ],
                  [
                    'Host key trust',
                    'Certificates are recommended, or another secure check must validate the key; Trust on First Use (TOFU) must not be used.',
                  ],
                  [
                    'Key reuse',
                    'Ephemeral key exchange values must not be reused; each ephemeral private key is used once and zeroized quickly.',
                  ],
                  [
                    'Rekey',
                    'The same cipher suite must be kept when rekeying; cipher algorithms must not change during rekey.',
                  ],
                ].map(([part, rule]) => (
                  <tr key={part} className="border-b border-border/50 last:border-b-0">
                    <td className="p-2">{part}</td>
                    <td className="p-2">{rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="type-block-title mb-1">No hybrid here, unlike IKEv2</h3>
            <p className="text-xs text-muted-foreground">
              For IKEv2, NSA accepts a classical exchange (P-384 or MODP-3072/4096) first, followed
              by ML-KEM-1024 in{' '}
              <code className="text-xs bg-muted px-1 rounded">IKE_INTERMEDIATE</code>, because
              ML-KEM-1024 does not fit in the unencrypted first message. For SSH,{' '}
              <code className="text-xs bg-muted px-1 rounded">
                draft-becker-cnsa2-ssh-profile-08
              </code>{' '}
              requires <code className="text-xs bg-muted px-1 rounded">mlkem1024-sha384</code>{' '}
              alone. The hybrid key exchanges OpenSSH ships by default (
              <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>) do not
              meet it. OpenSSH 10.6p2 implements neither{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024-sha384</code> nor{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-87</code>, so a stock
              OpenSSH server cannot meet this profile today.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What stock OpenSSH can already do</h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH 10.6p2 cannot do the key exchange or the signatures of this profile, but it
              can follow some of the other rules today:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
              <li>
                Allow one cipher only:{' '}
                <code className="text-xs bg-muted px-1 rounded">
                  Ciphers aes256-gcm@openssh.com
                </code>{' '}
                on servers and clients.
              </li>
              <li>
                Switch off keyboard-interactive sign-in with{' '}
                <code className="text-xs bg-muted px-1 rounded">
                  KbdInteractiveAuthentication no
                </code>
                . It is on by default; host-based sign-in is already off.
              </li>
              <li>
                Stop trust on first use: set{' '}
                <code className="text-xs bg-muted px-1 rounded">StrictHostKeyChecking yes</code> on
                clients, and give them the host keys or the CA key in advance.
              </li>
            </ul>
            <p className="text-xs text-muted-foreground mt-2">
              The profile also recommends the{' '}
              <code className="text-xs bg-muted px-1 rounded">server-sig-algs</code> extension of
              RFC 8308. With it, the server tells the client which key types it accepts, so the
              client does not have to guess. Servers that follow the profile must list ML-DSA-87
              there. OpenSSH already sends this extension. On 15 December 2026 the draft&apos;s
              status was “Sent to the RFC Editor”.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Dates for National Security Systems</h3>
            <p className="text-xs text-muted-foreground">
              For National Security Systems, NSA&apos;s CNSA 2.0 FAQ (October 2026) states: 1
              January 2027 for new acquisitions (new deployments compliant unless noted in
              profiles); 31 December 2030 to phase out equipment and services unable to support CNSA
              2.0 unless granted an exception; 31 December 2031 for mandated use unless otherwise
              noted. NSA&apos;s December 2026 advisory lists SSH in inventories, flags EdDSA and
              curves other than P-384 or P-521 for ECDH or ECDSA as not approved, and notes CNSA 1.0
              as an interim solution for systems that cannot yet be upgraded.
            </p>
          </div>
        </div>
        <SectionQuestions section="ssh-cnsa2" />
      </section>

      {/* Who ships post-quantum SSH, and what else a migration touches */}
      <section data-section-id="ssh-who-ships" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Terminal size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Who Ships Post-Quantum SSH Today</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            OpenSSH is not the only choice. These are examples with public documentation, not a
            complete list, and they do not all support the same methods.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Product</th>
                  <th className="p-2 font-bold text-foreground">What it ships</th>
                  <th className="p-2 font-bold text-foreground">Since</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border/50">
                  <td className="p-2">OpenSSH</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
                    <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code> by
                    default,{' '}
                    <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>{' '}
                    when switched on, and one hybrid signature key,{' '}
                    <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>
                  </td>
                  <td className="p-2">
                    9.0 (NTRU Prime by default); 10.0, April 2025 (ML-KEM by default); 10.6, October
                    2026 (hybrid key)
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">PuTTY</td>
                  <td className="p-2">
                    NTRU Prime with Curve25519, and ML-KEM hybrids with Curve25519, NIST P-256 or
                    NIST P-384
                  </td>
                  <td className="p-2">0.78 (NTRU Prime); 0.83, February 2025 (ML-KEM)</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">WinSCP</td>
                  <td className="p-2">
                    The same hybrids, from PuTTY&apos;s SSH code, on which it is built
                  </td>
                  <td className="p-2">
                    6.0 beta, February 2023 (NTRU Prime); 6.4.2 beta, January 2025 (ML-KEM)
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">GitHub</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>{' '}
                    for Git over SSH on GitHub.com and GitHub Enterprise Cloud, except in the United
                    States data residency region, which allows only FIPS-approved cryptography
                  </td>
                  <td className="p-2">September 2025</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">AWS Transfer Family (SFTP)</td>
                  <td className="p-2">
                    The three RFC 10042 hybrids, through the security policies{' '}
                    <code className="text-xs bg-muted px-1 rounded">
                      TransferSecurityPolicy-2025-03
                    </code>{' '}
                    and{' '}
                    <code className="text-xs bg-muted px-1 rounded">
                      TransferSecurityPolicy-FIPS-2025-03
                    </code>
                  </td>
                  <td className="p-2">2025</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">libssh</td>
                  <td className="p-2">
                    The RFC 9941 hybrid and the three RFC 10042 hybrids, preferred by default.{' '}
                    <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>{' '}
                    works only with OpenSSL 3.5+ or libgcrypt.
                  </td>
                  <td className="p-2">0.12.0, February 2026</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">wolfSSH</td>
                  <td className="p-2">The three RFC 10042 hybrids.</td>
                  <td className="p-2">
                    1.4.21, October 2025 (P-256 method); 1.5.0, April 2026 (the other two)
                  </td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Bitvise SSH Server and Client</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
                    <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>.
                    Not available when Windows FIPS 140 mode is on.
                  </td>
                  <td className="p-2">9.51, December 2025</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">AsyncSSH (Python)</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>,{' '}
                    <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>,
                    and <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>
                    . By default it prefers the X25519 one, then the ML-KEM-1024 one, then the P-256
                    one. It also supports sntrup761x25519-sha512 when the liboqs library is
                    installed.
                  </td>
                  <td className="p-2">
                    ML-KEM since 2.18.0, October 2024; this default order in 2.25.0, December 2026
                  </td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Paramiko (Python)</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>,
                    switched on automatically when the{' '}
                    <code className="text-xs bg-muted px-1 rounded">cryptography</code> package
                    offers ML-KEM.
                  </td>
                  <td className="p-2">5.1.0, October 2026</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Cisco routers</td>
                  <td className="p-2">
                    IOS XE on C8100 to C8500 Secure Routers: the three RFC 10042 hybrids. Off until
                    you switch them on, and not available in FIPS mode. IOS XR on the 8000 Series:{' '}
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
                    <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>,
                    on by default.
                  </td>
                  <td className="p-2">IOS XE 26.1; IOS XR 26.2.1</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Juniper ACX, PTX and QFX</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>.
                    You have to switch it on.
                  </td>
                  <td className="p-2">Junos OS Evolved 25.4R1</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Fortinet FortiGate</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> is
                    in the default list of SSH key exchange methods.
                  </td>
                  <td className="p-2">FortiOS 8.0.0, April 2026</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">GitLab</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> on
                    GitLab.com. Version 19.7 also accepts{' '}
                    <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> keys,
                    but not in FIPS mode. GitLab.com also has a host key of that type.
                  </td>
                  <td className="p-2">Keys: 19.7, 17 December 2026</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Cloudflare Access for Infrastructure</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> by
                    default on both sides of its SSH proxy. Host keys and short-lived certificates
                    are still classical.
                  </td>
                  <td className="p-2">Documented December 2026</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Teleport</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> by
                    default between its own parts, and with OpenSSH 9.9 or later clients. Its
                    certificates are still classical.
                  </td>
                  <td className="p-2">
                    All supported versions; in FIPS mode since 19.0.0 (November 2026) and 18.12.0
                    (December 2026)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            SSH uses the first method on the client&apos;s list that the server also supports. If
            the two ends share no post-quantum method, the connection falls back to a classical one
            when both still allow it.
          </p>
          <div>
            <h3 className="type-block-title mb-1">SSH certificates</h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH can replace one-by-one trust in keys with certificates. A certificate
              authority (CA) key signs host and user keys, and clients and servers trust the CA key
              instead. <code className="text-xs bg-muted px-1 rounded">ssh-keygen -s</code> signs a
              key, and <code className="text-xs bg-muted px-1 rounded">-h</code> makes it a host
              certificate. These certificates use OpenSSH&apos;s own format, not X.509.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              A certificate holds both the certified public key and the CA&apos;s signature, so two
              algorithms have to migrate. A classical CA signature leaves sign-in open to forgery by
              an attacker with a quantum computer, even when the certified key is post-quantum.
              OpenSSH 10.6p2 accepts{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> for both.
              The option{' '}
              <code className="text-xs bg-muted px-1 rounded">CASignatureAlgorithms</code> controls
              which CA signatures it accepts.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Certificates also remove the first-connection question. With plain host keys,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh</code> asks you to confirm a
              server it does not know. With an{' '}
              <code className="text-xs bg-muted px-1 rounded">@cert-authority</code> line in{' '}
              <code className="text-xs bg-muted px-1 rounded">known_hosts</code>, which holds a host
              name pattern and the CA&apos;s public key, it accepts a matching server that shows a
              certificate from that CA. On the server,{' '}
              <code className="text-xs bg-muted px-1 rounded">TrustedUserCAKeys</code> names the
              file of CA keys that may sign user certificates. The server refuses a user certificate
              that lists no user names (principals).
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Post-quantum sign-in keys beyond OpenSSH</h3>
            <p className="text-xs text-muted-foreground">
              Three more products now offer post-quantum keys for servers and users. Bitvise SSH
              Server 9.68 and Client 9.67 (November 2026) use{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>, except
              when Windows FIPS mode is on. GitLab 19.7 (December 2026) uses the same key type.
              wolfSSH 1.6.0 (October 2026) added ML-DSA-44, ML-DSA-65 and ML-DSA-87 keys.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Registered names are not standards</h3>
            <p className="text-xs text-muted-foreground">
              IANA&apos;s SSH registry lists{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-44</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-65</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-87</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa87-p384</code>, and all five
              entries still point to Internet-Drafts. Registration fixes the spelling. It does not
              make the draft a standard or mean that a product supports the name.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Advice from ANSSI</h3>
            <p className="text-xs text-muted-foreground">
              ANSSI, the French cybersecurity agency, published technical note ANSSI-FT-116 on the
              post-quantum transition of SSHv2 on 2 February 2026. It is advice, not regulation. It
              recommends hybrid methods for both key exchange and signatures, and it treats key
              exchange as the more urgent half because recorded traffic can be decrypted later.
              SSHv2 has no pre-shared key option, so the post-quantum pre-shared keys (PPKs) covered
              in the VPN/IPsec PQC lesson are not an alternative here. The note says no official
              standard exists yet. Since then RFC 9941 and RFC 10042 have been published for key
              exchange, as Informational RFCs; hybrid signatures for SSH are still Internet-Drafts.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Advice from BSI</h3>
            <p className="text-xs text-muted-foreground">
              In TR-02102-4 (27 January 2026), BSI recommends classical key exchange alone only
              until the end of 2031. It intends to recommend{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code> as
              soon as the RFC is adopted (RFC 10042 followed in August 2026). Both differ from{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>, the
              OpenSSH default, which TR-02102-4 does not name.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Early drafts to watch</h3>
            <p className="text-xs text-muted-foreground">
              <code className="text-xs bg-muted px-1 rounded">draft-liu-sshm-kem-userauth-00</code>{' '}
              (26 October 2026) proposes user sign-in without a signature: the server encapsulates a
              fresh secret to the user&apos;s ML-KEM key, and the client proves it could recover the
              secret. Host authentication does not change.{' '}
              <code className="text-xs bg-muted px-1 rounded">draft-rpe-ssh-x509-mldsa-01</code>{' '}
              (July 2026) describes X.509 certificates with ML-DSA keys in SSH, for sites that use
              X.509 rather than OpenSSH certificates. Both are individual Internet-Drafts, and the
              OpenSSH release notes through 10.6p2 mention neither.
            </p>
          </div>
        </div>
        <SectionQuestions section="ssh-who-ships" />
      </section>

      {/* Operations: moving a fleet and finding classical connections */}
      <section data-section-id="ssh-fleet" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Server size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Moving a Fleet of SSH Servers</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Key exchange can move first, because recorded traffic can be decrypted later. Host and
            user keys can follow on their own schedule. This order keeps old systems working while
            you move.
          </p>
          <ol className="list-decimal space-y-3 pl-5 text-xs text-muted-foreground">
            <li>
              <span className="font-bold text-foreground">List what you have.</span> Write down
              every SSH server, client and automated job, with its software version.
            </li>
            <li>
              <span className="font-bold text-foreground">Upgrade both ends.</span> A post-quantum
              exchange works only when the client and the server both support it. Also look for an
              old <code className="text-xs bg-muted px-1 rounded">KexAlgorithms</code> line: it can
              keep post-quantum methods off, even after an upgrade.
            </li>
            <li>
              <span className="font-bold text-foreground">Watch before you change anything.</span>{' '}
              OpenSSH 10.1 and later clients warn about classical key exchange, and OpenSSH 10.6 and
              later servers log it. For old systems you have accepted for now,{' '}
              <code className="text-xs bg-muted px-1 rounded">WarnWeakCrypto no-pq-kex</code>{' '}
              silences only this warning.
            </li>
            <li>
              <span className="font-bold text-foreground">Change a few servers at a time.</span> On
              a server, <code className="text-xs bg-muted px-1 rounded">KexAlgorithms</code> applies
              to every connection: <code className="text-xs bg-muted px-1 rounded">sshd</code>{' '}
              refuses it inside a <code className="text-xs bg-muted px-1 rounded">Match</code>{' '}
              block. Put it in a file that{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd_config</code> includes, and copy
              that file to one group of servers after another. The first value found wins, so the
              file must be read before any older setting. A client can have a different list for
              each <code className="text-xs bg-muted px-1 rounded">Host</code>.
            </li>
            <li>
              <span className="font-bold text-foreground">Check, then reload.</span>{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd -t</code> finds mistakes and{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd -T</code> prints the settings
              that will apply. Nothing changes until{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd</code> reloads. Keep your current
              session open and test a new login in a second terminal, so a mistake does not lock you
              out.
            </li>
            <li>
              <span className="font-bold text-foreground">Know how to go back.</span> Remove the
              file, run <code className="text-xs bg-muted px-1 rounded">sshd -t</code> again, and
              reload.
            </li>
            <li>
              <span className="font-bold text-foreground">Remove classical methods last.</span> A
              single <code className="text-xs bg-muted px-1 rounded">-</code> at the start of the{' '}
              <code className="text-xs bg-muted px-1 rounded">KexAlgorithms</code> list takes every
              method named in it out of the default list. After that, a client with no method in
              common cannot connect. NIST IR 8547 deprecates classical key exchange after 2030 and
              disallows it after 2035. On 3 December 2026 NIST said it will soon release a revised,
              more aggressive deprecation timeline. If you write a strict list of your own, note
              that servers running OpenSSH 9.0 to 9.8 know the NTRU Prime method only by its
              @openssh.com name, so keep that name too.
            </li>
          </ol>
        </div>
        <SectionQuestions section="ssh-fleet" />
      </section>

      <section data-section-id="ssh-detect" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Search size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            Finding Connections That Still Use Classical Key Exchange
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Start with the server log. It records every classical connection, while the settings
            checks and probes below show one configuration or one test.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Where to look</th>
                  <th className="p-2 font-bold text-foreground">What to use</th>
                  <th className="p-2 font-bold text-foreground">What it shows</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Server log</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">WarnWeakCrypto</code> (OpenSSH
                    10.6 and later, on by default)
                  </td>
                  <td className="p-2">
                    A line for each connection without post-quantum key exchange, with the
                    client&apos;s address and the method used.
                  </td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Client output</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">ssh -v host</code>
                  </td>
                  <td className="p-2">
                    The lines <code className="text-xs bg-muted px-1 rounded">kex: algorithm:</code>{' '}
                    and{' '}
                    <code className="text-xs bg-muted px-1 rounded">kex: host key algorithm:</code>.
                    OpenSSH 10.1 and later also prints a warning, unless the client sets its own{' '}
                    <code className="text-xs bg-muted px-1 rounded">KexAlgorithms</code>.
                  </td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Settings</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">sshd -T</code> on a server,{' '}
                    <code className="text-xs bg-muted px-1 rounded">ssh -G host</code> on a client
                  </td>
                  <td className="p-2">
                    The key exchange methods that are really allowed, after all configuration files
                    are read.
                  </td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Network scan</td>
                  <td className="p-2">A scanner that lists the SSH methods of a server</td>
                  <td className="p-2">What the server offers, not what clients use.</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">Packet capture</td>
                  <td className="p-2">
                    The first <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEXINIT</code>{' '}
                    messages
                  </td>
                  <td className="p-2">
                    Both sides&apos; lists, in clear text. Later key exchanges in the same session
                    are encrypted.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            <code className="text-xs bg-muted px-1 rounded">ssh-keyscan</code> collects host keys.
            It does not report key exchange methods. Do not set{' '}
            <code className="text-xs bg-muted px-1 rounded">LogLevel DEBUG</code> on production
            servers to see the method: the OpenSSH manual says that level violates the privacy of
            users.
          </p>
        </div>
        <SectionQuestions section="ssh-detect" />
      </section>

      {/* Message sizes */}
      <section data-section-id="ssh-size-impact" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Ruler size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Message Size Impact</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Post-quantum key exchange enlarges SSH handshakes. In this workshop&apos;s message
            model, a classical{' '}
            <code className="text-xs bg-muted px-1 rounded">curve25519-sha256</code> exchange totals
            984 B, while hybrid{' '}
            <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> reaches
            3,296 B. Because SSH runs over TCP, larger key shares need no protocol-level
            fragmentation.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground font-bold">Protocol</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">Classical</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">Hybrid</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">Increase</th>
                </tr>
              </thead>
              <tbody>
                {[{ name: 'SSH', classical: 984, hybrid: 3296 }].map((row) => (
                  <tr key={row.name} className="border-b border-border/50">
                    <td className="p-2 font-medium text-foreground">{row.name}</td>
                    <td className="p-2 text-right text-muted-foreground">
                      {row.classical.toLocaleString()} B
                    </td>
                    <td className="p-2 text-right text-foreground font-medium">
                      {row.hybrid.toLocaleString()} B
                    </td>
                    <td className="p-2 text-right text-warning font-bold">
                      +{Math.round(((row.hybrid - row.classical) / row.classical) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            These byte counts come from this workshop&apos;s message model, not packet captures.
            Step 3 (Protocol Comparison) uses measured SSH and TLS captures alongside the IKEv2 and
            WireGuard figures, so its totals differ.
          </p>
        </div>
        <SectionQuestions section="ssh-size-impact" />
      </section>

      {/* Authentication */}
      <section data-section-id="ssh-authentication" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-warning/10">
            <Lock size={24} className="text-warning" />
          </div>
          <h2 className="type-section-title">Authentication: The Missing Half</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Post-quantum key exchange protects against later decryption. Digital signatures protect
            against active attackers during setup. In SSH, two signature layers must migrate
            separately: the server&apos;s host key in the key exchange reply and user public keys in{' '}
            <code className="text-xs bg-muted px-1 rounded">RFC 4252</code> authentication.
          </p>
          <div>
            <div>
              <div className="text-xs font-bold text-foreground mb-1">SSH Host &amp; User Auth</div>
              <p className="text-xs text-muted-foreground">
                OpenSSH 10.0 made the hybrid mlkem768x25519-sha256 key agreement the default, but it
                did not change the keys. Hybrid post-quantum signatures arrived only in 10.6, so key
                exchange and signatures migrate separately. In SSH, the server sends its host public
                key and signs the exchange hash inside the key exchange reply. User public key
                authentication also validates a public key and verifies a signature under RFC 4252,
                so larger keys and signatures increase message sizes. The individual Internet-Draft{' '}
                <code className="text-xs bg-muted px-1 rounded">draft-sfluhrer-ssh-mldsa-08</code>{' '}
                (28 August 2026) defines{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-44</code> (1312-byte key,
                2420-byte signature),{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-65</code> (1952, 3309),
                and <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-87</code> (2592,
                4627). The working group Internet-Draft{' '}
                <code className="text-xs bg-muted px-1 rounded">
                  draft-ietf-sshm-composite-sigs-04
                </code>{' '}
                (23 December 2026) defines{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>{' '}
                (1312+32-byte key, 2420+64-byte signature) and{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa87-p384</code>. OpenSSH
                10.4 (2026-07-06) added this key type as an experiment, off by default and named
                with an <code className="text-xs bg-muted px-1 rounded">@openssh.com</code> suffix.
                OpenSSH 10.6 (2026-10-06) enabled it under its final name,{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>, and keys
                made for the experiment must be regenerated. OpenSSH 10.6p2 (2026-11-05) allowed it
                for CA signatures. The OpenSSH release notes through 10.6p2 list no standalone
                ML-DSA keys and no SLH-DSA keys.
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="ssh-authentication" />
      </section>

      {/* CTA */}
      <div className="text-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToSimulate}
          className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
        >
          Start Simulator <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Step through SSH key exchanges and compare classical, hybrid and ML-KEM-only methods.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
