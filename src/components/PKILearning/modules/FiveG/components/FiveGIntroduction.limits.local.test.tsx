// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { EmbedProvider } from '../../../../../embed/EmbedProvider'
import { FiveGIntroduction } from './FiveGIntroduction'

function introText(): string {
  render(
    <EmbedProvider>
      <MemoryRouter initialEntries={['/learn/5g-security']}>
        <FiveGIntroduction onNavigateToSimulate={() => {}} />
      </MemoryRouter>
    </EmbedProvider>
  )
  return document.body.textContent ?? ''
}

describe('FiveGIntroduction identity privacy', () => {
  it('teaches that the null-scheme gives no privacy and says when it is used', () => {
    const text = introText()
    expect(text).toMatch(/null-scheme returns its input\s+unchanged and gives no privacy/)
    expect(text).toMatch(/unauthenticated emergency/)
    expect(text).toMatch(/no Home Network Public Key is provisioned/)
  })

  it('does not claim the SUCI is always encrypted on the device or always computed on the USIM', () => {
    const text = introText()
    expect(text).not.toMatch(/encrypting the subscriber identity before it ever leaves the device/)
    expect(text).not.toMatch(/SUCI encrypts identity on the USIM/)
    expect(text).not.toMatch(/The USIM encrypts the subscriber/)
    expect(text).toMatch(/USIM or the phone \(ME\) computes it/)
    expect(text).toMatch(/the ME calculates it when the indication is absent/)
  })

  it('says a captured SUCI leaves the network identifiers and routing indicator readable', () => {
    const text = introText()
    expect(text).toMatch(
      /Home Network Identifier \(MCC and MNC\) and the Routing\s+Indicator are not concealed/
    )
  })

  it('distinguishes current SUCI standards from active Release 20 study work', () => {
    const text = introText()
    expect(text).toMatch(/TR 33\.703\s+\(V20\.1\.0, September 2026\)/)
    expect(text).toMatch(/at least one\s+post-quantum-only and at least one hybrid SUCI profile/)
    expect(text).not.toMatch(/under change control/)
    expect(text).toMatch(/Post-quantum Cryptography Migration for SUCI/)
    expect(text).toMatch(/study conclusion is not yet a\s+profile you can implement/)
    expect(text).toMatch(/TR 33\.703 status/)
    expect(text).toMatch(/SUCI migration work item/)
    expect(text).toMatch(/later Release 20 V20\.3\.0 \(September 2026\)/)
    expect(text).toMatch(/current TS 33\.501 version record/)
  })

  it('distinguishes MILENAGE RES from the 5G-AKA network expected response', () => {
    const text = introText()
    expect(text).toMatch(/RES.*Subscriber response from f2/)
    expect(text).toMatch(/the network derives the expected\s+response XRES\*/)
    expect(text).not.toMatch(/f2 XRES/)
  })

  it('labels SIM manufacturing steps as illustrative and scopes the local sample', () => {
    const text = introText()
    expect(text).toMatch(/not a 3GPP-mandated manufacturing design/)
    expect(text).toMatch(/temporary browser-local AES-GCM key/)
    expect(text).toMatch(/writes no subscriber database/)
    expect(text).not.toMatch(/factory HSM \(TRNG\)/)
  })
})

describe('FiveGIntroduction hybrid combiner', () => {
  it("presents the SHA-256 combination as the playground's own, unanalysed construction", () => {
    const text = introText()
    expect(text).toMatch(/playground's own construction/)
    expect(text).toMatch(/No 3GPP specification\s+defines it/)
    expect(text).toMatch(/cites no security analysis/)
  })

  it('does not guarantee that breaking one component leaves Z secret', () => {
    const text = introText()
    expect(text).not.toMatch(/binds both secrets so that breaking either/)
    expect(text).not.toMatch(/insufficient to recover Z/)
    expect(text).toMatch(/not evidence that Z stays secret/)
    // the counterexample the lesson points to: a combiner over the shared secrets alone
    expect(text).toMatch(
      /does not preserve IND-CCA\s+security \(security against active attackers\) whatever the KDF/
    )
  })
})
