### Aerospace PQC: the core shift

The aerospace sector manages communications across three totally distinct domains: the Ground segment (ATC and airlines), Airborne avionics (in-flight hardware), and the Space segment (satellites). While ground systems can be patched in weeks, airborne and satellite systems rely on certified cryptography (like DO-178C) embedded inside hardware that must operate faultlessly for 20 to 55 years.

### Why Aerospace PQC matters now

Aircraft and satellites stay in service for decades, so the classical cryptography they carry (RSA-2048, ECDSA P-256) can span the quantum transition window. If a satellite launched around 2028 uses RSA or elliptic-curve key exchange on its link, its command and telemetry traffic can be recorded now for later decryption ("Harvest Now, Decrypt Later"), and in this module's planning assumptions its hardware cannot be physically upgraded after launch. PQC signatures are also much larger than the messages of legacy aviation links: in the example of IACR ePrint 2024/046 an ECDSA signature of 448 bits is already four times an ADS-B message (112 bits), so a larger PQC signature cannot fit either. Space electronics also face radiation, and the module's single-event-upset (SEU) calculator treats a bit-flip in stored key material as a risk to key refresh intervals.

### What to remember from Aerospace PQC

Aerospace PQC demands exceptional engineering. Legacy links can get PQC only on the ground leg, through a "gateway", while only modern networks (like ARINC 664) have the bandwidth for native PQC. In radiation, no algorithm family is immune: anyone who signs holds secrets (and, for LMS/XMSS, a counter) that need error correction, integrity checks and spare copies.

### How Aerospace PQC is changing in practice

Satellite operators have to choose algorithms before launch. For National Security Systems, NSA allows the hash-based schemes LMS and XMSS for signing firmware. This module cites no airworthiness standard that addresses PQC yet.
