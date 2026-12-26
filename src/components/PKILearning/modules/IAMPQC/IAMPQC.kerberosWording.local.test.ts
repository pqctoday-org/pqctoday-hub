// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import curiousSummary from './curious-summary.md?raw'
import { CRYPTO_RISKS, DIRECTORY_SERVICES, IAM_PROTOCOLS } from './data/iamConstants'

describe('IAM plain-language summary keeps PKINIT and Golden Ticket apart', () => {
  it('says a broken PKINIT exchange exposes a session key, not that tickets can be forged', () => {
    expect(curiousSummary).toContain(
      "breaking a captured PKINIT exchange could expose that client's session key. An attacker could then act as that client while the ticket is valid, and read the recorded traffic keyed from it at any later date"
    )
    expect(curiousSummary).toContain(
      'Forging tickets for any account (a Golden Ticket) is different: it needs the KRBTGT key and is a classical key-theft attack'
    )
    expect(curiousSummary).not.toContain('Quantum Golden Ticket')
  })

  it('advises planning the PKINIT upgrade once documented and protecting the KRBTGT key separately', () => {
    expect(curiousSummary).toContain(
      'plan the Kerberos PKINIT upgrade once Microsoft documents it, and protect the KRBTGT key separately'
    )
    expect(curiousSummary).not.toContain('that prevents the catastrophic')
  })
})

describe('ticket expiry is not taught as protection for recorded Kerberos traffic', () => {
  const activeDirectory = DIRECTORY_SERVICES.find((d) => d.id === 'active-directory')!
  const kerberos = [
    ...activeDirectory.vulnerabilities,
    ...CRYPTO_RISKS.filter((r) => r.tokenType === 'Kerberos').map((r) => r.rationale),
    ...IAM_PROTOCOLS.filter((p) => p.tokenType === 'Kerberos').map((p) => p.notes),
  ].join(' ')

  it('says recorded traffic stays exposed and names the trusted-CA route to any account', () => {
    expect(kerberos).not.toMatch(/useful only while/i)
    expect(kerberos).toMatch(/does not protect recorded traffic/i)
    expect(kerberos).toMatch(/certificate for any user/i)
  })

  it('does not present a short token lifetime as limiting forgery', () => {
    const text = [...IAM_PROTOCOLS.map((p) => p.notes), ...CRYPTO_RISKS.map((r) => r.rationale)]
    expect(text.join(' ')).not.toMatch(/window in which a forged token|lengthen the window/i)
  })
})
