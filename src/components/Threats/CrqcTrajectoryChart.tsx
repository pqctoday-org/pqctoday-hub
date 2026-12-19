// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'
import { Heading, HeadingLevelBelow, useHeadingLevel } from '@/components/grammar'
import {
  CRQC_DRIVERS,
  CRQC_DRIVER_MILESTONES,
  CRQC_MODALITY_TRACKS,
  CURRENT_QUANTUM_COMPUTERS,
} from '@/components/PKILearning/modules/QuantumThreats/data/quantumConstants'

const AXES = [
  'Hardware',
  'Algorithms',
  'Error correction',
  'Noise reduction',
  'AI / ML',
  'HPC / architecture',
] as const

export interface CrqcTrajectoryChartProps {
  /** Drop the outer glass-panel card frame when rendered inside a ModuleShell workshop step. */
  embedded?: boolean
}

/** Evidence-led CRQC progress view. Demonstrations and roadmaps stay separate. */
export const CrqcTrajectoryChart: React.FC<CrqcTrajectoryChartProps> = ({ embedded = false }) => {
  const headingLevel = useHeadingLevel()
  const descriptions = useMemo(
    () => new Map(CRQC_DRIVERS.map((driver) => [driver.category, driver.layman])),
    []
  )
  const milestones = useMemo(() => {
    const map = new Map<string, typeof CRQC_DRIVER_MILESTONES>()
    for (const item of CRQC_DRIVER_MILESTONES)
      map.set(item.axis, [...(map.get(item.axis) ?? []), item])
    return map
  }, [])
  const demonstrations = useMemo(
    () =>
      [...CURRENT_QUANTUM_COMPUTERS]
        .filter((machine) => machine.estimatedLogicalQubits > 0)
        .sort((a, b) => b.year - a.year || b.estimatedLogicalQubits - a.estimatedLogicalQubits),
    []
  )

  return (
    <section
      className={embedded ? 'space-y-3' : 'glass-panel glass-panel-row p-3'}
      aria-labelledby="crqc-trajectory-heading"
      data-testid="crqc-trajectory-chart"
    >
      <Heading id="crqc-trajectory-heading" className="type-block-title">
        CRQC progress evidence
      </Heading>
      <p className="mt-0.5 type-small leading-relaxed text-muted-foreground">
        These are discrete demonstrations and disclosed roadmaps—not a trajectory to Q-Day.
        Logical-qubit counts are not directly comparable unless code distance, error rate,
        operations and runtime are also comparable. No percentage or arrival date is inferred.
      </p>

      <HeadingLevelBelow level={headingLevel}>
        <div className="mt-3">
          <Heading className="type-eyebrow text-muted-foreground">
            Recorded demonstrations in this curated list
          </Heading>
          <ul className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {demonstrations.map((machine) => (
              <li
                key={`${machine.vendor}-${machine.name}`}
                className="rounded-md border border-border bg-background/40 p-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="type-small font-semibold text-foreground">
                    {machine.vendor} {machine.name}
                  </span>
                  <span className="shrink-0 type-small font-medium text-primary">
                    {machine.year} · {machine.estimatedLogicalQubits} recorded LQ
                  </span>
                </div>
                <p className="mt-1 type-small leading-snug text-muted-foreground">
                  {machine.notes}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4">
          <Heading className="type-eyebrow text-muted-foreground">
            Technology tracks · progress and challenge to scale
          </Heading>
          <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {CRQC_MODALITY_TRACKS.map((track) => (
              <div
                key={track.technology}
                className="rounded-md border border-border bg-background/40 p-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="type-small font-semibold text-foreground">
                    {track.technology}
                  </span>
                  <span className="shrink-0 type-small font-medium text-primary">
                    {track.bestLogical > 0
                      ? `${track.bestLogical} recorded LQ`
                      : 'No logical demonstration listed'}
                  </span>
                </div>
                <div className="type-small text-muted-foreground">{track.vendors}</div>
                <p className="mt-1.5 type-small leading-snug text-muted-foreground">
                  <span className="font-semibold text-success-legible">Recent progress: </span>
                  {track.recentProgress}
                </p>
                <p className="mt-1 type-small leading-snug text-muted-foreground">
                  <span className="font-semibold text-warning">Challenge to scale: </span>
                  {track.scaleChallenge}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <Heading className="type-eyebrow text-muted-foreground">
            Contributing factors · demonstrated milestones and roadmaps
          </Heading>
          <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AXES.map((axis) => (
              <div key={axis} className="rounded-md border border-border bg-background/40 p-2.5">
                <span className="type-small font-semibold text-foreground">{axis}</span>
                <p className="mt-1 type-small leading-snug text-muted-foreground">
                  {descriptions.get(axis)}
                </p>
                <ul className="mt-1.5 space-y-1">
                  {(milestones.get(axis) ?? []).map((item) => (
                    <li
                      key={`${axis}-${item.year}-${item.short}`}
                      className="rounded border border-border px-1.5 py-0.5 type-small text-muted-foreground"
                    >
                      <span className="font-medium text-foreground">{item.year}</span>{' '}
                      <span>{item.label}</span> · {item.forecast ? 'roadmap' : 'demonstrated'}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </HeadingLevelBelow>
    </section>
  )
}
