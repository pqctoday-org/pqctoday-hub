// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The four mathematical families represented in the NIST signature on-ramp
 * Round 2 → Round 3 selection. Each entry summarizes the hardness assumption,
 * the historical pedigree, the case for advancement, and the open concerns
 * flagged by NIST IR 8610.
 */

export type FamilyId = 'mpcith' | 'multivariate' | 'isogeny' | 'lattice'

export interface MathFamily {
  id: FamilyId
  label: string
  /** One-line tagline rendered in cards */
  tagline: string
  /** Underlying hardness assumption(s) */
  hardness: string
  /** Why NIST kept candidates in this family despite known concerns */
  whyKept: string
  /** Open problems / risks flagged by NIST or community cryptanalysis */
  openConcerns: string
  /** Candidate IDs (matches candidates.ts) belonging to this family */
  candidateIds: string[]
  /** Semantic color token used across visualizers and tables */
  colorClass: string
  /** Border-token variant for cards */
  borderClass: string
  /** Background-token variant for badges */
  bgClass: string
  /**
   * Plain-English mini-explainer — three short paragraphs in the same
   * conversational tone as curious-summary.md. Renders inline above the
   * technical SVG so non-experts get the metaphor first.
   */
  layman: {
    /** Everyday analogy that captures the core mechanism */
    analogy: string
    /** What sets this family apart from the other three on the table */
    whatsDifferent: string
    /** The honest catch / tradeoff in plain words */
    catch: string
  }
}

export const FAMILIES: Record<FamilyId, MathFamily> = {
  mpcith: {
    id: 'mpcith',
    label: 'MPC-in-the-Head',
    tagline: 'Prove knowledge by simulating a multi-party computation inside a hash transcript.',
    hardness:
      'The proof machinery uses symmetric building blocks (hash functions, PRGs, commitments), but each candidate rests on its own hard problem: FAEST on the AES cipher, MQOM on the multivariate-quadratic (MQ) problem, SDitH on syndrome decoding of random linear codes. Only FAEST is a symmetric-primitive assumption; none of the three needs lattices or number-theoretic problems.',
    whyKept:
      'Three of the six second-round MPC-in-the-Head candidates were kept (NIST IR 8610): FAEST (AES; NIST found most confidence in its security), MQOM (MQ problem; strongest performance numbers) and SDitH (syndrome decoding for random linear codes; algorithmic diversity).',
    openConcerns:
      'Signatures are kilobytes (2,932 to 5,170 B at the sizes shown in the comparator). NIST asks for further analysis of these complex designs and their proofs: for MQOM, the security proofs in the random oracle model, against classical attackers (ROM) and quantum attackers (QROM), might not be considered mature or complete, and SDitH typically costs more computation than its peers.',
    candidateIds: ['faest', 'mqom', 'sdith'],
    colorClass: 'text-status-success',
    borderClass: 'border-status-success/40',
    bgClass: 'bg-status-success/10',
    layman: {
      analogy:
        "Imagine you want to prove you know a secret password without ever saying it out loud. You split the password into four pieces, hand each piece to a different friend, ask each of them to do a calculation, and have them seal their answers in envelopes. A random challenge then picks three of the four envelopes to open. If the opened answers are consistent with each other, I'm convinced you know the real password — and the one envelope I never opened keeps the secret safe.",
      whatsDifferent:
        'The envelope-and-challenge machinery is built from hash-style building blocks, but what the signer is hiding differs by candidate. FAEST proves it knows an AES key, so its security leans on AES (the cipher already protecting your Wi-Fi). MQOM instead rests on solving systems of quadratic equations (the MQ problem), and SDitH rests on decoding a random error-correcting code (syndrome decoding). None of the three uses lattices or factoring-style math, but only FAEST is an AES assumption; NIST found most confidence in FAEST.',
      catch:
        'Signatures are pretty chunky — kilobytes, not bytes — because you have to send all those envelope contents along. Fine for desktops and servers; awkward for tiny sensors where every byte costs battery.',
    },
  },
  multivariate: {
    id: 'multivariate',
    label: 'Multivariate',
    tagline: 'Hidden-structure quadratic systems — tiny signatures, big public keys.',
    hardness:
      'Inverting a system of multivariate quadratic polynomials with a trapdoor (Unbalanced Oil and Vinegar, 1999). Hardness rests on the MQ problem and the secrecy of the oil/vinegar partition.',
    whyKept:
      'Potentially smallest signatures of any PQC family. Some SNOVA parameter sets have combined sizes below those of FN-DSA (Falcon). No attack has broken the underlying UOV construction itself.',
    openConcerns:
      "In Round 2, the 2025 Ran wedge attack cut the margins of 3 of UOV's 4 parameter sets and left MAYO2 about 30 bits short; 2026 attacks then took those UOV sets below their targets and broke most SNOVA parameter sets. UOV, MAYO and SNOVA published revised versions in August 2026. QR-UOV was unaffected because it works over a field of odd characteristic, while the wedge attack targets fields of characteristic 2.",
    candidateIds: ['uov', 'mayo', 'qr-uov', 'snova'],
    colorClass: 'text-status-warning',
    borderClass: 'border-status-warning/40',
    bgClass: 'bg-status-warning/10',
    layman: {
      analogy:
        'Imagine a giant puzzle made of quadratic equations. To anyone without the secret shortcut, solving it would take longer than the universe has existed. But the signer knows a hidden trick: pick random values for half the puzzle (called the "vinegar"), and the other half (the "oil") collapses into simple linear math you can solve in milliseconds. The verifier sees only the public puzzle template — which looks impenetrably random — and has no idea where the shortcut hides.',
      whatsDifferent:
        'This family produces the smallest signatures of any candidate in the contest — sometimes just 96 B. That would be transformative for tiny embedded devices where every byte costs power. The trade-off lives in the other direction: the public key itself can be hundreds of kilobytes, like sending a phone book to verify a postage stamp.',
      catch:
        'In 2025 a clever mathematical trick (the "wedge attack") shaved security margins off several variants, and in 2026 further attacks pushed some of them below their targets — UOV, MAYO and SNOVA published revised versions in August 2026; UOV and MAYO kept the same kind of number system (characteristic 2). One variant called QR-UOV was unaffected thanks to its different choice (odd characteristic).',
    },
  },
  isogeny: {
    id: 'isogeny',
    label: 'Isogeny',
    tagline:
      'Supersingular elliptic-curve isogenies — the smallest signature + public key of any PQC candidate.',
    hardness:
      'Computing isogenies between supersingular elliptic curves and determining their endomorphism rings. Among the newest cryptographic assumptions.',
    whyKept:
      'At NIST Category 1, SQIsign signatures are 200 B and combined pk+sig fits in a single Ethernet frame — transformative for IoT, certificates, firmware. Round 2 redesign (higher-dimensional isogenies) cut signing time ~20×.',
    openConcerns:
      'Isogeny cryptography is young. The 2022 SIKE break is the cautionary backdrop. That attack does not affect SQIsign, which rests on a different problem, but the math is hard to audit. Constant-time signing, where timing reveals nothing about the key, remains an open implementation challenge.',
    candidateIds: ['sqisign'],
    colorClass: 'text-status-info',
    borderClass: 'border-status-info/40',
    bgClass: 'bg-status-info/10',
    layman: {
      analogy:
        'Imagine a colossal maze where every room is a mathematical "elliptic curve" and every door between rooms is a special mathematical bridge called an isogeny. The maze has more rooms than there are atoms in the observable universe. You start in room A and you have to end in room Z, having walked a specific path through a couple of hundred rooms. Your signature is a compact 200 B note that proves you knew the path — without revealing which doors you actually took.',
      whatsDifferent:
        "The signature plus the public key combined is smaller than any other PQC candidate — small enough to fit in a single network packet. That's transformative for use cases where every byte matters: digital certificates, firmware updates, billions of IoT devices, smart cards that have to phone home over slow radio links.",
      catch:
        "A cousin scheme called SIKE was spectacularly broken in 2022 by an unexpected attack — recovered private keys in under an hour. SQIsign uses a different design that doesn't have that specific weakness, but the whole field is still earning the cryptographic community's trust.",
    },
  },
  lattice: {
    id: 'lattice',
    label: 'Lattice',
    tagline: 'Same family as ML-DSA / FN-DSA — but integer-only sampling, no floating point.',
    hardness:
      'Search Module Lattice Isomorphism Problem (smLIP) and One-More-Shortest-Vector Problem (omSVP). Newer than the standard SVP/LWE/SIS family but related.',
    whyKept:
      "Why it advanced to Round 3 (May 2026): HAWK eliminates Falcon's floating-point Gaussian-sampling pain — pure integer arithmetic on a rank-2 module lattice. Compact 555 B signatures at Category 1, smaller than both ML-DSA and FN-DSA, and, per NIST IR 8610, HAWK's primary advantage over Falcon is its reliance on integer-only arithmetic.",
    openConcerns:
      "Withdrawn on 29 July 2026: an improved key-recovery attack announced on 28 July 2026 lowered HAWK-512's estimated key-recovery cost from 2^150 to 2^108 (gate-count model), and the HAWK team withdrew it from the NIST process, so the lattice family has no remaining third-round candidate. Earlier, an omSVP definition discrepancy required refinement during Round 2.",
    candidateIds: ['hawk'],
    colorClass: 'text-primary',
    borderClass: 'border-primary/40',
    bgClass: 'bg-primary/10',
    layman: {
      analogy:
        'Picture a five-hundred-dimensional crystal where atoms sit at regular grid points. A signer must hand back an atom near a randomly-pointed laser dot, and a real signer does not simply pick the single closest one: it draws a nearby atom at random, weighted like a bell curve around the dot (a deliberately simplified picture). Falcon (selected for standardization as FN-DSA, FIPS 206 still in development) does this with floating-point numbers, which its specification flags as a limitation on constrained devices without a floating-point unit. HAWK is also a lattice hash-and-sign scheme with some similarities to Falcon, but it uses integer arithmetic only, which NIST says facilitates easier implementation; its security rests on newer assumptions that NIST encourages the community to analyze.',
      whatsDifferent:
        "This is the same broad family of math as ML-DSA — the lattice signer that's already standardized — and HAWK uses the same classes of cyclotomic rings, but its security assumptions are relatively novel and NIST encouraged further analysis of them. What makes HAWK distinctive is a fresh approach that ditches floating-point math entirely. That matters enormously for tiny devices where one rounding bug can leak your key over time.",
      catch:
        "The specific flavour of lattice problem HAWK is built on is younger than the standard lattice problems. NIST's report (May 2026) flagged HAWK's relatively novel security assumptions for further analysis; on 28 July 2026 an improved key-recovery attack was announced on the pqc-forum, and on 29 July 2026 the HAWK team withdrew its candidate from the process.",
    },
  },
}

export const FAMILY_LIST: MathFamily[] = Object.values(FAMILIES)
