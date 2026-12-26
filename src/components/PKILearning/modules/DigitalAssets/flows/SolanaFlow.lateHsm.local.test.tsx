// SPDX-License-Identifier: AGPL-3.0-only
// The browser HSM starts on its own after the page loads. A source key made in software
// before it was ready must still be used in software after it is ready.
import { act, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/button'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import vectors from '@/data/acvp/eddsa_test.json'
import { SolanaFlow } from './SolanaFlow'

const control = vi.hoisted(() => ({
  hsm: {
    isReady: false,
    moduleRef: { current: {} as unknown },
    hSessionRef: { current: 1 },
    registerKey: () => {},
    addStepLog: () => {},
    keys: [],
    log: [],
  },
  hsmSign: vi.fn(),
  hsmVerify: vi.fn(),
  jump: (() => {}) as (step: number) => void,
}))
const bytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (b) => parseInt(b, 16))
const vector = vectors.testGroups[0].tests[0]
vi.mock('../hooks/useKeyGeneration', () => ({
  useKeyGeneration: () => ({
    publicKey: bytes(vector.pk),
    privateKey: new Uint8Array(32).fill(7),
    publicKeyHex: vector.pk,
    generateKeyPair: async () => ({ keyPair: { publicKeyHex: vector.pk } }),
  }),
}))
vi.mock('../hooks/useArtifactManagement', () => ({
  useArtifactManagement: () => ({
    filenames: {},
    saveTransaction: () => 'tx.bin',
    saveSignature: () => {},
    getTransaction: () => bytes(vector.msg),
    getSignature: () => bytes(vector.signature),
  }),
}))
vi.mock('@/hooks/useHSM', () => ({ useHSM: () => control.hsm }))
vi.mock('@/wasm/softhsm/classical', () => ({
  hsm_generateEdDSAKeyPair: () => ({ pubHandle: 11, privHandle: 12 }),
  hsm_eddsaSign: control.hsmSign,
  hsm_eddsaVerify: control.hsmVerify,
}))
vi.mock('@/components/shared/LiveHSMToggle', () => ({ LiveHSMToggle: () => null }))
vi.mock('@/components/shared/Pkcs11LogPanel', () => ({ Pkcs11LogPanel: () => null }))
vi.mock('@/components/shared/HsmKeyInspector', () => ({ HsmKeyInspector: () => null }))
vi.mock('../components/CryptoTerm', () => ({ CryptoTerm: () => null, CryptoTermsNote: () => null }))
vi.mock('../components/CryptoFlowDiagram', () => ({ SolanaFlowDiagram: () => null }))
vi.mock('../hooks/useStepWizard', () => ({
  useStepWizard: () => {
    const [currentStep, setStep] = useState(0),
      [output, setOutput] = useState<unknown>(null),
      [error, setError] = useState<string | null>(null),
      [isStepComplete, setIsStepComplete] = useState(false)
    control.jump = setStep
    return {
      currentStep,
      output,
      error,
      isStepComplete,
      setOutput,
      setError,
      setIsStepComplete,
      isExecuting: false,
      handleNext: vi.fn(),
      handleBack: vi.fn(),
      execute: async (action: () => Promise<unknown>) => {
        setError(null)
        try {
          setOutput(await action())
          setIsStepComplete(true)
        } catch (e) {
          setError(String(e))
          setIsStepComplete(false)
        }
      },
    }
  },
}))
vi.mock('../components/StepWizard', () => ({
  StepWizard: (props: {
    onExecute: () => void
    output: unknown
    error: string | null
    isStepComplete: boolean
  }) => (
    <div>
      <Button onClick={props.onExecute}>Execute</Button>
      <output>{JSON.stringify(props.output)}</output>
      {props.error && <p role="alert">{props.error}</p>}
      <p data-testid="completion">{String(props.isStepComplete)}</p>
    </div>
  ),
}))

beforeEach(() => {
  vi.clearAllMocks()
  control.hsm.isReady = false
})

async function keyInSoftwareThenHsmReady() {
  render(<SolanaFlow onBack={vi.fn()} />)
  // Step 1 runs before the HSM is ready: the source key is made in software only.
  await userEvent.click(screen.getByRole('button', { name: 'Execute' }))
  await waitFor(() => expect(screen.getByTestId('completion')).toHaveTextContent('true'))
  // The HSM finishes starting before the later steps.
  control.hsm.isReady = true
}

describe('Solana: a software key made before the HSM was ready', () => {
  it('is signed in software, not sent to the HSM', async () => {
    await keyInSoftwareThenHsmReady()
    act(() => control.jump(7))
    await userEvent.click(screen.getByRole('button', { name: 'Execute' }))
    await waitFor(() => expect(screen.getByTestId('completion')).toHaveTextContent('true'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(control.hsmSign).not.toHaveBeenCalled()
  })

  it('is verified in software, not sent to the HSM', async () => {
    await keyInSoftwareThenHsmReady()
    act(() => control.jump(8))
    await userEvent.click(screen.getByRole('button', { name: 'Execute' }))
    await waitFor(() => expect(screen.getByTestId('completion')).toHaveTextContent('true'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(control.hsmVerify).not.toHaveBeenCalled()
  })
})
