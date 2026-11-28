// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { FramePanel, PickerField, RoleButton, SwitchField } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import {
  FTE_PER_CRYPTO_INSTANCES,
  FTE_PER_CRYPTO_INSTANCES_PRODUCTION,
  ROLE_CROSSWALK,
} from '@/data/roleCrosswalk'
import { ALLOCATION_ROLE_ORDER } from '@/utils/teamSizingModel'

export function SkillsTeamBlankInputs({
  onStart,
}: {
  onStart: (inputs: Record<string, string>) => void
}) {
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const update = (key: string, value: string) => setInputs((old) => ({ ...old, [key]: value }))
  return (
    <FramePanel as="section" label="Assumptions">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          onStart(inputs)
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <PickerField
            id="blank-team-stage"
            label="Sizing heuristic"
            options={[
              { value: 'early', label: `Year 1–2 (1:${FTE_PER_CRYPTO_INSTANCES})` },
              {
                value: 'production',
                label: `Production rollout (1:${FTE_PER_CRYPTO_INSTANCES_PRODUCTION})`,
              },
            ]}
            value={inputs.sizingPhase ?? ''}
            onChange={(value) => update('sizingPhase', value)}
          />
          <label className="text-sm font-medium">
            Estate-size estimate
            <Input
              type="number"
              required
              min={1}
              step={1}
              name="estateInstances"
              value={inputs.estateInstances ?? ''}
              onChange={(event) => update('estateInstances', event.target.value)}
            />
          </label>
          <label className="text-sm font-medium">
            {ROLE_CROSSWALK.qrpm.label} allocated FTE
            <Input
              type="number"
              min={0}
              step={0.01}
              value={inputs.managerFte ?? ''}
              onChange={(event) => update('managerFte', event.target.value)}
            />
          </label>
          <SwitchField
            id="blank-team-ot"
            label="OT in scope"
            checked={inputs.otInScope === 'true'}
            onChange={(value) => update('otInScope', String(value))}
          />
        </div>
        <details>
          <summary className="cursor-pointer text-sm font-medium">Sourcing per role</summary>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {ALLOCATION_ROLE_ORDER.map((role) => (
              <PickerField
                key={role}
                id={`blank-team-source-${role}`}
                label={ROLE_CROSSWALK[role].label}
                options={[
                  { value: 'build', label: 'Build' },
                  { value: 'borrow', label: 'Borrow' },
                  { value: 'buy', label: 'Buy' },
                ]}
                value={inputs[role] ?? ''}
                onChange={(value) => update(role, value)}
              />
            ))}
          </div>
        </details>
        <RoleButton type="submit" disabled={!inputs.estateInstances}>
          Use these inputs
        </RoleButton>
      </form>
    </FramePanel>
  )
}
