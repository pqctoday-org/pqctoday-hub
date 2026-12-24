# PQC Candidates — The Curious Take

Think of post-quantum cryptography as an Olympic trial that never stops. FN-DSA (FIPS 206) has not been published yet, not even as a draft.

**Why?** Because we don't want all our eggs in one mathematical basket. If clever attackers find a flaw in lattice math (the family most of the first standards use), we need backup algorithms based on completely different math. So NIST opened a second competition just for signatures. In May 2026 it moved nine candidates from four different mathematical worlds to a third round of evaluation (one, HAWK, has since withdrawn). NIST has not said when standards from this round will come.

**The four families, in plain English:**

- **MPC-in-the-Head** — Prove you know a secret by simulating what would happen if a group of people computed something together. The security rests on well-studied building blocks such as AES (the same cipher protecting your wifi). Signatures are pretty big; the security proofs are complex and, like every candidate, still under review.
- **Multivariate** — Build a giant puzzle of quadratic equations with a hidden shortcut. You can solve it; an attacker can't. Tiny signatures, huge keys. Attacks in 2025 and 2026 weakened some parameter sets, and the teams published revised versions in August 2026.
- **Isogeny** — Walk a graph of mathematical curves. Among the smallest signatures in the contest, small enough to fit in a single network packet. But the math is new and one cousin (SIKE) was broken spectacularly in 2022.
- **Lattice (the HAWK variant)** — Same family as the first standards, but uses integers instead of decimal numbers, which makes it easier to implement on small devices. Its team withdrew it in July 2026 after a new attack, so it is no longer in the running.

**The bigger picture.** Korea ran its own competition (KpqC), which picked its winners in January 2025. China ran its own (CACR). The ISO body is turning NIST's standards into international standards. The Internet engineering folks at IETF decide how to actually use them in TLS, SSH and certificates. Lots of parallel work — and your software will eventually need to handle whichever combination your country / industry ends up using.

**What this means for you.** Don't bet on a single algorithm. Build your systems so you can swap crypto modules without rewriting your application. The phrase for this is _crypto-agility_ — and it's why this module exists.

### PQC Candidates & Lifecycle: the core shift

This lesson explains how new post-quantum cryptography algorithms are tested and chosen over time. It looks at how NIST evaluates backup digital signature candidates from different mathematical families through public rounds of attack and revision. It also maps the parallel national competitions and international standards bodies that together decide which algorithms end up in real software.

### Why PQC Candidates & Lifecycle matters now

Picking the wrong algorithm can force an organisation to migrate twice. Even late in evaluation, public cryptanalysis can weaken or eliminate candidates, as seen with the 2025 wedge attack on multivariate schemes, the withdrawal of HAWK in July 2026, and the October 2026 BSI advisory against new use of Classic McEliece. At the same time, different countries and regulators follow different tracks, from FIPS and ISO/IEC to national selections in Korea and China. Knowing how these processes work helps teams avoid dead-end choices and plan for the standards their own jurisdiction will require.

### What to remember from PQC Candidates & Lifecycle

Post-quantum standardization is an ongoing process, not a one-time event. Public attacks are a healthy part of that work rather than a sign of failure: when flaws appear, weak schemes are dropped or revised, leaving the surviving portfolio stronger and better understood. Because no single mathematical family is immune to breakthroughs, keeping backup options across unrelated families protects against sudden breaks. Meanwhile, real-world deployments will be shaped by NIST standards, national tracks, and international protocol bodies, so systems must be ready to adopt new algorithms over time.

### How PQC Candidates & Lifecycle is changing in practice

NIST has finalised FIPS 203, FIPS 204, and FIPS 205, while FN-DSA (FIPS 206) remains in development and HQC was selected as an alternate KEM in March 2025. For additional signatures, eight candidates remain in Round 3 after HAWK withdrew on 29 July 2026, with no standardization year set and the 7th NIST PQC Standardization Conference planned for 2027. Elsewhere, Korea's KpqC selected four winners in January 2025, ISO/IEC is integrating NIST algorithms, and Germany's BSI advised against new use of Classic McEliece in October 2026 pending its early 2027 guideline revision.
