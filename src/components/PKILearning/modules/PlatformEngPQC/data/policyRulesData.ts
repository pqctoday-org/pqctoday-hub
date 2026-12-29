// SPDX-License-Identifier: AGPL-3.0-only
import { CERT_MANAGER_MLDSA_POLICY } from './certManagerAlphaSample'
import { PROVENANCE_POLICY } from './provenanceSample'
import type { PolicyRule } from './platformEngConstants'
import { OPENBAO_KEY_CREATION_POLICY } from './openBaoPolicyExamples'

export const POLICY_RULES: PolicyRule[] = [
  {
    id: 'opa-cert-algo',
    engine: 'opa',
    name: 'Check the Pinned ML-DSA Certificate Profile',
    description:
      'Native OPA/Rego v1 policy for cert-manager source fcecd8377a59b44d1daf4b9ac1401eaa2a6f76b0, a pre-release snapshot. Require algorithm MLDSA, parameter set 44/65/87 or its omitted default, and no explicit signatureAlgorithm. Enable MLDSAPrivateKeys on both controller and webhook. Released v1.21.3 cannot issue this request; 1.22.0 added ML-DSA as an alpha feature, and this sample was not run on it. A policy match is not certificate issuance; test the actual issuer, Secret and renewal using the accompanying sample.',
    targetResource: 'AdmissionReview-shaped Certificate input',
    blockedAlgorithms: ['RSA', 'ECDSA', 'Ed25519'],
    requiredAlgorithms: ['MLDSA; size 44, 65 or 87'],
    severity: 'error',
    rule: CERT_MANAGER_MLDSA_POLICY,
  },
  {
    id: 'kyverno-image-sig',
    engine: 'kyverno',
    name: 'Require PQC-Signed Container Images',
    description:
      'Illustrative target state only: no current Cosign, Notation or Kyverno release documents ML-DSA image signature verification. The goal is to block Pods whose images lack a valid ML-DSA signature.',
    targetResource: 'Pod',
    blockedAlgorithms: ['ECDSA-P256', 'RSA-PSS'],
    requiredAlgorithms: ['ML-DSA-65', 'ML-DSA-44'],
    severity: 'error',
    rule: `# Kyverno ImageValidatingPolicy (Kyverno 1.20 no longer runs ClusterPolicy)
# Illustrative target state, do not apply: current Cosign and Kyverno releases
# do not document ML-DSA image signing or verification.
apiVersion: policies.kyverno.io/v1
kind: ImageValidatingPolicy
metadata:
  name: require-pqc-image-signature
spec:
  validationActions: [Deny]
  matchConstraints:
    resourceRules:
    - apiGroups: [""]
      apiVersions: [v1]
      operations: [CREATE, UPDATE]
      resources: [pods]
    namespaceSelector:
      matchExpressions:
      - key: kubernetes.io/metadata.name
        operator: In
        values: [production, staging]
  matchImageReferences:
  - glob: "*"
  attestors:
  - name: mldsa
    cosign:
      key:
        # ML-DSA-65 cosign public key
        data: |-
          -----BEGIN PUBLIC KEY-----
          <ML-DSA-65 PUBLIC KEY>
          -----END PUBLIC KEY-----
  validations:
  - expression: >-
      images.containers.map(image, verifyImageSignatures(image, [attestors.mldsa])).all(e, e > 0)
    message: The image has no valid ML-DSA-65 signature.`,
  },
  {
    id: 'kyverno-tls-cipher',
    engine: 'kyverno',
    name: 'Require the Declared TLS Groups on the Ingress Controller',
    description:
      'Checks the ingress-nginx controller ConfigMap against the same group list shown in the Helm example. The ssl-ecdh-curve key configures key exchange; ssl-ciphers does not. This declaration check must be followed by nginx -t on the selected build and inspection of the negotiated group; it does not prove that a connection used the hybrid group.',
    targetResource: 'ConfigMap (ingress-nginx controller)',
    blockedAlgorithms: [],
    requiredAlgorithms: ['X25519MLKEM768', 'X25519', 'P-256'],
    severity: 'warning',
    rule: `# Kyverno ValidatingPolicy: the Helm sample's exact controller group list.
# Kyverno 1.20 no longer runs ClusterPolicy.
# Match controller ConfigMaps, not application-owned Ingress annotations.
apiVersion: policies.kyverno.io/v1
kind: ValidatingPolicy
metadata:
  name: require-pqc-tls-groups
spec:
  validationActions: [Audit]
  matchConstraints:
    resourceRules:
    - apiGroups: [""]
      apiVersions: [v1]
      operations: [CREATE, UPDATE]
      resources: [configmaps]
    objectSelector:
      matchLabels:
        app.kubernetes.io/name: ingress-nginx
        app.kubernetes.io/component: controller
  validations:
  - expression: >-
      object.?data[?"ssl-ecdh-curve"].orValue("") == "X25519MLKEM768:X25519:P-256"
    message: >-
      The sample controller requires ssl-ecdh-curve: X25519MLKEM768:X25519:P-256.
      A group name in ssl-ciphers does not configure key exchange.`,
  },
  {
    id: 'opa-helm-sig',
    engine: 'opa',
    name: 'Require Chart Signature Verification',
    description:
      'OPA policy for Flux HelmRelease objects. Rejects a release that does not enable chart signature verification with the cosign or notation provider. It reads no signature algorithm, so an ECDSA-signed chart passes.',
    targetResource: 'HelmRelease (Flux)',
    blockedAlgorithms: [],
    requiredAlgorithms: ['No algorithm is checked'],
    severity: 'error',
    rule: `# OPA policy for Flux HelmRelease
package flux.helmrelease.pqc

# Flux verify providers are cosign or notation; confirm ML-DSA support in the
# chosen verifier before relying on this rule for algorithm enforcement.
violation contains {"msg": msg} if {
  input.review.object.kind == "HelmRelease"
  not chart_verification_enabled
  msg := sprintf(
    "HelmRelease %v must enable chart signature verification.",
    [input.review.object.metadata.name]
  )
}

chart_verification_enabled if {
  input.review.object.spec.chart.spec.verify.provider in {"cosign", "notation"}
}`,
  },
  {
    id: 'kyverno-vault-key-type',
    engine: 'openbao',
    name: 'Restrict OpenBao Sample Key Creation',
    description:
      'Apply this native OpenBao ACL, written for 2.7.2, with bao policy write to a scoped test token. Use OpenBao 2.7.4 or later, which fixes a security flaw in how allowed_parameters is enforced. It permits creating only transit/keys/sample-policy-key with type mldsa-65; missing type, a different type, extra parameters and other paths are denied. A VaultStaticSecret retrieves a secret and does not configure a Transit key. Other attached token policies may add grants, so review the complete policy set.',
    targetResource: 'OpenBao Transit key-creation API',
    blockedAlgorithms: ['ecdsa-p256', 'rsa-2048', 'rsa-4096', 'ed25519'],
    requiredAlgorithms: ['mldsa-65'],
    severity: 'error',
    rule: OPENBAO_KEY_CREATION_POLICY,
  },
  {
    id: 'opa-slsa-level',
    engine: 'opa',
    name: 'Verify Signed Build Evidence and Artifact Binding',
    description:
      'A working offline sample uses cosign to verify a fictional pinned ECDSA P-256 signer before OPA checks the in-toto statement, SLSA provenance predicate, artifact digest and declared builder. Use the downloadable verifier and fixtures below. Deployment annotations are not trusted. This check does not establish SLSA Build L3 or PQC signatures.',
    targetResource: 'Cryptographically verified statement and artifact bytes',
    blockedAlgorithms: [],
    requiredAlgorithms: ['ECDSA-P256 (classical sample)'],
    severity: 'error',
    rule: PROVENANCE_POLICY,
  },
]

/** SLSA level labels for display */
export const SLSA_LEVEL_LABELS: Record<1 | 2 | 3, string> = {
  1: 'SLSA Build L1',
  2: 'SLSA Build L2',
  3: 'SLSA Build L3',
}

/**
 * What the SLSA build track (v1.1 and v1.2) asks of each level. SLSA names no signature algorithm
 * and has no post-quantum text, so nothing here is a PQC requirement; the module's PQC rules are
 * its own projection. The build track ends at L3 (the source track's L4 is two-party review).
 */
export const SLSA_LEVEL_REQUIREMENTS: Record<1 | 2 | 3, string[]> = {
  1: [
    'The build generates provenance that identifies the output package by cryptographic digest and describes how it was produced',
    'No authenticity or accuracy requirements',
  ],
  2: [
    'Provenance generated by a hosted build platform',
    'Signed provenance: consumers can validate the digital signature of the provenance attestation',
    'No signature algorithm is named',
  ],
  3: [
    'Hardened build platform: protection against tampering during the build',
    'Provenance that user-controlled build steps cannot forge',
    'No signature algorithm is named',
  ],
}
