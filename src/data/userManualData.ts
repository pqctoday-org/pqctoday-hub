// SPDX-License-Identifier: AGPL-3.0-only

export type PageId =
  | 'home'
  | 'world'
  | 'timeline'
  | 'algorithms'
  | 'library'
  | 'ai'
  | 'quantum'
  | 'playground'
  | 'openssl-studio'
  | 'threats'
  | 'leaders'
  | 'patents'
  | 'compliance'
  | 'migrate'
  | 'assess'
  | 'report'
  | 'business-center'
  | 'learn'
  | 'navigate'
  | 'explore'
  | 'revisions'
  | 'about'
  | 'faq'
  | 'changelog'
  | 'simulation'

export interface ManualSection {
  heading: string
  body: string
}

export interface ManualLink {
  label: string
  to: string
}

export interface PageManual {
  title: string
  summary: string
  sections: ManualSection[]
  tips?: string[]
  /** Related Hub routes shown at the bottom of the guide for one-click navigation. */
  relatedLinks?: ManualLink[]
}

export const pageManuals: Record<PageId, PageManual> = {
  home: {
    title: 'PQC Today Home',
    summary:
      'Start your post-quantum cryptography journey by picking a role, reviewing your learning progress and score card, and jumping into the Hub catalogues, tools, or Risk Assessment.',
    sections: [
      {
        heading: 'Pick Your Role & Scope',
        body: 'Select your role, region, and industry from the top bar so the Hub highlights the most relevant modules, deadlines, threats, and standards for your responsibilities. You can switch roles at any time without losing saved progress.',
      },
      {
        heading: 'At a Glance & Progress',
        body: 'The Home overview surfaces live counts across the Hub catalogues, your current learning progress and badge collection, and direct links to continue where you left off. Progress is stored locally in this browser and can be exported or restored via Backup & Restore.',
      },
      {
        heading: 'Where to Go Next',
        body: 'Use Learn for structured courses and workshops, Assess for a guided risk priority model, Playground and OpenSSL Studio for hands-on browser cryptography, or Explore and World to survey the Hub visually.',
      },
    ],
    tips: [
      'Choose a role first so every catalogue and journey starts tailored to the decisions you need to make.',
      'Use Backup & Restore to save a local copy of your progress before switching browsers or devices.',
    ],
    relatedLinks: [
      { label: 'Explore the Hub', to: '/explore' },
      { label: 'Learning Center', to: '/learn' },
      { label: 'Risk Assessment', to: '/assess' },
      { label: 'World Globe', to: '/world' },
    ],
  },

  world: {
    title: 'World: City & Globe',
    summary:
      'See how cryptography protects everyday life and global infrastructure — across an interactive Austin-to-Texas-Coast miniature City of 24 places and a 3D Globe of verified infrastructure sites, routes, and national PQC presence.',
    sections: [
      {
        heading: 'City View: Everyday Life & Shared Trust',
        body: 'The City places all 23 Industry Landscape sectors plus the 8-role PQC Today tower across an Austin-to-Gulf miniature (UT & Capitol to the north, Downtown along Congress Avenue, Lady Bird Lake crossed by the MoPac, Congress Ave, and I-35 bridges, South Congress, Austin-Bergstrom Airport, and the Gulf Coast port and launch pad). Select any building to inspect what cryptography protects there — tagged as Service, Long-lived records, Hardware / ID, or Policy — along with its protocols, classical mechanisms, PQC replacements, certifications, dependencies, and role-specific decision takeaways.',
      },
      {
        heading: 'Break Modes, Quantum Focus & Critical Threats Tour',
        body: 'Use the top mode switch to compare Protected, Quantum breaks it, and AI-assisted attack views. In Quantum mode, filter by Decrypt later (harvest-now-decrypt-later confidentiality risk), Forge later (signature and root-of-trust forgery risk), or Places with post-quantum services. Launch Tour the critical threats from Map controls to glide stop-by-stop across the Critical attacks of the Threats page that a story can show (the last card names any it leaves out), or open five-step illustrated picture stories (Works → Break → Gain → Impact → Fix) tied to real Hub records.',
      },
      {
        heading: 'Globe View: Infrastructure Layers & Country Presence',
        body: 'Switch to Globe to inspect real-world infrastructure pins and corridors (submarine cables, HSM sites, PKI authorities, chip fabs, quantum hardware makers, and AI security labs). The Globe opens with a clean core infrastructure preset and a one-click Show all 61 layers toggle. Click any highlighted jurisdiction — including national drawers, the European Union drawer, or Global & International — to inspect its Timeline milestones, Compliance frameworks, and Leaders, or open any pin to read its verified source quote.',
      },
      {
        heading: 'Phone 2D Atlas, Map, Tour & Sites',
        body: 'On phones, World opens a lightweight zero-WebGL interface with four tabs: Places (illustrated cards with search and role filtering), Map (pan/zoom 2D schematic map with dependency arcs), Tour (interactive mini-map and Critical Threats deck), and Sites (all layers, verified sites, corridors, source quotes, and country switcher). Tap any illustration to enlarge and pinch-zoom.',
      },
      {
        heading: 'Educational Scope & Production Tool Guidance',
        body: 'World scenarios and sample stories teach which cryptographic risks apply to your sector and what capabilities to verify in your own production tools (such as hybrid KEM handshake telemetry, CMVP/CC module scope, or stateful hash-signature counter management). Inspecting a building or map pin does not audit a live deployment; open each card’s What this view establishes & its limits section and linked primary sources before making operational changes.',
      },
    ],
    tips: [
      'Choose your role in the top bar and toggle For your role in Map controls (or Places on mobile) to highlight the buildings and decisions that belong to your responsibilities.',
      'Every deep link (?level=, ?building=, ?usecase=, ?mode=, ?focus=, ?country=, ?site=, ?vendor=, ?layer=) is shareable and works across desktop and mobile.',
      'Prefer a relationship graph over a spatial map? Open Navigate for the 3D knowledge graph.',
    ],
    relatedLinks: [
      { label: 'Threats', to: '/threats' },
      { label: 'Global Timeline', to: '/timeline' },
      { label: 'PQC Algorithms', to: '/algorithms?tab=landscape' },
      { label: 'Knowledge Graph', to: '/navigate' },
    ],
  },

  timeline: {
    title: 'Global Migration Timeline',
    summary:
      'Compare published post-quantum migration records — standards, guidance, policy and deadlines — across countries and international bodies, each linked to its source.',
    sections: [
      {
        heading: 'Region & Country Filters',
        body: 'Use the region dropdown, the At a glance tiles, or the Events by region chart to show Americas, EU (the Europe group, including the UK, Norway and Switzerland), MENA, APAC or Global (international bodies such as the G7, IETF, ITU-T and ETSI). Pick a country to narrow further and to open its Documents panel. Filters are kept in the URL (?region=, ?country=, ?q=) so a filtered view can be shared.',
      },
      {
        heading: 'Gantt Chart',
        body: "Each country has one row per phase type: Discovery, Testing, POC, Migration, Standardization, Guidance, Policy, Regulation, Research or Deadline. Bars are phases with a start and end year; flags are dated milestones, with a number when one year holds several, and a thin line when a milestone states a span. The Organization column names the body behind each row. Click a bar or flag to open that year's record; when a row groups several records, the popover lists them all so each can be opened.",
      },
      {
        heading: 'Search & Quick Filters',
        body: 'Search matches countries, issuing bodies and each record\'s title, description and identifiers (for example "FIPS 203" or "TR-02102"). The phase and type dropdowns narrow the chart (?phase=, ?etype=), and Deadlines (?deadlines=1) shows deadline records only. A deadline that states a range counts at its end year.',
      },
      {
        heading: 'Records, Binding Force & Evidence',
        body: 'A record shows who issued it, its period, how binding the source is (binding, mandatory in scope, official target, recommendation, draft or informational), its HARD/SOFT mandate label where one has been reviewed, its evidence score, its review history, and links to the Library documents and compliance frameworks that cite it. In the Documents panel, switch between Cards and Table (?docview=table). A link to one record is /timeline?event=<record id>; a link to a retired record opens the record that replaced it when the dataset names one.',
      },
      {
        heading: 'Export & Sharing',
        body: 'Export (in the header or the chart toolbar) downloads one CSV row per record in the current view, with its issuer, dates, source, mandate label and binding force. The operations view also offers a calendar (.ics) export of the same records. Years are year-level: a calendar entry marks the year, not a day.',
      },
      {
        heading: 'Endorsements & Flags',
        body: 'Use Endorse or Flag on a country row or a record to send feedback about its accuracy.',
      },
    ],
    tips: [
      'Bookmark a filtered URL to quickly return to a specific region view.',
      'A country-level record does not establish that a milestone applies to your organization; open its source to check scope.',
    ],
    relatedLinks: [
      { label: 'Compliance Frameworks', to: '/compliance' },
      { label: 'PQC Library', to: '/library' },
      { label: 'World Globe', to: '/world' },
    ],
  },

  algorithms: {
    title: 'PQC Algorithms',
    summary:
      'Learn how post-quantum algorithms differ, explore candidate transition paths, inspect evidence, and run scoped implementation checks.',
    sections: [
      {
        heading: 'Transition Tab',
        body: 'Shows candidate migration paths from classical algorithms (RSA, ECDH, ECDSA) to post-quantum algorithms (ML-KEM, ML-DSA, SLH-DSA and others). Each row shows the classical algorithm on the left and a candidate migration path on the right, with region, publication status and transition timing. A row is educational context, not a drop-in replacement or a compliance determination.',
      },
      {
        heading: 'Detailed Comparison Tab',
        body: 'Deep-dive into algorithms in a sortable table covering security levels, key/ciphertext/signature sizes, catalogue estimates, and reviewed use cases. Toggle Browse ↔ Compare mode. Baselines help explain size differences; they are not universal performance rankings. Filter by crypto family, function group, or security level.',
      },
      {
        heading: 'Compare Panel',
        body: 'Select up to 3 algorithms to compare side-by-side. Click the compare icon on algorithm cards to add them to the comparison bar at the bottom of the page. The panel shows a detailed table comparing all properties.',
      },
      {
        heading: 'URL Parameters',
        body: 'Deep link to specific views: ?tab=transition|detailed|support|landscape|validation, ?family=, ?fn=, ?level=, ?region=, ?status= and ?q= to filter, ?quickview=nist-picks|final-nist-standards|none (the older fips-validated value still opens Final NIST standards), ?mode=compare for the Detailed tab, ?section=attacks|kat|coverage for the Validation tab, ?protocol=<id> to open a Protocol Support row, ?industry= for the Landscape tab, ?highlight= to highlight algorithms, ?transition=<row> to open and highlight one Transition Guide row, ?compare= for pre-selected comparisons. On the Protocol Support tab: ?matrixView=detailed, ?matrixQ=, ?matrixStatus=, ?matrixAvailability=, ?matrixSort=key:direction. Use the Share button to copy a link to your current selection.',
      },
    ],
    tips: [
      'Use the Detailed tab filters to quickly narrow down algorithms by security level or standardization status.',
      'The compare panel is great for preparing algorithm selection reports.',
      'Toggle Browse ↔ Compare mode on the Detailed tab, or open the Validation tab for implementation attacks and live KAT tests.',
    ],
    relatedLinks: [
      { label: 'Interactive Playground', to: '/playground' },
      { label: 'PQC Library', to: '/library' },
      { label: 'Migration Workbench', to: '/migrate' },
    ],
  },

  library: {
    title: 'PQC Library',
    summary:
      'Search and browse post-quantum cryptography standards, drafts, RFCs, guidance and research from NIST, IETF, ETSI and other organizations. Each record says what the document is, where it stands in its lifecycle, and links to the official source.',
    sections: [
      {
        heading: 'Where to start',
        body: 'Three purpose doors (Learn, Reference, Plan migration) narrow the catalogue by why you are here. With a role selected, Start here suggests three documents for it, and the New & updated strip lists documents added or revised recently. Companion collections for AI and Quantum live at /ai and /quantum.',
      },
      {
        heading: 'Search & Filters',
        body: 'Type in the search bar to search titles, summaries, reference IDs and tags. The left rail filters by quick view (All, New & updated, Certification starter set, Bookmarked), by categories and by lifecycle status; the toolbar adds organization, geography, sector, trust tier, algorithm family and research topic. Clear active filters or switch roles in the top bar to widen the list.',
      },
      {
        heading: 'View Switch',
        body: 'Switch between Rows (default), Cards, and Table views in the toolbar, or toggle Advanced search. Rows and Cards show document summaries and status chips; Table lists matching documents with sortable columns.',
      },
      {
        heading: 'Document Details',
        body: "Open any document to see its catalogue summary, status and dates, the documents it builds on, earlier revisions, the catalogue's classification tags, the Learn modules that use it, and a direct link to the source.",
      },
      {
        heading: 'Export',
        body: 'Export the filtered list as CSV, or export citations for the filtered list or your bookmarks as BibTeX or CSL-JSON.',
      },
    ],
    tips: [
      'Use ?ref=REFERENCE_ID (or ?open=) to deep-link directly to a document; a retired ID opens the document that replaced it.',
      'URL params: ?purpose=, ?cat=, ?org=, ?geo=, ?sector=, ?tier=, ?algo=, ?topic=, ?lifecycle=, ?cswp39=1, ?q=, ?sort= and ?view=rows|cards|table combine into shareable filtered views.',
      'On other pages, ?spec=REFERENCE_ID opens a document in place without leaving the page.',
    ],
    relatedLinks: [
      { label: 'AI Library', to: '/ai' },
      { label: 'Quantum Library', to: '/quantum' },
      { label: 'PQC Algorithms', to: '/algorithms' },
      { label: 'Compliance Frameworks', to: '/compliance' },
    ],
  },

  ai: {
    title: 'AI in Cybersecurity Library',
    summary:
      'Browse curated standards, guidance, and research on AI security, AI-assisted cyber threats, and how AI intersects with cryptographic modernization.',
    sections: [
      {
        heading: 'At a Glance & Most Recent',
        body: 'Use the At a glance tiles to jump straight to key document groups, and check Most recent for newly added or revised publications.',
      },
      {
        heading: 'Search, Filters & Views',
        body: 'Filter by topic, issuing body, lifecycle status, or keyword, and open any record in the detail viewer to inspect its summary, provenance, related records, and primary source link.',
      },
      {
        heading: 'World Integration',
        body: 'Direct links on the page open World City in AI-assisted attack mode or World Globe filtered to AI security model labs.',
      },
    ],
    tips: [
      'Use the Library side menu in the navigation rail to switch between Crypto, AI, and Quantum collections.',
    ],
    relatedLinks: [
      { label: 'Crypto Library', to: '/library' },
      { label: 'Quantum Library', to: '/quantum' },
      { label: 'World Globe', to: '/world' },
    ],
  },

  quantum: {
    title: 'Quantum Computing & Cryptography Library',
    summary:
      'Track primary papers, roadmaps, and technical reports on quantum hardware milestones, cryptanalytic resource estimates, and quantum cryptography.',
    sections: [
      {
        heading: 'Filtering by Area, Side & Topic',
        body: 'Narrow records by area, side, direction, or topic (?area=, ?side=, ?direction=, ?topic=), or search across titles, summaries, and identifiers.',
      },
      {
        heading: 'At a Glance & Record Details',
        body: 'Use At a glance tiles and Most recent to spot high-signal updates. Select any record to open its full metadata, source provenance, and related Hub links.',
      },
      {
        heading: 'World Integration',
        body: 'Jump directly to World City in Quantum mode or World Globe filtered to quantum computer manufacturers to see how research maps to hardware ecosystems.',
      },
    ],
    tips: [
      'Cross-reference quantum hardware milestones with the Threats page Horizon view to understand cryptanalytic timelines.',
    ],
    relatedLinks: [
      { label: 'Crypto Library', to: '/library' },
      { label: 'AI Library', to: '/ai' },
      { label: 'Threats', to: '/threats' },
      { label: 'World Globe', to: '/world' },
    ],
  },

  playground: {
    title: 'Interactive Playground',
    summary:
      'Generate real post-quantum cryptographic keys, encrypt data, and sign messages directly in your browser using WebAssembly. 34 workshop tools across 7 index categories plus four full playgrounds — Interactive Crypto Lab, PKCS#11 HSM, KMIP 3.0 Control Plane, and Developer Sandbox.',
    sections: [
      {
        heading: 'Workshop Grid',
        body: 'The main /playground view lists 34 workshop tools across 6 index categories: HSM / PKCS#11, Entropy & Random, Certificates & Proofs, Protocol Simulations, Digital identity and digital assets (combining Digital Identity with Blockchain & Digital Assets), OpenSSL Studio, and Tokens & APIs. Each card shows how it runs (Real cryptography, Protocol model, Calculator, Simulation, or Sandbox only) and role-aware recommendations.',
      },
      {
        heading: 'Interactive Crypto Lab',
        body: 'The /playground/interactive route provides 6 tabs: Learn, Keys (keypair generation), Encrypt & KEM (ML-KEM + X25519 ECDH and AES/ChaCha), Sign & verify (PQC + classical), Hash (SHA/SHAKE), and Inspect (operation history). Use ?tab= to deep-link to specific operations.',
      },
      {
        heading: 'HSM Playground',
        body: 'The /playground/hsm route emulates a PKCS#11 v3.2 HSM via SoftHSMv3 WASM in four modes. Learn runs guided lessons in three tracks: PKCS#11 Foundations, v3.2 & the PQC transformation, and PKCS#11 v3.3 (working draft). Operate has seven panels: KEM, Symmetric Encrypt, Key Wrap / Unwrap, Hashing, Sign & Verify, Key Agreement and KDF. Build holds the test suites (standard KATs, selected NIST ACVP-Server reference samples, conformance, and v3.3). Inspect shows the mechanism list, the call log and the keys on the token. Supports C++, Rust, and Dual engine modes with parity cross-check.',
      },
      {
        heading: 'KMIP Control Plane',
        body: 'The /playground/cacp route is a KMIP 3.0 key-management control plane running in the browser, with Learn, Policy, Operate, Inspect, Dev and Migration Estate tabs. Switch a crypto-agility policy and watch new keys and operations move to post-quantum algorithms.',
      },
      {
        heading: 'Developer Sandbox',
        body: 'The /playground/docker route lets you inspect and run containerized PQC developer scenarios and toolchains, showing exact commands, configuration files, and expected outputs you can adapt in your own environment.',
      },
      {
        heading: 'Individual Tools',
        body: 'Each workshop tool has its own route at /playground/:toolId with lazy-loaded components, a shared Learning Frame (What this shows, Its limits, With your own tools), breadcrumb navigation, and community endorse/flag buttons. Step-based tools open at a given step with ?step=N (counting from 0), and the TPM 2.0 Playground keeps its open tab in ?tab=.',
      },
      {
        heading: 'Command Palette',
        body: 'On a laptop, press ⌘K (Ctrl-K) or / on the /playground page to search every tool, task and full playground by name, algorithm or keyword. Algorithm nicknames such as Kyber, Dilithium and SPHINCS find the standard ML-KEM, ML-DSA and SLH-DSA tools.',
      },
    ],
    tips: [
      'All generated keys are for educational purposes only — not for production use.',
      'The Inspect tab records every operation with timestamps for review.',
      'Use the HSM Playground to understand how real HSMs handle PQC operations via PKCS#11.',
    ],
    relatedLinks: [
      { label: 'Interactive Crypto Lab', to: '/playground/interactive' },
      { label: 'HSM Playground', to: '/playground/hsm' },
      { label: 'KMIP Control Plane', to: '/playground/cacp' },
      { label: 'Developer Sandbox', to: '/playground/docker' },
      { label: 'OpenSSL Studio', to: '/openssl' },
    ],
  },

  'openssl-studio': {
    title: 'OpenSSL Studio',
    summary:
      'Interactive OpenSSL v4.1.1 environment running entirely in your browser via WebAssembly. Learn PQC CLI workflows, explore supported algorithms, and execute real OpenSSL commands in a visual workbench.',
    sections: [
      {
        heading: 'Three Tabs: Learn, Explore & Workbench',
        body: 'Switch between Learn (guided step-by-step lessons running real OpenSSL 4.1.1 commands), Explore (the Algorithm Explorer showing native PQC and classical algorithms, OIDs, and provider support in this build), and Workbench (visual command builder, file manager, and terminal).',
      },
      {
        heading: 'Command Categories',
        body: 'In Workbench, select a command category: genpkey (key generation), req (certificate requests), x509 (certificates), enc (encryption), dgst (digests), hash, rand (random), kem (key encapsulation), pkcs12, and more.',
      },
      {
        heading: 'Workbench & Terminal Output',
        body: 'Upload or create input files, edit command parameters, inspect the exact OpenSSL command line, and click Run to execute against the in-browser OpenSSL 4.1.1 WASM instance. Outputs appear in the terminal panel below, and the Logs view records raw execution output.',
      },
      {
        heading: 'File Viewer',
        body: 'Generated files (keys, certificates, CSRs) appear in the file manager. Select any file to inspect its contents, copy to clipboard, or chain it as input to subsequent commands.',
      },
    ],
    tips: [
      'Use the URL parameter ?cmd= (e.g. ?cmd=genpkey, ?cmd=kem) to deep-link to a specific command category.',
      'Start with the Learn tab if you are new to OpenSSL 3.5/3.6 native ML-KEM and ML-DSA flags.',
      'Remember that the pending FIPS 140-3 submission covers OpenSSL 3.5.4, not the 3.6.x build running here — use Studio for learning and syntax rehearsal, not FIPS-validated signing.',
    ],
    relatedLinks: [
      { label: 'Interactive Playground', to: '/playground' },
      { label: 'PQC Algorithms', to: '/algorithms' },
      { label: 'PQC Library', to: '/library' },
    ],
  },

  threats: {
    title: 'Threats',
    summary:
      'Explore attack scenarios by industry: which cryptography each one puts at risk, how urgent it is to study, and the candidate PQC response. A switch at the top moves between the Quantum side and the AI side.',
    sections: [
      {
        heading: 'Quantum and AI Sides',
        body: 'The switch beside the page title chooses the side. Quantum lists what an attacker with a cryptographically relevant quantum computer could do. AI is for cases in which AI helped the attacker, or in which an AI system was the target; none breaks the mathematics of cryptography. Each record says which part AI had, names who reports the case, links to its saved source, and marks a research demonstration as such. ?side=ai opens the AI side directly.',
      },
      {
        heading: 'Threat Scenarios and Background Records',
        body: 'The list, the counts and At a glance are about threat scenarios only. Policy, guidance, milestones and similar records are not attacks: open them with "Background records (policy, guidance, milestones)" under the list or in the filters. An old link to one of them still opens it.',
      },
      {
        heading: 'What Severity Means',
        body: 'Critical, High, Medium and Low are the order this site suggests you study the scenarios in. The level is an editorial label based on the consequence, how long the exposure lasts and how hard migration is. There is no score or fixed threshold behind it, and it does not say how likely an attack is.',
      },
      {
        heading: 'Industry, Severity & Protocol Filters',
        body: 'Filter threats by industry, severity level (Critical, High, Medium, Low), threat class, trust tier, or affected protocol lens. Use the search bar to match across titles, IDs, algorithms, and descriptions.',
      },
      {
        heading: 'Rows, Table & Horizon Views',
        body: 'Switch between Rows and Table views for the threat catalogue, or open the Horizon view to inspect CRQC capability trajectories and sector exposure estimates. Select any threat row to open its full dossier in the shared Record Viewer.',
      },
      {
        heading: 'Threat Record Viewer',
        body: 'The Record Viewer displays affected classical algorithms, at-risk protocols, candidate PQC replacements, evidence lineage and trust score badges, linked compliance frameworks, and related Hub records. When the World tells the scenario, See the story and See the building open it there.',
      },
      {
        heading: 'Sorting & Shareable URLs',
        body: 'Sort threats by relevance to your role, severity, industry, or evidence lineage. URL params: ?side= (ai opens the AI side), ?type=background (background records), ?industry= (comma-separated), ?severity= (legacy ?criticality= also works), ?open= (legacy ?id= also works), ?class=, ?protocol=, ?q=, ?sort=, ?dir=, and ?view=.',
      },
    ],
    tips: [
      'Use Endorse or Flag inside the Record Viewer to provide community feedback on threat assessments.',
      'Threats link directly to related compliance frameworks and Library sources — open them to verify primary evidence.',
    ],
    relatedLinks: [
      { label: 'Compliance Frameworks', to: '/compliance' },
      { label: 'PQC Algorithms', to: '/algorithms' },
      { label: 'Quantum Library', to: '/quantum' },
    ],
  },

  leaders: {
    title: 'Community',
    summary:
      'An evidence-linked directory of people and organizations named in post-quantum research, standards, policy, patent and open-source sources. Inclusion is not an endorsement, a ranking or a certification.',
    sections: [
      {
        heading: 'Curated profiles and document contributors',
        body: 'The directory opens on the hand-curated profiles. You can include document-contributor profiles built from the author lists of documents in the Library (URL form ?all=1); the page header shows the current count.',
      },
      {
        heading: 'Filters and views',
        body: 'Filter by category, region and country, or sector (Public, Private, Academic), or search by name, role, organization or bio. Four views show the same results: Rows, Cards, Table (sortable columns), and By sector (grouped by sector). Name order ignores titles such as "Dr." and "Prof.", and people with no recorded country sort last.',
      },
      {
        heading: 'What a profile links to',
        body: 'Open a row or card in the Record Viewer to read the full role, organizations and bio, and the cited evidence: "Cited in the Library" opens each document in the Library, "External sources" opens the cited pages, "View patents" opens the person\'s patent records, and catalog products open in Migrate. "Events from <country>" appears when the Timeline has events for that country.',
      },
      {
        heading: 'Links you can share',
        body: '?leader=<id> (or ?open=) opens one profile (old links to merged or renamed profiles forward to the current one). Filters are kept in the address too: ?cat=, ?region=, ?country=, ?sector=, ?q=, ?mode=rows|cards|table|sector, ?layer= and ?sort=.',
      },
      {
        heading: 'Reading a profile critically',
        body: 'A profile is a starting point, not a verdict. The recorded source details (institutions in source metadata, review flags, "profile sources checked" dates) say what was recorded, not that anyone endorsed the person or their work. Check the claim in the linked primary source, and check its date and version.',
      },
    ],
    tips: [
      'Profiles are compiled from cited public sources and from people who ask to be listed; anyone listed can ask for a correction or removal from the page.',
      "Export CSV includes each profile's Library refs, external sources, patents and catalog products, so you can check them in bulk.",
    ],
    relatedLinks: [
      { label: 'PQC Library', to: '/library' },
      { label: 'PQC Patents', to: '/patents' },
      { label: 'Global Timeline', to: '/timeline' },
    ],
  },

  patents: {
    title: 'PQC Patents',
    summary:
      'An educational catalogue of US patent records that touch post-quantum cryptography. Use it to see which algorithms, protocols and hardware the claims describe and who holds them. It records what each filing discloses and claims; it does not tell you whether a patent is valid, enforceable against you, or licensed, and it is not legal or IP advice.',
    sections: [
      {
        heading: 'Scope: PQC & hybrid or All crypto',
        body: 'The page opens on records that use post-quantum or hybrid cryptography. All crypto adds the remaining records, including ones that are quantum-safe without a PQC algorithm (AES-256 or SHA-2/3 strength, lattice homomorphic encryption, quantum key distribution) and classical-only ones. Records outside the patents scope were retired from the catalogue, not deleted. A shared link to a record outside your current scope widens it (with Undo on a computer).',
      },
      {
        heading: 'Granted patents and published applications',
        body: 'A granted patent has been examined and its claims allowed on the grant date. A published application (an 11-digit US number beginning with the year) is an application the patent office has published; the publication alone gives no current prosecution status. The patent office record records any subsequent grant or abandonment. The Granted / pub. column, the detail panel and the export say which each record is.',
      },
      {
        heading: 'Impact level and PQC migration score',
        body: 'Each record has a 1–10 PQC migration score with a one-sentence reason, shown in the detail panel. The Hub impact score (0–100) takes half from what the record names (FIPS 203/204/205 standards, protocols, hardware, application domains, data types protected) and half from the migration score; High is 72 or more (about the top fifth of the catalogue), Medium 35–71, Low below 35. Both are reading aids for this catalogue, not measures of patent value.',
      },
      {
        heading: 'Explore, Insights and Search',
        body: 'Explore lists the records with filters for filing office, agility, impact and domain; More filters adds assignee, PQC algorithm, protocol, classical algorithm, hardware, NIST status, publication type and, under All crypto, quantum-safe basis. Algorithms named by their filing-era name (Kyber, Dilithium, SPHINCS+, Falcon) are counted and filtered together with their FIPS name. Insights charts the corpus; clicking a bar opens Explore filtered to it. Search finds records by meaning as well as words.',
      },
      {
        heading: 'What a record does not tell you',
        body: 'The catalogue records assignees, claims and dates. It records no licensing terms, patent-pledge commitments or history of assertion, and it is not a complete search of patent offices. Treat the holders it lists as people to ask, and take questions of freedom to operate to your own counsel.',
      },
    ],
    tips: [
      'In the detail panel, click an algorithm, protocol or hardware tag to see every record that names it; a standard the Library holds opens there.',
      'The role panel above the list links a holder to /migrate only when the holder is a vendor in the Migrate catalogue.',
    ],
    relatedLinks: [
      { label: 'PQC Algorithms', to: '/algorithms' },
      { label: 'Migration Workbench', to: '/migrate' },
      { label: 'Community', to: '/leaders' },
    ],
  },

  compliance: {
    title: 'Compliance Frameworks',
    summary:
      'Use this educational reference to learn which rules, standards and certification records may be relevant to a country and sector, why they were included, what their sources say about post-quantum cryptography, and the dates they state. It is not a GRC system, legal advice, an applicability decision or proof of compliance. The page has six views: Rules & standards, Sources & practices, Certified products, Progress & landscape, For you and CSWP.39 agility.',
    sections: [
      {
        heading: 'Six Views',
        body: 'The tab bar has six views: Rules & standards, Sources & practices, Certified products, Progress & landscape, For you and CSWP.39 agility. Rules & standards opens first for most roles, and operations roles open on Progress & landscape. A link carrying a certificate, a source passage, a product or a CSWP.39 reference opens the view it belongs to.',
      },
      {
        heading: 'Rules & standards and Sources & practices',
        body: 'Rules & standards lists instruments associated with the selected country and sector, why each one was included, and what its source says about post-quantum cryptography. Each item carries a tier (Binding, Relevant / recognized, Cross-border, Advisory, Related via IR 8477 or Informational) from the same educational applicability model as For you. Binding requires a reviewed binding status and a stated basis; the site does not decide whether an instrument applies to a real organisation. Sources & practices shows machine-extracted source passages, where they appear and which model extracted them. Verify the primary passage and obtain legal or assurance review before treating it as an obligation.',
      },
      {
        heading: 'Certified products',
        body: 'Certified products brings together two views: mapping your Migrate product inventory to reviewed evidence (distinguishing NIST CAVP/ACVP algorithm validation, FIPS 140 module validation, and evaluated-product documentation — evidence classes that are not interchangeable) and searching the certification snapshot (NIST CMVP modules, NIST CAVP algorithms, NIST Entropy (ESV), Common Criteria/EUCC, and ANSSI CSPN). A link with ?cert= opens one specific record.',
      },
      {
        heading: 'Progress & landscape',
        body: 'Progress & landscape combines timeline deadline comparisons with the three-group ecosystem chain: Standardization Bodies (define algorithms and publish standards), Certification Schemes (FIPS 140-3, ACVP, Common Criteria, EUCC), and Compliance Frameworks (for example CNSA 2.0, NIS2 and DORA). A stated date does not by itself prove implementation is overdue.',
      },
      {
        heading: 'For you and CSWP.39 agility',
        body: 'For you presents standards, threats, library documents and timeline milestones associated with the selected industry, country and region, tuned by the role selected in the top bar. The executive CSV is a learning worksheet, not an audit or management register. CSWP.39 agility presents a PQC Today learning sequence based on NIST CSWP 39, with links to the source PDF and related Learn module; its steps are not NIST’s section structure.',
      },
      {
        heading: 'Framework Details',
        body: 'Click any framework to open its details viewer: source and trust information, a Learn this link, the traceability chain, deadline phases, and related and overlapping frameworks.',
      },
    ],
    tips: [
      'Framework entries cross-reference both Library documents and Timeline milestones.',
      'Canonical tab params: ?tab=rules-standards|sources-practices|certified-products|progress-landscape|for-you|cswp-39-agility. Legacy links (?tab=obligations|requirements|progress|products|records|foryou|cswp39|standards|certification|compliance) still resolve.',
      'Deep-link params: ?framework=<id> opens a framework, ?cert=<id> a certification record, ?reqfw=<id> a framework in Sources & practices, ?prod=<id> a product, ?evref= a CSWP.39 reference; ?org=, ?ind=, ?q= and ?mcat= filter.',
    ],
    relatedLinks: [
      { label: 'Global Timeline', to: '/timeline' },
      { label: 'Migration Workbench', to: '/migrate' },
      { label: 'Risk Assessment', to: '/assess' },
    ],
  },

  migrate: {
    title: 'Migration Workbench',
    summary:
      'Browse the catalogue of software products, each with its own PQC status, organized across 9 infrastructure layers with certification cross-references and migration planning tools.',
    sections: [
      {
        heading: 'Infrastructure Layer Stack',
        body: 'Products are organized across 9 layers: Cloud, Network, Application Servers, Libraries & SDKs, Security Software, Database, Security Stack, Operating Systems, and Hardware & Secure Elements. Click a layer to filter. The stack shows readiness counts per layer.',
      },
      {
        heading: 'Product Search & Filters',
        body: 'Search by product name or vendor. Filter by infrastructure layer, category, sub-category, vendor, verification status, and migration step. Persona-based recommendations highlight relevant layers. URL params: ?product=<product id> opens one product, ?productIds= lists several, ?tab=replace|plan|roadmaps|vendorrisk picks a tab, and ?tab=roadmaps&vendor=<vendor id> opens a vendor roadmap.',
      },
      {
        heading: 'Product Details',
        body: 'Click any product to see its full migration profile: current PQC support, migration timeline, certification status (FIPS 140-3/CAVP/CC cross-references), vendor links, and product briefs.',
      },
      {
        heading: 'Bookmarks & Comparison',
        body: 'Save products with the bookmark control to track them in your plan and compare up to 3 products side-by-side in the compare bar.',
      },
      {
        heading: 'View Modes',
        body: 'Switch between Stack (grouped by infrastructure layer), Cards, and Table (sortable columns) views depending on whether you are surveying layers or comparing individual products.',
      },
    ],
    tips: [
      'Certification cross-references link directly to the Compliance page for each product.',
      'Community members can submit product update requests via the contribution controls.',
    ],
    relatedLinks: [
      { label: 'Compliance Frameworks', to: '/compliance' },
      { label: 'PQC Algorithms', to: '/algorithms' },
      { label: 'Command Center', to: '/business' },
    ],
  },

  assess: {
    title: 'Risk Assessment',
    summary:
      'Answer guided questions about your organization to build an educational priority index and a planning report. Choose the Fast track (6 questions, about 3 minutes) or the Full track (13 questions, about 5 minutes). The result is a learning model built from your answers, not a formal evaluation or a measurement of your estate.',
    sections: [
      {
        heading: 'Choosing a Track',
        body: 'The chooser offers a Fast track (6 questions) and a Full track (13 questions); a role can show a "Recommended for you" tag on one of them. When a role is selected, its recommended track starts straight away and the chooser is skipped. A Track switch above the questions changes track. A third option, "No estate to describe? Use a reference one", assesses a documented example organization with every question pre-answered, and the report says on its face that it came from a reference estate.',
      },
      {
        heading: 'The Questions',
        body: 'The questions fall into three groups. Your organization: Industry and Jurisdiction. Cryptographic exposure: Crypto in use, Data sensitivity, Compliance, Use cases, Data retention and Credential lifetime. Migration readiness: Migration status, Organizational scale, Crypto agility, Infrastructure and Timeline pressure. The Fast track asks Industry, Jurisdiction, Crypto in use, Data sensitivity, Compliance and Migration status; the Full track adds the other seven.',
      },
      {
        heading: 'Answering and Navigating',
        body: 'Each question shows what your answer changes in the report and a "Why we ask" note. Use Back and Continue to move between questions; Compliance, Use cases and Infrastructure can be skipped with Skip. Where you do not know an answer, choose "I\'m not sure" and the report applies a stated default instead. Save link copies a link that resumes from the current step, and Reset clears all answers. After the last question, Review answers opens a summary where any answer can be edited before the report is generated.',
      },
      {
        heading: 'What the Scoring Covers',
        body: 'The report turns your answers into an educational priority index from 0 to 100, built from four weighted categories: Quantum Exposure, Migration Complexity, Regulatory Pressure and Organizational Readiness. The weights are editorial choices that vary by industry profile, so the index is a planning aid and not a measured risk probability, a graded result or an external benchmark. The Full track also unlocks the per-domain risk breakdown and progress over time; on the Fast track those two sections stay locked.',
      },
      {
        heading: 'After You Finish',
        body: 'Your report opens straight away. A Fast track report also offers the full track, which asks the remaining questions. To change an answer, go back to the assessment, edit it and generate the report again. Your industry and country answers also feed the For You view on the Compliance page and the context line on the Command Center.',
      },
    ],
    tips: [
      'Your answers are saved in this browser (local storage), so they survive a page refresh; if you return to an unfinished assessment within 24 hours, a prompt offers to resume it.',
      'Under each question, "In your report" says what that answer changes, so you can see which answers matter before you choose.',
    ],
    relatedLinks: [
      { label: 'Readiness Report', to: '/report' },
      { label: 'Compliance Frameworks', to: '/compliance' },
      { label: 'Command Center', to: '/business' },
    ],
  },

  report: {
    title: 'Readiness Report',
    summary:
      'View the educational report generated from your assessment answers, with a priority index, findings, compliance and migration context and recommended actions. It is a planning aid built from what you entered, not a formal evaluation or a certification.',
    sections: [
      {
        heading: 'Report Contents',
        body: 'The report covers Country PQC Migration Timeline, Educational Priority Index, Quantum Readiness Assessment, Key Findings, Risk Breakdown, Executive Summary, Assessment Profile, HNDL / HNFL Risk Windows, Cryptographic Discovery, Cryptographic Bill of Materials (CBOM), Candidate Algorithm Transitions, Compliance Impact, Recommended Actions, Migration Roadmap, Migration Toolkit, Third-Party & Vendor PQC Risk, ROI & Financial Case, Progress Over Time, Industry Threat Landscape and Simulation Outcomes, plus a NICE Workforce Gap Report on your own report. Your role decides which sections are shown, so the table of contents (with Expand all and Collapse) lists only what applies. Risk Breakdown and Progress Over Time need the Full track and show a locked notice after a Fast-track assessment; Progress Over Time also waits until at least two Full-track assessments have been saved.',
      },
      {
        heading: 'The Priority Index',
        body: 'The Educational Priority Index (0 to 100) comes from four weighted categories: Quantum Exposure, Migration Complexity, Regulatory Pressure and Organizational Readiness. Higher means the model suggests investigating earlier. It is not a measured risk probability, a graded result or an external benchmark, and selecting a compliance framework adds modelled pressure without establishing that the framework applies to you. The "How this was calculated" disclosure under the index shows the working, and the info button next to the generation date opens "How This Report Works", which also explains how "I\'m not sure" answers are handled.',
      },
      {
        heading: 'Recommendations and Links',
        body: 'Recommended Actions list the next steps the model suggests for your answers, and can open the Migrate page filtered to the related products. Compliance Impact links each framework to its entry on the Compliance page. Which sections and calls to action appear depends on your selected role.',
      },
      {
        heading: 'Sharing, Printing and Export',
        body: 'The Share button in the top bar copies or shares a link that opens the same report for the recipient; the link carries a share token (?share=). Older links built from individual parameters (?i=industry, ?cy=country and so on) still open, as an approximate view recomputed from what they carry. At the bottom of the report, Print / Save as PDF (Download report (PDF) for roles without the board exports) and Export CSV are always there; depending on your role you also see Print Executive Brief, a board pack export or an engineering plan export. Edit Answers returns to the assessment and Start Over clears it.',
      },
    ],
    tips: [
      'Complete the Assessment first; a Full-track assessment fills in more of the report than a Fast-track one.',
      "A shared link shows the sender's report to the recipient without changing the recipient's own saved assessment.",
    ],
    relatedLinks: [
      { label: 'Risk Assessment', to: '/assess' },
      { label: 'Migration Workbench', to: '/migrate' },
      { label: 'Command Center', to: '/business' },
    ],
  },

  'business-center': {
    title: 'Command Center',
    summary:
      'A worked-example command center organised around the NIST CSWP.39 Fig. 3 Crypto Agility Strategic Plan. Use it to learn the shape of a PQC programme: create planning artifacts, follow next steps and see which part of the plan each belongs to.',
    sections: [
      {
        heading: 'Getting Started',
        body: 'Until you have started something (an assessment, a tracked compliance framework, a bookmarked product, or an Executive or governance learning module), the page shows a welcome state with a short introduction for your role, a "Start with these tools" row, an Explore Compliance button and a learning button for your role. Complete the Risk Assessment to fill the context line with your industry, country and the date you last assessed.',
      },
      {
        heading: 'Next Steps and What Applies',
        body: 'Your next steps lists the most useful actions first (three, four or five of them, depending on the Density shown in the banner at the top of the page, which follows your role and experience level), followed by a card summarising what applies to your profile.',
      },
      {
        heading: 'The Six Zones',
        body: 'The plan has six zones: Governance, Assets, Management Tools, Data-Centric Risk Management, Mitigation and Migration. Select a zone in the diagram or in the Zones list to open its panel. In the Zones list (shown at Intermediate and Advanced density), Focus shows only the open zone and Show all brings the others back. A link ending in ?zone= and a zone id (for example governance) opens that zone directly.',
      },
      {
        heading: 'Artifacts',
        body: "Each zone panel lists the artifacts you have saved as cards, and placeholders for the artifact types you have not created yet; select a placeholder to start one. A card opens in the artifact drawer, where you can view it, edit it in that type's builder, export it as Markdown or PDF, or delete it; click a card's title to rename it. Artifacts are saved in this browser (local storage) and persist across sessions on the same device.",
      },
      {
        heading: 'Filter & Export',
        body: 'At Advanced density a toolbar above the page filters your artifacts by type and Export ZIP downloads the filtered artifacts as pqc-artifacts.zip. At other densities the same artifacts are reachable from their zone panels.',
      },
      {
        heading: 'Business Tools (/business/tools)',
        body: 'The Business Tools catalogue (/business/tools) holds 37 interactive planning and governance worksheets — including ROI calculators, RACI builders, vendor scorecards, risk registers, and board templates. Each tool runs locally in your browser with a Learning Frame explaining what the exercise shows, its limits, and what to carry into your own tools.',
      },
      {
        heading: 'Learning Bar',
        body: "The bar at the bottom tracks the six Executive Learning Path modules. For roles other than Executive it is labelled as optional context for your role, because it is the Executive path rather than your own; open Learn for your role's path. It starts collapsed at Advanced density.",
      },
    ],
    tips: [
      'Complete the Assessment to fill the context line with your industry and country.',
      'The page is a worked example, not a live GRC console: use it to learn the structure, then build your own programme records off-platform.',
    ],
    relatedLinks: [
      { label: 'Business Tools Catalogue', to: '/business/tools' },
      { label: 'Risk Assessment', to: '/assess' },
      { label: 'Compliance Frameworks', to: '/compliance' },
    ],
  },

  learn: {
    title: 'Learning Center',
    summary:
      'Structured PQC education: 88 modules in nine tracks, from foundations through protocols, infrastructure, governance and industry topics, with hands-on workshops where a module has them. The Practice quiz is a separate entry.',
    sections: [
      {
        heading: 'Finding a Module',
        body: 'The Learn page has four views. Your journey holds your objectives, their steps and your role map, and keeps them on this device. Recommended order shows a sequence tuned to the role you picked in the top bar. All modules lists every module and can be narrowed by track, search, status and saved modules, in a grid or a list. Guided routing asks about your migration situation and points to a first module or page, with a framework crosswalk. The Practice quiz button opens the quiz.',
      },
      {
        heading: 'Module Tracks',
        body: 'Modules are organised into nine tracks: Role Guides, Foundations, Strategy, Protocols, Hardware Infrastructure, Software Infrastructure, Applications, Governance & Risk and Industries. All modules shows a chip for each track with its module count.',
      },
      {
        heading: 'Module Tabs',
        body: 'Each module opens on Learn (the lessons). Depending on the module it also has Visual, Workshop (hands-on exercises), Exercises, References and Tools & Products tabs.',
      },
      {
        heading: 'Progress Tracking',
        body: 'Inside a module, a progress panel lists its lesson sections with checkmarks and shows a percentage, plus workshop progress where the module has a workshop. Your progress is saved in this browser (local storage) and survives a refresh on the same device.',
      },
      {
        heading: 'Navigation',
        body: "On a module's Learn tab, Mark as Read marks every lesson section done. On the Workshop tab, use Back, Skip step, and Next step (or the step chips) to move through the exercises; the last step offers Finish, and Start over is also available. When all of a module's workshop steps are done, a prompt links to the next module in your role's path if there is one.",
      },
      {
        heading: 'Achievements',
        body: 'Badges are awarded for learning activity such as workshop steps, modules and tracks, and also for using other parts of the Hub; inline completion lines confirm progress where each step finishes. The badge collection is shown on the Home page score card and at the top of Role map in Learn › Your journey.',
      },
    ],
    tips: [
      'Start with the Foundations track if you are new to PQC, or pick a role first so Your journey and Recommended order can order the modules for you.',
      'Workshop exercises that use WebAssembly cryptography run locally in your browser.',
      'The Practice quiz draws on questions across many topics, filtered by your role and the difficulty you choose.',
    ],
    relatedLinks: [
      { label: 'Interactive Playground', to: '/playground' },
      { label: 'Risk Assessment', to: '/assess' },
      { label: 'PQC Library', to: '/library' },
    ],
  },

  navigate: {
    title: 'Navigate: the knowledge graph',
    summary:
      'A 3D map of how the hub’s records connect. Each node is a record from one of the hub’s data sets and each line is a relationship recorded in that data. The graph teaches how standards, algorithms, protocols, compliance frameworks, products and vendors refer to each other; it does not validate any of them.',
    sections: [
      {
        heading: 'Twelve kinds of record',
        body: 'Nodes are coloured by category: Trusted source, Crypto mechanism, Industry, Use case, Compliance, Standard, Glossary, Product, Protocol, Patent, Community and Vendor. A bigger, darker node has more recorded connections in this graph. That is a count of links in the data, not a measure of importance, trust or maturity.',
      },
      {
        heading: 'Zooming and labels',
        body: 'Labels change with distance. From far away you see the category names, closer in the sub-category names, and close up the names of single records. The Labels slider sets how many labels can show at once; labels never overlap.',
      },
      {
        heading: 'Filters and the node count',
        body: 'Filters turns categories and sub-categories on and off. The Nodes slider sets how many records are drawn; each category contributes its most-connected records first, so a record that is not drawn is not missing from the data. The line under the sliders shows how many records and links are drawn out of the whole graph.',
      },
      {
        heading: 'Finding a record',
        body: 'Search (or the search box at the top of Filters) finds any record by name across the whole graph, including records the node count or the filters leave out. Picking one draws it, opens its details and flies the camera to it. List view (keyboard) lists the drawn records for keyboard and screen-reader use and does the same.',
      },
      {
        heading: 'Spotlight',
        body: 'Click a category or sub-category label to spotlight it: the camera frames it and every other record is hidden. The chip at the top names the spotlight; Show all or Escape returns to the whole graph. Clicking empty space also ends it, but releasing a drag does not.',
      },
      {
        heading: 'Record details',
        body: 'Clicking a record opens its details: what it is, links to its page in the hub (and to Learn modules or tools that cover it), and its connections grouped by relationship. A connection marked "name match" was found because one record’s text uses the other’s name; "family match" means a source named an algorithm family and the link goes to every parameter set of it. Unmarked connections come from a field that cites that exact record.',
      },
      {
        heading: 'Guided tour and motion',
        body: 'Spin turns the graph slowly. Tour visits each category and then its most-connected records, with a caption naming each one and, on a wider screen, its details panel open (on a phone the panel would cover the tour controls, so only the caption shows). Pause, Previous and Next control the tour; dragging the view also pauses it, and Resume carries on from the current stop.',
      },
      {
        heading: 'Sharing a view',
        body: 'The address bar follows what you have open: ?node= for a record, ?type= and ?sub= for a spotlight. The Share button in the top bar copies that link, and opening it shows the same record or spotlight.',
      },
    ],
    tips: [
      'A link records a reference in the dataset, not a validation. Before relying on one, open the cited document or the official register (for example CMVP for FIPS 140-3 certificates).',
      'If the canvas feels busy, spotlight one category or lower the Nodes slider, then follow connections from the details panel.',
    ],
    relatedLinks: [
      { label: 'World Globe', to: '/world' },
      { label: 'PQC Library', to: '/library' },
      { label: 'PQC Algorithms', to: '/algorithms' },
      { label: 'Compliance Frameworks', to: '/compliance' },
    ],
  },

  explore: {
    title: 'Explore the Hub',
    summary:
      'A curated map of every PQC Today workspace, catalogue, and interactive tool grouped by goal so you can find the right starting point for your role.',
    sections: [
      {
        heading: 'For You & Topic Doors',
        body: 'The top section highlights the pages that match your selected role, followed by grouped cards across Learning, Catalogues, Hands-on Labs, and Planning tools.',
      },
      {
        heading: 'Choosing a Starting Point',
        body: 'Each card summarizes what the page helps you decide and opens it directly. Switch your role in the top bar to see how recommendations adapt.',
      },
    ],
    tips: [
      'Use ⌘K (Ctrl-K) from any page to jump straight to a specific standard, algorithm, module, or tool.',
    ],
    relatedLinks: [
      { label: 'Learning Center', to: '/learn' },
      { label: 'PQC Library', to: '/library' },
      { label: 'Interactive Playground', to: '/playground' },
      { label: 'Command Center', to: '/business' },
    ],
  },

  revisions: {
    title: 'Content Revisions',
    summary:
      'Inspect the transparent log of recorded additions, updates, and retirements across PQC Today datasets — standards, algorithms, threats, compliance frameworks, timelines, and products.',
    sections: [
      {
        heading: 'Filtering by Domain & Entity',
        body: 'Use the domain filter (?domain=) or entity filter (?entity=) and search box to trace when a specific catalogue or record was updated, added, or superseded.',
      },
      {
        heading: 'At a Glance & Revision Feed',
        body: 'At a glance tiles summarize recent revision activity by domain. Select any entry to see what changed and jump to the live record.',
      },
    ],
    tips: [
      'Revisions tracks content and dataset changes; open Changelog for platform features and engineering releases.',
    ],
    relatedLinks: [
      { label: 'Changelog', to: '/changelog' },
      { label: 'PQC Library', to: '/library' },
      { label: 'About PQC Today', to: '/about' },
    ],
  },

  about: {
    title: 'About PQC Today',
    summary:
      'Learn what PQC Today holds, how its educational datasets are curated and reviewed, how privacy and local-only storage work, and where to inspect the open-source code and editorial policies.',
    sections: [
      {
        heading: 'Educational Scope & Independence',
        body: 'PQC Today is an open educational hub designed to help every role make better post-quantum migration decisions using their own production tools. Review our Editorial Independence policy and Terms for scope boundaries.',
      },
      {
        heading: 'Data Sources & Verification',
        body: 'Catalogue entries link back to primary standards bodies, government registers, and research publications. Each catalogue page exposes its Sources drawer and data freshness dates.',
      },
      {
        heading: 'Privacy & Local Storage',
        body: 'Assessments, bookmarks, learning progress, and planning artifacts stay in your browser (local storage) unless you explicitly export or share a link.',
      },
    ],
    tips: [
      'Use FAQ for quick answers to common questions, or open Revisions and Changelog to inspect recent updates.',
    ],
    relatedLinks: [
      { label: 'Editorial Independence', to: '/editorial-independence' },
      { label: 'Terms of Use', to: '/terms' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Changelog', to: '/changelog' },
    ],
  },

  faq: {
    title: 'Frequently Asked Questions',
    summary:
      'Browse common questions about post-quantum cryptography, the PQC Today platform, and how to get started with your migration planning.',
    sections: [
      {
        heading: 'Category Navigation',
        body: 'Questions are organized by category with quick-link pills at the top. Select a category pill to jump to that section. Each question opens when you select it.',
      },
      {
        heading: 'Search',
        body: 'Use the search bar to filter questions across all categories. A question is shown only if it contains every word you type, in the question or in its answer.',
      },
      {
        heading: 'Your Role',
        body: 'When you have picked a role, a "Start here" block above the categories leads with the three questions that role asks first, and role-matching questions float to the top of their category with a "For you" tag. Nothing is hidden: the full list is always below.',
      },
      {
        heading: 'Learn More Links',
        body: 'Each open answer ends with a Learn more link to the page or module where the topic is covered in depth.',
      },
    ],
    tips: [
      "Can't find your answer? The Assistant tab in the right-hand panel opens the PQC Assistant; the button at the bottom of this page opens the About page, which describes it.",
    ],
    relatedLinks: [
      { label: 'About PQC Today', to: '/about' },
      { label: 'Learning Center', to: '/learn' },
      { label: 'Risk Assessment', to: '/assess' },
    ],
  },

  changelog: {
    title: 'Changelog',
    summary:
      'View the engineering record of every change to PQC Today, including the current version and release count.',
    sections: [
      {
        heading: 'Release cards',
        body: 'Each date has a card with a version chip, and the current release has an Active chip. Entries include impact chips for role and page. Select Show details or Hide details to control entry details.',
      },
      {
        heading: 'Filtering and search',
        body: 'Filter by release kind using New Features, Improvements, Bug Fixes, Data Updates, and Security. Use the Search changelog entries box, or choose All releases or a version from the Release select. When a role is selected, the For me pill appears.',
      },
      {
        heading: 'Data status and sponsors',
        body: 'The page includes Data last updated: chips with an over 30 days mark, and a Thank you to our sponsors strip.',
      },
    ],
    tips: [
      'Link directly to a release with /changelog#v<version>. The Revisions feed summarises what changed in the content itself.',
    ],
    relatedLinks: [
      { label: 'Content Revisions', to: '/revisions' },
      { label: 'About PQC Today', to: '/about' },
    ],
  },

  simulation: {
    title: 'PQC Migration Simulation',
    summary:
      'Rehearse a multi-year post-quantum migration scenario in Mission Control: balance budget, risk, vendor readiness, and regulatory deadlines across fictional enterprise endpoints.',
    sections: [
      {
        heading: 'Choosing a Scenario',
        body: 'Start from your Risk Assessment profile or choose a sector, country, organization size, and difficulty (?sector=, ?country=, ?size=, ?difficulty=, ?seed=). Unfinished runs can be restored locally.',
      },
      {
        heading: 'Mission Control & Phases',
        body: 'Step through migration phases, inspect endpoint capabilities, weigh trade-offs between hybrid and pure-PQC transitions, and watch how decisions affect exposure and schedule.',
      },
      {
        heading: 'Educational Limitations',
        body: 'Simulation outcomes illustrate programme dynamics and trade-offs using a fictional estate; they are not forecasts or measurements of your production systems.',
      },
    ],
    tips: [
      'Complete the Risk Assessment first to seed the simulation with your organization profile and compare outcomes in your Readiness Report.',
    ],
    relatedLinks: [
      { label: 'Risk Assessment', to: '/assess' },
      { label: 'Readiness Report', to: '/report' },
      { label: 'Command Center', to: '/business' },
    ],
  },
}
