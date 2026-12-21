# AI as an Attacker of Cryptography — In Simple Terms

## AI as an Attacker of Cryptography: the core shift

As artificial intelligence tools become part of software engineering and security testing, organisations ask a straightforward question: can AI break our encryption or steal our keys? This module looks at the actual published evidence across five layers—keys stored in software, bugs in cryptographic libraries, physical side-channel leaks, key-management policies, and the underlying mathematics—and labels every finding as demonstrated, reported, or still hypothesised.

## Why AI as an Attacker of Cryptography matters now

Headlines often blur together very different results. In published research through early December 2026, AI tools have helped discover real software bugs in cryptographic libraries (such as wolfSSL CVE-2026-5194 and OpenSSL CVE-2026-45445) and weakened an unstandardised candidate signature scheme called HAWK (which its authors promptly withdrew) as well as a reduced 7-round version of AES-128 that requires an impractical 2^105 chosen plaintexts. An AI model also produced a new quantum algorithm for some lattice problems, but it is far too costly to threaten ML-KEM or ML-DSA, and on 5 December 2026 Anthropic and OpenAI reported undisclosed weaknesses in some of today's internet cryptography while stating that NIST's post-quantum standards are not affected. Meanwhile, no published, reviewed AI result breaks standardised FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), or full-round AES. AI tools are also improving fast: freely downloadable open-weight models now trail the most capable models by only a few months.

## What to remember from AI as an Attacker of Cryptography

The immediate practical risk from AI is not a sudden collapse of post-quantum or symmetric mathematics—it is faster discovery of software bugs, insecure code written with AI assistants, and stolen developer or cloud credentials. Nothing in the reviewed evidence justifies delaying post-quantum migration; US agencies call for expeditious upgrades, major technology companies urge migrating as soon as possible, and cryptographers in the Cryptography Incident Review Group (CIRG) and IBM Research recommend choosing the highest security level each system can support.

## How AI as an Attacker of Cryptography is changing in practice

Defenders protect cryptographic systems against AI-assisted attackers with disciplined engineering: secret push protection and short-lived workload identity, fast patching of cryptographic libraries (discovery now outpaces patching), human-in-the-loop review around AI coding tools, immutable non-exportable HSM key policies, and attack-based side-channel evaluation for embedded targets.
