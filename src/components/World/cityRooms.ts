// SPDX-License-Identifier: AGPL-3.0-only
// World scenes the city opens, with what each room shows when its cryptography holds, is broken by
// a quantum computer, or is broken by AI. Copied from the World Descent preview's scene data.

/** Who benefits from a break: a kind of actor and what they now hold or can do. Illustrative. */
export interface AttackerGain {
  actor: string
  gain: string
}

export interface RoomOutcome {
  indicator: string
  impact: string
  gain?: AttackerGain
  /** Quantum outcomes only: a recovered key reads recorded data later, or signs forgeries. */
  attack?: 'decryptLater' | 'forgeLater'
}

export interface CityRoom {
  title: string
  normal?: RoomOutcome
  quantum?: RoomOutcome
  ai?: RoomOutcome
  /** A PQC Today role: what it does in the move to quantum-resilient cryptography. Such a room
   *  shows no break and no attacker. */
  duties?: string[]
}

export const CITY_ROOMS: Record<string, CityRoom> = {
  'control-air-traffic': {
    title: 'Civil air traffic operations',
    normal: {
      indicator: 'Flight plans match',
      impact:
        'The controller\u2019s flight strip matches the dispatch update and its recorded revision.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Fleet release questioned',
      impact:
        'A forged RSA signature validates an avionics package. Several aircraft await clearance, delaying departures.',
      gain: {
        actor: 'Saboteur',
        gain: 'They ground flights across the airport and disrupt busy air travel schedules.',
      },
    },
    ai: {
      indicator: 'Flight plan altered',
      impact:
        'AI helps an attacker steal a dispatch signing key from a server to sign an altered update. The controller and crew now have conflicting plans.',
      gain: {
        actor: 'Saboteur',
        gain: 'They sow confusion between tower and cockpit, disrupting safe flight operations.',
      },
    },
  },
  'control-logistics': {
    title: 'Cargo and customs operations',
    normal: {
      indicator: 'Cargo release verified',
      impact:
        'The carrier matches the signed electronic bill of lading to the consignee and release record.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Customs document forged',
      impact:
        'A forged RSA signature validates an altered customs declaration. The manifest and declaration now disagree.',
      gain: {
        actor: 'Criminal group',
        gain: 'They sneak banned or untaxed cargo past customs checks under a false declaration.',
      },
    },
    ai: {
      indicator: 'Wrong recipient approved',
      impact:
        "AI imitates a shipping manager's voice so staff sign an endorsement naming a new consignee. Goods leave the terminal with an unauthorized recipient.",
      gain: {
        actor: 'Criminal group',
        gain: 'They walk away with high-value cargo straight from the port terminal.',
      },
    },
  },
  'control-space': {
    title: 'Space mission control',
    normal: {
      indicator: 'Ground link authenticated',
      impact:
        'The console attributes each telemetry batch to the expected spacecraft and records its receipt time.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Mission data disclosed',
      impact:
        'Recorded ground-link sessions yield their payload once a quantum computer breaks today’s key exchange (ECDH). Unreleased imagery is readable.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They gain access to secret satellite imagery before it is ever released.',
      },
    },
    ai: {
      indicator: 'False telemetry accepted',
      impact:
        'AI finds a flaw in the ground-link software that lets an attacker bypass identity checks and send false telemetry. The mission team loses confidence in the displayed spacecraft status.',
      gain: {
        actor: 'Saboteur',
        gain: 'They blind mission control and disrupt decisions about a costly spacecraft.',
      },
    },
  },
  'control-automotive': {
    title: 'Connected fleet operations',
    normal: {
      indicator: 'Vehicle update verified',
      impact:
        'The fleet board links each installed vehicle update to its authorized software release.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Travel history exposed',
      impact:
        'Recorded telematics sessions give up precise trip histories once a quantum computer breaks today’s key exchange (ECDH).',
      gain: {
        actor: 'State intelligence service',
        gain: 'They track where drivers travel and use those private routes for surveillance or leverage.',
      },
    },
    ai: {
      indicator: 'False fleet identity accepted',
      impact:
        'AI helps an attacker steal a fleet-app credential from a backup server to unlock a parked vehicle. Its owner reports the vehicle missing.',
      gain: {
        actor: 'Criminal group',
        gain: 'They steal the parked vehicle without tripping an alarm and resell it.',
      },
    },
  },
  'control-cloud': {
    title: 'Cloud operations',
    normal: {
      indicator: 'Tenant key requests verified',
      impact:
        'The key service releases a tenant’s data key only to the authorized workload identity.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Archived tenant data exposed',
      impact:
        'An RSA-wrapped data key is recovered from a copied envelope. The associated tenant objects can be read.',
      gain: {
        actor: 'Competitor',
        gain: "They read a rival's stored cloud files and take proprietary business secrets.",
      },
    },
    ai: {
      indicator: 'Wrong workload received key',
      impact:
        "AI finds a flaw in the cloud identity check so an attacker's workload obtains a tenant data key. Private tenant files are read outside the tenant boundary.",
      gain: {
        actor: 'Competitor',
        gain: 'They copy confidential customer data and trade secrets from a rival tenant.',
      },
    },
  },
  'control-digital-asset-custody': {
    title: 'Digital asset custody control',
    normal: {
      indicator: 'Withdrawal reconciled',
      impact: 'The signed withdrawal matches the approved amount, destination and custody ledger.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Digital assets moved',
      impact:
        'A wallet’s exposed elliptic-curve public key is compromised. An unauthorized signed transfer is confirmed on-chain.',
      gain: {
        actor: 'Criminal group',
        gain: 'They drain digital assets from the vault into wallets they control.',
      },
    },
    ai: {
      indicator: 'Withdrawal not approved',
      impact:
        "AI finds a weak random-number flaw in the wallet signer, letting an attacker extract the key. A withdrawal clears without the account holder's approval.",
      gain: {
        actor: 'Fraudster',
        gain: 'They steal customer funds from custody in a single irreversible transfer.',
      },
    },
  },
  'control-education': {
    title: 'Campus and research operations',
    normal: {
      indicator: 'Research access verified',
      impact:
        'The campus identity service admits a researcher to the project dataset recorded in their access grant.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Research subjects exposed',
      impact:
        'Recorded transfers of research data become readable once a quantum computer breaks today’s key exchange (ECDH). Participant confidentiality is lost.',
      gain: {
        actor: 'Competitor',
        gain: 'They obtain unpublished research findings and private study data.',
      },
    },
    ai: {
      indicator: 'Stolen campus login accepted',
      impact:
        'AI helps an attacker steal a campus login credential from a poorly protected server to open student records. Private enrollment information is disclosed.',
      gain: {
        actor: 'Fraudster',
        gain: 'They harvest private student details for identity theft or extortion.',
      },
    },
  },
  'control-finance': {
    title: 'Markets and banking operations',
    normal: {
      indicator: 'Transfer reconciled',
      impact:
        'The authorized payment reaches its intended recipient and both banks reconcile the amount.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Settlement instruction forged',
      impact:
        'A forged RSA-signed interbank instruction reaches settlement. The receiving bank credits the wrong account.',
      gain: {
        actor: 'Criminal group',
        gain: 'They divert a large interbank payment into an account they control.',
      },
    },
    ai: {
      indicator: 'Customer balance depleted',
      impact:
        "AI imitates the customer's voice so bank staff approve a transfer with a genuine key. The customer discovers an empty balance when a payment is declined.",
      gain: {
        actor: 'Fraudster',
        gain: "They empty the customer's bank account and pocket the stolen money.",
      },
    },
  },
  'control-government-defense': {
    title: 'Government assurance operations',
    normal: {
      indicator: 'Supplier release verified',
      impact:
        'The assurance desk matches a signed supplier release to the approved procurement record.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Sensitive records exposed',
      impact:
        'A copied contractor archive becomes readable after its RSA-wrapped key is recovered.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They read classified defense contracts and learn sensitive military plans.',
      },
    },
    ai: {
      indicator: 'Unapproved shipment accepted',
      impact:
        'AI imitates a senior officer in writing so a clerk signs off on an unapproved shipment. Staff cannot rely on the recorded acceptance.',
      gain: {
        actor: 'Insider',
        gain: 'They slip unvetted or sub-standard equipment into government supply chains.',
      },
    },
  },
  'control-government-id': {
    title: 'Credential issuance and verification',
    normal: {
      indicator: 'Travel credential verified',
      impact:
        'The inspection desk verifies the issuer signature on the passport chip’s identity data.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Mobile license issuer forged',
      impact:
        'A forged elliptic-curve issuer signature validates a false mobile driving license. An identity check succeeds in error.',
      gain: {
        actor: 'Fraudster',
        gain: 'They pass identity checks under a fake name to open accounts or bypass controls.',
      },
    },
    ai: {
      indicator: 'False identity data accepted',
      impact:
        'AI helps an attacker break into an issuing server and misuse its document signer key to sign altered identity data. An automated check records the wrong identity.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They move agents across borders using valid-looking travel credentials.',
      },
    },
  },
  'control-healthcare-pharma': {
    title: 'Clinical and pharmaceutical operations',
    normal: {
      indicator: 'Record access authorized',
      impact:
        'An authenticated clinician opens the intended patient record and the access appears in the audit trail.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Patient history disclosed',
      impact:
        'Recorded transfers of patient records become readable once a quantum computer breaks today’s key exchange (ECDH). Sensitive histories are exposed.',
      gain: {
        actor: 'Criminal group',
        gain: 'They hold private medical histories to extort patients or the hospital.',
      },
    },
    ai: {
      indicator: 'Clinical entry misattributed',
      impact:
        "AI helps an attacker steal a clinician's login credential from a shared terminal to alter a chart. The care team sees conflicting records.",
      gain: {
        actor: 'Insider',
        gain: 'They hide a mistake or unauthorised action by pinning it on a colleague.',
      },
    },
  },
  'control-hsm': {
    title: 'Making and servicing key vaults',
    normal: {
      indicator: 'Module identity verified',
      impact:
        'The service accepts a module whose device credential matches the manufacturer’s enrollment record.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Customer signatures forged',
      impact:
        'Forged signatures pass the check for a customer’s RSA key, which never left its key vault. The vault’s own log shows no such signing.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They sign messages as the customer without leaving any trace in the vault’s log.',
      },
    },
    ai: {
      indicator: 'Module identity copied',
      impact:
        'AI finds a side-channel leak in a hardware module, letting an attacker copy its enrollment credential. Customers cannot establish which hardware handled their requests.',
      gain: {
        actor: 'Competitor',
        gain: 'They slip unauthorised hardware into the service and undermine trust in the vendor.',
      },
    },
  },
  'control-insurance': {
    title: 'Policy and claims operations',
    normal: {
      indicator: 'Claims file protected',
      impact:
        'Authorized claims staff can read the policyholder file and its access history matches the assigned case.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Policy archive disclosed',
      impact:
        'A recovered RSA archive key reveals stored policy and claim files, including sensitive personal histories.',
      gain: {
        actor: 'Criminal group',
        gain: 'They steal personal histories from policy files for fraud or extortion.',
      },
    },
    ai: {
      indicator: 'Claim evidence altered',
      impact:
        'AI imitates a senior adjuster in email so a colleague signs an altered damage report. A policyholder receives the wrong settlement decision.',
      gain: {
        actor: 'Fraudster',
        gain: 'They inflate or redirect an insurance payout using doctored claim evidence.',
      },
    },
  },
  'control-iot-fleet': {
    title: 'Device fleet operations',
    normal: {
      indicator: 'Device enrollment verified',
      impact:
        'A newly enrolled sensor presents the device identity recorded in the fleet inventory.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Firmware signature forged',
      impact:
        'Devices accept an unauthorized update bearing a forged elliptic-curve signature. Customers lose reliable readings.',
      gain: {
        actor: 'Saboteur',
        gain: 'They push bad firmware to connected devices and disrupt factory or home operations.',
      },
    },
    ai: {
      indicator: 'False device enrolled',
      impact:
        "AI helps an attacker steal a provisioning key from a factory server to enroll a counterfeit sensor. Its readings distort the customer's dashboard.",
      gain: {
        actor: 'Competitor',
        gain: "They feed fake data into a rival's smart devices and damage customer trust.",
      },
    },
  },
  'control-media': {
    title: 'Media distribution operations',
    normal: {
      indicator: 'Content origin verified',
      impact:
        'The newsroom can match a published image to the signed provenance record from its contributor.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Unreleased media exposed',
      impact:
        'An ECDH-protected transfer of an unreleased film was recorded and decrypted. The screening copy is disclosed.',
      gain: {
        actor: 'Criminal group',
        gain: 'They leak or sell the unreleased film before launch, cutting studio revenue.',
      },
    },
    ai: {
      indicator: 'False footage attributed',
      impact:
        "AI helps an attacker steal a contributor's signing key from a laptop to sign altered footage. Viewers see it as authentic.",
      gain: {
        actor: 'Saboteur',
        gain: "They spread misleading news under a trusted reporter's name to mislead the public.",
      },
    },
  },
  'control-notary': {
    title: 'Signing and verification operations',
    normal: {
      indicator: 'Deed signatures verified',
      impact:
        'The deed matches its signed version and the timestamp evidence is available for later verification.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Deed evidence disputed',
      impact:
        'A forged RSA signature verifies on a competing deed. The registry cannot establish the authentic version from that signature alone.',
      gain: {
        actor: 'Fraudster',
        gain: 'They claim ownership of property by presenting a rival deed that looks valid.',
      },
    },
    ai: {
      indicator: 'Contract terms altered',
      impact:
        "AI imitates a legal partner's voice so a notary signs an altered version of the contract. The parties dispute which version they agreed to.",
      gain: {
        actor: 'Fraudster',
        gain: 'They lock in unfair contract terms or stall a deal through legal disputes.',
      },
    },
  },
  'control-nuclear': {
    title: 'Nuclear station assurance',
    normal: {
      indicator: 'Inspection records verified',
      impact:
        'The assurance desk matches each signed inspection report to its author, unit and inspection date.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Maintenance release disputed',
      impact:
        'An RSA-signed maintenance release verifies despite being forged. The scheduled return to service is delayed.',
      gain: {
        actor: 'Saboteur',
        gain: "They cast doubt on safety sign-offs and delay a power plant's return to service.",
      },
    },
    ai: {
      indicator: 'Inspection report altered',
      impact:
        'AI finds a signature-check flaw in the reporting app so a changed maintenance report passes as valid. The team cannot rely on the recorded completion.',
      gain: {
        actor: 'Saboteur',
        gain: 'They force costly safety audits and disrupt scheduled plant maintenance.',
      },
    },
  },
  'control-payment-card': {
    title: 'Card and terminal operations',
    normal: {
      indicator: 'Card payment authorized',
      impact:
        'The issuer approves the purchase and the terminal receipt matches the amount in the payment record.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Card authentication forged',
      impact:
        'A forged RSA card-authentication signature passes an offline terminal check. The merchant releases goods on a false credential.',
      gain: {
        actor: 'Fraudster',
        gain: 'They walk out of shops with unpaid goods using cloned offline cards.',
      },
    },
    ai: {
      indicator: 'False terminal accepted',
      impact:
        "AI helps an attacker copy a poorly protected terminal's authentication key so the acquirer accepts a second device. False refunds are paid from the merchant's account.",
      gain: {
        actor: 'Criminal group',
        gain: "They send fake card refunds from another merchant's account to their own cards.",
      },
    },
  },
  'control-pipeline': {
    title: 'Pipeline operations assurance',
    normal: {
      indicator: 'Inspection report verified',
      impact:
        'The operations desk matches a signed inspection report to the expected section and maintenance team.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Inspection archive exposed',
      impact:
        'Recorded ECDH-protected transfers now reveal confidential pipeline inspection records.',
      gain: {
        actor: 'Competitor',
        gain: "They learn weak spots and maintenance plans across a rival's pipeline network.",
      },
    },
    ai: {
      indicator: 'Condition report altered',
      impact:
        "AI helps an attacker steal a field engineer's signing key from a backup to sign a changed condition report. Operators have an unreliable picture of the affected section.",
      gain: {
        actor: 'Saboteur',
        gain: 'They hide pipeline wear so operators miss faults and risk a major outage.',
      },
    },
  },
  'control-rail': {
    title: 'Rail traffic operations',
    normal: {
      indicator: 'Dispatch plan confirmed',
      impact:
        'The dispatcher sees the approved timetable revision and crews receive the matching service plan.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Fleet software disputed',
      impact:
        'A forged RSA-signed onboard software release passes verification. Affected trains lose their release-to-service assurance.',
      gain: {
        actor: 'Saboteur',
        gain: 'They sideline trains from service and disrupt rail travel across the network.',
      },
    },
    ai: {
      indicator: 'Conflicting service orders',
      impact:
        "AI imitates a route controller's voice so a dispatcher signs conflicting service orders. Trains are held and passengers face delays.",
      gain: {
        actor: 'Saboteur',
        gain: 'They halt rail services and cause widespread delays for commuters.',
      },
    },
  },
  'control-retail': {
    title: 'Checkout and order operations',
    normal: {
      indicator: 'Order confirmation verified',
      impact:
        'The shop matches the authenticated payment confirmation to the shopper’s order before fulfillment.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Checkout session disclosed',
      impact:
        'Recorded checkout sessions become readable once a quantum computer breaks today’s key exchange (ECDH). Customers’ addresses and order details are exposed.',
      gain: {
        actor: 'Fraudster',
        gain: 'They collect customer addresses and purchase histories for targeted scams.',
      },
    },
    ai: {
      indicator: 'False confirmation accepted',
      impact:
        'AI finds a flaw in the checkout software that skips signature checks on a fake payment confirmation. The merchant ships the goods.',
      gain: {
        actor: 'Fraudster',
        gain: 'They receive shipped merchandise without ever paying for the order.',
      },
    },
  },
  'control-semiconductor': {
    title: 'Fab and device assurance',
    normal: {
      indicator: 'Chip identity recorded',
      impact:
        'The provisioning record links the secure element’s device certificate to a tested production lot.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'TPM identity duplicated',
      impact:
        'A forged attestation verifies under an exposed elliptic-curve key. A customer accepts a false device identity.',
      gain: {
        actor: 'Competitor',
        gain: 'They pass off counterfeit chips as genuine, certified hardware.',
      },
    },
    ai: {
      indicator: 'Lot evidence falsified',
      impact:
        'AI helps an attacker steal a factory provisioning key from a build server to hide lot discrepancies. A customer receives chips with uncertain identities.',
      gain: {
        actor: 'Insider',
        gain: 'They push faulty or grey-market chips past quality checks for extra profit.',
      },
    },
  },
  'control-shared-security': {
    title: 'Shared security operations',
    normal: {
      indicator: 'Service identity verified',
      impact:
        'A service certificate chains to the expected issuer and matches the intended service.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Public-key trust breached',
      impact:
        'Forged signatures verify under an RSA issuing key. Several internal services accept false peer identities.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They pose as trusted internal services and quietly intercept private traffic.',
      },
    },
    ai: {
      indicator: 'False service admitted',
      impact:
        "AI helps an attacker steal the certificate issuer's key from a server to sign an impostor certificate. Employee messages reach an unauthorized service.",
      gain: {
        actor: 'State intelligence service',
        gain: 'They capture internal employee messages by impersonating a trusted service.',
      },
    },
  },
  'control-software-release': {
    title: 'Software release operations',
    normal: {
      indicator: 'Release provenance verified',
      impact:
        'The downloaded package matches the manifest signed by the project’s authorized release key.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Update signature forged',
      impact:
        'A forged elliptic-curve release signature passes client verification. Customers install an unauthorized update.',
      gain: {
        actor: 'Criminal group',
        gain: 'They install malware across customer systems through a trusted update channel.',
      },
    },
    ai: {
      indicator: 'Altered package signed',
      impact:
        'AI helps an attacker steal the release signing key from the build server to sign an altered package. Users install it through the normal release channel.',
      gain: {
        actor: 'Criminal group',
        gain: 'They gain remote access to user machines by slipping malware into an update.',
      },
    },
  },
  'control-telecom': {
    title: 'Telecom network operations',
    normal: {
      indicator: 'Roaming peer authenticated',
      impact:
        'The roaming link exchanges subscriber messages with the authenticated partner network.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Call content disclosed',
      impact:
        'A recorded network link between telecom sites, protected only by today’s ECDH key exchange, is decrypted. Private calls carried on that link can be heard.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They listen to recorded private phone calls and gather sensitive intelligence.',
      },
    },
    ai: {
      indicator: 'Impostor peer accepted',
      impact:
        "AI finds a flaw in the roaming gateway's certificate check so an impostor partner is accepted. Subscriber signaling data reaches the wrong network.",
      gain: {
        actor: 'State intelligence service',
        gain: 'They track subscriber locations and intercept mobile network signaling data.',
      },
    },
  },
  'control-utility': {
    title: 'Utility operations assurance',
    normal: {
      indicator: 'Meter readings reconciled',
      impact:
        'Authenticated readings reach billing and the totals agree with the utility’s reconciliation sample.',
    },
    quantum: {
      attack: 'forgeLater',
      indicator: 'Meter update identity forged',
      impact:
        'A forged RSA-signed update was accepted by affected meters. Customers see gaps in their usage histories.',
      gain: {
        actor: 'Saboteur',
        gain: 'They disrupt smart meters across the grid and corrupt billing records.',
      },
    },
    ai: {
      indicator: 'Customer bills distorted',
      impact:
        'AI finds a signature-check flaw in the billing gateway so fake meter reports pass as genuine. Customers receive bills for energy they did not use.',
      gain: {
        actor: 'Fraudster',
        gain: 'They shift their own energy costs onto other customers or hide power theft.',
      },
    },
  },
  'control-water': {
    title: 'Water utility operations',
    normal: {
      indicator: 'Sample provenance verified',
      impact:
        'The utility links each signed water-quality report to the expected laboratory and sampling record.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Usage histories exposed',
      impact:
        'Recorded meter-report transfers protected by today’s ECDH key exchange become readable, revealing household water-use patterns.',
      gain: {
        actor: 'Criminal group',
        gain: 'They see when homes are empty from water-use patterns and plan burglaries.',
      },
    },
    ai: {
      indicator: 'Quality report altered',
      impact:
        "AI imitates a lab director's writing so a technician signs a changed water reading. Staff cannot rely on the displayed water-quality report.",
      gain: {
        actor: 'Insider',
        gain: 'They cover up a failed water-quality test to avoid penalties or shutdowns.',
      },
    },
  },
  'data-center': {
    title: 'Main server hall',
    normal: {
      indicator: 'Racks verified and encrypted',
      impact:
        'Tenants reach hosted services over TLS while encrypted backups stay locked. Attestation shows each server runs genuine software before it handles data.',
    },
    quantum: {
      attack: 'decryptLater',
      indicator: 'Archive keys exposed',
      impact:
        'A future quantum computer recovers the RSA private key that wraps the keys of copied backup archives. Years of stored tenant records become readable. AES itself is not broken.',
      gain: {
        actor: 'State intelligence service',
        gain: 'They read years of archived council, hospital and business records copied from the data center long before.',
      },
    },
    ai: {
      indicator: 'Attestation check bypassed',
      impact:
        'AI finds a bug in the attestation software of the server hall. Modified servers pass inspection and read tenant data in memory.',
      gain: {
        actor: 'Criminal group',
        gain: 'They capture customer databases and commercial secrets from hosted workloads to sell or hold for ransom.',
      },
    },
  },
  'persona-architect': {
    title: 'Layla · Architecture studio',
    duties: [
      'Inventories every library, HSM, protocol and certificate authority before the target architecture is drawn.',
      'Decides where the keys live, and sizes those key stores before committing to a date.',
      'Changes key policy from classical to hybrid to full post-quantum, and checks which requests are allowed, denied or rekeyed.',
      'Checks how ready each protocol is, without treating them as one migration.',
      'Sequences the migration against real refresh windows, ordered by exposure, confidentiality lifetime, who can update each system and what depends on it.',
      'Defends design choices with published answers, dated sources and, where one exists, the strongest argument against them.',
    ],
  },
  'persona-cert-engineer': {
    title: 'Farid · Certification lab',
    duties: [
      'Runs reference vectors and known-answer tests before the lab does.',
      'Runs health tests on the noise source’s raw samples, not just on its output.',
      'Tests the module through its own interface.',
      'Keeps algorithm validation, modules in process and module certificates apart.',
      'Signs and verifies firmware with post-quantum signatures and compares the sizes and cost.',
    ],
  },
  'persona-curious': {
    title: 'Joko · Everyday services desk',
    duties: [
      'Learns what actually breaks, and when.',
      'Learns where this touches money, digital identity and medical records.',
      'Sees who is already working on it: governments, standards bodies and named people.',
      'Watches how an organization works through a migration, from the first question to proof that it is done.',
      'Talks about it at work without overclaiming, using dates and statements linked to their records.',
    ],
  },
  'persona-developer': {
    title: 'Imani · Engineering office',
    duties: [
      'Finds the cryptography the services actually use before changing it.',
      'Picks each parameter set on purpose, weighing size, speed and how long the key must survive.',
      'Checks what the larger signatures do to token budgets, database columns and packet sizes.',
      'Pilots a hybrid ML-KEM and X25519 key exchange and works out what to change in the stack.',
      'Separates final standards and dated mandates that reach the service from other “requirements”, and what would have to be replaced.',
      'Backs closure with known-answer tests against published NIST vectors, a record of which services actually moved and a dated audit trail.',
    ],
  },
  'persona-executive': {
    title: 'Hana · Boardroom',
    duties: [
      'Sets a mandate and names an owner.',
      'Explores exposure and the evidence needed, checking how inputs and assumptions change priorities.',
      'Sequences the work, assigns owners and defines the review evidence.',
      'Compares source-linked milestones, learns which systems and sectors they cover, and confirms with the accountable owners whether they apply.',
      'Checks where the figures come from, telling published facts from estimates, scenarios and recommendations.',
      'Looks at the whole program, from discovery to closure, before funding it.',
    ],
  },
  'persona-grc': {
    title: 'Tomas · Risk and audit room',
    duties: [
      'Works out which obligations match the country and sector before anything is built on them.',
      'Turns exposure into a decision someone owns.',
      'Scopes what applies into tracked items, each with an owner and an evidence link.',
      'Scores each vendor on what it can show: algorithm support, FIPS validation, CBOM availability and crypto-agility commitments.',
      'Establishes what can already be proven from the cryptographic inventory, source citations and requirements.',
      'Defines what “done” means: exit criteria, a decommissioning schedule and a record an auditor can check.',
    ],
  },
  'persona-ops': {
    title: 'Wanida · IT operations room',
    duties: [
      'Assesses where the migration stands and puts the gaps in priority order.',
      'Sizes the fleet for ML-DSA signatures and key storage before renewal day.',
      'Checks each vendor’s post-quantum schedule before renewing certificates.',
      'Turns on a named group in a named protocol version, on a build that supports it, and tracks how far the rollout has got.',
      'Rehearses the hybrid cutover before it happens in a change window.',
      'Verifies the negotiated suites on each endpoint, monitors for silent downgrades and records the evidence on the change ticket.',
    ],
  },
  'persona-researcher': {
    title: 'Emeka · Research lab',
    duties: [
      'Compares each cited document with the claim made from it.',
      'Reruns the tests and inspects each check’s source and scope.',
      'Challenges the threat model, treating the arrival of a quantum computer as a range of dates, not one date.',
      'Keeps each standard’s status and date distinct: published, not yet published, or selected and unstandardised.',
      'Reproduces many of the primitives with their own OpenSSL commands.',
      'Follows which sectors and products have adopted which algorithm, with the evidence attached.',
    ],
  },
}
