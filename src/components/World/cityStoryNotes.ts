// SPDX-License-Identifier: AGPL-3.0-only
// Hand-written notes for the city's picture stories: how each protection fails, who gains from it,
// a step told from the attacker's side, and corrections to a story's wording. Illustrative, like the
// stories themselves; the records behind a building are its use cases and the Threats page.
//
// Accuracy rules for these texts: a quantum computer breaks public-key cryptography only, by
// recovering a private key; an AI-assisted attack never breaks the mathematics, it finds a flaw in
// the software that runs the cryptography, steals a key, or impersonates a person.
import type { CityStory, StoryKind } from './cityStories'

export interface StoryNote {
  /** How the protection fails, naming the cause. */
  cause?: string
  /** Who gains: a kind of actor, and what they now hold or can do. */
  actor?: string
  gain?: string
  attackerTitle?: string
  attackerText?: string
  /** Corrections. */
  kind?: StoryKind
  title?: string
  steps?: Record<number, { title?: string; text?: string }>
  /** Steps of the drawn story that belong to another story and are left out of this one. */
  drop?: number[]
}

/** Stories whose attacker step has a picture in /images/world/stories/<id>-attacker.webp. */
export const STORY_ATTACKER_PICTURES = new Set<string>([
  'ami',
  'aviation',
  'bank_archive',
  'bill_of_lading',
  'bitcoin-ai',
  'bitcoin',
  'charging',
  'classified_comms',
  'clinician_id',
  'cloud_backup',
  'cloud_hsm',
  'cloud_kms',
  'content_provenance',
  'cpdlc',
  'customs',
  'digital_wallet',
  'diploma-ai',
  'diploma',
  'disk_recovery',
  'dnssec',
  'ehr_exchange',
  'emv_card',
  'esim',
  'etcs',
  'ev',
  'frmcs',
  'hsm_entropy',
  'instant_payment',
  'iot_firmware',
  'matter_enrollment',
  'media_drm',
  'medical_device',
  'mobile_licence',
  'national_eid',
  'open_banking',
  'passport_gate',
  'pdf_archive',
  'pharma_trace',
  'policyholder_privacy',
  'power',
  'private_messaging',
  'qualified_signature',
  'rail',
  'retail_checkout',
  'routing_origin',
  'satcom_link',
  'scada',
  'secure_mail',
  'signed_code',
  'software_supplychain',
  'suci_privacy',
  'tachograph_review',
  'telecom',
  'telematics',
  'timestamp',
  'tpm_attest',
  'v2x',
  'vehicle_update',
  'water_control',
  'water_sensor',
  'wearable',
])

/** Stories told with pictures already drawn for another story's alternative path. */
export const EXTRA_STORIES: CityStory[] = [
  {
    id: 'diploma-ai',
    title: 'A false degree is signed with the genuine key',
    kind: 'ai',
    steps: [
      {
        phase: 'normal',
        title: 'I submit my digital diploma',
        text: "My employer can verify the university's signature and see the qualification I earned.",
        image: 'diploma-normal.webp',
      },
      {
        phase: 'breach',
        title: 'The signing host lets an unauthorized request through',
        text: "In this fictional breach, AI finds a flaw in the signing host's permission check. A remote attacker reaches the document workflow.",
        image: 'diploma-ai-access.webp',
      },
      {
        phase: 'breach',
        title: 'The approved certificate is replaced by a false degree',
        text: 'The attacker changes the data waiting for the signer. The workflow still shows the earlier approval.',
        image: 'diploma-ai-swap.webp',
      },
      {
        phase: 'breach',
        title: 'The signing service signs the false degree',
        text: 'The genuine key stays inside the signer. The signature verifies for the substituted document.',
        image: 'diploma-ai-sign.webp',
      },
      {
        phase: 'impact',
        title: 'My start date is pending',
        text: 'Thursday morning in my kitchen, I read that my start date is on hold while the hiring team confirms the award I earned.',
        image: 'diploma-impact.webp',
      },
    ],
    buildingId: 'university-campus',
  },
]

export const STORY_NOTES: Record<string, StoryNote> = {
  rail: {
    cause:
      'AI finds a software flaw that lets the attacker bypass the signature check and send a conflicting service order.',
    actor: 'Saboteur',
    gain: 'They stall a scheduled train and disrupt commuter rail operations across the line.',
    attackerTitle: 'Conflicting order halts the line',
    attackerText:
      'From a quiet office, the attacker sends a bogus departure order through the flawed check. They watch the live rail map freeze as the delay spreads along the route.',
    steps: {
      1: {
        text: 'In this fictional breach, AI finds a flaw in the software that checks the signature on service orders. Staff receive conflicting orders.',
      },
    },
  },
  aviation: {
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker forge aircraft software release records.',
    actor: 'Saboteur',
    gain: 'They ground a ready aircraft at the gate and force costly manual inspections.',
    attackerTitle: 'Forged release grounds the flight',
    attackerText:
      'The attacker pushes a forged software release record into the maintenance feed. Across the airfield, they watch the aircraft stay parked at the gate as crews halt departure.',
  },
  telecom: {
    cause:
      "AI finds a flaw in the carrier's trust-check software, letting the attacker pass off a fake partner identity.",
    actor: 'State intelligence service',
    gain: 'They pose as a trusted carrier to probe routing traffic and force a link shutdown.',
    attackerTitle: 'Fake partner enters the carrier link',
    attackerText:
      'Analysts slip a fake partner identity past the flawed check to inspect the carrier route. When operators detect the mismatch and drop the link, calls on that path cut out.',
    steps: {
      1: {
        text: "In a fictional breach, AI finds a flaw in the carrier's trust check, and a false partner identity passes it. Once it is detected, staff suspend the affected route.",
      },
    },
  },
  power: {
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a grid control approval.',
    actor: 'Saboteur',
    gain: 'They force the utility to isolate a substation and plunge a residential block into darkness.',
    attackerTitle: 'Forged approval cuts neighborhood power',
    attackerText:
      'The attacker sends a forged control approval that clashes with real substation records. As the utility isolates the line, they watch the block go dark from down the street.',
  },
  ev: {
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a valid digital car key.',
    actor: 'Criminal group',
    gain: 'They unlock and drive away with a stolen electric car ready to resell or strip.',
    attackerTitle: 'Forged phone key steals the car',
    attackerText:
      'The thief holds a phone loaded with the forged digital key beside the door handle. The car unlocks cleanly, and they drive it quietly out of the driveway.',
    steps: {
      1: {
        text: 'A phone holding a digital key signed with the maker’s recovered key passes the car’s access check.',
      },
    },
  },
  'bitcoin-ai': {
    cause:
      'AI finds a software flaw in the treasury workflow, letting the attacker swap the recipient and amount before the genuine wallet signs.',
    actor: 'Criminal group',
    gain: 'They capture 24.9 BTC in their own wallet, draining almost the entire treasury.',
    attackerTitle: 'Swapped transfer drains 24.9 BTC',
    attackerText:
      'The attacker alters the queued payout while the genuine wallet signs it automatically. Soon after, 24.9 BTC lands in their own wallet as irreversible funds.',
    steps: {
      1: {
        text: "In a separate apartment, the attacker uses an AI tool to find a flaw in the treasury's approval workflow, then replaces the custody wallet address ending A17 with a different address ending F92.",
      },
    },
  },
  bitcoin: {
    cause:
      "A future quantum computer recovers the treasury's ECDSA private key from its public key, which an earlier spend already revealed on the blockchain, letting the attacker sign an unauthorized 25 BTC transfer.",
    actor: 'Criminal group',
    gain: 'They empty the entire 25 BTC treasury balance into a wallet they control.',
    attackerTitle: 'Forged signature empties 25 BTC',
    attackerText:
      'Using the recovered private key, the attacker signs a full 25 BTC transfer to their own address. Once the network confirms it, they hold the entire treasury balance.',
  },
  scada: {
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker forge false substation reports.',
    actor: 'Saboteur',
    gain: 'They trick grid operators into shutting off power to local homes during checks.',
    attackerTitle: 'Fake substation report triggers blackout',
    attackerText:
      'The attacker injects a forged status report that clashes with real substation readings. Operators isolate the line to investigate, cutting power to nearby houses.',
    steps: {
      1: {
        text: 'A false report arrives signed with the station’s recovered key, so it looks as though it came from the station. The operator sees that the local and remote records conflict.',
      },
    },
  },
  telematics: {
    cause:
      "A future quantum computer recovers the car's ECDSA private key from its public key, letting the attacker sign position reports that the fleet cloud accepts as the car's own.",
    actor: 'Competitor',
    gain: "They disrupt a rival fleet's dispatch feed and leave waiting passengers stranded.",
    attackerTitle: 'Spoofed car signal stalls rival dispatch',
    attackerText:
      "With the car's key recovered, the attacker sends signed position reports from a parked van, and the rival fleet's cloud takes them as the car's own. Dispatch quarantines the feed, and passengers are left waiting.",
    steps: {
      1: {
        text: 'A false position report arrives signed with the vehicle’s own key. The real car is somewhere else.',
      },
    },
  },
  etcs: {
    cause:
      "A future quantum computer recovers the key-management centre's RSA private key, letting the attacker pose as the centre over TLS and hand the train link keys it knows, then forge trackside messages.",
    actor: 'State intelligence service',
    gain: 'They break trust in a rail control link and halt train movements on the corridor.',
    attackerTitle: 'Broken rail link holds the train',
    attackerText:
      'The attacker uses the link keys it planted to inject untrusted signals into the trackside link. Rail operators hold the train at a standstill until they rebuild a trusted connection.',
  },
  ami: {
    cause:
      "A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a smart meter's identity and readings.",
    actor: 'Fraudster',
    gain: "They shift inflated energy usage onto another household's account to hide their own draw.",
    attackerTitle: 'Forged meter shifts the power bill',
    attackerText:
      "The fraudster sends a forged 1,040 kWh reading under a neighbor's meter identity. The neighbor gets a $260 bill while the fraudster avoids paying for heavy power use.",
  },
  charging: {
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker pose as a legitimate charging station.',
    actor: 'Competitor',
    gain: 'They force a rival charging station offline and push stranded drivers to other networks.',
    attackerTitle: 'Fake charger knocks rival station offline',
    attackerText:
      'The attacker connects with a forged station certificate so the network sees two conflicting chargers. Operators shut the real post down, sending drivers elsewhere to charge.',
  },
  frmcs: {
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting an unauthorized radio endpoint pose as trusted.',
    actor: 'State intelligence service',
    gain: 'They infiltrate a rail voice channel to monitor dispatch traffic and stall departures.',
    attackerTitle: 'Rogue radio joins the rail channel',
    attackerText:
      'Using a forged endpoint key, the attacker links a rogue radio into the dispatch voice channel. Staff spot the mismatch and cut the link, holding the train at the platform.',
    steps: {
      1: {
        text: 'An unauthorized endpoint presents a certificate signed with a recovered key, so it appears trusted. Staff detect the mismatch and suspend the affected voice path.',
      },
    },
  },
  medical_device: {
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker sign unapproved bedside-monitor firmware.',
    actor: 'Saboteur',
    gain: 'They push untrusted firmware onto hospital monitors and force clinical staff to pull them offline.',
    attackerTitle: 'Forged firmware sidelines hospital monitor',
    attackerText:
      'The attacker signs an unapproved firmware image so the service laptop accepts it as genuine. Hospital staff must remove the monitor from patient care and swap in a spare.',
  },
  vehicle_update: {
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a signed vehicle firmware update.',
    actor: 'Insider',
    gain: 'They slip unauthorized code into a vehicle update and stall service-bay releases.',
    attackerTitle: 'Forged update stalls fleet release',
    attackerText:
      'The insider signs an altered software package with the recovered key and pushes it to a parked car. Mechanics catch the mismatch and hold the vehicle in the service bay.',
  },
  iot_firmware: {
    cause:
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker sign an unauthorized sensor firmware package.',
    actor: 'Criminal group',
    gain: 'They blind warehouse sensors and create a gap in monitoring while staff check manually.',
    attackerTitle: 'Fake sensor update blinds the warehouse',
    attackerText:
      'The attacker pushes a forged firmware package that passes the warehouse fleet check. With the sensors pulled offline for manual checks, parts of the floor go unmonitored.',
  },
  clinician_id: {
    cause:
      "A future quantum computer recovers the private key behind RSA, letting the attacker forge a clinician's signed record entry.",
    actor: 'Fraudster',
    gain: "They insert a fake medical approval under a doctor's name to support a false claim.",
    attackerTitle: 'Forged doctor signature plants false record',
    attackerText:
      'The fraudster attaches a forged clinician signature to an invented patient record. Until staff flag and isolate the entry, it looks like an authentic medical approval.',
  },
  national_eid: {
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker forge a valid electronic identity credential.',
    actor: 'Fraudster',
    gain: 'They impersonate a real citizen to file an unauthorized public-service request.',
    attackerTitle: 'Forged eID impersonates a real citizen',
    attackerText:
      'The fraudster presents a forged electronic identity credential that passes the initial check. They aim to push through a benefit or permit request before clerks spot the conflict.',
  },
  qualified_signature: {
    cause:
      'A future quantum computer recovers the private key behind RSA, letting the attacker forge a binding signature on an altered contract.',
    actor: 'Insider',
    gain: 'They slip altered contract terms into a closing to gain an unfair payout or rights.',
    attackerTitle: 'Forged signature alters the final contract',
    attackerText:
      'The insider swaps in revised contract terms and applies a forged qualified signature. They try to push the altered deal through closing before anyone compares the copies.',
  },
  ehr_exchange: {
    cause:
      'A future quantum computer recovers the private key behind X25519, letting the attacker decrypt a previously recorded patient referral.',
    actor: 'State intelligence service',
    gain: 'They read private medical referrals captured earlier and hold sensitive patient secrets.',
    attackerTitle: 'Recorded health referral is decrypted',
    attackerText:
      'The attacker unlocks a patient referral captured earlier from the clinic-to-hospital link. They now hold private medical details that can be stored, sold, or used as leverage.',
  },
  cloud_backup: {
    cause:
      'A future quantum computer recovers the X25519 private key from a recorded backup transfer, letting the attacker decrypt the captured archive.',
    actor: 'Criminal group',
    gain: 'They hold private company records to sell or use for extortion.',
    attackerTitle: 'Opening the stolen backup archive',
    attackerText:
      'The group unlocks the saved backup transfer and copies the readable files onto their own drives. They sort the exposed records to demand payment before staff can contain the leak.',
  },
  bank_archive: {
    cause:
      'A future quantum computer recovers the ECDH private key from a saved bank transfer, letting the attacker decrypt archived customer records.',
    actor: 'State intelligence service',
    gain: 'They gain sensitive financial histories that provide long-term intelligence and leverage.',
    attackerTitle: 'Reading archived bank transfers',
    attackerText:
      'Analysts unlock a stored transfer collected long ago and unpack the readable customer files. They build detailed financial profiles of key people before the bank finishes its review.',
  },
  passport_gate: {
    cause:
      'A future quantum computer recovers the ECDSA signing private key, letting the attacker forge a passport chip record that passes the automated gate.',
    actor: 'State intelligence service',
    gain: 'They can move an agent across borders under a false identity.',
    attackerTitle: 'Crossing with a forged chip',
    attackerText:
      'An operative loads a forged travel identity onto a passport chip that looks genuine to the automated gate. They aim to pass through the border before staff compare it against other records.',
  },
  customs: {
    cause:
      'A future quantum computer recovers the ECDSA private key behind broker signatures, letting the attacker forge a customs declaration.',
    actor: 'Criminal group',
    gain: 'They try to clear smuggled cargo through the port without paying duties or facing checks.',
    attackerTitle: 'Clearing cargo with fake papers',
    attackerText:
      'The smugglers attach a forged broker signature to a false cargo declaration so the port system clears their container. They wait with a hired truck to haul the concealed goods out of the yard.',
  },
  emv_card: {
    cause:
      'A future quantum computer recovers the RSA private key used for offline card checks, letting the attacker make a counterfeit chip card.',
    actor: 'Fraudster',
    gain: 'They obtain goods from shops before offline card acceptance is paused.',
    attackerTitle: 'Paying with a forged chip card',
    attackerText:
      "The fraudster encodes a counterfeit chip card that passes the shop terminal's local check. They buy high-value items quickly and leave before the shop switches to online checks.",
  },
  v2x: {
    cause:
      'A future quantum computer recovers the ECDSA private key for roadside messages, letting the attacker broadcast forged traffic advisories.',
    actor: 'Saboteur',
    gain: 'They disrupt local traffic and cause drivers to brake or divert unnecessarily.',
    attackerTitle: 'Broadcasting fake road warnings',
    attackerText:
      'The saboteur sends forged hazard advisories from a parked van so passing cars display false warnings. Traffic slows and tangles along the street until drivers switch off the feed.',
  },
  bill_of_lading: {
    cause:
      'A future quantum computer recovers the RSA private key for trade transfers, letting the attacker forge a bill of lading.',
    actor: 'Fraudster',
    gain: 'They attempt to claim ownership of a valuable shipping container and divert the cargo.',
    attackerTitle: "Claiming someone else's shipment",
    attackerText:
      'The fraudster signs a fake transfer record naming their shell buyer as the rightful cargo holder. They send a lorry to the port gate hoping to collect the container before staff verify the claim.',
  },
  dnssec: {
    cause:
      'A future quantum computer recovers the zone-signing RSA or ECDSA private key from its published public key, letting the attacker sign altered DNS answers.',
    actor: 'Criminal group',
    gain: 'They redirect shoppers to a fake site to steal logins and payment details.',
    attackerTitle: 'Steering shoppers to a lookalike',
    attackerText:
      'The group publishes signed DNS records that send visitors to their own copy of the shop. They collect customer logins and card details until operators withhold the altered answer.',
  },
  wearable: {
    cause:
      'A future quantum computer recovers the ECDH private key from a recorded Bluetooth exchange, letting the attacker decrypt a patient reading.',
    actor: 'Competitor',
    gain: 'They obtain private health data that can be used for unfair leverage or profiling.',
    attackerTitle: 'Decrypting a recorded health reading',
    attackerText:
      "An analyst unlocks a wireless signal recorded earlier near a clinic and reads the patient's private health metric. They add the sensitive medical detail to a private dossier on a rival executive.",
  },
  cloud_hsm: {
    cause:
      'A future quantum computer recovers the RSA private key behind a root key, letting the attacker forge approvals without using the HSM.',
    actor: 'Insider',
    gain: 'They push through unauthorised changes or transfers without leaving an HSM audit record.',
    attackerTitle: 'Signing approvals outside the vault',
    attackerText:
      'A rogue staff member uses a forged root signature to approve a high-value request off the record. The system accepts the fake approval until operators check it against the HSM log.',
  },
  cpdlc: {
    cause:
      'A future quantum computer recovers the ECDSA signing private key, letting the attacker inject forged messages into the pilot-controller link.',
    actor: 'Saboteur',
    gain: 'They disrupt airport schedules by forcing flights to hold while crews verify instructions.',
    attackerTitle: 'Spoofing cockpit data messages',
    attackerText:
      'The saboteur sends a forged clearance message that looks valid to the aircraft data link. Conflicting records force the tower and crew to pause the departure and switch to backup checks.',
  },
  content_provenance: {
    cause:
      'A future quantum computer recovers the EdDSA signing private key, letting the attacker attach genuine-looking camera credentials to a fake image.',
    actor: 'Competitor',
    gain: "They plant a misleading image as verified news to damage a rival's reputation.",
    attackerTitle: 'Signing a fake news photo',
    attackerText:
      'A rival media team signs an altered photograph so it passes automated source checks as an original camera shot. They circulate it to mislead viewers before editors compare it to raw originals.',
  },
  digital_wallet: {
    cause:
      'A future quantum computer recovers the ECDSA issuer private key, letting the attacker forge a digital wallet age proof.',
    actor: 'Fraudster',
    gain: 'They unlock age-restricted accounts or services without holding a real credential.',
    attackerTitle: 'Forging a digital wallet pass',
    attackerText:
      'The fraudster loads a forged age credential onto a phone wallet so automated checks accept it. They try to open restricted accounts before the service pauses the request for manual review.',
  },
  cloud_kms: {
    cause:
      'A future quantum computer recovers the RSA private key used for key wrapping, letting the attacker unwrap a captured encryption key.',
    actor: 'State intelligence service',
    gain: "They gain the tenant's master key to unlock cloud data protected under it.",
    attackerTitle: 'Unwrapping a captured vault key',
    attackerText:
      "Analysts recover the wrapping key from a previously captured cloud import and extract the tenant's own key. Rotating to a new key later does not protect the copies of data they already hold.",
  },
  secure_mail: {
    cause:
      "A future quantum computer recovers the recipient's RSA private key from their public key, letting the attacker decrypt a captured email and its attachment.",
    actor: 'Competitor',
    gain: "They read a rival's confidential draft strategy or bid before it is made public.",
    attackerTitle: "Reading a rival's sealed draft",
    attackerText:
      'A rival firm unlocks an encrypted email attachment copied in transit and reads the confidential draft inside. They gain an early look at commercial plans while the sender traces the exposure.',
  },
  satcom_link: {
    cause:
      'A future quantum computer recovers the ECDSA private key for ground-link signing, letting the attacker send a forged satellite image.',
    actor: 'Saboteur',
    gain: 'They sow confusion and disrupt weather planning until staff switch to a backup feed.',
    attackerTitle: 'Sending fake satellite weather',
    attackerText:
      'The saboteur injects a forged storm image signed to look like a real satellite feed. Ground forecasters waste time chasing false weather until they suspend the link and check another source.',
  },
  signed_code: {
    cause:
      'A future quantum computer recovers the RSA private key of a software publisher, letting the attacker sign a fake release.',
    actor: 'Criminal group',
    gain: "They slip harmful software to users who trust the publisher's signature.",
    attackerTitle: 'Signing a fake software update',
    attackerText:
      'The group signs a tampered software build so update systems treat it as an official release. They aim to infect customer machines before the publisher spots the mismatch and halts distribution.',
  },
  timestamp: {
    cause:
      'A future quantum computer recovers the RSA private key of the timestamp authority, letting the attacker forge an earlier time token.',
    actor: 'Insider',
    gain: 'They try to win a disputed bid or legal claim by making a late file look on time.',
    attackerTitle: 'Backdating a late submission',
    attackerText:
      'An insider attaches a forged earlier timestamp token to a submission that missed the cut-off. They hope the adjudicator accepts the late bid before staff cross-check the intake log.',
  },
  tpm_attest: {
    cause:
      'A future quantum computer recovers the ECDSA attestation private key, letting the attacker forge a clean boot quote for a compromised laptop.',
    actor: 'Competitor',
    gain: 'They copy a confidential company budget from a trusted workspace before anyone can stop the download.',
    attackerTitle: 'Stealing the budget from a laptop',
    attackerText:
      "With forged device proof, the rival makes the employee's compromised laptop look healthy to the company workspace. The laptop shares the private budget file, and the rival downloads it before the employee spots the share alert.",
  },
  media_drm: {
    cause:
      'A future quantum computer recovers the ECDSA license-signing private key, letting the attacker forge viewing entitlements.',
    actor: 'Criminal group',
    gain: 'They unlock paid films without buying subscriptions and resell pirated access.',
    attackerTitle: 'Unlocking films with fake passes',
    attackerText:
      'The group generates forged viewing licenses that fool the streaming service into unlocking new releases. They capture and sell unpaid access until the service pauses playback to audit licenses.',
  },
  diploma: {
    cause:
      "A future quantum computer recovers the university's ECDSA private signing key, letting an attacker sign a fake diploma that passes checks.",
    actor: 'Fraudster',
    gain: 'They hold a fake degree that passes employer checks and can block or steal a job offer.',
    attackerTitle: 'Submitting a forged university diploma',
    attackerText:
      "The fraudster signs a false degree with the recovered key and sends it to the hiring portal. The employer's check accepts it, and the real applicant's start date is put on hold.",
    drop: [2, 3, 4],
  },
  water_sensor: {
    cause:
      "A future quantum computer recovers the meter's ECDSA private key, letting an attacker forge zero-flow readings that hide a real leak.",
    actor: 'Saboteur',
    gain: 'They suppress leak alerts across the water network so hidden pipe damage floods homes.',
    attackerTitle: 'Sending fake zero-flow meter reports',
    attackerText:
      "The saboteur signs a fake zero-flow reading and sends it to the utility's system. The utility trusts the report and drops the leak alert while water floods the home.",
  },
  esim: {
    cause:
      "A future quantum computer recovers the carrier's ECDSA private signing key, letting an attacker forge and push a fake profile to the phone.",
    actor: 'Criminal group',
    gain: "They hijack the phone's carrier profile to cut service or route calls through their own system.",
    attackerTitle: 'Pushing a fake carrier profile',
    attackerText:
      "The group signs an impostor carrier profile and sends it from a remote console. The victim's new phone installs it and loses service on the train platform.",
  },
  software_supplychain: {
    cause:
      'The cryptography holds, but an attacker alters the software inside a compromised build system before the genuine key signs it.',
    actor: 'Saboteur',
    gain: 'They push broken code through a trusted release channel and halt store checkouts.',
    attackerTitle: 'Slipping bad code into the build',
    attackerText:
      'The saboteur tampers with the update inside the build pipeline, and the release system signs it as usual. Stores install the verified update and checkout tills stop taking payments.',
  },
  instant_payment: {
    cause:
      "The cryptography holds, but the recipient is changed inside payment processing after the customer's signed instruction is sent.",
    actor: 'Fraudster',
    gain: 'They divert the AUD 14,500 instant payment into an account they control.',
    attackerTitle: 'Diverting an instant bank transfer',
    attackerText:
      "The fraudster's account receives the AUD 14,500 transfer meant for the builder. They quickly move the funds out before the bank traces the mismatch.",
  },
  water_control: {
    cause:
      "A future quantum computer recovers the control link's ECDSA private signing key, letting an attacker forge false plant status reports.",
    actor: 'Saboteur',
    gain: 'They force the water plant to pause remote operations and disrupt service to residents.',
    attackerTitle: 'Forging water plant status reports',
    attackerText:
      "The saboteur sends forged status reports that look valid to the plant's control room. The conflicting readings force operators to halt remote control and alert residents.",
  },
  suci_privacy: {
    cause:
      "A future quantum computer recovers the network's X25519 private key, letting an attacker decrypt old 5G registrations and link locations.",
    actor: 'State intelligence service',
    gain: "They unmask old 5G records to map a person's past movements.",
    attackerTitle: 'Linking old 5G location records',
    attackerText:
      "Analysts decrypt stored radio captures and uncover the subscriber's real identity inside them. They connect separate sightings to trace the person's past movements.",
  },
  retail_checkout: {
    cause:
      'The cryptography holds, but a compromised checkout service alters the $84 order to $840 after the browser delivers it.',
    actor: 'Fraudster',
    gain: "They collect $840 instead of $84 by silently inflating charges inside the shop's checkout.",
    attackerTitle: 'Inflating an online checkout total',
    attackerText:
      "The fraudster's tampered checkout script sends a $840 charge onward while showing the shopper $84. They pocket the extra money before the cardholder spots the overcharge.",
  },
  hsm_entropy: {
    cause:
      'The cryptography holds, but a faulty hardware health check fails to block weak random numbers, producing a guessable backup key.',
    actor: 'Criminal group',
    gain: 'They unlock a copied backup archive and take the private records stored inside.',
    attackerTitle: 'Unlocking a weakly keyed backup',
    attackerText:
      'The group spots the predictable key pattern and unlocks their copy of the encrypted archive. They extract the stored files before the custodian quarantines the key batch.',
  },
  classified_comms: {
    cause:
      "A future quantum computer recovers the link's ECDH private key, letting an attacker decrypt a saved confidential dispatch years later.",
    actor: 'State intelligence service',
    gain: 'They read a saved confidential government dispatch and gain secret policy details.',
    attackerTitle: 'Reading an archived secret dispatch',
    attackerText:
      'Analysts pull an old recorded message from their archive and decrypt it with the recovered key. They now hold a confidential dispatch that officials believe is safe.',
  },
  policyholder_privacy: {
    cause:
      'A future quantum computer recovers the private key of the recorded ECDH key exchange, letting an attacker decrypt a saved health form years later.',
    actor: 'Criminal group',
    gain: 'They hold a private medical questionnaire they can sell or use to extort the policyholder.',
    attackerTitle: 'Decrypting old medical questionnaires',
    attackerText:
      "The group decrypts stored traffic from the insurer's upload portal and opens the health form. They now hold private medical details they can sell or use as leverage.",
  },
  disk_recovery: {
    cause:
      'The cryptography holds, but an exposed recovery secret lets an attacker unlock a copied laptop disk image without breaking encryption.',
    actor: 'Competitor',
    gain: 'They open the copied laptop drive and steal confidential project drawings.',
    attackerTitle: "Unlocking a rival's copied drive",
    attackerText:
      "The competitor pairs the leaked recovery secret with a copy of the designer's disk image. They unlock the volume and copy the unpublished project drawings.",
  },
  mobile_licence: {
    cause:
      "A future quantum computer recovers the issuer's ECDSA private signing key, letting an attacker forge a mobile driving licence.",
    actor: 'Fraudster',
    gain: "They hold a forged mobile licence under another person's name to rent vehicles.",
    attackerTitle: 'Forging a mobile driving licence',
    attackerText:
      "The fraudster signs a fake mobile licence in the renter's name with a different vehicle class. The forged credential passes initial checks until the rental audit spots the conflict.",
  },
  open_banking: {
    cause:
      "The cryptography holds, but an attacker breaks into the approved budgeting provider's servers and copies the customer's bank history.",
    actor: 'Criminal group',
    gain: "They hold a copy of the customer's spending history to profile or target them for scams.",
    attackerTitle: 'Copying data from a budgeting app',
    attackerText:
      "The group slips into the budgeting provider's compromised server while bank access is still active. They copy the customer's transaction history before the customer revokes the link.",
  },
  pharma_trace: {
    cause:
      'The cryptography holds, but a compromised supply workflow lets an attacker swap tracing records before they are signed and accepted.',
    actor: 'Criminal group',
    gain: 'They slip diverted or counterfeit medicine shipments into the pharmacy supply chain.',
    attackerTitle: 'Swapping medicine shipment records',
    attackerText:
      "The group replaces the shipment's tracing data inside the compromised workflow so it looks genuine. They aim to pass off altered stock before the pharmacy spots the mismatch.",
  },
  tachograph_review: {
    cause:
      "A future quantum computer recovers the tachograph's ECDSA private signing key, letting an attacker forge a signed driving-hours record.",
    actor: 'Insider',
    gain: 'They falsify driving-hours logs to hide overtime breaches or frame a driver at inspection.',
    attackerTitle: 'Forging a signed driving-hours log',
    attackerText:
      "The insider signs a tampered driving-hours record that looks valid to roadside readers. Only the driver's separate depot receipt exposes the conflict during the check.",
  },
  private_messaging: {
    cause:
      "The cryptography holds, but spyware on the recipient's compromised device reads the private meeting note right after decryption.",
    actor: 'Competitor',
    gain: "They read confidential meeting notes straight from the rival's phone and gain an edge.",
    attackerTitle: 'Reading decrypted chat notes',
    attackerText:
      'The competitor collects the meeting note from the compromised phone after the chat app decrypts it. They read the private plans even though encryption protects the message in transit.',
  },
  matter_enrollment: {
    cause:
      "A future quantum computer recovers the manufacturer's ECDSA private key, letting an attacker forge a fake smart-home sensor's certificate.",
    actor: 'Saboteur',
    gain: 'They sneak a rogue sensor into a smart home to disrupt lighting and household automation.',
    attackerTitle: 'Slipping a fake sensor into a home',
    attackerText:
      'The saboteur loads a forged manufacturer certificate onto a rogue sensor so the home hub trusts it. Once paired, the fake sensor reports an empty room and cuts the hallway light.',
  },
  routing_origin: {
    cause:
      "A future quantum computer recovers the routing authority's RSA private key, letting an attacker forge an origin record and hijack traffic.",
    actor: 'Competitor',
    gain: "They divert visitors away from a rival shop's website and cut off its online orders.",
    attackerTitle: 'Hijacking traffic to a rival shop',
    attackerText:
      "The competitor publishes a forged routing record that pulls the shop's web traffic to the wrong network. Customers see an unreachable site and the shop's online orders stop.",
  },
  pdf_archive: {
    cause:
      "A future quantum computer recovers the signer's RSA private key, letting an attacker forge a $42,000 contract copy that looks signed.",
    actor: 'Fraudster',
    gain: 'They present a forged contract to claim a $42,000 deposit instead of the real $12,000.',
    attackerTitle: 'Forging a higher contract deposit',
    attackerText:
      'The fraudster uses the recovered signing key to sign an altered contract claiming a $42,000 deposit. A lax verifier accepts the fake copy until the independent archive exposes it.',
  },
  'diploma-ai': {
    cause:
      "AI finds a flaw in the signing host's permission check, so the attacker swaps the document before the university's genuine key signs it.",
    actor: 'Fraudster',
    gain: "They hold a false degree carrying the university's genuine signature.",
    attackerTitle: 'A false degree with a real signature',
    attackerText:
      "The fraudster downloads the false degree, signed by the university's own key. Every employer's check will accept it until the university reviews its signing log.",
  },
}
