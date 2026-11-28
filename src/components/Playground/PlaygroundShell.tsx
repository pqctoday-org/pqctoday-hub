// SPDX-License-Identifier: AGPL-3.0-only
import { Suspense } from 'react'
import { Outlet, useMatch } from 'react-router'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { PlaygroundCatalogueFallback } from './PlaygroundCatalogueFallback'
import { PlaygroundProvider } from './PlaygroundProvider'

/**
 * Persistent context boundary for all /playground/* routes.
 * PlaygroundProvider stays mounted across sub-route transitions so WASM
 * modules and the key store survive navigation between tools. The "Back to tool results" link
 * of a visit that came from a filtered catalogue is part of each page's tool frame.
 */
export function PlaygroundShell() {
  const catalogue = useMatch({ path: '/playground', end: true })
  return (
    <PlaygroundProvider>
      {catalogue ? (
        <ErrorBoundary fallback={<PlaygroundCatalogueFallback state="error" />}>
          <Suspense fallback={<PlaygroundCatalogueFallback state="loading" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <Outlet />
      )}
    </PlaygroundProvider>
  )
}
