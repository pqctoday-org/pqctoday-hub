// SPDX-License-Identifier: AGPL-3.0-only
// PROTOTYPE: a document's proposed (not approved) findings, as the record viewer's detail panel.
// Information first: what it found and its answers in plain words. The supporting sentences and
// the test conditions sit behind a "Source sentences" disclosure. Only questions the document
// addresses are shown; a finding relayed from another source says so.
import { Expander } from '@/components/grammar'
import type { AiDocExtraction } from '@/data/aiPrototype'

const GROUP_LABEL: Record<string, string> = {
  A: 'Finding weaknesses',
  B: 'Fixing and responding',
  C: 'Threats to cryptography and to AI',
}

const TOPIC_LABEL: Record<string, string> = {
  threat: 'Threat',
  detection: 'Detection',
  remediation: 'Remediation',
  'protecting-ai': 'Protecting AI',
  governance: 'Governance',
}

/** "independent-test" reads "Independent test". */
const words = (v: string) => {
  const s = v.replace(/-/g, ' ').trim()
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

const isRelayed = (claimSource: string) => claimSource.startsWith('relayed from ')

function Sources({ quotes, conditions }: { quotes: string[]; conditions?: string }) {
  const shownConditions = conditions && conditions.toLowerCase() !== 'not stated' ? conditions : ''
  if (!quotes.length && !shownConditions) return null
  return (
    <Expander compact title="Source sentences">
      <div className="flex flex-col gap-1">
        {shownConditions && (
          <p className="type-small text-muted-foreground">
            <span className="font-semibold">Conditions: </span>
            {shownConditions}
          </p>
        )}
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

export const answeredCount = (x: AiDocExtraction) =>
  x.coverage.filter((c) => c.answeredBy > 0).length
export const relayedCount = (x: AiDocExtraction) =>
  x.findings.filter((f) => isRelayed(f.claimSource)).length

export function AiDocExtractionView({ extraction }: { extraction: AiDocExtraction }) {
  const answered = extraction.coverage
    .filter((c) => c.answeredBy > 0 && c.group !== 'D')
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
  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby="ai-findings" className="flex flex-col gap-3">
        <h3 id="ai-findings" className="type-eyebrow text-muted-foreground">
          What it found
        </h3>
        <ol className="flex flex-col gap-3">
          {extraction.findings.map((f, i) => (
            <li key={i} className="flex flex-col gap-0.5">
              <p className="font-semibold text-card-foreground">{f.shown}</p>
              {f.result && f.result.toLowerCase() !== 'no number' && (
                <p className="type-small">{f.result}</p>
              )}
              <p className="type-small text-muted-foreground">
                {[
                  TOPIC_LABEL[f.topic] ?? words(f.topic),
                  isRelayed(f.claimSource) ? words(f.claimSource) : '',
                  f.models.filter((m) => m !== 'not named').join(', '),
                  words(f.evidence),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <Sources quotes={f.quotes} conditions={f.conditions} />
            </li>
          ))}
        </ol>
      </section>

      {answered.length > 0 && (
        <section aria-labelledby="ai-questions" className="flex flex-col gap-3">
          <h3 id="ai-questions" className="type-eyebrow text-muted-foreground">
            Answers to the questions
          </h3>
          {(['A', 'B', 'C'] as const).map((g) => {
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
        Proposed, not yet reviewed. Every source sentence was matched word for word in the document.
      </p>
    </div>
  )
}
