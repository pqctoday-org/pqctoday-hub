// SPDX-License-Identifier: AGPL-3.0-only
/**
 * LiveHSMToggle — the engine bar of a tool that can run on the browser HSM (UX grammar v2.1, T3).
 *
 * Renders the shared EngineBar: the engine and session status, and the switch "Use the browser
 * HSM" (persisted via the useHSMMode store). Inside a Playground tool frame it draws in the
 * frame's engine slot; elsewhere it draws where it is placed. A failed start names the cause,
 * keeps the page usable and offers "Try again" and "Run without the HSM".
 *
 * Usage:
 *   const hsm = useHSM()
 *   ...
 *   <LiveHSMToggle hsm={hsm} operations={['C_GenerateKeyPair', 'C_EncapsulateKey']} />
 *   {hsm.isReady && <Pkcs11LogPanel log={hsm.log} onClear={hsm.clearLog} />}
 */
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { EngineBar, RoleButton, verbLabel } from '@/components/grammar'
import { useToolSession, useToolSessionState } from '@/components/Playground/toolFrame/toolSession'
import { useHSMMode } from '../../store/useHSMMode'
import type { UseHSMResult } from '../../hooks/useHSM'

interface LiveHSMToggleProps {
  hsm: UseHSMResult
  /** Standard PKCS#11 v3.2 C_* function names this step calls (shown to user) */
  operations: string[]
  /** If true (default), starts the HSM when the saved mode is enabled. */
  autoInit?: boolean
  className?: string
  /**
   * When true, the Disable control is shown but inert. Use this when this
   * `hsm` session is shared by other consumers holding session-object key
   * handles (CKA_TOKEN=false) minted from it — closing the session would
   * silently invalidate those handles (CKR_KEY_HANDLE_INVALID on next use)
   * with no UI signal until the next crypto op fails.
   */
  preventDisable?: boolean
  /** Shown as the Disable button's tooltip when preventDisable is true. */
  preventDisableReason?: string
}

export const LiveHSMToggle = ({
  hsm,
  operations,
  autoInit = true,
  className = '',
  preventDisable = false,
  preventDisableReason = 'Disable is locked while keys generated in this session are still in use.',
}: LiveHSMToggleProps) => {
  const { liveHsmEnabled, setLiveHsm } = useHSMMode()
  const toolSession = useToolSession()
  const { engineBarHost } = useToolSessionState()

  // The enabled default starts automatically. An explicit Disable is saved
  // in the existing mode store and must not be undone when finalize returns idle.
  useEffect(() => {
    if (autoInit && liveHsmEnabled && hsm.phase === 'idle') {
      void hsm.initialize()
    }
  }, [autoInit, hsm, liveHsmEnabled])

  const locked = preventDisable && hsm.phase === 'session_open'
  const handleUse = (on: boolean) => {
    if (!on && locked) return
    if (on) {
      setLiveHsm(true)
      void hsm.initialize()
    } else {
      setLiveHsm(false)
      hsm.finalize()
    }
  }

  // On while a session is starting, open or failed; a manual-only consumer is off until asked.
  const using = hsm.phase !== 'idle' || (autoInit && liveHsmEnabled)
  const engineName = hsm.engine === 'rust' ? 'Rust' : 'C++'
  const status =
    hsm.phase === 'loading'
      ? 'Initializing SoftHSM…'
      : hsm.phase === 'error'
        ? `HSM initialization failed${hsm.error ? `: ${hsm.error}` : ''}`
        : hsm.phase === 'session_open'
          ? `SoftHSM3 · PKCS#11 v3.2 · ${engineName} · session open`
          : `SoftHSM3 · PKCS#11 v3.2 · ${engineName} · session not started`

  const extra = (
    <>
      {hsm.phase === 'error' && (
        <span className="flex flex-wrap gap-2">
          <RoleButton dense onClick={() => void hsm.initialize()}>
            {verbLabel('tryAgain')}
          </RoleButton>
          <RoleButton dense emphasis="quiet" onClick={() => handleUse(false)}>
            Run without the HSM
          </RoleButton>
        </span>
      )}
      {hsm.phase === 'idle' && !using && (
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Engine</legend>
          {(['rust', 'cpp'] as const).map((mode) => (
            <label key={mode} className="flex min-h-[24px] items-center gap-1 type-small">
              <input
                type="radio"
                name={`hsm-engine-toggle-${operations[0] ?? 'default'}`}
                value={mode}
                checked={hsm.engine === mode}
                onChange={() => hsm.setEngine(mode)}
              />
              {mode === 'rust' ? 'Rust' : 'C++'}
            </label>
          ))}
        </fieldset>
      )}
    </>
  )

  const bar = (
    <EngineBar
      className={className}
      status={status}
      usingBrowserHsm={using}
      onUseBrowserHsm={handleUse}
      extra={extra}
    />
  )
  // The switch stays inert while keys minted from this session are still in use.
  const node = locked ? (
    <div title={preventDisableReason} aria-disabled="true">
      {bar}
    </div>
  ) : (
    bar
  )

  if (toolSession) return engineBarHost ? createPortal(node, engineBarHost) : null
  return node
}
