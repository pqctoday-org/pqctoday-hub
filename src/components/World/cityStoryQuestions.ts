// SPDX-License-Identifier: AGPL-3.0-only
// One check question per City story. The story's own text answers it: `answerFrom` quotes the
// sentences that give the answer, and `storyTextHash` records the text the question was written
// from. When a story changes, its question is read again against the new text before the hash is
// updated (cityStoryQuestions.test.ts fails until then).
import type { CheckQuestion } from '@/components/grammar'
import { hash32 } from '@/components/Assistant/askedKey'
import type { CityStory } from './cityStories'

/** The question as Check yourself shows it, without its id: the story's id is the key. */
export interface StoryQuestion extends Pick<
  CheckQuestion,
  'prompt' | 'options' | 'correctId' | 'explanation'
> {
  /** The sentences of the story that give the answer, word for word. */
  answerFrom: string[]
  /** `storyTextHash()` of the story when its question was last read against it. */
  storyTextHash: string
}

/** A hash of everything a visitor reads in a story. Pictures, roles and lesson links are left out. */
export function storyTextHash(story: CityStory): string {
  return hash32(
    [
      story.title,
      story.kind,
      story.basis ?? '',
      story.cause ?? '',
      story.gain?.actor ?? '',
      story.gain?.gain ?? '',
      ...story.steps.flatMap((s) => [s.phase, s.title, s.text]),
    ].join('\n')
  )
}

export const STORY_QUESTIONS: Readonly<Record<string, StoryQuestion>> = {
  cloud_backup: {
    prompt: 'How can the group open backup archives that it copied years ago?',
    options: [
      { id: 'a', label: 'An employee gives it the password of the offsite vault' },
      { id: 'b', label: 'The backups were stored without any encryption' },
      { id: 'c', label: 'The backup software installs a false update' },
      {
        id: 'd',
        label:
          'A future quantum computer recovers the private key from the recorded backup transfer',
      },
    ],
    correctId: 'd',
    explanation:
      'A future quantum computer could recover the private key from the copied transfer, so the group could decrypt what was sent. Changing the keys later does not protect a copy already taken: the transfer needs post-quantum protection before it is sent.',
    answerFrom: [
      'A future quantum computer recovers the private key from a recorded backup transfer, letting the attacker decrypt the captured archive.',
      'Backup transfers copied in transit years ago become readable.',
    ],
    storyTextHash: '05e2419b',
  },
  instant_payment: {
    prompt: 'What could have caught the false payments sent from inside the bank?',
    options: [
      { id: 'a', label: 'Stronger encryption on the payment network' },
      { id: 'b', label: 'Checking each outgoing payment against rules the bank has set' },
      { id: 'c', label: 'A post-quantum signature on every payment' },
      { id: 'd', label: 'Longer passwords for the bank’s customers' },
    ],
    correctId: 'b',
    explanation:
      'The payments were sent in the bank’s own name through its own gateway, so encryption would only have hidden them on the way and a signature would have passed them as genuine. Payment controls look at the payment itself and can spot one that is out of character.',
    answerFrom: [
      "Payment instructions are sent in the bank's own name from inside its network.",
      'each outgoing payment is checked, as it is sent, against rules the bank has set, so one that is out of character can be spotted.',
    ],
    storyTextHash: '39767467',
  },
  power: {
    prompt: 'How does the attacker get the substation equipment to obey?',
    options: [
      { id: 'a', label: "By reading an operator's password in messages recorded years earlier" },
      { id: 'b', label: 'By persuading an operator to send the command' },
      { id: 'c', label: 'By forging a control command that is accepted as genuine' },
      { id: 'd', label: "By cutting the substation's network connection" },
    ],
    correctId: 'c',
    explanation:
      'The recovered private key lets the attacker forge a grid control approval, so a false command is accepted as genuine.',
    answerFrom: [
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a grid control approval.',
      'A forged control command is accepted as genuine.',
    ],
    storyTextHash: 'e3453e74',
  },
  bitcoin: {
    prompt: "What does the quantum computer work from to find the wallet's private key?",
    options: [
      { id: 'a', label: "The wallet's exposed public key" },
      { id: 'b', label: "The amounts of the wallet's earlier payments" },
      { id: 'c', label: 'A password shared by an employee' },
      { id: 'd', label: 'The address the money is sent to' },
    ],
    correctId: 'a',
    explanation:
      'A sufficiently capable quantum computer works out the private key from the exposed public key, and the attacker can then sign a transfer nobody approved.',
    answerFrom: [
      'A sufficiently capable quantum computer works out the private key from the exposed public key.',
    ],
    storyTextHash: 'ce60c260',
  },
  scada: {
    prompt:
      "Why does every substation unit that trusts the maker's key accept the altered software?",
    options: [
      { id: 'a', label: 'The units install any software without checking its signature' },
      { id: 'b', label: 'An operator approves it on each unit' },
      { id: 'c', label: 'The maker released it by mistake' },
      { id: 'd', label: 'The attacker signed it with that key' },
    ],
    correctId: 'd',
    explanation:
      'With the recovered key, the attacker signs altered software as the maker, and every unit that trusts that key will accept it.',
    answerFrom: [
      'With the recovered key, the attacker signs altered controller software as the maker. Every substation unit that trusts that key will accept it.',
    ],
    storyTextHash: 'db68bf66',
  },
  ami: {
    prompt: 'What helps the utility tell its real meters from devices with forged certificates?',
    options: [
      { id: 'a', label: 'Collecting the meter readings less often' },
      { id: 'b', label: 'Post-quantum certificates for the meters' },
      { id: 'c', label: 'Hiding the meter readings from the operator' },
      { id: 'd', label: 'Accepting any device that says it is a meter' },
    ],
    correctId: 'b',
    explanation:
      'The false meters rely on forged certificates, so utilities issue post-quantum certificates and check meters against updated trust anchors.',
    answerFrom: [
      'Utilities issue post-quantum device certificates and verify meter authentication against updated trust anchors.',
      "With forged certificates, the attacker poses as meters and sends false readings into the utility's system.",
    ],
    storyTextHash: '50f41004',
  },
  medical_device: {
    prompt: "What can the attacker do with the maker's private key?",
    options: [
      { id: 'a', label: "Read the hospital's patient records" },
      { id: 'b', label: 'Sign altered firmware that the monitors accept' },
      { id: 'c', label: 'Switch off the signature check on every monitor' },
      { id: 'd', label: 'Stop the maker from releasing new firmware' },
    ],
    correctId: 'b',
    explanation:
      'With the recovered key, the attacker signs altered firmware as the maker, and every monitor that trusts that key accepts it.',
    answerFrom: [
      'With the recovered key, the attacker signs altered firmware as the maker. Every monitor that trusts that key will accept it, in every hospital that uses the model.',
    ],
    storyTextHash: '971f714b',
  },
  vehicle_update: {
    prompt: 'Which change protects the cars against forged updates?',
    options: [
      { id: 'a', label: 'Releasing updates more often' },
      { id: 'b', label: 'Letting parked cars install updates without a check' },
      { id: 'c', label: 'Encrypting the updates but still signing with ECDSA' },
      { id: 'd', label: 'Signing the firmware with ML-DSA or LMS' },
    ],
    correctId: 'd',
    explanation:
      'The attack forges an update signed with ECDSA, so the fix is to sign vehicle firmware with ML-DSA or LMS.',
    answerFrom: [
      'Vehicle firmware is signed with ML-DSA or LMS.',
      'A future quantum computer recovers the private key behind ECDSA, letting the attacker forge a signed vehicle firmware update.',
    ],
    storyTextHash: 'dff22255',
  },
  iot_firmware: {
    prompt: 'Why can one recovered key affect sensors at many sites?',
    options: [
      {
        id: 'a',
        label: 'Every sensor that trusts the maker accepts firmware signed with that key',
      },
      { id: 'b', label: 'The sensors pass the false firmware on to each other over the radio' },
      { id: 'c', label: 'All the sites share one console password' },
      { id: 'd', label: 'The sensors accept firmware that carries no signature' },
    ],
    correctId: 'a',
    explanation:
      'Every sensor that trusts the maker takes the altered firmware as genuine, across all the sites that use them.',
    answerFrom: [
      'The attacker signs altered firmware with the recovered key. Every sensor that trusts the maker takes it as genuine, across all the sites that use them.',
    ],
    storyTextHash: '58c410d2',
  },
  national_eid: {
    prompt: 'Why does a forged identity card pass the automated check?',
    options: [
      { id: 'a', label: 'The check looks only at the photo on the card' },
      { id: 'b', label: 'It is a genuine card that was stolen from its owner' },
      { id: 'c', label: 'It is signed with the recovered key of a trusted issuer' },
      { id: 'd', label: 'A member of staff lets it through by hand' },
    ],
    correctId: 'c',
    explanation:
      'With the recovered signing key, the group makes cards that every system trusting that issuer accepts.',
    answerFrom: [
      'With the recovered signing key, the group makes identity cards that every system trusting that issuer accepts.',
    ],
    storyTextHash: '0518429f',
  },
  qualified_signature: {
    prompt: "What can the attacker do with the signer's recovered key?",
    options: [
      { id: 'a', label: 'Read old contracts, but not change or sign them' },
      { id: 'b', label: 'Cancel signatures the signer has already made' },
      { id: 'c', label: "Delete the signer's own copy of a contract" },
      { id: 'd', label: 'Change a contract and sign it as the real signer' },
    ],
    correctId: 'd',
    explanation:
      'The altered contract carries a signature that checks out, so it still appears authentic.',
    answerFrom: [
      'With the recovered key, the attacker changes contracts and signs them as the real signer.',
      'An altered document carries a signature that checks out.',
    ],
    storyTextHash: 'cdbec07b',
  },
  ehr_exchange: {
    prompt: 'Why can patient records sent years ago be read?',
    options: [
      {
        id: 'a',
        label: 'The attacker kept a recording and can decrypt it with the recovered keys',
      },
      {
        id: 'b',
        label: 'The clinic sent the records to the hospital without any protection at all',
      },
      { id: 'c', label: 'The attacker changed the records on the way to the hospital' },
      { id: 'd', label: 'The hospital sent the attacker a second copy' },
    ],
    correctId: 'a',
    explanation:
      'The records were captured in transit years ago, and the recovered private keys let the attacker decrypt them.',
    answerFrom: [
      'A future quantum computer recovers the private keys of recorded exchanges, letting the attacker decrypt patient records captured years ago.',
    ],
    storyTextHash: 'e5887289',
  },
  bank_archive: {
    prompt: 'Why are transfers recorded long ago still worth decrypting?',
    options: [
      { id: 'a', label: 'The bank has no other copy of them' },
      { id: 'b', label: 'They can be used to sign new payments' },
      { id: 'c', label: 'The customer records in them are still sensitive' },
      { id: 'd', label: 'They were never encrypted' },
    ],
    correctId: 'c',
    explanation:
      'The records become readable long after they were sent, and they are still sensitive.',
    answerFrom: [
      'Customer records from archive transfers recorded long ago become readable, and they are still sensitive.',
    ],
    storyTextHash: '6309dbf1',
  },
  passport_gate: {
    prompt: 'Why does every passport chip signed by this issuer have to be doubted?',
    options: [
      { id: 'a', label: 'The genuine chips have stopped working' },
      { id: 'b', label: 'The gates cannot tell which chips are false' },
      { id: 'c', label: 'The gates no longer check any signature' },
      { id: 'd', label: 'The issuer has lost its list of passport holders' },
    ],
    correctId: 'b',
    explanation:
      "The forged chips are signed with the issuer's own key, so the gates cannot tell them from genuine ones.",
    answerFrom: [
      'Every passport chip signed by that issuer has to be doubted, and gates cannot tell which are false.',
      "With the issuer's signing key, the group signs passport chips that automated gates anywhere accept.",
    ],
    storyTextHash: '665e491b',
  },
  emv_card: {
    prompt: 'Where do the counterfeit cards pass as genuine?',
    options: [
      { id: 'a', label: 'Only at the counter of the bank that issued them' },
      { id: 'b', label: 'Only in online shops' },
      { id: 'c', label: 'At terminals that check cards offline' },
      { id: 'd', label: 'Nowhere, because each terminal spots them' },
    ],
    correctId: 'c',
    explanation:
      'The criminals use the recovered key to make cards that offline terminals accept as genuine.',
    answerFrom: [
      'The criminals use the recovered key to make cards that offline terminals accept as genuine.',
    ],
    storyTextHash: '27ea15ad',
  },
  v2x: {
    prompt: 'Why does the whole warning system have to be set aside?',
    options: [
      { id: 'a', label: 'Cars can no longer trust the messages they receive' },
      { id: 'b', label: 'The warnings arrive too slowly for drivers to react' },
      { id: 'c', label: 'The cars have lost their radio connection' },
      { id: 'd', label: "The drivers' past trips have been decrypted" },
    ],
    correctId: 'a',
    explanation:
      'Forged warnings pass as genuine, so cars can no longer trust messages from each other or from the road side.',
    answerFrom: [
      "Cars can no longer trust each other's messages or the road side's, so the whole warning system has to be set aside.",
      'With the recovered signing key, the attacker sends forged hazard warnings that cars treat as genuine.',
    ],
    storyTextHash: 'c7d93659',
  },
  dnssec: {
    prompt: 'Why does the signature check not warn people that the address is false?',
    options: [
      { id: 'a', label: "The bank's domain was never signed" },
      { id: 'b', label: 'The resolver skips the check for banks' },
      { id: 'c', label: "A virus on each customer's device hides the warning" },
      { id: 'd', label: 'The false answer is signed with the recovered zone key' },
    ],
    correctId: 'd',
    explanation:
      'The group signs its own answers with the recovered zone key, so a false answer is accepted.',
    answerFrom: [
      "With the recovered zone key, the group signs its own answers for the bank's domain.",
      'People who believe they are at their bank are connected to the attacker instead, and the signature check does not warn them.',
    ],
    storyTextHash: '578e3ee5',
  },
  cloud_kms: {
    prompt: "Why does recovering the wrapping key expose a tenant's data?",
    options: [
      { id: 'a', label: "It lets the attacker sign in to the cloud with the tenant's password" },
      { id: 'b', label: "It unwraps the tenant's key, which opens the data" },
      { id: 'c', label: 'It makes the cloud send out new copies of the data' },
      { id: 'd', label: 'It switches off encryption for new data' },
    ],
    correctId: 'b',
    explanation:
      'The wrapping key opens the captured encryption key, and everything encrypted under that key is then open.',
    answerFrom: [
      'A wrapped encryption key captured earlier can now be unwrapped, unlocking any captured data it protects.',
      'Everything encrypted under the keys below it is open.',
    ],
    storyTextHash: '64d22555',
  },
  secure_mail: {
    prompt: 'Which key lets the attacker read the captured email?',
    options: [
      { id: 'a', label: "The sender's private key" },
      { id: 'b', label: "The recipient's private key" },
      { id: 'c', label: "The recipient's public key alone, without any further step" },
      { id: 'd', label: 'A key that the attacker sent with the attachment' },
    ],
    correctId: 'b',
    explanation:
      "A future quantum computer recovers the recipient's private key from their public key, and that private key decrypts the captured email.",
    answerFrom: [
      "A future quantum computer recovers the recipient's RSA private key from their public key, letting the attacker decrypt a captured email and its attachment.",
    ],
    storyTextHash: '268a2c20',
  },
  signed_code: {
    prompt: 'How does the tampered build get onto machines everywhere?',
    options: [
      { id: 'a', label: 'Each user is tricked into turning off the signature check' },
      { id: 'b', label: 'The attackers install it by hand on each machine' },
      { id: 'c', label: 'The publisher reviews it and approves it' },
      { id: 'd', label: 'Update systems install it as an official release' },
    ],
    correctId: 'd',
    explanation:
      'The build is signed with the recovered key, so update systems treat it as an official release and install it on their own.',
    answerFrom: [
      'The group signs a tampered build with the recovered key, so update systems everywhere treat it as an official release and install it on their own.',
    ],
    storyTextHash: '0a201165',
  },
  tpm_attest: {
    prompt: 'What is lost on a laptop that takes the false firmware?',
    options: [
      { id: 'a', label: 'Trust in the keys held by its security chip' },
      { id: 'b', label: 'Only the files that were open at the time' },
      { id: 'c', label: "Only the laptop maker's update history" },
      { id: 'd', label: 'Nothing, because the chip refuses the update' },
    ],
    correctId: 'a',
    explanation:
      'Keys held by the chips can no longer be trusted on every machine that took the update.',
    answerFrom: [
      'Keys and other security properties held by those chips can no longer be trusted, on every machine that took the update.',
    ],
    storyTextHash: '1649c2a0',
  },
  diploma: {
    prompt:
      'Once a powerful quantum computer exists, why could the signature check alone miss a forged degree?',
    options: [
      { id: 'a', label: 'The university has stopped signing its degrees' },
      { id: 'b', label: "The check compares only the student's photo" },
      { id: 'c', label: 'The signature could be broken' },
      { id: 'd', label: 'The forger is using a genuine degree stolen from a graduate' },
    ],
    correctId: 'c',
    explanation:
      'A powerful quantum computer could break the signature that secures a digital degree, so a forged one can pass the check.',
    answerFrom: [
      'A powerful quantum computer breaks the signature that secures a digital degree, so a forged one can pass the signature check.',
      'The signature check alone cannot tell the fakes from genuine degrees.',
    ],
    storyTextHash: '335a52b3',
  },
  software_supplychain: {
    prompt: 'Why does the harmful update pass every check?',
    options: [
      { id: 'a', label: "The attacker worked out the maker's private key with a quantum computer" },
      { id: 'b', label: 'The customers had turned the checks off' },
      { id: 'c', label: 'The update carried no signature to check' },
      { id: 'd', label: "The attacker's code went in before it was signed" },
    ],
    correctId: 'd',
    explanation:
      "The maker's genuine key signs an update that already contains the attacker's code, so the signature is real.",
    answerFrom: [
      "The maker's genuine key signs an update that already contains the attacker's code, and every check passes.",
      'The attacker slips code into the update before it is signed, and the release system signs it as usual.',
    ],
    storyTextHash: '8c74356d',
  },
  water_control: {
    prompt: 'What do the operators see while the attacker is on the control link?',
    options: [
      { id: 'a', label: 'A status that does not match the real plant' },
      { id: 'b', label: 'Blank screens in place of the status' },
      { id: 'c', label: 'A warning that names the attacker' },
      { id: 'd', label: 'The true status, but later than usual' },
    ],
    correctId: 'a',
    explanation:
      'The attacker changes commands and reports on the link, and the altered reports pass as genuine.',
    answerFrom: [
      'Operators see a status that does not match the real plant.',
      'The attacker sits on the control link and changes commands and reports, virtually undetected.',
    ],
    storyTextHash: '68d2ac05',
  },
  suci_privacy: {
    prompt: 'What does the recovered network key reveal in old registrations?',
    options: [
      { id: 'a', label: 'What people said in their calls' },
      { id: 'b', label: "The passwords on people's phones" },
      { id: 'c', label: 'Who the subscribers are' },
      { id: 'd', label: 'The private keys of other networks' },
    ],
    correctId: 'c',
    explanation:
      'The key opens the concealed subscriber identities in the registrations that were recorded.',
    answerFrom: [
      "With the network's private key, the group opens the subscriber identities in every registration it recorded under that key.",
      'Subscribers can be identified in registrations recorded earlier.',
    ],
    storyTextHash: '0f5513d1',
  },
  retail_checkout: {
    prompt: 'The connection to the shop is protected. How are the card details still copied?',
    options: [
      { id: 'a', label: 'The criminals record the connection and decrypt it years later' },
      { id: 'b', label: 'Hidden code on the payment page copies them' },
      { id: 'c', label: "A quantum computer recovers the shop's private key" },
      { id: 'd', label: 'The bank sends them to the criminals' },
    ],
    correctId: 'b',
    explanation:
      "The cryptography holds, but skimming code hidden in the shop's payment page copies what customers type.",
    answerFrom: [
      "The cryptography holds, but skimming code on the shop's payment page copies what customers type.",
    ],
    storyTextHash: 'a2262f64',
  },
  classified_comms: {
    prompt: 'What does the government have to assume about dispatches it sent over those links?',
    options: [
      { id: 'a', label: 'They become safer as they get older' },
      { id: 'b', label: 'They were altered on the way' },
      { id: 'c', label: 'They are exposed, and that cannot be undone' },
      { id: 'd', label: 'Only the ones sent from now on are at risk' },
    ],
    correctId: 'c',
    explanation:
      'Recorded dispatches can be decrypted years later, and what was exposed cannot be taken back.',
    answerFrom: [
      'The government has to assume that what it sent over those links is exposed, and it cannot take any of it back.',
    ],
    storyTextHash: 'd5ef1b35',
  },
  pharma_trace: {
    prompt: 'Why does checking the lot number not catch the counterfeit pens?',
    options: [
      { id: 'a', label: 'The counterfeiters copied a real lot number' },
      { id: 'b', label: 'The pens carry no lot number at all' },
      { id: 'c', label: "The maker's digital signature was forged" },
      { id: 'd', label: 'The pharmacist never looks at lot numbers' },
    ],
    correctId: 'a',
    explanation:
      'The counterfeit stock carries a genuine lot number, so it looks real to wholesalers and pharmacies.',
    answerFrom: [
      'The counterfeiters copy the packaging and a real lot number so the stock looks genuine to wholesalers and pharmacies.',
    ],
    storyTextHash: '0721916a',
  },
  private_messaging: {
    prompt: 'Why does end-to-end encryption not keep the note private?',
    options: [
      { id: 'a', label: 'The note was sent without any encryption at all' },
      { id: 'b', label: 'A quantum computer decrypted it on the way' },
      { id: 'c', label: 'The sender published the encryption key' },
      { id: 'd', label: 'Spyware on the phone reads it once decrypted' },
    ],
    correctId: 'd',
    explanation:
      "The encryption was never broken; the spyware reads the note on the recipient's own device.",
    answerFrom: [
      "The cryptography holds, but spyware on the recipient's compromised device reads the private meeting note right after decryption.",
      'Messages on the phone are exposed, and the encryption never had to be broken.',
    ],
    storyTextHash: 'fc0c52d3',
  },
  matter_enrollment: {
    prompt: 'Why do smart-home hubs let the rogue devices join?',
    options: [
      { id: 'a', label: 'The hubs accept every device without checking its certificate' },
      { id: 'b', label: 'They carry forged certificates that check out' },
      { id: 'c', label: 'The certified manufacturer built them' },
      { id: 'd', label: 'The residents typed in the wrong password' },
    ],
    correctId: 'b',
    explanation: 'The hub takes a device with a forged maker certificate as genuine.',
    answerFrom: [
      'The attacker builds devices carrying certificates signed with the recovered key, so smart-home hubs enrol them.',
      'A rogue device with a forged maker certificate is accepted into homes as genuine.',
    ],
    storyTextHash: '578f142b',
  },
  routing_origin: {
    prompt: 'What does the forged origin record make networks do?',
    options: [
      { id: 'a', label: 'Shut down the payment service for good' },
      { id: 'b', label: "Send the service's traffic to the attacker" },
      { id: 'c', label: "Reveal the routing authority's private key" },
      { id: 'd', label: 'Refuse all traffic from the attacker' },
    ],
    correctId: 'b',
    explanation:
      'Networks that check origins trust the false route, so traffic meant for the service flows to the attacker.',
    answerFrom: [
      "The attacker publishes a signed record claiming the service's addresses. Networks that check origins now trust the false route, and traffic meant for the whole service flows to the attacker.",
    ],
    storyTextHash: '5765e4d0',
  },
  pdf_archive: {
    prompt:
      "The attacker already has the signer's key. What else would they have to attack to get past the archived time-stamp?",
    options: [
      { id: 'a', label: "The signer's email account" },
      { id: 'b', label: 'The software that displays the contract' },
      { id: 'c', label: "Nothing, the signer's key is enough" },
      { id: 'd', label: 'The time-stamping authority' },
    ],
    correctId: 'd',
    explanation:
      'A check that ignores the archive accepts the forged copy, but getting past the archived time-stamp also means attacking the time-stamping authority.',
    answerFrom: [
      'To get past the archived time-stamp too, the attacker would also have to attack the time-stamping authority.',
    ],
    storyTextHash: '78350669',
  },
  'bank-ai': {
    prompt: 'What stops a cloned voice from being enough to get into an account?',
    options: [
      { id: 'a', label: 'Using passkeys and signed app approvals instead of voice alone' },
      { id: 'b', label: 'Asking callers to speak for longer so that the bank can compare more' },
      { id: 'c', label: 'Encrypting the phone call to the bank' },
      { id: 'd', label: 'Sharing more voice samples in public' },
    ],
    correctId: 'a',
    explanation:
      'The bank cannot tell a cloned voice from the real one on the phone, so it stops relying on voice alone.',
    answerFrom: [
      'Banks replace voice-only verification with phishing-resistant passkeys and signed out-of-band app approvals, while customers limit public voice samples.',
      "They get into customers' accounts, and the bank cannot tell their voices from the real ones on the phone.",
    ],
    storyTextHash: 'f7c4df6c',
  },
  'passport-ai': {
    prompt: 'What helps stop a blended photo from getting into a passport?',
    options: [
      { id: 'a', label: 'Accepting applications only by mail' },
      { id: 'b', label: 'Signing the passport chip with a post-quantum signature' },
      { id: 'c', label: 'Taking the photo in front of a trusted attendant' },
      { id: 'd', label: 'Letting the applicant choose which photo to send' },
    ],
    correctId: 'c',
    explanation:
      'The attack depends on the applicant sending in a blended photo, and a photo taken live in front of an attendant helps prevent that.',
    answerFrom: [
      'The passport photo is taken live in front of a trusted attendant, which helps stop a blended photo getting into the system.',
      'The attacker sends the blended photo with a mailed application.',
    ],
    storyTextHash: '148346fd',
  },
  'server-ai': {
    prompt: 'How does the AI get into the server?',
    options: [
      { id: 'a', label: "It works out the server's private key from its public key" },
      { id: 'b', label: 'It imitates the voice of a staff member' },
      { id: 'c', label: 'It is installed by the operator as an update' },
      { id: 'd', label: 'It finds a weakness and writes the code to use it' },
    ],
    correctId: 'd',
    explanation: 'AI finds and tests a weakness in the server and writes the code to get in.',
    answerFrom: ['AI finds and tests a weakness in a server and writes the code to get in.'],
    storyTextHash: '7cc102a4',
  },
  'telecom-ai': {
    prompt: 'Why were other providers less likely to spot the false calls?',
    options: [
      { id: 'a', label: 'The carrier marked the calls with its highest trust level' },
      { id: 'b', label: "The calls came from the President's own phone" },
      { id: 'c', label: 'The calls were encrypted from end to end' },
      { id: 'd', label: 'The carrier had asked them not to check the calls' },
    ],
    correctId: 'a',
    explanation:
      'The carrier labelled the calls with its top trust mark, although the voice was a copy and the number was false.',
    answerFrom: [
      'The carrier labels the calls with its highest level of caller ID trust.',
      'Other providers are less likely to spot the calls as false.',
    ],
    storyTextHash: 'de8ed688',
  },
  'notary-ai': {
    prompt: 'What does AI do in this attack?',
    options: [
      { id: 'a', label: "Works out the certificate issuer's private key from its public key" },
      { id: 'b', label: "Copies the victim's handwritten signature" },
      { id: 'c', label: "Changes the attacker's face to match a forged identity card" },
      { id: 'd', label: "Guesses the victim's password" },
    ],
    correctId: 'c',
    explanation:
      'AI changes the face in real time, so the attacker passes the video identity check as someone else.',
    answerFrom: [
      "AI changes a stranger's face in real time to match the photo on a forged identity card.",
    ],
    storyTextHash: '355c293a',
  },
  'government-ai': {
    prompt: 'Which step would help protect the agency against attackers who use AI agents?',
    options: [
      { id: 'a', label: 'Letting an AI model decide who may see the records' },
      { id: 'b', label: 'Quickly patching the systems it exposes to the internet' },
      { id: 'c', label: 'Asking citizens to change their phone numbers' },
      { id: 'd', label: 'Using post-quantum signatures on the records instead of patches' },
    ],
    correctId: 'b',
    explanation:
      'The attackers use AI to look for weak points around the clock, so exposed systems have to be patched fast.',
    answerFrom: [
      'The agency knows what it exposes to the internet and patches those systems fast enough to keep pace with AI agents.',
      'Attackers direct an AI model to research flaws and build ways to use them, around the clock.',
    ],
    storyTextHash: '419965af',
  },
  'hospital-ai': {
    prompt: 'How does the attacker put pressure on the hospital to pay?',
    options: [
      { id: 'a', label: 'By locking the files until the hospital pays' },
      { id: 'b', label: "By changing patients' treatment" },
      { id: 'c', label: 'By threatening to publish the stolen files' },
      { id: 'd', label: "By switching off the hospital's network" },
    ],
    correctId: 'c',
    explanation: 'The attacker does not lock the files, but threatens to publish them.',
    answerFrom: ['Instead of locking the files, the attacker threatens to publish them.'],
    storyTextHash: '3db9e812',
  },
  'software-ai': {
    prompt: 'How does one break-in affect roughly 200 organizations?',
    options: [
      { id: 'a', label: 'They all keep data with the same provider' },
      { id: 'b', label: 'The attackers break into each organization separately' },
      { id: 'c', label: 'All of them use the same password' },
      { id: 'd', label: 'Each of them installs a harmful signed update' },
    ],
    correctId: 'a',
    explanation:
      'The service keeps data for many customer organizations, so a foothold at the provider reaches their data.',
    answerFrom: [
      'The service keeps data for many customer organizations.',
      "AI agents use that foothold to pull out the customers' data, doing nearly all of the work.",
      "Data belonging to roughly 200 of the provider's customer organizations is taken.",
    ],
    storyTextHash: 'c45c40fe',
  },
  'airport-q': {
    prompt:
      'If aircraft broadcasts were signed with a classical public-key signature, what could an attacker with a powerful quantum computer do?',
    options: [
      { id: 'a', label: 'Steer the aircraft from the ground' },
      { id: 'b', label: "Listen to the passengers' phone calls" },
      { id: 'c', label: 'Stop aircraft from sending any broadcast' },
      { id: 'd', label: "Fake an aircraft's identity" },
    ],
    correctId: 'd',
    explanation:
      "The quantum computer could break the signature, so the attacker could forge it and fake an aircraft's identity.",
    answerFrom: [
      "An attacker with one could forge the signature and fake an aircraft's identity.",
      'If the broadcasts relied on a classical public-key signature, a powerful quantum computer could break it.',
    ],
    storyTextHash: 'd2fd8784',
  },
  'port-q': {
    prompt: 'What could electronic trade documents lose if their signatures can be faked?',
    options: [
      { id: 'a', label: 'Their secrecy, while they stay provably authentic' },
      { id: 'b', label: 'The guarantee that they are authentic' },
      { id: 'c', label: 'The possibility of being sent electronically' },
      { id: 'd', label: 'The list of goods they describe' },
    ],
    correctId: 'b',
    explanation:
      'An attacker could generate fake signatures, so a signature would no longer prove that a document is authentic.',
    answerFrom: [
      'Electronic transactions could then lose their guarantee of being authentic and impossible to disown.',
      'An attacker with one could easily generate fake digital signatures.',
    ],
    storyTextHash: '76d88dc2',
  },
  'satellite-q': {
    prompt: 'What is a hybrid signature in this story?',
    options: [
      { id: 'a', label: 'Two copies of the same conventional signature' },
      { id: 'b', label: 'New algorithms used together with the conventional ones' },
      { id: 'c', label: 'A signature shared by two satellites' },
      { id: 'd', label: 'New algorithms with the conventional ones removed' },
    ],
    correctId: 'b',
    explanation:
      "The fix uses new algorithms and conventional ones together to protect the satellite's updates.",
    answerFrom: [
      'New algorithms are used together with the conventional ones, as hybrid signatures.',
    ],
    storyTextHash: '62c9ebba',
  },
  broadcast_ca: {
    prompt: 'Why does the revocation list not stop the pirate receiver?',
    options: [
      { id: 'a', label: 'The module never checks the list' },
      { id: 'b', label: 'The pirates erased the list' },
      { id: 'c', label: 'The operator has revoked every genuine receiver' },
      { id: 'd', label: 'Its new ID is not on the list' },
    ],
    correctId: 'd',
    explanation:
      'The module checks each Host ID against the list, and a pirate receiver with a new ID is not listed.',
    answerFrom: [
      'A module checks each Host ID against a revocation list.',
      'A pirate receiver with a new ID is not listed, so it gets the program.',
    ],
    storyTextHash: '30d969ab',
  },
  insurance_claims: {
    prompt: 'When does the attacker record the claims traffic, and when can they read it?',
    options: [
      { id: 'a', label: 'They record it today and read it years later' },
      { id: 'b', label: 'They read it today and record it years later' },
      { id: 'c', label: 'They record it and read it on the same day' },
      { id: 'd', label: 'They record it only after the quantum computer has decrypted it' },
    ],
    correctId: 'a',
    explanation:
      'The encrypted traffic is stored today, and a quantum computer later recovers the keys that open it.',
    answerFrom: [
      'An eavesdropper records encrypted claims-intake traffic today and later uses a quantum computer to recover the session keys.',
    ],
    storyTextHash: 'dc8b0eed',
  },
  rail_signaling: {
    prompt: 'What do rail operators do to protect trains against forged orders?',
    options: [
      { id: 'a', label: 'Let locomotives accept orders without checking the sender' },
      { id: 'b', label: "Give every train a copy of the railway's private key" },
      { id: 'c', label: 'Segment radio networks and use post-quantum certificates' },
      { id: 'd', label: 'Replace the radio orders with unsigned ones' },
    ],
    correctId: 'c',
    explanation:
      'The forged orders are signed with the recovered railway key, so certificates move to post-quantum signatures and the wayside radio networks are segmented.',
    answerFrom: [
      'Rail operators segment wayside radio networks and migrate train-control PKI certificates to NIST-approved post-quantum signatures during signaling upgrades.',
      'Trackside intruders with a radio transmitter sign false wayside and dispatch messages using the recovered railway PKI key.',
    ],
    storyTextHash: '93abeec1',
  },
  cab_fleet_control: {
    prompt: 'Besides the recovered key, what does the attacker need to pose as the control center?',
    options: [
      { id: 'a', label: 'A staff account at the operator' },
      { id: 'b', label: 'A person inside each cab' },
      { id: 'c', label: "Remote control of each cab's steering" },
      { id: 'd', label: "A way to intercept the cabs' connections" },
    ],
    correctId: 'd',
    explanation:
      "With the recovered key, an attacker who can intercept the cabs' connections can pose as the control center.",
    answerFrom: [
      'An attacker who can intercept the cabs’ connections can then pose as the control center.',
      'With the recovered key, the attacker intercepts the cabs’ connections and sends false routes and stop orders.',
    ],
    storyTextHash: '21ab6893',
  },
  cab_fleet_control_ai: {
    prompt: 'In this research-based scenario, why would post-quantum signatures not help?',
    options: [
      { id: 'a', label: 'The orders come from the real control center' },
      { id: 'b', label: 'The cabs take orders from anyone' },
      { id: 'c', label: "The attacker has already recovered the control center's private key" },
      { id: 'd', label: 'The cabs are too old to check a signature' },
    ],
    correctId: 'a',
    explanation:
      "The attacker takes over a staff account through a flaw in the website's sign-in, and no key is broken.",
    answerFrom: [
      'The cabs follow orders from the real control center that none of its staff sent.',
      'The attacker finds a flaw in the website’s sign-in and takes over a staff account. No key is broken.',
      'Post-quantum signatures do not fix this one.',
    ],
    storyTextHash: 'f8f41b9e',
  },
  vehicle_update_ai: {
    prompt: 'In this illustrative scenario, what does AI help the attacker do?',
    options: [
      { id: 'a', label: "Recover the maker's signing key" },
      { id: 'b', label: "Imitate the voice of the maker's staff" },
      { id: 'c', label: 'Find a weakness in the update service' },
      { id: 'd', label: 'Make the cabs skip the signature check' },
    ],
    correctId: 'c',
    explanation:
      'With AI help, the attacker finds a weakness in the update service and slips the harmful file in before it is signed.',
    answerFrom: [
      'With AI help, the attacker finds a weakness in the update service and slips the file in before it is signed.',
    ],
    storyTextHash: '361fa1c4',
  },
  v2x_ai: {
    prompt: "In this research-based scenario, what does a signature prove about a cab's message?",
    options: [
      { id: 'a', label: 'That it is true, but not who sent it' },
      { id: 'b', label: 'Who sent it, but not that it is true' },
      { id: 'c', label: 'Both who sent it and that it is true' },
      { id: 'd', label: 'That the cab saw the road correctly' },
    ],
    correctId: 'b',
    explanation:
      "Every message is still correctly signed, although the shaped objects have misled the cabs' AI vision.",
    answerFrom: ['A signature proves who sent a message, not that it is true.'],
    storyTextHash: 'a6507f95',
  },
  robot_fleet: {
    prompt: 'Which robots must be checked after the attack?',
    options: [
      { id: 'a', label: 'Only the first robot that stopped' },
      { id: 'b', label: 'Only robots that refused the false controller' },
      { id: 'c', label: 'Every robot that trusted the recovered key' },
      { id: 'd', label: 'None, because the key has no effect on robots' },
    ],
    correctId: 'c',
    explanation:
      'The attacker used the recovered key to pose as the controller, so every robot that trusted that key must be checked.',
    answerFrom: [
      'Work stops, and every robot that trusted the key must be checked.',
      'With the recovered key, the attacker joins as the controller and sends commands.',
    ],
    storyTextHash: '11df1a9b',
  },
  robot_fleet_ai: {
    prompt:
      'In this research-based scenario, how is the robot brought to agree to an unsafe request?',
    options: [
      { id: 'a', label: 'An AI rewords the request until one version works' },
      { id: 'b', label: "The attacker forges the controller's signature" },
      { id: 'c', label: "The attacker steals the robot's private key" },
      { id: 'd', label: 'The owner switches the safety rules off' },
    ],
    correctId: 'a',
    explanation:
      "The attacker uses an AI to try wording after wording until one gets past the robot's own safety rules.",
    answerFrom: [
      'The attacker uses an AI to try wording after wording until one works.',
      'One AI writes prompts that talk the robot’s own AI out of its safety rules.',
    ],
    storyTextHash: '835eaf99',
  },
  drone_link: {
    prompt: 'What must the attacker do now to be able to read these flights years later?',
    options: [
      { id: 'a', label: 'Take control of the drone while it is flying' },
      { id: 'b', label: "Swap the drone's camera for another one" },
      { id: 'c', label: 'Give the drone a false landing place' },
      { id: 'd', label: "Record the drone's encrypted radio traffic" },
    ],
    correctId: 'd',
    explanation:
      'The attacker stored the encrypted traffic and decrypts it with keys recovered later.',
    answerFrom: [
      'The attacker stored the encrypted traffic and decrypts it with the recovered keys.',
      'Old flights can be read by someone who only recorded the radio traffic.',
    ],
    storyTextHash: '59e31a89',
  },
  drone_link_ai: {
    prompt: 'In this research-based scenario, why does encrypting the control link not help?',
    options: [
      { id: 'a', label: 'The attacker has already recovered the key to the control link' },
      { id: 'b', label: 'The false instruction is on a sign the camera sees' },
      { id: 'c', label: 'The drone has no control link' },
      { id: 'd', label: "The sign contains the drone's private key" },
    ],
    correctId: 'b',
    explanation:
      "The drone's AI treats the words on a sign as an instruction, while its control link stays untouched.",
    answerFrom: [
      'The drone’s AI treats the words on a sign as an instruction.',
      'The drone lands in the wrong place, with its control link untouched.',
      'Encryption and signatures do not help.',
    ],
    storyTextHash: '4e91cbea',
  },
  roaming_link: {
    prompt: 'What does the attacker read in the recorded roaming messages?',
    options: [
      { id: 'a', label: 'Photos stored on the traveler’s phone' },
      { id: 'b', label: 'Subscriber profiles, call data and session keys' },
      { id: 'c', label: 'The code that unlocks the traveler’s phone' },
      { id: 'd', label: 'The price list of the operator’s shop' },
    ],
    correctId: 'b',
    explanation:
      'The messages between the two operators carry subscriber profiles, call data and session keys, and the recovered keys make them readable.',
    answerFrom: [
      'Subscriber profiles, call data and session keys are exposed.',
      'A quantum computer recovers the keys for that link, and the messages become readable.',
    ],
    storyTextHash: '3fb9d213',
  },
  online_banking: {
    prompt:
      'Why should banks protect highly sensitive data before a powerful quantum computer exists?',
    options: [
      { id: 'a', label: 'Phones stop working with HTTPS on a fixed date' },
      { id: 'b', label: 'Customers must open new accounts first' },
      { id: 'c', label: 'A quantum computer is needed to run the new methods' },
      { id: 'd', label: 'Data collected now can be decrypted later' },
    ],
    correctId: 'd',
    explanation:
      'An attacker can store encrypted data now and decrypt it later, so protection added later does not help data already collected.',
    answerFrom: [
      'Highly sensitive data comes first, because it can be collected now and decrypted later.',
    ],
    storyTextHash: '34d557e9',
  },
  interbank_payment: {
    prompt: 'Why does the settlement system accept the attacker’s instruction?',
    options: [
      { id: 'a', label: 'It carries a signature that passes the check' },
      { id: 'b', label: 'A bank employee confirms it by phone' },
      { id: 'c', label: 'The system does not check signatures' },
      { id: 'd', label: 'It arrives on the bank’s own computer' },
    ],
    correctId: 'a',
    explanation:
      'The system accepts messages with a valid signature, and the bank’s recovered key gives the forged message one.',
    answerFrom: [
      'The settlement system accepts only messages with a valid signature. With the recovered key, a forged message carries a valid signature.',
    ],
    storyTextHash: '18d24c86',
  },
  ethereum_account: {
    prompt: 'What puts an Ethereum account’s public key where an attacker can find it?',
    options: [
      { id: 'a', label: 'Receiving ether for the first time' },
      { id: 'b', label: 'Choosing a short password' },
      { id: 'c', label: 'Sending its first payment' },
      { id: 'd', label: 'Looking up its balance' },
    ],
    correctId: 'c',
    explanation:
      'Before the first payment others see only the address. Sending a payment puts the public key on the blockchain.',
    answerFrom: [
      'Before my first payment, others see only my address.',
      'Sending that payment puts my public key on the blockchain for anyone to see.',
    ],
    storyTextHash: '310e57f1',
  },
  online_checkout: {
    prompt: 'How does the attacker manage to read card numbers that were sent encrypted?',
    options: [
      { id: 'a', label: 'By asking the customer to type them again' },
      { id: 'b', label: 'By reading them from the shop’s printed receipts' },
      { id: 'c', label: 'By recording the traffic and decrypting it later' },
      { id: 'd', label: 'By guessing the numbers one at a time' },
    ],
    correctId: 'c',
    explanation:
      'The attacker gathered the encrypted data first, and a quantum computer later recovers the keys that open it.',
    answerFrom: [
      'The attacker gathered encrypted data before they could read it, waiting for quantum computers to mature.',
      'A quantum computer recovers the keys of that connection, and the card number inside becomes readable.',
    ],
    storyTextHash: '88d30440',
  },
  backdated_timestamp: {
    prompt: 'What can the attacker do with the time-stamping service’s private key?',
    options: [
      { id: 'a', label: 'Read the text of every document that was stamped' },
      { id: 'b', label: 'Give a new document a date in the past' },
      { id: 'c', label: 'Change the clock in the notary’s office' },
      { id: 'd', label: 'Delete genuine documents from the archive' },
    ],
    correctId: 'b',
    explanation:
      'With the service’s key the attacker signs a time stamp that carries any date, so a new document looks old.',
    answerFrom: [
      'The attacker writes a new document and signs a time stamp for it that carries a date in the past.',
    ],
    storyTextHash: '62418f64',
  },
}

/** A story's question, ready for Check yourself; undefined when the story has none. */
export function questionForStory(storyId: string): CheckQuestion | undefined {
  if (!Object.hasOwn(STORY_QUESTIONS, storyId)) return undefined
  // eslint-disable-next-line security/detect-object-injection
  const { prompt, options, correctId, explanation } = STORY_QUESTIONS[storyId]
  return { id: storyId, prompt, options, correctId, explanation }
}
