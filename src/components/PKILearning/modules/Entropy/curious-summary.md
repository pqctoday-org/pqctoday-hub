# Entropy & PQC — In Simple Terms

## Entropy & Randomness: the core shift

Cryptographic security depends on the quality of randomness, known as entropy. A perfectly designed cryptographic algorithm is essentially worthless if the underlying random number generator (RNG) used to pick the keys is predictable.

## Why Entropy & Randomness matters now

Predictable random seeds lead to total key recovery attacks. The post-quantum standards spell out exactly which random values they draw: ML-KEM (FIPS 203) draws two 32 B values to make a key pair and a fresh 32 B value for every encapsulation, and ML-DSA (FIPS 204) draws one 32 B seed to make a key pair. A 32 B value is not the same thing as "256 bits of security". What the standards require is an approved random bit generator whose security strength matches the parameter set — for example, at least 192 bits for ML-KEM-768. Furthermore, if a stateful signature key (LMS or XMSS) ever uses the same one-time key twice, for example after a restored backup, signatures can be forged.

## What to remember from Entropy & Randomness

Hardware random number generators do not depend on math problems that a quantum computer could solve, so a quantum computer does not break them the way it breaks RSA. That does not make them automatically safe. What matters is whether the physical source really delivers the unpredictability claimed, which has to be measured, checked continuously while the device runs, and combined with the rest of the generator correctly.

## How Entropy & Randomness is changing in practice

NIST's SP 800-90 series — SP 800-90A (DRBGs), SP 800-90B (entropy sources), and SP 800-90C (RBG constructions, published in final form in September 2025) — explains how to build and test these generators. NIST's Cryptographic Module Validation Program issues Entropy Validation Certificates to entropy sources after an accredited testing lab has shown that they meet SP 800-90B, and Germany's BSI (AIS 20/31) judges a quantum source like any other physical source, with a model of how it works and tests during operation. France's ANSSI does not single out quantum sources: every physical generator needs algorithmic post-processing.
