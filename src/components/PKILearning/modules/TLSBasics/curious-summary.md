### TLS Basics: the core shift

TLS 1.3 secured the internet by enforcing modern forward secrecy and 1-RTT handshakes. Upgrading it for PQC involves integrating lattice-based Key Encapsulation Mechanisms (ML-KEM) and signatures (ML-DSA). Running old and new algorithms side by side during the transition also creates a new question: could a connection end up classical-only when both sides support PQC?

### Why TLS Basics matters now

Post-quantum algorithms demand much larger ciphertexts and keys than classical ECDH (like X25519). Notably, replacing classical certs with ML-DSA certificate chains adds several kilobytes to every handshake, threatening the scalability of billions of daily web connections.

TLS 1.3 signs and MACs the whole handshake, so an attacker who deletes the post-quantum option from the client's message is detected and the connection fails. The real downgrade risks are elsewhere: products that are set to retry without post-quantum after a failed attempt, clients that don't know whether a server supports PQC, and settings that accept a classical-only connection.

### What to remember from TLS Basics

The industry is already deploying "Hybrid" key exchange (X25519MLKEM768) to protect traffic from Harvest-Now-Decrypt-Later attacks. To stop deliberate fallbacks from being abused, a client or server can refuse to connect without it, at the price of shutting out anything that cannot use it. A related risk concerns certificates, and protections for it are still being worked out: PQC Continuity is an individual Internet-Draft (one proposal, not adopted by the TLS working group, and now expired) for letting a client remember that a site promised to present post-quantum certificates. It could not protect the very first visit.

### How TLS Basics is changing in practice

Major browsers and CDN providers are already deploying hybrid key exchange (X25519MLKEM768) in production TLS 1.3, and the IETF published it as RFC 10024. The downgrade-memory proposal `draft-sheffer-tls-pqc-continuity` is an individual draft (-02, June 2026) that expired in December 2026 without working-group adoption, while the IETF PLANTS working group develops Merkle Tree Certificates to address certificate bloat.
