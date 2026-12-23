// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Federal Mandate Explorer.
 *
 * Answers the question that actually decides a programme's deadline: is this
 * system a National Security System or not? The two answers lead to different
 * instruments, different obligations, and — critically — separately set
 * deadlines: CNSA 2.0 for National Security Systems, Executive Order 14412 for
 * federal civilian high value assets and high impact systems.
 */
import { useMemo, useState } from 'react'
import { Landmark, ExternalLink, CalendarClock } from 'lucide-react'
import { Link } from 'react-router'
import { FEDERAL_MANDATES } from '../data/mandateData'
import { CNSA_MILESTONES } from '../data/cnsaData'
import { RoleButton } from '@/components/grammar'

type SystemKind = 'nss' | 'civilian' | 'contractor'

const KINDS: { id: SystemKind; label: string; blurb: string }[] = [
  {
    id: 'nss',
    label: 'National Security System',
    blurb:
      'Follows CNSSP 15 and the CNSA 2.0 dates. National Security Systems are not covered by the civilian Executive Order 14412 and OMB M-26-15 deadlines.',
  },
  {
    id: 'civilian',
    label: 'Federal civilian system',
    blurb:
      'Follows the QCCPA, the OMB memoranda and Executive Order 14412: inventory and annual reporting of quantum-vulnerable systems, plus dated PQC deadlines for high value assets and high impact systems (key establishment by 31 December 2030, digital signatures by 31 December 2031). National Security Systems are excluded from these deadlines and follow CNSSP 15 instead.',
  },
  {
    id: 'contractor',
    label: 'Nonfederal system handling CUI',
    blurb:
      'Reached by NIST SP 800-171 Rev. 3 (and CMMC where it applies) even with no National Security System involvement at all. DoD’s CMMC briefing (cleared for open publication 21 January 2025) says CMMC assessments remain against Rev. 2 until DoD formally adopts Rev. 3 through rulemaking. Executive Order 14412 also directs a proposed Federal Acquisition Regulation rule that would require covered contractors to comply with NIST FIPS, including all applicable FIPS incorporating PQC-compliant algorithms, by 31 December 2030; the order directs that proposed rule and is not itself the rule.',
  },
]

const RELEVANT: Record<SystemKind, string[]> = {
  nss: ['cnssp-15'],
  civilian: ['qccpa', 'omb-m-23-02', 'omb-m-26-15', 'eo-14306', 'eo-14412'],
  contractor: ['sp-800-171r3', 'eo-14412'],
}

export const MandateExplorer = () => {
  const [kind, setKind] = useState<SystemKind>('nss')
  const chosen = KINDS.find((k) => k.id === kind) ?? KINDS[0]
  const mandates = useMemo(
    () => FEDERAL_MANDATES.filter((m) => RELEVANT[kind].includes(m.id)),
    [kind]
  )

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Landmark size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="type-section-title">Federal Mandate Explorer</h3>
            <p className="text-sm text-muted-foreground">
              Which instruments bind a system, and whether it has a dated deadline at all.
            </p>
          </div>
        </div>

        <fieldset className="border-0 p-0 m-0">
          <legend className="type-eyebrow text-muted-foreground mb-1.5">System type</legend>
          <div className="flex flex-wrap gap-1.5">
            {KINDS.map((k) => (
              <RoleButton
                emphasis="primary"
                key={k.id}
                type="button"
                onClick={() => setKind(k.id)}
                className="px-3 py-1 text-xs"
                aria-pressed={kind === k.id}
              >
                {k.label}
              </RoleButton>
            ))}
          </div>
        </fieldset>

        <p className="text-sm text-muted-foreground">{chosen.blurb}</p>
      </section>

      <section className="space-y-3">
        {mandates.map((m) => (
          <div key={m.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="type-block-title">{m.label}</h4>
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                {m.instrument}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Applies to: {m.appliesTo}</p>
            <p className="mt-2 text-sm text-muted-foreground">{m.obligation}</p>
            <Link
              to={`/library?ref=${encodeURIComponent(m.libraryRef)}`}
              className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink size={12} /> Open the source document
            </Link>
          </div>
        ))}
      </section>

      {kind === 'nss' ? (
        <section className="rounded-2xl border border-border bg-card p-6">
          <h4 className="type-block-title inline-flex items-center gap-2">
            <CalendarClock size={16} className="text-primary" /> Your dated milestones
          </h4>
          <ol className="mt-3 space-y-2">
            {CNSA_MILESTONES.map((m) => (
              <li key={m.date} className="text-sm">
                <strong className="text-primary">{m.date}</strong>{' '}
                <span className="text-muted-foreground">{m.requirement}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : kind === 'civilian' ? (
        <section className="rounded-2xl border border-border bg-card p-6 space-y-3">
          <h4 className="type-block-title inline-flex items-center gap-2">
            <CalendarClock size={16} className="text-primary" /> Your dated milestones (EO 14412
            &amp; OMB M-26-15)
          </h4>
          <ol className="space-y-2">
            <li className="text-sm">
              <strong className="text-primary">31 December 2030</strong>{' '}
              <span className="text-muted-foreground">
                Move all federal civilian high value assets and high impact systems to PQC for key
                establishment (EO 14412 Section 4(b)).
              </span>
            </li>
            <li className="text-sm">
              <strong className="text-primary">31 December 2031</strong>{' '}
              <span className="text-muted-foreground">
                Move all federal civilian high value assets and high impact systems to PQC for
                digital signatures (EO 14412 Section 4(b)).
              </span>
            </li>
            <li className="text-sm">
              <strong className="text-primary">2035</strong>{' '}
              <span className="text-muted-foreground">
                Planning target: the final phase of OMB M-26-15 covers the remaining systems, based
                on risk and available products, and NSM-10 sets the goal of mitigating as much
                quantum risk as is feasible.
              </span>
            </li>
          </ol>
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">The CNSA 2.0 dates do not apply here.</strong>{' '}
            National Security Systems follow CNSSP 15; federal civilian systems follow QCCPA, OMB
            M-23-02 / M-26-15, and Executive Order 14412. Programmes sometimes adopt CNSA 2.0
            voluntarily as a planning anchor — which is reasonable, as long as it is not described
            to auditors as a requirement.
          </p>
        </section>
      ) : (
        <section className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">The CNSA 2.0 dates do not apply here.</strong> The
            obligations are the instruments listed above: for nonfederal systems handling CUI, NIST
            SP 800-171 Rev. 3 (with CMMC assessments remaining against Rev. 2 until DoD adopts Rev.
            3 through rulemaking), while Executive Order 14412 Section 6(c) only directs a proposed
            FAR rule targeting 31 December 2030 compliance with NIST FIPS incorporating PQC — the
            order is not itself a final FAR rule. Programmes in this category often adopt the CNSA
            2.0 dates voluntarily as a planning anchor — which is reasonable, as long as it is not
            described to auditors as a requirement.
          </p>
        </section>
      )}
    </div>
  )
}
