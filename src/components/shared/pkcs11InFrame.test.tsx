// SPDX-License-Identifier: AGPL-3.0-only
// Inside a Playground tool frame the frame's PKCS#11 panel (Calls and Keys) is the one place the
// calls and keys are listed, so the in-tool log and key table draw nothing there. Outside a frame
// (a Learn workshop that embeds the same tool) they draw as before.
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import type { Pkcs11LogEntry } from '@/wasm/softhsm'
import type { HsmKey } from '@/hooks/useHSM'
import {
  ToolSessionProvider,
  ToolSessionStore,
} from '@/components/Playground/toolFrame/toolSession'
import { Pkcs11LogPanel } from './Pkcs11LogPanel'
import { HsmKeyInspector } from './HsmKeyInspector'

const entry: Pkcs11LogEntry = {
  id: 1,
  timestamp: '12:00:00',
  fn: 'C_GenerateKeyPair',
  args: '',
  rvHex: '0x00000000',
  rvName: 'CKR_OK',
  ms: 1,
  ok: true,
}
const key: HsmKey = {
  handle: 7,
  slotId: 1,
  uniqueId: '74',
  family: 'ml-dsa',
  role: 'public',
  label: 'Sample public key',
  generatedAt: '2026-11-12T04:00:00.000Z',
}
const refs = { moduleRef: { current: null }, hSessionRef: { current: 0 } }

function inFrame(node: React.ReactNode) {
  const store = new ToolSessionStore()
  return render(<ToolSessionProvider value={store}>{node}</ToolSessionProvider>)
}

describe('PKCS#11 log and key table inside a tool frame', () => {
  it('draw as before outside a frame', () => {
    render(
      <>
        <Pkcs11LogPanel log={[entry]} defaultOpen />
        <HsmKeyInspector keys={[key]} {...refs} />
      </>
    )
    expect(screen.getByTestId('pkcs11-log-panel')).toBeInTheDocument()
    expect(screen.getByTestId('hsm-key-inspector')).toBeInTheDocument()
  })

  it('draw nothing inside a frame', () => {
    inFrame(
      <>
        <Pkcs11LogPanel log={[entry]} defaultOpen />
        <HsmKeyInspector keys={[key]} {...refs} />
      </>
    )
    expect(screen.queryByTestId('pkcs11-log-panel')).toBeNull()
    expect(screen.queryByTestId('hsm-key-inspector')).toBeNull()
  })

  it('stay when asked with showInFrame, and a lesson-mode log always stays', () => {
    inFrame(
      <>
        <Pkcs11LogPanel log={[entry]} defaultOpen showInFrame title="Kept" />
        <Pkcs11LogPanel log={[entry]} defaultOpen lessonMode title="Lesson trace" />
        <HsmKeyInspector keys={[key]} {...refs} showInFrame />
      </>
    )
    expect(screen.getAllByTestId('pkcs11-log-panel')).toHaveLength(2)
    expect(screen.getByTestId('hsm-key-inspector')).toBeInTheDocument()
  })
})
