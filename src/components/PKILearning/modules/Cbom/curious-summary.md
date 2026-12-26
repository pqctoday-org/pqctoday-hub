# Cryptography Bill of Materials — In Simple Terms

## Cryptography Bill of Materials (CBOM): the core shift

A Cryptography Bill of Materials (CBOM) is a machine-readable list of all the cryptography an organization actually uses — the algorithms, keys, certificates and protocols, and where each one lives. It extends the idea of a Software Bill of Materials (SBOM): the SBOM lists your software, the CBOM lists the cryptography inside it.

## Why Cryptography Bill of Materials (CBOM) matters now

You cannot migrate to post-quantum cryptography what you cannot find. Most enterprises have a long tail of "ghost" cryptography — forgotten certificates, hardcoded algorithms, crypto buried in cloud services — that never appears in any inventory, and that is exactly where the risk hides. A good CBOM is built by combining the discovery tools you already run with targeted net-new scanning, then normalizing everything into one standard format you can query.

## What to remember from Cryptography Bill of Materials (CBOM)

A CBOM only becomes useful when it is complete, normalized, and machine-verifiable: every cryptographic asset discovered across source code, binaries, the network, infrastructure and the cloud; named consistently despite the many competing standards; tied to a key you can identify and trace; and checkable by policy-as-code so you can prove what is quantum-safe and what is not.

## How Cryptography Bill of Materials (CBOM) is changing in practice

Governments are beginning to ask for cryptographic inventories. The EU NIS Cooperation Group roadmap sets an end-2026 milestone for Member States and recommends CBOM as a format. In the US, Executive Order 14412 tells CISA to publish guidance on the minimum contents of a CBOM by 19 March 2027, and OMB M-26-15 says agencies' inventory data should go into a central CBOM. On standards, CycloneDX 1.7 already models cryptographic assets, SPDX 3.1 remains a release candidate, and the PKI Consortium CBOM-Profiles Working Group, launched 8 June 2026, is building neutral profiles across both.
