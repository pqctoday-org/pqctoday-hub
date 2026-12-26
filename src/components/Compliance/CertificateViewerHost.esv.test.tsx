// SPDX-License-Identifier: AGPL-3.0-only
//
// The detail view of a NIST entropy source validation: what the certificate page states
// (standard, version, noise source classification, reuse status, entropy claims with their
// operating environments and conditioning components, validation history) and nothing
// about PQC.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { CertificateViewerHost } from './CertificateViewerHost'
import { buildEntropyIndex } from './recordSemantics'
import type { ComplianceRecord } from './types'

const ask = vi.hoisted(() => vi.fn())
vi.mock('@/hooks/useAskAssistant', () => ({ useAskAssistant: () => ask }))

const record: ComplianceRecord = {
  id: 'E321',
  source: 'NIST',
  date: '2026-03-11',
  link: 'https://csrc.nist.gov/projects/cryptographic-module-validation-program/entropy-validations/certificate/321',
  type: 'ESV',
  status: 'Validated',
  pqcCoverage: '',
  productName: 'BoringCrypto Jitter Entropy',
  productCategory: 'Entropy Source',
  vendor: 'Google, LLC',
  lab: 'EWA - Canada',
  esvStandard: 'SP 800-90B',
  esvVersion: '20250725',
  esvDescription: 'Jitter entropy for BoringCrypto, sampled from CPU timing',
  esvNoiseSourceClassification: 'Non-Physical',
  esvReuseStatus: 'Open for Reuse',
  esvFirstValidated: '2025-12-02',
  esvValidationHistory: [
    { date: '2025-12-02', lab: 'EWA - Canada' },
    { date: '2026-03-11', lab: 'EWA - Canada' },
  ],
  esvDetailsFetchedAt: '2026-10-24T02:47:02+00:00',
  esvEntropyClaims: [
    {
      bitsOfEntropyPerOutput: 'Full entropy',
      outputSizeBits: '384',
      operatingEnvironments: [
        'Google Prodimage with Linux 6.6.65 on AMD EPYC 7B12',
        'Google Prodimage with Linux 6.6.65 on ARM Neoverse-N1',
      ],
      conditioningComponents: [
        {
          cavp: 'A7815',
          algorithm: 'SHA2-384',
          url: 'https://csrc.nist.gov/Projects/Cryptographic-Algorithm-Validation-Program/details?validation=40425',
        },
      ],
    },
  ],
  additionalDocuments: [
    {
      name: 'Public Use Document',
      url: 'https://csrc.nist.gov/CSRC/media/projects/cryptographic-module-validation-program/documents/entropy/E321_PublicUse.pdf',
    },
  ],
}

const open = (r: ComplianceRecord = record) =>
  render(
    <MemoryRouter>
      <CertificateViewerHost isOpen onClose={() => {}} record={r} />
    </MemoryRouter>
  )

describe('CertificateViewerHost — entropy source validation', () => {
  it('shows the facts the certificate page states', () => {
    open()
    const d = screen.getByTestId('esv-details')
    expect(within(d).getByText('SP 800-90B')).toBeInTheDocument()
    expect(within(d).getByText('20250725')).toBeInTheDocument()
    expect(within(d).getByText('Non-Physical')).toBeInTheDocument()
    expect(within(d).getByText('Open for Reuse')).toBeInTheDocument()
    expect(within(d).getByText(/Jitter entropy for BoringCrypto/)).toBeInTheDocument()
    expect(within(d).getByText(/Bits of entropy per output: Full entropy/)).toBeInTheDocument()
    expect(within(d).getByText(/Output size: 384 bits/)).toBeInTheDocument()
  })

  it('links each conditioning component to its CAVP validation', () => {
    open()
    const link = within(screen.getByTestId('esv-details')).getByRole('link', { name: /A7815/ })
    expect(link).toHaveAttribute('href', expect.stringContaining('validation=40425'))
    expect(link).toHaveTextContent('SHA2-384')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('folds the operating environments and lists every validation with its lab', () => {
    open()
    const d = screen.getByTestId('esv-details')
    expect(within(d).getByText('2 operating environments')).toBeInTheDocument()
    expect(
      within(d).getByText('Google Prodimage with Linux 6.6.65 on ARM Neoverse-N1')
    ).toBeInTheDocument()
    expect(within(d).getByText('2025-12-02')).toBeInTheDocument()
    expect(within(d).getByText('2026-03-11')).toBeInTheDocument()
  })

  it('names the NIST page and the Public Use Document, and labels the latest validation', () => {
    open()
    expect(screen.getByRole('link', { name: /NIST entropy certificate E321/ })).toHaveAttribute(
      'href',
      record.link
    )
    expect(screen.getByText('Public Use Document')).toBeInTheDocument()
    expect(screen.getByText('Latest validation')).toBeInTheDocument()
    expect(screen.queryByText('Certification Date')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'View the NIST entropy certificate page' })
    ).toBeInTheDocument()
  })

  it('has no PQC section: not "unknown", not "none"', () => {
    open()
    expect(screen.queryByText(/PQC mechanisms/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Unknown/)).not.toBeInTheDocument()
    expect(screen.queryByText('Classical Algorithms')).not.toBeInTheDocument()
  })

  it('asks the assistant in its own question formats, not about PQC requirements', async () => {
    ask.mockClear()
    open()
    fireEvent.click(screen.getByRole('button', { name: 'Ask Assistant' }))
    // The knowledge files do not load here, so the certificate is not held by the model: ask about its vendor.
    await waitFor(() => expect(ask).toHaveBeenCalled())
    const q = String(ask.mock.calls.at(-1)?.[0] ?? '')
    expect(q).toBe('Who is Google, LLC?')
    expect(q).not.toMatch(/PQC compliance requirements/)
  })

  it('says so when only the list entry could be read', () => {
    open({
      ...record,
      esvDetailsFetchedAt: undefined,
      esvListObservedAt: '2026-10-24T02:47:02+00:00',
      esvEntropyClaims: undefined,
      esvValidationHistory: undefined,
      esvStandard: undefined,
    })
    expect(screen.getByText(/list entry only/)).toBeInTheDocument()
  })

  it('keeps a row layout it did not recognise, verbatim', () => {
    open({ ...record, esvEntropyClaims: [{ statedAs: 'Min-entropy bound: 0.5 per bit' }] })
    expect(screen.getByText('Min-entropy bound: 0.5 per bit')).toBeInTheDocument()
  })
})

const luna: ComplianceRecord = {
  id: '5450',
  source: 'NIST',
  date: '2026-05-01',
  link: 'https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5450',
  type: 'FIPS 140-3',
  status: 'Active',
  pqcCoverage: 'LMS',
  productName: 'Luna T7',
  productCategory: 'HSM',
  vendor: 'Thales Trusted Cyber Technologies',
  certificationLevel: 'FIPS 140-3 L3',
  entropyCertificates: ['E252', 'E63', 'E999'],
  entropyCertificatesSource: {
    policyUrl:
      'https://csrc.nist.gov/CSRC/media/projects/cryptographic-module-validation-program/documents/security-policies/140sp5450.pdf',
    table: 'Table 8: Entropy Certificates',
    page: 24,
  },
}
const e252: ComplianceRecord = {
  ...record,
  id: 'E252',
  productName: 'Thales Luna T7 Entropy Source',
  vendor: 'Thales',
}
const e63: ComplianceRecord = {
  ...record,
  id: 'E63',
  productName: 'IDQ Quantis IID QRNG',
  vendor: 'ID Quantique SA',
}
const index = buildEntropyIndex([luna, e252, e63])

describe('CertificateViewerHost — module and entropy certificate links', () => {
  it('lists the entropy certificates a module names, each linking to its ESV record', () => {
    render(
      <MemoryRouter>
        <CertificateViewerHost isOpen onClose={() => {}} record={luna} entropy={index} />
      </MemoryRouter>
    )
    const box = screen.getByTestId('fips-entropy-certificates')
    expect(within(box).getByRole('link', { name: 'E252' })).toHaveAttribute(
      'href',
      '/compliance?tab=records&rtab=esv&cert=E252'
    )
    expect(within(box).getByText(/Thales Luna T7 Entropy Source · Thales/)).toBeInTheDocument()
    expect(within(box).getByRole('link', { name: 'E63' })).toBeInTheDocument()
  })

  it('does not link a number that is not in the ESV list, and says so', () => {
    render(
      <MemoryRouter>
        <CertificateViewerHost isOpen onClose={() => {}} record={luna} entropy={index} />
      </MemoryRouter>
    )
    const box = screen.getByTestId('fips-entropy-certificates')
    expect(within(box).queryByRole('link', { name: 'E999' })).not.toBeInTheDocument()
    expect(within(box).getByText('E999')).toBeInTheDocument()
    expect(within(box).getByText(/not in this snapshot.s ESV list/)).toBeInTheDocument()
  })

  it('names where the numbers were read: the own Security Policy of the module, its table and page', () => {
    render(
      <MemoryRouter>
        <CertificateViewerHost isOpen onClose={() => {}} record={luna} entropy={index} />
      </MemoryRouter>
    )
    const box = screen.getByTestId('fips-entropy-certificates')
    expect(within(box).getByText(/Table 8: Entropy Certificates, PDF page 24/)).toBeInTheDocument()
    expect(within(box).getByRole('link', { name: /Security Policy \(PDF\)/ })).toHaveAttribute(
      'href',
      luna.entropyCertificatesSource!.policyUrl
    )
  })

  it('shows nothing for a module whose policy named no certificate', () => {
    render(
      <MemoryRouter>
        <CertificateViewerHost
          isOpen
          onClose={() => {}}
          record={{ ...luna, entropyCertificates: undefined, entropyCertificatesSource: undefined }}
          entropy={index}
        />
      </MemoryRouter>
    )
    expect(screen.queryByTestId('fips-entropy-certificates')).not.toBeInTheDocument()
  })

  it('lists the modules that rely on an entropy certificate, each linking to its record', () => {
    render(
      <MemoryRouter>
        <CertificateViewerHost isOpen onClose={() => {}} record={e252} entropy={index} />
      </MemoryRouter>
    )
    const box = screen.getByTestId('esv-used-by')
    expect(within(box).getByRole('link', { name: '#5450' })).toHaveAttribute(
      'href',
      '/compliance?tab=records&rtab=fips&cert=5450'
    )
    expect(within(box).getByText('Luna T7')).toBeInTheDocument()
    expect(within(box).getByText(/FIPS 140-3 L3 · Active/)).toBeInTheDocument()
    expect(within(box).getByText(/never matched by vendor name/)).toBeInTheDocument()
  })

  it('says coverage is partial when no module names the certificate yet', () => {
    render(
      <MemoryRouter>
        <CertificateViewerHost isOpen onClose={() => {}} record={record} entropy={index} />
      </MemoryRouter>
    )
    const box = screen.getByTestId('esv-used-by')
    expect(within(box).queryByRole('link')).not.toBeInTheDocument()
    expect(within(box).getByText(/does not mean no module uses it/)).toBeInTheDocument()
  })

  it('renders plain links without a router (a table rendered on its own)', () => {
    render(<CertificateViewerHost isOpen onClose={() => {}} record={luna} entropy={index} />)
    expect(
      within(screen.getByTestId('fips-entropy-certificates')).getByRole('link', { name: 'E252' })
    ).toHaveAttribute('href', '/compliance?tab=records&rtab=esv&cert=E252')
  })
})
