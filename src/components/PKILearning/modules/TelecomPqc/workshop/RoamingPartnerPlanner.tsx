// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type FC } from 'react'
import { ChoiceChips, RoleButton } from '@/components/grammar'
import {
  PLANNER_CLOSING,
  PLANNER_INTRO,
  PLANNER_OPTIONS,
  ROAMING_PARTNERS,
  type Connects,
  type Exposed,
  type PlannerQuestion,
  type PolicyId,
  type PolicyResult,
} from '../data/roamingPartners'
import { StepDone } from './StepDone'

const QUESTIONS: readonly { id: PlannerQuestion; label: string }[] = [
  { id: 'mode', label: '1. How does the signaling reach this partner?' },
  { id: 'data', label: '2. What crosses the link?' },
  { id: 'protection', label: '3. What protects it today?' },
]

const POLICIES: { value: PolicyId; label: string }[] = [
  { value: 'require', label: 'Require quantum-safe' },
  { value: 'prefer', label: 'Prefer, allow fallback' },
  { value: 'classical', label: 'Keep classical, dated plan' },
  { value: 'tunnel', label: 'Add a quantum-safe tunnel' },
]

const CONNECTS: Record<Connects, string> = {
  yes: 'Sessions connect',
  no: 'Sessions do not start',
  untested: 'Not known until tested',
}

export function exposureLabel(result: PolicyResult): string {
  if (result.connects === 'no') return 'No new traffic to record'
  const label: Record<Exposed, string> = {
    yes: 'Can be recorded now and decrypted later',
    partly: 'Partly exposed',
    depends: 'Depends on what the tunnel covers',
    no: 'Not exposed to later decryption',
    unknown: 'Not known until tested or logged',
  }
  return label[result.exposed]
}

type Answers = Partial<Record<PlannerQuestion, string>>
interface PartnerState {
  answers: Answers
  checked: boolean
  policy: PolicyId | ''
}
const EMPTY: PartnerState = { answers: {}, checked: false, policy: '' }

export const RoamingPartnerPlanner: FC = () => {
  const [partnerId, setPartnerId] = useState(ROAMING_PARTNERS[0].id)
  const [states, setStates] = useState<ReadonlyMap<string, PartnerState>>(new Map())
  const partner = ROAMING_PARTNERS.find((p) => p.id === partnerId) ?? ROAMING_PARTNERS[0]
  const stateOf = (id: string) => states.get(id) ?? EMPTY
  const state = stateOf(partner.id)
  const update = (patch: Partial<PartnerState>) =>
    setStates((prev) =>
      new Map(prev).set(partner.id, { ...(prev.get(partner.id) ?? EMPTY), ...patch })
    )

  const answered = QUESTIONS.every((q) => state.answers[q.id])
  const policy = POLICIES.find((p) => p.value === state.policy)
  const result = policy ? partner.results[policy.value] : undefined
  const planned = ROAMING_PARTNERS.filter((p) => stateOf(p.id).policy).length

  return (
    <div className="space-y-6">
      <p className="type-body text-foreground/90">{PLANNER_INTRO}</p>

      <ChoiceChips
        label="Roaming partner"
        value={partner.id}
        onChange={setPartnerId}
        options={ROAMING_PARTNERS.map((p) => ({
          value: p.id,
          label: p.name,
          suffix: stateOf(p.id).policy ? 'planned' : undefined,
        }))}
      />

      <section
        className="space-y-5 rounded-xl border border-border bg-card p-5"
        aria-label={partner.name}
      >
        <div className="space-y-1">
          <h3 className="type-block-title">{partner.name}</h3>
          <p className="type-body text-foreground/90">{partner.situation}</p>
        </div>

        {QUESTIONS.map((q) => {
          const chosen = state.answers[q.id] ?? ''
          const right = PLANNER_OPTIONS[q.id].find((o) => o.id === partner.answers[q.id])
          return (
            <fieldset key={q.id} className="space-y-2">
              <legend className="type-block-title">{q.label}</legend>
              {PLANNER_OPTIONS[q.id].map((o) => (
                <label
                  key={o.id}
                  className="flex min-h-touch cursor-pointer items-center gap-2 type-body sm:min-h-0"
                >
                  <input
                    type="radio"
                    name={`${partner.id}-${q.id}`}
                    checked={chosen === o.id}
                    disabled={state.checked}
                    onChange={() => update({ answers: { ...state.answers, [q.id]: o.id } })}
                  />
                  <span>{o.label}</span>
                </label>
              ))}
              {state.checked && (
                <p className="type-small text-foreground">
                  {chosen === partner.answers[q.id]
                    ? 'Correct.'
                    : `The better answer: ${right?.label}.`}
                </p>
              )}
            </fieldset>
          )
        })}

        {!state.checked ? (
          <RoleButton
            emphasis="primary"
            disabled={!answered}
            onClick={() => update({ checked: true })}
          >
            Check my answers
          </RoleButton>
        ) : (
          <>
            <p className="type-body text-foreground/90" role="status">
              {partner.answerNote}
            </p>
            <div className="space-y-2">
              <h4 className="type-block-title">4. Choose a policy for {partner.name}</h4>
              <ChoiceChips
                label={`Policy for ${partner.name}`}
                options={POLICIES}
                value={state.policy}
                onChange={(v) => {
                  const next = POLICIES.find((p) => p.value === v)
                  if (next) update({ policy: next.value })
                }}
              />
            </div>
            {result && (
              <div
                className="space-y-3 rounded-lg border border-border bg-muted/40 p-4"
                aria-live="polite"
              >
                <dl className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="type-eyebrow text-muted-foreground">Connection</dt>
                    <dd className="type-body font-semibold">{CONNECTS[result.connects]}</dd>
                  </div>
                  <div>
                    <dt className="type-eyebrow text-muted-foreground">Exposure to recording</dt>
                    <dd className="type-body font-semibold">{exposureLabel(result)}</dd>
                  </div>
                </dl>
                <p className="type-body text-foreground/90">{result.text}</p>
                <p className="type-body text-foreground/90">
                  <strong>Next step: </strong>
                  {partner.nextStep}
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {planned === ROAMING_PARTNERS.length && (
        <p className="type-body text-foreground/90">{PLANNER_CLOSING}</p>
      )}
      <StepDone
        stepId="roaming-partner-planner"
        stepIndex={0}
        ready={planned === ROAMING_PARTNERS.length}
        remaining={`${planned} of ${ROAMING_PARTNERS.length} partners have a policy.`}
      />
    </div>
  )
}
