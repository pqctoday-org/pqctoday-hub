// SPDX-License-Identifier: AGPL-3.0-only
import { useRef, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AlertCircle, X, Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { PageTabBar } from '@/components/grammar'
import { useSettingsContext } from './contexts/SettingsContext'
import { useKeyStoreContext } from './contexts/KeyStoreContext'
import { DataTab } from './tabs/DataTab'
import { KemOpsTab } from './tabs/KemOpsTab'
import { SymmetricTab } from './tabs/SymmetricTab'
import { HashingTab } from './tabs/HashingTab'
import { SignVerifyTab } from './tabs/SignVerifyTab'
import { KeyStoreTab } from './tabs/KeyStoreTab'
import { LogsTab } from './tabs/LogsTab'
import { logEvent } from '../../utils/analytics'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { ExecutiveRedirectBanner } from '../common/ExecutiveRedirectBanner'
import { usePersonaStore } from '@/store/usePersonaStore'
import { SimplifiedViewNotice } from '../common/SimplifiedViewNotice'
import { InteractiveExecutionNotice } from './InteractiveExecutionNotice'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'

export const InteractivePlayground = () => {
  const role = usePersonaStore((s) => s.selectedPersona)
  const {
    activeTab,
    setActiveTab,
    algorithm,
    keySize,
    error,
    lastLogEntry,
    executionMode,
    wasmLoaded,
  } = useSettingsContext()
  const { keyStore } = useKeyStoreContext()
  const [, setSearchParams] = useSearchParams()
  // Symmetric encryption is drawn with KEM and encrypt on one tab; its own address still opens it.
  const shownTab = activeTab === 'symmetric' ? 'kem_ops' : activeTab

  // Sync activeTab + algorithm → URL whenever either changes
  useEffect(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (activeTab !== 'keystore') next.set('tab', activeTab)
        else next.delete('tab')
        if (algorithm)
          next.set(
            'algo',
            ['ML-KEM', 'ML-DSA'].includes(algorithm) ? `${algorithm}-${keySize}` : algorithm
          )
        else next.delete('algo')
        return next
      },
      { replace: true }
    )
  }, [activeTab, algorithm, keySize, setSearchParams])

  const [showQuickStart, setShowQuickStart] = useState(() => {
    try {
      return sessionStorage.getItem('pqc-playground-qs-dismissed') !== '1'
    } catch {
      return true
    }
  })
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (error) errorRef.current?.focus()
  }, [error])

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab)
    logEvent('Playground', 'Switch Tab', tab)
  }

  // Share lives ONLY in the top bar (2026-08-27 remediation) — register this
  // page's title/text so the global ShareButton (MainLayout.tsx) shows the
  // right copy instead of the generic route fallback. No URL override
  // needed: tab/algo are already synced to the URL above.
  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      shareTitle: 'Interactive Playground — PQC Today',
      shareText: 'Explore sample crypto operations and their execution modes',
    })
    return () => clearPageActions()
  }, [])

  return (
    <Card className="p-3 md:p-6 min-h-[60vh] md:min-h-[85vh] flex flex-col">
      {(role === 'executive' || role === 'grc') && (
        <ExecutiveRedirectBanner
          className="mb-4 shrink-0"
          title="Interactive Playground is a hands-on engineering workbench."
          subtitle="This workbench demonstrates key generation, encryption and signing with a visible execution mode. Distinguish executed checks from mock outputs. For board-level or governance context:"
          ctas={[
            { label: 'Command Center →', to: '/business' },
            { label: 'Compliance landscape →', to: '/compliance' },
            { label: 'Migration framework →', to: '/migrate' },
          ]}
        />
      )}
      {/* B+ remediation 1.6 (2026-08-10): the curious build of this page is
          deliberately reduced and never said so, so a missing control read as
          a broken one. Renders only while that reduction is actually in
          effect — see SimplifiedViewNotice. */}
      <SimplifiedViewNotice
        className="mb-4 shrink-0"
        what="You can unlock advanced controls in linked engineering workbenches."
        stillReal="Preview access does not establish whether an operation uses an engine or mock output; check the selected execution mode and individual results."
      />

      <InteractiveExecutionNotice executionMode={executionMode} wasmLoaded={wasmLoaded} />

      <PersonaPageNote route="/playground/interactive" className="mb-4 shrink-0" />

      {/* Last log entry strip */}
      {lastLogEntry && (
        <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs font-mono bg-muted px-3 py-1.5 rounded-lg border border-border animate-fade-in mb-4 shrink-0">
          <span className="text-muted-foreground">{lastLogEntry.operation}</span>
          <span className="text-foreground/50">|</span>
          <span className="text-accent max-w-[200px] truncate" title={lastLogEntry.result}>
            {lastLogEntry.result}
          </span>
          <span className="text-foreground/50">|</span>
          <span
            className={clsx(
              'font-bold',
              lastLogEntry.executionTime < 100
                ? 'text-status-success'
                : lastLogEntry.executionTime < 500
                  ? 'text-status-warning'
                  : 'text-status-error'
            )}
          >
            {lastLogEntry.executionTime.toFixed(2)} ms
          </span>
        </div>
      )}

      {/* Quick Start banner */}
      {showQuickStart && (
        <div className="relative bg-primary/10 border border-primary/20 rounded-xl p-3 md:p-4 mb-4 shrink-0 animate-fade-in">
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 h-6 w-6 p-0"
            aria-label="Dismiss quick start"
            onClick={() => {
              setShowQuickStart(false)
              try {
                sessionStorage.setItem('pqc-playground-qs-dismissed', '1')
              } catch {
                /* ignore */
              }
            }}
          >
            <X size={14} />
          </Button>
          <div className="flex items-start gap-3 pr-6">
            <Sparkles size={18} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-foreground">Quick Start</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Start with the <strong>Key Store</strong> tab to generate a key pair, then switch to{' '}
                <strong>Sign &amp; Verify</strong> to create and verify a digital signature. The log
                panel at the bottom shows every operation in real time.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab bar (part C): six tabs, Inspect last. The Sym Encrypt tab is part of Encrypt & KEM. */}
      <PageTabBar
        label="Playground operations"
        className="mb-4 shrink-0 sm:mb-6"
        value={shownTab}
        onChange={(slug) => handleTabChange(slug as typeof activeTab)}
        tabs={[
          { slug: 'keystore', label: `Keys (${keyStore.length})` },
          { slug: 'data', label: 'Data' },
          { slug: 'kem_ops', label: 'Encrypt & KEM' },
          { slug: 'sign_verify', label: 'Sign & verify' },
          { slug: 'hashing', label: 'Hash' },
          { slug: 'logs', label: 'Inspect' },
        ]}
      />

      {/* Content Area */}
      <div
        role="tabpanel"
        id="playground-tabpanel"
        aria-labelledby={`tab-${shownTab}`}
        className="flex-1 overflow-y-auto custom-scrollbar min-h-0 bg-card rounded-2xl border border-border p-3 md:p-6 relative"
      >
        <h2 className="sr-only">Cryptographic workbench</h2>
        {activeTab === 'data' && <DataTab />}
        {shownTab === 'kem_ops' && (
          <div className="flex flex-col gap-8">
            <KemOpsTab />
            <SymmetricTab />
          </div>
        )}
        {activeTab === 'hashing' && <HashingTab />}
        {activeTab === 'sign_verify' && <SignVerifyTab />}
        {activeTab === 'keystore' && <KeyStoreTab />}
        {activeTab === 'logs' && <LogsTab />}
      </div>

      {error && (
        <div
          ref={errorRef}
          id="playground-error"
          role="alert"
          tabIndex={-1}
          className="mt-6 p-4 bg-status-error/15 border border-status-error/40 rounded-xl flex items-center gap-3 text-status-error text-sm shrink-0"
        >
          <AlertCircle size={20} aria-hidden="true" />
          <span className="font-medium">{error}</span>
        </div>
      )}
    </Card>
  )
}
