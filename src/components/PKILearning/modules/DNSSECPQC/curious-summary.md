### DNSSEC & Post-Quantum Signatures: the core shift

DNSSEC signs DNS answers so resolvers can prove they weren't forged. IANA has assigned DNSSEC algorithm number 18 to ML-DSA-44, with resolver validation of ML-DSA-44 serving as one of the first deployment steps.

### Why DNSSEC & Post-Quantum Signatures matters now

Today's RSA and ECDSA signatures could be forged by a future quantum computer. Replacing them is hard for two reasons. An ML-DSA-44 signature is 2,420 B, about 38x an ECDSA P-256 one, and exceeds a common conservative ~1,232 B UDP payload limit, so such responses normally need TCP. And keeping the old algorithm for older resolvers can leave a downgrade path. The specification is still an individual Internet-Draft.

### What to remember from DNSSEC & Post-Quantum Signatures

Cloudflare's milestone proves a production resolver CAN validate ML-DSA-44 at scale, against a real signed zone. It does NOT show that any production zone is signed with a post-quantum algorithm; the announcement reports none. Resolver-side validation and authoritative-side signing are two different, still-separate steps.

### How DNSSEC & Post-Quantum Signatures is changing in practice

Cloudflare's own next steps are authoritative-side signing support and registrar DS-record support. Cloudflare's company-wide post-quantum security target is 2027 (accelerated from 2029 in December 2026), but full end-to-end PQ DNSSEC also needs the root and other registries to adopt it. Separately, the RSA-to-RSA rollover to KSK-2024 began on 11 October 2026; ICANN's February 2026 proposal for the next classical algorithm rollover describes ECDSA key generation in 2027 and RSA key decommissioning in 2030, but on 21 December 2026 ICANN said it is reassessing both the choice of algorithm and the timing. Verisign's 2023 comments describe a possible later PQ rollover in the mid-2030s, a conditional scenario rather than an ICANN plan or forecast.
