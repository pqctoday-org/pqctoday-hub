// SPDX-License-Identifier: AGPL-3.0-only
//
// SshLearnSection — educational reference panels for the SSH simulator.

import { useState, type ReactNode } from 'react'
import { ShieldCheck, Network, Key, BookOpen, Terminal } from 'lucide-react'
import { Expander } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { SSH_KEX_ALGORITHMS } from '@/components/PKILearning/common/protocolHandshakes/sshConstants'

// ── Role card data ─────────────────────────────────────────────────────────────

interface RoleData {
  id: string
  label: string
  classical: {
    algo: string
    pubkeyBytes?: number
    sigBytes?: number
    mechanism: string
    note: string
  }
  pqc: { algo: string; pubkeyBytes?: number; sigBytes?: number; mechanism: string; note: string }
  why: string
}

const ROLES: RoleData[] = [
  {
    id: 'host',
    label: 'Host key (sshd identity)',
    classical: {
      algo: 'ssh-ed25519',
      pubkeyBytes: 32,
      sigBytes: 64,
      mechanism: 'CKM_EDDSA',
      note: 'Stored in /etc/ssh/ssh_host_ed25519_key',
    },
    pqc: {
      algo: 'ssh-mldsa-65',
      pubkeyBytes: 1952,
      sigBytes: 3309,
      mechanism: 'CKM_ML_DSA (0x1d)',
      note: 'Private key never leaves softhsmv3 token',
    },
    why: 'The host key authenticates the server to the client during key exchange. Key exchange protects recorded sessions. Host key signatures matter against an attacker who has a quantum computer while the connection is being made.',
  },
  {
    id: 'client',
    label: 'Client user key',
    classical: {
      algo: 'ssh-ed25519',
      pubkeyBytes: 32,
      sigBytes: 64,
      mechanism: 'CKM_EDDSA',
      note: 'Typically via ssh-agent or ~/.ssh/id_ed25519',
    },
    pqc: {
      algo: 'ssh-mldsa-65',
      pubkeyBytes: 1952,
      sigBytes: 3309,
      mechanism: 'pkcs11_sign_mldsa',
      note: 'Delegated to softhsmv3 via PKCS#11 v3.2',
    },
    why: "User authentication signatures authenticate the client to the server. Forging a login requires the user's public key and a quantum computer at the time of the attack. Recorded sessions are not what makes a forged login possible.",
  },
  {
    id: 'softhsm',
    label: 'softhsmv3 (PKCS#11 v3.2 token)',
    classical: {
      algo: 'Ed25519 / ECDSA',
      mechanism: 'CKM_EDDSA / CKM_ECDSA',
      note: 'Ed25519 keys via C_GenerateKeyPair (CKK_EC_EDWARDS)',
    },
    pqc: {
      algo: 'ML-DSA-65 (FIPS 204)',
      mechanism: 'CKM_ML_DSA (0x1d) + CKM_ML_DSA_KEY_PAIR_GEN (0x1c)',
      note: 'PKCS#11 v3.2 post-quantum mechanisms',
    },
    why: 'The PKCS#11 token enforces a strict key boundary — private key bytes are never exposed to the SSH process. Keeping keys inside a token is one way to limit what a compromised SSH server can leak; it does not by itself give FIPS 140-3 or Common Criteria certification.',
  },
]

// ── SSH-2 Transport phases ────────────────────────────────────────────────────

const PHASES = [
  { label: 'TCP', note: 'Connection established', msgNum: null },
  { label: 'Version', note: 'SSH-2.0 banner exchange', msgNum: null },
  { label: 'KEXINIT', note: 'Algorithm negotiation', msgNum: 20 },
  { label: 'KEX init', note: 'Client sends KEM/DH share', msgNum: 30 },
  { label: 'KEX reply', note: 'Server sends reply + host sig', msgNum: 31 },
  { label: 'NEWKEYS', note: 'Switch to derived keys', msgNum: 21 },
  { label: 'SERVICE_REQUEST', note: 'Request ssh-userauth', msgNum: 5 },
  { label: 'USERAUTH_REQUEST', note: 'Client auth + signature', msgNum: 50 },
  { label: 'USERAUTH_SUCCESS', note: 'Authentication accepted', msgNum: 52 },
]

// ── Operator cheat sheet snippet ──────────────────────────────────────────────

const CHEAT_SHEET = `# ~/.ssh/config — custom patched OpenSSH build example
# Experimental PQ signatures; not an unmodified stock OpenSSH configuration
Host *.example.com
  PKCS11Provider /usr/lib/softhsm/libsofthsm2.so
  KexAlgorithms ^mlkem768x25519-sha256,sntrup761x25519-sha512
  HostKeyAlgorithms ssh-mldsa-65,ssh-ed25519
  PubkeyAuthentication yes`

// ── Sub-components ────────────────────────────────────────────────────────────

function RolePanel({ role }: { role: RoleData }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 space-y-1.5">
        <p className="type-eyebrow font-semibold text-destructive">Classical</p>
        <p className="text-sm font-mono text-foreground">{role.classical.algo}</p>
        {role.classical.pubkeyBytes !== undefined && (
          <p className="text-xs text-muted-foreground">
            Pubkey: {role.classical.pubkeyBytes} B · Sig: {role.classical.sigBytes} B
          </p>
        )}
        <p className="text-xs font-mono text-muted-foreground">{role.classical.mechanism}</p>
        <p className="text-xs text-muted-foreground italic">{role.classical.note}</p>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-1.5">
        <p className="type-eyebrow font-semibold text-primary">PQC (FIPS 204)</p>
        <p className="text-sm font-mono text-foreground">{role.pqc.algo}</p>
        {role.pqc.pubkeyBytes !== undefined && (
          <p className="text-xs text-muted-foreground">
            Pubkey: {role.pqc.pubkeyBytes.toLocaleString()} B · Sig:{' '}
            {role.pqc.sigBytes?.toLocaleString()} B
          </p>
        )}
        <p className="text-xs font-mono text-muted-foreground">{role.pqc.mechanism}</p>
        <p className="text-xs text-muted-foreground italic">{role.pqc.note}</p>
      </div>

      <div className="md:col-span-2 rounded-lg border border-border/40 bg-muted/20 p-2.5">
        <p className="type-eyebrow font-semibold text-muted-foreground mb-1">Why this matters</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{role.why}</p>
      </div>
    </div>
  )
}

function LearnPanel({
  label,
  icon: Icon,
  open,
  onOpenChange,
  children,
}: {
  label: string
  icon: React.ElementType
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <div className="glass-panel overflow-hidden px-4">
      <Expander
        open={open}
        onOpenChange={onOpenChange}
        className="border-b-0"
        title={
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Icon className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span className="min-w-0 text-gradient">{label}</span>
          </span>
        }
      >
        {open && children}
      </Expander>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

export function SshLearnSection() {
  const [rolesOpen, setRolesOpen] = useState(false)
  const [phasesOpen, setPhasesOpen] = useState(false)
  const [timelineOpen, setTimelineOpen] = useState(false)
  const [trustOpen, setTrustOpen] = useState(false)
  const [cheatOpen, setCheatOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<string | null>(null)

  return (
    <div className="space-y-2">
      {/* ── Section 1: Key Roles ── */}
      <LearnPanel
        label="SSH Key Roles — Classical vs PQC"
        icon={ShieldCheck}
        open={rolesOpen}
        onOpenChange={setRolesOpen}
      >
        <div className="pb-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            {ROLES.map((role) => (
              <Button
                key={role.id}
                variant={selectedRole === role.id ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setSelectedRole(selectedRole === role.id ? null : role.id)}
                className="text-xs"
              >
                {role.label}
              </Button>
            ))}
          </div>

          {selectedRole &&
            (() => {
              const role = ROLES.find((r) => r.id === selectedRole)
              return role ? <RolePanel role={role} /> : null
            })()}

          {!selectedRole && (
            <p className="text-xs text-muted-foreground italic">
              Select a role above to compare classical and PQC algorithms side by side.
            </p>
          )}
        </div>
      </LearnPanel>

      {/* ── Section 2: SSH-2 Transport Phases ── */}
      <LearnPanel
        label="SSH-2 Transport Phases"
        icon={Network}
        open={phasesOpen}
        onOpenChange={setPhasesOpen}
      >
        <div className="pb-1 overflow-x-auto">
          <div className="flex flex-wrap gap-1.5 mt-2">
            {PHASES.map((p, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="rounded border border-border/60 bg-muted/30 px-2 py-1 text-center min-w-[80px]">
                  <p className="text-xs font-semibold text-foreground">{p.label}</p>
                  {p.msgNum !== null && (
                    <p className="type-code font-mono text-primary">msg {p.msgNum}</p>
                  )}
                  <p className="type-small text-muted-foreground leading-tight mt-0.5">{p.note}</p>
                </div>
                {i < PHASES.length - 1 && <span className="text-muted-foreground text-xs">→</span>}
              </div>
            ))}
          </div>
          <p className="type-small text-muted-foreground mt-3 italic">
            RFC 4253 message numbers shown in monospace (50 and 52 are RFC 4252 numbers). Messages
            30 and 31 carry the key shares, and their names depend on the method: KEX_ECDH_INIT and
            KEX_ECDH_REPLY for the classical and NTRU Prime methods, KEX_HYBRID_INIT and
            KEX_HYBRID_REPLY for the ML-KEM hybrids (RFC 10042), and KEX_KEM_INIT and KEX_KEM_REPLY
            for ML-KEM alone (Internet-Draft).
          </p>
        </div>
      </LearnPanel>

      {/* ── Section 3: Migration Timeline ── */}
      <LearnPanel
        label="OpenSSH PQC Migration Timeline"
        icon={Key}
        open={timelineOpen}
        onOpenChange={setTimelineOpen}
      >
        <div className="pb-1">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse mt-2">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-1.5 pr-3 text-muted-foreground font-semibold">
                    Algorithm
                  </th>
                  <th className="text-left py-1.5 pr-3 text-muted-foreground font-semibold">
                    OpenSSH
                  </th>
                  <th className="text-left py-1.5 pr-3 text-muted-foreground font-semibold">
                    Spec
                  </th>
                  <th className="text-left py-1.5 text-muted-foreground font-semibold">
                    Quantum-safe
                  </th>
                </tr>
              </thead>
              <tbody>
                {SSH_KEX_ALGORITHMS.map((kex) => (
                  <tr
                    key={kex.id}
                    className="border-b border-border/20 hover:bg-muted/10 transition-colors"
                  >
                    <td className="py-1.5 pr-3 font-mono text-foreground">{kex.id}</td>
                    <td className="py-1.5 pr-3 text-muted-foreground">{kex.opensshVersion}</td>
                    <td className="py-1.5 pr-3 font-mono text-muted-foreground type-code">
                      {kex.rfcOrDraft}
                    </td>
                    <td className="py-1.5">
                      {kex.quantumSafe ? (
                        <span className="text-status-success">✓</span>
                      ) : (
                        <span className="text-status-error">✗</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </LearnPanel>

      {/* ── Section 4: Host Trust & TOFU ── */}
      <LearnPanel
        label="Host Trust & TOFU"
        icon={BookOpen}
        open={trustOpen}
        onOpenChange={setTrustOpen}
      >
        <div className="pb-1 space-y-3 text-xs text-muted-foreground leading-relaxed mt-2">
          <p>
            On first connection, SSH stores the server&apos;s host public key fingerprint in{' '}
            <span className="font-mono text-foreground">~/.ssh/known_hosts</span> — the
            Trust-On-First-Use (TOFU) model. Subsequent connections verify the fingerprint to detect
            impersonation or key replacement.
          </p>
          <p>
            In PQC deployments the fingerprint covers an ML-DSA-65 public key (1,952 B vs 32 B for
            Ed25519), so <span className="font-mono text-foreground">known_hosts</span> entries are
            significantly larger. Use{' '}
            <span className="font-mono text-foreground">ssh-keygen -lf</span> to display the
            fingerprint.
          </p>
          <p>
            For enterprise deployments, replace TOFU with an{' '}
            <span className="font-mono text-foreground">@cert-authority</span> entry in{' '}
            <span className="font-mono text-foreground">known_hosts</span>. The SSH CA signs host
            certificates; clients trust the CA key rather than individual host keys. This approach
            pairs well with HSM-backed CA keys to ensure the root authority is hardware-protected.
            Both the certified key and the CA key need a post-quantum algorithm; OpenSSH 10.6p2
            accepts <span className="font-mono">ssh-mldsa44-ed25519</span> for both.
          </p>
        </div>
      </LearnPanel>

      {/* ── Section 5: Operator Cheat Sheet ── */}
      <LearnPanel
        label="Operator Cheat Sheet"
        icon={Terminal}
        open={cheatOpen}
        onOpenChange={setCheatOpen}
      >
        <div className="pb-1 mt-2">
          <p className="text-xs text-muted-foreground mb-2">
            Example <span className="font-mono text-foreground">~/.ssh/config</span> for this Hub’s
            modified OpenSSH build with experimental post-quantum signatures and a compatible
            PKCS#11 provider. The peer must support the same signature names; verify the provider
            path for your build. This is not a stock OpenSSH configuration.
          </p>
          <p className="text-xs text-muted-foreground mb-2">
            Stock OpenSSH 9.9 added the hybrid key exchange{' '}
            <span className="font-mono">mlkem768x25519-sha256</span>, and OpenSSH 10.0 made it the
            default (RFC 10042). That key-exchange support does not add the experimental
            post-quantum host or user signatures shown here. For signatures, stock OpenSSH 10.6 has
            one post-quantum key type, the hybrid{' '}
            <span className="font-mono">ssh-mldsa44-ed25519</span>; create one with{' '}
            <span className="font-mono">ssh-keygen -t mldsa44-ed25519</span> (
            <a
              href="https://www.openssh.org/txt/release-10.6"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              OpenSSH 10.6 release notes
            </a>
            ). For key exchange, see
            <a
              href="https://www.openssh.org/pq.html"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 text-primary underline"
            >
              OpenSSH’s post-quantum support
            </a>
          </p>
          <CodeBlock language="text" code={CHEAT_SHEET} />
        </div>
      </LearnPanel>
    </div>
  )
}
