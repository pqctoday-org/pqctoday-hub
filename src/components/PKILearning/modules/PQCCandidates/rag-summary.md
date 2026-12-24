# PQC Candidates & Standardization Lifecycle

PQC standardization is a **rolling process**, not a single event. NIST finalized FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) in August 2024, added HQC as an alternate KEM in March 2025, and is mid-flight on a signature on-ramp: NIST IR 8528 (Oct 2024) down-selected the first round to 14 second-round candidates, and NIST IR 8610 (final, May 2026) advanced nine candidates to the third round (FAEST, HAWK, MAYO, MQOM, QR-UOV, SDitH, SNOVA, SQIsign, UOV; CROSS, LESS, Mirath, PERK, RYDE were eliminated). The HAWK team withdrew HAWK from the process on 29 July 2026 after a new key-recovery attack, leaving eight third-round candidates; NIST has set no standardization year for any candidate.

## Four mathematical families

- **MPC-in-the-Head** — FAEST (AES-based), MQOM (multivariate quadratic), SDitH (syndrome decoding). Security rests on symmetric or combinatorial problems (FAEST mainly on AES); the proofs are complex and still being analyzed. Signatures are kilobytes.
- **Multivariate** — UOV, MAYO, QR-UOV, SNOVA. UOV public keys exceed 200 kilobytes in expanded form (NIST IR 8610). During the second round a wedge attack on characteristic-2 schemes reduced the security margins of three of UOV's four proposed parameter sets (a few bits at category 1 to about 20 bits at category 5, and a later small-field attack brought the same three below their targets), left MAYO2 roughly 30 bits short, and broke most of SNOVA's proposed parameter sets, often by a large margin; QR-UOV's odd-characteristic fields left it unaffected, and NIST anticipates a longer timeline before any multivariate scheme is standardized. In their August 2026 Round 3 updates, UOV and MAYO changed parameters and kept characteristic 2; SNOVA reformulated its scheme and added odd-field options, with recommended sets still over GF(16).
- **Isogeny** — SQIsign. Smallest combined pk+sig of any PQC candidate (83 B public key and 200 B signature at NIST Cat 1, version 3.0). Cousin scheme SIKE was broken in 2022 by Castryck–Decru. SQIsign avoids the structural exploit but constant-time signing is an open implementation challenge.
- **Lattice** — HAWK. Integer-only alternative to FN-DSA (Falcon) that avoided floating-point side-channel hazards. Withdrawn by its team on 29 July 2026 after a new key-recovery attack, so no lattice candidate remains in Round 3.

## Two real outcomes, compared

- **HAWK — withdrawn by its authors.** Advanced to Round 3 on 14 May 2026. An improved key-recovery attack was announced on NIST's pqc-forum on 28 July 2026; the announcement says it "was found by Claude, with minimal technical guidance from people," and the HAWK team's site says Anthropic discovered the attack. The HAWK team withdrew HAWK on 29 July 2026; its site says "Hawk is insecure and should not be used." It will not be standardized in this round.
- **Classic McEliece — a national body advises against new use.** On 1 October 2026 (notice dated 29 September) the BSI advised against new use of Classic McEliece in new developments, after 2026 structural attacks on binary Goppa codes, including one not yet peer-reviewed estimate of 2^99–2^102 operations for key recovery on the TR-02102-1 parameter sets. The BSI reports no practical attack on those sets so far. The scheme stays in TR-02102-1 until its next revision, expected early 2027.
- **The difference:** withdrawal takes a scheme out of the selection process; an advisory leaves it in the published guideline but tells you not to start new work with it.

## Validation process

Candidates enter a round, get benchmarked against NIST evaluation criteria (security, cost and performance, algorithm and implementation characteristics), and undergo public cryptanalysis. NIST publishes a status report (IR series) at the end of each round.

## Worldwide parallel processes

- **KpqC (Korea)** — the competition concluded in January 2025, selecting NTRU+ and SMAUG-T (KEMs) and AIMer and HAETAE (signatures).
- **CACR (China)** — national competition selected LAC (lattice KEM, not advanced by NIST after Round 2), AIGIS (signature), AIGIS-Enc (KEM), SCloud.
- **CRYPTREC (Japan)** — studies PQC and maintains the e-Government Recommended Ciphers List; it runs no PQC competition.
- **ISO/IEC SC 27** — is where adoption of PQC algorithms into ISO/IEC 14888 (signatures) and 18033 (encryption / KEM) would happen; ISO/IEC 14888-4 was published in June 2024, and ISO/IEC 18033-2 Amendment 2 (June 2026) adds FrodoKEM and Classic McEliece; we have not confirmed the full list of adopted algorithms. The gating step for jurisdictions pinned to ISO rather than FIPS.
- **IETF (CFRG, pquip, lamps)** — defines codepoints, X.509 bindings, hybrid composite signatures, TLS key-share negotiation.
- **ETSI Quantum-Safe Cryptography** — European telecom-focused technical reports and migration guidance.

## Looking ahead

NIST flags a longer expected timeline for any multivariate standardization. NIST has named no standardization year for any third-round candidate; the 7th NIST PQC Standardization Conference is scheduled for 9–11 June 2027. The PQC algorithm portfolio will keep growing — crypto agility is the operational implication.
