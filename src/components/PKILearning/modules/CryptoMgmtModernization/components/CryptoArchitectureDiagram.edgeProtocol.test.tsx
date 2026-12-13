// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import {
  buildMarkdown,
  buildMermaid,
  CryptoArchitectureDiagram,
  type ArchComponent,
} from './CryptoArchitectureDiagram'

vi.mock('@/components/Simulation/MermaidDiagram', () => ({
  MermaidDiagram: ({ source }: { source: string }) => (
    <pre data-testid="mermaid-source">{source}</pre>
  ),
}))

describe('Task 4b: CryptoArchitectureDiagram edge algorithm / protocol labels', () => {
  it('renders labeled arrows in Mermaid output when edgeProtocol is provided and unlabeled when omitted', () => {
    const components: ArchComponent[] = [
      {
        id: 'app-1',
        kind: 'application',
        name: 'Gateway',
        detail: 'Edge proxy',
        dependsOn: 'lib-1, ca-1',
        edgeProtocol: 'TLS 1.3 (X25519+ML-KEM-768)',
      },
      {
        id: 'lib-1',
        kind: 'library',
        name: 'OpenSSL',
        detail: '3.5',
        dependsOn: 'hsm-1: PKCS#11 | "RSA-2048"',
      },
      {
        id: 'hsm-1',
        kind: 'hsm',
        name: 'HSM',
        detail: 'FIPS 140-3',
        dependsOn: '',
      },
      {
        id: 'ca-1',
        kind: 'certificate-authority',
        name: 'Root CA',
        detail: 'RSA-3072',
        dependsOn: 'hsm-1',
      },
    ]

    const mermaid = buildMermaid(components, 'light')
    expect(mermaid).toContain('app_1 -->|"TLS 1.3 (X25519+ML-KEM-768)"| lib_1')
    expect(mermaid).toContain('app_1 -->|"TLS 1.3 (X25519+ML-KEM-768)"| ca_1')
    // Inline per-edge label overrides default and sanitises pipes/quotes
    expect(mermaid).toContain('lib_1 -->|"PKCS#11 RSA-2048"| hsm_1')
    // Edge with no edgeProtocol stays unlabeled
    expect(mermaid).toContain('ca_1 --> hsm_1')

    const md = buildMarkdown(components, 'light')
    expect(md).toContain('| Kind | Name | Detail | Depends on | Algorithm / protocol on edge |')
    expect(md).toContain('TLS 1.3 (X25519+ML-KEM-768)')
    // Pipes in dependsOn are escaped so Markdown table columns stay intact
    expect(md).toContain('hsm-1: PKCS#11 \\| "RSA-2048"')
  })

  it('starter seed labels only app-1 -> lib-1 (not ca-1) and updates live Mermaid source on edit', () => {
    render(
      <MemoryRouter>
        <CryptoArchitectureDiagram />
      </MemoryRouter>
    )
    const mermaidPre = screen.getByTestId('mermaid-source')
    expect(mermaidPre).toHaveTextContent('app_1 -->|"TLS 1.3 (X25519+ML-KEM-768)"| lib_1')
    expect(mermaidPre).toHaveTextContent('app_1 --> ca_1')
    expect(mermaidPre.textContent).not.toContain('app_1 -->|"TLS 1.3 (X25519+ML-KEM-768)"| ca_1')

    const edgeInput = screen.getByLabelText('Algorithm or protocol on edge from lib-1')
    expect(edgeInput).toHaveValue('PKCS#11 (RSA-2048 / ECDSA P-256)')

    fireEvent.change(edgeInput, { target: { value: 'PKCS#11 (ML-DSA-65)' } })
    expect(screen.getByTestId('mermaid-source')).toHaveTextContent(
      'lib_1 -->|"PKCS#11 (ML-DSA-65)"| hsm_1'
    )
  })
})
