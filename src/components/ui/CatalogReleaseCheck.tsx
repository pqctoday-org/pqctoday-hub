// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState } from 'react'
import { Expander } from '@/components/grammar'
import { Input } from '@/components/ui/input'

export function CatalogReleaseCheck({ version }: { version: string }) {
  const id = useId()
  const [deployed, setDeployed] = useState('')
  const recorded = version.trim()
  const candidate = deployed.trim()
  if (!recorded) return null

  return (
    <Expander
      title="Compare your deployed version"
      className="rounded-2xl border border-border px-3 py-1 text-sm"
    >
      <div className="space-y-2">
        <p>
          Catalogue release <strong>{recorded}</strong>
        </p>
        <label htmlFor={id} className="block font-medium">
          Deployed version
        </label>
        <Input id={id} value={deployed} onChange={(event) => setDeployed(event.target.value)} />
        <p role="status">
          {!candidate
            ? 'Enter the version string reported by the application.'
            : candidate === recorded
              ? 'Release label matches. Check the linked evidence for your build, enabled provider and protocol profile.'
              : 'Different release. This catalogue record leaves support for the deployed version unverified.'}
        </p>
      </div>
    </Expander>
  )
}
