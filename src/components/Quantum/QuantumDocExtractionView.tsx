// SPDX-License-Identifier: AGPL-3.0-only
// A quantum document's reviewed findings, as the record viewer's detail
// panel. Built like the AI page's panel: information first, the supporting sentences behind a
// "Source sentences" disclosure. Findings are grouped by side and direction (progress, then
// limitation); only questions the document addresses are shown.
import { Expander } from '@/components/grammar'
import type {
  QuantumArea,
  QuantumDirection,
  QuantumDocExtraction,
  QuantumFinding,
  QuantumTopic,
} from '@/data/quantumFindingTypes'

const GROUP_LABEL: Record<string, string> = {
  A: 'Hardware',
  B: 'Distance to breaking cryptography',
  C: 'Protection technology',
  D: 'Limits, and who says so',
}

export const TOPIC_LABEL: Record<QuantumTopic, string> = {
  'error-correction': 'Error correction',
  algorithms: 'Algorithms',
  scalability: 'Scalability',
  'qubit-quality': 'Qubit quality',
  speed: 'Speed',
  stability: 'Stability',
  cost: 'Cost',
  availability: 'Availability',
  accessibility: 'Accessibility',
  timeline: 'Timeline',
  policy: 'Policy',
}
const TECH_LABEL: Partial<Record<QuantumArea | 'quantum-network', string>> = {
  qkd: 'QKD',
  qrng: 'QRNG',
  network: 'Quantum networks',
  'quantum-network': 'Quantum networks',
  'quantum-based-cryptography': 'Quantum-based cryptography',
}
const BLOCKS: { side: QuantumFinding['side']; direction: QuantumDirection; title: string }[] = [
  { side: 'threat', direction: 'progress', title: 'Threat to cryptography: progress' },
  { side: 'threat', direction: 'limitation', title: 'Threat to cryptography: limitations' },
  { side: 'protection', direction: 'progress', title: 'Protection: progress' },
  { side: 'protection', direction: 'limitation', title: 'Protection: limitations' },
  { side: 'general', direction: 'progress', title: 'Other: progress' },
  { side: 'general', direction: 'limitation', title: 'Other: limitations' },
]

/** "roadmap" reads "Roadmap". */
const words = (v: string) => {
  const s = v.replace(/-/g, ' ').trim()
  return s ? s[0].toUpperCase() + s.slice(1) : s
}
const stated = (v: string | undefined): v is string =>
  Boolean(v) && !/^(not stated|none|n\/a|not named)$/i.test(v!.trim())
const isRelayed = (claimSource: string) => claimSource.startsWith('relayed from ')

function MilestoneFigures({ finding }: { finding: QuantumFinding }) {
  const items = [
    { label: 'Physical qubits', value: finding.physicalQubits },
    { label: 'Logical qubits', value: finding.logicalQubits },
    { label: 'Error rate', value: finding.errorRate },
    { label: 'Algorithm threatened', value: finding.algorithmThreatened },
    { label: 'Resources needed', value: finding.resourcesNeeded },
    { label: 'CRQC expected', value: finding.crqcExpected },
  ].filter((item): item is { label: string; value: string } => stated(item.value))

  if (items.length === 0) return null
  return (
    <dl
      data-testid="finding-milestones"
      className="mt-1 grid grid-cols-1 gap-x-3 gap-y-1.5 rounded border border-border/60 bg-muted/30 px-2.5 py-1.5 sm:grid-cols-[auto_1fr] type-small"
    >
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="font-medium text-muted-foreground">{item.label}</dt>
          <dd className="text-card-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Sources({ quotes }: { quotes: string[] }) {
  if (!quotes.length) return null
  return (
    <Expander compact title="Source sentences">
      <div className="flex flex-col gap-1">
        {quotes.map((q, i) => (
          <blockquote
            key={i}
            className="border-l-2 border-border pl-2 type-small text-muted-foreground"
          >
            “{q}”
          </blockquote>
        ))}
      </div>
    </Expander>
  )
}

export const directionCount = (x: QuantumDocExtraction, d: QuantumDirection) =>
  x.findings.filter((f) => f.direction === d).length
export const answeredCount = (x: QuantumDocExtraction) =>
  x.coverage.filter((c) => c.answeredBy > 0 && c.group !== 'E').length

function reviewProvenanceText(findings: QuantumFinding[]): string {
  const reviewers = Array.from(
    new Set(findings.map((f) => f.reviewedBy?.trim()).filter((v): v is string => Boolean(v)))
  )
  const latestDate = findings
    .map((f) => f.reviewedAt?.trim() ?? '')
    .filter(Boolean)
    .sort()
    .at(-1)
  if (reviewers.length > 0 && latestDate) {
    return `Reviewed by ${reviewers.join(', ')} (${latestDate}). Every source sentence was matched word for word in the document.`
  }
  if (reviewers.length > 0) {
    return `Reviewed by ${reviewers.join(', ')}. Every source sentence was matched word for word in the document.`
  }
  return 'Reviewed findings. Every source sentence was matched word for word in the document.'
}

export function QuantumDocExtractionView({ extraction }: { extraction: QuantumDocExtraction }) {
  const answered = extraction.coverage
    .filter((c) => c.answeredBy > 0 && c.group !== 'E')
    .map((c) => ({
      ...c,
      answers: extraction.findings.flatMap((f) =>
        f.answers
          .filter((a) => a.question === c.number && a.answer)
          .map((a) => ({
            text: `${a.choice && a.choice !== 'other' ? `${words(a.choice)}. ` : ''}${a.answer}`,
            quotes: a.quotes,
          }))
      ),
    }))
    .filter((c) => c.answers.length > 0)
  const std = extraction.standard
  const hasStandard = Boolean(std && stated(std.specifies))
  const hasFindings = extraction.findings.length > 0
  const hasGuidance = extraction.guidance.length > 0

  return (
    <div className="flex flex-col gap-5" data-testid="quantum-extraction-view">
      {hasStandard && std && (
        <section aria-labelledby="q-standard" className="flex flex-col gap-1">
          <h3 id="q-standard" className="type-eyebrow text-muted-foreground">
            What it specifies
          </h3>
          <p className="text-card-foreground">{std.specifies}</p>
          {(stated(std.version) || stated(std.status)) && (
            <p className="type-small text-muted-foreground">
              {[stated(std.version) ? std.version : '', stated(std.status) ? words(std.status) : '']
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
          <Sources quotes={std.quotes} />
        </section>
      )}

      {(hasFindings || (!hasStandard && !hasGuidance)) && (
        <section aria-labelledby="q-findings" className="flex flex-col gap-3">
          <h3 id="q-findings" className="type-eyebrow text-muted-foreground">
            What it found
          </h3>
          {!hasFindings && (
            <p className="type-small text-muted-foreground">
              No result, measurement or estimate was found in this document.
            </p>
          )}
          {BLOCKS.map((b) => {
            const fs = extraction.findings.filter(
              (f) => f.side === b.side && f.direction === b.direction
            )
            if (fs.length === 0) return null
            return (
              <div key={`${b.side}-${b.direction}`} className="flex flex-col gap-2">
                <p className="type-small font-semibold text-muted-foreground">{b.title}</p>
                <ol className="flex flex-col gap-3">
                  {fs.map((f, i) => (
                    <li
                      key={i}
                      className="flex flex-col gap-1 rounded-xl border border-border bg-background/50 p-2.5"
                    >
                      <p className="font-semibold text-card-foreground">{f.shown}</p>
                      <p className="type-small text-muted-foreground">
                        {[
                          TOPIC_LABEL[f.topic] ?? words(f.topic),
                          f.technology ? (TECH_LABEL[f.technology] ?? words(f.technology)) : '',
                          words(f.status),
                          stated(f.organisation) ? f.organisation : '',
                          stated(f.when) ? f.when : '',
                          isRelayed(f.claimSource) ? words(f.claimSource) : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <MilestoneFigures finding={f} />
                      <Sources quotes={f.quotes} />
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </section>
      )}

      {hasGuidance && (
        <section aria-labelledby="q-guidance" className="flex flex-col gap-2">
          <h3 id="q-guidance" className="type-eyebrow text-muted-foreground">
            What it tells defenders to do
          </h3>
          {extraction.guidance.map((g, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              <p className="text-card-foreground">{g.whatToDo}</p>
              <p className="type-small text-muted-foreground">
                {[stated(g.issuer) ? g.issuer : '', stated(g.deadline) ? `By: ${g.deadline}` : '']
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <Sources quotes={g.quotes} />
            </div>
          ))}
        </section>
      )}

      {answered.length > 0 && (
        <section aria-labelledby="q-questions" className="flex flex-col gap-3">
          <h3 id="q-questions" className="type-eyebrow text-muted-foreground">
            Answers to the questions
          </h3>
          {(['A', 'B', 'C', 'D'] as const).map((g) => {
            const qs = answered.filter((c) => c.group === g)
            if (qs.length === 0) return null
            return (
              <div key={g} className="flex flex-col gap-2">
                <p className="type-small font-semibold text-muted-foreground">{GROUP_LABEL[g]}</p>
                {qs.map((c) => (
                  <div key={c.number} className="flex flex-col gap-0.5">
                    <p className="font-semibold text-card-foreground">{c.question}</p>
                    {c.answers.map((a, i) => (
                      <div key={i}>
                        <p className="type-small">{a.text}</p>
                        <Sources quotes={a.quotes} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )
          })}
        </section>
      )}

      <p className="type-small text-muted-foreground">
        {reviewProvenanceText(extraction.findings)}
      </p>
    </div>
  )
}
