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
    prompt: 'How can the attacker open backup archives copied years ago?',
    options: [
      {
        id: 'a',
        label: 'An employee gives it the password of the offsite vault',
        why: 'No employee helps the attacker. The copy was taken on the way, outside the vault.',
      },
      {
        id: 'b',
        label: 'The backups were stored without any encryption',
        why: 'The backups were encrypted in transit. The attacker keeps the copy until that encryption can be opened.',
      },
      {
        id: 'c',
        label: 'The backup software installs a false update',
        why: 'A false update would be a forged signature, which is another kind of attack.',
      },
      {
        id: 'd',
        label:
          'A future quantum computer recovers the private key from the recorded backup transfer',
      },
    ],
    correctId: 'd',
    explanation:
      'A future quantum computer could recover the private key from the copied transfer, so the attacker could decrypt what was sent. Changing the keys later does not protect a copy already taken: the transfer needs post-quantum protection before it is sent.',
    answerFrom: [
      'A future quantum computer recovers the private key from a recorded backup transfer, letting the attacker decrypt the captured archive.',
      'Backup transfers copied in transit years ago become readable.',
    ],
    storyTextHash: '70ed9479',
  },
  instant_payment: {
    prompt: 'What could have caught the false payments sent from inside the bank?',
    options: [
      {
        id: 'a',
        label: 'Stronger encryption on the payment network',
        why: 'Encryption only hides the payments on the way. It does not stop them from leaving.',
      },
      { id: 'b', label: 'Checking each outgoing payment against rules the bank has set' },
      {
        id: 'c',
        label: 'A post-quantum signature on every payment',
        why: 'The payments left through the bank’s own gateway, so they would have been signed as genuine.',
      },
      {
        id: 'd',
        label: 'Longer passwords for the bank’s customers',
        why: 'The false payments did not come from customers’ accounts being guessed. They came from inside the bank.',
      },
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
      {
        id: 'a',
        label: "By reading an operator's password in messages recorded years earlier",
        why: 'Nothing is read from old recordings here. The attacker forges a new command.',
      },
      {
        id: 'b',
        label: 'By persuading an operator to send the command',
        why: 'No operator is persuaded. The equipment takes the command by itself, because it looks genuine.',
      },
      { id: 'c', label: 'By forging a control command that is accepted as genuine' },
      {
        id: 'd',
        label: "By cutting the substation's network connection",
        why: 'The connection stays up. The attacker needs it to send the command.',
      },
    ],
    correctId: 'c',
    explanation:
      'The recovered private key lets the attacker forge control commands, and the substation accepts them as genuine.',
    answerFrom: [
      'A future quantum computer recovers the private key behind a grid operator’s ECDSA signature, letting the attacker forge control commands.',
      'A forged control command is accepted as genuine.',
    ],
    storyTextHash: 'ca71165e',
  },
  bitcoin: {
    prompt: "What does the quantum computer work from to find the wallet's private key?",
    options: [
      { id: 'a', label: "The wallet's exposed public key" },
      {
        id: 'b',
        label: "The amounts of the wallet's earlier payments",
        why: 'Amounts of payments say nothing about the key. The public key does.',
      },
      {
        id: 'c',
        label: 'A password shared by an employee',
        why: 'No employee is involved. The key is calculated from something anyone can see.',
      },
      {
        id: 'd',
        label: 'The address the money is sent to',
        why: 'The receiving address plays no part in finding the key.',
      },
    ],
    correctId: 'a',
    explanation:
      'A sufficiently capable quantum computer works out the private key from the exposed public key, and the attacker can then sign a transfer nobody approved.',
    answerFrom: [
      'A sufficiently capable quantum computer works out the private key from the exposed public key.',
    ],
    storyTextHash: 'c1cc75a7',
  },
  scada: {
    prompt:
      "Why does every substation unit that trusts the maker's key accept the altered software?",
    options: [
      {
        id: 'a',
        label: 'The units install any software without checking its signature',
        why: 'The units do check the signature. The trouble is that the forged one passes the check.',
      },
      {
        id: 'b',
        label: 'An operator approves it on each unit',
        why: 'No person approves the software on each unit in this story. The unit trusts the signature.',
      },
      {
        id: 'c',
        label: 'The maker released it by mistake',
        why: 'The maker never released it. Someone else signed it with the maker’s key.',
      },
      { id: 'd', label: 'The attacker signed it with that key' },
    ],
    correctId: 'd',
    explanation:
      'With the recovered key, the attacker signs altered software as the maker, and every unit that trusts that key will accept it.',
    answerFrom: [
      'With the recovered key, the attacker signs altered controller software as the maker. Every substation unit that trusts that key will accept it.',
    ],
    storyTextHash: '912fef33',
  },
  ami: {
    prompt: 'What helps the utility tell its real meters from devices with forged certificates?',
    options: [
      {
        id: 'a',
        label: 'Collecting the meter readings less often',
        why: 'Fewer readings do not tell a real meter from a false one.',
      },
      { id: 'b', label: 'Post-quantum certificates for the meters' },
      {
        id: 'c',
        label: 'Hiding the meter readings from the operator',
        why: 'Hiding the readings from the operator would not stop a false meter from sending them.',
      },
      {
        id: 'd',
        label: 'Accepting any device that says it is a meter',
        why: 'Accepting any device is what lets false meters in.',
      },
    ],
    correctId: 'b',
    explanation:
      'The false meters rely on forged certificates. A post-quantum certificate is designed so that even a quantum computer cannot forge it.',
    answerFrom: [
      'Meters get post-quantum certificates, for example signed with ML-DSA, and the utility’s systems learn to check them.',
    ],
    storyTextHash: '4b73f8cd',
  },
  medical_device: {
    prompt: "What can the attacker do with the maker's private key?",
    options: [
      {
        id: 'a',
        label: "Read the hospital's patient records",
        why: 'A signing key does not open patient records. It lets the attacker sign software.',
      },
      { id: 'b', label: 'Sign altered firmware that the monitors accept' },
      {
        id: 'c',
        label: 'Switch off the signature check on every monitor',
        why: 'The check stays on. The forged firmware passes it.',
      },
      {
        id: 'd',
        label: 'Stop the maker from releasing new firmware',
        why: 'The maker can still release firmware. The attacker can now do so in the maker’s name.',
      },
    ],
    correctId: 'b',
    explanation:
      'With the recovered key, the attacker signs altered firmware as the maker, and every monitor that trusts that key accepts it.',
    answerFrom: [
      'With the recovered key, the attacker signs altered firmware as the maker. Every monitor that trusts that key will accept it, in every hospital that uses the model.',
    ],
    storyTextHash: 'dd183deb',
  },
  vehicle_update: {
    prompt: 'Which change protects the cars against forged updates?',
    options: [
      {
        id: 'a',
        label: 'Releasing updates more often',
        why: 'More updates signed in the old way can be forged just the same.',
      },
      {
        id: 'b',
        label: 'Letting parked cars install updates without a check',
        why: 'Without a check, a car would take any update at all.',
      },
      {
        id: 'c',
        label: 'Encrypting the updates but still signing with ECDSA',
        why: 'Encryption hides an update, but it does not prove who made it.',
      },
      { id: 'd', label: 'Signing the firmware with ML-DSA or LMS' },
    ],
    correctId: 'd',
    explanation:
      'The attack forges an update signed with ECDSA, so the fix is to sign vehicle software with a post-quantum signature such as ML-DSA or LMS.',
    answerFrom: [
      'The maker signs vehicle software with a post-quantum signature such as ML-DSA or LMS.',
    ],
    storyTextHash: '1e636fda',
  },
  iot_firmware: {
    prompt: 'Why can one recovered key affect sensors at many sites?',
    options: [
      {
        id: 'a',
        label: 'Every sensor that trusts the maker accepts firmware signed with that key',
      },
      {
        id: 'b',
        label: 'The sensors pass the false firmware on to each other over the radio',
        why: 'The sensors do not infect each other here. Each one accepts the update because of its signature.',
      },
      {
        id: 'c',
        label: 'All the sites share one console password',
        why: 'No password is involved. The maker’s key is what all the sites have in common.',
      },
      {
        id: 'd',
        label: 'The sensors accept firmware that carries no signature',
        why: 'The false update does carry a signature, and it checks out. That is the problem.',
      },
    ],
    correctId: 'a',
    explanation:
      'Every sensor that trusts the maker takes the altered firmware as genuine, across all the sites that use them.',
    answerFrom: [
      'Every sensor that trusts the maker takes it as genuine, across all the sites that use them.',
    ],
    storyTextHash: '37dc186e',
  },
  national_eid: {
    prompt: 'Why does a forged identity card pass the automated check?',
    options: [
      {
        id: 'a',
        label: 'The check looks only at the photo on the card',
        why: 'The photo is not what the automated check relies on. It checks the issuer’s signature.',
      },
      {
        id: 'b',
        label: 'It is a genuine card that was stolen from its owner',
        why: 'The card is not stolen. It was newly made and signed with the recovered key.',
      },
      { id: 'c', label: 'It is signed with the recovered key of a trusted issuer' },
      {
        id: 'd',
        label: 'A member of staff lets it through by hand',
        why: 'Nobody lets the forger through by hand. The machine itself accepts the card.',
      },
    ],
    correctId: 'c',
    explanation:
      'With the recovered signing key, the group makes cards that every system trusting that issuer accepts.',
    answerFrom: [
      'With the recovered signing key, the group makes identity cards that every system trusting that issuer accepts.',
    ],
    storyTextHash: 'b13481e9',
  },
  qualified_signature: {
    prompt: "What can the attacker do with the signer's recovered key?",
    options: [
      {
        id: 'a',
        label: 'Read old contracts, but not change or sign them',
        why: 'It is the other way round: a signing key lets someone sign, not read.',
      },
      {
        id: 'b',
        label: 'Cancel signatures the signer has already made',
        why: 'Signatures already made stay as they are. The danger is a new one that looks the same.',
      },
      {
        id: 'c',
        label: "Delete the signer's own copy of a contract",
        why: 'The key gives no access to anyone’s files.',
      },
      { id: 'd', label: 'Change a contract and sign it as the real signer' },
    ],
    correctId: 'd',
    explanation:
      'The altered contract carries a signature that checks out, so it still appears authentic.',
    answerFrom: [
      'With the recovered key, the attacker changes contracts and signs them as the real signer.',
      'An altered document carries a signature that checks out.',
    ],
    storyTextHash: '806a2e58',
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
        why: 'The records were encrypted on the way. The encryption is what breaks later.',
      },
      {
        id: 'c',
        label: 'The attacker changed the records on the way to the hospital',
        why: 'Nothing was changed on the way. The attacker only listened and kept a copy.',
      },
      {
        id: 'd',
        label: 'The hospital sent the attacker a second copy',
        why: 'The hospital sent no copy. The attacker made one while the records traveled.',
      },
    ],
    correctId: 'a',
    explanation:
      'The records were captured in transit years ago, and the recovered private keys let the attacker decrypt them.',
    answerFrom: [
      'A future quantum computer recovers the private keys of recorded exchanges, letting the attacker decrypt patient records captured years ago.',
    ],
    storyTextHash: 'd1dc74a4',
  },
  bank_archive: {
    prompt: 'Why are transfers recorded long ago still worth decrypting?',
    options: [
      {
        id: 'a',
        label: 'The bank has no other copy of them',
        why: 'The story does not say the bank lost its copy. What matters is that the attacker has one.',
      },
      {
        id: 'b',
        label: 'They can be used to sign new payments',
        why: 'Recorded traffic can be read later, but it does not let anyone sign a payment. That needs a signing key.',
      },
      { id: 'c', label: 'The customer records in them are still sensitive' },
      {
        id: 'd',
        label: 'They were never encrypted',
        why: 'The transfers were encrypted. That is why the attacker had to wait for a quantum computer.',
      },
    ],
    correctId: 'c',
    explanation:
      'The records become readable long after they were sent, and they are still sensitive.',
    answerFrom: [
      'Customer records from transfers recorded long ago become readable, and they are still sensitive.',
    ],
    storyTextHash: '0871759f',
  },
  passport_gate: {
    prompt: 'Why does every passport chip signed by this issuer have to be doubted?',
    options: [
      {
        id: 'a',
        label: 'The genuine chips have stopped working',
        why: 'The genuine chips still work. The trouble is that false ones look the same to the gate.',
      },
      { id: 'b', label: 'The gates cannot tell which chips are false' },
      {
        id: 'c',
        label: 'The gates no longer check any signature',
        why: 'The gates do check the signature. A forged one passes, because it is made with the issuer’s own key.',
      },
      {
        id: 'd',
        label: 'The issuer has lost its list of passport holders',
        why: 'A lost list is not part of this story. The issuer’s signing key is what the attacker has.',
      },
    ],
    correctId: 'b',
    explanation:
      "The forged chips are signed with the issuer's own key, so the gates cannot tell them from genuine ones.",
    answerFrom: [
      'With the issuer’s signing key, the attacker signs passport chips that border checks elsewhere accept as genuine.',
    ],
    storyTextHash: '973b312e',
  },
  emv_card: {
    prompt: 'Where do the counterfeit cards pass as genuine?',
    options: [
      {
        id: 'a',
        label: 'Only at the counter of the bank that issued them',
        why: 'The bank’s own counter is not where the trick works. It works where the card alone is checked.',
      },
      {
        id: 'b',
        label: 'Only in online shops',
        why: 'A web shop does not check the chip of a card.',
      },
      { id: 'c', label: 'At terminals that check cards offline' },
      {
        id: 'd',
        label: 'Nowhere, because each terminal spots them',
        why: 'The terminals do not spot them. The forged card passes the check.',
      },
    ],
    correctId: 'c',
    explanation:
      'The criminals use the recovered key to make cards that offline terminals accept as genuine.',
    answerFrom: [
      'The criminals use the recovered key to make cards that offline terminals accept as genuine.',
    ],
    storyTextHash: '9148886b',
  },
  v2x: {
    prompt: 'Why can cars no longer rely on the warning system?',
    options: [
      { id: 'a', label: 'Cars can no longer trust the messages they receive' },
      {
        id: 'b',
        label: 'The warnings arrive too slowly for drivers to react',
        why: 'Speed is not the problem. The warnings arrive in time and are false.',
      },
      {
        id: 'c',
        label: 'The cars have lost their radio connection',
        why: 'The radio works. What it carries can no longer be believed.',
      },
      {
        id: 'd',
        label: "The drivers' past trips have been decrypted",
        why: 'Nothing is decrypted here. The attacker forges new messages.',
      },
    ],
    correctId: 'a',
    explanation:
      'Forged warnings pass as genuine, so cars can no longer trust messages from each other or from the roadside.',
    answerFrom: [
      'Cars can no longer trust messages from each other or from the roadside.',
      'With the recovered signing key, the attacker sends forged hazard warnings that cars treat as genuine.',
    ],
    storyTextHash: 'ab3ac9e2',
  },
  dnssec: {
    prompt: 'Why does the signature check not warn people that the address is false?',
    options: [
      {
        id: 'a',
        label: "The bank's domain was never signed",
        why: 'The domain is signed. The false answer passes because it is signed too.',
      },
      {
        id: 'b',
        label: 'The resolver skips the check for banks',
        why: 'The check is made for the bank as for any other name. It is the forged signature that passes it.',
      },
      {
        id: 'c',
        label: "A virus on each customer's device hides the warning",
        why: 'Nothing on the customer’s device is infected. The lookup itself gives a false answer.',
      },
      { id: 'd', label: 'The false answer is signed with the recovered zone key' },
    ],
    correctId: 'd',
    explanation:
      'The group signs its own answers with the recovered zone key, so a false answer is accepted.',
    answerFrom: [
      "With the recovered zone key, the group signs its own answers for the bank's domain.",
    ],
    storyTextHash: '7e56ecae',
  },
  cloud_kms: {
    prompt: 'Why does recovering the wrapping key expose the company’s data?',
    options: [
      {
        id: 'a',
        label: "It lets the attacker sign in to the cloud with the company's password",
        why: 'No password is recovered. The attacker opens a captured key, not an account.',
      },
      { id: 'b', label: "It opens the company's data key, which opens the data" },
      {
        id: 'c',
        label: 'It makes the cloud send out new copies of the data',
        why: 'The cloud sends nothing new. The attacker already holds the captured data.',
      },
      {
        id: 'd',
        label: 'It switches off encryption for new data',
        why: 'Encryption stays switched on. The attacker simply has the key.',
      },
    ],
    correctId: 'b',
    explanation:
      'The wrapping key opens the captured data key, and everything encrypted under that key can then be read.',
    answerFrom: [
      'A locked data key that was captured earlier can now be opened, and so can any captured data it protects.',
    ],
    storyTextHash: '7284e172',
  },
  secure_mail: {
    prompt: 'Which key lets the attacker read the captured email?',
    options: [
      {
        id: 'a',
        label: "The sender's private key",
        why: 'The sender’s key signs the mail. It does not open it.',
      },
      { id: 'b', label: "The recipient's private key" },
      {
        id: 'c',
        label: "The recipient's public key alone, without any further step",
        why: 'The public key alone does not open the mail. A quantum computer first has to work out the private key from it.',
      },
      {
        id: 'd',
        label: 'A key that the attacker sent with the attachment',
        why: 'The attacker sent nothing. They only kept a copy of the mail.',
      },
    ],
    correctId: 'b',
    explanation:
      "A future quantum computer recovers the recipient's private key from their public key, and that private key decrypts the captured email.",
    answerFrom: [
      'A future quantum computer recovers the recipient’s RSA private key from their public key, letting the attacker decrypt email captured years earlier.',
    ],
    storyTextHash: '8cceb9b0',
  },
  signed_code: {
    prompt: 'How does the altered program get onto machines everywhere?',
    options: [
      {
        id: 'a',
        label: 'Each user is tricked into turning off the signature check',
        why: 'The check is not turned off. The fake release passes it.',
      },
      {
        id: 'b',
        label: 'The attackers install it by hand on each machine',
        why: 'Nobody installs it by hand. Update systems do so on their own.',
      },
      {
        id: 'c',
        label: 'The publisher reviews it and approves it',
        why: 'The publisher never saw it. Its key was used without it.',
      },
      { id: 'd', label: 'Update systems install it as an official release' },
    ],
    correctId: 'd',
    explanation:
      'The altered program is signed with the recovered key, so update systems treat it as an official release and install it on their own.',
    answerFrom: [
      'The group signs an altered program with the recovered key, so update systems everywhere treat it as an official release and install it on their own.',
    ],
    storyTextHash: 'd4d5759a',
  },
  tpm_attest: {
    prompt: 'What is lost on a laptop that takes the false firmware?',
    options: [
      { id: 'a', label: 'Trust in the keys held by its security chip' },
      {
        id: 'b',
        label: 'Only the files that were open at the time',
        why: 'The harm is not limited to open files. The chip guards keys that the whole machine relies on.',
      },
      {
        id: 'c',
        label: "Only the laptop maker's update history",
        why: 'The update history is not what the chip protects. It holds keys.',
      },
      {
        id: 'd',
        label: 'Nothing, because the chip refuses the update',
        why: 'The chip accepts the update, because the forged signature checks out.',
      },
    ],
    correctId: 'a',
    explanation:
      'Keys held by the chips can no longer be trusted on every machine that took the update.',
    answerFrom: [
      'Keys and other protections held by those chips can no longer be trusted, on every machine that took the update.',
    ],
    storyTextHash: '49bf0047',
  },
  diploma: {
    prompt:
      'Once a powerful quantum computer exists, why could the signature check alone miss a forged degree?',
    options: [
      {
        id: 'a',
        label: 'The university has stopped signing its degrees',
        why: 'The university still signs its degrees. The forger can now do so too.',
      },
      {
        id: 'b',
        label: "The check compares only the student's photo",
        why: 'A signature check looks at the signature, not at a photo.',
      },
      { id: 'c', label: 'The attacker could have the university’s signing key' },
      {
        id: 'd',
        label: 'The forger is using a genuine degree stolen from a graduate',
        why: 'The degree is not stolen. It was never issued at all.',
      },
    ],
    correctId: 'c',
    explanation:
      'A powerful quantum computer could recover the university’s private signing key, so a forged degree would carry a valid signature.',
    answerFrom: [
      'A powerful quantum computer recovers the university’s private signing key, so a forged degree can pass the signature check.',
    ],
    storyTextHash: 'b9921c25',
  },
  software_supplychain: {
    prompt: 'Why does the harmful update pass every check?',
    options: [
      {
        id: 'a',
        label: "The attacker worked out the maker's private key with a quantum computer",
        why: 'No key was recovered. The maker’s own key signed the update.',
      },
      {
        id: 'b',
        label: 'The customers had turned the checks off',
        why: 'The checks were on, and the update passed them.',
      },
      {
        id: 'c',
        label: 'The update carried no signature to check',
        why: 'The update did carry a signature, and a genuine one.',
      },
      { id: 'd', label: "The attacker's code went in before it was signed" },
    ],
    correctId: 'd',
    explanation:
      "The maker's genuine key signs an update that already contains the attacker's code, so the signature is real.",
    answerFrom: [
      "The maker's genuine key signs an update that already contains the attacker's code, and every check passes.",
      'The attacker slips code into the update before it is signed, and the release system signs it as usual.',
    ],
    storyTextHash: '790a3435',
  },
  water_control: {
    prompt: 'What do the operators see while the attacker is on the control link?',
    options: [
      { id: 'a', label: 'A status that does not match the real plant' },
      {
        id: 'b',
        label: 'Blank screens in place of the status',
        why: 'Blank screens would raise the alarm. Here the screens look normal and are wrong.',
      },
      {
        id: 'c',
        label: 'A warning that names the attacker',
        why: 'Nothing names the attacker. The false reports look as if the plant had sent them.',
      },
      {
        id: 'd',
        label: 'The true status, but later than usual',
        why: 'The reports are altered, not only late.',
      },
    ],
    correctId: 'a',
    explanation:
      'The attacker changes commands and reports on the connection, and the altered reports pass as genuine.',
    answerFrom: ['Operators see a status that does not match the real plant.'],
    storyTextHash: 'da3d1abf',
  },
  suci_privacy: {
    prompt: 'What does the recovered network key reveal in old registrations?',
    options: [
      {
        id: 'a',
        label: 'What people said in their calls',
        why: 'A registration holds no speech. It says which subscriber joined the network.',
      },
      {
        id: 'b',
        label: "The passwords on people's phones",
        why: 'No password is sent when a phone registers.',
      },
      { id: 'c', label: 'Who the subscribers are' },
      {
        id: 'd',
        label: 'The private keys of other networks',
        why: 'Only this network’s key was recovered. It says nothing about the keys of others.',
      },
    ],
    correctId: 'c',
    explanation:
      'The key opens the hidden subscriber numbers in the registrations that were recorded.',
    answerFrom: [
      'With the network’s private key, the attacker opens the subscriber numbers in every registration they recorded under that key.',
      'Subscribers can be identified in registrations recorded earlier.',
    ],
    storyTextHash: 'ba76647a',
  },
  retail_checkout: {
    prompt: 'The connection to the shop is protected. How are the card details still copied?',
    options: [
      {
        id: 'a',
        label: 'The criminals record the connection and decrypt it years later',
        why: 'Nothing has to be decrypted. The details are copied while the shopper types them.',
      },
      { id: 'b', label: 'Hidden code on the payment page copies them' },
      {
        id: 'c',
        label: "A quantum computer recovers the shop's private key",
        why: 'No key is recovered. The connection stays safe, and the page itself is the leak.',
      },
      {
        id: 'd',
        label: 'The bank sends them to the criminals',
        why: 'The bank sends nothing to the criminals. The shop’s page does.',
      },
    ],
    correctId: 'b',
    explanation:
      "The cryptography holds, but skimming code hidden in the shop's payment page copies what customers type.",
    answerFrom: [
      'The cryptography holds, but skimming code on the shop’s payment page copies what customers type.',
    ],
    storyTextHash: '57fbf06a',
  },
  classified_comms: {
    prompt: 'What does the government have to assume about messages it sent over those links?',
    options: [
      {
        id: 'a',
        label: 'They become safer as they get older',
        why: 'Age does not make a secret safer when a recording of it exists.',
      },
      {
        id: 'b',
        label: 'They were altered on the way',
        why: 'The attacker only listened. Nothing was changed on the way.',
      },
      { id: 'c', label: 'They are exposed, and that cannot be undone' },
      {
        id: 'd',
        label: 'Only the ones sent from now on are at risk',
        why: 'The recordings were made in the past, so old messages are at risk too.',
      },
    ],
    correctId: 'c',
    explanation:
      'Recorded messages can be decrypted years later, and what was exposed cannot be taken back.',
    answerFrom: [
      'The government has to assume that what it sent over those links is exposed, and it cannot take any of it back.',
    ],
    storyTextHash: 'aa284a24',
  },
  pharma_trace: {
    prompt: 'Why does checking the lot number not catch the counterfeit pens?',
    options: [
      { id: 'a', label: 'The counterfeiters copied a real lot number' },
      {
        id: 'b',
        label: 'The pens carry no lot number at all',
        why: 'The pens do carry a lot number. It was copied from genuine ones.',
      },
      {
        id: 'c',
        label: "The maker's digital signature was forged",
        why: 'No signature is involved in this check. Only a printed number is.',
      },
      {
        id: 'd',
        label: 'The pharmacist never looks at lot numbers',
        why: 'The pharmacist does look, and the number is a real one.',
      },
    ],
    correctId: 'a',
    explanation:
      'The counterfeit stock carries a genuine lot number, and a lot number is the same on every package of a batch.',
    answerFrom: [
      'The counterfeiters print a real lot number on their pens, so a check of the number alone finds nothing wrong.',
      'Every package of the same batch has the same number.',
    ],
    storyTextHash: '4a777559',
  },
  private_messaging: {
    prompt: 'Why does end-to-end encryption not keep the message private?',
    options: [
      {
        id: 'a',
        label: 'The message was sent without any encryption at all',
        why: 'The message was encrypted all the way between the two phones.',
      },
      {
        id: 'b',
        label: 'A quantum computer decrypted it on the way',
        why: 'No quantum computer is involved. The message is read on the phone, not on the way.',
      },
      {
        id: 'c',
        label: 'The sender published the encryption key',
        why: 'Nobody gave the key away. The phone itself decrypts the message, and the spyware watches.',
      },
      { id: 'd', label: 'Spyware on the phone reads it once decrypted' },
    ],
    correctId: 'd',
    explanation:
      'The encryption was never broken. The spyware reads the message on the recipient’s own phone.',
    answerFrom: [
      'Spyware on the recipient’s phone gets into the chat app and reads the message once it is decrypted.',
    ],
    storyTextHash: '620dca6b',
  },
  matter_enrollment: {
    prompt: 'Why do smart-home hubs let the false devices in?',
    options: [
      {
        id: 'a',
        label: 'The hubs accept every device without checking its certificate',
        why: 'The hubs do check the certificate. The forged one passes.',
      },
      { id: 'b', label: 'They carry forged certificates that check out' },
      {
        id: 'c',
        label: 'The certified manufacturer built them',
        why: 'The manufacturer did not build them. Only the certificate says so.',
      },
      {
        id: 'd',
        label: 'The residents typed in the wrong password',
        why: 'No password lets them in. The certificate does.',
      },
    ],
    correctId: 'b',
    explanation:
      'The hub checks the certificate, and a forged certificate signed with the maker’s own key passes that check.',
    answerFrom: [
      'The attacker builds devices that carry certificates signed with the recovered key, so smart-home hubs let them in.',
    ],
    storyTextHash: '2fc5e729',
  },
  routing_origin: {
    prompt: 'What does the forged origin record make networks do?',
    options: [
      {
        id: 'a',
        label: 'Shut down the payment service for good',
        why: 'The service keeps running. Its traffic goes to the wrong place.',
      },
      { id: 'b', label: "Send the service's traffic to the attacker" },
      {
        id: 'c',
        label: "Reveal the routing authority's private key",
        why: 'The key was recovered before. The record is what the attacker makes with it.',
      },
      {
        id: 'd',
        label: 'Refuse all traffic from the attacker',
        why: 'It does the opposite: the networks send traffic to the attacker.',
      },
    ],
    correctId: 'b',
    explanation:
      'Networks that check origins trust the false route, so traffic meant for the service flows to the attacker.',
    answerFrom: [
      "The attacker publishes a signed record claiming the service's addresses. Networks that check origins now trust the false route, and traffic meant for the whole service flows to the attacker.",
    ],
    storyTextHash: '949cfc7d',
  },
  pdf_archive: {
    prompt:
      'The attacker already has the signer’s key. What else would they have to attack to replace the archived contract?',
    options: [
      {
        id: 'a',
        label: "The signer's email account",
        why: 'An email account has nothing to do with the time stamp.',
      },
      {
        id: 'b',
        label: 'The software that displays the contract',
        why: 'The software only shows the contract. The time stamp was signed by someone else.',
      },
      {
        id: 'c',
        label: "Nothing, the signer's key is enough",
        why: 'The time stamp was made with a different key, which the signer never had.',
      },
      { id: 'd', label: 'The time-stamping authority and the archive' },
    ],
    correctId: 'd',
    explanation:
      'A check that ignores the archive accepts the forged copy. Replacing the archived contract also means attacking the time-stamping authority and the archive.',
    answerFrom: [
      'To replace the archived contract too, the attacker would also have to attack the time-stamping authority and the archive.',
    ],
    storyTextHash: 'df06dbfa',
  },
  'bank-ai': {
    prompt: 'What stops a cloned voice from being enough to get into an account?',
    options: [
      { id: 'a', label: 'Asking for a passkey on the customer’s phone, not only a voice' },
      {
        id: 'b',
        label: 'Asking callers to speak for longer so that the bank can compare more',
        why: 'A cloned voice can speak for as long as the bank likes.',
      },
      {
        id: 'c',
        label: 'Encrypting the phone call to the bank',
        why: 'Encryption hides the call from others. It does not show that the caller is who they say.',
      },
      {
        id: 'd',
        label: 'Sharing more voice samples in public',
        why: 'More public samples would make the voice easier to copy.',
      },
    ],
    correctId: 'a',
    explanation: 'AI can copy a voice, but it cannot copy the key in the customer’s own phone.',
    answerFrom: [
      'It asks for something that a caller cannot copy, such as a passkey on the customer’s own phone.',
    ],
    storyTextHash: 'cd026caf',
  },
  'passport-ai': {
    prompt: 'What helps stop a blended photo from getting into a passport?',
    options: [
      {
        id: 'a',
        label: 'Accepting applications only by mail',
        why: 'Applying by mail is how the blended photo gets in.',
      },
      {
        id: 'b',
        label: 'Signing the passport chip with a post-quantum signature',
        why: 'The passport and its signature are genuine. The photo on it is the problem.',
      },
      { id: 'c', label: 'Taking the photo in front of a trusted attendant' },
      {
        id: 'd',
        label: 'Letting the applicant choose which photo to send',
        why: 'Choosing the photo is just what the attacker wants.',
      },
    ],
    correctId: 'c',
    explanation:
      'The attack depends on the applicant sending in a blended photo, and a photo taken live in front of an attendant helps prevent that.',
    answerFrom: [
      'The passport photo is taken live in front of a trusted attendant, not sent in by the applicant.',
    ],
    storyTextHash: '550e9ce1',
  },
  'server-ai': {
    prompt: 'How does the AI get into the server?',
    options: [
      {
        id: 'a',
        label: "It works out the server's private key from its public key",
        why: 'No key is worked out. The AI finds a weak spot in the software.',
      },
      {
        id: 'b',
        label: 'It imitates the voice of a staff member',
        why: 'That is another kind of AI attack. No voice is involved here.',
      },
      {
        id: 'c',
        label: 'It is installed by the operator as an update',
        why: 'The operator installs nothing for the attacker. The AI gets in by itself.',
      },
      { id: 'd', label: 'It finds a weakness and writes the code to use it' },
    ],
    correctId: 'd',
    explanation: 'AI finds and tests a weakness in the server and writes the code to get in.',
    answerFrom: ['AI finds and tests a weakness in a server and writes the code to get in.'],
    storyTextHash: 'fc8117ee',
  },
  'telecom-ai': {
    prompt: 'Why were other providers less likely to spot the false calls?',
    options: [
      { id: 'a', label: 'The carrier marked the calls with its highest trust level' },
      {
        id: 'b',
        label: "The calls came from the President's own phone",
        why: 'The calls did not come from the President’s phone. The number shown was false.',
      },
      {
        id: 'c',
        label: 'The calls were encrypted from end to end',
        why: 'Encryption does not matter here. The label on the calls does.',
      },
      {
        id: 'd',
        label: 'The carrier had asked them not to check the calls',
        why: 'The carrier asked for nothing. Its trust label was enough to mislead.',
      },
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
      {
        id: 'a',
        label: "Works out the certificate issuer's private key from its public key",
        why: 'AI does not work out any private key here. It changes a face on a video call.',
      },
      {
        id: 'b',
        label: "Copies the victim's handwritten signature",
        why: 'No handwriting is copied. The check is a video call with an identity card.',
      },
      { id: 'c', label: "Changes the attacker's face to match a forged identity card" },
      {
        id: 'd',
        label: "Guesses the victim's password",
        why: 'No password is guessed. The attacker passes a check made by video.',
      },
    ],
    correctId: 'c',
    explanation:
      'AI changes the face in real time, so the attacker passes the video identity check as someone else.',
    answerFrom: [
      "AI changes a stranger's face in real time to match the photo on a forged identity card.",
    ],
    storyTextHash: '115038f7',
  },
  'government-ai': {
    prompt: 'Which step would help protect the agency against attackers who use AI agents?',
    options: [
      {
        id: 'a',
        label: 'Letting an AI model decide who may see the records',
        why: 'Deciding who may see records does not close the weak points that the attackers look for.',
      },
      { id: 'b', label: 'Quickly patching the systems it exposes to the internet' },
      {
        id: 'c',
        label: 'Asking citizens to change their phone numbers',
        why: 'New phone numbers do not protect the agency’s systems.',
      },
      {
        id: 'd',
        label: 'Using post-quantum signatures on the records instead of patches',
        why: 'Signatures show who made a record. They do not close a hole in a system.',
      },
    ],
    correctId: 'b',
    explanation:
      'The attackers use AI to look for weak points around the clock, so exposed systems have to be patched fast.',
    answerFrom: ['It patches those systems quickly, before attackers with AI agents find the gap.'],
    storyTextHash: '3f7be4f7',
  },
  'hospital-ai': {
    prompt: 'How does the attacker put pressure on the hospital to pay?',
    options: [
      {
        id: 'a',
        label: 'By locking the files until the hospital pays',
        why: 'Locking files is the older kind of blackmail. Here the files are not locked.',
      },
      {
        id: 'b',
        label: "By changing patients' treatment",
        why: 'Nobody’s treatment is changed. The threat is about the stolen files.',
      },
      { id: 'c', label: 'By threatening to publish the stolen files' },
      {
        id: 'd',
        label: "By switching off the hospital's network",
        why: 'The network keeps running. The data has already been copied.',
      },
    ],
    correctId: 'c',
    explanation: 'The attacker does not lock the files, but threatens to publish them.',
    answerFrom: ['Instead of locking the files, the attacker threatens to publish them.'],
    storyTextHash: '7304bed9',
  },
  'software-ai': {
    prompt: 'How does one break-in affect roughly 200 organizations?',
    options: [
      { id: 'a', label: 'They all keep data with the same provider' },
      {
        id: 'b',
        label: 'The attackers break into each organization separately',
        why: 'The attackers broke in once, at the provider.',
      },
      {
        id: 'c',
        label: 'All of them use the same password',
        why: 'No shared password is involved. The shared provider is.',
      },
      {
        id: 'd',
        label: 'Each of them installs a harmful signed update',
        why: 'No update is installed. The data sits with the provider.',
      },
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
      'If aircraft broadcasts were signed with one of today’s public-key signatures, what could an attacker with a powerful quantum computer do?',
    options: [
      {
        id: 'a',
        label: 'Steer the aircraft from the ground',
        why: 'A forged broadcast does not steer an aircraft. It gives a false identity or position.',
      },
      {
        id: 'b',
        label: "Listen to the passengers' phone calls",
        why: 'Phone calls of passengers are not part of these broadcasts.',
      },
      {
        id: 'c',
        label: 'Stop aircraft from sending any broadcast',
        why: 'Stopping broadcasts would mean blocking the radio, which needs no quantum computer.',
      },
      { id: 'd', label: "Fake an aircraft's identity" },
    ],
    correctId: 'd',
    explanation:
      "The quantum computer could break the signature, so the attacker could forge it and fake an aircraft's identity.",
    answerFrom: [
      'An attacker with such a computer could forge the signature and fake an aircraft’s identity.',
    ],
    storyTextHash: 'd7edc8d6',
  },
  'port-q': {
    prompt: 'What could electronic trade documents lose if their signatures can be faked?',
    options: [
      {
        id: 'a',
        label: 'Their secrecy, while they stay provably authentic',
        why: 'Secrecy is not the point. Without trustworthy signatures the documents are not provably authentic.',
      },
      { id: 'b', label: 'The guarantee that they are authentic' },
      {
        id: 'c',
        label: 'The possibility of being sent electronically',
        why: 'They could still be sent. Nobody could rely on them.',
      },
      {
        id: 'd',
        label: 'The list of goods they describe',
        why: 'The list of goods stays in the document. Who signed it is in doubt.',
      },
    ],
    correctId: 'b',
    explanation:
      'An attacker could make false signatures, so a signature would no longer prove that a document is genuine.',
    answerFrom: [
      'Nobody could be sure that a document is genuine, and a signer could deny having signed it.',
    ],
    storyTextHash: '16ac3cb7',
  },
  'satellite-q': {
    prompt: 'What is a hybrid signature in this story?',
    options: [
      {
        id: 'a',
        label: 'Two copies of the same conventional signature',
        why: 'Two copies of the same old signature would both fall to the same attack.',
      },
      { id: 'b', label: 'A post-quantum algorithm used together with today’s one' },
      {
        id: 'c',
        label: 'A signature shared by two satellites',
        why: 'Sharing between satellites is not what the word means.',
      },
      {
        id: 'd',
        label: 'A post-quantum algorithm with today’s one removed',
        why: 'Leaving out today’s algorithms would not be a hybrid. A hybrid keeps both.',
      },
    ],
    correctId: 'b',
    explanation:
      'The fix uses a post-quantum algorithm and a conventional one together, so the update stays protected while either of them holds.',
    answerFrom: [
      'Updates carry hybrid signatures: a post-quantum algorithm is used together with today’s one.',
    ],
    storyTextHash: '37929efe',
  },
  broadcast_ca: {
    prompt: 'Why does the block list not stop the pirate receiver?',
    options: [
      {
        id: 'a',
        label: 'The card never checks the list',
        why: 'The card does check the list. The new receiver is simply not on it.',
      },
      {
        id: 'b',
        label: 'The pirates erased the list',
        why: 'Nobody erases the list. The new number was never on it.',
      },
      {
        id: 'c',
        label: 'The operator has blocked every genuine receiver',
        why: 'Blocking a whole brand would stop the pirate, but it has not been done here.',
      },
      { id: 'd', label: 'Its new number is not on the list' },
    ],
    correctId: 'd',
    explanation:
      'The card checks each device number against the list, and a pirate receiver with a new number is not on it.',
    answerFrom: ['A pirate receiver with a new number is not on the list, so it gets the program.'],
    storyTextHash: 'd0519515',
  },
  insurance_claims: {
    prompt: 'When does the attacker record the insurance claims, and when can they read them?',
    options: [
      { id: 'a', label: 'They record it today and read it years later' },
      {
        id: 'b',
        label: 'They read it today and record it years later',
        why: 'It cannot be read today. The encryption still holds.',
      },
      {
        id: 'c',
        label: 'They record it and read it on the same day',
        why: 'Reading it has to wait for a powerful quantum computer.',
      },
      {
        id: 'd',
        label: 'They record it only after the quantum computer has decrypted it',
        why: 'There would be nothing to decrypt without the recording. It comes first.',
      },
    ],
    correctId: 'a',
    explanation:
      'The encrypted traffic is stored today, and a quantum computer later recovers the keys that open it.',
    answerFrom: [
      'An eavesdropper records the encrypted traffic today.',
      'Years later they use a quantum computer to recover the keys of those connections.',
    ],
    storyTextHash: '6d745447',
  },
  rail_signaling: {
    prompt: 'Which part of the train’s protection has to move to post-quantum methods?',
    options: [
      {
        id: 'a',
        label: 'The train’s radio, which has to use other frequencies',
        why: 'The frequency does not matter. A false order can be sent on any of them.',
      },
      {
        id: 'b',
        label: 'The secret codes on the orders, which have to be left out',
        why: 'Without the codes, the train would accept any order.',
      },
      { id: 'c', label: 'The way the secret keys are delivered' },
      {
        id: 'd',
        label: 'The orders, which have to be sent on paper',
        why: 'Paper orders are not needed. The radio messages stay safe once the keys are delivered safely.',
      },
    ],
    correctId: 'c',
    explanation:
      'The attack starts where the keys are delivered, because that step uses certificates. The codes on the orders use shared secret keys, which this attack does not break.',
    answerFrom: ['The delivery of the keys moves to post-quantum methods'],
    storyTextHash: 'a276786f',
  },
  cab_fleet_control: {
    prompt: 'Besides the recovered key, what does the attacker need to pose as the control center?',
    options: [
      {
        id: 'a',
        label: 'A staff account at the operator',
        why: 'No staff account is used. The attacker imitates the control center from outside.',
      },
      {
        id: 'b',
        label: 'A person inside each cab',
        why: 'Nobody has to sit in a cab. The false orders arrive over the connection.',
      },
      {
        id: 'c',
        label: "Remote control of each cab's steering",
        why: 'The attacker gives routes and stop orders. In this story each cab still does its own steering.',
      },
      { id: 'd', label: "A way to intercept the cabs' connections" },
    ],
    correctId: 'd',
    explanation:
      "With the recovered key, an attacker who can intercept the cabs' connections can pose as the control center.",
    answerFrom: [
      'An attacker who can intercept the cabs’ connections can then pose as the control center.',
      'With the recovered key, the attacker intercepts the cabs’ connections and sends false routes and stop orders.',
    ],
    storyTextHash: '59eeeec8',
  },
  cab_fleet_control_ai: {
    prompt: 'In this research-based scenario, why would post-quantum signatures not help?',
    options: [
      { id: 'a', label: 'The orders come from the real control center' },
      {
        id: 'b',
        label: 'The cabs take orders from anyone',
        why: 'The cabs do check. The orders really come from the control center.',
      },
      {
        id: 'c',
        label: "The attacker has already recovered the control center's private key",
        why: 'No key is recovered in this story. A sign-in is broken instead.',
      },
      {
        id: 'd',
        label: 'The cabs are too old to check a signature',
        why: 'The age of the cabs does not matter. The signature on the orders is genuine.',
      },
    ],
    correctId: 'a',
    explanation:
      'The attacker takes over a staff account, so the orders really do come from the control center and carry its genuine signature.',
    answerFrom: [
      'The attacker finds a flaw in the website’s sign-in and takes over a staff account.',
    ],
    storyTextHash: '45ff11b9',
  },
  vehicle_update_ai: {
    prompt: 'In this illustrative scenario, what does AI help the attacker do?',
    options: [
      {
        id: 'a',
        label: "Recover the maker's signing key",
        why: 'No signing key is recovered. The maker’s own service signs the file.',
      },
      {
        id: 'b',
        label: "Imitate the voice of the maker's staff",
        why: 'No voice is imitated here. The weak spot is in the software.',
      },
      { id: 'c', label: 'Find a weakness in the update service' },
      {
        id: 'd',
        label: 'Make the cabs skip the signature check',
        why: 'The cabs do check the signature. It is genuine.',
      },
    ],
    correctId: 'c',
    explanation:
      'With AI help, the attacker finds a weakness in the update service and slips the harmful file in before it is signed.',
    answerFrom: [
      'With AI help, the attacker finds a weakness in the update service and slips the file in before it is signed.',
    ],
    storyTextHash: '404ca28a',
  },
  v2x_ai: {
    prompt: "In this research-based scenario, what does a signature prove about a cab's message?",
    options: [
      {
        id: 'a',
        label: 'That it is true, but not who sent it',
        why: 'A signature cannot show that a message is true. Even an honest cab can be misled.',
      },
      { id: 'b', label: 'Who sent it, but not that it is true' },
      {
        id: 'c',
        label: 'Both who sent it and that it is true',
        why: 'It shows the sender only. The content still has to be checked.',
      },
      {
        id: 'd',
        label: 'That the cab saw the road correctly',
        why: 'The cab signs what it believes it saw, right or wrong.',
      },
    ],
    correctId: 'b',
    explanation:
      'Every message is still correctly signed, although the shaped object has misled one cab’s AI vision.',
    answerFrom: [
      'Every message is still correctly signed.',
      'A signature proves who sent a message, not that it is true.',
    ],
    storyTextHash: '430c5ba4',
  },
  robot_fleet: {
    prompt: 'Which robots must be checked after the attack?',
    options: [
      {
        id: 'a',
        label: 'Only the first robot that stopped',
        why: 'The first robot that stopped is only a sign. Others trusted the same key.',
      },
      {
        id: 'b',
        label: 'Only robots that refused the false controller',
        why: 'A robot that refused was not taken in.',
      },
      { id: 'c', label: 'Every robot that trusted the recovered key' },
      {
        id: 'd',
        label: 'None, because the key has no effect on robots',
        why: 'The key matters: it proves who the controller is.',
      },
    ],
    correctId: 'c',
    explanation:
      'The attacker used the recovered key to pose as the controller, so every robot that trusted that key must be checked.',
    answerFrom: [
      'Work stops, and every robot that trusted the key must be checked.',
      'With the recovered key, the attacker joins as the controller and sends commands.',
    ],
    storyTextHash: '36e60d4a',
  },
  robot_fleet_ai: {
    prompt:
      'In this research-based scenario, how is the robot brought to agree to an unsafe request?',
    options: [
      { id: 'a', label: 'An AI rewords the request until one version works' },
      {
        id: 'b',
        label: "The attacker forges the controller's signature",
        why: 'No signature is forged. The request arrives in the normal way.',
      },
      {
        id: 'c',
        label: "The attacker steals the robot's private key",
        why: 'The attacker never needs a key. Words are enough.',
      },
      {
        id: 'd',
        label: 'The owner switches the safety rules off',
        why: 'The owner switches nothing off. The robot’s AI is talked around.',
      },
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
      {
        id: 'a',
        label: 'Take control of the drone while it is flying',
        why: 'The drone keeps flying as planned. The attacker only listens.',
      },
      {
        id: 'b',
        label: "Swap the drone's camera for another one",
        why: 'The camera is not touched.',
      },
      {
        id: 'c',
        label: 'Give the drone a false landing place',
        why: 'A false landing place is another attack. Here the attacker reads old flights.',
      },
      { id: 'd', label: "Record the drone's encrypted radio traffic" },
    ],
    correctId: 'd',
    explanation:
      'The attacker stored the encrypted traffic and decrypts it with keys recovered later.',
    answerFrom: [
      'The attacker stored the encrypted traffic and decrypts it with the recovered keys.',
      'Old flights can be read by someone who only recorded the radio traffic.',
    ],
    storyTextHash: '4991e564',
  },
  drone_link_ai: {
    prompt: 'In this research-based scenario, why does encrypting the control link not help?',
    options: [
      {
        id: 'a',
        label: 'The attacker has already recovered the key to the control link',
        why: 'No key is recovered. The control link is left alone.',
      },
      { id: 'b', label: 'The false instruction is on a sign the camera sees' },
      {
        id: 'c',
        label: 'The drone has no control link',
        why: 'The drone does have a control link. The attacker goes around it.',
      },
      {
        id: 'd',
        label: "The sign contains the drone's private key",
        why: 'The sign holds words, not a key.',
      },
    ],
    correctId: 'b',
    explanation:
      "The drone's AI treats the words on a sign as an instruction, while its control link stays untouched.",
    answerFrom: ['Encryption and signatures do not help, because the sign is not a message.'],
    storyTextHash: '9b3e4139',
  },
  roaming_link: {
    prompt: 'What does the attacker read in the recorded roaming messages?',
    options: [
      {
        id: 'a',
        label: 'Photos stored on the traveler’s phone',
        why: 'Photos stay on the phone. The operators do not exchange them.',
      },
      { id: 'b', label: 'Subscriber profiles, call data and session keys' },
      {
        id: 'c',
        label: 'The code that unlocks the traveler’s phone',
        why: 'The code that unlocks the phone never leaves it.',
      },
      {
        id: 'd',
        label: 'The price list of the operator’s shop',
        why: 'Prices are not what is protected on this link.',
      },
    ],
    correctId: 'b',
    explanation:
      'The messages between the two operators carry subscriber profiles, call data and session keys, and the recovered keys make them readable.',
    answerFrom: [
      'Subscriber profiles, call data and session keys are exposed.',
      'A quantum computer recovers the keys for that link, and the messages become readable.',
    ],
    storyTextHash: '5f705329',
  },
  online_banking: {
    prompt:
      'Why should banks protect highly sensitive data before a powerful quantum computer exists?',
    options: [
      {
        id: 'a',
        label: 'Phones stop working with HTTPS on a fixed date',
        why: 'There is no such date. HTTPS keeps working and gets new methods.',
      },
      {
        id: 'b',
        label: 'Customers must open new accounts first',
        why: 'Customers can keep their accounts. The bank changes its connections.',
      },
      {
        id: 'c',
        label: 'A quantum computer is needed to run the new methods',
        why: 'The new methods run on ordinary computers and phones.',
      },
      { id: 'd', label: 'Data collected now can be decrypted later' },
    ],
    correctId: 'd',
    explanation:
      'An attacker can store encrypted data now and decrypt it later, so protection added later does not help data already collected.',
    answerFrom: [
      'Highly sensitive data comes first, because it can be collected now and decrypted later.',
    ],
    storyTextHash: '7918e4a0',
  },
  interbank_payment: {
    prompt: 'Why does the settlement system accept the attacker’s instruction?',
    options: [
      { id: 'a', label: 'It carries a signature that passes the check' },
      {
        id: 'b',
        label: 'A bank employee confirms it by phone',
        why: 'No employee confirms it. The system trusts the signature.',
      },
      {
        id: 'c',
        label: 'The system does not check signatures',
        why: 'The system does check signatures. The forged one passes.',
      },
      {
        id: 'd',
        label: 'It arrives on the bank’s own computer',
        why: 'The computer it comes from does not count. The signature does.',
      },
    ],
    correctId: 'a',
    explanation:
      'The system accepts messages with a valid signature, and the bank’s recovered key gives the forged message one.',
    answerFrom: [
      'The settlement system accepts only messages with a valid signature. With the recovered key, a forged message carries a valid signature.',
    ],
    storyTextHash: '2f9f5a13',
  },
  ethereum_account: {
    prompt: 'What puts an Ethereum account’s public key where an attacker can find it?',
    options: [
      {
        id: 'a',
        label: 'Receiving ether for the first time',
        why: 'Receiving a payment uses only the address, not the public key.',
      },
      {
        id: 'b',
        label: 'Choosing a short password',
        why: 'The key has nothing to do with the length of a password.',
      },
      { id: 'c', label: 'Sending its first payment' },
      {
        id: 'd',
        label: 'Looking up its balance',
        why: 'Looking at a balance changes nothing on the blockchain.',
      },
    ],
    correctId: 'c',
    explanation:
      'Before the first payment others see only the address. Sending a payment puts the public key on the blockchain.',
    answerFrom: [
      'Before my first payment, others see only my address.',
      'Sending that payment puts my public key on the blockchain for anyone to see.',
    ],
    storyTextHash: 'e7e46b95',
  },
  online_checkout: {
    prompt: 'How does the attacker manage to read card numbers that were sent encrypted?',
    options: [
      {
        id: 'a',
        label: 'By asking the customer to type them again',
        why: 'The customer types nothing again. The attacker recorded the first payment.',
      },
      {
        id: 'b',
        label: 'By reading them from the shop’s printed receipts',
        why: 'A printed receipt plays no part. The attacker recorded the internet traffic.',
      },
      { id: 'c', label: 'By recording the traffic and decrypting it later' },
      {
        id: 'd',
        label: 'By guessing the numbers one at a time',
        why: 'Nothing is guessed. A quantum computer works out the key of the connection.',
      },
    ],
    correctId: 'c',
    explanation:
      'The attacker gathered the encrypted data first, and a quantum computer later recovers the keys that open it.',
    answerFrom: [
      'The attacker gathered encrypted data before they could read it, waiting for quantum computers to mature.',
      'A quantum computer recovers the keys of that connection, and the card number inside becomes readable.',
    ],
    storyTextHash: 'e2a74062',
  },
  backdated_timestamp: {
    prompt: 'What can the attacker do with the time-stamping service’s private key?',
    options: [
      {
        id: 'a',
        label: 'Read the text of every document that was stamped',
        why: 'The service signs only a fingerprint of a document, so its key does not reveal the text.',
      },
      { id: 'b', label: 'Give a new document a date in the past' },
      {
        id: 'c',
        label: 'Change the clock in the notary’s office',
        why: 'No clock is changed. The date is simply written into a forged stamp.',
      },
      {
        id: 'd',
        label: 'Delete genuine documents from the archive',
        why: 'A signing key does not reach into an archive.',
      },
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
