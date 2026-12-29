// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type FC } from 'react'
import { ChoiceChips } from '@/components/grammar'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import {
  OPERATOR_TESTS,
  TEST_CLOSING,
  TEST_FIGURES,
  TEST_INTRO,
  TEST_STATEMENTS,
  type Verdict,
} from '../data/testResult'
import { StepDone } from './StepDone'

const VERDICTS: { value: Verdict; label: string }[] = [
  { value: 'shows', label: 'The figures show it' },
  { value: 'does-not-show', label: 'They do not show it' },
  { value: 'needs-own-test', label: 'Needs your own test' },
]
const labelOf = (v: Verdict) => VERDICTS.find((o) => o.value === v)?.label ?? ''

export const ReadTestResult: FC = () => {
  const [answers, setAnswers] = useState<ReadonlyMap<string, Verdict>>(new Map())
  const done = answers.size === TEST_STATEMENTS.length
  const right = TEST_STATEMENTS.filter((s) => answers.get(s.id) === s.answer).length

  return (
    <div className="space-y-6">
      <p className="type-body text-foreground/90">{TEST_INTRO}</p>
      <ResponsiveTable
        caption="Published GSMA PQ.06 figures"
        head={['Measurement', 'Before', 'With hybrid key exchange', 'How to read it']}
        size="sm"
        strongFirstColumn
        rows={TEST_FIGURES.map((f) => [f.label, f.before, f.after, f.note])}
      />
      <ol className="space-y-4">
        {TEST_STATEMENTS.map((s, i) => {
          const chosen = answers.get(s.id)
          return (
            <li key={s.id} className="space-y-3 rounded-xl border border-border bg-card p-4">
              <p className="type-body text-foreground">
                <strong>{i + 1}. </strong>
                {s.text}
              </p>
              <ChoiceChips
                label={`Judge statement ${i + 1}`}
                options={VERDICTS}
                value={chosen ?? ''}
                onChange={(v) => {
                  const next = VERDICTS.find((o) => o.value === v)
                  if (next) setAnswers((prev) => new Map(prev).set(s.id, next.value))
                }}
              />
              {chosen && (
                <p className="type-body text-foreground/90" role="status">
                  <strong>
                    {chosen === s.answer ? 'Correct. ' : `Better answer: ${labelOf(s.answer)}. `}
                  </strong>
                  {s.why}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {done && (
        <section className="space-y-3" aria-label="What to test before rollout">
          <h3 className="type-block-title">What to test before rollout: advice from this lesson</h3>
          <ul className="space-y-3">
            {OPERATOR_TESTS.map((t) => (
              <li key={t.title} className="type-body text-foreground/90">
                <strong className="text-foreground">{t.title}. </strong>
                {t.text}
              </li>
            ))}
          </ul>
          <p className="type-body text-foreground/90">{TEST_CLOSING}</p>
        </section>
      )}
      <StepDone
        stepId="read-test-result"
        stepIndex={1}
        ready={done}
        remaining={`${answers.size} of ${TEST_STATEMENTS.length} statements judged, ${right} correct.`}
      />
    </div>
  )
}
