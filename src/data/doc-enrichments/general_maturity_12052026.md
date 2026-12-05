---
generated: 2026-12-05
category: Technical Standards
document_count: 4
requirement_count: 42
---

## Immediate-Actions-to-Push-Toward-Post-Quantum
- **Source**: Immediate Actions to Push Toward Post-Quantum
- **URL**: https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF
- **Requirement count**: 22
- **Assurance / FIPS**:
    - _T3 Repeatable · libraries_: Validate the resulting TLS server configuration and document the change.
- **Governance**:
    - _T2 Risk-Informed · all_: Use the cryptographic inventory to prioritize remediation of flagged systems first.
    - _T2 Risk-Informed · all_: Make immediate PQC actions part of a planned, coordinated organizational effort to accelerate PQC transition.
    - _T2 Risk-Informed · all_: Create a mitigation plan (product, affected algorithm, mission criticality, path forward such as POA&M or hardware refresh) for non-upgradable systems, starting with highest-impact systems, and use it to prioritize future upgrades.
    - _T2 Risk-Informed · certificates_: Track which teams own each certificate or signing process so renewals and future updates stay aligned.
    - _T2 Risk-Informed · certificates_: Include credentials that cannot be updated in the mitigation plan.
    - _T2 Risk-Informed · libraries_: Where TLS 1.3 is not possible, use TLS 1.2 following CNSA 1.0 guidelines, and record servers that cannot update to either in the mitigation plan.
    - _T2 Risk-Informed · software_: For products with no available updates, contact vendors to assess PQC readiness to inform procurement and mitigation decisions.
    - _T2 Risk-Informed · software_: Record products that cannot be upgraded as a risk and escalate them to mitigation plans.
    - _T3 Repeatable · all_: Apply isolation measures (segmentation, restricted traffic paths) to non-upgradable systems wherever practical.
    - _T3 Repeatable · libraries_: Remove weaker elliptic-curve and deprecated DH options (e.g., IKE groups 22-24) from cipher suite and key exchange preferences.
    - _T3 Repeatable · software_: After upgrading, configure products to exclusively use the approved cryptography profile and do not leave non-PQC defaults in place.
- **Inventory**:
    - _T2 Risk-Informed · all_: Enumerate internet-facing and internal systems that use cryptography, including TLS, IPsec, SSH, PKI/certificates, code signing, Wi-Fi, and identity credentials.
    - _T2 Risk-Informed · all_: Flag systems with data needing long-term protection that are mission critical, internet-facing, or widely depended on by others.
    - _T2 Risk-Informed · certificates_: Identify all TLS-enabled servers and load balancers from the inventory.
    - _T2 Risk-Informed · certificates_: Review all X.509 certificates, CAs, trust chains, ICAM identities, and other credentials in use.
    - _T2 Risk-Informed · libraries_: Record which algorithms each system uses for key establishment, signatures, and certificates, checking for algorithms not approved in CNSA 2.0 or CNSA 1.0.
    - _T2 Risk-Informed · software_: Produce a list of products (make/model/patch level), owners, and where the algorithms are operationally used; use it to prioritize remediation.
- **Lifecycle / CLM**:
    - _T3 Repeatable · certificates_: Replace or reissue certificates relying on deprecated algorithms with approved and PQC algorithms as hardware allows, and remove references to old chains or trust anchors.
    - _T3 Repeatable · software_: Re-sign software, firmware, and update packages with new algorithms and install vendor packages so systems recognize future updates signed with new certificates.
    - _T3 Repeatable · software_: Update software or firmware for each product to enable PQC where available, prioritizing widely deployed, internet-facing, and shared infrastructure, and test updates before production where possible.
- **Observability**:
    - _T3 Repeatable · all_: Deploy live traffic detection tuned to identify weak, legacy cryptography still in use, and use results to drive remediation and verify changes.

## draft-elekula-rats-attestation-transition-00
- **Source**: Post-Quantum Attestation Identity Transition Assurance for Remote Attestation Procedures (RATS)
- **URL**: https://datatracker.ietf.org/doc/draft-elekula-rats-attestation-transition/
- **Requirement count**: 10
- **Assurance / FIPS**:
    - _T3 Repeatable · keys_: Where hardware-rooted assurance is required, provide evidence associating the replacement identity with the relevant Attesting Environment.
- **Governance**:
    - _T3 Repeatable · keys_: Do not authorize a successor attestation key exclusively through a cryptographic mechanism being retired when that mechanism falls outside accepted security assumptions; use an independent authorization path.
    - _T3 Repeatable · keys_: Require every successor attestation identity to be supported by a Verifier-acceptable independent authorization path; do not infer trust continuity solely from signature validity.
    - _T3 Repeatable · keys_: Do not let a retiring classical key's signature alone establish acceptance of the successor when that key is no longer trusted for transition authorization.
    - _T3 Repeatable · keys_: Validate identity-to-key, key-to-environment, authority-to-transition and transition-to-history relationships separately; success on one must not imply success on another.
    - _T3 Repeatable · keys_: Do not treat key possession, authorization to use the key, association with an Attester, Attesting Environment continuity, and hardware-rooted trust preservation as equivalent properties.
    - _T3 Repeatable · keys_: Provide sufficient information for Verifiers to identify stale transitions, rollback attempts, and conflicting successor identities.
- **Inventory**:
    - _T3 Repeatable · keys_: Preserve enough information to reconstruct the accepted attestation-identity transition history.
- **Lifecycle / CLM**:
    - _T3 Repeatable · keys_: Protect transition evidence against replay in accordance with the applicable attestation profile.
    - _T3 Repeatable · keys_: Support algorithm changes without making the identity lineage dependent on one permanent algorithm.

## draft-uppalapati-wimse-pq-agent-identity-02
- **Source**: Post-Quantum Requirements for Software and AI Agent Identity
- **URL**: https://datatracker.ietf.org/doc/draft-uppalapati-wimse-pq-agent-identity/
- **Requirement count**: 1
- **Governance**:
    - _T2 Risk-Informed · all_: Specifications adopting PQ-R6 should state what chain information they expose to verifiers and to whom (disclosure of participants in delegation chain audit records).

## draft-vicente-acme-pqc-agility-profile-05
- **Source**: Post-Quantum Cryptographic Agility Profile for ACME
- **URL**: https://datatracker.ietf.org/doc/draft-vicente-acme-pqc-agility-profile/
- **Requirement count**: 9
- **Assurance / FIPS**:
    - _T3 Repeatable · certificates_: Clients should validate hybrid certificate chains end-to-end, verifying the classical and PQC signature paths independently.
- **Governance**:
    - _T3 Repeatable · certificates_: Multi-tenant ACME servers must store and evaluate per-account PQC agility configuration in account-scoped structures so one account's PQC directives cannot influence issuance decisions for other accounts.
    - _T3 Repeatable · certificates_: Adequacy scores and readiness thresholds must not be shared across account boundaries, and clients must not be shown raw scores revealing other accounts' posture.
    - _T3 Repeatable · certificates_: Rotation epoch IDs must be validated against the requesting account's authorized epoch set before use.
    - _T3 Repeatable · certificates_: ACME servers must honor or reject per-order PQC agility directives according to configured policy, returning a pqcPolicyViolation error on rejection, and must reject orders requiring hybrid issuance that cannot be satisfied.
    - _T3 Repeatable · keys_: Servers must not expose aggregated tenant PQC posture information through unauthenticated endpoints, and should protect per-account PQC configuration with access controls equal to account key material.
- **Inventory**:
    - _T3 Repeatable · certificates_: ACME servers supporting the profile must publish in directory metadata the PQC algorithms, hybrid modes, and composite chain policies they support so clients can discover capabilities.
- **Lifecycle / CLM**:
    - _T3 Repeatable · certificates_: When an order sets hybridRequired, the server must issue a hybrid (composite or dual-key) certificate containing both classical and PQC algorithms.
    - _T3 Repeatable · certificates_: Rotation epoch IDs should be cryptographically bound to the issuing server's current state to prevent replay of stale epoch identifiers during coordinated key rotation.
