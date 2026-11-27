// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Where a Playground tool runs, drawn under its brief (owner decision 28: the tool page starts
 * with its description, where it runs, device warnings and the lesson link). It says whether the
 * tool runs in the browser or in the sandbox runtime, gives a sandbox scenario its Start action,
 * and names what this device is missing when the tool declares requirements it does not meet.
 * The words are the ones the catalogue's tool preview carried before it was removed.
 */
import { ExternalLink } from 'lucide-react'
import { Chip, RoleButton } from '@/components/grammar'
import {
  useDeviceCapabilities,
  unmetRequirements,
  REQUIREMENT_LABELS,
} from '@/hooks/useDeviceCapabilities'
import { useSandboxStore, isSandboxAvailable } from '@/store/useSandboxStore'
import { SANDBOX_ACCESS_URL } from '../cryptoLabMeta'
import { WORKSHOP_TOOLS } from '../workshopRegistry'

/**
 * Where an in-browser tool runs, as one line inside the brief card ("Runs: In-browser"). A tool
 * that has more to say (a sandbox scenario, a device warning) says it in `ToolRunContext` below.
 */
export function ToolRunsLine({ toolId }: { toolId: string }) {
  const tool = WORKSHOP_TOOLS.find((t) => t.id === toolId)
  if (!tool || tool.sandbox) return null
  return (
    <span role="region" aria-label="Where it runs" data-tool-run-context data-tool-run-line>
      Runs: <span>In-browser</span>
    </span>
  )
}

export function ToolRunContext({ toolId }: { toolId: string }) {
  const tool = WORKSHOP_TOOLS.find((t) => t.id === toolId)
  const caps = useDeviceCapabilities()
  const status = useSandboxStore((s) => s.status)
  const probe = useSandboxStore((s) => s.probe)
  if (!tool) return null
  const runtimeOn = isSandboxAvailable(status)
  const unmet =
    !tool.sandbox && tool.requires.length > 0 ? unmetRequirements(tool.requires, caps) : []
  // An in-browser tool with nothing to warn about says where it runs inside the brief card.
  if (!tool.sandbox && unmet.length === 0) return null
  return (
    <section aria-label="Where it runs" data-tool-run-context className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Chip family="category" word={tool.sandbox ? 'Sandbox' : 'In-browser'} />
        {tool.sandbox && !runtimeOn && (
          <p className="type-small">
            Runs in an access-gated Docker container. Connect the sandbox runtime to launch it.
          </p>
        )}
      </div>
      {tool.sandbox && !runtimeOn && (
        <div className="flex flex-wrap items-center gap-3">
          <RoleButton
            emphasis="primary"
            onClick={() => void probe()}
            disabled={status === 'checking'}
            data-tool-start-runtime
          >
            Start sandbox runtime
          </RoleButton>
          <a
            href={SANDBOX_ACCESS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 type-small text-primary-legible underline underline-offset-2"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Container access required — request access
          </a>
        </div>
      )}
      {unmet.length > 0 && (
        <div role="note" data-tool-device-warning className="flex flex-col gap-1">
          <p className="type-small font-semibold">This tool will not run on this device</p>
          <p className="type-small text-muted-foreground">
            It needs {unmet.map((r) => REQUIREMENT_LABELS[r]).join(' and ')}. The rest of the page
            still works — the live crypto steps are what require it.
          </p>
        </div>
      )}
    </section>
  )
}
