// SPDX-License-Identifier: AGPL-3.0-only
// What the documents behind each City story really say, step by step. A story's scene is a drawn
// illustration; this file holds the part a reader can look up. A document is given only words it
// contains. A step that no document covers is marked in the story as our own explanation.
import type { StoryPhase } from './cityStories'

export interface StorySource {
  /**
   * The Threats, Library or AI library record of a further document. Absent for the story's own
   * source, which the story names itself (`recordId` or `citedSource`).
   */
  recordId?: string
  /** By step: what the document says about it, in plain words, with the place it says so. */
  says: Partial<Record<StoryPhase, string>>
}

export interface StorySourceNotes {
  sources: StorySource[]
  /** Steps whose own text only retells the story's source: they need no second telling. */
  retells?: StoryPhase[]
}

export const STORY_SOURCES: Readonly<Record<string, StorySourceNotes>> = {
  bank_archive: {
    sources: [
      {
        says: {
          breach:
            'UK regulators warn of “harvest now, decrypt later”: customer data intercepted today may still be sensitive when a powerful enough quantum computer exists (paragraph 2.2).',
          impact:
            'Data taken today could be disclosed later (paragraph 2.2). That it cannot be recalled is our own point.',
        },
      },
      {
        recordId: 'FINMA-Guidance-05-2026',
        says: {
          fix: 'The Swiss regulator recommends protecting data that must stay secret for a long time first, with post-quantum algorithms. It lists ML-KEM (FIPS 203) among them (section 3).',
        },
      },
    ],
  },
  scada: {
    sources: [
      {
        says: {
          breach:
            'Israel’s cyber directorate lists forged signatures on software and firmware as a quantum risk. It adds that industrial control systems are a special problem, because they are bought rarely and their signature check is hard to replace (pages 1 and 2, in Hebrew).',
          fix: 'The alert advises adding resistant algorithms, at first in parallel with today’s (page 2). It names no algorithm for controllers.',
        },
      },
    ],
  },
  iot_firmware: {
    sources: [
      {
        says: {
          breach:
            'Israel’s cyber directorate lists forged signatures on firmware, the software inside devices, as a quantum risk (page 1, in Hebrew).',
        },
      },
      {
        recordId: 'NSA CNSA 2.0 FAQ',
        says: {
          fix: 'The US National Security Agency lists ML-DSA for signatures of any kind, firmware included, and LMS and XMSS for signing firmware and software. Its rules are for US national security systems.',
        },
      },
    ],
  },
  cloud_backup: {
    sources: [
      {
        says: {
          breach:
            'The Cloud Security Alliance warns that attackers can capture encrypted traffic today and hold it until quantum computers can break the RSA or elliptic-curve keys. It names backups and archives among the data to protect.',
          fix: 'The paper recommends a combined (hybrid) key exchange with ML-KEM during the change, locking stored data keys again with ML-KEM, and AES-256 for the data.',
        },
      },
    ],
  },
  dnssec: {
    sources: [
      {
        says: {
          breach:
            'A 2026 research preprint says an attacker with a quantum computer could forge these signatures and send users to a false address (section 3.7).',
          attacker:
            'The preprint says such an attacker could impersonate whole parts of the address book (section 3.7).',
          impact:
            'The preprint says the attack could go undetected in the address lookup (section 3.7). The website certificate is our own addition.',
        },
      },
      {
        recordId: 'CROSS-009',
        says: {
          fix: 'The draft plan behind this record lists SLH-DSA, ML-DSA, Falcon, XMSS and LMS as candidates, and warns that ML-DSA and SLH-DSA signatures are too large for a normal DNS answer.',
        },
      },
    ],
  },
  tpm_attest: {
    sources: [
      {
        says: {
          breach:
            'An internet standards draft says a quantum computer could break the RSA or ECDSA signatures on firmware updates, so attackers could spread malicious ones (section 7).',
          impact:
            'The draft says malicious firmware would undermine all other protections of such a chip (section 7).',
          fix: 'The draft says ML-DSA may work for firmware. It calls two hash-based signatures, LMS and XMSS, good candidates and says a third, SLH-DSA, may work too (section 7.1). It is a draft, not a finished standard.',
        },
      },
    ],
  },
  water_control: {
    sources: [
      {
        says: {
          breach:
            'The US cybersecurity agency CISA warns that attackers could pose as trusted sources and tamper with information undetected. It writes about industrial control systems in general, not about water.',
          attacker:
            'CISA describes an attacker in the middle who changes commands and reports “virtually undetected”.',
          impact:
            'CISA says attackers may misrepresent what a system really does to those who monitor it.',
          fix: 'CISA advises strong network separation, quantum-resistant algorithms where appropriate, and planning the change into equipment upgrades. It names no algorithm: ML-DSA is our example.',
          normal:
            'CISA lists remote connections over the internet among the places where these systems may use public-key methods. Many links inside a plant have no such protection and can be falsified today, without a quantum computer: that is our own addition.',
        },
      },
    ],
  },
  cab_fleet_control: {
    sources: [
      {
        says: {
          normal:
            'An industry report by GSMA and 5GAA lists fleet management and remote assistance among the connected services of vehicles, and says makers use protected internet connections (sections 4.3 and 5.1).',
          breach:
            'The report says quantum computers could break the methods behind such connections, and that lost proof of origin can undermine trust in remote services (sections 3.3 and 4.4).',
          impact:
            'The report expects service disruption and safety consequences (section 4.4). It does not describe an attack on a cab fleet: that scene is ours.',
        },
      },
      {
        recordId: 'draft-ietf-tls-mldsa-06',
        says: {
          fix: 'This internet draft describes how a server can prove its identity with ML-DSA in TLS 1.3, the usual protection of internet connections.',
        },
      },
      {
        recordId: 'UNECE-WP29-R155',
        says: {
          normal:
            'The UN regulation says a vehicle shall verify the authenticity and integrity of the messages it receives (Annex 5, measure M10).',
        },
      },
    ],
  },
  ami: {
    sources: [
      {
        says: {
          breach:
            'A research inventory says industrial plants are open to impersonated devices if certificates can be forged (section V-B). It writes about devices in general, not about meters.',
        },
      },
      {
        recordId: 'OMS-Specification-Vol2-Annex-F-Security-Mode-13-TLS',
        says: {
          normal:
            'An open metering specification requires meters’ gateways to use ECDSA signatures and certificates in this security mode (Annex F).',
        },
      },
    ],
  },
  national_eid: {
    sources: [
      {
        says: {
          breach:
            'A research inventory says a forged issuer certificate would let attackers produce counterfeit passports or identity cards that pass automated checks (section V-A.7).',
          attacker:
            'The paper explains that each country’s own authority is the starting point of trust for its cards (section V-A.7).',
          impact:
            'The paper expects identity fraud and people getting around entry restrictions (section V-A.7).',
        },
      },
      {
        recordId: 'SP-800-78-6-Cryptographic-Algorithms-and-Key-Sizes-for-PIV',
        says: {
          fix: 'For US government staff cards, NIST’s 2026 working drafts plan ML-DSA signatures and ML-KEM. They are drafts, and not about national identity cards.',
        },
      },
    ],
  },
  passport_gate: {
    sources: [
      {
        says: {
          breach:
            'An ICAO paper says an attacker with a quantum computer could calculate a country’s signing keys and issue passports that would appear genuine to the check (paragraph 3.2). What the gates hold is our own explanation.',
          attacker:
            'An ICAO paper says an attacker with a quantum computer could calculate a country’s signing keys and issue passports that would appear genuine to the check (paragraph 3.2).',
          impact:
            'The paper says cryptography would no longer protect the data on the chip, and checks would fall back on looking at the document itself.',
          fix: 'The paper compares ML-DSA, SLH-DSA, Falcon, LMS and XMSS and recommends starting work on a specification.',
        },
      },
    ],
  },
  cloud_kms: {
    sources: [
      {
        says: {
          breach:
            'The Cloud Security Alliance says that if a data key is locked with RSA or elliptic curves, a future quantum attacker may reach the keys below it.',
          impact: 'The article says a traditional key at the top leaves the whole chain exposed.',
          fix: 'The article says to start with the key at the top, and names ML-KEM, ML-DSA and SLH-DSA as the new standards. It does not write about keys that customers bring: that part is our own explanation.',
        },
      },
    ],
  },
  diploma: {
    sources: [
      {
        says: {
          breach:
            'A W3C draft says a quantum computer could recover the private key behind a traditional signature (security considerations). It writes about digital credentials in general, not only degrees.',
          impact:
            'The draft says forged credentials would be indistinguishable from real ones by a signature check alone (introduction).',
          fix: 'The draft proposes a “witness list” of issued credentials, which may be signed with a quantum-resistant signature (introduction). It is a draft, not a finished standard.',
        },
      },
    ],
  },
  suci_privacy: {
    sources: [
      {
        says: {
          normal:
            'The mobile industry body GSMA explains that the phone hides the permanent subscriber number before sending it (section 4.8).',
          breach:
            'GSMA says these subscriber numbers are open to a “store now, decrypt later” attack (section 4.8.5).',
          impact:
            'GSMA says that whoever can open the hidden number can track the user (section 4.8.2).',
          fix: 'GSMA says ML-KEM seems the most suitable protection for the subscriber number (section 4.8.3).',
        },
      },
      {
        recordId: 'PQ-SUCI-MLKEM-Profile-C-2025',
        says: {
          fix: 'A 2025 paper proposes and measures this with Kyber-512, the earlier form of ML-KEM. It calls the scheme “Profile C”; the 5G standards define only A and B (section 5.3).',
        },
      },
    ],
  },
  private_messaging: {
    sources: [
      {
        says: {
          breach:
            'The US agency CISA says attackers use spyware to gain unauthorized access to a victim’s messaging app.',
          attacker:
            'CISA says attackers use tricks on people to deliver the spyware, and mostly go after officials, the military, politicians and civil society groups.',
        },
      },
      {
        recordId: 'Mobile-Communications-Best-Practice-Guidance',
        says: {
          normal:
            'CISA’s advice for mobile phones starts with using only end-to-end encrypted communication.',
          fix: 'The same CISA advice tells iPhone users at high risk to enable Lockdown Mode.',
        },
      },
    ],
  },
  'bank-ai': {
    sources: [
      {
        says: {
          breach:
            'The FBI says criminals get into bank accounts with AI-made audio clips of the account holders. The voice check at this bank is our own example.',
          attacker:
            'The FBI says generative AI learns from examples and makes something new from them, and that criminals use AI-made audio clips to pass as account holders. It does not say where the recordings come from or how the criminals contact the bank.',
          fix: 'The FBI advises people to limit online recordings of their voice, and to hang up and call the bank back on a number they looked up themselves.',
        },
      },
      {
        recordId: 'NIST-SP-800-63B-4',
        says: {
          impact:
            'US sign-in guidance says that a comparison based on voice shall not be used (section 3.2.3.2). Why a false call is hard to tell apart is our own explanation.',
          fix: 'US sign-in guidance rules out voice as proof, and describes sign-in methods that resist phishing by using a cryptographic key (section 3.2.5).',
        },
      },
    ],
  },
  'notary-ai': {
    sources: [
      {
        says: {
          breach:
            'Spanish police say AI changed the suspect’s face on screen in real time to match the photo on a forged identity card (notice in Spanish).',
          fix: 'The police notice gives no advice. It says the issuer’s security staff saw the suspect’s real face for barely a second.',
        },
      },
    ],
    retells: ['normal', 'attacker', 'impact'],
  },
  rail_signaling: {
    sources: [
      {
        says: {
          normal:
            'The European train-control specification says data is protected with an authentication code that rests on a shared secret key (section 4.1.1.4).',
          breach:
            'The specification delivers those keys over connections protected with digital certificates and RSA (section 6.2.4). It does not discuss quantum computers.',
        },
      },
      {
        recordId: '49-CFR-Part-236-Subpart-I-Positive-Train-Control-Systems',
        says: {
          normal:
            'US rules for train control also require cryptographic authentication of all wireless messages (section 236.1033).',
          fix: 'US rules require withdrawing a key when its algorithm reaches the end of its life (section 236.1033).',
        },
      },
      {
        recordId: 'TRAKS-ERTMS-Key-Management-ACSAC-2017',
        says: {
          breach:
            'Researchers point out that key delivery based on RSA is not secure against quantum computers.',
          fix: 'Researchers propose another way: deliver the keys with shared secrets only, without certificates.',
        },
      },
    ],
  },
  bitcoin: {
    sources: [
      {
        says: {
          breach:
            'A Federal Reserve paper says the method that authenticates Bitcoin signatures can be solved by a quantum algorithm.',
          impact:
            'The paper says vulnerable Bitcoin addresses may include early ones, reused ones and those of a type called Taproot. It adds that this list is untested.',
        },
      },
      {
        recordId: 'Bitcoin-BIP360-P2QRH',
        says: {
          fix: 'A draft proposal adds an address type that resists attacks on public keys exposed for a long time. Its authors intend a separate proposal for post-quantum signatures.',
        },
      },
    ],
  },
  vehicle_update: {
    sources: [
      {
        says: {
          breach:
            'A research inventory says update systems for vehicles check signatures made with RSA or ECDSA, and lists forged signatures and malicious updates as the risk (section IV-B and table II).',
          attacker:
            'The inventory names malicious software as the result of a forged signature (table II).',
        },
      },
      {
        recordId: 'FuSeCar-D3-1-Selection-of-Candidate-PQC-Algorithms',
        says: {
          fix: 'A European research project on cars evaluates Dilithium, the earlier form of ML-DSA, and Falcon for proving that updates are genuine.',
        },
      },
      {
        recordId: 'NSA CNSA 2.0 FAQ',
        says: {
          fix: 'US rules for national security systems, not for cars, allow ML-DSA and LMS for signing firmware.',
        },
      },
      {
        recordId: 'Uptane-Standard-2-1-0',
        says: {
          attacker:
            'Uptane, a standard for car updates, spreads the signing over several roles, so that losing one key does not necessarily affect the security of the whole system.',
        },
      },
    ],
  },
  ehr_exchange: {
    sources: [
      {
        says: {
          breach:
            'The US agency CISA describes attackers who capture encrypted data and hold on to it until a quantum computer can break the encryption (page 3).',
          attacker:
            'CISA names personal health information among the data that must stay secret for a long time.',
        },
      },
      {
        recordId: 'NIST IR 8547',
        says: {
          fix: 'NIST says organizations should migrate to ML-KEM or other approved quantum-resistant techniques (section 4.1.3). The CISA paper is from 2022 and names no algorithm.',
        },
      },
    ],
  },
  v2x: {
    sources: [
      {
        says: {
          normal:
            'A study by the European standards body ETSI says these road messages are sent openly, each with a signature (section 4.3.1).',
          breach:
            'ETSI sees a substantial risk that attackers pose as trusted senders (section 4.4).',
          attacker:
            'ETSI sees a substantial risk that attackers pose as trusted senders (section 4.4).',
          impact:
            'ETSI says the trust model can collapse, and that every asset in it has to be migrated to restore trust.',
          fix: 'ETSI intends a move from ECDSA to a quantum-safe signature of equal strength, and marks the first standardized ones as unsuitable for this radio link (section 5.3.2, table 7).',
        },
      },
    ],
  },
  signed_code: {
    sources: [
      {
        says: {
          breach:
            'Israel’s cyber directorate lists forged signatures on software as a quantum risk, and RSA among the methods that can be broken (page 1, in Hebrew).',
        },
      },
      {
        recordId: 'NSA CNSA 2.0 FAQ',
        says: {
          fix: 'The US National Security Agency lists ML-DSA, and for software and firmware also LMS and XMSS. Its rules are for US national security systems.',
        },
      },
      {
        recordId: 'FIPS 205',
        says: {
          fix: 'SLH-DSA is a US federal standard for post-quantum signatures.',
        },
      },
    ],
  },
  instant_payment: {
    sources: [
      {
        says: {
          fix: 'An analysis of the case says Swift launched a feature in 2019 that checks payment messages as they are sent, against rules set by the customer (section 3.3). That it can spot uncharacteristic payments is Swift’s own claim. That stronger cryptography would not stop this is our own conclusion.',
        },
      },
    ],
    retells: ['breach', 'attacker', 'impact'],
  },
  classified_comms: {
    sources: [
      {
        says: {
          fix: 'The US National Security Agency lists ML-KEM-1024 for all classification levels.',
        },
      },
      {
        recordId: 'NIST IR 8547',
        says: {
          breach:
            'NIST warns that attackers collect encrypted data now and plan to decrypt it once quantum computers are powerful enough, and names government secrets among the data at risk (executive summary and section 2).',
        },
      },
    ],
  },
  routing_origin: {
    sources: [
      {
        says: {
          normal:
            'The article explains that the owner of an internet address publishes a signed record of who may announce it.',
          breach:
            'The article says a quantum computer that can break RSA lets an attacker forge any signature in this system.',
          attacker:
            'The article says the attacker could even withdraw the genuine record, so that the false route is the only one left.',
          impact:
            'The article says that how much harm follows also depends on other protections, such as TLS.',
          fix: 'The article recommends a combined signature and finds Falcon-512 a good choice overall.',
        },
      },
      {
        recordId: 'draft-ietf-sidrops-pqc-rpki-00',
        says: {
          fix: 'This internet draft tests ML-DSA-65, alone and combined with ECDSA. It calls this an experiment, not a recommendation.',
        },
      },
    ],
  },
  'server-ai': {
    sources: [
      {
        says: {
          impact:
            'The report says the campaign had about thirty targets and succeeded in a small number of cases. At its peak the AI made thousands of requests, often several per second, a speed that human hackers could not match.',
          fix: 'The report advises security teams to try AI for defense too: finding weaknesses, detecting threats and responding to incidents. The advice on sign-in is ours.',
        },
      },
    ],
    retells: ['breach', 'attacker'],
  },
  'hospital-ai': {
    sources: [
      {
        says: {
          impact:
            'The report names healthcare, emergency services, government and religious institutions among the targets. It does not say that a hospital’s patient records were taken. The remark on backups is ours.',
          breach:
            'The report says an AI coding agent scouted networks, collected passwords and got in. That one password may open another computer is our own explanation.',
        },
      },
    ],
    retells: ['attacker'],
  },
  'satellite-q': {
    sources: [
      {
        says: {
          normal:
            'The paper describes satellite software that is checked by its signature when it is installed. It says the space link standard does not specify secure updates, so users have to “roll their own solutions”.',
          impact:
            'The paper names “malicious payloads affecting the satellite” as a risk of satellites that run software from several sources.',
          fix: 'The paper reports a proof of concept for satellite software updates signed with ML-DSA. It does not say that the software has flown.',
        },
      },
      {
        recordId: 'NIST IR 8547',
        says: {
          breach:
            'NIST says its earlier signature methods, which include RSA and elliptic-curve signatures, are vulnerable to a large enough quantum computer. It does not write about satellites.',
        },
      },
    ],
    retells: [],
  },
  vehicle_update_ai: {
    sources: [
      {
        says: {
          breach:
            'The UK’s cyber security center expects AI to help attackers most in finding and using flaws in software. It does not write about cars or signatures.',
        },
      },
      {
        recordId: 'CABF-Code-Signing-BR-v3-12',
        says: {
          fix: 'The rules for public code-signing certificates require that the private key is kept and used in a hardware module (section 6.2.7.4). The second person is our own advice.',
        },
      },
    ],
  },
  drone_link: {
    sources: [
      {
        says: {
          normal:
            'The paper describes a drone and its ground station that agree on a key and encrypt their link.',
          fix: 'The paper tested CRYSTALS-Kyber, the earlier form of ML-KEM, on simulated drone links.',
        },
      },
      {
        recordId: 'NIST IR 8547',
        says: {
          breach:
            'NIST warns that attackers collect encrypted data now and plan to decrypt it once quantum computers are powerful enough. It calls this “harvest now, decrypt later” (executive summary).',
        },
      },
    ],
  },
  interbank_payment: {
    sources: [
      {
        says: {
          attacker:
            'In the test, a message could also fail because the system had no matching certificate on file.',
          fix: 'The trial could not test ML-DSA itself, only its earlier version, CRYSTALS-Dilithium (footnote 7). The full test results are in section 5.',
        },
      },
    ],
    retells: ['normal', 'breach', 'impact'],
  },
  pharma_trace: {
    sources: [
      {
        says: {
          breach:
            'In its December 2025 update, the US regulator FDA says counterfeit pens in the legitimate supply chain carried an authentic lot number.',
          impact:
            'The FDA reports three cases: thousands of units in 2023, and several hundred and then dozens in 2025.',
        },
      },
    ],
    retells: ['normal'],
  },
  pdf_archive: {
    sources: [
      {
        says: {
          normal:
            'A technical report by the European standards body ETSI tells this example of a signed contract in an archive (clause 9).',
          breach:
            'ETSI says the attacker could derive the signer’s private key from the public key in the certificate and sign a forged document (clause 9).',
          attacker:
            'ETSI says the attacker could derive the signer’s private key from the public key in the certificate and sign a forged document (clause 9).',
          impact:
            'ETSI calls replacing the archived document “utterly complicated”, even with a quantum computer (clause 9).',
        },
      },
      {
        recordId: 'ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra',
        says: {
          fix: 'ETSI’s list of algorithms says ML-DSA should be combined with a traditional signature, while SLH-DSA may be used alone (clauses 6.2.2.5 and 6.4.1). It expects archives to renew, at regular times, the evidence that protects stored signatures.',
        },
      },
    ],
  },
  'telecom-ai': {
    sources: [
      {
        says: {
          attacker:
            'The US regulator said so in its proposal for a fine, in May 2024. The case was settled in August 2024. What the mark is meant for is our own explanation.',
          fix: 'Under the settlement, the carrier has to verify who its customers are, and to give the top trust mark only to numbers it provided itself.',
          normal:
            'The US regulator describes a trust level that carriers give to the number of a call. How the next carrier uses it is our own explanation.',
          breach:
            'The regulator says the calls carried a cloned voice of President Biden, two days before the New Hampshire primary election in 2024. How such a copy is made is our own explanation.',
          impact:
            'The regulator announced the penalty of $1 million in August 2024. Why other providers rely on the mark is our own explanation.',
        },
      },
    ],
    retells: [],
  },
  'software-ai': {
    sources: [
      {
        says: {
          fix: 'The report gives no advice for this case.',
          normal:
            'The report speaks of a software provider and its customer organizations. My company is our example.',
          breach:
            'The report does not say how the attackers got into this provider. It describes the search through phone apps and the stolen access for another member of the same campaign.',
          attacker:
            'The report says the attackers used their foothold at the provider to extract the customers’ data, took sign-in passes of more than 40 organizations, and let AI agents do nearly all of the work.',
          impact:
            'The report gives the number: roughly 200 customer organizations. The rest is our own explanation.',
        },
      },
      {
        recordId: 'NIST SP 800-207',
        says: {
          fix: 'NIST’s guide to “zero trust” recommends the least access needed for each task, and acting as if an attacker were already on the network. What that does for a stolen account is our own explanation.',
        },
      },
    ],
    retells: [],
  },
  broadcast_ca: {
    sources: [
      {
        says: {
          fix: 'The specification says it has no method to replace root, brand or device certificates (section 9.3.5). It is from 2015 and says nothing about quantum computers, so the post-quantum change is our own explanation.',
          attacker:
            'The specification lists secrets that every licensed device has to hold (table 5.2). The attack is our own explanation.',
          impact:
            'The specification describes the list of blocked devices, and blocking by single device, model or brand (section 5.5). The pirate receiver is our own example.',
        },
      },
    ],
    retells: ['normal'],
  },
  v2x_ai: {
    sources: [
      {
        says: {
          breach:
            'The researchers write that the defense blames the disagreement on the victim and excludes its data.',
          attacker:
            'The researchers write that the object can be placed at the roadside, without breaking into any vehicle or message. They do not discuss signatures.',
          impact:
            'The researchers measured a loss of detection quality of up to 6 percentage points.',
          fix: 'The researchers call this method an initial mitigation. In their tests it cut the attack’s success by 35 to 100 percent.',
        },
      },
    ],
    retells: ['normal'],
  },
  drone_link_ai: {
    sources: [
      {
        says: {
          impact:
            'The researchers report success in up to 72.8 percent of simulated drone landings.',
          fix: 'The researchers list such filters and checks as future work. They have not tested a defense, and they warn that filtering text alone is not enough.',
        },
      },
    ],
    retells: ['normal', 'breach', 'attacker'],
  },
  ethereum_account: {
    sources: [
      {
        says: {
          fix: 'The page of 13 December 2026 says most holders do not need to do anything yet. The upgrade plan it describes has changed since.',
        },
      },
      {
        recordId: 'Ethereum-quantum-computing-and-AI-FAQ',
        says: {
          fix: 'Ethereum’s own questions page, updated after a developers’ decision of 29 December 2026, says the change is scheduled for Bogotá, that this upgrade has no confirmed date, and that accounts will not be switched automatically.',
        },
      },
    ],
    retells: ['normal', 'breach', 'impact'],
  },
  'airport-q': {
    sources: [
      {
        says: {
          normal:
            'The FAA describes the broadcasts, and writes that they already have classical authentication. The avionics paper disagrees.',
          breach: 'The FAA writes that a powerful quantum computer would break today’s standards.',
          attacker:
            'The FAA names “quantum-enabled identity spoofing” of aircraft broadcasts as the danger to counter.',
        },
      },
      {
        recordId: 'DLR-CEAS-Agile-Post-Quantum-Secure-Cryptography-in-Avionics',
        says: {
          normal: 'The paper says the broadcasts use no cryptography.',
          fix: 'The avionics paper says all aircraft communication should be encrypted or signed.',
        },
      },
    ],
    retells: ['impact'],
  },
  insurance_claims: {
    sources: [
      {
        says: {
          breach:
            'The insurer Munich Re writes that attackers are said to be stealing data already, to decrypt it once quantum computers are powerful enough. It does not say that insurance claims were taken.',
          fix: 'Munich Re says the move to the new standards is imminent, and names no method.',
        },
      },
      {
        recordId: 'RFC-10024',
        says: {
          fix: 'This internet standard combines ML-KEM with today’s key exchange in TLS 1.3, the protocol behind secure web connections.',
        },
      },
    ],
  },
  robot_fleet: {
    sources: [
      {
        says: {
          normal:
            'The manual of a communication library says each side proves its identity with a certificate and an ECDSA signature, and is rejected if that fails. It does not mention robots or quantum computers.',
        },
      },
      {
        recordId: 'ROS2-DDS-Security-Integration',
        says: {
          impact:
            'The makers of the robot software ROS 2 write that none of these security features is on by default.',
        },
      },
      {
        recordId: 'AXON-ROS-2-ML-KEM',
        says: {
          fix: 'A research prototype for robots uses ML-KEM to agree on keys. It does not yet prove who is on the other side.',
        },
      },
    ],
  },
  roaming_link: {
    sources: [],
    retells: ['normal', 'breach', 'attacker', 'impact', 'fix'],
  },
  online_checkout: {
    sources: [
      {
        says: {
          normal:
            'The card industry’s standard PCI DSS requires strong cryptography for card numbers on public networks (requirement 4.2.1).',
          fix: 'The standard sets no post-quantum rule. It does require a list of trusted keys and certificates, which helps a company react quickly when an algorithm becomes weak (requirement 4.2.1.1).',
        },
      },
      {
        recordId: 'NIST IR 8547',
        says: {
          breach:
            'NIST describes attackers who collect encrypted data now to decrypt it once quantum computers are powerful enough. It does not single out card payments.',
          attacker:
            'NIST describes attackers who collect encrypted data now to decrypt it once quantum computers are powerful enough. It does not single out card payments.',
        },
      },
      {
        recordId: 'RFC-10024',
        says: {
          fix: 'This internet standard combines ML-KEM with today’s key exchange in TLS 1.3, the protocol behind secure web connections.',
        },
      },
    ],
  },
  power: {
    sources: [
      {
        says: {
          normal:
            'The US agency CISA says industrial control systems may use public-key methods to prove who a device is and to check signatures. Many do not. That this substation does is our example.',
          attacker:
            'CISA says attackers with a quantum computer could manipulate important messages between devices.',
          impact:
            'CISA warns of extensive damage to critical infrastructure and threats to human safety. It writes about industrial systems in general, not about power supply.',
          fix: 'CISA advises strong separation of networks, quantum-resistant algorithms where appropriate, and planning them into upgrades. It names no algorithm.',
        },
      },
      {
        recordId: 'Fries-ITU-T-X509-Day-PQC-Transition-IEC-62351',
        says: {
          breach:
            'An expert on the security standard for power systems says parts of it rely on RSA and ECDSA signatures to set up a protected connection.',
          fix: 'The same expert says work on the change is still going on in the standards group.',
        },
      },
    ],
  },
  medical_device: {
    sources: [
      {
        says: {
          breach:
            'Israel’s cyber directorate lists forged signatures on firmware as a quantum risk. It names connected medical devices as a special problem, because they are bought rarely and their signature check is hard to replace (in Hebrew).',
        },
      },
      {
        recordId: 'FDA-Cybersecurity-in-Medical-Devices-Premarket-Guidance-2023',
        says: {
          normal:
            'The US regulator FDA recommends that medical devices use strong cryptography to check that updates are genuine.',
        },
      },
      {
        recordId: 'NSA CNSA 2.0 FAQ',
        says: {
          fix: 'US rules for national security systems, not for hospitals, allow ML-DSA and LMS for signing firmware.',
        },
      },
    ],
  },
  qualified_signature: {
    sources: [
      {
        says: {
          impact:
            'A research inventory says forged signatures could let attackers tamper with contracts, invoices or legal rulings that still appear authentic.',
        },
      },
      {
        recordId: 'ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra',
        says: {
          fix: 'The European standards body ETSI recommends both. It says ML-DSA should be combined with a traditional signature and not used alone, while SLH-DSA may be used alone (clauses 6.2.2.5 and 6.4.1).',
        },
      },
    ],
  },
  emv_card: {
    sources: [
      {
        says: {
          breach:
            'A research inventory says forged card signatures could create counterfeit cards that pass offline checks undetected.',
          impact:
            'The inventory names transport systems, retail and regions with poor connections as most at risk.',
        },
      },
      {
        recordId: 'EMVCo-Quantum-Position-Statement',
        says: {
          attacker:
            'EMVCo, the body behind the chip card standard, says breaking a key of the card issuer or the payment system would allow fake cards for offline payments. It thinks this unlikely before 2040.',
          fix: 'EMVCo says the ultimate protection would be to go online, and that public-key cryptography is only really needed offline. It says it will follow the work on quantum-resistant standards.',
        },
      },
    ],
  },
  secure_mail: {
    sources: [
      {
        says: {
          normal:
            'NIST describes the email standards S/MIME and OpenPGP as end-to-end encryption, so that only the intended recipients can read a message (section 3.1.4).',
          attacker:
            'NIST warns that attackers collect encrypted data now to decrypt it once quantum computers are powerful enough.',
        },
      },
      {
        recordId: 'RFC-9936',
        says: {
          fix: 'This internet standard adds ML-KEM to the message format that S/MIME email uses.',
        },
      },
      {
        recordId: 'RFC 9882',
        says: {
          fix: 'This internet standard adds ML-DSA signatures to the same format.',
        },
      },
    ],
  },
  software_supplychain: {
    sources: [
      {
        says: {
          breach:
            'In the SolarWinds case, the US agency CISA says a malicious file was added while the software was being made, and was then signed with the maker’s genuine certificate.',
        },
      },
      {
        recordId: 'SolarWinds-Corporation-Form-8-K-December-14-2020',
        says: {
          impact:
            'SolarWinds said in a public filing that fewer than 18,000 customers may have installed the affected product.',
        },
      },
      {
        recordId: 'SLSA-v1-2-Build-Track-Basics',
        says: {
          fix: 'SLSA, a public framework for safe software builds, asks for these controls at its level 3.',
        },
      },
    ],
  },
  retail_checkout: {
    sources: [
      {
        says: {
          attacker:
            'The sheet says criminals get in directly or by hiding skimming code in a script that another company supplies to the shop.',
        },
      },
      {
        recordId: 'RETAIL-001',
        says: {
          fix: 'The card industry’s standard PCI DSS requires that every script on a payment page is authorized and checked for changes (requirement 6.4.3), and that tampering is detected (requirement 11.6.1).',
        },
      },
    ],
    retells: ['breach'],
  },
  matter_enrollment: {
    sources: [
      {
        says: {
          breach:
            'A research inventory lists forged certificates as a quantum risk for smart-home systems, Matter among them.',
        },
      },
      {
        recordId: 'Matter-1-6-Core-Specification',
        says: {
          normal:
            'The Matter standard says this certificate proves who made a device, so that only trustworthy devices are let in (section 2.6).',
          fix: 'Version 1.6 of the standard, from June 2026, defines no post-quantum method. A note in it expects a first post-quantum phase soon (section 5.1.5.2).',
        },
      },
    ],
  },
  'passport-ai': {
    sources: [
      {
        says: {
          fix: 'The study says a trusted service that takes the photo, instead of the applicant sending one, can reduce the likelihood of blended photos.',
          impact:
            'The study quotes an expert who says over 1,000 such documents have been found in circulation in the European Union.',
        },
      },
    ],
    retells: ['breach', 'attacker'],
  },
  'government-ai': {
    sources: [
      {
        says: {
          fix: 'The report says the attacks used familiar ways in, such as stolen passwords, unpatched devices and exposed services. The advice is ours.',
          attacker:
            'The report says the group targeted a Southeast Asian government agency and took citizen records. It does not say how the group got into that agency.',
          impact: 'The report names these three kinds of data. The rest is our own explanation.',
        },
      },
    ],
    retells: ['breach'],
  },
  'port-q': {
    sources: [
      {
        says: {
          normal:
            'The paper says a bill of lading confirms that the carrier received the goods, and that it gives its holder the right to claim them.',
          breach:
            'The paper says a large quantum computer would break many of the public-key methods that are considered secure today.',
          attacker:
            'The paper says that when a signature method is broken, an attacker can forge signatures.',
          impact:
            'The paper says forged signatures would corrupt “the integrity of the system”. That a signer could deny having signed is our explanation.',
          fix: 'The paper says such systems have to be post-quantum secure, and names ML-DSA among the signature methods that NIST has standardized.',
        },
      },
      {
        recordId: 'DCSA-Implementing-Digital-Signatures-for-Transport-Documents',
        says: {
          normal:
            'The shipping industry’s guide says the shipping line signs the transport document when it is issued, and that the platform checks both the certificate and the signature.',
          breach:
            'The guide says RS256, a signature method that uses RSA, “is typical”. It does not discuss quantum computers.',
          attacker:
            'The guide has the platform check that the sender matches the name in the certificate.',
          fix: 'The guide says the industry body behind it does not plan to standardize the signature method.',
        },
      },
      {
        recordId: 'NIST IR 8547',
        says: {
          breach:
            'NIST says the algorithms in its earlier signature standard, which include RSA, are vulnerable to a large enough quantum computer.',
        },
      },
    ],
    retells: [],
  },
  cab_fleet_control_ai: {
    sources: [
      {
        says: {
          attacker:
            'The researchers reset an employee’s password and got past the second sign-in check.',
          impact:
            'The researchers write that they could start, stop, lock, unlock and locate cars. The flaw was fixed within 24 hours and never used for harm. No cab fleet was involved.',
        },
      },
    ],
  },
  robot_fleet_ai: {
    sources: [
      {
        says: {
          fix: 'The researchers call for safety filters that put hard physical limits on what a robot can do. A person’s approval is our own advice.',
          attacker:
            'The researchers used one AI to write and improve the prompts for the robot’s AI.',
        },
      },
    ],
    retells: ['breach', 'impact'],
  },
  online_banking: {
    sources: [
      {
        says: {
          impact:
            'A paper published by the Bank for International Settlements, which gives its authors’ own view, warns of potentially substantial financial and reputational damage if nothing is done.',
          fix: 'The paper sees an urgent need for quantum-resistant methods, above all for highly sensitive data.',
        },
      },
      {
        recordId: 'RFC-10024',
        says: {
          fix: 'This internet standard combines ML-KEM with today’s key exchange in TLS 1.3, the protocol behind HTTPS.',
        },
      },
    ],
    retells: ['normal', 'breach', 'attacker'],
  },
  backdated_timestamp: {
    sources: [
      {
        says: {
          breach: 'ETSI lists RSA and ECDSA among the methods for time stamps today (table A.8).',
          impact: 'That a stolen key also spoils genuine time stamps is our own explanation.',
          normal:
            'ETSI describes the digital fingerprint of a message that is placed in a time stamp (clause 9.2). What the stamp proves is our own explanation.',
        },
      },
    ],
    retells: ['fix'],
  },
  ledger_contract: {
    sources: [
      {
        says: {
          normal:
            'The Federal Reserve paper lists long-term financial contracts recorded on a blockchain among the data that can be stored today and revealed later (section 4.3). Its example is Bitcoin. The bank, its client and the way they encrypt the contract, with a secret key that is itself locked with a public key, are our example.',
          breach:
            'The paper’s own example: data is copied in 2025, the network changes its cryptography in 2027, and the copy is still decrypted in 2030 (figure 1).',
          impact:
            'The paper finds no complete solution for the privacy of entries recorded before the change (section 4.4).',
          fix: 'The paper says that what counts is how long the data must stay protected (figure 1). Using ML-KEM for the keys of contracts, starting with the longest-lived ones and keeping sensitive terms off the ledger is our advice.',
        },
      },
      {
        recordId: 'PKCS11-V32-OS-OASIS',
        says: {
          fix: 'This standard for protected key devices includes ML-KEM.',
        },
      },
    ],
  },
  ledger_copy: {
    sources: [
      {
        says: {
          normal:
            'ZIP 2005 says the encrypted entry is published on the ledger. The exchange and its customers are our example.',
          breach:
            'ZIP 2005 says the encryption of these entries is subject to “Harvest Now, Decrypt Later” attacks, and that the key can be found for a known address (security analysis).',
          attacker:
            'ZIP 2005 says the attack needs both the encrypted entry and the receiver’s address, and that privacy holds where the address is unknown.',
          impact:
            'ZIP 2005 speaks only of reducing the risk for future transfers. What the attacker reads in this story is our example.',
          fix: 'ZIP 2005 says protocol changes are under consideration to reduce this risk for future transfers. It names no method: ML-KEM and care with addresses are our advice.',
        },
      },
      {
        recordId: 'FRB-FEDS-2025093-Blockchain-PQC',
        says: {
          normal:
            'The Federal Reserve paper says any computer operator can join the Bitcoin network and receive a full copy of the ledger, and that its payments are already public (sections 4.1 and 4.4).',
          impact:
            'The paper says that changing a ledger’s cryptography does not protect earlier entries (section 4.4).',
        },
      },
      {
        recordId: 'FIPS 203',
        says: {
          fix: 'ML-KEM is the US federal standard for setting up a shared secret key that is designed to resist a quantum computer.',
        },
      },
      {
        recordId: 'ZIP-302-Standardized-Memo-Field-Format',
        says: {
          normal: 'ZIP 302 describes the short note as an “encrypted memo field”.',
        },
      },
    ],
  },
  ot_remote_link: {
    sources: [
      {
        says: {
          breach:
            'The BISI report warns that recorded control traffic could later reveal network plans and control logic, which stay relevant because the systems are used for so long.',
          impact:
            'The report says this would significantly reduce the effort of later attacks and make them more likely to succeed. It rates such attacks as highly unlikely today.',
        },
      },
      {
        recordId: 'US-CISA-PQC-OT-2024',
        says: {
          normal:
            'The US agency CISA says plants may use VPNs to link sites where the control systems underneath may not use encryption.',
          attacker:
            'CISA lists what decrypted traffic could give away: login details, insight into the network, and control code or designs. It also says that reading secrets matters less in control systems than in office systems.',
          fix: 'CISA advises strong separation of control networks and quantum-resistant algorithms where they fit. Changing the passwords is our advice.',
        },
      },
      {
        recordId: 'draft-ietf-ipsecme-ikev2-mlkem-09',
        says: {
          fix: 'This internet draft adds ML-KEM to the key setup of a common VPN protocol, by itself or beside a traditional method. It is not a finished standard.',
        },
      },
    ],
  },
  secure_boot_ot: {
    sources: [
      {
        says: {
          breach:
            'The RAND study says code signed with a forged signature would be trusted by default. It puts code signing first among the things to update in industrial control systems.',
        },
      },
      {
        recordId: 'US-CISA-PQC-OT-2024',
        says: {
          normal:
            'The US agency CISA describes Secure Boot as the protection of a system’s core software and firmware.',
          impact:
            'CISA warns of lasting hidden access with high rights, used for extortion or to destroy or steal data. It expects quantum attacks on control systems only in rare critical cases.',
          fix: 'CISA says operators may be forced to replace some hardware.',
        },
      },
      {
        recordId: 'NSA CNSA 2.0 FAQ',
        says: {
          fix: 'The US National Security Agency lists LMS and XMSS for signing firmware and software, and ML-DSA for any signature. It says the method that checks firmware is often fixed for the life of a system, and urges buyers to make sure of post-quantum protection at the time of purchase. Its rules are for US national security systems.',
        },
      },
    ],
  },
  os_update: {
    sources: [
      {
        says: {
          attacker:
            'The EU agency ENISA warns that an attacker could take control of the operating system through a fake upgrade and prevent any later one from fixing the problem (section 1). How the update program is changed is our explanation.',
          fix: 'ENISA says it is important to have replacements in place well in advance (conclusions).',
          breach:
            'ENISA warns that a fake upgrade could be made to pass once a quantum computer exists (section 1). How the fake update reaches the computer is our explanation.',
          impact:
            'ENISA says old keys can be withdrawn once a signature system is broken, and that the attacker could prevent later upgrades from fixing the problem (section 1). Setting up each computer again is our explanation.',
        },
      },
      {
        recordId: 'FIPS 204',
        says: {
          fix: 'ML-DSA is a US federal standard for post-quantum signatures.',
        },
      },
      {
        recordId: 'FIPS 205',
        says: {
          fix: 'SLH-DSA is a second US federal standard for post-quantum signatures.',
        },
      },
    ],
  },
}

/** The notes of a story; an empty list for one whose sources are not described. */
export function sourcesOfStory(storyId: string): StorySourceNotes {
  // eslint-disable-next-line security/detect-object-injection
  return Object.hasOwn(STORY_SOURCES, storyId) ? STORY_SOURCES[storyId] : { sources: [] }
}
