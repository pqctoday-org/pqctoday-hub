// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Network } from 'lucide-react'
import { buttonVariants } from '../ui/button-variants'
import { Skeleton } from '../ui/skeleton'
import { Chip, EmptyState, FramePanel, ROLE_VARIANT, RoleButton } from '@/components/grammar'
import { SANDBOX_SCENARIOS, SANDBOX_TRACKS } from '@/data/sandboxScenarios'
import { SANDBOX_TOOL_RECORDS } from '@/data/generated/tools.generated'
import { getSandboxProtocolRef, protocolMatrixHref } from '@/data/sandboxProtocolMapping'
import { resolveSandboxSession } from '@/services/sandboxOrchestrator'
import type { SandboxSession } from '@/services/sandboxOrchestrator'

const DEFAULT_BASE_URL = 'http://localhost:4000'
const HEALTH_PATH = '/api/status'
const REACHABILITY_TIMEOUT_MS = 3000
const MIN_HEIGHT = 480
const MAX_HEIGHT = 1600
const TOOL_ID_PREFIX = 'sbx-'

type Reachability = 'checking' | 'reachable' | 'unreachable' | 'unset'

function useSandboxStaticBaseUrl(): string | null {
  const raw = import.meta.env.VITE_SANDBOX_BASE_URL as string | undefined
  const trimmed = (raw ?? DEFAULT_BASE_URL).trim()
  return trimmed.length > 0 ? trimmed.replace(/\/$/, '') : null
}

function useOrchestratorConfigured(): boolean {
  const raw = import.meta.env.VITE_SANDBOX_ORCHESTRATOR_URL as string | undefined
  return (raw ?? '').trim().length > 0
}

interface EmbedConfigPayload {
  vendorId: string
  vendorName: string
  userId: string
  scenarioId: string
  allowedRoutes: string[]
  allowedOrigins: string[]
  theme: 'dark' | 'light'
  persona?: string
  sessionId?: string
  expiresAt?: number
}

export function SandboxScenarioEmbed({
  scenarioId: scenarioIdProp,
  hideTitle = false,
  hideUseCase = false,
}: {
  scenarioId?: string
  /** The page already names the scenario in its H1 (the Playground tool frame). */
  hideTitle?: boolean
  /** The page already shows the scenario's text in its brief. */
  hideUseCase?: boolean
} = {}) {
  // Route usage reads the scenario id from the `:toolId` param; the simulation
  // mounts this headless and passes `scenarioId` directly (no /playground route).
  const { toolId } = useParams<{ toolId: string }>()
  const scenarioId =
    scenarioIdProp ??
    (toolId?.startsWith(TOOL_ID_PREFIX) ? toolId.slice(TOOL_ID_PREFIX.length) : toolId)
  const scenario = useMemo(() => SANDBOX_SCENARIOS.find((s) => s.id === scenarioId), [scenarioId])
  // The track a scenario belongs to is a column of its row in the tools data file.
  const track = useMemo(() => {
    const trackId = SANDBOX_TOOL_RECORDS.find(
      (r) => r.toolId === `${TOOL_ID_PREFIX}${scenario?.id}`
    )?.sandboxTrack
    return SANDBOX_TRACKS.find((t) => t.id === trackId)
  }, [scenario])
  const protocolRef = useMemo(
    () => (scenarioId ? getSandboxProtocolRef(scenarioId) : undefined),
    [scenarioId]
  )

  const staticBaseUrl = useSandboxStaticBaseUrl()
  const orchestratorConfigured = useOrchestratorConfigured()
  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const [height, setHeight] = useState<number>(720)
  const [session, setSession] = useState<SandboxSession | null>(null)
  const [reach, setReach] = useState<Reachability>(staticBaseUrl ? 'checking' : 'unset')
  const [ready, setReady] = useState(false)

  // Resolve the base URL: either a per-user session from the orchestrator backend
  // or the static VITE_SANDBOX_BASE_URL for local dev.
  useEffect(() => {
    if (!scenario || !staticBaseUrl) return
    let cancelled = false
    resolveSandboxSession({ scenarioId: scenario.id, fallbackBaseUrl: staticBaseUrl })
      .then((s) => {
        if (!cancelled) setSession(s)
      })
      .catch(() => {
        if (!cancelled) setReach('unreachable')
      })
    return () => {
      cancelled = true
    }
  }, [scenario, staticBaseUrl])

  const baseUrl = session?.baseUrl ?? null

  const targetOrigin = useMemo(() => {
    if (!baseUrl) return null
    try {
      return new URL(baseUrl).origin
    } catch {
      return null
    }
  }, [baseUrl])

  useEffect(() => {
    if (!baseUrl) return
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), REACHABILITY_TIMEOUT_MS)
    fetch(`${baseUrl}${HEALTH_PATH}`, { mode: 'cors', signal: ctrl.signal })
      .then((res) => {
        // Only the answer matters. An unread body keeps the request pending in Chromium, so
        // the page never reaches network idle while a sandbox answers.
        void res.body?.cancel()
        setReach('reachable')
      })
      .catch(() => setReach('unreachable'))
      .finally(() => clearTimeout(timer))
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [baseUrl])

  useEffect(() => {
    if (!targetOrigin || !scenario || !session) return

    const configPayload: EmbedConfigPayload = {
      vendorId: session.vendorId ?? 'pqctoday-hub',
      vendorName: session.vendorName ?? 'PQC Timeline App',
      userId: session.userId ?? 'anonymous',
      scenarioId: scenario.id,
      allowedRoutes: ['/*'],
      allowedOrigins: [window.location.origin],
      theme: document.documentElement.classList.contains('light') ? 'light' : 'dark',
      sessionId: session.sessionId,
      expiresAt: session.expiresAt,
    }

    const handler = (event: MessageEvent) => {
      if (event.origin !== targetOrigin) return
      const data = event.data as { type?: string; height?: number } | null
      if (!data || typeof data.type !== 'string') return
      if (data.type === 'pqc:ready') {
        setReady(true)
        const source = event.source as Window | null
        // pqc:challenge — host-authorisation ack (kept for future auth mode).
        source?.postMessage({ type: 'pqc:challenge' }, targetOrigin)
        // pqc:config — carries per-session embed config (no JWT; cleartext for now).
        source?.postMessage({ type: 'pqc:config', config: configPayload }, targetOrigin)
        return
      }
      if (data.type === 'pqc:resize' && typeof data.height === 'number') {
        const next = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(data.height)))
        setHeight(next)
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [targetOrigin, scenario, session])

  if (!scenarioId || !scenario) {
    return <EmptyState thing={`sandbox scenario "${scenarioId ?? ''}"`} reason="does-not-apply" />
  }

  const embedUrl = baseUrl ? `${baseUrl}/embed/scenarios/${encodeURIComponent(scenario.id)}` : null
  const openUrl = baseUrl ? `${baseUrl}/scenarios/${encodeURIComponent(scenario.id)}` : null
  const reachable = reach === 'reachable' && openUrl !== null
  // Why "Open in sandbox" is off: the sandbox is its own product, so a page that cannot reach it
  // says so beside the button instead of leaving the button looking available.
  const unavailableReason =
    reach === 'unset'
      ? 'Sandbox URL not configured'
      : reach === 'unreachable'
        ? 'The Docker sandbox is not connected'
        : null
  const unavailableDetail =
    reach === 'unset'
      ? 'Set VITE_SANDBOX_BASE_URL in your .env file (default http://localhost:4000) and restart the dev server.'
      : reach === 'unreachable'
        ? orchestratorConfigured
          ? 'The sandbox orchestrator did not respond. Check that pqctoday-orchestrator is running (npm run dev) and VITE_SANDBOX_ORCHESTRATOR_URL is correct.'
          : 'The Docker sandbox is a separate product and is not connected to this site. The scenarios run there, not here.'
        : null

  return (
    <div className="space-y-4">
      <FramePanel
        label="Scenario"
        as="section"
        dataAttrs={{ 'data-scenario-card': scenario.id }}
        className="gap-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            {!hideTitle && <h2 className="type-block-title text-heading">{scenario.title}</h2>}
            {track && (
              <p className="type-small text-muted-foreground">
                {track.label} · {track.subtitle}
              </p>
            )}
            {!hideUseCase && <p className="type-body text-foreground/80">{scenario.useCase}</p>}
            {scenario.algorithms.length > 0 && (
              <ul className="flex flex-wrap gap-1.5" aria-label="Algorithms">
                {scenario.algorithms.map((alg) => (
                  <li key={alg}>
                    <Chip family="category" word={alg} />
                  </li>
                ))}
              </ul>
            )}
            {protocolRef && (
              <p className="type-small text-muted-foreground">
                Related:{' '}
                <Link
                  to={protocolMatrixHref(protocolRef)}
                  className="inline-flex items-center gap-1 text-primary-legible underline underline-offset-2"
                >
                  <Network className="h-3.5 w-3.5" aria-hidden="true" />
                  {protocolRef.label} in the PQC Protocol Matrix
                </Link>
              </p>
            )}
          </div>
          {reachable ? (
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: ROLE_VARIANT.secondary, size: 'role' })}
            >
              Open in sandbox
            </a>
          ) : (
            <RoleButton
              disabled
              aria-describedby={unavailableReason ? `sbx-reason-${scenario.id}` : undefined}
            >
              Open in sandbox
            </RoleButton>
          )}
        </div>
        {unavailableReason && (
          <div id={`sbx-reason-${scenario.id}`} role="status" className="type-small">
            <p className="font-semibold">{unavailableReason}</p>
            <p className="text-muted-foreground">{unavailableDetail}</p>
          </div>
        )}
      </FramePanel>

      {!baseUrl && reach === 'checking' && (
        <div className="space-y-3 rounded-lg border border-border bg-background p-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}
      {embedUrl && reach !== 'unreachable' && (
        <div className="relative w-full overflow-hidden rounded-lg border border-border bg-background">
          {!ready && (
            <div className="absolute inset-0 space-y-3 p-4">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          )}
          <iframe
            ref={iframeRef}
            title={`pqctoday-sandbox scenario: ${scenario.title}`}
            src={embedUrl}
            data-scenario-id={scenario.id}
            className="block w-full"
            style={{ height }}
            sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups"
            allow="clipboard-write"
            loading="lazy"
          />
        </div>
      )}
    </div>
  )
}

export default SandboxScenarioEmbed
