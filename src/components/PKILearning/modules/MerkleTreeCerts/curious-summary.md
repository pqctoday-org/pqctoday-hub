### Merkle Tree Certificates: the core shift

Post-quantum signatures can make TLS authentication messages larger. Merkle Tree Certificates (MTCs) are an IETF PLANTS working-group proposal that replaces a separate issuer signature on each certificate with an inclusion proof and signatures shared by many certificates. A TLS handshake still carries the server's public key and CertificateVerify signature.

### Why Merkle Tree Certificates matters now

Larger authentication messages may affect clients or networks with strict size, memory, or latency limits. The effect depends on the chain, signature algorithms, client, and transport. This module's byte comparisons are an explicit component model, not measured whole-handshake performance.

MTCs also integrate issuance logging. Their transparency value depends on relying-party cosigner policy, log access, and monitoring. The current draft does not say that a fallback to a classical certificate is automatically detected just because a domain previously used an MTC.

### What to remember from Merkle Tree Certificates

For the module's stated leaf-plus-intermediate example, ML-DSA-44 has 10,522 B of modeled authentication components in the traditional chain, 6,736 B with a standalone MTC, and 4,668 B with a landmark-relative MTC. The standalone format carries cosignatures; the landmark-relative format can omit certificate cosignatures when the relying party has pre-synced the trusted subtree. The TLS handshake still carries the server key and CertificateVerify signature. These are modeled bytes, not a universal percentage of total handshake traffic.

### How Merkle Tree Certificates is changing in practice

As of 5 December 2026, the latest document is [draft-ietf-plants-merkle-tree-certs-09](https://datatracker.ietf.org/doc/html/draft-ietf-plants-merkle-tree-certs-09), published 2 December. It is an active working-group Internet-Draft intended for the Standards Track, not an RFC. Chrome's Quantum-resistant Root Program policy reached version 1.0.0 on 4 December 2026, and Chrome says it is accelerating MTC deployment. Cloudflare plans a free MTC certificate authority targeting early 2027, and Let's Encrypt aims to make MTCs generally available in early February 2027. Chrome's early feasibility experiment backed MTC connections with a traditional trusted X.509 certificate, so it does not establish general production trust.

### Who Pushes MTC, Who Carries the Cost

The earliest and most detailed commitments come from Chrome, Cloudflare and Let's Encrypt, which run a major browser, a large edge network and the largest CA; each must also build a lot of new infrastructure. Other CAs must build logs and cosigners to join Chrome's new root store, private PKIs can use ML-DSA certificates without MTC, and offline or constrained devices may struggle to keep landmarks current. Mozilla and Microsoft Edge named MTC as their path on 3 and 4 December 2026; we found no public commitment from Safari.
