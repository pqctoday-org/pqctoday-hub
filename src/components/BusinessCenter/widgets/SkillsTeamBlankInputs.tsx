// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { FramePanel, PickerField, RoleButton, SwitchField } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import {
  FTE_PER_CRYPTO_INSTANCES,
  FTE_PER_CRYPTO_INSTANCES_PRODUCTION,
  ROLE_CROSSWALK,
  type FrameworkRoleId,
} from '@/data/roleCrosswalk'
import { ALLOCATION_ROLE_ORDER } from '@/utils/teamSizingModel'

export function SkillsTeamBlankInputs({
  onStart,
}: {
  onStart: (inputs: Record<string, string>) => void
}) {
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [role, setRole] = useState<FrameworkRoleId>('qrpm')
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
              aria-describedby="blank-team-estate-help"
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
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="blank-team-source-role">
              Sourcing per role
            </label>
            <select
              id="blank-team-source-role"
              className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={role}
              onChange={(event) => setRole(event.target.value as FrameworkRoleId)}
            >
              {ALLOCATION_ROLE_ORDER.map((id) => (
                <option key={id} value={id}>
                  {ROLE_CROSSWALK[id].label}
                </option>
              ))}
            </select>
            <PickerField
              id="blank-team-source"
              label={`${ROLE_CROSSWALK[role].label} sourcing`}
              options={[
                { value: 'build', label: 'Build' },
                { value: 'borrow', label: 'Borrow' },
                { value: 'buy', label: 'Buy' },
              ]}
              value={inputs[role] ?? ''}
              onChange={(value) => update(role, value)}
            />
          </div>
        </div>
        <p id="blank-team-estate-help" className="text-xs text-muted-foreground">
          Count cryptographic instances consistently across your inventory. Keep endpoints, HSMs and
          suppliers as separate counts.
        </p>
        <SwitchField
          id="blank-team-ot"
          label="OT in scope"
          checked={inputs.otInScope === 'true'}
          onChange={(value) => update('otInScope', String(value))}
        />
        <button
          type="button"
          className="min-h-11 px-2 text-sm text-primary underline"
          onClick={() => {
            setInputs({})
            setRole('qrpm')
          }}
        >
          Clear all
        </button>
        <RoleButton type="submit" disabled={!inputs.estateInstances}>
          Use these inputs
        </RoleButton>
      </form>
    </FramePanel>
  )
}
