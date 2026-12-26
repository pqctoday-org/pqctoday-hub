// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { CheckCircle2, LifeBuoy, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  evaluateW10Plan,
  w10SupportsDelay,
  W10_DELAY_LABELS,
  W10_MECHANISM_LABELS,
  type HolderProfileId,
  type RecoveryMechanismId,
  type W10PlanConfig,
} from '../data/lifecycleOpsData'

const HOLDERS: { id: HolderProfileId; label: string; summary: string }[] = [
  {
    id: 'custody-desk',
    label: 'Institutional Custody Desk',
    summary: 'Multi-operator quorum with regulated continuity.',
  },
  {
    id: 'family-office',
    label: 'Family Office',
    summary: 'Multi-generational treasury balancing duress and inheritance.',
  },
  {
    id: 'individual',
    label: 'Individual Self-Custody',
    summary: 'Single-owner vault needing safe heir handover.',
  },
]

const MECHANISMS = Object.keys(W10_MECHANISM_LABELS) as RecoveryMechanismId[]

export const RecoveryInheritanceWorkshop: React.FC = () => {
  const [config, setConfig] = useState<W10PlanConfig>({
    holder: 'family-office',
    mechanism: 'miniscript-timelock',
    delayWindow: '90-days-plus',
    independentGuardianChannels: true,
    rehearsedSchedule: true,
    heirPath: 'sealed-quorum-or-timelock',
  })

  const evaluation = evaluateW10Plan(config)
  const canDelay = w10SupportsDelay(config.mechanism)
  const shownDelay = canDelay ? config.delayWindow : 'none'

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="type-block-title flex items-center gap-2">
          <LifeBuoy size={16} className="text-primary" aria-hidden="true" />
          W10: Configure Holder Profile, Recovery Mechanism &amp; Heir Path
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {HOLDERS.map((h) => (
            <Button
              key={h.id}
              variant={config.holder === h.id ? 'default' : 'outline'}
              onClick={() => setConfig((prev) => ({ ...prev, holder: h.id }))}
              className="h-auto p-3 flex flex-col items-start text-left whitespace-normal"
            >
              <span className="text-xs font-bold">{h.label}</span>
              <span className="type-small opacity-80 mt-0.5">{h.summary}</span>
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {MECHANISMS.map((id) => (
            <Button
              key={id}
              variant={config.mechanism === id ? 'default' : 'outline'}
              onClick={() => setConfig((prev) => ({ ...prev, mechanism: id }))}
              className="h-auto py-2 px-3 text-xs justify-start text-left whitespace-normal"
            >
              {/* eslint-disable-next-line security/detect-object-injection */}
              {W10_MECHANISM_LABELS[id]}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
          <div className="border-t border-border pt-3 space-y-2">
            <span className="font-semibold text-foreground block">
              Recovery Delay &amp; Veto Window
            </span>
            <div className="flex flex-wrap gap-2">
              {(['none', '7-days', '90-days-plus'] as const).map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={shownDelay === d ? 'default' : 'outline'}
                  disabled={!canDelay && d !== 'none'}
                  onClick={() => setConfig((prev) => ({ ...prev, delayWindow: d }))}
                >
                  {/* eslint-disable-next-line security/detect-object-injection */}
                  {W10_DELAY_LABELS[d]}
                </Button>
              ))}
            </div>
            <p className="text-muted-foreground">
              {!canDelay
                ? 'Shares, backup cards and recovery kits have no built-in delay or veto.'
                : config.mechanism === 'smart-account-guardians'
                  ? 'During the delay, the owner can cancel (veto) the recovery.'
                  : 'A Bitcoin timelock sets when a recovery path opens. It has no veto; the owner can move the coins first.'}
            </p>
          </div>

          <div className="border-t border-border pt-3 space-y-2">
            <span className="font-semibold text-foreground block">Heir / Succession Path</span>
            <div className="flex flex-wrap gap-2">
              {(['none', 'seed-in-will', 'sealed-quorum-or-timelock'] as const).map((hp) => (
                <Button
                  key={hp}
                  size="sm"
                  variant={config.heirPath === hp ? 'default' : 'outline'}
                  onClick={() => setConfig((prev) => ({ ...prev, heirPath: hp }))}
                >
                  {hp === 'none'
                    ? 'None'
                    : hp === 'seed-in-will'
                      ? 'Seed in will'
                      : 'Sealed quorum / timelock'}
                </Button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/20 cursor-pointer max-md:min-h-touch">
            <input
              type="checkbox"
              checked={config.independentGuardianChannels}
              onChange={() =>
                setConfig((prev) => ({
                  ...prev,
                  independentGuardianChannels: !prev.independentGuardianChannels,
                }))
              }
            />
            <span>Guardians verified on independent out-of-band channels</span>
          </label>

          <label className="flex items-center gap-2 p-3 rounded-lg border border-border bg-muted/20 cursor-pointer max-md:min-h-touch">
            <input
              type="checkbox"
              checked={config.rehearsedSchedule}
              onChange={() =>
                setConfig((prev) => ({ ...prev, rehearsedSchedule: !prev.rehearsedSchedule }))
              }
            />
            <span>Scheduled recovery rehearsals logged with canary keys</span>
          </label>
        </div>
      </div>

      {/* 5-event evaluation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {evaluation.outcomes.map((o) => (
          <div
            key={o.eventId}
            className={`p-4 rounded-xl border space-y-1 ${
              o.status === 'handled'
                ? 'bg-status-success/10 border-status-success/30'
                : 'bg-status-warning/10 border-status-warning/30'
            }`}
          >
            <div className="flex items-center gap-2">
              {o.status === 'handled' ? (
                <CheckCircle2
                  size={15}
                  className="text-status-success shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <ShieldAlert
                  size={15}
                  className="text-status-warning shrink-0"
                  aria-hidden="true"
                />
              )}
              <h4 className="type-eyebrow">{o.eventLabel}</h4>
            </div>
            <p className="text-xs text-muted-foreground">{o.detail}</p>
          </div>
        ))}
      </div>

      {/* SPOFs and G1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <h4 className="type-block-title">Single Points of Failure Flagged</h4>
          {evaluation.singlePointsOfFailure.length === 0 ? (
            <p className="text-status-success">
              No major single points of failure flagged in this sample plan.
            </p>
          ) : (
            <ul className="list-disc pl-4 space-y-1 text-status-warning">
              {evaluation.singlePointsOfFailure.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <h4 className="type-block-title">Authority Assumptions</h4>
          <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
            {evaluation.g1Assumptions.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
