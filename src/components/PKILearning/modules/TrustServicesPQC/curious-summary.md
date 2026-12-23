# Trust Services & Signature Longevity — In Simple Terms

## Trust Services & Long-Term Signatures: the core shift

When you sign a mortgage, a will or a land registry entry electronically, that signature has to stay provable for decades. The certificate behind it expires in a year or two. The revocation records that prove it was good at the time disappear after a few more. And eventually the algorithm itself gets broken. This module is about how a signature stays believable long after everything that originally supported it has gone.

## Why Trust Services & Long-Term Signatures matters now

The answer is timestamping. A trusted authority signs a hash of your document together with the time, which fixes the moment the signature existed. A time-stamp, kept with the certificate and revocation evidence and renewed before it weakens, is what lets such a signature still be checked after its certificate has expired — because the evidence points at the moment it was made rather than at today.

## What to remember from Trust Services & Long-Term Signatures

The deadline that matters is not the day quantum computers arrive. Records that must stay provable after today's algorithms weaken need their protection renewed with a quantum-safe algorithm _before_ that happens. How much work this is depends on how the archive was built — and it has to be planned when the document is signed, because once the supporting evidence has aged out it cannot be recovered.

## How Trust Services & Long-Term Signatures is changing in practice

Europe's rulebook has already moved. The ETSI cryptographic suites standard was updated in June 2026 to add the new quantum-safe signature algorithms (and again in December 2026) and, importantly, hybrid modes where a classical and a quantum-safe signature must _both_ be valid. That differs from the American position for national security systems, where hybrids are not required. Same algorithms, two authorities, different defaults — which one applies to you depends on where you operate, not on the mathematics.
