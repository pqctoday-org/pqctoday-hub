// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { CbomVerify } from './CbomVerify'
const fixture = vi.hoisted(() => ({
  assets: [] as {
    id: string
    name: string
    currentAlgorithm: string
    quantumVulnerable: boolean
    registryKey: null
  }[],
}))
vi.mock('@/data/cryptoEstate', () => ({
  get SAMPLE_INVENTORY() {
    return fixture.assets
  },
}))
beforeEach(() => {
  fixture.assets = []
})
function start(algorithm: string) {
  fixture.assets = [
    {
      id: 'fictional-rule',
      name: 'Fictional rule input',
      currentAlgorithm: algorithm,
      quantumVulnerable: false,
      registryKey: null,
    },
  ]
  render(<CbomVerify />)
  fireEvent.click(screen.getByRole('button', { name: 'Run name-rule exercise' }))
}
describe('heuristic name rules and strict hybrid rejection', () => {
  it.each([
    'X25519+ML-KEM-768',
    'X25519MLKEM768',
    'ML-KEM-768+X25519',
    'RSA+ML-DSA-65',
    'hybrid ECDSA+ML-DSA-65',
  ])('evaluates the hybrid rule before accepting PQC tokens in %s', (algorithm) => {
    start(algorithm)
    expect(screen.getByRole('button', { name: 'rule-accepted (1)' })).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Strict pure-PQC sample policy: reject hybrid composition',
      })
    )
    expect(screen.getByRole('button', { name: 'rule-rejected (1)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'rule-accepted (0)' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Declared hybrid' })).toHaveTextContent(
      'X25519 + ML-KEM-768 — rule-rejected'
    )
    expect(screen.getByText(/A policy rejection does not mean/)).toHaveTextContent(
      'does not mean hybrid cryptography is vulnerable'
    )
    expect(screen.queryByText('quantum-safe', { exact: true })).not.toBeInTheDocument()
  })
  it.each(['ML-DSA-65', 'SLH-DSA-SHA2-128s', 'FN-DSA-512', 'ML-KEM, ML-DSA, SLH-DSA'])(
    'accepts the pure post-quantum name %s, also under the strict policy',
    (algorithm) => {
      start(algorithm)
      expect(screen.getByRole('button', { name: 'rule-accepted (1)' })).toBeInTheDocument()
      fireEvent.click(
        screen.getByRole('checkbox', {
          name: 'Strict pure-PQC sample policy: reject hybrid composition',
        })
      )
      expect(screen.getByRole('button', { name: 'rule-accepted (1)' })).toBeInTheDocument()
    }
  )
  it.each(['DSA-2048', 'DH-2048', 'FFDHE3072', 'ECDSA P-256'])(
    'rejects the classical name %s',
    (algorithm) => {
      start(algorithm)
      expect(screen.getByRole('button', { name: 'rule-rejected (1)' })).toBeInTheDocument()
    }
  )
  it('does not turn an unrecognized name and false vulnerability flag into a pass', () => {
    start('Unknown appliance label')
    expect(screen.getByRole('button', { name: 'unknown (1)' })).toBeInTheDocument()
    expect(screen.getByText('Not assessed', { exact: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'rule-accepted (0)' })).toBeInTheDocument()
  })
  it('identifies a fake parameter label only as a heuristic family-name match', () => {
    start('ML-KEM-unsupported-parameters')
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Strict pure-PQC sample policy: reject hybrid composition',
      })
    )
    expect(screen.getByRole('button', { name: 'rule-accepted (1)' })).toBeInTheDocument()
    expect(screen.getByText(/does not run OPA\/Rego or verify parameters/)).toBeInTheDocument()
    expect(screen.queryByText(/PQC compliance|quantum-safe/)).not.toBeInTheDocument()
  })
})

describe('declared-component strict policy tradeoff', () => {
  it('uses declared composition independently of an unrelated estate display label', () => {
    start('Unknown appliance label')
    expect(screen.getByRole('status', { name: 'Declared hybrid' })).toHaveTextContent(
      'rule-accepted'
    )
    expect(screen.getByRole('status', { name: 'Declared pure PQC' })).toHaveTextContent(
      'ML-KEM-768 — rule-accepted'
    )
    expect(screen.getByRole('status', { name: 'Declared classical' })).toHaveTextContent(
      'X25519 — rule-rejected'
    )
    expect(screen.getByRole('status', { name: 'Missing declaration' })).toHaveTextContent(
      'none — unknown'
    )
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Strict pure-PQC sample policy: reject hybrid composition',
      })
    )
    expect(screen.getByRole('status', { name: 'Declared hybrid' })).toHaveTextContent(
      'rule-rejected'
    )
    expect(screen.getByRole('status', { name: 'Declared pure PQC' })).toHaveTextContent(
      'rule-accepted'
    )
    expect(screen.getByRole('status', { name: 'Declared classical' })).toHaveTextContent(
      'rule-rejected'
    )
    expect(screen.getByRole('status', { name: 'Missing declaration' })).toHaveTextContent('unknown')
    expect(screen.getByRole('button', { name: 'unknown (1)' })).toBeInTheDocument()
    expect(screen.getByText(/A policy rejection does not mean/)).toHaveTextContent(
      'does not mean hybrid cryptography is vulnerable'
    )
  })
})
