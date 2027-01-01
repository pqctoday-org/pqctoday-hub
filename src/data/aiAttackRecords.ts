// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The AI side of the Threats page: cases in which AI helped the attacker, or in which an AI system,
 * its code or its designs were the target. A record is published only when a saved source states it, so the
 * list may be empty; the page says so rather than showing examples.
 */

import type { AiAttackKind } from './aiAttackKinds'
import type { ThreatSector } from './threatRowRules'

/** A reported event, or something shown in research and not reported as an attack. */
export const AI_ATTACK_BASES = ['incident', 'research'] as const
export type AiAttackBasis = (typeof AI_ATTACK_BASES)[number]

/** The same four words the quantum side uses, most urgent first. */
export const AI_ATTACK_SEVERITIES = ['Critical', 'High', 'Medium', 'Low'] as const
export type AiAttackSeverity = (typeof AI_ATTACK_SEVERITIES)[number]

/**
 * What AI was in the case: the method the attacker used, the target (an AI system, its code, its
 * designs or paid access to it), or both at once.
 */
export const AI_ATTACK_PARTS = ['method', 'target', 'both'] as const
export type AiAttackPart = (typeof AI_ATTACK_PARTS)[number]

/**
 * Who reports an incident: a government or a court; an organization on itself, as the victim or on
 * what it saw on its own service; or a security vendor on somebody else's case (used only where nothing better exists).
 */
export const AI_ATTACK_SOURCE_KINDS = ['official', 'own-platform', 'vendor'] as const
export type AiAttackSourceKind = (typeof AI_ATTACK_SOURCE_KINDS)[number]

/**
 * What a defense text is: advice the source gives; what the victim, a platform or an authority did;
 * or what exposed the case. Advice is never written, or shown, as something that happened.
 */
export const AI_DEFENCE_KINDS = ['advice', 'done', 'caught'] as const
export type AiDefenceKind = (typeof AI_DEFENCE_KINDS)[number]

export interface AiAttackDefence {
  kind: AiDefenceKind
  /** What the source says, and no more. */
  text: string
  sourceUrl: string
}

export interface AiAttackRecord {
  id: string
  title: string
  /** From the one list both sides of the page use; a name outside it does not compile. */
  industry: ThreatSector
  /** When it happened or was published: YYYY, YYYY-MM or YYYY-MM-DD, as precise as the source is. */
  date: string
  /** What the attacker did, and what AI added. */
  attackSummary: string
  impact: string
  sourceTitle: string
  sourceUrl: string
  /** The Library (or AI library) record of the source. */
  libraryRecordId: string
  aiPart: AiAttackPart
  /** The kind of attack, or two when the record states both. Left out when no kind fits. */
  kinds?: readonly AiAttackKind[]
  basis: AiAttackBasis
  /** Every incident names it; a research demonstration has none. */
  sourceKind?: AiAttackSourceKind
  severity: AiAttackSeverity
  /** The case is recent and still under investigation. */
  developing?: boolean
  /** City buildings this attack concerns. */
  buildingIds: string[]
  /** City stories that retell it. */
  storyIds: string[]
  /**
   * What defends against the attack, from a source we read. `null`: we read the source and it gives
   * none. Left out: not written yet, which the page says differently.
   */
  defence?: AiAttackDefence | null
}

/**
 * A record goes in only when its source is saved in the Library or the AI library, and says no more
 * than that source: a charge is a charge, a suspicion a suspicion. None may say or imply that AI
 * breaks the mathematics of cryptography.
 */
export const AI_ATTACK_RECORDS: readonly AiAttackRecord[] = [
  {
    id: 'AI-AERO-002',
    title: 'Research: a misleading sign fools the AI that steers a drone',
    industry: 'Aerospace / Aviation / Space',
    date: '2026-02',
    attackSummary:
      'In a research test, not an attack, university researchers placed signs with chosen words in view of AI models that steer drones and vehicles. The models read the sign as an instruction.',
    impact:
      'The researchers report success rates of up to 72.8% for drone landing in simulation; nobody was harmed.',
    sourceTitle:
      'CHAI: Command Hijacking against embodied AI (University of California, Santa Cruz, and Johns Hopkins University)',
    sourceUrl: 'https://arxiv.org/pdf/2510.00181',
    libraryRecordId: 'CHAI-Command-Hijacking-Embodied-AI',
    aiPart: 'target',
    basis: 'research',
    severity: 'Medium',
    buildingIds: ['airport'],
    storyIds: ['drone_link_ai'],
    kinds: ['misled-ai'],
  },
  {
    id: 'AI-AUTO-002',
    title: 'Research: honest cars are made to look untrustworthy',
    industry: 'Automotive / Connected Vehicles',
    date: '2026-08',
    attackSummary:
      'In a research test, not an attack, university researchers used a specially made object that cars see differently from different angles. The safety check in the shared vision system then blamed an honest car and ignored its data.',
    impact:
      'In the tests, the defenses flagged or suppressed the targeted honest vehicle in up to 87.76% of cases; no road user was involved.',
    sourceTitle:
      'TrustFlip: Adversarial Trust Poisoning in Vehicular Collaborative Perception (University of Arizona)',
    sourceUrl: 'https://arxiv.org/pdf/2605.22122',
    libraryRecordId: 'TrustFlip-Vehicular-Collaborative-Perception',
    aiPart: 'target',
    basis: 'research',
    severity: 'Medium',
    buildingIds: ['street-car'],
    storyIds: ['v2x_ai'],
    kinds: ['misled-ai'],
  },
  {
    id: 'AI-CLOU-001',
    title: "Stolen cloud access pays for the attacker's AI",
    industry: 'Cloud Computing / Data Centers',
    date: '2026-11',
    attackSummary:
      "Google's incident responders say criminals broke into organizations' cloud accounts and used them to run AI models. The victims received the bills.",
    impact:
      'Google saw fraudulent charges of more than USD 100,000 in a single day, and up to USD 1 million in total in the most severe cases.',
    sourceTitle: 'Google Threat Intelligence Group: AI Threat Tracker, November 2026',
    sourceUrl:
      'https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold',
    libraryRecordId: 'GTIG-AI-Threat-Tracker-Agentic-Threat-Activity-Crosses-a-Sig',
    aiPart: 'target',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['data-centre'],
    storyIds: [],
    defence: null,
    kinds: ['stolen-ai'],
  },
  {
    id: 'AI-GOVE-001',
    title: 'AI tools help bypass an identity check on household records',
    industry: 'Government & Defense',
    date: '2026-12-16',
    attackSummary:
      "Taiwan's digital ministry concluded that an attacker used AI tools to get around the identity check of a government data service. The attacker then read household records through the link between that service and the interior ministry.",
    impact:
      'The ministry says the records of 458,986 households, about 4.6% of the national total, may have been improperly read or downloaded.',
    sourceTitle:
      'Ministry of Digital Affairs, Taiwan: press release, 29 December 2026 (in Chinese)',
    sourceUrl: 'https://moda.gov.tw/press/press-releases/21940',
    libraryRecordId: 'AI-0034',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Critical',
    developing: true,
    buildingIds: ['government-defence-building'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: "The ministry blocked the attacker's addresses, switched off the identity check that was bypassed, and began strengthening the checks between the two systems. It adds that several AI scanning tools together find more than one alone.",
      sourceUrl: 'https://moda.gov.tw/press/press-releases/21940',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-CRYP-001',
    title: "An attacker uses a crypto exchange's own AI tool to spread",
    industry: 'Cryptocurrency / Blockchain',
    date: '2026-10-29',
    attackSummary:
      "Binance's first findings say an attacker controlled one engineer's computer and used an internal AI tool to take over the computers of two more. With a stolen credential, the attacker then reached the service that signs wallet transactions.",
    impact:
      'About USD 6.34 billion in digital assets was affected, and about USD 2.85 billion was frozen or intercepted; Binance says it, not its users, bears the loss.',
    sourceTitle: 'Binance: Security Incident Initial Findings and Response Update, 3 November 2026',
    sourceUrl: 'https://www.binance.com/en/blog/community/3229153443759566763',
    libraryRecordId: 'Binance-Security-Incident-Update-and-Initial-Findings-Report',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'Critical',
    buildingIds: ['digital-asset-exchange-custody-vault'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: 'Binance says it closed the entry points, rebuilt or replaced the affected systems, and added tighter device controls and wallet-service risk controls.',
      sourceUrl: 'https://www.binance.com/en/blog/community/3229153443759566763',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-ENER-001',
    title: 'AI agents attack nuclear safety and energy bodies',
    industry: 'Critical Infrastructure / Energy & OT',
    date: '2026-07',
    attackSummary:
      "Canada's cyber security centre describes an attack on Taiwanese government systems, including nuclear safety and energy organizations. It says the attackers used several AI agents to scout, exploit flaws, change their route and take data.",
    impact:
      'At least 85 accounts and more than 2,500 personnel records were reportedly compromised across the systems attacked.',
    sourceTitle: 'Canadian Centre for Cyber Security: National Cyber Threat Assessment 2027-2028',
    sourceUrl: 'https://www.cyber.gc.ca/en/guidance/national-cyber-threat-assessment-2027-2028',
    libraryRecordId: 'AI-0035',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['power-plant-substation'],
    storyIds: [],
    defence: null,
    kinds: ['hacking'],
  },
  {
    id: 'AI-IOTD-001',
    title: 'Research: AI-written prompts talk robots out of their rules',
    industry: 'Internet of Things (IoT)',
    date: '2024-11',
    attackSummary:
      'In a research test, not an attack, university researchers built a program that writes prompts to get around the safety rules of robots steered by AI. It worked on a robot dog that is sold commercially.',
    impact:
      'The researchers report that the prompts often succeeded in every attempt; the harmful actions were only tests.',
    sourceTitle: 'Jailbreaking LLM-Controlled Robots (University of Pennsylvania)',
    sourceUrl: 'https://arxiv.org/pdf/2410.13691',
    libraryRecordId: 'RoboPAIR-Jailbreaking-LLM-Controlled-Robots',
    aiPart: 'both',
    basis: 'research',
    severity: 'Medium',
    buildingIds: ['smart-home-factory-floor'],
    storyIds: ['robot_fleet_ai'],
    kinds: ['misled-ai'],
  },
  {
    id: 'AI-ITSO-001',
    title: "Malware prompts a developer's own AI tool to search for files",
    industry: 'IT Industry / Software',
    date: '2025-08',
    attackSummary:
      "A poisoned software package ran on a developer's computer, stole an access token and told the AI tool there to list configuration files. Google says intruders later used access that began with the stolen token to enter the company's cloud.",
    impact:
      'The attackers gained full administrator rights in less than 72 hours, took data, shut down production systems and made private code public.',
    sourceTitle: 'Google Cloud: Cloud Threat Horizons Report H1 2026',
    sourceUrl: 'https://services.google.com/fh/files/misc/cloud_threat_horizons_report_h12026.pdf',
    libraryRecordId: 'Cloud-Threat-Horizons-Report-H1-2026',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['software-company'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'Google advises package managers that block automatic install scripts, and giving build systems only the access they need. In this case one such role had far too much.',
      sourceUrl:
        'https://services.google.com/fh/files/misc/cloud_threat_horizons_report_h12026.pdf',
    },
    kinds: ['poisoned-software', 'hacking'],
  },
  {
    id: 'AI-CROS-002',
    title: 'AI agents reportedly do most of the work in a spying campaign',
    industry: 'Cross-Industry',
    date: '2025-09',
    attackSummary:
      'Anthropic says a group it believes, with high confidence, to be state-sponsored tricked its AI coding tool into finding flaws, writing attack code and collecting passwords. It says AI did 80 to 90 percent of the work.',
    impact:
      'Anthropic says about thirty organizations were attacked, a small number were entered, and a large amount of private data was taken.',
    sourceTitle:
      'Anthropic: Disrupting the first reported AI-orchestrated cyber espionage campaign, 13 November 2025',
    sourceUrl: 'https://www.anthropic.com/news/disrupting-AI-espionage',
    libraryRecordId: 'Anthropic-Disrupting-AI-Orchestrated-Espionage-2025',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['data-centre'],
    storyIds: ['server-ai'],
    kinds: ['hacking'],
  },
  {
    id: 'AI-AERO-001',
    title: 'Attackers who use AI get into airline passenger systems',
    industry: 'Aerospace / Aviation / Space',
    date: '2026-09',
    attackSummary:
      'Anthropic says suspected members of a data-theft and extortion group used its AI model to scan for weak systems and break into them quickly. At one airline, they reached systems that hold passenger records.',
    impact:
      'Anthropic says the systems held tens of millions of passenger records; it does not say how many were copied.',
    sourceTitle: 'Anthropic: Threat Intelligence Report, September 2026 (case GTG-50014)',
    sourceUrl: 'https://www.anthropic.com/threat-intelligence-report-september-2026',
    libraryRecordId: 'AI-0048',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['airport'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: 'Anthropic says it banned accounts linked to the group, took measures to detect and disrupt further misuse, and worked with authorities, industry partners and victims.',
      sourceUrl: 'https://www.anthropic.com/threat-intelligence-report-september-2026',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-AUTO-001',
    title: "Attack disrupts Spain's vehicle registration services",
    industry: 'Automotive / Connected Vehicles',
    date: '2026-12',
    attackSummary:
      "Spain's Guardia Civil arrested a man suspected of attacking the national traffic authority. Investigators found signs of an offensive AI tool that can automate stages of a cyberattack.",
    impact:
      'Vehicle registration, ownership transfers and other public services were disrupted, affecting people, dealers and transport companies.',
    sourceTitle:
      'Ministry of the Interior, Spain: Guardia Civil arrest over the cyberattack on the DGT traffic authority (in Spanish)',
    sourceUrl:
      'https://www.interior.gob.es/opencms/es/detalle/articulo/La-Guardia-Civil-detiene-en-Barcelona-al-presunto-autor-del-ciberataque-que-ha-afectado-a-los-servicios-de-la-DGT/',
    libraryRecordId: 'AI-0044',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    developing: true,
    buildingIds: ['street-car', 'government-defence-building'],
    storyIds: [],
    defence: null,
    kinds: ['hacking'],
  },
  {
    id: 'AI-FINA-001',
    title: 'A changed portrait opens 19 bank accounts',
    industry: 'Finance & Banking',
    date: '2025-10',
    attackSummary:
      'Hong Kong police broke up a group that used deepfake technology to replace the portraits on lost identity cards. The changed cards passed the face check of online banking systems.',
    impact:
      'The group opened 19 bank accounts and applied for loans and credit cards worth about HK$220,000.',
    sourceTitle: 'Hong Kong Government: reply on identity theft, 3 June 2026',
    sourceUrl: 'https://www.info.gov.hk/gia/general/202606/03/P2026060300535.htm',
    libraryRecordId: 'AI-0049',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['bank'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'The Hong Kong government points to a stronger check: read the chip in the identity card and compare it with official records, as well as checking the face. Banks plan to add this step by step.',
      sourceUrl: 'https://www.info.gov.hk/gia/general/202606/03/P2026060300535.htm',
    },
    kinds: ['identity-check'],
  },
  {
    id: 'AI-FINA-002',
    title: 'AI attack tool used to take data from financial institutions',
    industry: 'Finance & Banking',
    date: '2026-11',
    attackSummary:
      'The FBI says criminals have used ARTEX, a tool in which AI agents carry out many steps of a break-in. Its campaigns included attacks for money on South Korean financial institutions.',
    impact: 'The FBI says personal information of about 67,000 people was taken.',
    sourceTitle: 'FBI FLASH-20261113-001: Threat Overview of ARTEX',
    sourceUrl: 'https://www.ic3.gov/CSA/2026/261113.pdf',
    libraryRecordId: 'AI-0036',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['bank'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'The FBI advises listing every application that can be reached from the internet, giving accounts only the access they need, and limiting how many customer records one session can request.',
      sourceUrl: 'https://www.ic3.gov/CSA/2026/261113.pdf',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-GOVE-002',
    title: 'An AI-made video leads a court to cancel a town election',
    industry: 'Government & Defense',
    date: '2026-03',
    attackSummary:
      'Before a town election in France, a video made with an AI tool showed the outgoing mayor, with his face and voice, in invented scenes. It was sent to voters individually up to election day.',
    impact:
      "France's highest administrative court cancelled the election, citing the video and the very small gap in votes.",
    sourceTitle: "Conseil d'État (France): decision of 4 December 2026 (in French)",
    sourceUrl: 'https://www.conseil-etat.fr/fr/arianeweb/CE/decision/2026-12-04/516477',
    libraryRecordId: 'AI-0051',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Medium',
    buildingIds: ['government-defence-building'],
    storyIds: [],
    defence: null,
    kinds: ['false-evidence'],
  },
  {
    id: 'AI-TRAV-001',
    title: 'A blended photo wins a genuine passport',
    industry: 'Government Identity & Travel Documents',
    date: '2026-11-06',
    attackSummary:
      "Taiwan's immigration agency says a man used AI to blend his face with another person's and applied for a passport in that person's name. An automatic gate noticed the face difference when he tried to leave.",
    impact:
      "He obtained a passport in another person's name; he was stopped at the border and the case was sent to prosecutors.",
    sourceTitle: 'National Immigration Agency, Taiwan: news release, 7 November 2026 (in Chinese)',
    sourceUrl: 'https://www.immigration.gov.tw/5385/7229/7238/420758/cp_news',
    libraryRecordId: 'AI-0037',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['passport-office-border-gate'],
    storyIds: [],
    defence: {
      kind: 'caught',
      text: 'The automatic border gate flagged that the face did not match, and border officers then questioned the man until he admitted it.',
      sourceUrl: 'https://www.immigration.gov.tw/5385/7229/7238/420758/cp_news',
    },
    kinds: ['identity-check'],
  },
  {
    id: 'AI-TRAV-002',
    title: "Travelers' customs declarations are exposed",
    industry: 'Government Identity & Travel Documents',
    date: '2026-12-22',
    attackSummary:
      "South Korea's customs service found abnormal access to its website for travelers' declarations. It judged this to be hacking that used AI.",
    impact:
      'The service estimates that information about 860,000 people was exposed, including names, birth dates and part of their passport numbers.',
    sourceTitle: 'Korea Customs Service: press release, 25 December 2026 (in Korean)',
    sourceUrl: 'https://www.korea.kr/common/download.do?fileId=198618928&tblKey=GMN',
    libraryRecordId: 'AI-0038',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    developing: true,
    buildingIds: ['airport'],
    storyIds: [],
    defence: null,
    kinds: ['hacking'],
  },
  {
    id: 'AI-HEAL-002',
    title: 'AI coding tool used in extortion attempts on 17 organizations',
    industry: 'Healthcare / Pharmaceutical',
    date: '2025-08',
    attackSummary:
      'Anthropic says a criminal used its AI coding tool to scout networks, collect credentials and break in. The targets included organizations in healthcare and the emergency services.',
    impact:
      'At least 17 organizations were targeted, and the criminal threatened to publish stolen data, sometimes demanding more than USD 500,000.',
    sourceTitle: 'Anthropic: Detecting and countering misuse of AI, August 2025',
    sourceUrl: 'https://www.anthropic.com/news/detecting-countering-misuse-aug-2025',
    libraryRecordId: 'AI-0047',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['hospital-pharmacy'],
    storyIds: ['hospital-ai'],
    kinds: ['hacking'],
  },
  {
    id: 'AI-INSU-001',
    title: 'AI-made consent recordings alleged in a USD 703 million claims case',
    industry: 'Insurance',
    date: '2025-06-30',
    attackSummary:
      'US prosecutors charged five people over false health insurance claims. They allege that the group used AI to make fake recordings of patients agreeing to receive products.',
    impact:
      'Prosecutors allege about USD 703 million in false claims, of which about USD 418 million was paid; the figures cover the whole scheme, not only the AI part.',
    sourceTitle: 'US Department of Justice: National Health Care Fraud Takedown 2025',
    sourceUrl:
      'https://www.justice.gov/opa/pr/national-health-care-fraud-takedown-results-324-defendants-charged-connection-over-146',
    libraryRecordId: 'AI-0039',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['insurance-office'],
    storyIds: [],
    defence: null,
    kinds: ['false-evidence'],
  },
  {
    id: 'AI-INSU-002',
    title: "AI-made records answer an insurer's questions",
    industry: 'Insurance',
    date: '2026-02',
    attackSummary:
      'Two men pleaded guilty to a fraud on a US housing-support program. When insurance companies asked questions, they used AI to make false records.',
    impact: 'The fraud took about USD 3.5 million; AI was used to hide it, not to start it.',
    sourceTitle:
      'US Department of Justice: guilty pleas in Minneapolis Medicaid fraud, 10 February 2026',
    sourceUrl:
      'https://www.justice.gov/opa/pr/fraud-tourists-plead-guilty-minneapolis-medicaid-fraud',
    libraryRecordId: 'AI-0040',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Medium',
    buildingIds: ['insurance-office'],
    storyIds: [],
    defence: null,
    kinds: ['false-evidence'],
  },
  {
    id: 'AI-LEGA-001',
    title: 'A changed face on video asks for signing certificates',
    industry: 'Legal / Notary / eSignature',
    date: '2026-08',
    attackSummary:
      "Spanish police arrested a man suspected of using AI to change his face live on video calls so that it matched forged identity cards. He was trying to get electronic signature certificates in other people's names.",
    impact: 'Police counted 38 attempts using more than 30 identities of real people.',
    sourceTitle:
      'Spanish Interior Ministry: National Police arrest over false signing certificates (in Spanish)',
    sourceUrl:
      'https://www.interior.gob.es/opencms/es/detalle/articulo/La-Policia-Nacional-detiene-a-un-ciberdelincuente-que-utilizaba-una-tecnica-pionera-mediante-IA-para-obtener-certificados-de-firma-electronica/',
    libraryRecordId: 'AI-0043',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['notary-law-office'],
    storyIds: ['notary-ai'],
    kinds: ['identity-check'],
  },
  {
    id: 'AI-MEDI-001',
    title: 'A changed attack program cancels 46,800 streaming accounts',
    industry: 'Media / Entertainment / DRM',
    date: '2025-11',
    attackSummary:
      'Japanese police say a 15-year-old found a weakness in a video streaming service and attacked it with a program he had made and then changed with generative AI. The program sent false cancellation requests.',
    impact:
      "About 46,800 customer accounts were cancelled against their owners' wishes, disrupting the business.",
    sourceTitle:
      'National Police Agency, Japan: cyber threats in the first half of 2026 (in Japanese)',
    sourceUrl:
      'https://www.npa.go.jp/publications/statistics/cybersecurity/data/R8kami/R08_kami_cyber_jousei.pdf',
    libraryRecordId: 'AI-0045',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['cinema-broadcaster'],
    storyIds: [],
    defence: null,
    kinds: ['hacking'],
  },
  {
    id: 'AI-MEDI-002',
    title: 'An AI-made news reader appears on hijacked TV streams',
    industry: 'Media / Entertainment / DRM',
    date: '2023-12',
    attackSummary:
      'US and Israeli agencies say an Iranian cyber group got into internet television services without permission. It used them to show its own messages about the war in Gaza, with a news presenter made by AI.',
    impact:
      'The agencies say the operation affected a US-based internet television company; they do not say how many viewers saw it.',
    sourceTitle:
      'FBI, US Treasury and Israel National Cyber Directorate: New Tradecraft of Iranian Cyber Group, 30 October 2024',
    sourceUrl: 'https://www.ic3.gov/CSA/2024/241030.pdf',
    libraryRecordId: 'AI-0046',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Medium',
    buildingIds: ['cinema-broadcaster'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'The agencies advise regular software updates, watching served content for unexpected changes, and giving the web server only the rights it needs.',
      sourceUrl: 'https://www.ic3.gov/CSA/2024/241030.pdf',
    },
    kinds: ['hacking', 'false-evidence'],
  },
  {
    id: 'AI-RETA-001',
    title: 'AI face videos beat a fair-sale check',
    industry: 'Retail & E-Commerce',
    date: '2025-09',
    attackSummary:
      'A buyer in China paid for photos of strangers and had them turned into moving faces with AI. The videos passed the face check of an online sale that limits how often each account may buy.',
    impact:
      'More than 60 bottles of a sought-after spirit were bought for resale, and a court sentenced the buyer and two helpers.',
    sourceTitle:
      'Zhejiang Political and Legal Affairs Commission: court case report, 22 September 2025 (in Chinese)',
    sourceUrl: 'https://www.pazjw.gov.cn/shuoan/202509/t20250922_31244162.shtml',
    libraryRecordId: 'AI-0052',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Medium',
    buildingIds: ['shop-till-card'],
    storyIds: [],
    defence: null,
    kinds: ['identity-check'],
  },
  {
    id: 'AI-RETA-002',
    title: 'AI pictures of rotten fruit win refunds',
    industry: 'Retail & E-Commerce',
    date: '2026-06',
    attackSummary:
      'A man in China received good fruit from online shops, then used AI to make pictures in which it looked rotten. He sent them to customer service and got his money back without returning the goods.',
    impact:
      'He did this more than 100 times, for fruit worth more than RMB 16,000, and was sentenced to one year in prison.',
    sourceTitle: "Rudong People's Procuratorate: court case report, 24 June 2026 (in Chinese)",
    sourceUrl: 'https://ntrd.jsjc.gov.cn/zt/fzxw/202606/t20260624_1339471.shtml',
    libraryRecordId: 'AI-0053',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Low',
    buildingIds: ['shop-till-card'],
    storyIds: [],
    defence: {
      kind: 'caught',
      text: "The shopping platform's data monitoring showed many refund-only orders going to one address, and it reported them to the police.",
      sourceUrl: 'https://ntrd.jsjc.gov.cn/zt/fzxw/202606/t20260624_1339471.shtml',
    },
    kinds: ['false-evidence'],
  },
  {
    id: 'AI-PCIN-001',
    title: 'AI-assisted intruders take millions of payment card records',
    industry: 'Payment Card Industry',
    date: '2026-09',
    attackSummary:
      'Anthropic says suspected members of an extortion group, who used its AI model to speed up break-ins, took data from a technology provider. They then put the stolen data on a public website to press the victim to pay.',
    impact:
      'More than a terabyte was taken, including millions of payment card records and hundreds of thousands of national identifiers.',
    sourceTitle: 'Anthropic: Threat Intelligence Report, September 2026 (case GTG-50014)',
    sourceUrl: 'https://www.anthropic.com/threat-intelligence-report-september-2026',
    libraryRecordId: 'AI-0048',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['shop-till-card'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: 'Anthropic says it banned accounts linked to the group, took measures to detect and disrupt further misuse, and worked with authorities, industry partners and victims.',
      sourceUrl: 'https://www.anthropic.com/threat-intelligence-report-september-2026',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-TELE-001',
    title: 'A cloned voice calls voters with the top trust mark',
    industry: 'Telecommunications',
    date: '2024-01',
    attackSummary:
      "Two days before a US primary election, voters received calls in an AI-made copy of the president's voice from a false number. One telephone company had given the calls the highest level of caller identity trust.",
    impact:
      'The calls told voters not to vote; the company agreed to pay a USD 1 million civil penalty.',
    sourceTitle:
      'US Federal Communications Commission: settlement with Lingo Telecom, 21 August 2024',
    sourceUrl: 'https://docs.fcc.gov/public/attachments/DOC-404951A1.pdf',
    libraryRecordId: 'AI-0054',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['telecom-mast-exchange'],
    storyIds: ['telecom-ai'],
    kinds: ['copied-person'],
  },
  {
    id: 'AI-TELE-002',
    title: 'A copied family voice on the phone robs older people',
    industry: 'Telecommunications',
    date: '2026-02-26',
    attackSummary:
      "China's Supreme People's Court describes a case in which a helper visited older people at home and phoned an accomplice. The accomplice used AI to copy a relative's voice, and the helper took the cash.",
    impact:
      'Three older people lost RMB 60,000 in total, and a court sentenced the helper to two years and one month in prison.',
    sourceTitle:
      "Supreme People's Court of China: typical fraud cases, 26 February 2026 (in Chinese)",
    sourceUrl: 'https://www.court.gov.cn/zixun/xiangqing/490051.html',
    libraryRecordId: 'AI-0056',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Medium',
    buildingIds: ['telecom-mast-exchange'],
    storyIds: [],
    defence: null,
    kinds: ['copied-person'],
  },
  {
    id: 'AI-EDUC-001',
    title: 'Stolen identities and "super intelligence" coursework collect student aid',
    industry: 'Education / Research',
    date: '2026-10-29',
    attackSummary:
      'The US Justice Department announced charges over a scheme that enrolls false students with stolen identities to collect student aid. It says fraudsters even use "super intelligence" to complete the coursework, so that the payments continue.',
    impact:
      'The FBI has identified more than USD 32 million in losses in similar schemes; this is the whole fraud, not only the part with "super intelligence".',
    sourceTitle: 'US Department of Justice: ghost student fraud indictments, 29 October 2026',
    sourceUrl:
      'https://www.justice.gov/opa/pr/justice-department-unveils-indictments-nationwide-ghost-student-fraud-scam-linked-kenyan',
    libraryRecordId: 'AI-0041',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['university-campus'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: 'Investigators found 830,840 student-aid IDs that may be fraudulent and recommended that the Department of Education disable them.',
      sourceUrl:
        'https://www.justice.gov/opa/pr/justice-department-unveils-indictments-nationwide-ghost-student-fraud-scam-linked-kenyan',
    },
  },
  {
    id: 'AI-SEMI-001',
    title: 'Engineer convicted of stealing AI chip secrets',
    industry: 'Semiconductors / Secure Elements',
    date: '2026-01-29',
    attackSummary:
      'A US jury convicted a former Google engineer of copying trade secrets about the chips and software that run large AI models. AI technology was the thing stolen, not the method.',
    impact:
      'He took thousands of pages and was convicted on seven counts of economic espionage and seven of theft of trade secrets.',
    sourceTitle: 'US Department of Justice: conviction for theft of AI technology, 30 January 2026',
    sourceUrl:
      'https://www.justice.gov/opa/pr/former-google-engineer-found-guilty-economic-espionage-and-theft-confidential-ai-technology',
    libraryRecordId: 'AI-0042',
    aiPart: 'target',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['chip-factory'],
    storyIds: [],
    defence: null,
    kinds: ['stolen-ai'],
  },
  {
    id: 'AI-SEMI-002',
    title: 'AI agents break into a semiconductor company',
    industry: 'Semiconductors / Secure Elements',
    date: '2026-11-12',
    attackSummary:
      'Unit 42, a security vendor, reports that attackers used the AI framework Cairn against at least 19 organizations, seven of them in the chip and advanced manufacturing supply chain. At one semiconductor company, they guessed a password that worked for several accounts.',
    impact:
      'Unit 42 says the attackers took user and email lists there and created administrator accounts in the production system.',
    sourceTitle:
      'Palo Alto Networks Unit 42: Attackers Use Autonomous AI to Target Semiconductor, Defense and Civil Society Sectors',
    sourceUrl: 'https://unit42.paloaltonetworks.com/cairn-framework-ai-autonomous-attacks/',
    libraryRecordId: 'AI-0058',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'vendor',
    severity: 'High',
    buildingIds: ['chip-factory'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'Unit 42 says basic measures still work against AI-run attacks: careful handling of accounts and passwords, fewer exposed systems, and software patches.',
      sourceUrl: 'https://unit42.paloaltonetworks.com/cairn-framework-ai-autonomous-attacks/',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-LOGI-001',
    title: 'AI-assisted intruder enters a logistics company',
    industry: 'Supply Chain / Logistics',
    date: '2026-10-04',
    attackSummary:
      "CrowdStrike, a security vendor, reports an intrusion at a US logistics company that was almost certainly run with an AI agent or an AI-assisted framework under human guidance. The intruder worked through the company's single sign-on server.",
    impact:
      'CrowdStrike says the intruder copied the user directory, changed four passwords and made sign-in tickets for six other applications.',
    sourceTitle: 'CrowdStrike: LLM-Assisted Campaign Against Apereo CAS',
    sourceUrl:
      'https://www.crowdstrike.com/en-us/blog/crowdstrike-observed-llm-assisted-campaign-against-apereo-cas/',
    libraryRecordId: 'AI-0059',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'vendor',
    severity: 'Medium',
    buildingIds: ['container-port'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'CrowdStrike advises updating the sign-on server (Apereo CAS 7.3.8.3 or later) and limiting which outside addresses it may contact.',
      sourceUrl:
        'https://www.crowdstrike.com/en-us/blog/crowdstrike-observed-llm-assisted-campaign-against-apereo-cas/',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-RAIL-001',
    title: 'A false picture of a broken bridge stops trains',
    industry: 'Rail / Transit',
    date: '2025-12',
    attackSummary:
      'A picture made with AI appeared to show damage to a railway bridge in Lancaster, England. The railway treated it like any unconfirmed warning and checked the bridge.',
    impact:
      'Trains were cancelled; the government says staff verify such reports quickly without lowering safety.',
    sourceTitle: 'UK Parliament: Department for Transport written answer HL12767, 22 December 2025',
    sourceUrl:
      'https://questions-statements.parliament.uk/written-questions/detail/2025-12-08/hl12767',
    libraryRecordId: 'AI-0057',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'Medium',
    buildingIds: ['train-station-railway'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: "Network Rail does not rely on a picture alone. It checks such reports against drivers' reports, cameras and sensors on the structure, and sends staff to inspect.",
      sourceUrl:
        'https://questions-statements.parliament.uk/written-questions/detail/2025-12-08/hl12767',
    },
    kinds: ['false-evidence'],
  },
  {
    id: 'AI-CROS-001',
    title: 'A false finance chief on video orders payments',
    industry: 'Cross-Industry',
    date: '2024-01',
    attackSummary:
      'An employee in Hong Kong was invited to a video meeting with a person who appeared to be the finance chief of the head office. Police believe the meeting was recorded in advance and made with deepfake technology from public videos.',
    impact:
      'The employee approved transfers to five bank accounts, a loss of about HK$200 million.',
    sourceTitle: 'Hong Kong Government: reply on deepfake fraud, 26 June 2024',
    sourceUrl: 'https://www.info.gov.hk/gia/general/202406/26/P2024062600192.htm',
    libraryRecordId: 'AI-0050',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'official',
    severity: 'High',
    buildingIds: ['office-tower-every-organisation'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: "Hong Kong police advise testing who is on the screen: ask the person to make certain movements, use the conversation to test who it is, and confirm a relative's or friend's request for money with a phone call.",
      sourceUrl: 'https://www.info.gov.hk/gia/general/202406/26/P2024062600192.htm',
    },
    kinds: ['copied-person'],
  },
  {
    id: 'AI-CLOU-002',
    title: 'Intruder copies the code of two AI models',
    industry: 'Cloud Computing / Data Centers',
    date: '2026-12-24',
    attackSummary:
      'Google says an attacker exploited a vulnerability involving an employee credential and entered a separate cloud environment used for testing AI models. The notice does not say that the attacker used AI.',
    impact:
      'Code from versions of two widely available AI models was copied; Google found no sign of access to customer, user or training data.',
    sourceTitle: 'Google: Unauthorized exfiltration from a testing environment',
    sourceUrl:
      'https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/',
    libraryRecordId: 'AI-0060',
    aiPart: 'target',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    developing: true,
    buildingIds: ['data-centre'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: "Google says its security teams blocked the attacker's access to the testing environment.",
      sourceUrl:
        'https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/',
    },
    kinds: ['stolen-ai'],
  },
  {
    id: 'AI-HEAL-001',
    title: 'A hospital group takes systems offline after a cyberattack',
    industry: 'Healthcare / Pharmaceutical',
    date: '2026-12',
    attackSummary:
      'Orlando Health, a US hospital group, took selected systems offline after a cyberattack. It said it was defending some systems against ARTEX, which it calls an AI-enabled hacking tool.',
    impact:
      'Staff worked for days without some systems, and on 24 December patients could not yet book appointments, pay bills or request prescription refills through its patient account.',
    sourceTitle: 'Orlando Health: cyber event updates',
    sourceUrl: 'https://www.orlandohealth.com/updates',
    libraryRecordId: 'AI-0061',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'Critical',
    developing: true,
    buildingIds: ['hospital-pharmacy'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: 'Orlando Health says it took selected systems offline on purpose, to protect its patients, staff and organization, and is working with industry experts to restore access.',
      sourceUrl: 'https://www.orlandohealth.com/updates',
    },
    kinds: ['hacking'],
  },
  {
    id: 'AI-EDUC-002',
    title: 'Exam board shuts its financial-aid form after an intrusion',
    industry: 'Education / Research',
    date: '2026-11',
    attackSummary:
      'College Board, which runs US university entrance exams, found unauthorized activity in its account and financial-aid systems. Its preliminary assessment is that sophisticated AI tools were involved.',
    impact:
      'Intruders reached basic account information of some users; the aid application was still offline on 18 December and expected back in January 2027.',
    sourceTitle: 'College Board: security incident updates',
    sourceUrl: 'https://newsroom.collegeboard.org/securityupdates',
    libraryRecordId: 'AI-0062',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    developing: true,
    buildingIds: ['university-campus'],
    storyIds: [],
    kinds: ['hacking'],
    defence: {
      kind: 'done',
      text: 'College Board reset user passwords as an added precaution and restored account functions step by step. By 15 December 2026 all account functions were available again, but its financial-aid application, CSS Profile, was still offline.',
      sourceUrl: 'https://newsroom.collegeboard.org/securityupdates',
    },
  },
  {
    id: 'AI-CRYP-002',
    title: 'A copied staff voice opens 27 customer accounts',
    industry: 'Cryptocurrency / Blockchain',
    date: '2023-08-27',
    attackSummary:
      "An employee of the software company Retool entered a password on a false sign-in page. The attacker then phoned with an AI-made copy of a colleague's voice and got one more sign-in code.",
    impact:
      'The attacker took over the accounts of 27 customers, all in the crypto industry; Retool later reversed the takeovers.',
    sourceTitle: "Retool: When MFA isn't actually MFA, 13 September 2023",
    sourceUrl: 'https://retool.com/blog/mfa-isnt-mfa',
    libraryRecordId: 'AI-0063',
    aiPart: 'method',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'High',
    buildingIds: ['digital-asset-exchange-custody-vault', 'software-company'],
    storyIds: [],
    defence: {
      kind: 'advice',
      text: 'Retool says hardware security keys (FIDO2) resist this attack, because there is no code to give away. It also keeps a person in the loop for important actions.',
      sourceUrl: 'https://retool.com/blog/mfa-isnt-mfa',
    },
    kinds: ['copied-person'],
  },
  {
    id: 'AI-ITSO-002',
    title: 'A message to an AI helper opens the way to a false release',
    industry: 'IT Industry / Software',
    date: '2026-02-17',
    attackSummary:
      'The maker of the coding tool Cline let an AI read public bug reports, and a report could contain hidden orders for it. After the flaw became public, an outsider used an exposed publishing token to release an unauthorized version.',
    impact:
      'The false version was available for about eight hours; the added package was harmless and no user data was taken.',
    sourceTitle: 'Cline: Post-mortem of the unauthorized npm release, 24 February 2026',
    sourceUrl: 'https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm',
    libraryRecordId: 'AI-0064',
    aiPart: 'target',
    basis: 'incident',
    sourceKind: 'own-platform',
    severity: 'Medium',
    buildingIds: ['software-company'],
    storyIds: [],
    defence: {
      kind: 'done',
      text: 'Cline removed the AI helper that read public reports and ended long-lived publishing tokens. Any future automation may only read and cannot run commands.',
      sourceUrl: 'https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm',
    },
    kinds: ['misled-ai', 'poisoned-software'],
  },
]

const DATE_RE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/

/** What is wrong with a set of records, in words; empty when every record can be shown. */
export function aiAttackProblems(records: readonly AiAttackRecord[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const r of records) {
    const name = r.id || '(no id)'
    if (seen.has(r.id)) out.push(`${name}: used twice`)
    seen.add(r.id)
    const required = {
      id: r.id,
      title: r.title,
      industry: r.industry,
      'attack summary': r.attackSummary,
      impact: r.impact,
      'source title': r.sourceTitle,
      'library record': r.libraryRecordId,
    }
    for (const [field, value] of Object.entries(required))
      if (!value?.trim()) out.push(`${name}: no ${field}`)
    if (!/^https:\/\//.test(r.sourceUrl)) out.push(`${name}: the source address is not https`)
    if (!DATE_RE.test(r.date)) out.push(`${name}: the date is not YYYY, YYYY-MM or YYYY-MM-DD`)
    if (!AI_ATTACK_BASES.includes(r.basis)) out.push(`${name}: unknown basis`)
    if (!AI_ATTACK_PARTS.includes(r.aiPart)) out.push(`${name}: unknown part of AI`)
    if (!AI_ATTACK_SEVERITIES.includes(r.severity)) out.push(`${name}: unknown severity`)
    if (r.basis === 'incident' && !(r.sourceKind && AI_ATTACK_SOURCE_KINDS.includes(r.sourceKind)))
      out.push(`${name}: an incident must say who reports it`)
    if (r.basis === 'research' && r.sourceKind) out.push(`${name}: research has no source kind`)
    if (r.defence) {
      if (!AI_DEFENCE_KINDS.includes(r.defence.kind)) out.push(`${name}: unknown kind of defense`)
      if (!r.defence.text.trim()) out.push(`${name}: no defense text`)
      if (!/^https:\/\//.test(r.defence.sourceUrl))
        out.push(`${name}: the defense source address is not https`)
    }
  }
  return out
}

/** Whether AI was the method (or the target) of a case; a case of both kinds counts in each. */
export const aiHadPart = (r: Pick<AiAttackRecord, 'aiPart'>, part: 'method' | 'target'): boolean =>
  r.aiPart === part || r.aiPart === 'both'

/** The records in list order: most urgent first, then newest, then by id. */
export function loadAiAttackRecords(
  records: readonly AiAttackRecord[] = AI_ATTACK_RECORDS
): AiAttackRecord[] {
  const rank = (r: AiAttackRecord) => AI_ATTACK_SEVERITIES.indexOf(r.severity)
  return [...records].sort(
    (a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date) || a.id.localeCompare(b.id)
  )
}

export function aiAttackById(id: string): AiAttackRecord | undefined {
  return AI_ATTACK_RECORDS.find((r) => r.id === id)
}

/** The records that retell or are retold by a City story: named by the record, or the same source. */
export function aiAttacksForStory(
  story: { id: string; kind: string; recordId?: string },
  records: readonly AiAttackRecord[] = AI_ATTACK_RECORDS
): AiAttackRecord[] {
  if (story.kind !== 'ai') return []
  return records.filter(
    (r) =>
      r.storyIds.includes(story.id) || (!!story.recordId && r.libraryRecordId === story.recordId)
  )
}

/** The published incident an AI story is based on, if any; a research record is not a reported case. */
export function reportedCaseForStory(
  story: { id: string; kind: string; recordId?: string },
  records: readonly AiAttackRecord[] = AI_ATTACK_RECORDS
): AiAttackRecord | undefined {
  return aiAttacksForStory(story, records).find((r) => r.basis === 'incident')
}
