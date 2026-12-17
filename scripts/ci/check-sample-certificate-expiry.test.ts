// SPDX-License-Identifier: AGPL-3.0-only
// @vitest-environment node
import 'reflect-metadata'
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { AsnConvert } from '@peculiar/asn1-schema'
import { Certificate } from '@peculiar/asn1-x509'
import { MIN_REMAINING_DAYS, scanSampleCertificates } from './check-sample-certificate-expiry'

describe('repo-wide sample certificate expiry guard', () => {
  it('verifies every active sample certificate in the repository has >= 365 days remaining validity', () => {
    const { records, problems } = scanSampleCertificates(process.cwd())
    expect(problems).toEqual([])
    expect(records.filter((r) => r.kind === 'active').length).toBeGreaterThanOrEqual(40)
    expect(records.filter((r) => r.kind === 'expired-archive').length).toBeGreaterThanOrEqual(7)
    expect(records.filter((r) => r.kind === 'historical-capture').length).toBe(6)
  })

  it('sabotage: flags an active certificate if the clock advances within 365 days of its notAfter', () => {
    const futureNear2036 = Date.UTC(2036, 6, 1) // < 365 days before Jul/Dec 2036
    const { problems } = scanSampleCertificates(process.cwd(), futureNear2036, MIN_REMAINING_DAYS)
    expect(problems.length).toBeGreaterThan(0)
  })

  it('verifies CertParser loadExampleCert embeds a 10-year X.509 v3 sample certificate', () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), 'src/components/PKILearning/modules/PKIWorkshop/CertParser.tsx'),
      'utf-8'
    )
    const match = src.match(
      /-----BEGIN CERTIFICATE-----[A-Za-z0-9+/=\s]+?-----END CERTIFICATE-----/
    )
    expect(match).not.toBeNull()
    const der = Buffer.from(
      match![0].replace(/-----(BEGIN|END) CERTIFICATE-----|\s/g, ''),
      'base64'
    )
    const cert = AsnConvert.parse(der, Certificate)
    expect(cert.tbsCertificate.version).toBe(2) // X.509 v3
    const notAfterMs = cert.tbsCertificate.validity.notAfter.getTime().getTime()
    expect(notAfterMs).toBeGreaterThan(Date.now() + 365 * 86_400_000)
  })
})
