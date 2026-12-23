# CycloneDX Cryptography Registry — In Simple Terms

## CycloneDX Cryptography Registry: the core shift

Every tool that looks at your cryptography names it differently. An HSM calls something `CKM_ECDSA_SHA256`. A certificate calls the same thing an OID like `1.2.840.10045.4.3.2`. A login service calls it `ES256`. A network capture calls it `0x0403`. All four mean ECDSA with SHA-256, though only `ES256` and `0x0403` also fix the curve — and nothing about the names tells you that.

The CycloneDX Cryptography Registry is a shared dictionary that fixes this: one canonical name for each cryptographic algorithm family (98 of them) and each elliptic curve (246 of them), most algorithm families with a reference to a standard or published paper. Once every tool's output is translated into this dictionary, you can finally ask questions like "which of our systems still use something quantum-vulnerable?" and get a real answer — because "ECDSA" means the same thing everywhere, instead of several different strings that happen to describe the same math.

## Why CycloneDX Cryptography Registry matters now

Post-quantum readiness starts with knowing what cryptography you actually have. New algorithms like ML-KEM and ML-DSA are registered in this same dictionary right alongside RSA and AES. The registry gives the family name; whether that family is quantum-safe is your policy's judgement. A few post-quantum schemes (FN-DSA, HQC, FrodoKEM and Classic McEliece) have no entry yet.

## What to remember from CycloneDX Cryptography Registry

Without one shared vocabulary, cryptographic inventories built from different scanners and systems cannot be reliably compared. The CycloneDX Cryptography Registry provides that common reference for both classical and PQC mechanisms, and it works across any inventory format, not just CBOM tools. Still, matching a label to a canonical family is only the first step: name resolution does not confirm that two records share the same key, and under-specified labels like RSA2048 do not show how a key is actually used.

## How CycloneDX Cryptography Registry is changing in practice

The registry was introduced in CycloneDX v1.7 and ships as a standalone JSON and JSON Schema catalog, so it can add new algorithm families without waiting for future CycloneDX releases. Tools using SPDX or custom inventory formats can adopt it directly. Meanwhile, government timelines are driving inventory work: the EU NIS CG Coordinated Implementation Roadmap v1.1 from 11 Jun 2025 says Member States should have their First Steps done by the end of 2026, including supporting organisations to build cryptographic inventories, and CISA guidance on minimum CBOM elements is due on 19 March 2027.

## Try It Yourself

The workshop in this module lets you type in a messy, real-world identifier — the kind a scanner or certificate would actually report — and watch it resolve to its registry family, plus the references the registry lists for it.
