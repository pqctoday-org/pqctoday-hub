// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface AssessmentQuestion {
  id: string
  text: string
  hint: string
}

interface DimensionDef {
  id: string
  label: string
  description: string
  questions: AssessmentQuestion[]
}

const DIMENSIONS: DimensionDef[] = [
  {
    id: 'algorithm',
    label: 'Algorithm Agility',
    description:
      'Can you select cryptographic algorithms in configuration, and absorb the size, encoding and call-pattern changes that come with them?',
    questions: [
      {
        id: 'alg-config',
        text: 'Algorithm choices are externalized — stored in config files, environment variables, or a feature flag system rather than hardcoded in application source code.',
        hint: 'Hardcoded imports like `import { rsaEncrypt }` score No. Config-driven provider selection scores Yes.',
      },
      {
        id: 'alg-multi',
        text: 'Your systems can run multiple algorithm variants simultaneously (e.g., RSA-2048 alongside ML-KEM-768) — useful for gradual rollout and rollback.',
        hint: 'Check if your key management system supports heterogeneous algorithm families in the same namespace.',
      },
      {
        id: 'alg-key-size',
        text: 'Key material storage and transmission buffers are not hard-capped to classical sizes (e.g., no VARCHAR(256) for public keys, no fixed 32 B shared secret assumptions).',
        hint: 'PQC public keys range from 32 B (SLH-DSA-128s/f) and 800 B (ML-KEM-512) up to 1,357,824 B (Classic McEliece-8192128) — over a megabyte, and 261,120 even at the smallest McEliece parameter set. Check DB schema, HSM slot config, and network MTU handling.',
      },
    ],
  },
  {
    id: 'protocol',
    label: 'Protocol Agility',
    description: 'Can your services negotiate and serve multiple protocol versions at once?',
    questions: [
      {
        id: 'proto-tls',
        text: 'TLS endpoints are configured to offer both classical and hybrid key-exchange groups (e.g., X25519MLKEM768 alongside X25519), letting clients negotiate based on capability. The symmetric cipher suite (e.g., TLS_AES_256_GCM_SHA384) is a separate setting.',
        hint: 'Hybrid key exchange is negotiated through the supported_groups and key_share extensions, not the cipher suite list (in TLS 1.3 a cipher suite names only the AEAD algorithm and the HKDF hash). Inspect the groups your server and library list and prefer, which groups the peers offer in their ClientHello, and which group the handshake actually selects.',
      },
      {
        id: 'proto-zero-downtime',
        text: 'Adding a new protocol version or cipher suite to production does not require service downtime — configuration reload or feature-flag toggle is sufficient.',
        hint: 'This tests your deployment agility as much as your crypto stack. Hot-reload nginx/envoy configs, or in-process provider hot-swapping.',
      },
      {
        id: 'proto-hybrid',
        text: 'Hybrid key exchange (classical + PQC in the same TLS handshake) has been tested in a non-production environment and a rollout plan exists.',
        // CORRECTED 2026-08-22. Was 'RFC 8446 + X25519MLKEM768 hybrid is the current IETF
        // standard. Cloudflare and Chrome both shipped this in 2024.' Three things moved:
        // RFC 9846 obsoleted RFC 8446 in July 2026; X25519MLKEM768 stopped being a draft
        // on 2026-08-10 when RFC 10024 published it Standards Track; and of the two
        // vendors only Chrome is dated 2024 in our proof-gated catalogue (Chrome 131,
        // release_date 2024-11-01). The Cloudflare Edge Network row is real and
        // production, but carries release_date 2025-01-01, so it is named without a year.
        hint: 'X25519MLKEM768 is no longer a draft: RFC 10024 (August 2026) defines it Standards Track for TLS 1.3, which RFC 9846 now specifies. Chrome has defaulted to it since Chrome 131 (November 2024); Cloudflare runs it in production across its edge.',
      },
    ],
  },
  {
    id: 'implementation',
    label: 'Implementation Agility',
    description:
      'Can you swap the crypto library or provider without changing application call sites?',
    questions: [
      {
        id: 'impl-abstraction',
        text: 'A cryptographic abstraction layer is in place — applications call a unified internal API (e.g., cryptoService.encrypt()) and are not directly coupled to a specific library.',
        hint: 'JCA (Java), OpenSSL Providers, PKCS#11, or an internal crypto service are all valid abstraction patterns.',
      },
      {
        id: 'impl-swap',
        text: 'You have changed (or can change) the underlying crypto library — e.g., from legacy OpenSSL 1.x to OpenSSL 3.x, or from Java Sun provider to BouncyCastle — without changing application call sites.',
        hint: 'This is the acid test for implementation agility. If changing the library meant rewriting call sites, your abstraction layer is incomplete. Expect build, configuration, test and rollback work even when the call sites stay the same.',
      },
      {
        id: 'impl-hsm',
        text: 'Your HSM or KMS vendor has committed to PQC support on your current hardware (or a hardware upgrade path is budgeted) — ensuring your crypto infrastructure is not the bottleneck.',
        hint: "Check your HSM vendor's PQC roadmap and whether the PQC algorithms sit inside the FIPS 140-3 validated boundary of the certificate you rely on. Thales Luna and Entrust nShield ship ML-KEM and ML-DSA in firmware; AWS CloudHSM offers ML-DSA but no ML-KEM.",
      },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory & Visibility',
    description: 'Do you know every cryptographic asset in your organization?',
    questions: [
      {
        id: 'inv-cbom',
        text: 'Your organization maintains a CBOM (Cryptographic Bill of Materials) — a structured inventory of every algorithm, key size, certificate, and crypto library in use across all services.',
        hint: 'Tools: IBM Quantum Safe Explorer, Keyfactor AgileSec (formerly InfoSec Global AgileSec), SandboxAQ AQtive Guard or Cryptosense Analyzer (Cryptosense SA, now part of SandboxAQ), or CycloneDX CBOM format in your SBOM pipeline.',
      },
      {
        id: 'inv-discovery',
        text: 'You can enumerate within 24 hours all services using RSA or ECDH/ECDSA — i.e., the services most at risk from a quantum-capable adversary.',
        hint: 'If your answer is "we\'d have to grep logs or ask service owners", score Partial. If an automated CBOM answers it, score Yes.',
      },
      {
        id: 'inv-certs',
        text: 'Certificate lifecycle management tooling tracks algorithm families and expiry dates, with automated alerts when a certificate approaching renewal uses a quantum-vulnerable algorithm.',
        hint: 'Check whether your certificate lifecycle tool can report certificates by algorithm family.',
      },
    ],
  },
]

type Answer = 'yes' | 'partial' | 'no' | null

const ANSWER_SCORES: Record<NonNullable<Answer>, number> = {
  yes: 2,
  partial: 1,
  no: 0,
}

const MAX_PER_DIMENSION = 6 // 3 questions × 2 pts each

interface MaturityBand {
  label: string
  minPct: number
  color: string
  bg: string
  advice: string
}

const MATURITY_BANDS: MaturityBand[] = [
  {
    label: 'Not Started',
    minPct: 0,
    color: 'text-status-error',
    bg: 'bg-status-error/10',
    advice:
      'Focus first on discovery: run a CBOM scan to identify all crypto assets. Without visibility, no migration plan can succeed.',
  },
  {
    label: 'Foundational',
    minPct: 25,
    color: 'text-status-warning',
    bg: 'bg-status-warning/10',
    advice:
      'Establish your abstraction layer and inventory. These investments pay dividends across every future migration.',
  },
  {
    label: 'Developing',
    minPct: 50,
    color: 'text-primary',
    bg: 'bg-primary/10',
    advice:
      'Good foundations. Prioritize the gaps in your weakest dimension and pilot hybrid TLS in a non-critical service.',
  },
  {
    label: 'Advanced',
    minPct: 75,
    color: 'text-status-success',
    bg: 'bg-status-success/10',
    advice:
      'Strong posture. Close the remaining gaps, complete your CBOM, and begin phased production hybrid deployment.',
  },
]

function getMaturity(pct: number): MaturityBand {
  return [...MATURITY_BANDS].reverse().find((b) => pct >= b.minPct) ?? MATURITY_BANDS[0]
}

function ScoreBar({ score, max }: { score: number; max: number }) {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0
  const maturity = getMaturity(pct)
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className={maturity.color}>{maturity.label}</span>
        <span className="text-muted-foreground">
          {score}/{max} pts
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background:
              pct >= 75
                ? 'hsl(var(--success))'
                : pct >= 50
                  ? 'hsl(var(--primary))'
                  : pct >= 25
                    ? 'hsl(var(--warning))'
                    : 'hsl(var(--destructive))',
          }}
        />
      </div>
    </div>
  )
}

function AnswerButton({
  value,
  selected,
  onSelect,
}: {
  value: NonNullable<Answer>
  selected: boolean
  onSelect: () => void
}) {
  const config = {
    yes: {
      label: 'Yes',
      icon: CheckCircle2,
      active: 'border-status-success bg-status-success/10 text-status-success',
      idle: 'border-border text-muted-foreground hover:border-status-success/50',
    },
    partial: {
      label: 'Partial',
      icon: AlertCircle,
      active: 'border-warning bg-warning/10 text-warning',
      idle: 'border-border text-muted-foreground hover:border-warning/50',
    },
    no: {
      label: 'No',
      icon: XCircle,
      active: 'border-status-error bg-status-error/10 text-status-error',
      idle: 'border-border text-muted-foreground hover:border-status-error/50',
    },
  }
  const { label, icon: Icon, active, idle } = config[value]
  return (
    <Button
      variant="ghost"
      onClick={onSelect}
      className={`flex items-center gap-1.5 px-3 py-1.5 h-auto max-md:min-h-touch rounded-lg border text-xs font-medium transition-colors ${selected ? active : idle}`}
    >
      <Icon size={14} />
      {label}
    </Button>
  )
}

export const AgilityReadinessAssessment: React.FC = () => {
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({})

  const setAnswer = (qId: string, value: Answer) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }))
  }

  const toggleHint = (qId: string) => {
    setExpandedHints((prev) => ({ ...prev, [qId]: !prev[qId] }))
  }

  const allQIds = useMemo(() => DIMENSIONS.flatMap((d) => d.questions.map((q) => q.id)), [])
  const answeredCount = allQIds.filter(
    (id) => answers[id] !== undefined && answers[id] !== null
  ).length
  const totalQuestions = allQIds.length
  const isComplete = answeredCount === totalQuestions

  const dimensionScores = useMemo(() => {
    return DIMENSIONS.map((dim) => {
      const score = dim.questions.reduce((sum, q) => {
        const a = answers[q.id]
        return sum + (a != null ? ANSWER_SCORES[a] : 0)
      }, 0)
      const answered = dim.questions.filter((q) => answers[q.id] != null).length
      return { id: dim.id, score, answered, total: MAX_PER_DIMENSION }
    })
  }, [answers])

  const overallScore = dimensionScores.reduce((s, d) => s + d.score, 0)
  const overallMax = DIMENSIONS.length * MAX_PER_DIMENSION
  const overallPct = overallMax > 0 ? Math.round((overallScore / overallMax) * 100) : 0
  const overallMaturity = getMaturity(overallPct)

  const handleReset = () => {
    setAnswers({})
    setExpandedHints({})
  }

  return (
    <div className="space-y-6">
      {/* Progress header */}
      <div className="rounded-2xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-foreground">Agility Readiness Assessment</div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {answeredCount}/{totalQuestions} questions answered
          </div>
        </div>
        {answeredCount > 0 && (
          <Button
            variant="ghost"
            onClick={handleReset}
            className="text-xs text-muted-foreground max-md:min-h-touch"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Dimensions */}
      {DIMENSIONS.map((dim) => {
        const ds = dimensionScores.find((d) => d.id === dim.id)!
        return (
          <section key={dim.id} className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="type-block-title">{dim.label}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{dim.description}</p>
              </div>
              <div className="sm:w-48 shrink-0">
                <ScoreBar score={ds.score} max={ds.total} />
              </div>
            </div>

            <div className="space-y-4">
              {dim.questions.map((q) => (
                <div key={q.id} className="bg-muted/40 rounded-lg p-4 space-y-3">
                  <p className="text-sm text-foreground leading-snug">{q.text}</p>

                  <div className="flex flex-wrap gap-2">
                    {(['yes', 'partial', 'no'] as const).map((v) => (
                      <AnswerButton
                        key={v}
                        value={v}
                        selected={answers[q.id] === v}
                        onSelect={() => setAnswer(q.id, v)}
                      />
                    ))}
                  </div>

                  <Expander
                    compact
                    title="Guidance"
                    open={!!expandedHints[q.id]}
                    onOpenChange={() => toggleHint(q.id)}
                  >
                    {expandedHints[q.id] && (
                      <>
                        <div className="text-xs text-muted-foreground bg-background/60 rounded p-3 border border-border">
                          {q.hint}
                        </div>
                      </>
                    )}
                  </Expander>
                </div>
              ))}
            </div>
          </section>
        )
      })}

      {/* Results panel — always visible once at least one answer given */}
      {answeredCount > 0 && (
        <section
          className={`rounded-2xl border border-border bg-card p-5 space-y-4 border ${overallMaturity.bg}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="type-block-title">Overall Readiness</h3>
              <div className={`text-sm font-semibold mt-1 ${overallMaturity.color}`}>
                {overallMaturity.label}
                {!isComplete && (
                  <span className="text-xs text-muted-foreground font-normal ml-2">
                    (partial — {totalQuestions - answeredCount} questions remaining)
                  </span>
                )}
              </div>
            </div>
            <div className="sm:w-56 shrink-0">
              <ScoreBar score={overallScore} max={overallMax} />
            </div>
          </div>

          {/* Per-dimension summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DIMENSIONS.map((dim) => {
              const ds = dimensionScores.find((d) => d.id === dim.id)!
              const pct = Math.round((ds.score / ds.total) * 100)
              const m = getMaturity(pct)
              return (
                <div key={dim.id} className="bg-background/60 rounded-lg p-3 text-center">
                  <div className="text-xs font-semibold text-foreground mb-1">{dim.label}</div>
                  <div className={`text-xs ${m.color}`}>{m.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {ds.score}/{ds.total} pts
                  </div>
                </div>
              )
            })}
          </div>

          <div className="text-sm text-foreground/80 bg-background/60 rounded-lg p-3 border border-border">
            <span className="font-semibold">Next step: </span>
            {overallMaturity.advice}
          </div>

          {/* Weakest dimension callout */}
          {isComplete &&
            (() => {
              const weakest = dimensionScores.reduce((a, b) => (a.score <= b.score ? a : b))
              const weakDim = DIMENSIONS.find((d) => d.id === weakest.id)!
              return (
                <div className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Focus area: </span>
                  {weakest.score >= weakest.total
                    ? 'All dimensions scored full marks. Keep re-assessing as your estate changes.'
                    : `${weakDim.label} scored lowest (${weakest.score}/${weakest.total} pts). Start your improvement plan there.`}
                </div>
              )
            })()}
        </section>
      )}
    </div>
  )
}
