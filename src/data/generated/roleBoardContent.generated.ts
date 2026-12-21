// SPDX-License-Identifier: AGPL-3.0-only
/**
 * GENERATED — do not edit by hand.
 * Source: src/data/role_board_content_12202026.csv
 * Regenerate: npm run generate:role-board-content
 */
import type { PersonaJourneyBoard, RoleBoardVariant } from '../personaConfig'
import type { PersonaId } from '../learningPersonas'

/** Every role's board options, in chip order (order 1 first). */
export const PERSONA_JOURNEY_BOARD_VARIANTS: Record<PersonaId, RoleBoardVariant[]> = {
  executive: [
    {
      id: 'mandate',
      order: 1,
      chipLabel: 'Get the mandate signed',
      chipDescription: 'The board decision that unlocks budget and names an owner.',
      phaseId: 'p0',
      cswp39Zone: 'governance',
      moduleIds: [
        'pqc-business-case',
        'pqc-governance',
        'exec-quantum-impact',
        'custody-governance',
      ],
      workshopIds: [],
      businessToolIds: ['program-charter'],
      board: {
        heroEyebrow: 'Executive · the decision that unlocks budget and names an owner',

        headline: 'Practise the decisions behind a funded mandate.',
        sub: "Practise setting a mandate and naming an owner. Use sample cases to explore priorities, scoped milestones and evidence questions; the worksheets do not establish your organisation's risk or obligations.",
        ctaPrimary: 'Start — 6 questions, about 3 minutes',
        ctaPrimaryHref: '/assess',
        ctaSecondary: 'Draft the program charter',
        ctaSecondaryHref: '/business/tools/program-charter',
        proofChips: [
          'Every regulatory date links to its source',
          '1451 documents, trust-tiered',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
        ],
        sideCard: {
          title: 'Your exposure window',
          tone: 'bad' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Data must stay secret', value: '12 yrs' },
            { label: 'Your migration takes', value: '5 yrs' },
            { label: 'Planning year for a quantum computer (our own)', value: '2035 (2030–2041)' },
          ],
          punchline: 'Your start-by year was 2018 — you are eight years past it.',
          footnote:
            "Mosca's inequality: Z 2035 − X 12 yrs − Y 5 yrs = 2018. A 5-year migration had to finish by 2023, because 12-year secrets encrypted after that are still confidential when the machine arrives — finishing as it arrives protects nothing already sent. Z 2035 is the Hub-selected planning year within its site-set 2030–2041 scenario range. The cited one expert survey reports probabilities by horizon, not this midpoint; regulatory migration deadlines are a separate input, not arrival forecasts.",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Built from the inputs you enter, with sample cases to start from',
        gridCards: [
          {
            title: 'Not sure this is the board you need?',
            body: 'Every topic on this site, organised for someone who has not decided where to start.',
            href: '/explore',
          },
          {
            title: 'A drafted mandate',
            body: 'The Program Charter tool drafts the Phase 0 mandate — sponsor sign-off, steering committee, the QRPM appointment and the governance model.',
            href: '/business/tools/program-charter',
          },
          {
            title: 'Why the mandate comes first',
            body: 'Phase 0 exists because a programme without a named sponsor and a standing committee stalls at the first budget review, whatever the inventory says.',
            href: '/learn/pqc-governance',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, if you want the background: 3 hours 40 minutes of essentials, not the full 22¼ hours.',
        trackNote:
          "Seven essentials against the full 30-module path plus the quiz, 1330 minutes in all. The path already inserts real actions like Run Risk Assessment and Explore Business Tools right where they're relevant.",
        trackChips: [
          'PQC 101',
          'Quantum impact',
          'AI attacks on crypto',
          'Risk management',
          'Business case',
          'Governance',
          'Vendor risk',
        ],
        capstoneChip: { label: 'Governing' },
      },
    },
    {
      id: 'deadlines',
      order: 2,
      chipLabel: 'Know your deadlines',
      chipDescription:
        'Source-linked mandates and milestones to check against your organisation, and the NIST IR 8547 dates for retiring RSA.',
      phaseId: 'p3',
      cswp39Zone: 'risk-management',
      moduleIds: ['compliance-strategy', 'pqc-risk-management', 'government-defense-pqc'],
      workshopIds: [],
      businessToolIds: ['compliance-timeline'],
      board: {
        heroEyebrow: 'Executive · the dates you did not choose',

        headline: 'The dates were set without you.',
        sub: 'Compare source-linked milestones and learn which systems and sectors they cover. A published target is not automatically an obligation for your organisation; confirm applicability with the accountable owners.',
        ctaPrimary: 'See the mandate timeline',
        ctaPrimaryHref: '/timeline',
        ctaSecondary: 'Read the threat economics',
        ctaSecondaryHref: '/threats',
        proofChips: [
          'Deadlines derived from the published timeline',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
          'The CRQC estimate carries its dissent',
        ],
        sideCard: {
          title: 'The three dates that matter',
          tone: 'bad' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'CNSA 2.0 algorithms mandated for NSS', value: '2031' },
            { label: 'Planning year for a quantum computer (our own)', value: '2035 (2030–2041)' },
            { label: 'Your migration takes', value: '5 yrs' },
            { label: 'Separate NSM-10 federal goal', value: '2035' },
          ],
          punchline: 'Three of these four are not yours to move.',
          footnote:
            "Mandate dates are read from the published timeline; the quantum-computer year is this site's own planning year, with the range it plans across shown, not a forecast.",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Dates with sources attached',
        gridCards: [
          {
            title: 'What replaces what, and when',
            body: 'The transition guide, algorithm by algorithm, each status linked to the NIST publication that set it.',
            href: '/algorithms?tab=transition',
          },
          {
            title: 'The zones to map your evidence to',
            body: 'Reference frameworks grouped the way NIST CSWP.39 groups them, so gaps map onto the same questions; confirm which apply to your organisation.',
            href: '/compliance?tab=cswp39',
          },
          {
            title: 'Two of these dates are not yours',
            body: 'You can change how long your migration takes. You cannot change when CNSA 2.0 lands or when the machine arrives — so the only variable you control is when you start.',
            href: '/learn/compliance-strategy',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, if you want the background: 3 hours 40 minutes of essentials, not the full 22¼ hours.',

        trackChips: [
          'PQC 101',
          'Quantum impact',
          'AI attacks on crypto',
          'Risk management',
          'Business case',
          'Governance',
          'Vendor risk',
        ],
        capstoneChip: { label: 'Governing' },
      },
    },
    {
      id: 'risk',
      order: 3,
      chipLabel: 'Know your exposure',
      chipDescription:
        'Quantum and AI-accelerated crypto exposure, and the evidence behind your risk position.',
      phaseId: 'p3',
      cswp39Zone: 'risk-management',
      moduleIds: [
        'pqc-risk-management',
        'data-asset-sensitivity',
        'ai-crypto-attacks',
        'custody-threats-controls',
      ],
      workshopIds: [],
      businessToolIds: ['risk-register'],
      board: {
        heroEyebrow: 'Executive · sample risk position · source-linked dates',

        headline: 'Explore exposure and the evidence you need.',
        sub: 'Use a sample risk register and assessment to explore how inputs and assumptions affect priorities. Inspect the calculation and sources; the result is not measured risk or a determination of applicable obligations.',
        ctaPrimary: 'See an example report',
        ctaPrimaryHref: '/report?example=1',
        ctaSecondary: 'Build the risk register',
        ctaSecondaryHref: '/business/tools/risk-register',
        proofChips: [
          '1451 documents, trust-tiered',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
          'Organised around the NIST CSWP.39 zones',
        ],
        sideCard: {
          title: 'What the score is built from',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Questions you answer', value: '6' },
            { label: 'Report sections generated', value: '16' },
            { label: 'Governance artifacts attached', value: 'five' },
          ],
          punchline: 'A planning index whose working you can inspect.',
          footnote:
            'Illustrative until you answer the six questions — the score, the sections and the artifacts are generated from your own answers, not from a sample estate.',
        },
        gridTitle: 'What the score gives you',
        gridSub: 'Generated from your six answers',
        gridCards: [
          {
            title: 'An example report, before you start',
            body: 'The worked example renders a complete report under its own authored persona — you can read the output before committing to the assessment.',
            href: '/report?example=1',
          },
          {
            title: 'A register with owners on it',
            body: 'The Risk Register Builder turns the score into named risks with impact, likelihood, an owner and a mitigation each — a form a risk committee can review and challenge.',
            href: '/business/tools/risk-register',
          },
          {
            title: 'Why a register, not just a score',
            body: 'A number persuades a meeting once. A register with an owner against each risk is what survives the meeting and gets re-read next quarter.',
            href: '/learn/pqc-risk-management',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, if you want the background: 3 hours 40 minutes of essentials, not the full 22¼ hours.',

        trackChips: [
          'PQC 101',
          'Quantum impact',
          'AI attacks on crypto',
          'Risk management',
          'Business case',
          'Governance',
          'Vendor risk',
        ],
        capstoneChip: { label: 'Governing' },
      },
    },
    {
      id: 'roadmap',
      order: 4,
      chipLabel: 'Show a credible plan',
      chipDescription: 'A sample roadmap, policy and KPIs to review and challenge.',
      phaseId: 'p4',
      cswp39Zone: 'governance',
      moduleIds: [
        'migration-program',
        'compliance-strategy',
        'pqc-governance',
        'skills-team-structure',
        'custody-pqc-migration',
      ],
      workshopIds: [],
      businessToolIds: ['roadmap-builder'],
      board: {
        heroEyebrow: 'Executive · sequenced plan · owners · KPIs',

        headline: 'Build a roadmap to review and challenge.',
        sub: 'Practise sequencing work, assigning owners and defining review evidence. A sample roadmap is a planning worksheet; confirm dependencies, scope and milestones before adapting it.',
        ctaPrimary: 'Build the roadmap',
        ctaPrimaryHref: '/business/tools/roadmap-builder',
        ctaSecondary: 'Check which milestones may apply',
        ctaSecondaryHref: '/compliance',
        proofChips: [
          'Deadlines derived from the published timeline',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
          'Organised around the NIST CSWP.39 zones',
        ],
        sideCard: {
          title: 'What the plan contains',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Governance artifacts', value: 'five' },
            { label: 'Report sections', value: '16' },
            { label: 'Teaching modules on your path', value: '30' },
          ],
          punchline: 'A plan, not a slide.',
          footnote:
            "Illustrative until you answer the six questions. The artifact count is real; the section count is what this role's own report renders, hidden sections excluded.",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'A plan someone can be held to',
        gridCards: [
          {
            title: 'A two-track roadmap',
            body: "The Roadmap Builder sequences key-exchange/HNDL work alongside signatures and PKI across the framework's eight phases — a shape, not just a deadline.",
            href: '/business/tools/roadmap-builder',
          },
          {
            title: 'Which milestones may apply',
            body: 'The compliance view lists source-linked standardization and certification frameworks and what each one says; confirm which apply to your organisation.',
            href: '/compliance',
          },
          {
            title: 'Two tracks, not one list',
            body: 'Harvest-now-decrypt-later work and signature/PKI work have different deadlines and different owners — a single ordered list hides that.',
            href: '/learn/migration-program',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, if you want the background: 3 hours 40 minutes of essentials, not the full 22¼ hours.',

        trackChips: [
          'PQC 101',
          'Quantum impact',
          'AI attacks on crypto',
          'Risk management',
          'Business case',
          'Governance',
          'Vendor risk',
        ],
        capstoneChip: { label: 'Governing' },
      },
    },
    {
      id: 'evidence',
      order: 5,
      chipLabel: 'Check the evidence',
      chipDescription: 'Where every number on this site came from, and who stands behind it.',
      phaseId: 'verify-close',
      cswp39Zone: 'assets',
      moduleIds: ['standards-bodies', 'vendor-risk'],
      workshopIds: [],
      businessToolIds: ['stakeholder-comms'],
      board: {
        heroEyebrow: 'Executive · the question your CFO will ask',

        headline: 'Where did these numbers come from?',
        sub: "Inspect the sample board pack's figure sources, methods and caveats. Distinguish published facts, estimates, scenarios and recommendations; content revisions show what changed and why.",
        ctaPrimary: 'Open the evidence corpus',
        ctaPrimaryHref: '/library?purpose=planning',
        ctaSecondary: 'See who is behind the standards',
        ctaSecondaryHref: '/leaders',
        proofChips: [
          '1451 documents, trust-tiered',
          'Inspect dated entries in the public changelog',
          'Authoritative / Core / Supporting / Contextual source tiers',
        ],
        sideCard: {
          title: 'What backs a claim here',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            {
              label: 'Source tier',
              value: 'Authoritative to Contextual, wherever a tier is on file',
            },
            {
              label: 'Verification date',
              value: 'on every timeline row, and on most library records',
            },
            { label: 'Superseded records', value: 'kept, marked deprecated, never deleted' },
          ],
          punchline: 'A claim without a date is an opinion.',
          footnote:
            'Tiers and verification dates come from the trusted-sources registry; every timeline record and nearly every library record is joined to it.',
        },
        gridTitle: 'Where to check us',
        gridSub: 'Provenance you can inspect',
        gridCards: [
          {
            title: 'Everything we have corrected',
            body: 'What changed, when, and which record it touched. Not every entry links to a pull request, so treat this as an edit log, not a complete review trail.',
            href: '/revisions',
          },
          {
            title: 'Who is filing, not just announcing',
            body: 'Cryptographic patents relevant to migration. Research only, explicitly not legal advice.',
            href: '/patents',
          },
          {
            title: 'A claim you cannot date is not evidence',
            body: 'Anyone can publish a number. The tier, the date and the correction history are what let you check it.',
            href: '/migrate?tab=vendorrisk',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, if you want the background: 3 hours 40 minutes of essentials, not the full 22¼ hours.',

        trackChips: [
          'PQC 101',
          'Quantum impact',
          'AI attacks on crypto',
          'Risk management',
          'Business case',
          'Governance',
          'Vendor risk',
        ],
        capstoneChip: { label: 'Governing' },
      },
    },
    {
      id: 'verify',
      order: 6,
      chipLabel: 'Verify it yourself',
      chipDescription:
        'Everything here you can check with your own hands, before you sign anything.',
      phaseId: 'p0',
      cswp39Zone: 'governance',
      moduleIds: ['pqc-governance', 'migration-program'],
      workshopIds: [],
      businessToolIds: ['board-pitch'],
      board: {
        heroEyebrow: 'Executive · due diligence · nothing taken on trust',

        headline: 'See the whole programme before you fund it.',
        sub: "Follow a sample programme from discovery to closure. The walkthrough illustrates gates and evidence questions; completing it does not establish your organisation's migration readiness.",
        ctaPrimary: 'Play the executive walkthrough',
        ctaPrimaryHref: '/simulation?run=exec',
        ctaSecondary: 'Open the Command Center',
        ctaSecondaryHref: '/business?zone=governance',
        proofChips: [
          'Deterministic run — same seed, same outcome',
          'Eight framework phases plus verification and closure',
          'Organised around the NIST CSWP.39 zones',
        ],
        sideCard: {
          title: 'What the walkthrough shows you',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Phases played', value: 'nine' },
            { label: 'Gates shown', value: 'one per phase, worded from the framework' },
            { label: 'What a dry run costs', value: 'nothing' },
          ],
          punchline: 'A dry run is cheaper than a steering committee.',
          footnote:
            "The walkthrough uses an illustrative organisation, not your data — the phases and gates are the framework's own.",
        },
        gridTitle: 'Where to look next',
        gridSub: 'The programme, seen once through',
        gridCards: [
          {
            title: 'The labs your teams will cite',
            body: 'Every hands-on demo on this site, running real cryptography in a browser tab.',
            href: '/playground',
          },
          {
            title: 'The command line, in a browser',
            body: 'The same OpenSSL commands your engineers would run, with nothing to install.',
            href: '/playground/openssl-studio',
          },
          {
            title: 'Nobody has to take our word for it',
            body: 'Every number on this board is either a published figure or a run you can repeat yourself. That is the point of the walkthrough, not the polish.',
            href: '/simulation?run=exec',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, if you want the background: 3 hours 40 minutes of essentials, not the full 22¼ hours.',

        trackChips: [
          'PQC 101',
          'Quantum impact',
          'AI attacks on crypto',
          'Risk management',
          'Business case',
          'Governance',
          'Vendor risk',
        ],
        capstoneChip: { label: 'Governing' },
      },
    },
  ],
  grc: [
    {
      id: 'applicability',
      order: 1,
      chipLabel: 'Establish what applies',
      chipDescription: 'Scope the obligations register before you build anything on top of it.',
      phaseId: 'p0',
      cswp39Zone: 'governance',
      moduleIds: ['pqc-grc', 'compliance-strategy'],
      workshopIds: [],
      businessToolIds: [],
      board: {
        heroEyebrow: 'GRC · scope before controls',

        headline: 'Know what applies before you build anything on top of it.',
        sub: 'The obligations register lists every instrument that matches your country and sector, source-review gaps ranked first — not assumptions dressed as compliance.',
        ctaPrimary: 'Open the obligations register',
        ctaPrimaryHref: '/compliance?tab=obligations',
        ctaSecondary: 'Run the comprehensive assessment',
        ctaSecondaryHref: '/assess?mode=comprehensive',
        proofChips: [
          '1451 documents, trust-tiered',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
        ],
        sideCard: {
          title: 'Where your register stands',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Report sections generated', value: '17' },
            { label: 'Governance artifacts attached', value: 'three' },
          ],
          punchline: 'A register you can hand to an auditor, not a guess.',
          footnote:
            'Illustrative until you complete the comprehensive assessment — the register reflects your own answers from that point on.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Your own scope, not a sample estate',
        gridCards: [
          {
            title: "See what's already proven",
            body: 'Product compliance records, per framework and per certification — check what a vendor or your own program has already established before you assume a gap.',
            href: '/compliance?tab=records',
          },
          {
            title: 'See who else is doing this work',
            body: 'The community directory lists standards-body participants and practitioners working the same problem publicly — real context for how peers have scoped it.',
            href: '/leaders',
          },
          {
            title: 'See the threat behind the mandate',
            body: 'The threat landscape explains WHY a framework exists — the sector-specific risk it was written to address, not just its name.',
            href: '/threats',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 30 minutes of essentials, not the full 24 hours.',
        trackNote:
          "Ten essentials against the full 30-module path plus the quiz, 1446 minutes in all. The path already inserts real checkpoints like Review Compliance Obligations, Record a Risk Treatment and Complete a Verification Artifact right where they're relevant.",
        trackChips: [
          'PQC 101',
          'AI attacks on crypto',
          'Risk management',
          'Data & asset sensitivity',
          'PQC GRC',
          'Compliance strategy',
          'Governance',
          'CBOM',
          'Vendor risk',
          'Verification & closure',
        ],
        capstoneChip: { label: 'Assurance-Ready' },
      },
    },
    {
      id: 'risk-register',
      order: 2,
      chipLabel: 'Record exposure and treatment',
      chipDescription:
        'Turn quantum and AI-accelerated crypto risks into an owner, an impact and a documented decision.',
      phaseId: 'p3',
      cswp39Zone: 'risk-management',
      moduleIds: [
        'pqc-risk-management',
        'data-asset-sensitivity',
        'ai-crypto-attacks',
        'energy-utilities-pqc',
      ],
      workshopIds: [],
      businessToolIds: ['risk-register'],
      board: {
        heroEyebrow: 'GRC · exposure · owner · treatment',

        headline: 'Turn exposure into a decision someone owns.',
        sub: 'The same assessment inputs, read for treatment rather than a headline score — an exposure, its owner, and the decision you made about it.',
        ctaPrimary: 'Build the risk register',
        ctaPrimaryHref: '/business/tools/risk-register',
        ctaSecondary: 'See an example report',
        ctaSecondaryHref: '/report?example=1',
        proofChips: ['1451 documents, trust-tiered', 'Organised around the NIST CSWP.39 zones'],
        sideCard: {
          title: 'What the register is built from',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Report sections generated', value: '17' },
            { label: 'Risk-management artifacts attached', value: 'two' },
          ],
          punchline: 'A register with an owner against each risk, not a number in a slide.',
          footnote:
            'Illustrative until you complete the comprehensive assessment — the register reflects your own answers from that point on.',
        },
        gridTitle: 'What the register gives you',
        gridSub: 'Generated from your own inputs, not a sample estate',
        gridCards: [
          {
            title: 'Score it first',
            body: "The comprehensive assessment produces the risk score, data sensitivity and migration-status inputs the register's own fields are built from — you are not re-typing what you already answered.",
            href: '/assess?mode=comprehensive',
          },
          {
            title: 'Then assign the treatment',
            body: 'Once a risk is named and owned, the treatment plan tool turns it into a documented decision — accept, mitigate, transfer or avoid — with a named owner.',
            href: '/business/tools/risk-treatment-plan',
          },
          {
            title: 'Attach a date to the risk',
            body: 'A risk register without dates just states an opinion. The regulatory timeline shows which mandates already have a stated date — attach those to the risks they actually create.',
            href: '/timeline',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 30 minutes of essentials, not the full 24 hours.',

        trackChips: [
          'PQC 101',
          'AI attacks on crypto',
          'Risk management',
          'Data & asset sensitivity',
          'PQC GRC',
          'Compliance strategy',
          'Governance',
          'CBOM',
          'Vendor risk',
          'Verification & closure',
        ],
        capstoneChip: { label: 'Assurance-Ready' },
      },
    },
    {
      id: 'controls',
      order: 3,
      chipLabel: 'Build a control checklist',
      chipDescription:
        'Scope what applies into a checklist with an owner and an evidence link on every row.',
      phaseId: 'p4',
      cswp39Zone: 'governance',
      moduleIds: ['compliance-strategy', 'pqc-governance', 'custody-governance', 'cloud-pqc'],
      workshopIds: [],
      businessToolIds: ['compliance-checklist'],
      board: {
        heroEyebrow: 'GRC · a checklist that closes',

        headline: 'Build a checklist that actually closes.',
        sub: 'Scope what applies into tracked items with an owner and an evidence link on every row — not a policy document nobody re-opens.',
        ctaPrimary: 'Scope the compliance checklist',
        ctaPrimaryHref: '/business/tools/compliance-checklist',
        ctaSecondary: 'Review what applies first',
        ctaSecondaryHref: '/compliance?tab=obligations',
        proofChips: [
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
          'Organised around the NIST CSWP.39 zones',
        ],
        sideCard: {
          title: 'What the checklist is built from',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Essentials in your path', value: 'ten' },
            { label: 'Library categories emphasised', value: 'four' },
          ],
          punchline: 'A checklist someone can actually close, item by item.',
        },
        gridTitle: 'What the checklist gives you',
        gridSub: 'Scoped to what actually applies to you',
        gridCards: [
          {
            title: 'Open the Command Center on governance',
            body: 'The governance zone features exactly what a checklist needs downstream: the audit checklist, the policy draft and the vendor scorecard, in one dashboard.',
            href: '/business?zone=governance',
          },
          {
            title: 'Backed by planning material',
            body: 'The library filtered to migration-planning documents, each carrying a source tier and a verification date — the citations behind a checklist item, not just its title.',
            href: '/library?purpose=planning',
          },
          {
            title: 'Verify a claim yourself, if you want to go deeper',
            body: 'Some checklist items are things you can test rather than just track — the Playground runs the real algorithms in your browser, not a diagram of them.',
            href: '/playground',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 30 minutes of essentials, not the full 24 hours.',

        trackChips: [
          'PQC 101',
          'AI attacks on crypto',
          'Risk management',
          'Data & asset sensitivity',
          'PQC GRC',
          'Compliance strategy',
          'Governance',
          'CBOM',
          'Vendor risk',
          'Verification & closure',
        ],
        capstoneChip: { label: 'Assurance-Ready' },
      },
    },
    {
      id: 'vendor-assurance',
      order: 4,
      chipLabel: 'Check vendor evidence',
      chipDescription: "A supplier's PQC claims scored against what they can actually prove.",
      phaseId: 'p7',
      cswp39Zone: 'governance',
      moduleIds: ['vendor-risk', 'custody-pqc-migration'],
      workshopIds: [],
      businessToolIds: ['vendor-scorecard'],
      board: {
        heroEyebrow: 'GRC · claim versus proof',

        headline: 'Score the claim against the proof.',
        sub: 'Algorithm support, FIPS validation, CBOM availability and crypto-agility commitments — one scorecard per vendor, built from what they can actually show.',
        ctaPrimary: 'Open the vendor scorecard',
        ctaPrimaryHref: '/business/tools/vendor-scorecard',
        ctaSecondary: 'Browse the migration catalog',
        ctaSecondaryHref: '/migrate',
        proofChips: ['1451 documents, trust-tiered', 'Six-dimension vendor scorecard'],
        sideCard: {
          title: 'What the scorecard checks',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Report sections generated', value: '17' },
            { label: 'Governance artifacts attached', value: 'three' },
          ],
          punchline: 'A score built from what the vendor can prove, not what they claim.',
        },
        gridTitle: 'What the scorecard gives you',
        gridSub: 'Six dimensions, one per claim that needs proof',
        gridCards: [
          {
            title: "Check what they've actually shipped",
            body: "The migration catalog's vendor-risk view says what each product supports today, with the proof date on the row — a claim without a date is a claim, not evidence.",
            href: '/migrate?tab=vendorrisk',
          },
          {
            title: 'Check the algorithm claim itself',
            body: 'A vendor\'s "PQC-ready" claim should map to a specific certified algorithm — the Transition Guide shows which classical algorithms have certified PQC replacements today.',
            href: '/algorithms?tab=transition&highlight=ML-KEM-768',
          },
          {
            title: 'Check IP exposure alongside readiness',
            body: 'Vendor risk is not only crypto readiness — the patents corpus tracks licensing claims over specific PQC implementations, relevant if a "compliant" implementation rests on contested IP.',
            href: '/patents',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 30 minutes of essentials, not the full 24 hours.',

        trackChips: [
          'PQC 101',
          'AI attacks on crypto',
          'Risk management',
          'Data & asset sensitivity',
          'PQC GRC',
          'Compliance strategy',
          'Governance',
          'CBOM',
          'Vendor risk',
          'Verification & closure',
        ],
        capstoneChip: { label: 'Assurance-Ready' },
      },
    },
    {
      id: 'evidence',
      order: 5,
      chipLabel: 'Check evidence completeness',
      chipDescription:
        'What your crypto inventory can already prove, and what still needs a source.',
      phaseId: 'p1',
      cswp39Zone: 'assets',
      moduleIds: ['crypto-registry', 'cbom'],
      workshopIds: [],
      businessToolIds: ['audit-checklist'],
      board: {
        heroEyebrow: 'GRC · evidence, not assumption',

        headline: 'Know what you can already prove.',
        sub: 'Cryptographic inventory, source citations and requirement extraction — read as evidence completeness, not as a pass/fail audit.',
        ctaPrimary: 'Open the audit checklist',
        ctaPrimaryHref: '/business/tools/audit-checklist',
        ctaSecondary: 'Run the comprehensive assessment',
        ctaSecondaryHref: '/assess?mode=comprehensive',
        proofChips: [
          '1451 documents, trust-tiered',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
        ],
        sideCard: {
          title: "What's already documented",
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Essentials in your path', value: 'ten' },
            { label: 'Governance artifacts attached', value: 'three' },
          ],
          punchline: 'What you can already prove — and what still needs a source, named as a gap.',
          footnote:
            'Illustrative until you complete the comprehensive assessment — the register reflects your own answers from that point on.',
        },
        gridTitle: 'What evidence completeness gives you',
        gridSub: 'A gap list, not a grade',
        gridCards: [
          {
            title: 'Not sure this is the board you need?',
            body: 'Every topic on this site, organised for someone who has not decided where to start.',
            href: '/explore',
          },
          {
            title: 'Check the certification record',
            body: 'Product compliance records, per framework and per certification — the record an auditor checks against, not the marketing page.',
            href: '/compliance?tab=records',
          },
          {
            title: 'Check whether a gap has already closed',
            body: 'The revisions feed logs every correction to the compliance, vendor and migration data — a source that looked unextracted last week may already be fixed.',
            href: '/revisions',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 30 minutes of essentials, not the full 24 hours.',

        trackChips: [
          'PQC 101',
          'AI attacks on crypto',
          'Risk management',
          'Data & asset sensitivity',
          'PQC GRC',
          'Compliance strategy',
          'Governance',
          'CBOM',
          'Vendor risk',
          'Verification & closure',
        ],
        capstoneChip: { label: 'Assurance-Ready' },
      },
    },
    {
      id: 'closure',
      order: 6,
      chipLabel: 'Define exit criteria',
      chipDescription:
        'What "done" means for this migration, and how you check it before you say so.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['verification-closure'],
      workshopIds: [],
      businessToolIds: ['migration-verification'],
      board: {
        heroEyebrow: 'GRC · closure needs a record',

        headline: 'Define what "done" means before you say it.',
        sub: 'Exit criteria, a decommissioning schedule, and a record you can point an auditor to — not a sense that the migration is probably over.',
        ctaPrimary: 'Verify the migration',
        ctaPrimaryHref: '/business/tools/migration-verification',
        ctaSecondary: 'See an example report',
        ctaSecondaryHref: '/report?example=1',
        proofChips: [
          'Organised around the NIST CSWP.39 zones',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
        ],
        sideCard: {
          title: 'What closure requires',
          tone: 'accent' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Report sections generated', value: '17' },
            { label: 'Risk-management artifacts attached', value: 'two' },
          ],
          punchline:
            "A closure record an auditor can follow, not a sense that you're probably done.",
        },
        gridTitle: 'What closure gives you',
        gridSub: 'A record, not a feeling',
        gridCards: [
          {
            title: 'Learn what closure evidence must show',
            body: 'The Verification & Closure module sets out what a closure claim has to prove — coverage, exceptions, sign-off — and which recommended actions from the assessment it verifies against.',
            href: '/learn/verification-closure',
          },
          {
            title: 'Verify it yourself',
            body: "OpenSSL Studio runs the same commands you would put in a change record, against a real OpenSSL build — closure evidence you produced yourself, not a vendor's word for it.",
            href: '/playground/openssl-studio',
          },
          {
            title: 'Walk the closure phase yourself',
            body: 'The simulation lets you run the verify-and-close phase of a migration program and see what evidence a closure gate actually demands.',
            href: '/simulation?phase=verify-close',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 30 minutes of essentials, not the full 24 hours.',

        trackChips: [
          'PQC 101',
          'AI attacks on crypto',
          'Risk management',
          'Data & asset sensitivity',
          'PQC GRC',
          'Compliance strategy',
          'Governance',
          'CBOM',
          'Vendor risk',
          'Verification & closure',
        ],
        capstoneChip: { label: 'Assurance-Ready' },
      },
    },
  ],
  developer: [
    {
      id: 'pilot',
      order: 1,
      chipLabel: 'Ship a real handshake',
      chipDescription: 'Hybrid key exchange running in this tab, then in your stack.',
      phaseId: 'p5',
      cswp39Zone: 'migration',
      moduleIds: ['tls-basics', 'hybrid-crypto'],
      workshopIds: ['hybrid-encrypt'],
      businessToolIds: ['crypto-api-refactor-audit'],
      board: {
        heroEyebrow: 'Developer · Node + Go services · TLS termination at the edge',

        headline: 'Five minutes to a real hybrid ML-KEM + X25519 key exchange.',
        sub: 'Not a diagram. ML-KEM and X25519 combined through a real HKDF pipeline in this tab, every intermediate value inspectable. Then we tell you what to change in your stack.',
        ctaPrimary: 'Run ML-KEM + X25519 now',
        ctaPrimaryHref: '/playground/hybrid-encrypt',
        ctaSecondary: 'Grade your crypto agility',
        ctaSecondaryHref: '/business/tools/crypto-api-refactor-audit',
        proofChips: [
          'Real PKCS#11 + SoftHSMv3 in your browser',
          'Tested against public NIST ACVP-Server vectors, not asserted',
          'No signup, no key required',
        ],
        sideCard: {
          title: 'What this breaks in your code',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'ML-DSA-65 public key', value: '1,952 B · was 64' },
            { label: 'ML-DSA-65 signature', value: '3,309 B · was 64' },
            { label: 'Your VARCHAR(256) key column', value: 'overflows' },
          ],
          punchline: 'Your schema breaks before your crypto does.',
          footnote:
            'Real sizes, not illustrative — the second of the four anti-patterns the Crypto Agility module already teaches.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'A key exchange you have actually run',
        gridCards: [
          {
            title: 'The same key exchange, inside a real migration',
            body: "Phase 5 of the simulation runs this exact hybrid pattern across a whole organisation's estate, not just one pipeline.",
            href: '/simulation?phase=p5',
          },
          {
            title: 'Everything else, arranged by topic',
            body: 'The whole site indexed by subject rather than by role — for when you know the primitive you need but not which page covers it.',
            href: '/explore',
          },
          {
            title: 'The construction, not the diagram',
            body: 'This shows one way to combine ML-KEM and X25519 through a key-derivation step. Each protocol defines its own combiner: in TLS 1.3 (RFC 10024) the order of the two shared secrets differs between X25519MLKEM768 and SecP256r1MLKEM768, so check the protocol specification for what you ship.',
            href: '/learn/hybrid-crypto',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 59 minutes of essentials, not the full 43½ hours.',

        trackChips: [
          'PQC 101',
          'Dev quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'Hybrid crypto',
          'Crypto agility',
          'PKI workshop',
          'Crypto dev APIs',
          'Code signing',
        ],
        capstoneChip: { label: 'Pilot-Ready' },
      },
    },
    {
      id: 'algorithm',
      order: 2,
      chipLabel: 'Choose the algorithm',
      chipDescription:
        'Which parameter set for which job, with the sizes and the literature attached.',
      phaseId: 'p5',
      cswp39Zone: 'mitigation',
      moduleIds: ['pqc-candidates', 'pqc-algorithms', 'hybrid-crypto', 'ai-crypto-attacks'],
      workshopIds: ['hybrid-sigs'],
      businessToolIds: ['mti-negotiator'],
      board: {
        heroEyebrow: 'Developer / Engineer · parameter sets · sizes · who owns them',

        headline: 'Pick the parameter set on purpose.',
        sub: 'ML-KEM-768 is what TLS hybrids and OpenSSL negotiate by default; 1024 where CNSA 2.0 applies; 512 is standardised but no protocol profile in our matrix uses it. ML-DSA-44, 65 or 87. SLH-DSA if you cannot hold state. The trade is bytes against speed against how long the key has to survive — compare them side by side rather than copying a blog post.',
        ctaPrimary: 'Compare the algorithms',
        ctaPrimaryHref:
          '/algorithms?tab=detailed&mode=compare&compare=ML-DSA-44,ML-DSA-65,ML-DSA-87',
        ctaSecondary: 'Sign the same token three ways',
        ctaSecondaryHref: '/playground/token-migration',
        proofChips: [
          'Sizes from FIPS 203/204/205, not estimates',
          'Inspect publisher records from NIST, IETF, BSI, ANSSI, KpqC and others',
          'No signup, no key required',
        ],
        sideCard: {
          title: 'What the choice costs you',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'ML-DSA-44 signature', value: '2,420 B' },
            { label: 'ML-DSA-65 signature', value: '3,309 B' },
            { label: 'ML-DSA-87 signature', value: '4,627 B' },
          ],
          punchline: 'The security level you pick is a byte budget you pay on every message.',
          footnote:
            'Signature sizes are read from the algorithm registry, which takes them from FIPS 204 directly.',
        },
        gridTitle: 'Where to check the choice',
        gridSub: 'A choice you can defend in review',
        gridCards: [
          {
            title: 'The specs behind the parameter sets',
            body: 'The standards and drafts themselves, not summaries of them.',
            href: '/library?purpose=reference',
          },
          {
            title: 'The people who wrote them',
            body: 'Inspect recorded contributors and source publications, then compare their scope with the algorithm claim.',
            href: '/leaders',
          },
          {
            title: 'The parameter set is a budget, not a badge',
            body: 'Picking 87 because it sounds safer costs you bytes on every message for the life of the key. Choose it against a threat model, not a preference.',
            href: '/learn/pqc-candidates',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 59 minutes of essentials, not the full 43½ hours.',

        trackChips: [
          'PQC 101',
          'Dev quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'Hybrid crypto',
          'Crypto agility',
          'PKI workshop',
          'Crypto dev APIs',
          'Code signing',
        ],
        capstoneChip: { label: 'Pilot-Ready' },
      },
    },
    {
      id: 'inventory',
      order: 3,
      chipLabel: 'Find the crypto in your code',
      chipDescription: 'Build the CBOM before you plan a single change.',
      phaseId: 'p2',
      cswp39Zone: 'assets',
      moduleIds: ['cbom', 'sbom', 'crypto-registry', 'platform-eng-pqc', 'cloud-pqc'],
      workshopIds: ['openssl-studio'],
      businessToolIds: ['crypto-cbom-builder'],
      board: {
        heroEyebrow: 'Developer / Engineer · CBOM before code changes',

        headline: 'Find the crypto before you change it.',
        sub: 'Most of your cryptography was chosen by a library default, not by you. A CBOM names what your services actually negotiate — start from the catalogue rather than from a grep.',
        ctaPrimary: 'Open OpenSSL Studio',
        ctaPrimaryHref: '/playground/openssl-studio',
        ctaSecondary: 'Build the CBOM',
        ctaSecondaryHref: '/business/tools/crypto-cbom-builder',
        proofChips: [
          'Real OpenSSL 4.1.1 WASM in your browser',
          'Inspect each catalogue entry’s evidence and status',
          'No signup, no key required',
        ],
        sideCard: {
          title: 'What a CBOM has to name',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Algorithms in use', value: 'every suite you negotiate' },
            { label: 'Where they came from', value: 'library defaults, not just your code' },
            { label: 'What breaks first', value: 'your longest-lived key' },
          ],
          punchline: 'You cannot migrate what you have not named.',
          footnote:
            'Illustrative framing. Use the catalogue to inspect documented capabilities, source links and status; use your own inventory tools to establish what your estate contains.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'An inventory you can act on',
        gridCards: [
          {
            title: 'Score what a CBOM finds',
            body: 'The same crypto inventory a CBOM builds is what the quick assessment scores — six questions, from your own answers.',
            href: '/assess?mode=quick',
          },
          {
            title: "Where the CBOM lives once it's built",
            body: 'The Assets zone tracks what a CBOM found against the rest of the migration programme — not a one-off document that goes stale.',
            href: '/business?zone=assets',
          },
          {
            title: 'Inspect before you inventory',
            body: 'Studio is where you read what a key or certificate really contains — the step before a CBOM is worth writing.',
            href: '/playground/openssl-studio',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 59 minutes of essentials, not the full 43½ hours.',

        trackChips: [
          'PQC 101',
          'Dev quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'Hybrid crypto',
          'Crypto agility',
          'PKI workshop',
          'Crypto dev APIs',
          'Code signing',
        ],
        capstoneChip: { label: 'Pilot-Ready' },
      },
    },
    {
      id: 'sizing',
      order: 4,
      chipLabel: 'See what the sizes break',
      chipDescription: 'Bigger keys and signatures hit schemas and budgets first.',
      phaseId: 'p6',
      cswp39Zone: 'mitigation',
      moduleIds: [
        'crypto-dev-apis',
        'pqc-testing-validation',
        'dev-quantum-impact',
        'pqc-implementation-security',
      ],
      workshopIds: ['api-security-jwt', 'cert-capacity'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Developer / Engineer · sizes, budgets, and what overflows',

        headline: 'The new sizes break your schema first.',
        sub: 'An ML-DSA-65 signature is roughly fifty times an ECDSA one. Your token budget, your database column and your MTU all notice long before your cryptography does.',
        ctaPrimary: 'Sign a JWT with ML-DSA',
        ctaPrimaryHref: '/playground/api-security-jwt',
        ctaSecondary: 'Size the certificate estate',
        ctaSecondaryHref: '/playground/cert-capacity',
        proofChips: [
          'Sizes from FIPS 203/204, not estimates',
          'Sizing model with its sources published',
          'No signup, no key required',
        ],
        sideCard: {
          title: 'What the calculator tells you',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Enterprise workflows sized', value: 'ten' },
            { label: 'ML-DSA-65 signature', value: '3,309 B' },
            {
              label: 'ML-DSA-65 signing in fictional profile A',
              value: '150 ops/s · ~133× slower than ECDSA',
            },
          ],
          punchline: 'Budget the cores before you budget the migration.',
          footnote:
            "Illustrative: published FIPS 204 sizes and the HSM Capacity Calculator's editable throughput estimates, the same ones behind the IT Ops board. Measure your own HSMs before you budget.",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Numbers you can put in a ticket',
        gridCards: [
          {
            title: 'Patent filings that mention post-quantum algorithms',
            body: 'ML-DSA-65 and ML-DSA-87 are two parameter sets of the same standard (FIPS 204), so the choice changes sizes and security strength, not the algorithm. The Patents page lists patent filings with summaries; whether any patent affects your use is a question for qualified counsel.',
            href: '/patents',
          },
          {
            title: 'The catalogue behind these numbers',
            body: 'Every product these sizing figures assume is listed in the catalogue, with its actual PQC support checked — verify before you build a plan on an assumption.',
            href: '/migrate?tab=replace',
          },
          {
            title: 'Where the bytes land',
            body: 'Certificates and tokens are what you see. HSM signing throughput is where the new sizes actually cost you — the same calculator IT Ops uses for a fleet applies to a single service too.',
            href: '/playground/hsm-capacity',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 59 minutes of essentials, not the full 43½ hours.',

        trackChips: [
          'PQC 101',
          'Dev quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'Hybrid crypto',
          'Crypto agility',
          'PKI workshop',
          'Crypto dev APIs',
          'Code signing',
        ],
        capstoneChip: { label: 'Pilot-Ready' },
      },
    },
    {
      id: 'closure',
      order: 5,
      chipLabel: 'Prove it, then close it out',
      chipDescription:
        'Known-answer tests, a closure record, and the audit trail behind what you inherited.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['pqc-testing-validation', 'crypto-registry'],
      workshopIds: [],
      businessToolIds: ['migration-verification'],
      board: {
        heroEyebrow: 'Developer / Engineer · tested · recorded · reviewable',

        headline: 'A green test, not a green slide.',
        sub: 'Known-answer tests against the published NIST vectors, a closure record that says which services actually moved, and the dated audit trail behind every data claim you are about to inherit.',
        ctaPrimary: 'Run the validation vectors',
        ctaPrimaryHref: '/algorithms?tab=validation&section=kat',
        ctaSecondary: 'Close out the migration',
        ctaSecondaryHref: '/business/tools/migration-verification',
        proofChips: [
          'ACVP + KAT run locally, not asserted',
          'Inspect dated entries in the public changelog',
          'No signup, no key required',
        ],
        sideCard: {
          title: 'What closure has to assert',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Vectors', value: 'NIST ACVP, not fixtures' },
            { label: 'Coverage', value: 'per service, not per fleet' },
            { label: 'Failure', value: 'recorded, not rounded up' },
          ],
          punchline: 'A test that cannot fail is documentation.',
          footnote:
            "The linked closure tool offers five prompts that follow the framework's five-point verification evidence standard. Filling them records references; it does not run checks or verify a deployment.",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Sample checks and planning resources',
        gridCards: [
          {
            title: 'Sample assessment report',
            body: 'Explore a sample risk and planning report generated from assessment answers. Use the separately linked closure tool to practice recording migration-check references.',
            href: '/report?example=1',
          },
          {
            title: 'What changed in the data you depend on',
            body: 'The revision log for every record on this site, filterable by domain.',
            href: '/revisions',
          },
          {
            title: 'A test that cannot fail proves nothing',
            body: 'Closure is only worth recording if a failing service would have shown up. Coverage per service, not per fleet, is what makes it a control.',
            href: '/learn/pqc-testing-validation',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 59 minutes of essentials, not the full 43½ hours.',

        trackChips: [
          'PQC 101',
          'Dev quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'Hybrid crypto',
          'Crypto agility',
          'PKI workshop',
          'Crypto dev APIs',
          'Code signing',
        ],
        capstoneChip: { label: 'Pilot-Ready' },
      },
    },
    {
      id: 'binds',
      order: 6,
      chipLabel: 'Know what binds your code',
      chipDescription: 'The standards, mandates and dates that decide your sprint order.',
      phaseId: 'p4',
      cswp39Zone: 'governance',
      moduleIds: ['crypto-mgmt-modernization', 'iam-pqc'],
      workshopIds: [],
      businessToolIds: ['compliance-checklist'],
      board: {
        heroEyebrow: 'Developer / Engineer · what is actually mandatory, and by when',

        headline: 'Someone already decided your deadline.',
        sub: 'Not every PQC “requirement” is one. Here is which standards are final, which mandates carry dates that reach your service, and what you would actually have to replace.',
        ctaPrimary: 'See what already binds you',
        ctaPrimaryHref: '/compliance?tab=compliance',
        ctaSecondary: 'Work the compliance checklist',
        ctaSecondaryHref: '/business/tools/compliance-checklist',
        proofChips: [
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
          'Draft and final are labelled, never merged',
          'Every requirement links to its source',
        ],
        sideCard: {
          title: 'What counts as binding',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'A published FIPS', value: 'final — binding where a mandate cites it' },
            { label: 'An IETF draft', value: 'not yet' },
            { label: 'A vendor roadmap', value: 'a press release' },
          ],
          punchline: '“Quantum-safe” is a marketing term until a document says otherwise.',
          footnote:
            "Lifecycle status comes from each standard's own publisher, and drafts are never displayed as final.",
        },
        gridTitle: 'Where to look it up',
        gridSub: 'A sprint order with dates behind it',
        gridCards: [
          {
            title: 'The mandates, in date order',
            body: 'Government and regulator milestones on one chronology.',
            href: '/timeline',
          },
          {
            title: 'What the attack actually costs',
            body: 'Threat economics and the CRQC horizon, with the dissent shown.',
            href: '/threats',
          },
          {
            title: 'Draft is not the same as done',
            body: 'A published FIPS is final; it binds you once a mandate — FISMA, CNSA 2.0, your regulator — cites it. An IETF draft does not, however far along it looks, and a vendor roadmap never did.',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 6 hours 59 minutes of essentials, not the full 43½ hours.',

        trackChips: [
          'PQC 101',
          'Dev quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'Hybrid crypto',
          'Crypto agility',
          'PKI workshop',
          'Crypto dev APIs',
          'Code signing',
        ],
        capstoneChip: { label: 'Pilot-Ready' },
      },
    },
  ],
  architect: [
    {
      id: 'controlplane',
      order: 1,
      chipLabel: 'Design for agility',
      chipDescription: 'A policy-driven control plane you can re-key from.',
      phaseId: 'p4',
      cswp39Zone: 'governance',
      moduleIds: ['crypto-agility', 'crypto-mgmt-modernization', 'arch-quantum-impact'],
      workshopIds: ['cacp-kmip'],
      businessToolIds: ['hybrid-transition-planner'],
      board: {
        heroEyebrow: 'Security Architect · policy-driven control plane',

        headline: 'Change one policy line. Watch the estate rekey.',
        sub: 'A KMIP 3.0 control plane and a real PKCS#11 HSM, both in this tab. Create keys by business label, flip Classical → Hybrid → Full PQC, and watch the same request get allowed, denied, or auto-rekeyed.',
        ctaPrimary: 'Open the KMIP control plane',
        ctaPrimaryHref: '/playground/cacp?tab=migration',
        ctaSecondary: 'Choose your transition mode',
        ctaSecondaryHref: '/business/tools/hybrid-transition-planner',
        proofChips: [
          'Real ML-KEM / ML-DSA / SLH-DSA, no server',
          'KMIP 3.0 conformance corpus replays live',
          "62 of KMIP 3.0's 66 operations run live",
        ],
        sideCard: {
          title: 'Why agility, not just algorithms',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Algorithms you will migrate to', value: '3 (more coming)' },
            { label: 'Times you will migrate again', value: '≥ 2' },
            { label: 'Cost of the second migration', value: 'a policy change, not a project' },
          ],
          punchline: 'Agility is the deliverable. PQC is the first test of it.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'A control plane you have driven',
        gridCards: [
          {
            title: 'A policy-driven KMIP control plane',
            body: 'KMIP 3.0 plus a SoftHSM Rust v3 HSM, both in WebAssembly. Load a crypto-agility policy and watch requests get allowed, denied or auto-rekeyed.',
            href: '/playground/cacp?tab=migration',
          },
          {
            title: 'Score the estate this control plane will manage',
            body: 'The comprehensive assessment is the closest thing to a pre-flight check before you commit an estate to a policy-driven control plane.',
            href: '/assess?mode=comprehensive',
          },
          {
            title: 'Agility as a control, not a slogan',
            body: 'The control plane is the workshop this board rests on: the policy line you change is a real one, and the estate rekeys against it.',
            href: '/playground/cacp?tab=migration',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Then, the background: 8 hours 1 minutes of essentials, not the full 55 hours.',

        trackChips: [
          'PQC 101',
          'Arch quantum impact',
          'AI attacks on crypto',
          'PQC candidates',
          'Crypto agility',
          'Crypto mgmt modernization',
          'Hybrid crypto',
          'KMS',
          'HSM',
          'PKI workshop',
        ],
        capstoneChip: { label: 'Agility-Ready' },
      },
    },
    {
      id: 'inventory',
      order: 2,
      chipLabel: 'Map the estate',
      chipDescription: 'As-is versus to-be crypto architecture, evidenced by a CBOM.',
      phaseId: 'p2',
      cswp39Zone: 'assets',
      moduleIds: ['cbom', 'sbom', 'crypto-registry'],
      workshopIds: ['pki-workshop'],
      businessToolIds: ['crypto-architecture-diagram'],
      board: {
        heroEyebrow: 'Security Architect · as-is before to-be',

        headline: 'You cannot draw the to-be without the as-is.',
        sub: 'Every library, HSM, protocol and CA in the estate, inventoried before the target architecture exists. A CBOM is what makes the diagram arguable rather than aspirational.',
        ctaPrimary: 'Document the architecture',
        ctaPrimaryHref: '/business/tools/crypto-architecture-diagram',
        ctaSecondary: 'Build a certificate chain',
        ctaSecondaryHref: '/playground/pki-workshop',
        proofChips: [
          'Inspect each catalogue entry’s evidence and status',
          'KMIP 3.0 conformance corpus replays live',
          'Real ML-KEM / ML-DSA / SLH-DSA, no server',
        ],
        sideCard: {
          title: 'What the as-is must name',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: "Layers this role's Migrate view opens on", value: 'four' },
            { label: 'Agility tracked per', value: 'asset, not per algorithm' },
            { label: 'Ownership recorded via', value: 'RACI' },
          ],
          punchline: 'An inventory nobody owns is a document, not a control.',
          footnote:
            "The catalogue's layer taxonomy and PQC-readiness data are real; the ownership model is the one this role's Command Center zone already assumes (RACI).",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'The evidence under the diagram',
        gridCards: [
          {
            title: 'The as-is, written down',
            body: 'The Crypto Architecture Diagram records apps, libraries, HSMs, protocols, key stores and CAs with their dependencies — the inventory in a form a review board reads.',
            href: '/business/tools/crypto-architecture-diagram',
          },
          {
            title: 'Verify a certificate by hand, not just by diagram',
            body: 'OpenSSL Studio is where you inspect what a CA actually issues at the command line — the same chain the diagram and the workshop both describe.',
            href: '/playground/openssl-studio',
          },
          {
            title: 'Compare documentation with the capability you need',
            body: 'The diagram is the deliverable; the chain workshop is how you check that what you drew is what your CAs actually issue.',
            href: '/playground/pki-workshop',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Then, the background: 8 hours 1 minutes of essentials, not the full 55 hours.',

        trackChips: [
          'PQC 101',
          'Arch quantum impact',
          'AI attacks on crypto',
          'PQC candidates',
          'Crypto agility',
          'Crypto mgmt modernization',
          'Hybrid crypto',
          'KMS',
          'HSM',
          'PKI workshop',
        ],
        capstoneChip: { label: 'Agility-Ready' },
      },
    },
    {
      id: 'protocols',
      order: 3,
      chipLabel: 'Choose the protocols',
      chipDescription:
        'Which protocols are ready, which are drafts, and what that means for the design.',
      phaseId: 'p5',
      cswp39Zone: 'migration',
      moduleIds: [
        'pqc-candidates',
        'pqc-algorithms',
        'network-security-pqc',
        'dnssec-pqc',
        'mls-group-messaging',
      ],
      workshopIds: ['hybrid-certs'],
      businessToolIds: ['cloud-responsibility-matrix'],
      board: {
        heroEyebrow: 'Security Architect · protocol readiness · ready, draft, or absent',

        headline: 'Most of the protocol cases you depend on are still drafts.',
        sub: 'TLS 1.3 has hybrid groups today. Your VPN, your enrollment protocol and your messaging layer are at different stages, and a design that treats them as one migration will stall on the slowest.',
        ctaPrimary: 'Check protocol readiness',
        ctaPrimaryHref: '/algorithms?tab=support&matrixView=heatmap',
        ctaSecondary: 'Mint the composite certificate',
        ctaSecondaryHref: '/playground/hybrid-certs',
        proofChips: [
          'Every protocol linked to its own spec',
          'Draft and RFC are never merged',
          'Hybrid groups X25519MLKEM768 and friends',
        ],
        sideCard: {
          title: 'Where the design stalls',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'TLS 1.3', value: 'hybrid groups shipping' },
            {
              label: 'Enrollment',
              value:
                'pure PQC = RFC · composite signatures = RFC 10073 · composite KEM = with the RFC Editor',
            },
            {
              label: 'Messaging',
              value: 'MLS PQ ciphersuites sent to the IESG; Signal shipped outside the IETF',
            },
          ],
          punchline: 'You migrate at the speed of your slowest protocol.',
          footnote:
            'Readiness per protocol is read from the protocol matrix, where every cell cites the document behind it.',
        },
        gridTitle: 'Where to check each claim',
        gridSub: 'A design that names its dependencies',
        gridCards: [
          {
            title: 'The specs under each cell',
            body: 'The RFCs and drafts themselves, so a review can check the claim.',
            href: '/library?purpose=reference',
          },
          {
            title: 'What a regulator counts as a standard',
            body: 'The standards pillar of the compliance landscape, by body and lifecycle.',
            href: '/compliance?tab=standards',
          },
          {
            title: 'You migrate at the speed of your slowest protocol',
            body: 'A design that treats TLS, enrollment and messaging as one migration stalls on whichever is furthest behind — so name their stages separately.',
            href: '/algorithms?tab=support&matrixView=heatmap',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Then, the background: 8 hours 1 minutes of essentials, not the full 55 hours.',

        trackChips: [
          'PQC 101',
          'Arch quantum impact',
          'AI attacks on crypto',
          'PQC candidates',
          'Crypto agility',
          'Crypto mgmt modernization',
          'Hybrid crypto',
          'KMS',
          'HSM',
          'PKI workshop',
        ],
        capstoneChip: { label: 'Agility-Ready' },
      },
    },
    {
      id: 'keystores',
      order: 4,
      chipLabel: 'Plan the key infrastructure',
      chipDescription: 'Where keys live, and what changes when they get bigger.',
      phaseId: 'p6',
      cswp39Zone: 'mitigation',
      moduleIds: [
        'hsm-pqc',
        'kms-pqc',
        'secrets-management-pqc',
        'cloud-pqc',
        'custody-lifecycle-ops',
      ],
      workshopIds: ['envelope-encrypt'],
      businessToolIds: ['infra-modernization-planner'],
      board: {
        heroEyebrow: 'Security Architect · where the keys live',

        headline: 'Decide where the keys live.',
        sub: "HSM partitions, KMS policy and TPM-backed device identity all behave differently under ML-DSA. Size them before you commit to a date in someone else's plan.",
        ctaPrimary: 'Wrap a key, KMS-style',
        ctaPrimaryHref: '/playground/envelope-encrypt',
        ctaSecondary: 'Plan the modernization',
        ctaSecondaryHref: '/business/tools/infra-modernization-planner',
        proofChips: [
          'Real PKCS#11 engine, in your browser',
          'Standard ML-DSA encodings; fictional throughput inputs',
          'TPM 2.0 conformance checks run locally',
        ],
        sideCard: {
          title: 'What changes in the key store',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'ML-DSA-65 signature', value: '3,309 B' },
            {
              label: 'ML-DSA-65 signing in fictional profile A',
              value: '150 ops/s · ~133× slower than ECDSA',
            },
            { label: 'Keys in the sample estate', value: 'seven' },
            { label: 'ML-DSA-65 public key', value: '1,952 B · was 64' },
          ],
          punchline: 'Capacity is an architecture decision, not an ops surprise.',
          footnote:
            'ML-DSA-65 signature and public-key byte sizes come from FIPS 204. Calculator profiles A and B use invented rates, not product benchmarks or an upgrade guarantee. The throughput row uses fictional profile A inputs: 150 ML-DSA-65 signatures/s versus 20,000 ECDSA P-256 signatures/s, giving a rate ratio of about 133×. Vary the calculator’s rates and workload to test capacity sensitivity; use measurements from your own product, build and operation before sizing a deployment. The key count is the playground’s sample estate.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Decisions with numbers attached',
        gridCards: [
          {
            title: "What's patented in the KMS envelope pattern",
            body: 'ML-KEM key-wrap patterns are still an active patent landscape — worth checking before you standardise your own envelope format on one implementation.',
            href: '/patents',
          },
          {
            title: 'The parts list, not the route',
            body: 'Every section indexed by subject — for checking whether a capability exists at all, before deciding where it belongs in the design.',
            href: '/explore',
          },
          {
            title: "The people who wrote the specs you're designing against",
            body: "KMIP and PKCS#11 aren't anonymous standards — the engineers who wrote them are named, and worth knowing when your control plane has to interoperate with someone else's implementation.",
            href: '/leaders',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Then, the background: 8 hours 1 minutes of essentials, not the full 55 hours.',

        trackChips: [
          'PQC 101',
          'Arch quantum impact',
          'AI attacks on crypto',
          'PQC candidates',
          'Crypto agility',
          'Crypto mgmt modernization',
          'Hybrid crypto',
          'KMS',
          'HSM',
          'PKI workshop',
        ],
        capstoneChip: { label: 'Agility-Ready' },
      },
    },
    {
      id: 'sequence',
      order: 5,
      chipLabel: 'Sequence the estate',
      chipDescription: 'What moves first, what waits, and what your vendors decide for you.',
      phaseId: 'p4',
      cswp39Zone: 'migration',
      moduleIds: [
        'crypto-mgmt-modernization',
        'crypto-registry',
        'database-encryption-pqc',
        'custody-pqc-migration',
        'energy-utilities-pqc',
      ],
      workshopIds: [],
      businessToolIds: ['data-at-rest-strategy'],
      board: {
        heroEyebrow: 'Security Architect · order of operations · dependencies first',

        headline: 'The order is the architecture.',
        sub: 'Two tracks, not one queue. In this example, key exchange comes first where the traffic is exposed, signatures and PKI run on their own track, and data at rest follows on a track set by how long it must stay confidential. Your own order depends on exposure, confidentiality lifetime, who can update each system and what depends on it. Sequence against real refresh windows, not the calendar year.',
        ctaPrimary: 'Sequence the catalogue',
        ctaPrimaryHref: '/migrate?tab=plan',
        ctaSecondary: 'Decide the data-at-rest strategy',
        ctaSecondaryHref: '/business/tools/data-at-rest-strategy',
        proofChips: [
          'Inspect each catalogue entry’s evidence and status',
          'Sequenced against CNSA 2.0 deadline years',
          'Organised around the NIST CSWP.39 zones',
        ],
        sideCard: {
          title: 'One example order',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Track A — key exchange', value: 'external-facing traffic first' },
            { label: 'Track B — signatures & PKI', value: 'runs in parallel, gated on your CA' },
            { label: 'Data at rest', value: 'its own track, set by retention' },
          ],
          punchline: 'Sequencing errors are the expensive kind — you pay twice.',
          footnote:
            'Sequences the catalogued products this site holds evidence for; it does not import an inventory of your own. The order shown is an example; a risk-based order for your estate can differ.',
        },
        gridTitle: 'Where the sequence is evidenced',
        gridSub: 'A sequence with dependencies named',
        gridCards: [
          {
            title: 'The same sequencing, played through',
            body: 'The roadmap phase of a full migration, gate by gate.',
            href: '/simulation?phase=p4',
          },
          {
            title: 'The artifacts each phase owes',
            body: "The Command Center's migration zone, and what it expects you to produce.",
            href: '/business?zone=migration',
          },
          {
            title: 'The two tracks race against fixed dates, not each other',
            body: "CNSA 2.0's years and every national mandate are what make sequencing urgent — Track A and Track B both answer to the same calendar, just on different clocks.",
            href: '/timeline',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Then, the background: 8 hours 1 minutes of essentials, not the full 55 hours.',

        trackChips: [
          'PQC 101',
          'Arch quantum impact',
          'AI attacks on crypto',
          'PQC candidates',
          'Crypto agility',
          'Crypto mgmt modernization',
          'Hybrid crypto',
          'KMS',
          'HSM',
          'PKI workshop',
        ],
        capstoneChip: { label: 'Agility-Ready' },
      },
    },
    {
      id: 'defend',
      order: 6,
      chipLabel: 'Defend the design',
      chipDescription: 'The threat model, the evidence, and the review the design has to survive.',
      phaseId: 'p3',
      cswp39Zone: 'risk-management',
      moduleIds: [
        'pqc-testing-validation',
        'confidential-computing',
        'ai-crypto-attacks',
        'custody-threats-controls',
      ],
      workshopIds: ['tpm-playground'],
      businessToolIds: ['risk-treatment-plan'],
      board: {
        heroEyebrow: 'Security Architect · the review, and what survives it',

        headline: 'Your design will be argued with. Bring sources.',
        sub: '“Why hybrid and not pure ML-KEM?” “Why this parameter set?” “Why is data-at-rest last?” Each of those has a published answer, a dated source, and where one exists, the strongest argument against it.',
        ctaPrimary: 'Read the threat model',
        ctaPrimaryHref: '/threats',
        ctaSecondary: 'Build the treatment plan',
        ctaSecondaryHref: '/business/tools/risk-treatment-plan',
        proofChips: [
          'Every threat carries a trust-scored source',
          'Authoritative / Core / Supporting / Contextual source tiers',
          'TPM 2.0 conformance checks run locally',
        ],
        sideCard: {
          title: 'What a reviewer will push on',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Hybrid vs pure', value: 'a policy call, not a maths one' },
            { label: 'Parameter set', value: 'a byte budget you chose' },
            { label: 'Residual risk', value: 'named, or it is hidden' },
          ],
          punchline: 'An unnamed risk is an accepted one.',
          footnote:
            'Counter-claims are published objections on file with their own sources, not our summary of them.',
        },
        gridTitle: 'Where the answers are',
        gridSub: 'Answers with sources behind them',
        gridCards: [
          {
            title: 'The written position',
            body: 'A worked example of the generated report, section by section.',
            href: '/report?example=1',
          },
          {
            title: 'What has been corrected since',
            body: 'The revision log — every change to every record, dated.',
            href: '/revisions',
          },
          {
            title: 'An unnamed risk is an accepted one',
            body: 'Every choice on this board will be questioned. The ones that survive review are the ones whose residual risk was written down before someone else found it.',
            href: '/learn/pqc-testing-validation',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Then, the background: 8 hours 1 minutes of essentials, not the full 55 hours.',

        trackChips: [
          'PQC 101',
          'Arch quantum impact',
          'AI attacks on crypto',
          'PQC candidates',
          'Crypto agility',
          'Crypto mgmt modernization',
          'Hybrid crypto',
          'KMS',
          'HSM',
          'PKI workshop',
        ],
        capstoneChip: { label: 'Agility-Ready' },
      },
    },
  ],
  ops: [
    {
      id: 'capacity',
      order: 1,
      chipLabel: 'Size the fleet',
      chipDescription: "Whether today's HSMs clear tomorrow's signing load.",
      phaseId: 'p6',
      cswp39Zone: 'mitigation',
      moduleIds: ['hsm-pqc', 'kms-pqc', 'custody-lifecycle-ops', 'energy-utilities-pqc'],
      workshopIds: ['hsm-capacity'],
      businessToolIds: ['refresh-cycle-alignment'],
      board: {
        heroEyebrow: 'IT Ops · for example: 12k certificates, renewal window in 90 days',

        headline: 'Size your fleet before renewal day.',
        sub: 'Ten enterprise workflows, sized side by side: RSA-2048 and ECDSA P-256 today against ML-DSA-65, with N+1 or 2N redundancy, plus key storage for ML-DSA-44/65/87.',
        ctaPrimary: 'Size your HSM fleet',
        ctaPrimaryHref: '/playground/hsm-capacity',
        ctaSecondary: 'Align to funded refreshes',
        ctaSecondaryHref: '/business/tools/refresh-cycle-alignment',
        proofChips: [
          'Sizing from real FIPS 203/204 key sizes',
          'Sizing model with every assumption shown',
          'Sizes from FIPS 204; throughput rates are estimates',
        ],
        sideCard: {
          title: 'What changes on renewal day',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'ML-DSA-65 signature', value: '3,309 B' },
            {
              label: 'ML-DSA-65 signing in fictional profile A',
              value: '150 ops/s · ~133× slower than ECDSA',
            },
            {
              label: 'Per OCSP / CRL response',
              value: '+3,309 B (3.2 KiB) · 5,261 B (5.1 KiB) with key',
            },
          ],
          punchline: 'Your next renewal window is your migration window.',
          footnote:
            "Illustrative: published FIPS 204 sizes and the HSM Capacity Calculator's editable throughput estimates. Replace the rates with your own HSM measurements before procurement or a change board.",
        },
        gridTitle: 'What you walk out with',
        gridSub: 'A sizing verdict, not a guess',
        gridCards: [
          {
            title: 'The people behind the PKCS#11 stack',
            body: 'SoftHSMv3 and the open-source engines a fleet like this may already run on are maintained by named people, not a vendor black box.',
            href: '/leaders',
          },
          {
            title: 'Sizing turned into a schedule',
            body: 'Refresh-Cycle Alignment maps PQC migration tasks onto infrastructure refresh cycles you have already funded.',
            href: '/business?zone=management-tools',
          },
          {
            title: 'The references a dated plan has to cite',
            body: "A capacity number only matters once it has a date attached. The Library's reference shelf holds the standards, specifications and frameworks that set those dates and requirements; the Refresh-Cycle Alignment tool above turns sizing into a schedule against a funded refresh window.",
            href: '/library?purpose=reference',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 7 hours 53 minutes of essentials, not the full 46¼ hours.',

        trackChips: [
          'PQC 101',
          'Ops quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'VPN',
          'SSH',
          'OS & platform PQC',
          'Crypto agility',
          'Migration program',
          'KMS',
          'HSM',
        ],
        capstoneChip: { label: 'Cutover-Ready' },
      },
    },
    {
      id: 'standing',
      order: 2,
      chipLabel: 'Find out where you stand',
      chipDescription:
        'About three minutes to a scored position and the checklist an auditor will ask for.',
      phaseId: 'p1',
      cswp39Zone: 'assets',
      moduleIds: [
        'cbom',
        'crypto-registry',
        'ops-quantum-impact',
        'ai-crypto-attacks',
        'cloud-pqc',
      ],
      workshopIds: [],
      businessToolIds: ['audit-checklist'],
      board: {
        heroEyebrow: 'IT Ops · before anyone asks · about 3 minutes',

        headline: 'Get to a number before someone asks you for one.',
        sub: 'Six questions — your sector, jurisdiction, the crypto families you run (or import a CBOM), how long data must stay secret, the frameworks that bind you, and where the migration stands. A scored position, the gaps in priority order, and the checklist that turns them into tickets.',
        ctaPrimary: 'Score your estate',
        ctaPrimaryHref: '/assess?mode=quick',
        ctaSecondary: 'Export the audit checklist',
        ctaSecondaryHref: '/business/tools/audit-checklist',
        proofChips: [
          'Your own answers, not a sample estate',
          'Organised around the NIST CSWP.39 zones',
          'Checking dates on 198/198 timeline and 178/193 compliance rows, not a review',
        ],
        sideCard: {
          title: 'What the score is built on',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Questions you answer', value: '6' },
            { label: 'Gaps returned', value: 'in priority order' },
            { label: 'Time', value: 'about 3 minutes' },
          ],
          punchline: 'A rough number beats no number by a wide margin.',
          footnote:
            'Scored from your own answers; nothing is inferred about your estate that you did not enter.',
        },
        gridTitle: 'Where to take it next',
        gridSub: 'A position you can report upward',
        gridCards: [
          {
            title: 'The records behind each requirement',
            body: 'Product compliance records, per framework and per certification.',
            href: '/compliance?tab=records',
          },
          {
            title: 'Not sure where to start?',
            body: 'Every part of this site arranged by topic instead of by role — for when the question is what exists, not what to do next.',
            href: '/explore',
          },
          {
            title: 'Your score is only as current as the data behind it',
            body: 'The frameworks and deadlines your score is measured against get corrected as sources update. See what changed, and when.',
            href: '/revisions',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 7 hours 53 minutes of essentials, not the full 46¼ hours.',

        trackChips: [
          'PQC 101',
          'Ops quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'VPN',
          'SSH',
          'OS & platform PQC',
          'Crypto agility',
          'Migration program',
          'KMS',
          'HSM',
        ],
        capstoneChip: { label: 'Cutover-Ready' },
      },
    },
    {
      id: 'suppliers',
      order: 3,
      chipLabel: 'Check your suppliers',
      chipDescription: 'Vendor roadmaps against renewals you have already booked.',
      phaseId: 'p7',
      cswp39Zone: 'governance',
      moduleIds: ['sbom', 'crypto-registry', 'verification-closure'],
      workshopIds: [],
      businessToolIds: ['vendor-scorecard'],
      board: {
        heroEyebrow: 'IT Ops · your renewals depend on their roadmaps',

        headline: "Your renewals commit you to someone else's timeline.",
        sub: "Every certificate you renew this year ties you to a vendor's PQC schedule for its whole lifetime. Check theirs against yours before you sign, not after.",
        ctaPrimary: 'Check vendor roadmaps',
        ctaPrimaryHref: '/migrate?tab=roadmaps',
        ctaSecondary: 'Score your vendors',
        ctaSecondaryHref: '/business/tools/vendor-scorecard',
        proofChips: [
          'Compare vendor claims with their recorded evidence',
          'CNSA 2.0 mandate dates built in',
          "Every roadmap links to the vendor's own source",
        ],
        sideCard: {
          title: 'What to ask a supplier',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Named algorithms', value: 'not the words quantum-safe' },
            { label: 'A dated commitment', value: 'not on our roadmap' },
            { label: 'Evidence', value: 'a certificate or a published spec' },
          ],
          punchline: 'A roadmap without a date is a press release.',
          footnote:
            'Illustrative checklist. Open the vendor evidence linked by the catalogue and compare its version, scope and date with the capability your team needs. A vendor statement is not an independent implementation test.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'Questions with evidence behind them',
        gridCards: [
          {
            title: 'Supplier roadmaps as published',
            body: 'Compare recorded vendor roadmap claims with the linked publication where available. Distinguish planned support, documented availability and evidence from your own evaluation.',
            href: '/migrate?tab=roadmaps',
          },
          {
            title: 'Claims made comparable',
            body: 'The Vendor Scorecard Builder turns roadmap claims into a comparable PQC-readiness assessment per supplier.',
            href: '/business/tools/vendor-scorecard',
          },
          {
            title: 'A date means nothing without enrollment',
            body: 'A roadmap date is a claim. An EST or CMP enrollment that mints a real ML-DSA certificate is a demonstration.',
            href: '/playground/pki-enrollment',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 7 hours 53 minutes of essentials, not the full 46¼ hours.',

        trackChips: [
          'PQC 101',
          'Ops quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'VPN',
          'SSH',
          'OS & platform PQC',
          'Crypto agility',
          'Migration program',
          'KMS',
          'HSM',
        ],
        capstoneChip: { label: 'Cutover-Ready' },
      },
    },
    {
      id: 'suites',
      order: 4,
      chipLabel: 'Know which suite to turn on',
      chipDescription:
        'Named cipher suites and groups, per protocol, against what your stack supports.',
      phaseId: 'p5',
      cswp39Zone: 'migration',
      moduleIds: ['standards-bodies', 'pki-enrollment-protocols', 'os-pqc'],
      workshopIds: ['pki-enrollment'],
      businessToolIds: ['kpi-tracker'],
      board: {
        heroEyebrow: 'IT Ops · named suites · not “enable PQC”',

        headline: 'Nobody ships a config line called “enable PQC”.',
        sub: 'You turn on a named group in a named protocol version, on a build that supports it. Which suites exist, which of your protocols carry them, and how far the rollout has actually got.',
        ctaPrimary: 'Check protocol support',
        ctaPrimaryHref: '/algorithms?tab=support',
        ctaSecondary: 'Track the rollout',
        ctaSecondaryHref: '/business/tools/kpi-tracker',
        proofChips: [
          'Every protocol linked to its own spec',
          'Hybrid groups X25519MLKEM768 and friends',
          'Real PKI enrollment flows, in your browser',
        ],
        sideCard: {
          title: 'What you actually configure',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'TLS', value: 'X25519MLKEM768 (IANA group 4588), per version' },
            { label: 'SSH', value: 'mlkem768x25519-sha256 or sntrup761x25519-sha512' },
            { label: 'IPsec', value: 'ML-KEM-768 KE method 36, plus RFC 7383 fragmentation' },
          ],
          punchline: 'The config line is small. Finding which one is the work.',
          footnote:
            'Suite and group names are quoted from the protocol specifications, not paraphrased.',
        },
        gridTitle: 'Where to look it up',
        gridSub: 'Config you can put in a change ticket',
        gridCards: [
          {
            title: 'The dates the rollout is measured against',
            body: 'Government and regulator milestones, in chronological order.',
            href: '/timeline',
          },
          {
            title: 'Why this is urgent and not routine',
            body: 'Threat economics, and how long your data has to stay secret.',
            href: '/threats',
          },
          {
            title: 'Finding the config line is the work',
            body: 'The change itself is one named group in one protocol version. Try the exact invocation yourself before you put it in a change ticket.',
            href: '/playground/openssl-studio',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 7 hours 53 minutes of essentials, not the full 46¼ hours.',

        trackChips: [
          'PQC 101',
          'Ops quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'VPN',
          'SSH',
          'OS & platform PQC',
          'Crypto agility',
          'Migration program',
          'KMS',
          'HSM',
        ],
        capstoneChip: { label: 'Cutover-Ready' },
      },
    },
    {
      id: 'cutover',
      order: 5,
      chipLabel: 'Rehearse the cutover',
      chipDescription: 'A hybrid IKEv2 tunnel and an ML-DSA certificate on a real renewal window.',
      phaseId: 'p5',
      cswp39Zone: 'migration',
      moduleIds: ['vpn-pqc', 'tls-basics', 'web-gateway-pqc'],
      workshopIds: ['vpn-sim'],
      businessToolIds: ['deployment-playbook'],
      board: {
        heroEyebrow: 'IT Ops · rehearse before the change window',

        headline: 'Rehearse the cutover before renewal day.',
        sub: 'A hybrid IKEv2 tunnel and an ML-DSA certificate, end to end in this tab, so the first time you meet a fragmentation bug is not at 2am inside a change window.',
        ctaPrimary: 'Run an IKEv2 hybrid handshake',
        ctaPrimaryHref: '/playground/vpn-sim',
        ctaSecondary: 'Write the playbook',
        ctaSecondaryHref: '/business/tools/deployment-playbook',
        proofChips: [
          'Real IKEv2 handshake — strongSwan in WASM',
          'ML-KEM key exchange, IKE methods 35/36/37',
          'Log exportable',
        ],
        sideCard: {
          title: 'What the rehearsal covers',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Protocols exercised', value: 'IPsec (IKEv2), with SSH one board over' },
            { label: 'What fails first', value: 'MTU and fragmentation' },
            { label: 'Rollback', value: 'classical suites stay negotiable' },
          ],
          punchline: 'Find the fragmentation bug in a tab, not in a change window.',
          footnote:
            'The handshakes are real; which of them your estate breaks on is not something we can know for you. Treat the failure order as a starting hypothesis.',
        },
        gridTitle: 'What you walk out with',
        gridSub: 'A rehearsal you can repeat',
        gridCards: [
          {
            title: 'A full IKEv2 handshake',
            body: 'The VPN simulator runs IKEv2 in WASM with PKCS#11 crypto routed through SoftHSMv3, and the live C_* calls open for inspection.',
            href: '/playground/vpn-sim',
          },
          {
            title: 'The rehearsal, written down',
            body: 'The Deployment Playbook generates the rollout with rollback procedures and validation steps — for the night itself, not the tab.',
            href: '/business/tools/deployment-playbook',
          },
          {
            title: 'Two protocols, not one',
            body: 'The cutover rarely fails in the protocol you rehearsed — which is why this board carries both.',
            href: '/learn/ssh-pqc',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 7 hours 53 minutes of essentials, not the full 46¼ hours.',

        trackChips: [
          'PQC 101',
          'Ops quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'VPN',
          'SSH',
          'OS & platform PQC',
          'Crypto agility',
          'Migration program',
          'KMS',
          'HSM',
        ],
        capstoneChip: { label: 'Cutover-Ready' },
      },
    },
    {
      id: 'closeout',
      order: 6,
      chipLabel: 'Prove the change worked',
      chipDescription: 'Evidence the cutover actually landed, and the report that says so.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['verification-closure', 'pqc-testing-validation'],
      workshopIds: ['pqc-ssh-sim'],
      businessToolIds: ['management-tools-audit'],
      board: {
        heroEyebrow: 'IT Ops · after the change window · what you can show',

        headline: '“It looks fine” is not a closure record.',
        sub: 'Negotiated suites verified per endpoint, monitoring that would notice a silent downgrade, and a record of the references behind your closure evidence to attach to the change ticket.',
        ctaPrimary: 'Explore a sample assessment report',
        ctaPrimaryHref: '/report?example=1',
        ctaSecondary: 'Record the closure evidence',
        ctaSecondaryHref: '/business/tools/migration-verification',
        proofChips: [
          'Real SSH handshake — OpenSSH 10.x in WASM',
          'Log exportable',
          'Follow the recorded references behind the claim',
        ],
        sideCard: {
          title: 'What closure has to show',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Negotiated suite', value: 'per endpoint, not per fleet' },
            { label: 'Downgrade', value: 'alerted, not assumed impossible' },
            { label: 'Rollback', value: 'tested, not written down' },
          ],
          punchline: 'If your monitoring cannot see a downgrade, you did not migrate.',
          footnote:
            'The sample assessment report illustrates risk and planning from sample answers. It is separate from migration checks and the educational closure-reference tool linked here.',
        },
        gridTitle: 'Where the evidence lives',
        gridSub: 'Evidence, not an assertion',
        gridCards: [
          {
            title: 'Where closure sits in the programme',
            body: 'The verification phase in context, with the gates either side of it.',
            href: '/simulation?phase=verify-close',
          },
          {
            title: 'The SSH handshake behind the check',
            body: 'mlkem768x25519-sha256 key exchange and ssh-mldsa-65 host auth, negotiated in a browser tab.',
            href: '/playground/pqc-ssh-sim',
          },
          {
            title: 'If monitoring cannot see a downgrade, you did not migrate',
            body: 'A cutover you cannot observe is a cutover you cannot defend. Closure is the evidence, not the change window.',
            href: '/learn/soc-implementation-pqc',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 7 hours 53 minutes of essentials, not the full 46¼ hours.',

        trackChips: [
          'PQC 101',
          'Ops quantum impact',
          'AI attacks on crypto',
          'TLS basics',
          'VPN',
          'SSH',
          'OS & platform PQC',
          'Crypto agility',
          'Migration program',
          'KMS',
          'HSM',
        ],
        capstoneChip: { label: 'Cutover-Ready' },
      },
    },
  ],
  researcher: [
    {
      id: 'provenance',
      order: 1,
      chipLabel: 'Trace every claim',
      chipDescription: 'Source tiers and verification dates across the whole corpus.',
      phaseId: 'p1',
      cswp39Zone: 'assets',
      moduleIds: ['standards-bodies', 'pqc-candidates', 'research-quantum-impact'],
      workshopIds: [],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Researcher · unfiltered corpus · strict chronological · no gating',

        headline: 'Check our work.',
        sub: 'Inspect source tiers and recorded checking dates where provided, then compare the cited document with the claim. The public changelog records published corrections.',
        ctaPrimary: 'Open the evidence workspace',
        ctaPrimaryHref: '/library',
        ctaSecondary: 'Read the revision log',
        ctaSecondaryHref: '/revisions',
        proofChips: [
          'ACVP + KAT run locally, not asserted',
          'Authoritative / Core / Supporting / Contextual source tiers',
          'Inspect the recorded source tier and checking date where provided',
          'Drift guards fail the build on silent data change',
        ],
        sideCard: {
          title: 'Recent changes by algorithm family',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [],
          punchline: 'Nothing in the fields you follow was retracted.',
          footnote:
            'Counts documents in the algorithm families you follow whose own publication or revision date falls in the 90 days before this release of the library. It is not a list of changes since your last visit.',
          emptyState: 'Pick a few fields to see what has moved in them lately.',
        },
        gridTitle: 'What the workspace gives you',
        gridSub: 'Follow a claim to its recorded source and check the scope',
        gridCards: [
          {
            title: 'The corpus, unfiltered',
            body: 'Explore the shared corpus, inspect source metadata where provided and compare the document with the claim. Missing metadata is a gap to investigate, not proof of review.',
            href: '/library',
          },
          {
            title: 'The correction history',
            body: 'Every logged correction to the compliance, vendor and migration data, with who reviewed it — the audit trail behind the catalogues.',
            href: '/revisions',
          },
          {
            title: 'Provenance you can re-check',
            body: 'Open the source corpus and public changelog as read-only references. Compare the underlying document with its summary and use dated correction entries to understand changes.',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Learning path: available, never pushed.',
        trackNote:
          'This is a reference shelf, not a curriculum — browse at your own pace, nothing here is sequenced for you.',
        trackChips: [
          'PQC 101',
          'Research quantum impact',
          'Quantum threats',
          'AI attacks on crypto',
          'PQC candidates',
          'Entropy & randomness',
          'SLH-DSA',
          'Hybrid crypto',
          'Crypto agility',
          'Standards bodies',
        ],
        capstoneChip: { label: 'Evidence-Ready' },
      },
    },
    {
      id: 'standards',
      order: 2,
      chipLabel: 'Track the standards',
      chipDescription: 'What is final, what is draft, and what changed since you last looked.',
      phaseId: 'p1',
      cswp39Zone: 'assets',
      moduleIds: ['standards-bodies', 'pqc-candidates', 'pqc-algorithms'],
      workshopIds: ['lms-hss'],
      businessToolIds: ['crypto-vulnerability-watch'],
      board: {
        heroEyebrow: 'Researcher · status, provenance, and what moved',

        headline: 'Everything here has a status and a date.',
        sub: 'FIPS 203, 204 and 205 are published. 206 is not. HQC is selected but unstandardised. Each of those is a different claim with a different citation, and this page never flattens them into “PQC is ready”.',
        ctaPrimary: 'See algorithm and FIPS status',
        ctaPrimaryHref: '/algorithms?tab=transition',
        ctaSecondary: 'Recent standards changes',
        ctaSecondaryHref: '/library?qv=new&sort=newest',
        proofChips: [
          'Compare recorded status with the linked NIST publication',
          'Draft and final are labelled, never merged',
          'Inspect the recorded source tier and checking date where provided',
        ],
        sideCard: {
          title: 'Status is not a binary',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Published FIPS', value: '203, 204, 205' },
            { label: 'Selected, not standardised', value: 'HQC' },
            {
              label: 'Where each stands',
              value:
                'FIPS 206 (FN-DSA) — in development, not yet published; LAMPS composite ML-DSA certificates — RFC 10073; composite ML-KEM — in the RFC Editor queue',
            },
          ],
          punchline: '“Standardised” is four different states wearing one word.',
          footnote:
            'Each status is read from the algorithm registry, which carries the publication or draft that set it.',
        },
        gridTitle: 'What the workspace gives you',
        gridSub: 'Status you can cite precisely',
        gridCards: [
          {
            title: 'When each milestone actually landed',
            body: 'Government and standards milestones on one dated chronology.',
            href: '/timeline',
          },
          {
            title: 'The people behind each document',
            body: 'Inspect recorded contributors and publication links, distinguishing a source claim from independent evaluation.',
            href: '/leaders',
          },
          {
            title: '“Standardised” is four states wearing one word',
            body: 'Published, selected-but-unstandardised, draft and withdrawn are different claims with different citations. Flattening them is how a roadmap ends up wrong.',
            href: '/learn/standards-bodies',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Learning path: available, never pushed.',

        trackChips: [
          'PQC 101',
          'Research quantum impact',
          'Quantum threats',
          'AI attacks on crypto',
          'PQC candidates',
          'Entropy & randomness',
          'SLH-DSA',
          'Hybrid crypto',
          'Crypto agility',
          'Standards bodies',
        ],
        capstoneChip: { label: 'Evidence-Ready' },
      },
    },
    {
      id: 'reproduce',
      order: 3,
      chipLabel: 'Reproduce the claims',
      chipDescription: 'ACVP vectors and KATs you run yourself, log exportable.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['pqc-testing-validation', 'slh-dsa', 'pqc-implementation-security'],
      workshopIds: ['slh-dsa', 'entropy-test'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Researcher / Academic · run it yourself · export the log',

        headline: 'Run the tests yourself.',
        sub: 'Compare SLH-DSA functional round trips and pinned NIST signature-verification samples with separate entropy visual checks, health-test demonstrations and primitive self-checks. Inspect each check’s source and scope, then copy the log.',
        ctaPrimary: 'Run SLH-DSA sign and verify',
        ctaPrimaryHref: '/playground/slh-dsa',
        ctaSecondary: 'Compare entropy visual and health checks',
        ctaSecondaryHref: '/playground/entropy-test',
        proofChips: [
          'Reference samples and functional round trips, labelled separately',
          'Real SoftHSMv3, compiled to WASM',
          'Log exportable',
          'Drift guards fail the build on silent data change',
        ],
        sideCard: {
          title: 'What you can reproduce here',
          tone: 'accent' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Hash-based signatures', value: 'SLH-DSA, XMSS, LMS' },
            { label: 'Randomness', value: 'entropy and DRBG tests' },
            { label: 'Certificate structure', value: 'Merkle inclusion proofs' },
          ],
          punchline: 'Nothing here asks you to trust it.',
          footnote:
            "The named workshops run real implementations locally — SoftHSMv3 compiled to WebAssembly for SLH-DSA, your browser's own RNG for entropy — not recorded output replayed back at you.",
        },
        gridTitle: 'What the workspace gives you',
        gridSub: 'Instruments, not assertions',
        gridCards: [
          {
            title: 'All 12 FIPS 205 parameter sets',
            body: 'SLH-DSA sign and verify across every parameter set, pre-hash variants included, executed locally in the browser.',
            href: '/playground/slh-dsa',
          },
          {
            title: 'Randomness, tested not asserted',
            body: 'Compare repetition-count and adaptive-proportion health-test signals with monobit, runs and chi-squared visual checks on the same sample. Health tests treat each byte as a raw sample with an assumed entropy; browser RNG output is a processed-output demonstration. No SP 800-90B entropy estimator is run in this tool.',
            href: '/playground/entropy-test',
          },
          {
            title: 'Where the vectors themselves run',
            body: 'The Algorithms Validation tab runs its pinned reference samples with their own source labels. The SLH-DSA workshop separately offers eight published NIST sigVer cases for SHA2-128s and SHAKE-128s (pure, external interface) and same-engine functional round trips. Entropy’s SHA-256/HMAC self-checks test primitives, not the noise source; none of these sample results is an ACVTS validation.',
            href: '/algorithms?tab=validation&section=kat',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Learning path: available, never pushed.',
        trackNote:
          'This is a reference shelf, not a curriculum — browse at your own pace, nothing here is sequenced for you.',
        trackChips: [
          'PQC 101',
          'Research quantum impact',
          'Quantum threats',
          'AI attacks on crypto',
          'PQC candidates',
          'Entropy & randomness',
          'SLH-DSA',
          'Hybrid crypto',
          'Crypto agility',
          'Standards bodies',
        ],
        capstoneChip: { label: 'Evidence-Ready' },
      },
    },
    {
      id: 'threatmodel',
      order: 4,
      chipLabel: 'Interrogate the threat model',
      chipDescription:
        'CRQC and AI-accelerated attack scenarios alongside the strongest published counter-claims.',
      phaseId: 'p3',
      cswp39Zone: 'risk-management',
      moduleIds: ['quantum-threats', 'ai-crypto-attacks', 'data-asset-sensitivity'],
      workshopIds: [],
      businessToolIds: ['crqc-scenario'],
      board: {
        heroEyebrow: 'Researcher / Academic · the estimate and its sources',

        headline: 'Argue with the threat model.',
        sub: 'CRQC arrival is a distribution, not a date. The published survey and every source behind it are on file and dated.',
        ctaPrimary: 'Plan a CRQC scenario',
        ctaPrimaryHref: '/business/tools/crqc-scenario',
        ctaSecondary: 'Read the threat economics',
        ctaSecondaryHref: '/threats',
        proofChips: [
          'Every source dated and tiered',
          'Authoritative / Core / Supporting / Contextual source tiers',
          '1451 documents, trust-tiered',
          'Drift guards fail the build on silent data change',
        ],
        sideCard: {
          title: 'The CRQC survey and our planning year',
          tone: 'bad' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'illustrative' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Our planning year (range set by this site)', value: '2035 (2030–2041)' },
            { label: 'Assumed secrecy need', value: '12 yrs' },
            { label: 'Assumed migration time', value: '5 yrs' },
          ],
          punchline: 'Your start-by year was 2018 — you are eight years past it.',
          footnote:
            "Mosca's inequality: Z 2035 − X 12 yrs − Y 5 yrs = 2018. A 5-year migration had to finish by 2023, because 12-year secrets encrypted after that are still confidential when the machine arrives — finishing as it arrives protects nothing already sent. Z 2035 is the Hub-selected planning year within its site-set 2030–2041 scenario range. The cited one expert survey reports probabilities by horizon, not this midpoint; regulatory migration deadlines are a separate input, not arrival forecasts.",
        },
        gridTitle: 'What the workspace gives you',
        gridSub: 'The estimate and its dissent',
        gridCards: [
          {
            title: 'Scenarios, not a single date',
            body: 'The CRQC Scenario Planner models cryptographically relevant quantum computer arrival scenarios and what each one implies for your own horizon.',
            href: '/business/tools/crqc-scenario',
          },
          {
            title: 'The threat data, with its sources',
            body: 'Threat Economics, the CRQC Capability Watch and the Z-estimate, each figure carrying the sources behind it.',
            href: '/threats',
          },
          {
            title: 'Patents are evidence of work, not of talk',
            body: 'A patent filing predates the press release — checking who has actually filed is one more way to tell real progress from marketing, on a topic full of both.',
            href: '/patents',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Learning path: available, never pushed.',
        trackNote:
          'This is a reference shelf, not a curriculum — browse at your own pace, nothing here is sequenced for you.',
        trackChips: [
          'PQC 101',
          'Research quantum impact',
          'Quantum threats',
          'AI attacks on crypto',
          'PQC candidates',
          'Entropy & randomness',
          'SLH-DSA',
          'Hybrid crypto',
          'Crypto agility',
          'Standards bodies',
        ],
        capstoneChip: { label: 'Evidence-Ready' },
      },
    },
    {
      id: 'commandline',
      order: 5,
      chipLabel: 'Take it to a command line',
      chipDescription: 'The same primitives, on a real OpenSSL prompt, with the log exportable.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['pqc-testing-validation', 'entropy-randomness'],
      workshopIds: ['drbg-demo', 'source-combining'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Researcher · a real prompt · keep the log',

        headline: 'Do not stop at our buttons.',
        sub: 'OpenSSL Studio runs the OpenSSL command line in your browser, so you can reproduce many of the primitives in the in-tab labs — key generation, certificates, digests, KEM, LMS and KDF commands — with your own invocation. Labs for KMIP and other application-specific flows are separate tools. Nothing to install.',
        ctaPrimary: 'Open OpenSSL Studio',
        ctaPrimaryHref: '/playground/openssl-studio',
        ctaSecondary: 'See what a generated report contains',
        ctaSecondaryHref: '/report?example=1',
        proofChips: [
          "OpenSSL 4.1.1's own primitives, not asserted",
          'Real PKCS#11 and Rust HSM, compiled to WASM',
          'Log exportable',
          'Drift guards fail the build on silent data change',
        ],
        sideCard: {
          title: 'What you can take elsewhere',
          tone: 'accent' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Primitives', value: "OpenSSL 4.1.1's own ML-KEM and ML-DSA" },
            { label: 'Invocation', value: 'yours, not ours' },
            { label: 'Output', value: 'exportable, diffable' },
          ],
          punchline: 'If it only reproduces behind a button, it does not reproduce.',
          footnote:
            'OpenSSL Studio runs a real OpenSSL build compiled to WASM in your browser — no server executes your commands.',
        },
        gridTitle: 'What the workspace gives you',
        gridSub: 'Instruments you can drive yourself',
        gridCards: [
          {
            title: 'The whole programme, played deep',
            body: 'A full migration run with every phase expanded.',
            href: '/simulation?run=climb-deep',
          },
          {
            title: 'Everything else on the site, by topic',
            body: 'Topic-first navigation rather than role-first.',
            href: '/explore',
          },
          {
            title: 'How this site scores a position',
            body: 'The same question model this site runs on itself, in full — read the scoring logic, not just the score it produces.',
            href: '/assess?mode=comprehensive',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Learning path: available, never pushed.',

        trackChips: [
          'PQC 101',
          'Research quantum impact',
          'Quantum threats',
          'AI attacks on crypto',
          'PQC candidates',
          'Entropy & randomness',
          'SLH-DSA',
          'Hybrid crypto',
          'Crypto agility',
          'Standards bodies',
        ],
        capstoneChip: { label: 'Evidence-Ready' },
      },
    },
    {
      id: 'field',
      order: 6,
      chipLabel: 'Follow it into the field',
      chipDescription: 'Where the algorithms actually show up: sectors, products, regulations.',
      phaseId: 'p7',
      cswp39Zone: 'migration',
      moduleIds: ['emv-payment-pqc', 'ot-pqc', 'aerospace-pqc'],
      workshopIds: ['suci-flow'],
      businessToolIds: ['supply-chain-matrix'],
      board: {
        heroEyebrow: 'Researcher · from the paper to the product',

        headline: 'Follow the algorithm out of the paper.',
        sub: 'ML-KEM adopted in online checkout and digital banking channels, ML-DSA and SLH-DSA adopted across HSM and KMIP interfaces, and nothing at all in EMV card authentication — three sectors, three different stages. Which has adopted what, in which product and under which regulation, with the evidence attached rather than the announcement.',
        ctaPrimary: 'See what has actually shipped',
        ctaPrimaryHref: '/migrate?tab=replace',
        ctaSecondary: 'Map the supply chain',
        ctaSecondaryHref: '/business/tools/supply-chain-matrix',
        proofChips: [
          'Inspect each catalogue entry’s evidence and status',
          "Every product claim links to the vendor's own source",
          'Authoritative / Core / Supporting / Contextual source tiers',
        ],
        sideCard: {
          title: 'Adoption is uneven',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Furthest along', value: 'network and web protocols' },
            { label: 'Slowest', value: 'firmware and long-lived devices' },
            { label: 'Hardest to verify', value: 'embedded and OT' },
          ],
          punchline: 'The gap between selected and deployed is where the research is.',
          footnote:
            'Open the product’s recorded evidence where available. Check its publisher, version and capability scope; a missing source remains a question to investigate.',
        },
        gridTitle: 'Where the evidence lives',
        gridSub: 'Deployment, with its evidence',
        gridCards: [
          {
            title: 'Which sectors use which mechanisms',
            body: 'The industry landscape — 23 sectors, the crypto each use case actually relies on, and the standards behind them.',
            href: '/algorithms?tab=landscape',
          },
          {
            title: 'The regulation each sector answers to',
            body: 'The compliance pillar, by country, industry and enforcement body.',
            href: '/compliance?tab=compliance',
          },
          {
            title: 'The gap between selected and deployed is the research',
            body: 'The first NIST post-quantum standards (FIPS 203, 204 and 205) are final; other algorithms and protocol profiles are still being standardised. Which sectors have actually shipped them, and which cannot, is the open question worth your time.',
            href: '/business?zone=migration',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Learning path: available, never pushed.',

        trackChips: [
          'PQC 101',
          'Research quantum impact',
          'Quantum threats',
          'AI attacks on crypto',
          'PQC candidates',
          'Entropy & randomness',
          'SLH-DSA',
          'Hybrid crypto',
          'Crypto agility',
          'Standards bodies',
        ],
        capstoneChip: { label: 'Evidence-Ready' },
      },
    },
  ],
  'cert-engineer': [
    {
      id: 'testing',
      order: 1,
      chipLabel: 'Test the algorithms',
      chipDescription:
        'Reference vectors and known-answer tests, with the evidence class on every result.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['acvp-lab-workflow', 'pqc-testing-validation'],
      workshopIds: [],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Certification & validation · vectors · evidence class',

        headline: 'Run the vectors before the lab does.',
        sub: 'Reference vectors and known-answer tests run in this browser against a PKCS#11 engine you pick — C++, Rust, or both in parity — with the evidence class stated on every result. Evidence for that test on that build, not a certificate.',
        ctaPrimary: 'Open the validation workbench',
        ctaPrimaryHref: '/playground/hsm?tab=build&dtab=acvp&engine=dual',
        ctaSecondary: 'Start with certification fundamentals',
        ctaSecondaryHref: '/learn/crypto-product-certification',
        proofChips: [
          'Evidence class on every result, never merged',
          'Not an ACVTS verdict or a CAVP certificate',
        ],
        sideCard: {
          title: 'What a pass here is evidence of',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'A pass covers', value: 'that test, parameters, build and target' },
            { label: 'It is not', value: 'an ACVTS verdict or a CAVP/CMVP certificate' },
            { label: 'Engines', value: 'C++, Rust, or dual parity' },
          ],
          punchline: 'State a result at the level it reached, and no higher.',
          footnote:
            'Worded from the validation disclaimer that every result and export on this site carries. The engines are the two PKCS#11 builds the HSM playground runs.',
        },
        gridTitle: 'Where the evidence goes next',
        gridSub: 'From one passing row to a coverage claim you can defend',
        gridCards: [
          {
            title: 'See the coverage, and the gaps',
            body: "The coverage matrix sets each engine's advertised PKCS#11 capabilities against the tests registered for them, and names the open gaps rather than hiding them.",
            href: '/algorithms?tab=validation&section=coverage',
          },
          {
            title: 'Reproduce it outside the workbench',
            body: 'OpenSSL Studio runs a real OpenSSL build compiled to WASM in your browser — the same primitives through a different implementation, invoked your way.',
            href: '/playground/openssl-studio',
          },
          {
            title: 'Review the correction history',
            body: 'The revisions page shows what changed, why it changed, and which evidence supports the correction — useful context before repeating or escalating a finding.',
            href: '/revisions',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Learning path: certification fundamentals, FIPS 140-3, the ACVP lab workflow, entropy, then Common Criteria / EUCC and PCI (8 hours 56 minutes of essentials, not the full 23¼ hours).',
        trackNote:
          'Seven essentials against the full 21-module path plus the quiz, 1389 minutes in all. The path also inserts hands-on actions like Run Validation Tests, Check Certificate Records and Browse Migration Workbench, with checkpoint quizzes between the lessons.',
        trackChips: [
          'Quantum impact on certification',
          'AI attacks on crypto',
          'Product certification',
          'FIPS 140-3',
          'ACVP lab workflow',
          'Entropy',
          'CC criteria and EUCC scheme rules',
        ],
        capstoneChip: { label: 'Lab-Ready' },
      },
    },
    {
      id: 'entropy',
      order: 2,
      chipLabel: 'Test the entropy source',
      chipDescription: 'Health tests on raw samples, reported apart from the statistics.',
      phaseId: 'verify-close',
      cswp39Zone: 'risk-management',
      moduleIds: ['entropy-randomness'],
      workshopIds: ['entropy-test'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Certification & validation · noise source · health tests',

        headline: 'Test the noise source, not just the output.',
        sub: 'Run the repetition-count and adaptive-proportion health tests on raw samples, next to the statistical checks, each reported as its own group. No entropy estimate is made here, and none is claimed.',
        ctaPrimary: 'Run the entropy tests',
        ctaPrimaryHref: '/playground/entropy-test',
        ctaSecondary: 'Learn the entropy track',
        ctaSecondaryHref: '/learn/entropy-randomness',
        proofChips: [
          'Health tests reported apart from the statistics',
          'No entropy estimate claimed',
        ],
        sideCard: {
          title: 'What this run does and does not do',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Health tests', value: 'repetition count, adaptive proportion' },
            { label: 'Statistical checks', value: 'monobit, runs, chi-squared' },
            { label: 'Entropy estimate', value: 'not made here' },
          ],
          punchline: 'Passing health tests is not an entropy assessment.',
          footnote:
            "Read from the Entropy Testing workshop itself: its estimator group is labelled as not run, and it points to NIST's own assessment tool for the estimate.",
        },
        gridTitle: 'Around the noise source',
        gridSub: 'Where entropy sits on the way to a certificate',
        gridCards: [
          {
            title: 'See the entropy source certificates',
            body: "The certification records list NIST's entropy source validations. An entropy source certificate validates a noise source, not a module or an algorithm.",
            href: '/compliance?tab=records&rtab=esv',
          },
          {
            title: 'Not sure this is the board you need?',
            body: 'Every topic on this site, organised for someone who has not decided where to start.',
            href: '/explore',
          },
          {
            title: 'Read the documents behind the tests',
            body: "The library searched for entropy: NIST's random-bit-generation and entropy-source documents, next to published failures such as the Debian predictable-RNG advisory.",
            href: '/library?q=entropy',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 8 hours 56 minutes of essentials, not the full 23¼ hours.',

        trackChips: [
          'Quantum impact on certification',
          'AI attacks on crypto',
          'Product certification',
          'FIPS 140-3',
          'ACVP lab workflow',
          'Entropy',
          'CC criteria and EUCC scheme rules',
        ],
        capstoneChip: { label: 'Lab-Ready' },
      },
    },
    {
      id: 'module',
      order: 3,
      chipLabel: 'Test the module interface',
      chipDescription: 'PKCS#11 conformance cases against a real engine, not a validation claim.',
      phaseId: 'p6',
      cswp39Zone: 'mitigation',
      moduleIds: [
        'hsm-pqc',
        'fips-140-3-certification',
        'cert-quantum-impact',
        'pqc-implementation-security',
      ],
      workshopIds: [],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Certification & validation · PKCS#11 · conformance',

        headline: 'Test the module through its own interface.',
        sub: "Replay the OASIS PKCS#11 v3.2 profile cases and mechanism probes against the playground's PKCS#11 engines, compiled to WebAssembly. Conformance evidence for that build — not a module validation.",
        ctaPrimary: 'Run the conformance suite',
        ctaPrimaryHref: '/playground/hsm?tab=build&dtab=conformance',
        ctaSecondary: 'Learn HSMs and PQC',
        ctaSecondaryHref: '/learn/hsm-pqc',
        proofChips: [
          'OASIS profile cases replayed in the browser',
          'Conformance evidence, not a module validation',
        ],
        sideCard: {
          title: 'What adding PQC touches in a module',
          tone: 'accent' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Module specification', value: 'new approved security functions' },
            { label: 'SSP management', value: 'new key types and seeds' },
            { label: 'Services', value: 'new approved services and their indicator' },
            { label: 'Self-tests', value: 'the IG tests for each PQC algorithm' },
          ],
          punchline: 'Adding a PQC algorithm is a security-relevant change, not a patch note.',
          footnote:
            'From the FIPS 140-3 Certification module, which takes these four areas from the change categories in the CMVP Management Manual and the self-tests the Implementation Guidance names.',
        },
        gridTitle: 'Around the boundary',
        gridSub: 'What gets looked at besides the algorithms',
        gridCards: [
          {
            title: 'See the dates that bind certification',
            body: 'The Timeline lists government milestones and mandates — the transition dates and national programmes a certified product has to be ready for — with the source for each.',
            href: '/timeline',
          },
          {
            title: 'If you also own a migration',
            body: 'The full assessment, scored from your own answers rather than a sample estate — for the organisation around the module, not the module itself.',
            href: '/assess?mode=comprehensive',
          },
          {
            title: 'Record what the product carries',
            body: "The Command Center's assets zone holds the CBOM and crypto-registry tools — a record of the algorithms, libraries and keys a product actually ships.",
            href: '/business?zone=assets',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 8 hours 56 minutes of essentials, not the full 23¼ hours.',

        trackChips: [
          'Quantum impact on certification',
          'AI attacks on crypto',
          'Product certification',
          'FIPS 140-3',
          'ACVP lab workflow',
          'Entropy',
          'CC criteria and EUCC scheme rules',
        ],
        capstoneChip: { label: 'Lab-Ready' },
      },
    },
    {
      id: 'stages',
      order: 4,
      chipLabel: 'Know the certificate stage',
      chipDescription: 'CAVP, in process, certified — three stages, never merged.',
      phaseId: 'p7',
      cswp39Zone: 'governance',
      moduleIds: [
        'fips-140-3-certification',
        'cc-eucc-certification',
        'crypto-product-certification',
      ],
      workshopIds: [],
      businessToolIds: ['vendor-scorecard'],
      board: {
        heroEyebrow: 'Certification & validation · CAVP → in process → certificate',

        headline: 'Algorithm validation is the prerequisite, not the certificate.',
        sub: 'The FIPS 140-3 records distinguish algorithm validation, modules in process and module certificates. Product certificates based on Common Criteria belong to a separate evaluation context: identify the issuing scheme, including EUCC where applicable. Do not read FIPS stages as stages of a CC or EUCC evaluation.',
        ctaPrimary: 'Open the certification records',
        ctaPrimaryHref: '/compliance?tab=records',
        ctaSecondary: "See the migration programme's closure gate",
        ctaSecondaryHref: '/simulation?phase=verify-close',
        proofChips: ['CAVP is never counted as certified', 'A published snapshot, not a live feed'],
        sideCard: {
          title: 'The FIPS 140-3 track, as recorded',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Prerequisite met', value: 'PQC algorithms CAVP-validated' },
            {
              label: 'In progress',
              value:
                'counted when NIST lists it (IUT / MIP); listing is voluntary, so the lists may omit modules',
            },
            { label: 'Certified', value: 'a FIPS 140-3 certificate covers the PQC' },
          ],
          punchline: 'A CAVP number on a datasheet is not a module certificate.',
          footnote:
            'Stage definitions as the certification records and the product catalogue apply them. Certificate data is a published snapshot, not a live feed; the records table shows when each source list was retrieved. Entropy source certificates validate a noise source and are kept apart from these stages.',
        },
        gridTitle: 'Where the stage shows up',
        gridSub: 'The same stages, seen from the other side of the table',
        gridCards: [
          {
            title: 'See the stage on a product',
            body: 'Open a catalogued product and its detail names the stage — CAVP-validated, listed by NIST as in process, or certified — and flags PQC that is CAVP-validated but outside the module certificate.',
            href: '/migrate?tab=replace',
          },
          {
            title: 'See how a buyer scores it',
            body: 'The vendor scorecard rates FIPS 140-3 validation next to algorithm support, crypto agility and a published roadmap — the side of the table a certificate lands on.',
            href: '/business/tools/vendor-scorecard',
          },
          {
            title: 'See an example report',
            body: "A complete worked example report, opened without running an assessment first — the format a customer's own assessment on this site produces.",
            href: '/report?example=1',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 8 hours 56 minutes of essentials, not the full 23¼ hours.',

        trackChips: [
          'Quantum impact on certification',
          'AI attacks on crypto',
          'Product certification',
          'FIPS 140-3',
          'ACVP lab workflow',
          'Entropy',
          'CC criteria and EUCC scheme rules',
        ],
        capstoneChip: { label: 'Lab-Ready' },
      },
    },
    {
      id: 'hardware',
      order: 5,
      chipLabel: 'Sign firmware, then accelerate',
      chipDescription: 'PQC on the boot chain and in silicon, with the sizes it costs.',
      phaseId: 'p6',
      cswp39Zone: 'mitigation',
      moduleIds: ['secure-boot-pqc', 'pqc-hw-acceleration'],
      workshopIds: ['firmware-signing'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'Certification & validation · firmware · hardware',

        headline: 'Put a PQC signature on the boot chain, and see what it costs.',
        sub: 'Sign and verify a firmware image with ML-DSA or SLH-DSA beside a classical signature, and compare the sizes. Then see where the cycles go when the same algorithms move into hardware.',
        ctaPrimary: 'Sign a firmware image',
        ctaPrimaryHref: '/playground/firmware-signing',
        ctaSecondary: 'Learn secure boot and PQC',
        ctaSecondaryHref: '/learn/secure-boot-pqc',
        proofChips: ['Signature sizes read from FIPS 204', 'Classical and PQC signed side by side'],
        sideCard: {
          title: 'What a firmware signature costs',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'ML-DSA-44 signature', value: '2,420 B' },
            { label: 'ML-DSA-65 signature', value: '3,309 B' },
            { label: 'ML-DSA-87 signature', value: '4,627 B' },
          ],
          punchline: 'The verifier has to fit the signature it checks.',
          footnote:
            'Signature sizes are read from the algorithm registry, which takes them from FIPS 204.',
        },
        gridTitle: 'Hardware, end to end',
        gridSub: 'From the boot chain to the silicon',
        gridCards: [
          {
            title: "Check the implementation's patent context",
            body: 'The patents corpus links claims to particular PQC techniques so you can identify research and licensing questions before product or lab review. It is research context, not legal advice.',
            href: '/patents',
          },
          {
            title: 'Meet the standards community',
            body: 'Browse people working on standards, validation, implementations and migration, with source-backed profiles and consent-based listings.',
            href: '/leaders',
          },
          {
            title: 'Why the question is being asked',
            body: 'The threat landscape: the CRQC capability watch and the expert survey behind it, with the source behind each figure.',
            href: '/threats',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle:
          'Then, the background: 8 hours 56 minutes of essentials, not the full 23¼ hours.',

        trackChips: [
          'Quantum impact on certification',
          'AI attacks on crypto',
          'Product certification',
          'FIPS 140-3',
          'ACVP lab workflow',
          'Entropy',
          'CC criteria and EUCC scheme rules',
        ],
        capstoneChip: { label: 'Lab-Ready' },
      },
    },
  ],
  curious: [
    {
      id: 'short',
      order: 1,
      chipLabel: 'The 30-second version',
      chipDescription: 'The one idea worth leaving with, and nothing else.',
      phaseId: '',
      cswp39Zone: '',
      moduleIds: ['pqc-101'],
      workshopIds: [],
      businessToolIds: ['cost-of-inaction'],
      board: {
        heroEyebrow: 'No background needed · about 30 seconds · nothing to install',

        headline: 'Thirty seconds, then decide.',
        sub: 'Someone can record encrypted traffic today and open it years later, once the right computer exists. That is the whole argument. Everything else is detail.',
        ctaPrimary: 'Take the guided path',
        ctaPrimaryHref: '/learn',
        ctaSecondary: 'The cost of waiting',
        ctaSecondaryHref: '/business/tools/cost-of-inaction',
        proofChips: ['Plain English by default', 'Nothing to install'],
        sideCard: {
          title: 'The one idea',
          tone: 'bad' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Recorded today', value: 'opened later' },
            { label: 'Nothing you do now', value: 'un-records it' },
            { label: 'So the fix', value: 'change the lock before then' },
          ],
          punchline: 'Harvest now, decrypt later.',
          footnote:
            'An illustrative framing of the harvest-now-decrypt-later argument. The dates it depends on are on the timeline, with sources.',
        },
        gridTitle: 'Where you can go next',
        gridSub: 'Optional — every page is open',
        gridCards: [
          {
            title: 'A suggested path',
            body: 'The learning path is a single route through post-quantum cryptography, ordered for whichever role you pick.',
            href: '/learn',
          },
          {
            title: 'What waiting actually costs',
            body: 'The Cost of Inaction Analyzer models the discounted cost of delaying — breach exposure and harvest-now-decrypt-later residual among them. It opens with worked defaults, and gets sharper once you have answered the assessment.',
            href: '/business/tools/cost-of-inaction',
          },
          {
            title: 'Thirty seconds was the point',
            body: 'If you stop here you already have the argument. Everything above is optional detail.',
            href: '/explore',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Start anywhere. Every page is open.',
        trackNote:
          'The guided path suggests an order; the optional capstone quiz opens after its Essentials. Pick what looks interesting and stop when you have had enough.',
        trackChips: ['PQC 101', 'Quantum threats', 'AI attacks on crypto', 'Talking about PQC'],
        capstoneChip: { label: 'PQC Foundations' },
      },
    },
    {
      id: 'break',
      order: 2,
      chipLabel: 'Watch it break',
      chipDescription:
        'See quantum and AI-assisted attacks break classical cryptography, in this tab.',
      phaseId: '',
      cswp39Zone: '',
      moduleIds: ['pqc-101', 'quantum-threats', 'ai-crypto-attacks'],
      workshopIds: ['tls-simulator'],
      businessToolIds: ['breach-simulator'],
      board: {
        heroEyebrow: 'No background needed · about 6 minutes · nothing to install',

        headline: 'What actually breaks, and when.',
        sub: 'The padlock in your browser relies on maths a large enough quantum computer could undo. Watch a real handshake run in this tab and a modelled attack scenario, then decide how much further you want to go. The quantum break itself is explained here, not carried out by your browser.',
        ctaPrimary: 'Watch a real handshake',
        ctaPrimaryHref: '/playground/tls-simulator',
        ctaSecondary: 'See what a breach costs',
        ctaSecondaryHref: '/business/tools/breach-simulator',
        proofChips: ['Real cryptography, running here', 'Plain English by default'],
        sideCard: {
          title: 'The bit that surprises people',
          tone: 'bad' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Encrypted data captured today', value: 'still readable later' },
            { label: 'If it must stay secret for', value: '12 years' },
            { label: 'We plan for a machine around', value: '2035 (2030–2041)' },
          ],
          punchline: 'The deadline already passed for some data.',
          footnote:
            'Harvest now, decrypt later. That is the whole argument, and it is the one idea worth leaving with even if you read nothing else.',
        },
        gridTitle: 'Where you can go next',
        gridSub: 'Optional, none of it locked',
        gridCards: [
          {
            title: 'A real connection, in this tab',
            body: 'The TLS 1.3 simulator runs an actual handshake — the same negotiation your browser does for the padlock — so you can see which part a quantum attack would target. The attack itself is explained, not run.',
            href: '/playground/tls-simulator',
          },
          {
            title: 'Try the actual command line',
            body: 'Nothing to install — OpenSSL, one of the most widely used TLS libraries, running in a tab, if you want to go past what the simulator shows.',
            href: '/playground/openssl-studio',
          },
          {
            title: 'Watch a modelled failure, not just a success',
            body: 'The simulator above shows a handshake succeeding. This is the other half — a modelled downgrade attack that pushes a connection back to classical crypto, and what your connection does about it.',
            href: '/learn/tls-basics?tab=workshop&step=4',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Four modules, about 135 minutes.',
        trackNote:
          'Take one module at a time and stop whenever you like — your progress is saved between visits.',
        trackChips: ['PQC 101', 'Quantum threats', 'AI attacks on crypto', 'Talking about PQC'],
        capstoneChip: { label: 'PQC Foundations' },
      },
    },
    {
      id: 'mylife',
      order: 3,
      chipLabel: 'Where this touches me',
      chipDescription: 'Your payments, your ID, your medical records.',
      phaseId: '',
      cswp39Zone: '',
      moduleIds: ['digital-assets', 'digital-id', 'healthcare-pqc'],
      workshopIds: ['digital-id', 'bitcoin-flow'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'No background needed · about 6 minutes · nothing to install',

        headline: 'Where this actually touches you.',
        sub: 'The money you move, the ID in your phone and your medical records all lean on the same maths. Here is what changes for each, and which one cannot wait.',
        ctaPrimary: 'Walk through a digital ID wallet',
        ctaPrimaryHref: '/playground/digital-id',
        ctaSecondary: 'Follow a Bitcoin transaction',
        ctaSecondaryHref: '/playground/bitcoin-flow',
        proofChips: ['Real cryptography, running here', 'Plain English by default'],
        sideCard: {
          title: 'Three things it touches',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Payments', value: 'the card in your pocket' },
            { label: 'Identity', value: 'the ID in your phone' },
            { label: 'Health records', value: 'kept for decades' },
          ],
          punchline: 'Long-lived data is the part that cannot wait.',
          footnote:
            'Illustrative examples chosen because their data outlives the lock protecting it. The underlying standards for each are in the library.',
        },
        gridTitle: 'Where you can go next',
        gridSub: 'Three doors, all optional',
        gridCards: [
          {
            title: 'The ID in your phone',
            body: 'Set up a digital ID in your phone — issuance, proving who you are to a stranger app, and the wallet that holds it.',
            href: '/playground/digital-id',
          },
          {
            title: 'Where the health-records case comes from',
            body: 'Use the plain-language library to examine long-lived confidentiality, including medical records, and the reasons for early migration planning.',
            href: '/library?purpose=education',
          },
          {
            title: 'The one that cannot wait',
            body: 'Medical records outlive the lock protecting them by decades — the clearest case for encrypting today. Identity and money are where you can watch the change happen right now, in the two doors on the left.',
            href: '/learn/healthcare-pqc',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Start anywhere. Every page is open.',
        trackNote:
          'The guided path suggests an order; the optional capstone quiz opens after its Essentials. Pick what looks interesting and stop when you have had enough.',
        trackChips: ['PQC 101', 'Quantum threats', 'AI attacks on crypto', 'Talking about PQC'],
        capstoneChip: { label: 'PQC Foundations' },
      },
    },
    {
      id: 'anyone',
      order: 4,
      chipLabel: 'Is anyone fixing it?',
      chipDescription: 'Governments, companies, and the people actually doing the work.',
      phaseId: '',
      cswp39Zone: '',
      moduleIds: ['compliance-strategy', 'standards-bodies'],
      workshopIds: ['qrng-demo'],
      businessToolIds: [],
      board: {
        heroEyebrow: 'No background needed · about 5 minutes · nothing to install',

        headline: 'Somebody is already on this.',
        sub: 'This is not a warning nobody acted on. Governments have put dates in writing, standards bodies have published the replacements, and there are named people who spent a decade building them. Here they are.',
        ctaPrimary: 'See what governments have committed to',
        ctaPrimaryHref: '/timeline',
        ctaSecondary: 'Meet the people doing the work',
        ctaSecondaryHref: '/leaders',
        proofChips: ['Plain English by default', 'Sources listed on every page'],
        sideCard: {
          title: 'Where it already stands',
          tone: 'info' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'sourced' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            {
              label: 'Replacements',
              value: 'published, not proposed',
              source: '/library?ref=FIPS%20203',
            },
            {
              label: 'Deadlines',
              value: 'binding policy in several countries',
              source: '/library?ref=NSA%20CNSA%202.0%20FAQ',
            },
            { label: 'People working on it', value: 'named, with their work', source: '/leaders' },
          ],
          punchline: 'The fix exists. Fitting it everywhere is the slow part.',
          footnote:
            "Most people listed are tied to a paper, standard or patent in this site's own library; the rest link to a public record of their work.",
        },
        gridTitle: 'Where you can go next',
        gridSub: 'Optional, none of it locked',
        gridCards: [
          {
            title: 'The rules countries have written',
            body: 'Who writes the rules, and when the first deadlines land.',
            href: '/compliance?tab=foryou',
          },
          {
            title: 'Who is actually doing it, not just talking',
            body: 'Explore the catalogue’s recorded availability claims and their evidence. Distinguish vendor announcements, implementation availability and independently established deployment.',
            href: '/migrate',
          },
          {
            title: 'The fix exists. Fitting it everywhere is the slow part',
            body: 'This is not a problem waiting on a discovery. It is waiting on millions of systems being changed one at a time.',
            href: '/learn/standards-bodies',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Start anywhere. Every page is open.',

        trackChips: ['PQC 101', 'Quantum threats', 'AI attacks on crypto', 'Talking about PQC'],
        capstoneChip: { label: 'PQC Foundations' },
      },
    },
    {
      id: 'whattake',
      order: 5,
      chipLabel: 'What would fixing it take?',
      chipDescription: 'Watch an organisation actually do it, start to finish.',
      phaseId: '',
      cswp39Zone: '',
      moduleIds: ['migration-program', 'crypto-agility'],
      workshopIds: [],
      businessToolIds: ['initial-scoping'],
      board: {
        heroEyebrow: 'No background needed · a guided run · nothing to install',

        headline: 'Watch someone actually do it.',
        sub: 'Not the theory — an organisation working through it, from “the board asked a question” to “we can prove it is done”. Watch it once and you will know why people say this takes years.',
        ctaPrimary: 'Watch a migration happen',
        ctaPrimaryHref: '/simulation?run=exec',
        ctaSecondary: 'See the kind of plan a real migration starts with',
        ctaSecondaryHref: '/business/tools/initial-scoping',
        proofChips: [
          'Deterministic run — same seed, same outcome',
          'Plain English by default',
          'Nothing to install',
        ],
        sideCard: {
          title: 'Why it takes years',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: 'Finding the crypto', value: 'often the longest phase' },
            { label: 'Changing it', value: 'can be the quicker part' },
            { label: 'Proving it changed', value: 'the part people skip' },
          ],
          punchline: 'For many organisations the hard problem is inventory, not cryptography.',
          footnote:
            "The run follows an illustrative organisation — the phases are the published framework's, the numbers are not yours.",
        },
        gridTitle: 'Where you can go next',
        gridSub: 'Three doors, all optional',
        gridCards: [
          {
            title: 'What would actually get replaced',
            body: 'The products people run, and how PQC-ready each one is.',
            href: '/migrate',
          },
          {
            title: 'The tools people use to do it',
            body: 'Thirty-seven working tools, one per job in a real migration — open any of them and see what it actually produces.',
            href: '/business/tools',
          },
          {
            title: 'For many organisations the hard problem is inventory, not cryptography',
            body: 'Swapping an algorithm in one place can be quick. Finding every place your organisation uses one is often the part that takes years, and what dominates the effort differs from one organisation to the next.',
            href: '/report?example=1',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Start anywhere. Every page is open.',

        trackChips: ['PQC 101', 'Quantum threats', 'AI attacks on crypto', 'Talking about PQC'],
        capstoneChip: { label: 'PQC Foundations' },
      },
    },
    {
      id: 'atwork',
      order: 6,
      chipLabel: 'I talk about it at work',
      chipDescription: 'What you can say today, which dates are real, and which words to avoid.',
      phaseId: '',
      cswp39Zone: '',
      moduleIds: ['talking-about-pqc', 'compliance-strategy'],
      workshopIds: [],
      businessToolIds: [],
      board: {
        heroEyebrow: 'No background needed · nothing to install',

        headline: 'Talk about it without overclaiming.',
        sub: 'Customers are starting to ask about quantum. Here is what you can say today, which dates are real and whose they are, and which words do not hold up — each linked to the record behind it.',
        ctaPrimary: 'Learn what you can say',
        ctaPrimaryHref: '/learn/talking-about-pqc',
        ctaSecondary: "What we know, and what we don't",
        ctaSecondaryHref: '/threats',
        proofChips: [
          'Plain English by default',
          'Sources listed on every page',
          'Nothing to install',
        ],
        sideCard: {
          title: 'Three phrases to check',
          tone: 'warn' as 'bad' | 'warn' | 'info' | 'accent',
          provenance: 'guidance' as 'sourced' | 'illustrative' | 'guidance',
          rows: [
            { label: '“Quantum-proof”', value: 'no standard uses it' },
            { label: '“FIPS validated”', value: 'only with a certificate number' },
            { label: '“Hybrid”', value: 'two algorithms together, not a halfway step' },
          ],
          punchline: 'Say what the record shows, and link to it.',
          footnote:
            'Guidance drawn from how this site labels certificates and deadlines. It is not legal advice.',
        },
        gridTitle: 'Where you can go next',
        gridSub: 'Optional, none of it locked',
        gridCards: [
          {
            title: 'The names you will quote',
            body: 'ML-KEM, ML-DSA and SLH-DSA: what each one replaces, and where each stands.',
            href: '/algorithms?tab=transition&highlight=ML-KEM-768',
          },
          {
            title: "The questions a customer's team will face",
            body: 'Six plain questions and a rough position. About 3 minutes.',
            href: '/assess?mode=quick',
          },
          {
            title: 'Corrections in public build trust',
            body: 'When this site gets something wrong, it logs the correction where anyone can see it instead of quietly fixing it. Hold your own claims to the same standard.',
            href: '/revisions',
          },
        ] as [
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
          { title: string; body: string; href?: string },
        ],
        trackTitle: 'Start anywhere. Every page is open.',

        trackChips: ['PQC 101', 'Quantum threats', 'AI attacks on crypto', 'Talking about PQC'],
        capstoneChip: { label: 'PQC Foundations' },
      },
    },
  ],
}

/**
 * The board a role opens on — its order-1 variant.
 *
 * Kept as a distinct export so every existing consumer
 * (PersonaBoardView, CuriousMobileBoard, ResearcherFieldWatchCard, the drift
 * guards) keeps working unchanged against "the role's board", and only code
 * that genuinely cares about variants reaches for the map above.
 */
export const PERSONA_JOURNEY_BOARD: Record<PersonaId, PersonaJourneyBoard> = Object.fromEntries(
  Object.entries(PERSONA_JOURNEY_BOARD_VARIANTS).map(([role, variants]) => [
    role,
    variants[0].board,
  ])
) as Record<PersonaId, PersonaJourneyBoard>
