// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  ClaimScopeLadder,
  DecisionGateTree,
  ProportionalByteBar,
  ProtocolSequenceDiagram,
  ScopedSwimlaneTimeline,
  TrustBoundaryMap,
} from '..'

describe('Shared infographic grammar primitives', () => {
  it('ProtocolSequenceDiagram switches variants, inspects messages, and toggles table view', () => {
    render(
      <ProtocolSequenceDiagram
        title="IKEv2 key exchange"
        actors={[
          { id: 'init', label: 'Initiator', tone: 'info' },
          { id: 'resp', label: 'Responder', tone: 'neutral' },
        ]}
        variants={[
          {
            id: 'pure',
            label: 'Pure ML-KEM',
            summary: 'Unencrypted IKE_SA_INIT exceeds typical path MTU.',
            messages: [
              {
                id: 'm1',
                from: 'init',
                to: 'resp',
                label: 'IKE_SA_INIT',
                bytes: '1,650 B',
                warning: 'IP fragmentation risk',
                detail: 'RFC 7383 IKEv2 fragmentation cannot run before keys exist.',
              },
            ],
          },
          {
            id: 'hybrid',
            label: 'RFC 9370 Hybrid',
            messages: [
              {
                id: 'h1',
                from: 'init',
                to: 'resp',
                label: 'IKE_SA_INIT',
                bytes: '520 B',
              },
              {
                id: 'h2',
                from: 'init',
                to: 'resp',
                label: 'IKE_INTERMEDIATE',
                bytes: '1,240 B',
                encrypted: true,
                detail: 'Encrypted exchange supports RFC 7383 fragmentation.',
              },
            ],
          },
        ]}
        source="RFC 9370"
      />
    )

    expect(screen.getByText('IP fragmentation risk')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /IKE_SA_INIT/i }))
    expect(screen.getByRole('status')).toHaveTextContent('RFC 7383 IKEv2 fragmentation')

    fireEvent.click(screen.getByRole('radio', { name: 'RFC 9370 Hybrid' }))
    expect(screen.getByText('IKE_INTERMEDIATE')).toBeInTheDocument()
    expect(screen.getByText('Encrypted handshake / traffic boundary')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show as chart' })).toBeInTheDocument()
  })

  it('TrustBoundaryMap inspects nodes across zones and toggles table view', () => {
    render(
      <TrustBoundaryMap
        title="HSM control plane vs crypto boundary"
        zones={[
          {
            id: 'untrusted',
            label: 'Caller Host',
            kind: 'untrusted',
            nodes: [
              {
                id: 'iam',
                label: 'Workload Token',
                badge: 'High risk',
                tone: 'warn',
                detail: 'Stolen tokens can invoke sign APIs without extracting keys.',
                risk: 'Bypasses hardware math via authorized API calls.',
              },
            ],
          },
          {
            id: 'hsm',
            label: 'HSM Enclosure',
            kind: 'protected',
            nodes: [{ id: 'key', label: 'Non-exportable Key', tone: 'ok' }],
          },
        ]}
        flows={[{ id: 'f1', fromLabel: 'Caller Host', toLabel: 'HSM Enclosure', label: 'PKCS#11' }]}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Workload Token/i }))
    expect(screen.getByRole('status')).toHaveTextContent('Bypasses hardware math')

    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('ProportionalByteBar scales segments, inspects segment details, and toggles table view', () => {
    render(
      <ProportionalByteBar
        title="Signature sizes"
        referenceLine={{ value: 1500, label: 'Ethernet MTU' }}
        rows={[
          {
            id: 's128',
            label: 'SLH-DSA-SHA2-128s',
            badge: 'Small',
            badgeTone: 'ok',
            segments: [
              { id: 'r', label: 'R', bytes: 16, tone: 'info', detail: 'Randomizer' },
              { id: 'fors', label: 'FORS', bytes: 2912, tone: 'medium' },
              { id: 'ht', label: 'Hypertree', bytes: 4928, tone: 'high' },
            ],
          },
        ]}
      />
    )

    expect(screen.getAllByText(/7,856 B/).length).toBeGreaterThanOrEqual(1)
    fireEvent.click(screen.getByRole('button', { name: /SLH-DSA-SHA2-128s — R: 16 B/i }))
    expect(screen.getByRole('status')).toHaveTextContent('Randomizer')

    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('ScopedSwimlaneTimeline keeps scopes separate, renders Mosca overlay, and toggles table view', () => {
    render(
      <ScopedSwimlaneTimeline
        title="US parallel clocks"
        yearFrom={2026}
        yearTo={2036}
        todayYear={2026.9}
        lanes={[
          {
            id: 'nss',
            label: 'CNSA 2.0',
            scopeBadge: 'US NSS only',
            scopeTone: 'critical',
            milestones: [
              {
                id: 'nss-2027',
                year: 2027,
                label: 'New acquisitions',
                detail: 'CNSA 2.0 required in new NSS acquisitions from 1 Jan 2027.',
              },
            ],
          },
          {
            id: 'civ',
            label: 'EO 14412 / M-26-15',
            scopeBadge: 'US Federal Civilian',
            scopeTone: 'info',
            milestones: [{ id: 'civ-2030', year: 2030, label: 'HVA KEM' }],
          },
        ]}
        moscaOverlay={{
          label: 'Mosca overlap',
          captureYear: 2026,
          migrationYears: 3,
          confidentialityYears: 6,
          crqcWindowStart: 2032,
          crqcWindowEnd: 2036,
        }}
      />
    )

    expect(screen.getByText('US NSS only')).toBeInTheDocument()
    expect(screen.getByText('US Federal Civilian')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /CNSA 2.0 \(US NSS only\), 2027/i }))
    expect(screen.getByRole('status')).toHaveTextContent('1 Jan 2027')

    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('DecisionGateTree traces scenarios through gates and toggles table view', () => {
    render(
      <DecisionGateTree
        title="Legal force test"
        gates={[
          { id: 'g1', number: 1, question: 'Issuer' },
          { id: 'g2', number: 2, question: 'Binding instrument' },
        ]}
        scenarios={[
          {
            id: 'bsi',
            label: 'BSI TR-02102-1',
            answers: [
              { gateId: 'g1', answer: 'Government agency' },
              { gateId: 'g2', answer: 'Recommendation only', tone: 'info' },
            ],
            verdict: 'Voluntary guideline',
            verdictTone: 'info',
            explanation: 'Government issuer alone does not make a guideline legally binding.',
          },
          {
            id: 'cnsa',
            label: 'CNSA 2.0',
            answers: [
              { gateId: 'g1', answer: 'NSA' },
              { gateId: 'g2', answer: 'CNSSP 15 mandate', tone: 'critical' },
            ],
            verdict: 'Binding for NSS',
            verdictTone: 'critical',
            explanation: 'Mandatory within the National Security Systems perimeter.',
          },
        ]}
      />
    )

    expect(screen.getByRole('status')).toHaveTextContent('Voluntary guideline')
    fireEvent.click(screen.getByRole('radio', { name: 'CNSA 2.0' }))
    expect(screen.getByRole('status')).toHaveTextContent('Binding for NSS')

    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('ClaimScopeLadder compares what each rung proves and does not prove', () => {
    render(
      <ClaimScopeLadder
        title="FIPS claim verifier"
        defaultSelectedId="cavp"
        rungs={[
          {
            id: 'cavp',
            rungNumber: 1,
            label: 'CAVP Algorithm Tested',
            badge: 'Prerequisite only',
            tone: 'warn',
            proves: 'One algorithm implementation passed ACVP vectors.',
            doesNotProve: 'Does not validate the surrounding module or key storage.',
            checkHow: 'Verify the CMVP module certificate, not only an A-number.',
          },
          {
            id: 'cmvp',
            rungNumber: 2,
            label: 'FIPS 140-3 Validated Module',
            badge: 'Active certificate',
            tone: 'ok',
            proves: 'Named module version and configuration passed CMVP review.',
            doesNotProve: 'Does not cover unapproved algorithms or other firmware versions.',
          },
        ]}
      />
    )

    expect(screen.getByRole('status')).toHaveTextContent('passed ACVP vectors')
    fireEvent.click(screen.getByRole('button', { name: /FIPS 140-3 Validated Module/i }))
    expect(screen.getByRole('status')).toHaveTextContent('passed CMVP review')

    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })
})
