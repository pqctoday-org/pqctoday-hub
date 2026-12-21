# Crypto Agility — In Simple Terms

## Crypto Agility: the core shift

Crypto agility is the engineering capability to rapidly switch cryptographic algorithms, protocols, and provider implementations without rewriting the underlying application code. Larger keys and signatures, new encodings and new call patterns (a KEM is not an encryption function) still need review and testing.

## Why Crypto Agility matters now

Migrating to new algorithms requires locating every piece of cryptography in an enterprise via a Cryptographic Bill of Materials (CBOM). Without agility patterns—like relying on Provider Models, Service Meshes, or External HSMs—replacing these broken algorithms forces massive, expensive code rewrites.

## What to remember from Crypto Agility

The transition demands architectural patterns that decouple cryptographic choices from application logic. For example, a hybrid TLS client key share combines X25519 and ML-KEM-768 material and is 1,216 B, compared with 32 B for X25519 alone. Application code still needs to handle the larger share and related encoding changes.

## How Crypto Agility is changing in practice

NIST's current crypto-agility white paper is CSWP 39-upd1. Google Chrome and Apple's iMessage have deployed hybrid post-quantum key agreement in phased rollouts.
