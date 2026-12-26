// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto'
import { AsnSerializer } from '@peculiar/asn1-schema'
import { AlgorithmIdentifier, SubjectPublicKeyInfo } from '@peculiar/asn1-x509'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'
import { MerkleTreeBuilder } from './MerkleTreeBuilder'
import type { CertLeaf, MerkleNode } from '../utils/merkleTree'

function publicFixture(cert: CertLeaf): CertLeaf {
  const profiles: Record<string, string> = {
    'ML-DSA-44': '2.16.840.1.101.3.4.3.17',
    'ML-DSA-65': '2.16.840.1.101.3.4.3.18',
    'ML-DSA-87': '2.16.840.1.101.3.4.3.19',
    'SLH-DSA-128s': '2.16.840.1.101.3.4.3.20',
  }
  const oid = profiles[cert.algorithm] ?? '2.16.840.1.101.3.4.3.17'
  const der = new Uint8Array(
    AsnSerializer.serialize(
      new SubjectPublicKeyInfo({
        algorithm: new AlgorithmIdentifier({ algorithm: oid }),
        subjectPublicKey: new Uint8Array(cert.publicKeySize).fill(cert.id + 1).buffer,
      })
    )
  )
  return {
    ...cert,
    publicKeySpki: Buffer.from(der).toString('base64'),
    publicKeyDigest: createHash('sha256').update(der).digest('hex'),
  }
}

vi.mock('@/components/shared/KatValidationPanel', () => ({ KatValidationPanel: () => null }))
vi.mock('../utils/subjectKeys', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../utils/subjectKeys')>()),
  bindSubjectKeys: async (certs: CertLeaf[]) =>
    certs.map((c) => (c.publicKeySpki ? c : publicFixture(c))),
}))

describe('MerkleTreeBuilder dynamic certificate validity', () => {
  it('assigns non-expired rolling 7-day validity dates to newly added certificates', async () => {
    const today = new Date().toISOString().slice(0, 10)
    let builtCerts: CertLeaf[] = []
    const handleBuilt = (_levels: MerkleNode[][], certs: CertLeaf[]) => {
      builtCerts = certs
    }

    render(<MerkleTreeBuilder onTreeBuilt={handleBuilt} />)
    fireEvent.click(screen.getByRole('button', { name: 'Instant' }))
    fireEvent.change(screen.getByLabelText('Subject CN'), {
      target: { value: 'fresh.example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Add/i }))
    fireEvent.click(screen.getByRole('button', { name: /Build Merkle Tree/i }))

    await waitFor(() => expect(builtCerts.length).toBe(5))
    const fresh = builtCerts.find((c) => c.subject === 'fresh.example.com')
    expect(fresh).toBeDefined()
    expect(fresh!.notBefore).toBe(today)
    expect(fresh!.notAfter > today).toBe(true)
  })
})
