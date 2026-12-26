// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { CRLGenerator } from './CRLGenerator'
import { RootCAGenerator } from './RootCAGenerator'
import { signingDigest } from './signingDigest'

const state = vi.hoisted(() => ({ algorithm: '', execute: vi.fn() }))
vi.mock('@/store/useModuleStore', () => ({
  useModuleStore: () => ({
    artifacts: {
      csrs: [],
      keys: [
        {
          id: 'ca',
          name: 'ca.key',
          algorithm: state.algorithm,
          privateKey: 'sample',
          description: 'Root CA Private Key',
        },
      ],
      certificates: [
        { id: 'cacert', name: 'ca.pem', pem: 'sample', tags: ['root', 'ca'], keyPairId: 'ca' },
      ],
    },
    addKey: vi.fn(),
    addCertificate: vi.fn(),
  }),
}))
vi.mock('@/components/OpenSSLStudio/store', () => ({
  useOpenSSLStore: () => ({ addFile: vi.fn() }),
}))
vi.mock('@/services/crypto/OpenSSLService', () => ({
  openSSLService: { execute: (...args: unknown[]) => state.execute(...args) },
}))
vi.mock('@/hooks/useHSM', () => ({
  useHSM: () => ({
    isReady: false,
    moduleRef: { current: null },
    hSessionRef: { current: 0 },
    keys: [],
    log: [],
  }),
}))
vi.mock('@/components/shared/LiveHSMToggle', () => ({ LiveHSMToggle: () => null }))
vi.mock('@/hooks/useCertProfile', () => ({
  useCertProfile: () => ({
    selectedProfile: '',
    availableProfiles: [],
    attributes: [
      {
        id: 'CN',
        label: 'Common Name',
        value: 'Sample Root',
        enabled: true,
        elementType: 'SubjectRDN',
        status: 'mandatory',
        placeholder: '',
        description: '',
      },
    ],
    setAttributes: vi.fn(),
    profileMetadata: null,
    handleProfileSelect: vi.fn(),
    handleAttributeChange: vi.fn(),
    log: '',
    setLog: vi.fn(),
  }),
}))
vi.mock('@/components/common/FilterDropdown', () => ({
  FilterDropdown: (props: {
    label?: string
    items: { id: string; label: string }[]
    selectedId: string
    onSelect: (id: string) => void
  }) => (
    // eslint-disable-next-line no-restricted-syntax
    <select
      aria-label={props.label || 'Profile'}
      value={props.selectedId}
      onChange={(e) => props.onSelect(e.target.value)}
    >
      <option value="" />
      {props.items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </select>
  ),
}))

beforeEach(() => {
  state.execute.mockReset()
  state.execute.mockResolvedValue({ error: undefined, stdout: '', stderr: '', files: [] })
})

const cases = [
  ['ECDSA (P-521)', 'sha512'],
  ['RSA', 'sha256'],
] as const

const call = (prefix: string) => state.execute.mock.calls.find(([c]) => c.startsWith(prefix))
const config = (args: unknown[], name: string) =>
  new TextDecoder().decode(
    (args[1] as { name: string; data: Uint8Array }[]).find((f) => f.name === name)?.data
  )

describe('CA signing hash', () => {
  it('uses SHA-512 for a P-521 key only', () => {
    expect(signingDigest('ECDSA (P-521)')).toBe('sha512')
    expect(signingDigest('ECDSA (P-256)')).toBe('sha256')
    expect(signingDigest('ML-DSA-87 (FIPS 204)')).toBe('sha256')
  })

  it.each(cases)('signs the root certificate of a %s key with %s', async (algorithm, digest) => {
    state.algorithm = algorithm
    render(<RootCAGenerator onComplete={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Key Type'), { target: { value: 'ca' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate Root CA' }))
    await waitFor(() => expect(call('openssl req -x509')).toBeTruthy())
    const args = call('openssl req -x509')!
    expect(args[0]).toContain(` -${digest} `)
    expect(config(args, 'rootca.conf')).toContain(`default_md = ${digest}\n`)
  })

  it.each(cases)('signs the CRL of a %s key with %s', async (algorithm, digest) => {
    state.algorithm = algorithm
    render(<CRLGenerator onComplete={vi.fn()} />)
    fireEvent.change(screen.getByLabelText('Select Root CA Key'), { target: { value: 'ca' } })
    fireEvent.click(screen.getByRole('button', { name: /^Generate CRL/ }))
    await waitFor(() => expect(call('openssl ca -gencrl')).toBeTruthy())
    expect(config(call('openssl ca -gencrl')!, 'crl.conf')).toContain(`default_md = ${digest}\n`)
  })
})
