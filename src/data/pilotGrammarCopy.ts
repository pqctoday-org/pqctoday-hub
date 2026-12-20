// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pilot content for the visual grammar evolution (owner decisions, 29 Nov and 4 Dec 2026):
 * decision, takeaway, learning frame and next action for the four pilot pages (one per shape).
 * Every line is drawn from the page's real content and verified against its source.
 */

export const PILOT_LIBRARY = {
  decision: 'Your decision: which standards your architecture or policy must cite.',
  takeaway:
    'Cite the final NIST standards FIPS 203, 204 and 205 (August 2024) and NIST IR 8547; treat drafts as items to watch, not requirements.',
  learningFrame: {
    establishes:
      'Which standards, drafts and guidance documents exist, who published them, their status (final or draft), and when PQC Today last checked each record.',
    doesNot:
      'That a document applies to your organisation or jurisdiction, or that any vendor product complies with it.',
  },
  nextAction: {
    hubStep: { label: 'Open the lesson: Standards bodies', href: '/learn/standards-bodies' },
    ownToolsStep: 'List which internal policies and procurement templates cite RSA or ECC today.',
  },
} as const

export const PILOT_HYBRID_ENCRYPT = {
  decision:
    'Your decision: whether hybrid ML-KEM-768 + X25519 sizes and combiner steps fit your protocol messages.',
  takeaway:
    'ML-KEM-768 adds a 1,184-byte public key and a 1,088-byte ciphertext alongside X25519; both sides derive one 32-byte hybrid secret.',
  learningFrame: {
    shows:
      'A hybrid ML-KEM + X25519 key exchange and HKDF combiner run live in your browser with test keys, producing matching shared secrets.',
    limits:
      'Does not establish side-channel resistance, FIPS 140-3 validation of your cryptographic module, or handshake latency on your production hardware.',
    withYourTools:
      'Check your TLS library or HSM release notes for ML-KEM-768 and X25519MLKEM768 support, and test a hybrid handshake in staging.',
  },
  nextAction: {
    hubStep: { label: 'Open the lesson: Hybrid cryptography', href: '/learn/hybrid-crypto' },
    ownToolsStep:
      'Inspect your TLS termination proxies and middleboxes for ClientHello fragmentation limits under hybrid key shares.',
  },
} as const

export const PILOT_ASSESS = {
  decision: 'Your decision: which PQC risks and compliance deadlines to prioritise first.',
  takeaway:
    'Answer 6 questions (~3 min) for a scoped priority list, or 13 (~5 min) for per-domain scores; all inputs stay in your browser.',
  nextActionOwnTools:
    'Verify each self-reported answer against your real asset and certificate inventory before sharing the exported report.',
} as const

export const PILOT_PQC_101 = {
  decision:
    'Your decision: why post-quantum migration starts now rather than when a cryptographically relevant quantum computer arrives.',
  takeaway:
    'Harvest-now, decrypt-later exposes long-lived confidential data today; transition lead times (Mosca theorem) make planning urgent even before a quantum computer exists.',
  nextAction: {
    hubStep: { label: 'Next lesson: Quantum threats', href: '/learn/quantum-threats' },
    ownToolsStep:
      'Identify one system in your estate that stores or transmits data with a 10+ year confidentiality requirement.',
  },
} as const

export const PILOT_COMPLIANCE = {
  decision:
    'Your decision: which binding rules, standards and deadlines apply to your sector and region.',
  takeaway:
    'Filter by Geography and Industry first to separate binding mandates from voluntary guidance before building controls.',
  learningFrame: {
    establishes:
      'Published standards, regulatory guidance and validation certificates, with each entry’s source check date.',
    doesNot: 'Legal applicability to your organisation or audit sign-off for any deployed system.',
  },
  nextAction: {
    hubStep: { label: 'Open the obligations register', href: '/compliance?tab=rules-standards' },
    ownToolsStep:
      'Cross-check your internal legal and GRC obligations register against the binding entries for your jurisdiction.',
  },
} as const

export const PILOT_ALGORITHMS = {
  decision: 'Your decision: which PQC algorithm replaces each classical primitive in your stack.',
  takeaway:
    'Plan around final NIST standards first: ML-KEM (FIPS 203) for key exchange, and ML-DSA (FIPS 204) or SLH-DSA (FIPS 205) for signatures.',
  learningFrame: {
    establishes:
      'Published replacement paths, key and signature sizes, and IETF protocol draft status.',
    doesNot:
      'Runtime performance on your hardware or FIPS 140-3 validation of a vendor’s implementation.',
  },
  nextAction: {
    hubStep: { label: 'Try Hybrid KEM + ECDH in Playground', href: '/playground/hybrid-encrypt' },
    ownToolsStep:
      'Map every RSA, ECDH and ECDSA call in your cryptographic inventory to its target PQC algorithm.',
  },
} as const

export const PILOT_PLAYGROUND = {
  decision:
    'Your decision: which cryptographic operation, wire-size budget or protocol model to test first.',
  takeaway:
    'In-browser tools run immediately with test keys (no install); sandbox scenarios model containerised protocols and services.',
  learningFrame: {
    establishes:
      'How PQC algorithms behave on sample inputs, their key/signature sizes, and protocol message flows.',
    doesNot:
      'Production key security, FIPS 140-3 module validation, or throughput on your production hardware.',
  },
  nextAction: {
    hubStep: { label: 'Start with Hybrid KEM + ECDH', href: '/playground/hybrid-encrypt' },
    ownToolsStep: 'Test the same hybrid cipher suite in your staging TLS, KMS or HSM environment.',
  },
} as const

export const PILOT_BUSINESS_TOOLS = {
  decision: 'Your decision: which planning worksheet or governance template to draft next.',
  takeaway:
    'Follow the five-step sequence (Scope → Architecture → Cloud ownership → Transition → Verify); every tool starts with fictional sample data.',
  learningFrame: {
    establishes: 'Structured planning models and governance drafts you can export and adapt.',
    doesNot:
      'Replace your production GRC platform, financial sign-off, or real-system audit evidence.',
  },
  nextAction: {
    hubStep: { label: 'Open Initial Scoping Assessment', href: '/business/tools/initial-scoping' },
    ownToolsStep:
      'Transfer your exported worksheet into your internal programme tracker and review it with system owners.',
  },
} as const

export const PILOT_HOME = {
  decision: 'Your decision: which role’s decisions, lessons and tools to put first.',
  takeaway:
    'Picking a role orders the Hub around your job; nothing is hidden, and you can switch on any page.',
} as const

export const PILOT_LEARN = {
  decision: 'Your decision: which modules to study first on your role path.',
  takeaway:
    'Start with Essentials for your role before diving into the full track; every module pairs reading with hands-on workshop steps.',
  nextAction: {
    hubStep: { label: 'Open PQC 101', href: '/learn/pqc-101' },
    secondaryStep: { label: 'Practice quiz', href: '/learn/quiz' },
    ownToolsStep:
      'List the cryptographic systems you own so you can apply each module’s workshop directly to them.',
  },
} as const

export const PILOT_ROLE_BOARDS: Record<
  string,
  { decision: string; takeaway: string; ownToolsStep: string }
> = {
  executive: {
    decision:
      'Your decision: what must be in the mandate to unlock budget and name an accountable owner.',
    takeaway:
      'Start with Phase 0: name a sponsor and standing committee before the first budget review, or the programme stalls.',
    ownToolsStep:
      'Identify your executive sponsor and schedule the Phase 0 charter review in your governance calendar.',
  },
  grc: {
    decision:
      'Your decision: which regulatory instruments and audit obligations actually bind your estate.',
    takeaway:
      'Scope the obligations register by country and sector first, with source-review gaps ranked ahead of controls.',
    ownToolsStep:
      'Reconcile your internal GRC obligations register against the binding instruments listed here.',
  },
  developer: {
    decision:
      'Your decision: how to integrate hybrid ML-KEM + X25519 into your code without breaking protocol limits.',
    takeaway:
      'Run a real hybrid key exchange in the browser first, then audit your crypto APIs for algorithm-agility points.',
    ownToolsStep:
      'Check your TLS and crypto library versions for ML-KEM-768 and X25519MLKEM768 support.',
  },
  architect: {
    decision:
      'Your decision: how to design a policy-driven crypto control plane that can re-key without rebuilding apps.',
    takeaway:
      'Agility is the deliverable; PQC is the first test of it. Separate key policy from application code.',
    ownToolsStep:
      'Inventory where cryptographic algorithms are hard-coded versus controlled by central policy.',
  },
  researcher: {
    decision:
      'Your decision: whether a claim, standard date or algorithm status holds up against primary sources.',
    takeaway:
      'Every record carries its source tier and last-checked date; drift guards fail the build on silent data changes.',
    ownToolsStep:
      'Verify primary NIST, IETF and BSI documents and hashes directly against cited revisions.',
  },
  'cert-engineer': {
    decision:
      'Your decision: what level of evidence a vector pass establishes before engaging an accredited lab.',
    takeaway:
      'State a result at the level it reached, and no higher: browser vectors catch defects early, but are not an ACVTS/CAVP certificate.',
    ownToolsStep:
      'Run official NIST ACVP test vectors against your target FIPS 140-3 module boundary.',
  },
  ops: {
    decision:
      'Your decision: whether today’s HSMs and certificate pipelines clear tomorrow’s PQC signing and size load.',
    takeaway:
      'Your next certificate renewal window is your migration window — size HSM signing throughput before hardware refresh.',
    ownToolsStep:
      'Measure current peak signing TPS and certificate chain sizes on your production HSMs.',
  },
  curious: {
    decision:
      'Your decision: whether post-quantum cryptography matters to you now, and how deep you want to go.',
    takeaway:
      'Harvest now, decrypt later: data that must stay private for years needs quantum-safe locks before a quantum computer exists.',
    ownToolsStep:
      'Check whether your browser, password manager or workplace has a post-quantum migration plan.',
  },
}

export const PILOT_THREATS = {
  decision:
    'Your decision: which quantum threat scenarios and sector exposures warrant immediate planning.',
  takeaway:
    'Filter by record type and sector first to separate harvest-now-decrypt-later risks from policy milestones and implementation weaknesses.',
  learningFrame: {
    establishes:
      'Documented threat scenarios, policy signals and implementation weaknesses linked to cited sources.',
    doesNot: 'Prove an active exploit against your systems or replace an internal threat model.',
  },
  nextAction: {
    hubStep: { label: 'Open the lesson: Quantum threats', href: '/learn/quantum-threats' },
    ownToolsStep:
      'Map your longest-lived confidential data stores against the sector threats listed here.',
  },
} as const

export const PILOT_TIMELINE = {
  decision: 'Your decision: which regulatory and standards milestones set your migration deadline.',
  takeaway:
    'Compare published national and international timelines side by side; open any milestone to verify its source and binding status.',
  learningFrame: {
    establishes:
      'Published post-quantum migration milestones, deprecation targets and standardisation dates by jurisdiction.',
    doesNot:
      'Determine legal enforcement dates for your specific organisation or replace legal counsel.',
  },
  nextAction: {
    hubStep: { label: 'Open Compliance rules & standards', href: '/compliance' },
    ownToolsStep:
      'Align your internal refresh calendar with the earliest binding milestone in your operating jurisdictions.',
  },
} as const

export const PILOT_MIGRATE = {
  decision:
    'Your decision: which PQC-capable products exist for your stack and what proof backs each claim.',
  takeaway:
    'Filter by layer and status to check documented PQC support and verification evidence before sequencing replacements.',
  learningFrame: {
    establishes:
      'Catalogued product PQC support claims, cited vendor documentation and illustrative migration sequences.',
    doesNot:
      'Constitute product endorsement, procurement approval or verified interoperability in your environment.',
  },
  nextAction: {
    hubStep: { label: 'Open PQC Risk Assessment', href: '/assess' },
    ownToolsStep:
      'Request FIPS 140-3 / ACVP validation status and PQC roadmaps directly from your incumbent vendors.',
  },
} as const

export const PILOT_PATENTS = {
  decision:
    'Your decision: where post-quantum patent filings concentrate across algorithm families and offices.',
  takeaway:
    'Review sourced patent publications by algorithm family and filing office; treat counts as bibliography, not legal clearance.',
  learningFrame: {
    establishes:
      'Sourced patent publication and application records grouped by algorithm family and filing office.',
    doesNot: 'Provide legal advice, patent-validity analysis or freedom-to-operate clearance.',
  },
  nextAction: {
    hubStep: { label: 'Compare algorithms & standards', href: '/algorithms' },
    ownToolsStep:
      'Consult IP counsel before adopting non-standardised or encumbered post-quantum constructions.',
  },
} as const

export const PILOT_COMMUNITY = {
  decision:
    'Your decision: which researchers, standards authors and practitioners publish in the areas you track.',
  takeaway:
    'Browse people cited in post-quantum standards, research and implementation sources, filtered by sector and region.',
  learningFrame: {
    establishes:
      'Publicly cited contributors in PQC standards, research and implementations, with opt-in consent controls.',
    doesNot: 'Imply endorsement of PQC Today or represent a complete directory of the field.',
  },
  nextAction: {
    hubStep: { label: 'Explore the PQC Library', href: '/library' },
    ownToolsStep:
      'Follow the working-group mailing lists (IETF PQUIP, NIST PQC Forum) relevant to your stack.',
  },
} as const

export const PILOT_SITE_PAGES = {
  report: {
    decision:
      'Your decision: which PQC migration priorities, timelines and evidence gaps to act on first.',
    takeaway:
      'Derived from your self-reported assessment answers and stated defaults; verify against your real asset inventory before presenting to stakeholders.',
    sampleDecision:
      'The decision this sample supports: which PQC migration priorities, timelines and evidence gaps the fictional bank should act on first.',
    sampleTakeaway:
      'Derived from a fictional US bank’s illustrative answers and stated defaults. None of it describes you or your organization.',
  },
  commandCenter: {
    decision:
      'Your decision: how to sequence governance, discovery, mitigation and vendor workstreams across a PQC programme.',
    takeaway:
      'Organised around the NIST CSWP.39 Fig 3 Crypto Agility Strategic Plan; use it as an educational reference to shape your own off-platform programme.',
    learningFrame: {
      establishes:
        'A worked-example programme structure mapped to NIST CSWP.39 Fig 3 zones, linking your saved Hub drafts, risk inputs and tracked obligations.',
      doesNot:
        'Act as a production GRC console, verify deployed systems, or replace organizational approvals and audit evidence.',
    },
    nextAction: {
      hubStep: { label: 'Browse all Business tools', href: '/business/tools' },
      ownToolsStep:
        'Transfer your exported drafts into your internal programme tracker and assign real system owners and review dates.',
    },
  },
  explore: {
    decision: 'Your decision: which post-quantum topic to explore first, with no prior background.',
    takeaway:
      'Every topic opens directly to plain-language explanations, live examples and cited standards.',
  },
  changelog: {
    decision:
      'Your decision: what changed in the Hub’s data, tools and lessons since your last visit.',
    takeaway:
      'Every release records its version, data refresh dates and content updates in chronological order.',
  },
  revisions: {
    decision:
      'Your decision: whether a specific Hub record was updated, how it was approved, and what sources support it.',
    takeaway:
      'Inspect authorship, reviewer and approval metadata per change; open the cited source to verify claims independently.',
  },
  about: {
    decision:
      'Your decision: how PQC Today builds, verifies and governs its educational catalogues and tools.',
    takeaway:
      'Free, open-source educational platform with transparent source tiers, trust scoring and browser-local privacy.',
  },
  faq: {
    decision: 'Your decision: quick answers to common post-quantum cryptography and Hub questions.',
    takeaway:
      'Browse by topic or search directly; every answer links to the underlying standards, lessons or interactive tools.',
  },
  terms: {
    decision:
      'Your decision: how you may use PQC Today, its educational content and its embedded cryptographic tools.',
    takeaway:
      'Educational use with AGPL-3.0 open-source licensing; browser labs use test keys and are not production security certifications.',
  },
  editorial: {
    decision:
      'Your decision: how sponsorship and editorial content are kept strictly separate at PQC Today.',
    takeaway:
      'Binding policy: sponsors never review, approve or influence technical ratings, catalogues or recommendations.',
  },
} as const
