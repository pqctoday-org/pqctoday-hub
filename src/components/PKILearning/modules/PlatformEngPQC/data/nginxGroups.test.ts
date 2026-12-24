// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { IAC_PATTERNS } from './iacCryptoData'
import { POLICY_RULES } from './policyRulesData'

describe('ingress controller TLS groups', () => {
  const sample = IAC_PATTERNS.find((p) => p.id === 'helm-tls-values')!
  const policy = POLICY_RULES.find((p) => p.id === 'kyverno-tls-cipher')!
  const values = parse(sample.pqcConfig)
  const spec = parse(policy.rule).spec
  it('configures the actual controller group key without assigning groups or TLS1.3 suites to legacy ciphers', () => {
    expect(values.controller.config).toEqual({
      'ssl-protocols': 'TLSv1.3',
      'ssl-ecdh-curve': 'X25519MLKEM768:X25519:P-256',
    })
    expect(sample.pqcConfig).toContain('nginx 1.30.4 linked to OpenSSL 3.6.3')
    expect(sample.pqcConfig).toContain('permitted classical fallbacks')
    expect(sample.pqcConfig).toContain('inspect the negotiated group')
  })
  it('checks the controller ConfigMap, not an Ingress annotation; exact declaration rejects prefix spoofs and missing data', () => {
    expect(parse(policy.rule).kind).toBe('ValidatingPolicy')
    expect(spec.matchConstraints.resourceRules).toEqual([
      {
        apiGroups: [''],
        apiVersions: ['v1'],
        operations: ['CREATE', 'UPDATE'],
        resources: ['configmaps'],
      },
    ])
    expect(spec.matchConstraints.objectSelector.matchLabels).toEqual({
      'app.kubernetes.io/name': 'ingress-nginx',
      'app.kubernetes.io/component': 'controller',
    })
    const { expression } = spec.validations[0]
    expect(expression).toContain('object.?data[?"ssl-ecdh-curve"].orValue("") ==')
    const required = /== "([^"]+)"/.exec(expression)?.[1]
    expect(required).toBe(values.controller.config['ssl-ecdh-curve'])
    for (const wrong of [undefined, '', 'X25519:P-256', 'X25519MLKEM768bogus:X25519:P-256'])
      expect(wrong).not.toBe(required)
    expect(expression).not.toContain('metadata')
    expect(policy.requiredAlgorithms).toEqual(['X25519MLKEM768', 'X25519', 'P-256'])
    expect(policy.blockedAlgorithms).toEqual([])
  })
})
