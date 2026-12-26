# Quantum Key Distribution — In Simple Terms

## Quantum Key Distribution: the core shift

Quantum Key Distribution (QKD) shares encryption keys using the fundamental laws of quantum physics—specifically the "no-cloning theorem"—rather than relying on difficult mathematical equations.

## Why Quantum Key Distribution matters now

Standard Post-Quantum Cryptography relies on math problems that we _hope_ quantum computers cannot solve. QKD is entirely different: it offers "information-theoretic security" because measuring a quantum state physically disturbs it, so eavesdropping leaves errors that can be measured statistically.

## What to remember from Quantum Key Distribution

Despite its immense security, QKD has severe physical limitations. Commercial QKD links over fiber optic cable typically reach about 100 km, some 150 km. Extending this distance requires "trusted nodes" to relay the signal, but a compromised node exposes every key that passes through it.

## How Quantum Key Distribution is changing in practice

Governments and telecom operators are deploying QKD networks, such as China's Beijing-Shanghai backbone, EuroQCI across 27 EU member states, and satellite links. ETSI GS QKD 014 defines how a QKD key is delivered to an application. RFC 9258 and RFC 8784 are general preshared-key mechanisms, not written for QKD, that such a key can be fed into. Meanwhile, major security agencies remain cautious. The US NSA does not generally consider QKD practical for national security systems, and the UK's NCSC will not support it for government or military use. BSI and ANSSI, with Dutch and Swedish agencies, say QKD is only for some niche uses, and that PQC and symmetric keying must come first.
