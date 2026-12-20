# Quantum Key Distribution — In Simple Terms

## Quantum Key Distribution: the core shift

Quantum Key Distribution (QKD) shares encryption keys using the fundamental laws of quantum physics—specifically the "no-cloning theorem"—rather than relying on difficult mathematical equations.

## Why Quantum Key Distribution matters now

Standard Post-Quantum Cryptography relies on math problems that we _hope_ quantum computers cannot solve. QKD is entirely different: it offers "information-theoretic security" because measuring a quantum state physically disturbs it, immediately exposing any eavesdropper on the network.

## What to remember from Quantum Key Distribution

Despite its immense security, QKD has severe physical limitations. Standard fiber optic cables max out at roughly 100 kilometers for QKD transmission. Extending this distance requires "trusted nodes" to relay the signal, but compromising any single node exposes all the keys.

## How Quantum Key Distribution is changing in practice

Governments and telecom operators are deploying QKD networks, such as China's Beijing-Shanghai backbone, EuroQCI across 27 EU member states, and satellite links. Standards including ETSI GS QKD 014, RFC 9258, and RFC 8784 define how QKD keys connect with classical protocols. Meanwhile, major security agencies remain cautious. NIST, the NSA, and NCSC recommend PQC instead of QKD for most uses. BSI and ANSSI state that QKD fits only niche point-to-point links when combined with PQC or symmetric keying.
