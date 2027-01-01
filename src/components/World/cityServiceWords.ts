// SPDX-License-Identifier: AGPL-3.0-only
// Every service in the City in plain words: a name without trade abbreviations, and one sentence on
// what the service does and what its cryptography is for. The published record behind each service,
// with its technical wording, is shown further down its panel.

export interface ServiceWords {
  name: string
  /** What it does for people, and what cryptography protects or proves there. */
  plain: string
}

const w = (name: string, plain: string): ServiceWords => ({ name, plain })

export const SERVICE_WORDS: Readonly<Record<string, ServiceWords>> = {
  // Airport
  'aero-avionics-pki': w(
    'Aircraft software signing',
    'Aircraft computers load new software parts, and a digital signature shows that each part is genuine and unchanged.'
  ),
  'aero-atc-datalink': w(
    'Aircraft position and message links',
    'Aircraft report their position and swap short messages with the ground by radio. Research proposes adding cryptography, because these links were built without it.'
  ),
  'aero-cpdlc': w(
    'Text messages between controllers and pilots',
    'Controllers send route changes and clearances to the cockpit as text. A 2024 paper says these links are not encrypted, and researchers propose ways to protect them.'
  ),
  'aero-drone-link': w(
    'Drone commands and identity',
    'A drone takes orders by radio and can broadcast who it is. Cryptography can show that both the orders and the identity are genuine.'
  ),
  // Container port
  'supply-maritime': w(
    'Port and ship identities',
    'Ports and ships exchange data about arrivals and cargo, and certificates show who is on the other end.'
  ),
  'supply-ebl': w(
    'Electronic cargo papers',
    'An electronic bill of lading says who owns the goods. Each owner signs it digitally when passing it on.'
  ),
  'supply-customs': w(
    'Customs declarations',
    'Traders declare goods to customs online, and a digital signature shows who made the declaration and that nobody changed it.'
  ),
  // Launch site
  'aero-satcom': w(
    'Satellite links to the ground',
    'Ground stations send commands to satellites and receive their data, and cryptography keeps the link private and shows that commands are genuine.'
  ),
  'aero-galileo-osnma': w(
    'Genuine satellite navigation signals (Galileo)',
    'Galileo adds a proof to its navigation messages, so a receiver can tell a real signal from a fake one.'
  ),
  // Bank
  'fin-customer-authentication': w(
    'Online banking: proving it is your bank',
    'When you open your banking app, a digital certificate shows that you reached your real bank and not a copy.'
  ),
  'fin-customer': w(
    'Online banking: keeping your session secret',
    'Your app and the bank agree on a secret key, so nobody on the network can read what you do.'
  ),
  'fin-hsm': w(
    'The bank’s key vault',
    'Banks keep their most important keys inside tamper-resistant hardware, and use other keys to move them safely from one system to another.'
  ),
  'fin-archives': w(
    'Bank records kept for years',
    'Banks must keep records for many years. Encryption keeps them private, so it has to hold for as long as the records matter.'
  ),
  'fin-open-banking': w(
    'Sharing your account with other apps (European Union)',
    'You can let another company read your account or pay from it. Certificates show the bank which company is asking.'
  ),
  'fin-payments-readiness': w(
    'A plan for quantum-safe payments (United States)',
    'A payments industry group describes how banks and payment firms can move to post-quantum cryptography in three phases.'
  ),
  'fin-instant-payments': w(
    'Instant payments (Australia)',
    'Money moves between bank accounts in seconds, and a digital signature shows that each payment message is genuine.'
  ),
  'fin-interbank': w(
    'Payments between banks',
    'Banks send each other large payments, and a digital signature shows which bank sent each order and that nobody changed it.'
  ),
  // Digital-asset vault
  'crypto-algorand-signing': w(
    'Algorand: post-quantum signatures',
    'The Algorand blockchain already uses a post-quantum signature for some of its proofs, while ordinary accounts still sign the older way.'
  ),
  'crypto-arbitrum-anytrust': w(
    'Arbitrum: proof that data was stored',
    'A small committee signs a statement that it holds the data of a faster side network, so the main blockchain can rely on it.'
  ),
  'crypto-avalanche-signing': w(
    'Avalanche: signing payments',
    'An owner’s digital signature allows coins on the Avalanche blockchain to be moved.'
  ),
  'crypto-avalanche-icm': w(
    'Avalanche: messages between its networks',
    'The computers that run one Avalanche network sign a message together, so that another network can trust it.'
  ),
  'crypto-bip324-p2p-transport': w(
    'Bitcoin: private links between computers',
    'Bitcoin computers encrypt the traffic between them, so an observer on the network cannot simply read it.'
  ),
  'crypto-bitcoin-p2mr': w(
    'Bitcoin: a proposed address that hides its key',
    'A draft proposal adds a Bitcoin address type that shows less key material, which gives a quantum computer less to attack.'
  ),
  'crypto-cardano-consensus': w(
    'Cardano: choosing who adds the next block',
    'Cardano computers use signatures and a provable lottery to agree on who adds the next block of payments.'
  ),
  'crypto-cardano-signing': w(
    'Cardano: wallets and payments',
    'A Cardano wallet derives many keys from one secret and signs each payment with one of them.'
  ),
  'crypto-cosmos-signing': w(
    'Cosmos: signing payments and votes',
    'Owners sign payments, and the computers that run Cosmos networks sign votes on which payments are final.'
  ),
  'crypto-defi-bridge': w(
    'Moving coins between blockchains',
    'A bridge moves value from one blockchain to another after a group of guardians has signed that the first step really happened.'
  ),
  'crypto-defi-multisig': w(
    'Shared wallets that need several signatures',
    'A company can keep its coins in a wallet that pays only after several people have each signed.'
  ),
  'crypto-defi-oracle': w(
    'Price feeds for blockchains',
    'Programs on a blockchain need outside facts, such as prices. The computers that supply them sign each report.'
  ),
  'crypto-custody': w(
    'Keys held for customers',
    'An exchange keeps its customers’ coin keys in protected hardware and encrypts them whenever they are copied or moved.'
  ),
  'crypto-mpc-threshold-custody': w(
    'One key split between several parties',
    'The key to the coins is split, so no single person or computer ever holds all of it, and several must act together to sign.'
  ),
  'crypto-polkadot-signing': w(
    'Polkadot: signing payments and blocks',
    'Owners sign payments, and the computers that run Polkadot use the same kind of keys to take turns adding blocks.'
  ),
  'crypto-solana-signing': w(
    'Solana: signing payments',
    'A Solana address is itself a public key, and the owner’s signature allows each payment.'
  ),
  'crypto-tx-signing': w(
    'Signing payments on Bitcoin and similar blockchains',
    'Whoever can sign with an address’s key can spend its coins, so a stolen or recovered key means lost money.'
  ),
  'crypto-consensus': w(
    'Ethereum: agreeing on the true record',
    'The computers that run Ethereum sign votes on which payments are final. Together those votes make the record trustworthy.'
  ),
  'crypto-zk-kzg-commitments': w(
    'Short proofs about large data',
    'Some blockchains check a short mathematical proof instead of all the data behind it, which keeps costs low.'
  ),
  // Shared trust services
  'cross-crypto-inventory': w(
    'A list of all cryptography in use',
    'An organization cannot replace what it has not found, so it keeps a list of where its cryptography is and what it protects.'
  ),
  'cross-dnssec': w(
    'Signed internet addresses',
    'Signatures on the internet’s address book show that a website name leads to its real owner’s server.'
  ),
  'cross-data-at-rest-fde': w(
    'Encrypted disks and stored files',
    'Encryption keeps the files on a laptop, phone or server unreadable to someone who steals the device.'
  ),
  'cross-database-storage': w(
    'Encrypted databases and storage',
    'Databases and shared storage encrypt what they hold, so that a stolen disk or copied file reveals nothing.'
  ),
  'cross-email': w(
    'Signed and encrypted work email',
    'A signature shows who sent an email, and encryption lets only the person it is for read it.'
  ),
  'cross-pki': w(
    'Digital certificates inside an organization',
    'Certificates tell computers, staff and services who is who, and one trusted office issues them.'
  ),
  'cross-openpgp': w(
    'Private email and files (OpenPGP)',
    'People encrypt and sign email and files for each other, without a central office vouching for them.'
  ),
  'cross-vpn': w(
    'Private tunnels over the internet',
    'A virtual private network links staff and offices through an encrypted tunnel, so others on the internet cannot read the traffic.'
  ),
  'cross-secure-messaging': w(
    'Private messaging apps',
    'Apps such as Signal and iMessage encrypt each message on your phone, so only the people in the chat can read it.'
  ),
  'cross-code-signing': w(
    'Signed software',
    'A publisher signs its software, and your computer checks the signature before it installs anything.'
  ),
  'cross-web-tls': w(
    'Websites and apps: keeping the connection secret',
    'Your browser and a website agree on a secret key, so nobody on the way can read what passes between them.'
  ),
  'cross-web-tls-authentication': w(
    'Websites and apps: proving who they are',
    'A certificate shows your browser that it reached the real website and not a copy.'
  ),
  'telecom-wifi-wpa3-dpp': w(
    'Wi-Fi security',
    'Your device proves that it may join the Wi-Fi network, and encryption then keeps others nearby from reading your traffic.'
  ),
  // Data centre
  'cloud-backup': w(
    'Backups',
    'Copies of data are kept for emergencies, often for years, and encryption keeps them private if a copy is stolen.'
  ),
  'cloud-hsm-roots': w(
    'The cloud provider’s master keys',
    'A cloud provider keeps the keys that protect all other keys inside tamper-resistant hardware.'
  ),
  'cloud-kms': w(
    'Key service for cloud customers',
    'A cloud service stores its customers’ keys and uses them on request, so customers can encrypt data without handling the keys.'
  ),
  'cloud-confidential-attestation': w(
    'Proof that a server is running genuine software',
    'Some processors keep data hidden even from the server’s owner, and sign a report that shows which software is running.'
  ),
  'cloud-tenant-tls': w(
    'Connections to cloud services',
    'Customers reach their cloud services over encrypted connections that also show the service is genuine.'
  ),
  'hsm-certified-product': w(
    'Key vaults that already offer post-quantum cryptography',
    'Some tamper-resistant key vaults on sale already offer the new algorithms. One maker reports official test certificates for them.'
  ),
  'hsm-entropy': w(
    'Sources of random numbers',
    'Every key starts as a random number, so a key vault needs a source that nobody can predict.'
  ),
  'hsm-api': w(
    'How programs talk to key vaults',
    'Programs ask a key vault to sign or decrypt through a standard set of commands, which now includes post-quantum ones.'
  ),
  'hsm-keygen': w(
    'Making post-quantum keys safely',
    'A key vault must create new keys without leaking them through its power use, timing or faults.'
  ),
  'hsm-root-of-trust-controller': w(
    'Chips that check a server as it starts',
    'A small chip checks the signature on a server’s first software before letting it run.'
  ),
  'hsm-roots': w(
    'Signed start-up software',
    'A device starts only software that carries its maker’s signature, so altered software is refused.'
  ),
  // Government
  'gov-procurement': w(
    'Buying post-quantum products',
    'The United States government publishes which kinds of products already offer post-quantum cryptography, so that offices buy those.'
  ),
  'gov-classified': w(
    'Classified messages',
    'Military and government staff exchange secrets that must stay secret for decades, so their encryption must hold that long.'
  ),
  'gov-dib-contractors': w(
    'Rules for government suppliers',
    'A United States order asks for a rule that would make covered suppliers use approved post-quantum standards by the end of 2030.'
  ),
  'gov-fpki': w(
    'Government certificates and signed documents',
    'United States federal offices share one system of certificates, which shows who signed a document or logged in.'
  ),
  'gov-federal-civilian': w(
    'The government’s most important systems',
    'United States federal agencies must list their most important systems and move them to post-quantum cryptography by set dates.'
  ),
  'gov-nss-product-evaluation': w(
    'Testing products for national security use',
    'A United States policy says when tested products must include post-quantum cryptography to be bought for national security.'
  ),
  'gov-nss-authentication': w(
    'National security systems: proving who is connected',
    'Signatures show each side of a connection who the other is. United States rules name the post-quantum signature to use.'
  ),
  'gov-nss-firmware': w(
    'National security systems: signed software',
    'Equipment accepts only software with a valid signature. United States rules ask for post-quantum signatures here first.'
  ),
  'gov-nss': w(
    'National security systems: secret connections',
    'Encrypted connections carry sensitive government traffic, and United States rules name the post-quantum method for agreeing on keys.'
  ),
  'gov-piv-credentials': w(
    'Staff smart cards',
    'United States federal staff use a smart card to enter buildings, log in and sign documents, and the chip holds their keys.'
  ),
  // Hospital
  'hlth-clinician-identity': w(
    'Doctors’ smart cards',
    'A card with a certificate shows which doctor or nurse opened a record or signed a prescription. A test in Japan used post-quantum signatures.'
  ),
  'hlth-dicom-tls': w(
    'Sending scans and X-rays',
    'Hospitals send medical images between machines and archives, and encryption keeps the patient’s images private on the way.'
  ),
  'hlth-ehr-authentication': w(
    'Patient records: proving who is connected',
    'When hospitals share patient records, certificates show each system that the other one is genuine.'
  ),
  'hlth-ehr': w(
    'Patient records: keeping them secret in transit',
    'Two hospital systems agree on a secret key, so nobody on the network can read the record they exchange.'
  ),
  'hlth-implants': w(
    'Implants and wearables',
    'A heart monitor or insulin pump may talk to a phone by Bluetooth, and the two agree on a secret key when they are paired.'
  ),
  'hlth-medical-iot-wpa-enterprise': w(
    'Medical devices on hospital Wi-Fi',
    'Infusion pumps and similar devices join the hospital’s Wi-Fi with a certificate, so that unknown devices are refused.'
  ),
  'hlth-devices': w(
    'Medical-device software updates',
    'A device such as a bedside monitor should accept only updates that carry its maker’s signature.'
  ),
  'hlth-supply': w(
    'Tracking medicines',
    'Companies in the medicine supply chain check each other’s digital credentials before they share data about a package.'
  ),
  'hlth-us-epcs-prescribing': w(
    'Electronic prescriptions (United States)',
    'A digital signature on a prescription for a controlled medicine shows who prescribed it and that nobody changed it.'
  ),
  // Shop
  'pci-emv': w(
    'Payment cards at an offline terminal',
    'When a terminal is offline, it checks signatures from the card itself to see that the card is genuine.'
  ),
  'pci-pboc-cards': w(
    'Payment cards in China',
    'Chinese payment cards may use a national signature method to show that the card is genuine.'
  ),
  'pci-ecommerce': w(
    'Card details in online shops',
    'Encryption protects card details between your browser, the shop and the payment company.'
  ),
  'pci-tokenization-3ds': w(
    'Card stand-ins and extra checks online',
    'A shop can store a stand-in number instead of your card number, and your bank can ask you to confirm an online payment.'
  ),
  'pci-terminals': w(
    'Your PIN at the terminal',
    'The terminal encrypts your PIN the moment you type it, with keys that were loaded into it safely.'
  ),
  'retail-digital-wallet': w(
    'Paying with your phone',
    'A phone wallet sends a protected payment message instead of your card number, after you confirm with your face, finger or code.'
  ),
  'retail-checkout': w(
    'Online checkout',
    'The shop’s payment page uses an encrypted connection, so others cannot read your order or card details.'
  ),
  'retail-pin-keys': w(
    'Keys that protect PINs',
    'Shops and banks share secret keys that encrypt PINs. This kind of encryption uses no public key for a quantum computer to break.'
  ),
  // Software company
  'it-ssh': w(
    'Remote login for administrators (SSH)',
    'Administrators control servers from afar over an encrypted connection. Many already agree on keys in a post-quantum way.'
  ),
  'it-composite-certs': w(
    'Certificates with two signatures in one',
    'A certificate can combine an older and a post-quantum signature. Both must be valid for it to be accepted.'
  ),
  'it-libraries-signatures': w(
    'Building blocks for software: signatures',
    'Programs take their cryptography from shared libraries, and some of those now include post-quantum signatures.'
  ),
  'it-libraries': w(
    'Building blocks for software: secret connections',
    'Programs take their cryptography from shared libraries, and newer versions use post-quantum key exchange by default.'
  ),
  'it-kerberos': w(
    'Office sign-in with a smart card (Kerberos)',
    'Staff sign in once and reach many office systems. The smart-card step uses public keys that a quantum computer could break.'
  ),
  'it-identity': w(
    'Single sign-on and passkeys',
    'You sign in once, or with a passkey, and a signed message tells other services who you are.'
  ),
  'it-supplychain': w(
    'Where software came from',
    'Signed records show who built a piece of software and how, so that altered copies can be spotted.'
  ),
  'it-webpki': w(
    'The offices that issue website certificates',
    'Browsers trust a short list of certificate authorities. Their signatures vouch for the identity of websites.'
  ),
  'it-web-crypto': w(
    'Cryptography inside web apps',
    'Web apps can use cryptography built into the browser, and a draft proposal adds the post-quantum methods.'
  ),
  // Street and car
  'auto-tachograph': w(
    'Truck driving-time recorder',
    'A device in the truck records driving hours, and cryptography shows that the readings come from genuine parts.'
  ),
  'auto-secure-boot': w(
    'Car software updates',
    'A car checks the maker’s signature on every software update, and again when its computers start.'
  ),
  'auto-ev-charging': w(
    'Charging stations',
    'A charging station talks to its operator over an encrypted connection, and certificates show that both are genuine.'
  ),
  'auto-invehicle': w(
    'Networks inside the car',
    'The car’s computers send each other protected messages, and a secure chip keeps their keys.'
  ),
  'auto-digital-key': w(
    'Your phone as a car key',
    'The phone and the car prove to each other who they are before the doors open.'
  ),
  'auto-telematics-authentication': w(
    'Connected cars: proving who is connected',
    'A certificate shows the car that it reached its maker’s real server before it accepts commands.'
  ),
  'auto-telematics': w(
    'Connected cars: keeping trips secret',
    'The car and its maker’s server agree on a secret key, so others cannot read where the car has been.'
  ),
  'auto-v2x': w(
    'Warnings between vehicles',
    'Vehicles and road signs send each other signed warnings, so that a driver is not misled by a fake one.'
  ),
  // Chip factory
  'semis-security-ic-certification': w(
    'Independent tests of security chips',
    'Laboratories test security chips against agreed rules, which now begin to include post-quantum cryptography.'
  ),
  'semi-mobile-hardware-keystores': w(
    'The key vault in your phone',
    'A protected part of the phone’s chip holds your keys and signs with them without ever giving them out.'
  ),
  'hsm-security-controller-pqc': w(
    'Security chips with post-quantum cryptography',
    'Some chip makers say their security chips already include the post-quantum algorithms.'
  ),
  'semis-payment-card-chip': w(
    'The chip in a payment card',
    'The chip proves that the card is genuine. Researchers have tried post-quantum versions on card-sized chips.'
  ),
  'semi-silicon-rot': w(
    'The first check inside a chip',
    'A chip checks and measures its own first software, and signs a statement about what it found.'
  ),
  'semis-tpm': w(
    'The security chip in a computer',
    'Most business computers hold a small chip that stores keys and shows which software the computer started with.'
  ),
  'semis-euicc': w(
    'The embedded SIM chip',
    'A chip soldered into a phone or device holds the mobile subscription, and laboratories test how well it protects its keys.'
  ),
  // Smart home and factory
  'iot-bluetooth-le-pairing': w(
    'Pairing over Bluetooth',
    'Two devices agree on a secret key when you pair them, so that others nearby cannot listen in.'
  ),
  'iot-provisioning': w(
    'Giving each device an identity',
    'A new device gets its own certificate, so that the network knows which device is speaking.'
  ),
  'iot-firmware': w(
    'Software updates for small devices',
    'A sensor or lock should accept only updates that carry the maker’s signature.'
  ),
  'iot-industrial': w(
    'Connected machines in factories',
    'Machines and control systems use certificates to show who they are. They stay in use for a long time, so changes are slow.'
  ),
  'iot-matter-session-setup': w(
    'Smart-home devices: joining and talking',
    'With the Matter standard, a new light or lock joins your home with a code and then agrees on secret keys with other devices.'
  ),
  'iot-matter-attestation': w(
    'Smart-home devices: proving who made them',
    'With the Matter standard, each device carries a certificate from its maker, which is checked before the device joins your home.'
  ),
  'iot-esim-provisioning': w(
    'Loading a mobile plan over the air',
    'A connected device downloads its mobile subscription, and cryptography keeps the subscription’s secret keys safe on the way.'
  ),
  'iot-robot-fleet': w(
    'Commands to factory robots',
    'Robots should obey only their real controller. Common robot software can check this, but the protection is off until someone turns it on.'
  ),
  // Cinema and broadcaster
  'media-broadcast': w(
    'Paid TV channels',
    'A module in the television shows with a certificate that it is genuine before it unlocks a paid channel.'
  ),
  'media-drm': w(
    'Copy protection on discs',
    'Films on disc are encrypted, and signatures help players and drives check that they are talking to approved devices.'
  ),
  'media-content-provenance': w(
    'Where a picture came from',
    'A signed label travels with a photo or video and says who made it and how it was edited.'
  ),
  'media-dci-cinema-kdm': w(
    'Keys for cinema films',
    'A film arrives at the cinema encrypted, and a separate message brings the key for that one projector and those dates.'
  ),
  'media-hdcp2-content-protection': w(
    'The cable between player and screen',
    'The player checks that the screen is an approved one, and encrypts the picture on the way to it.'
  ),
  'media-streaming': w(
    'Streaming films and series',
    'The app fetches films and the keys to play them over an encrypted connection.'
  ),
  // Passport office
  'id-eudi-wallet': w(
    'European digital identity wallet: the technology',
    'An app holds your identity documents and shows only what is asked for. Signatures show that the documents are genuine.'
  ),
  'id-mobile-driving-licence': w(
    'Driving license on your phone',
    'A reader checks the issuer’s signature on the license and that it belongs to this phone.'
  ),
  'id-national-eid': w(
    'National identity cards',
    'The chip in the card holds keys that prove who you are, online and at a counter.'
  ),
  'id-emrtd-passport': w(
    'Passports with a chip',
    'The issuing country signs the data in the passport’s chip, and the border gate checks that signature.'
  ),
  'leg-wallet': w(
    'European digital identity wallet: the law',
    'A European Union law says people should be able to use one digital wallet to prove who they are in every member country.'
  ),
  // Telecom
  'telco-air-interface': w(
    'Radio between phone and mast (5G)',
    'Your phone and the mast encrypt calls and data on the air with shared secret keys. A quantum computer weakens this kind of encryption but does not break it.'
  ),
  'telecom-stir-shaken': w(
    'Checking who is calling',
    'Phone companies sign the caller’s number, so that the receiving network can spot a faked one.'
  ),
  'telco-subscriber': w(
    'Recognizing a subscriber',
    'The network checks that a phone’s SIM is genuine before it connects calls or data.'
  ),
  'telco-certs': w(
    'Certificates inside the mobile network',
    'Masts and network computers use certificates to show each other who they are.'
  ),
  'telco-suci': w(
    'Hiding your identity from eavesdroppers (5G)',
    'Your phone encrypts its permanent number before it registers, so nobody nearby can track you by it.'
  ),
  'telco-transport': w(
    'Links behind the masts: keeping them secret',
    'Encrypted tunnels carry traffic from the masts to the core of the network, so nobody on the line can read it.'
  ),
  'telco-transport-authentication': w(
    'Links behind the masts: proving who is connected',
    'Certificates show each end of the link that the other end belongs to the network.'
  ),
  'telco-routing': w(
    'The routes internet traffic takes',
    'Signed records say which network may announce which addresses, so that traffic is not led astray.'
  ),
  'telco-roaming-sepp': w(
    'Roaming between countries',
    'When you travel, two operators exchange messages about you, and encryption protects them on the way.'
  ),
  // Insurance
  'ins-cyber-underwriting': w(
    'Insurance against cyberattacks',
    'Insurers must judge how much damage broken cryptography could cause to many customers at once.'
  ),
  'ins-policyholder-data': w(
    'Customer files: keeping them secret for years',
    'Insurers hold health and claims data for decades. If someone records it today, it may still matter when it can be decrypted.'
  ),
  'ins-policyholder-data-authentication': w(
    'Customer portal: proving it is your insurer',
    'A certificate shows customers that they reached their real insurer before they enter personal details.'
  ),
  'ins-regulator-crypto-expectations': w(
    'What the regulator expects (Australia)',
    'The Australian regulator says it wants insurers and banks to start mapping where they rely on cryptography.'
  ),
  // Notary
  'leg-icp-brasil': w(
    'National certificates in Brazil',
    'Brazil’s national certificate system lets people sign documents online, and its rules now include post-quantum signatures.'
  ),
  'leg-pdf-signing': w(
    'Signed PDF documents',
    'A signature inside a PDF shows who signed it and that it has not changed, sometimes many years later.'
  ),
  'leg-qes': w(
    'Legally binding electronic signatures',
    'In the European Union, a qualified electronic signature counts like one on paper.'
  ),
  'leg-timestamp': w(
    'Proof of date and time',
    'A trusted service signs a document’s fingerprint together with the time, which proves that it existed then.'
  ),
  // Power plant
  'energy-der-ev-charging': w(
    'Solar panels, batteries and car chargers',
    'Small power sources and chargers take instructions from the grid, and certificates show that those instructions are genuine.'
  ),
  'energy-nuclear': w(
    'Nuclear plant controls and inspection data',
    'Control systems and inspection records must stay trustworthy, and some of them private, for a very long time.'
  ),
  'energy-scada': w(
    'Remote control of substations',
    'Operators open and close switches from afar, and cryptography should show that each command is genuine.'
  ),
  'energy-ami': w(
    'Smart electricity meters',
    'Each meter has its own certificate, so that its readings can be trusted. Meters stay on the wall for many years.'
  ),
  'energy-pipeline': w(
    'Remote access to pipelines: keeping it secret',
    'Engineers connect to pipeline controls through an encrypted tunnel, so nobody can read what they send.'
  ),
  'energy-pipeline-authentication': w(
    'Remote access to pipelines: proving who connects',
    'Signatures show that both ends of the tunnel are genuine before an engineer gets in.'
  ),
  // Rail
  'transit-fare-cards-desfire-calypso': w(
    'Travel cards',
    'The card and the gate prove to each other that they are genuine in the moment you tap.'
  ),
  'rail-ptc': w(
    'Automatic train braking (United States)',
    'Trains, track equipment and control rooms exchange radio messages, and certificates show that each message is genuine.'
  ),
  'rail-frmcs': w(
    'Railway radio',
    'Drivers and control rooms talk over a dedicated radio network, whose next generation is built on 5G.'
  ),
  'rail-etcs': w(
    'Keys for European train control',
    'Trains and track equipment check each other with secret keys, which are sent to them over an encrypted connection.'
  ),
  // University
  'edu-credentials': w(
    'Digital diplomas',
    'The university signs a diploma file, so an employer can check that it is genuine.'
  ),
  'edu-federation': w(
    'One login at many universities',
    'A student’s home university confirms who they are, so that they can use services and Wi-Fi elsewhere.'
  ),
  'edu-research-data': w(
    'Sensitive research data',
    'Some research data must be kept private under United States rules, often for years.'
  ),
  'edu-sis': w(
    'Student records and online courses',
    'Students and staff reach grades and courses over encrypted connections that also show the site is genuine.'
  ),
  'edu-network-backbone': w(
    'Fast links between universities',
    'A research network joins universities over long distances. A live demonstration protected one link with post-quantum cryptography.'
  ),
  // Water
  'water-dams': w(
    'Remote access to dams',
    'Engineers and suppliers reach dam controls from afar through an encrypted connection that checks who they are.'
  ),
  'water-scada': w(
    'Remote control of the water plant',
    'Operators watch and adjust pumps and treatment from a distance, and cryptography shows that commands and readings are genuine.'
  ),
  'water-ami': w(
    'Water meters and sensors',
    'Meters send readings by radio. Encryption keeps a household’s use private, and certificates show which meter is speaking.'
  ),
}

/** A service's plain name; its record's own name for a service that has none yet. */
export function serviceName(u: { useCaseId: string; useCaseLabel: string }): string {
  return Object.hasOwn(SERVICE_WORDS, u.useCaseId)
    ? SERVICE_WORDS[u.useCaseId].name
    : u.useCaseLabel
}

export function servicePlain(useCaseId: string): string | undefined {
  // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
  return Object.hasOwn(SERVICE_WORDS, useCaseId) ? SERVICE_WORDS[useCaseId].plain : undefined
}
