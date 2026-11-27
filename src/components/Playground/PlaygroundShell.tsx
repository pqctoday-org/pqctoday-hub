// SPDX-License-Identifier: AGPL-3.0-only
import { Outlet } from 'react-router'
import { PlaygroundProvider } from './PlaygroundProvider'

/**
 * Persistent context boundary for all /playground/* routes.
 * PlaygroundProvider stays mounted across sub-route transitions so WASM
 * modules and the key store survive navigation between tools. The "Back to tool results" link
 * of a visit that came from a filtered catalogue is part of each page's tool frame.
 */
export function PlaygroundShell() {
  return (
    <PlaygroundProvider>
      <Outlet />
    </PlaygroundProvider>
  )
}
