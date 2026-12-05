---
generated: 2026-12-05
category: Technical Standards
document_count: 1
requirement_count: 22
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
