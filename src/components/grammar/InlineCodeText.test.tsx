// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import '@testing-library/jest-dom'
import { InlineCodeText, renderInlineCode } from './InlineCodeText'
import { PageHeader } from './parts'
import { LearningFrame, NextAction } from './LearningFrame'
import { PlaygroundCapabilityBanner } from '@/components/Playground/common/PlaygroundCapabilityBanner'
import { BusinessCapabilityFooter } from '@/components/BusinessCenter/common/BusinessCapabilityFooter'

describe('InlineCodeText / renderInlineCode', () => {
  it('returns plain strings unchanged when there are no backticks', () => {
    expect(renderInlineCode('Plain prose without code')).toBe('Plain prose without code')
  })

  it('leaves unmatched single backticks intact', () => {
    expect(renderInlineCode('Unmatched `backtick here')).toBe('Unmatched `backtick here')
  })

  it('renders inline backtick spans as <code> elements while preserving surrounding spaces', () => {
    render(
      <p data-testid="inline-code-sample">
        <InlineCodeText text="Verify `ML-DSA-65` and `CKM_ML_KEM` via `C_EncapsulateKey` in staging." />
      </p>
    )
    expect(screen.getByText('ML-DSA-65').tagName).toBe('CODE')
    expect(screen.getByText('CKM_ML_KEM').tagName).toBe('CODE')
    expect(screen.getByText('C_EncapsulateKey').tagName).toBe('CODE')
    const paragraph = screen.getByTestId('inline-code-sample')
    expect(paragraph).toHaveTextContent(
      'Verify ML-DSA-65 and CKM_ML_KEM via C_EncapsulateKey in staging.'
    )
    expect(paragraph.textContent).not.toContain('`')
  })

  it('renders zero raw backticks in PageHeader decision and takeaway', () => {
    render(
      <PageHeader
        title="VPN & SSH PQC"
        decision="Your decision: how to enable hybrid ML-KEM key exchange in OpenSSH (`mlkem768x25519-sha256`)."
        takeaway="Pick between `-s` (small) and `-f` (fast) parameter sets."
      />
    )
    expect(screen.getByText('mlkem768x25519-sha256').tagName).toBe('CODE')
    expect(screen.getByText('-s').tagName).toBe('CODE')
    expect(screen.getByText('-f').tagName).toBe('CODE')
    expect(screen.getByRole('banner').textContent).not.toContain('`')
  })

  it('renders zero raw backticks in LearningFrame, NextAction, PlaygroundCapabilityBanner, and BusinessCapabilityFooter', () => {
    render(
      <div data-testid="callout-suite">
        <LearningFrame
          shows="Exercises `C_EncapsulateKey` and `CKM_ML_KEM`."
          limits="Browser sandbox only (`SoftHSMv3`)."
          withYourTools="Validate `ML-DSA-65` on your staging HSM."
        />
        <NextAction
          hubStep={{ label: 'Open HSM', href: '/playground' }}
          ownToolsStep="Run `pkcs11-tool --list-mechanisms`."
        />
        <PlaygroundCapabilityBanner toolId="hsm" bare />
        <BusinessCapabilityFooter toolId="data-at-rest-strategy" bare />
      </div>
    )
    expect(screen.getByTestId('callout-suite').textContent).not.toContain('`')
    expect(screen.getAllByText('CKM_ML_KEM')[0].tagName).toBe('CODE')
    expect(screen.getAllByText('AES-256')[0].tagName).toBe('CODE')
    expect(screen.getByText('pkcs11-tool --list-mechanisms').tagName).toBe('CODE')
  })
})
