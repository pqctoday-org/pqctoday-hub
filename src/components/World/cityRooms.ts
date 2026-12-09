// SPDX-License-Identifier: AGPL-3.0-only
// World scenes the city opens, with what each room shows when its cryptography holds, is broken by
// a quantum computer, or is broken by AI. Copied from the World Descent preview's scene data.

export interface RoomOutcome {
  indicator: string
  impact: string
}

export interface CityRoom {
  title: string
  normal?: RoomOutcome
  quantum?: RoomOutcome
  ai?: RoomOutcome
}

export const CITY_ROOMS: Record<string, CityRoom> = {
  'control-air-traffic': {
    title: 'Civil air traffic operations',
    normal: {
      indicator: 'Flight plans match',
      impact:
        'The controller\u2019s flight strip matches the authenticated dispatch update and its recorded revision.',
    },
    quantum: {
      indicator: 'Fleet release questioned',
      impact:
        'A forged RSA signature validates an avionics package. Several aircraft await clearance, delaying departures.',
    },
    ai: {
      indicator: 'Flight plan altered',
      impact:
        'An altered dispatch update carries a forged signature. The controller and crew now have conflicting plans.',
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
      indicator: 'Customs document forged',
      impact:
        'A forged RSA signature validates an altered customs declaration. The manifest and declaration now disagree.',
    },
    ai: {
      indicator: 'Cargo release forged',
      impact:
        'A forged endorsement changes the consignee. Goods leave the terminal with an unauthorized recipient.',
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
      indicator: 'Mission data disclosed',
      impact:
        'Recorded ground-link sessions yield their payload after classical ECDH is broken. Unreleased imagery is readable.',
    },
    ai: {
      indicator: 'Telemetry origin forged',
      impact:
        'A forged ground-link identity supplies false telemetry. The mission team loses confidence in the displayed spacecraft status.',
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
      indicator: 'Travel history exposed',
      impact:
        'Recorded telematics sessions give up precise trip histories after classical ECDH is broken.',
    },
    ai: {
      indicator: 'False fleet identity accepted',
      impact:
        'A forged fleet-app identity authorizes access to a parked vehicle. Its owner reports the vehicle missing.',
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
      indicator: 'Archived tenant data exposed',
      impact:
        'An RSA-wrapped data key is recovered from a copied envelope. The associated tenant objects can be read.',
    },
    ai: {
      indicator: 'Wrong workload received key',
      impact:
        'A forged workload identity obtains a tenant data key. Private tenant files are read outside the tenant boundary.',
    },
  },
  'control-digital-asset-custody': {
    title: 'Digital asset custody control',
    normal: {
      indicator: 'Withdrawal reconciled',
      impact: 'The signed withdrawal matches the approved amount, destination and custody ledger.',
    },
    quantum: {
      indicator: 'Digital assets moved',
      impact:
        'A wallet’s exposed elliptic-curve public key is compromised. An unauthorized signed transfer is confirmed on-chain.',
    },
    ai: {
      indicator: 'Custody withdrawal forged',
      impact:
        'A vulnerable wallet signer is compromised. A withdrawal clears without the account holder’s approval.',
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
      indicator: 'Research subjects exposed',
      impact:
        'Recorded transfers of research data become readable after classical ECDH is broken. Participant confidentiality is lost.',
    },
    ai: {
      indicator: 'Forged campus login accepted',
      impact:
        'A forged campus identity opens student records. Private enrollment information is disclosed.',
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
      indicator: 'Settlement instruction forged',
      impact:
        'A forged RSA-signed interbank instruction reaches settlement. The receiving bank credits the wrong account.',
    },
    ai: {
      indicator: 'Customer balance depleted',
      impact:
        'A forged transfer approval is accepted. The customer discovers an empty balance when a payment is declined.',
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
      indicator: 'Sensitive records exposed',
      impact:
        'A copied contractor archive becomes readable after its RSA-wrapped key is recovered.',
    },
    ai: {
      indicator: 'Supplier approval forged',
      impact:
        'A forged acceptance signature appears on an unapproved shipment. Staff cannot rely on the recorded acceptance.',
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
      indicator: 'Mobile licence issuer forged',
      impact:
        'A forged elliptic-curve issuer signature validates a false mobile driving licence. An identity check succeeds in error.',
    },
    ai: {
      indicator: 'False identity data accepted',
      impact:
        'A compromised document signer authenticates altered identity data. An automated check records the wrong identity.',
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
      indicator: 'Patient history disclosed',
      impact:
        'Recorded transfers of patient records become readable after classical ECDH is broken. Sensitive histories are exposed.',
    },
    ai: {
      indicator: 'Clinical entry misattributed',
      impact:
        'A forged clinician identity enters a change under another person’s name. The care team sees conflicting records.',
    },
  },
  'control-hsm': {
    title: 'HSM production and service',
    normal: {
      indicator: 'Module identity verified',
      impact:
        'The service accepts a module whose device credential matches the manufacturer’s enrollment record.',
    },
    quantum: {
      indicator: 'Customer signatures forged',
      impact:
        'Signatures verify under a customer’s HSM-held RSA key although the HSM audit log contains no matching operations.',
    },
    ai: {
      indicator: 'Module identity forged',
      impact:
        'A forged device credential passes enrollment. Customers cannot establish which hardware handled their requests.',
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
      indicator: 'Policy archive disclosed',
      impact:
        'A recovered RSA archive key reveals stored policy and claim files, including sensitive personal histories.',
    },
    ai: {
      indicator: 'Claim evidence altered',
      impact:
        'A forged signature authenticates an altered damage report. A policyholder receives the wrong settlement decision.',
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
      indicator: 'Firmware signature forged',
      impact:
        'Devices accept an unauthorized update bearing a forged elliptic-curve signature. Customers lose reliable readings.',
    },
    ai: {
      indicator: 'False device enrolled',
      impact:
        'A forged provisioning credential admits a counterfeit sensor. Its readings distort the customer’s dashboard.',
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
      indicator: 'Unreleased media exposed',
      impact:
        'An ECDH-protected transfer of an unreleased film was recorded and decrypted. The screening copy is disclosed.',
    },
    ai: {
      indicator: 'False footage attributed',
      impact:
        'A forged provenance signature attributes altered footage to a trusted contributor. Viewers see it as authentic.',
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
      indicator: 'Deed evidence disputed',
      impact:
        'A forged RSA signature verifies on a competing deed. The registry cannot establish the authentic version from that signature alone.',
    },
    ai: {
      indicator: 'Contract terms altered',
      impact:
        'Altered contract terms carry a forged signer signature. The parties dispute which version they agreed to.',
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
      indicator: 'Maintenance release disputed',
      impact:
        'An RSA-signed maintenance release verifies despite being forged. The scheduled return to service is delayed.',
    },
    ai: {
      indicator: 'Inspection report altered',
      impact:
        'A forged signature conceals a changed maintenance report. The team cannot rely on the recorded completion.',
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
      indicator: 'Card authentication forged',
      impact:
        'A forged RSA card-authentication signature passes an offline terminal check. The merchant releases goods on a false credential.',
    },
    ai: {
      indicator: 'False terminal accepted',
      impact:
        'A compromised terminal identity is accepted by the acquirer. Transactions are attributed to the wrong merchant.',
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
      indicator: 'Inspection archive exposed',
      impact:
        'Recorded ECDH-protected transfers now reveal confidential pipeline inspection records.',
    },
    ai: {
      indicator: 'Condition report altered',
      impact:
        'A changed condition report bears a forged field signature. Operators have an unreliable picture of the affected section.',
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
      indicator: 'Fleet software disputed',
      impact:
        'A forged RSA-signed onboard software release passes verification. Affected trains lose their release-to-service assurance.',
    },
    ai: {
      indicator: 'Conflicting service orders',
      impact:
        'A forged dispatch approval produces conflicting service orders. Trains are held and passengers face delays.',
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
      indicator: 'Checkout session disclosed',
      impact:
        'Recorded checkout sessions become readable after classical ECDH is broken. Customers’ addresses and order details are exposed.',
    },
    ai: {
      indicator: 'False confirmation accepted',
      impact:
        'A forged payment confirmation marks an unpaid order as paid. The merchant ships the goods.',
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
      indicator: 'TPM identity duplicated',
      impact:
        'A forged attestation verifies under an exposed elliptic-curve key. A customer accepts a false device identity.',
    },
    ai: {
      indicator: 'Lot evidence forged',
      impact:
        'A forged provisioning signature hides discrepancies in a device lot. A customer receives chips with uncertain identities.',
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
      indicator: 'Public-key trust breached',
      impact:
        'Forged signatures verify under an RSA issuing key. Several internal services accept false peer identities.',
    },
    ai: {
      indicator: 'False service admitted',
      impact:
        'A compromised issuer signs an impostor certificate. Employee messages reach an unauthorized service.',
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
      indicator: 'Update signature forged',
      impact:
        'A forged elliptic-curve release signature passes client verification. Customers install an unauthorized update.',
    },
    ai: {
      indicator: 'Package signature forged',
      impact:
        'An altered package verifies under the compromised signer and reaches users through the release channel.',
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
      indicator: 'Call content disclosed',
      impact:
        'A recorded voice link protected only by classical ECDH is decrypted. Private conversations on that link can be heard.',
    },
    ai: {
      indicator: 'Roaming identity forged',
      impact:
        'An impostor partner is accepted and subscriber signaling data reaches the wrong network.',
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
      indicator: 'Meter update identity forged',
      impact:
        'A forged RSA-signed update was accepted by affected meters. Customers see gaps in their usage histories.',
    },
    ai: {
      indicator: 'Customer bills distorted',
      impact:
        'Forged meter reports are accepted as genuine. Customers receive bills for energy they did not use.',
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
      indicator: 'Usage histories exposed',
      impact:
        'Archived meter reports protected by RSA-wrapped keys are disclosed, revealing household water-use patterns.',
    },
    ai: {
      indicator: 'Quality report altered',
      impact:
        'A forged lab signature conceals a changed reading. Staff cannot rely on the displayed water-quality report.',
    },
  },
  'data-center': {
    title: 'Data Center',
  },
  'persona-architect': {
    title: 'Layla · Architecture studio',
    normal: {
      indicator: 'Trust boundaries mapped',
      impact: 'Layla’s diagram shows which identities, keys and services cross the cloud boundary.',
    },
    quantum: {
      indicator: 'Hybrid estate exposed',
      impact:
        'Recorded traffic exchanged between the data centre and cloud is readable after its classical ECDH exchanges are broken.',
    },
    ai: {
      indicator: 'Shared identity compromised',
      impact:
        'Two services trust the same vulnerable signer. A forged identity reached a second application.',
    },
  },
  'persona-cert-engineer': {
    title: 'Farid · Certification lab',
    normal: {
      indicator: 'Test evidence complete',
      impact:
        'Farid’s evidence index links the tested module, firmware version and signing profile.',
    },
    quantum: {
      indicator: 'RSA assurance affected',
      impact:
        'A forged module signature verifies under the product’s RSA public key. The existing report covers that configuration.',
    },
    ai: {
      indicator: 'Tested signer compromised',
      impact:
        'Farid has a forged signature from the tested implementation. Affected customers rely on that signing claim.',
    },
  },
  'persona-curious': {
    title: 'Joko · Everyday services desk',
    normal: {
      indicator: 'Payment matches receipt',
      impact: 'Joko’s banking app and the merchant receipt show the same purchase and amount.',
    },
    quantum: {
      indicator: 'Private conversation disclosed',
      impact:
        'Messages from a recorded chat are readable after its classical elliptic-curve exchange is broken.',
    },
    ai: {
      indicator: 'Unrecognized transfer posted',
      impact:
        'Joko’s balance falls after the bank accepts a forged payment approval. A purchase is declined.',
    },
  },
  'persona-developer': {
    title: 'Imani · Engineering office',
    normal: {
      indicator: 'Release checks pass',
      impact: 'Imani’s build matches the signed manifest and the client handshake tests pass.',
    },
    quantum: {
      indicator: 'Private test messages exposed',
      impact:
        'Recorded sessions from Imani’s classical ECDH integration now reveal private test messages.',
    },
    ai: {
      indicator: 'Altered build accepted',
      impact:
        'An altered package passed verification under a compromised library signing key. Users received the wrong build.',
    },
  },
  'persona-executive': {
    title: 'Hana · Boardroom',
    normal: {
      indicator: 'Funding approved',
      impact:
        'Hana’s board shows funded milestones, accountable owners and the services they cover.',
    },
    quantum: {
      indicator: 'Acquisition files exposed',
      impact:
        'A confidential acquisition brief is readable after its RSA-wrapped file key is recovered.',
    },
    ai: {
      indicator: 'Customer loss reported',
      impact:
        'A payment signed with a compromised bank key has cleared. The loss appears on Hana’s incident report.',
    },
  },
  'persona-grc': {
    title: 'Tomas · Risk and audit room',
    normal: {
      indicator: 'Evidence linked to assets',
      impact:
        'Tomas can trace a sensitive archive to its retention period, control owner and risk decision.',
    },
    quantum: {
      indicator: 'Retained records disclosed',
      impact:
        'Copied personal records remain sensitive, and their RSA-protected archive keys have been recovered.',
    },
    ai: {
      indicator: 'Approval evidence disputed',
      impact:
        'A forged approval appears in the audit file. The signature alone cannot establish who approved the exception.',
    },
  },
  'persona-ops': {
    title: 'Wanida · IT operations room',
    normal: {
      indicator: 'Service peers verified',
      impact:
        'Wanida’s pilot shows the expected certificates and successful authenticated connections.',
    },
    quantum: {
      indicator: 'Backup archive readable',
      impact:
        'An exposed RSA wrapping key has revealed backup keys. Copies of the affected backups can now be read.',
    },
    ai: {
      indicator: 'Untrusted gateway connected',
      impact:
        'A gateway using a forged identity was admitted. Sensitive service traffic reached the wrong endpoint.',
    },
  },
  'persona-researcher': {
    title: 'Emeka · Research lab',
    normal: {
      indicator: 'Results reproduced',
      impact:
        'Emeka’s notebook links a benchmark to a particular implementation and its test conditions.',
    },
    quantum: {
      indicator: 'Classical exchange exposed',
      impact:
        'Emeka can read the test transcript recorded from a classical elliptic-curve key exchange.',
    },
    ai: {
      indicator: 'Signing result reproduced',
      impact:
        'In Emeka’s test deployment, an AI-assisted result has enabled a forged signature on a research artifact.',
    },
  },
}
