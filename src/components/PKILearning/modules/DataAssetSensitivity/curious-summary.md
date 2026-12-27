### Data & Asset Sensitivity: the core shift

The Harvest Now, Decrypt Later (HNDL) threat means adversaries are actively collecting your encrypted data _today_, waiting for a Cryptographically Relevant Quantum Computer (CRQC) to break it. However, you cannot migrate everything to PQC instantly. Data Asset Classification is the process of categorizing your data to answer one critical question: what data is actually worth harvesting, and how urgently must it be protected?

### Why Data & Asset Sensitivity matters now

Your PQC migration urgency is closely tied to how long data must stay confidential. If a CRQC arrives in 2034 (the year this lesson assumes), data that must stay confidential beyond 2034 is at risk if someone captures it today while it is protected by quantum-vulnerable encryption. Without a structured 4-Tier classification model (Low, Medium, High, Critical), organizations face an impossible blanket migration requirement. Furthermore, GDPR Art. 32 implies using cryptography with consideration for the state of the art, but does not specify algorithms.

### What to remember from Data & Asset Sensitivity

You must inventory cryptographic assets and distinguish business services (such as a records archiving and retrieval service) from the protected data assets they hold (such as long-lived records), classifying each by sensitivity and confidentiality lifetime. Key material (like root CAs and HSM secrets) is often rated Critical, but confirm it from what the key protects and how long that trust must last. Prioritize your PQC rollout based on HNDL exposure risk and confirmed applicable compliance obligations.

### How Data & Asset Sensitivity is changing in practice

NIST IR 8547 (final, October 2026) sets deprecation of quantum-vulnerable public-key algorithms after 2030 and disallowance after 2035; US federal civilian agencies follow EO 14412 and OMB M-26-15 (2030 key establishment / 2031 digital signatures, plus a directed FAR contractor rule), US National Security Systems follow CNSA 2.0 FAQ v2.2 (2027/2030/2031), and EU Member States coordinate under the EU PQC Roadmap v1.1. NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline. Meanwhile, DORA, NIS2, HIPAA, and GDPR Art. 32 impose risk-based security duties rather than fixed PQC algorithm mandates (GDPR and NIS2 also refer to the state of the art), making asset classification and prioritization an immediate governance foundation.
