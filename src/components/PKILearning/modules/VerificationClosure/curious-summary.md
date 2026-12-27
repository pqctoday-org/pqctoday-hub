# Decommissioning & Program Closure — In Simple Terms

## Decommissioning & Program Closure: the core shift

This is the end of a post-quantum migration: turning off the old, quantum-vulnerable cryptography and formally winding the program down. Both steps are surprisingly easy to skip — teams report systems as "done" on a ticket, and programs quietly drift on without ever closing.

## Why Decommissioning & Program Closure matters now

A migration isn't finished when you add post-quantum cryptography — it's finished when nothing can still rely on the old RSA/ECC cryptography alone, on a defensible schedule (under NIST IR 8547, final October 2026, classical public-key cryptography is set to be deprecated after 2030 and disallowed after 2035; US federal civilian high value assets and high impact systems also fall under EO 14412 & OMB M-26-15, US National Security Systems follow CNSA 2.0 FAQ v2.2, and EU entities coordinate under EU PQC Roadmap v1.1 alongside DORA/NIS2 cyber risk-management duties). NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline. And you only really know it happened if you can see it in the system's behavior — for example, capturing the connection handshake and confirming it negotiated a post-quantum algorithm — rather than trusting a change ticket.

## What to remember from Decommissioning & Program Closure

Close deliberately. Verify the highest-value systems completely and sample the rest; remove the old cryptography and confirm it is gone; and hand every ongoing responsibility (the crypto inventory, vendor monitoring, security detections, reporting) to a named permanent owner, accepting any leftover risk on the record. Then the program can formally end instead of fading away.

- **ACVP KAT Conformance vs. Module Boundary Validation**: NIST CAVP ACVP JSON test vectors verify mathematical algorithm conformance of an implementation under test (`IUT`). CMVP FIPS 140-3 validates a cryptographic module against its security requirements (module specification and boundary, interfaces, self-tests, key and SSP zeroization, physical security, with entropy sources validated separately under SP 800-90B); non-invasive (side-channel) requirements are currently N/A by default. Common Criteria/EUCC evaluates the product against its own Security Target, and only what the ST claims.
- **Reading a certificate: a sample is not evidence**: When reading a production certificate, a useful check is: the certificate or module number and its status (active, historical or revoked); the exact module or product name and version; the tested operational environment or configuration (CMVP: Security Policy; CC: evaluated configuration in the certification report); the CAVP algorithm certificate numbers listed for the algorithms you rely on; and, for CC/EUCC, the Security Target and assurance level it claims. This is Hub practice guidance, not a certification-scheme requirement. A sample Hub exercise export or a vendor marketing datasheet is never certification evidence.

## How Decommissioning & Program Closure is changing in practice

Transition deadlines are now set across major frameworks. Under CNSA 2.0, U.S. National Security Systems face an acquisition cutoff on 1 Jan 2027 and full mandate by 31 Dec 2031. Under EO 14412 and OMB M-26-15, federal civilian high value assets and high impact systems target 2030 for key establishment and 2031 for signatures (the memo’s phases also cover systems with highly sensitive data and others an agency finds particularly vulnerable), and the order directs a proposed FAR contractor rule. NCSC-UK sets phased targets for 2028, 2031, and 2035. Meanwhile, draft NIST CSWP 48 maps one NIST project's discovery, inventory, interoperability and performance capabilities to CSF 2.0 and SP 800-53 (it does not test retirement), while CISA's 2026 list highlights categories where PQC-capable products already exist.
