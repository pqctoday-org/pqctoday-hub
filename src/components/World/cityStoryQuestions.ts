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
        why: 'Nothing is read from old recordings here. The attacker sends new commands.',
      },
      {
        id: 'b',
        label: 'By persuading an operator to send the command',
        why: 'No operator is persuaded. The equipment takes the commands by itself, because they seem to come from the control center.',
      },
      { id: 'c', label: 'By posing as the control center with its recovered key' },
      {
        id: 'd',
        label: "By cutting the substation's network connection",
        why: 'The connection stays up. The attacker needs it to send the commands.',
      },
    ],
    correctId: 'c',
    explanation:
      'The recovered private key lets the attacker pose as the control center, and the substation accepts the commands.',
    answerFrom: [
      'letting the attacker pose as the control center',
      'The attacker poses as the control center and sends command after command.',
    ],
    storyTextHash: 'f50bda8e',
  },
  bitcoin: {
    prompt: 'Bitcoin has no post-quantum signature yet. What limits the danger today?',
    options: [
      { id: 'a', label: 'Using addresses that do not show the public key' },
      {
        id: 'b',
        label: 'Using one address for all payments',
        why: 'An address that is used again has already shown its public key.',
      },
      {
        id: 'c',
        label: 'Choosing a longer password for the wallet',
        why: 'A password protects the wallet program. The attack works from the public key instead.',
      },
      {
        id: 'd',
        label: 'Sending the funds back and forth',
        why: 'Each payment shows a public key, so more payments show more keys.',
      },
    ],
    correctId: 'a',
    explanation:
      'The attack starts from a public key that others can see. As long as the key stays hidden, there is nothing to start from.',
    answerFrom: [
      'The company moves its funds to addresses that do not show their public key, and does not use an address twice.',
    ],
    storyTextHash: 'c1cc75a7',
  },
  scada: {
    prompt: 'The maker adds a new signature. What about controllers that cannot learn to check it?',
    options: [
      {
        id: 'a',
        label: 'They become safe as soon as the maker signs with it',
        why: 'The new signature protects only a controller that checks it.',
      },
      {
        id: 'b',
        label: 'They stop needing updates',
        why: 'They still need updates, and they still trust the old signature.',
      },
      {
        id: 'c',
        label: 'They refuse every update that has two signatures',
        why: 'The new signature is added beside today’s. The danger is that they keep relying on the old one.',
      },
      { id: 'd', label: 'They are replaced or kept apart from other networks' },
    ],
    correctId: 'd',
    explanation:
      'A new signature helps only where the controller can check it. Older controllers have to be replaced, or kept where an attacker cannot reach them.',
    answerFrom: [
      'Controllers that cannot learn to check the new signature have to be replaced or kept apart from other networks.',
    ],
    storyTextHash: '912fef33',
  },
  ami: {
    prompt: 'Which meters are not open to this attack?',
    options: [
      {
        id: 'a',
        label: 'Meters that send their reading only once a month',
        why: 'A forged identity works at any time. How often a meter reports does not matter.',
      },
      { id: 'b', label: 'Meters that use a shared secret key' },
      {
        id: 'c',
        label: 'Meters with the newest certificates of today’s kind',
        why: 'A new certificate of today’s kind can be forged in the same way.',
      },
      {
        id: 'd',
        label: 'None, because every meter works the same way',
        why: 'Some meters use certificates, and many others use a shared secret key.',
      },
    ],
    correctId: 'b',
    explanation:
      'The attack recovers a private key from a public one. A meter that uses a shared secret key has no public key to start from.',
    answerFrom: ['Meters that use a shared secret key are not open to this attack.'],
    storyTextHash: '4274a327',
  },
  medical_device: {
    prompt: 'One monitor never took the false firmware. Why does it have to be checked too?',
    options: [
      {
        id: 'a',
        label: 'Its screen may have been damaged by the attack',
        why: 'The attack replaces firmware. It does not damage a screen.',
      },
      { id: 'b', label: 'It trusts the same key, so it could have accepted it' },
      {
        id: 'c',
        label: 'Monitors infect each other over the power line',
        why: 'Nothing spreads between the monitors here. They share the key they trust.',
      },
      {
        id: 'd',
        label: 'The maker has stopped making this model',
        why: 'The story does not say so. The reason is the key that all these monitors trust.',
      },
    ],
    correctId: 'b',
    explanation:
      'The false firmware carries a valid signature, so staff cannot tell from the signature which monitors took it. Every monitor that trusts the key has to be checked.',
    answerFrom: [
      'Every monitor that trusts that key will accept it',
      'can no longer rely on any monitor that trusts the maker’s key',
    ],
    storyTextHash: 'dd183deb',
  },
  vehicle_update: {
    prompt: 'Some carmakers split the signing between several keys. What does that change?',
    options: [
      {
        id: 'a',
        label: 'Nothing, because one key always opens the others',
        why: 'Each key is separate. Recovering one does not hand over the others.',
      },
      {
        id: 'b',
        label: 'The cars no longer check any signature',
        why: 'The cars still check. They ask for more than one valid signature.',
      },
      {
        id: 'c',
        label: 'The keys can no longer be recovered',
        why: 'A quantum computer could still recover each key. It would have to do so more than once.',
      },
      { id: 'd', label: 'The attacker needs more than one key' },
    ],
    correctId: 'd',
    explanation:
      'Splitting the signing makes the attack harder: one recovered key is not enough. It does not replace a post-quantum signature.',
    answerFrom: [
      'Some update systems split the signing between several keys. The attacker would then need more than one.',
    ],
    storyTextHash: 'a3e3e355',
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
    storyTextHash: 'dad3679f',
  },
  national_eid: {
    prompt: 'The fix names two methods. Which one makes a card hard to forge?',
    options: [
      {
        id: 'a',
        label: 'ML-KEM, which protects the exchange with the card reader',
        why: 'ML-KEM keeps the exchange private. It does not show who made the card.',
      },
      {
        id: 'b',
        label: 'Both do the same work',
        why: 'One signs, the other sets up secret keys. A card needs both, for different reasons.',
      },
      { id: 'c', label: 'ML-DSA, which signs the card' },
      {
        id: 'd',
        label: 'Neither, because only the photo counts',
        why: 'The reader checks the issuer’s signature on the chip, so the signature is what counts here.',
      },
    ],
    correctId: 'c',
    explanation:
      'ML-DSA is a signature: it shows that the issuer made the card. ML-KEM sets up secret keys: it keeps the exchange with the reader private.',
    answerFrom: [
      'Issuers sign identity cards with ML-DSA and protect the exchange with the card reader with ML-KEM.',
    ],
    storyTextHash: 'dfb4a656',
  },
  qualified_signature: {
    prompt: 'Which documents lose their value as proof?',
    options: [
      {
        id: 'a',
        label: 'Only documents signed after the key was recovered',
        why: 'The key is the same for earlier documents, so they can be altered and signed again.',
      },
      {
        id: 'b',
        label: 'Only the one contract the attacker changed',
        why: 'The attacker could have changed any other document with the same key.',
      },
      {
        id: 'c',
        label: 'None, because the signature check still works',
        why: 'The check still runs, but it now approves altered documents as well.',
      },
      { id: 'd', label: 'Every document that rests on the signer’s key' },
    ],
    correctId: 'd',
    explanation:
      'The check cannot tell the real signer from someone who has the key. So the doubt falls on everything that rests on that key.',
    answerFrom: ['Any document that rests on that key can be changed and still look authentic.'],
    storyTextHash: 'd1233f5c',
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
    storyTextHash: '601406c5',
  },
  v2x: {
    prompt: 'Why is ML-DSA not simply switched on for road messages?',
    options: [
      { id: 'a', label: 'A study finds its signatures too large for the radio channel' },
      {
        id: 'b',
        label: 'It can be broken by a quantum computer',
        why: 'ML-DSA is designed to resist a quantum computer. The question is its size.',
      },
      {
        id: 'c',
        label: 'Cars are not allowed to receive signed messages',
        why: 'Cars receive signed messages today. That is how the warnings are checked.',
      },
      {
        id: 'd',
        label: 'Road authorities do not send warnings any more',
        why: 'The warnings go on. What has to change is the signature on them.',
      },
    ],
    correctId: 'a',
    explanation:
      'A signature travels with each warning. The radio channel has little room, so the size of a signature matters as much as its strength.',
    answerFrom: ['a European study finds its signatures too large for the radio channel'],
    storyTextHash: 'ab3ac9e2',
  },
  dnssec: {
    prompt: 'The false address passes the signature check. What could still warn the customers?',
    options: [
      {
        id: 'a',
        label: 'The internet’s address book, which spots the attacker',
        why: 'The address book is what gives the false answer, with a valid signature.',
      },
      {
        id: 'b',
        label: 'The bank’s old address, which stops working',
        why: 'The bank’s own address may keep working. The customers are just not sent there.',
      },
      {
        id: 'c',
        label: 'The signature on the next answer',
        why: 'The attacker signs the next answer too, with the same recovered key.',
      },
      { id: 'd', label: 'Their browser, which checks the bank’s website certificate' },
    ],
    correctId: 'd',
    explanation:
      'Two separate checks protect the visit. The signed answer gives the address, and the website certificate shows who is at that address.',
    answerFrom: ['Their browser still checks the bank’s website certificate.'],
    storyTextHash: '7fa0dcdc',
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
    storyTextHash: '4c3c1be4',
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
    storyTextHash: 'd0a8c0b2',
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
    storyTextHash: 'c2e2d7c7',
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
    prompt: 'How does a list of issued degrees expose a forged one?',
    options: [
      {
        id: 'a',
        label: 'It hides the names of the students',
        why: 'Hiding names would not help a checker. The list shows which degrees are real.',
      },
      {
        id: 'b',
        label: 'It makes old signatures impossible to copy',
        why: 'Old signatures can still be forged. The list gives the checker something else to compare with.',
      },
      { id: 'c', label: 'The forged degree is not on it' },
      {
        id: 'd',
        label: 'It shows a photo of every forger',
        why: 'The list holds the degrees that were issued. It knows nothing about the forger.',
      },
    ],
    correctId: 'c',
    explanation:
      'The signature on a forged degree looks right. But the university never issued that degree, so it is missing from the signed list.',
    answerFrom: ['A forged degree is not on it.'],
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
    storyTextHash: 'c9c4e25c',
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
    storyTextHash: '2759cc9e',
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
    storyTextHash: 'a7a47d1e',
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
    prompt: 'Is it enough to put new post-quantum certificates in the devices?',
    options: [
      {
        id: 'a',
        label: 'Yes, the hubs do not take part in the check',
        why: 'The hub is the one that checks the certificate before it lets a device in.',
      },
      { id: 'b', label: 'No, the hubs also have to learn to check them' },
      {
        id: 'c',
        label: 'Yes, as long as the devices are switched off at night',
        why: 'Switching a device off does not change which certificates the hub accepts.',
      },
      {
        id: 'd',
        label: 'No, the homes need a faster internet connection',
        why: 'The speed of the connection has nothing to do with checking a certificate.',
      },
    ],
    correctId: 'b',
    explanation:
      'A certificate protects only if the other side can check it. Devices and hubs have to change together, and a standard has to say how.',
    answerFrom: [
      'Device makers need certificates with a post-quantum signature, and hubs have to learn to check them.',
    ],
    storyTextHash: '5eef21b8',
  },
  routing_origin: {
    prompt: 'The traffic reaches the attacker. What may still be protected?',
    options: [
      {
        id: 'a',
        label: 'The route, because it corrects itself',
        why: 'Networks trust the forged record, so the traffic keeps going the wrong way.',
      },
      { id: 'b', label: 'The content, if the connection is encrypted' },
      {
        id: 'c',
        label: 'The time at which each message was sent',
        why: 'Whoever receives the traffic can see when it arrives.',
      },
      {
        id: 'd',
        label: 'Nothing, because the attacker can now read all of it',
        why: 'Receiving traffic is not the same as reading it. An encrypted connection keeps its content private.',
      },
    ],
    correctId: 'b',
    explanation:
      'The origin record decides where traffic goes. Whether someone can read it depends on another protection, the encryption of the connection.',
    answerFrom: [
      'What is inside may still be protected by other means, such as the encryption of the connection.',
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
    storyTextHash: 'b42b1acb',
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
      'with something a caller cannot copy, such as a passkey on the customer’s own phone',
    ],
    storyTextHash: 'c8fc090c',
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
    storyTextHash: '35fae95e',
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
    prompt: 'Today these broadcasts carry no signature. What does the story say comes first?',
    options: [
      {
        id: 'a',
        label: 'Waiting until a quantum computer exists',
        why: 'Unsigned broadcasts can be faked already, with no quantum computer.',
      },
      {
        id: 'b',
        label: 'Hiding the flights from the public',
        why: 'Hiding a flight does not show whether a broadcast is genuine.',
      },
      {
        id: 'c',
        label: 'Turning the broadcasts off',
        why: 'Aircraft broadcast their identity and position so that others can see them.',
      },
      { id: 'd', label: 'Signing the broadcasts at all' },
    ],
    correctId: 'd',
    explanation:
      'Without any signature, a broadcast can be faked with ordinary equipment. A post-quantum signature helps only once broadcasts are signed.',
    answerFrom: [
      'Broadcasts without a signature can be faked with no quantum computer at all, so signing them comes first.',
    ],
    storyTextHash: 'd7edc8d6',
  },
  'port-q': {
    prompt: 'Signatures can now be faked. What could a dishonest signer do?',
    options: [
      {
        id: 'a',
        label: 'Read the documents of every other port',
        why: 'A signature shows who signed. It does not hide or open documents.',
      },
      { id: 'b', label: 'Deny having signed a document' },
      {
        id: 'c',
        label: 'Move the cargo without a ship',
        why: 'The document says who owns the goods. It does not move them.',
      },
      {
        id: 'd',
        label: 'Repair the old signatures',
        why: 'A signer cannot repair them. The trade has to move to a new kind of signature.',
      },
    ],
    correctId: 'b',
    explanation:
      'A signature protects both sides: it shows who signed, and it stops the signer from denying it. When it can be faked, both are lost.',
    answerFrom: ['a signer could deny having signed it'],
    storyTextHash: '75ce756a',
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
    answerFrom: [
      'A pirate receiver with a new number is not on the list, so the list does not stop it.',
    ],
    storyTextHash: '811f3686',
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
    storyTextHash: '05a51700',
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
    storyTextHash: 'fb4cbdbc',
  },
  interbank_payment: {
    prompt: 'Is the recovered key enough to make a real payment system pay?',
    options: [
      { id: 'a', label: 'Not by itself, because there are further checks to pass' },
      {
        id: 'b',
        label: 'Yes, because a valid signature is the only check',
        why: 'A real payment system has further checks beside the signature.',
      },
      {
        id: 'c',
        label: 'No, because the signature will be refused',
        why: 'The signature is accepted. It was made with the bank’s own key.',
      },
      {
        id: 'd',
        label: 'Yes, but only for small payments',
        why: 'The story sets no limit on the amount. What stands in the way are the further checks.',
      },
    ],
    correctId: 'a',
    explanation:
      'The key gives the forged message a valid signature. A real payment system does not rely on the signature alone.',
    answerFrom: [
      'A real payment system has further checks, which the attacker would also have to pass.',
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
    storyTextHash: '0fe80370',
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
  ledger_contract: {
    prompt:
      'The ledger moved to post-quantum encryption. Why could the attacker still read the contract?',
    options: [
      {
        id: 'a',
        label: 'The bank forgot to switch the new encryption on',
        why: 'The ledger did move to the new encryption. The old copy did not.',
      },
      { id: 'b', label: 'Their copy was saved before the move' },
      {
        id: 'c',
        label: 'They broke into the bank’s key device',
        why: 'The attacker touched none of the bank’s systems. Their own copy was enough.',
      },
      {
        id: 'd',
        label: 'The quantum computer broke the new encryption too',
        why: 'Post-quantum encryption is designed to resist a quantum computer. The copy still had the old kind.',
      },
    ],
    correctId: 'b',
    explanation:
      'A copy saved before the move still carries the old encryption. Changing the ledger does not change copies that others already hold.',
    answerFrom: [
      'a copy saved before the move still carries the old encryption',
      'No later upgrade can protect a copy that has already been taken.',
    ],
    storyTextHash: '33dacef7',
  },
  ledger_copy: {
    prompt: 'What on the saved ledger did the quantum computer reveal?',
    options: [
      {
        id: 'a',
        label: 'The payments, which nobody could see before',
        why: 'The payments were visible to everyone from the start.',
      },
      {
        id: 'b',
        label: 'Entries written after the network changed its cryptography',
        why: 'New entries are protected by post-quantum cryptography, and the saved copy is older than they are.',
      },
      { id: 'c', label: 'The encrypted notes' },
      {
        id: 'd',
        label: 'The whole ledger, because all of it was secret',
        why: 'Most of a public ledger is open to all. Only the notes were encrypted.',
      },
    ],
    correctId: 'c',
    explanation:
      'The payments were visible to everyone from the start. Only the encrypted notes had something to lose.',
    answerFrom: [
      'The visible payments were never secret, so nothing changes for them.',
      'The encrypted notes do change',
    ],
    storyTextHash: 'c0b0f97b',
  },
  ot_remote_link: {
    prompt: 'The attacker sent no command to the plant. What have they gained?',
    options: [
      { id: 'a', label: 'Knowledge that makes a later attack easier' },
      {
        id: 'b',
        label: 'Control of the machines',
        why: 'Reading recordings does not move a machine. The attacker has sent no command.',
      },
      {
        id: 'c',
        label: 'A way to change the old recordings',
        why: 'The recordings are the attacker’s own copy. Changing them would change nothing at the plant.',
      },
      {
        id: 'd',
        label: 'Nothing, because the plant still runs normally',
        why: 'The plant runs normally, but the attacker now knows its passwords and its network.',
      },
    ],
    correctId: 'a',
    explanation:
      'Reading is not controlling. But passwords, network plans and control instructions prepare a later attack, and they stay true for as long as the equipment stays.',
    answerFrom: [
      'They have not sent a single command',
      'a later attack now takes less effort and is more likely to succeed',
    ],
    storyTextHash: '280a766c',
  },
  secure_boot_ot: {
    prompt: 'The engineers restart the computer. Why is the harmful software still there?',
    options: [
      {
        id: 'a',
        label: 'Secure Boot is switched off during a restart',
        why: 'Secure Boot runs at every start. It finds a valid signature and lets the software through.',
      },
      {
        id: 'b',
        label: 'The attacker logs in again after each restart',
        why: 'The attacker does not need to come back. The software starts with the computer.',
      },
      {
        id: 'c',
        label: 'It hides in the engineers’ own laptops',
        why: 'It sits in the start-up software of the plant’s computer, not in a laptop.',
      },
      { id: 'd', label: 'The start-up check approves it each time' },
    ],
    correctId: 'd',
    explanation:
      'The harmful software carries a valid signature. A check that looks only at the signature approves it at every start.',
    answerFrom: [
      'Harmful start-up software now carries a valid signature.',
      'because Secure Boot approves it every time',
    ],
    storyTextHash: 'f76d4844',
  },
  os_update: {
    prompt: 'Why must the new signature check be installed before a quantum computer exists?',
    options: [
      {
        id: 'a',
        label: 'Post-quantum signatures stop working once one exists',
        why: 'They are designed to keep working against a quantum computer.',
      },
      {
        id: 'b',
        label: 'The maker will not be allowed to publish updates afterwards',
        why: 'The maker can still publish updates. Computers that took the fake one no longer accept them.',
      },
      { id: 'c', label: 'It arrives as an update, which the old signature must still protect' },
      {
        id: 'd',
        label: 'Old computers cannot store a new signature',
        why: 'The story names no such limit. What matters is whether the delivery can still be trusted.',
      },
    ],
    correctId: 'c',
    explanation:
      'The change is delivered by the very system it protects. Once the old signature can be forged, an update that brings the new check can be faked or refused.',
    answerFrom: [
      'The new check itself arrives as an update, so it has to be installed while the old signature can still be trusted.',
    ],
    storyTextHash: '99824f2a',
  },
  streaming_licence: {
    prompt: 'Why does one recovered private key unlock many films?',
    options: [
      { id: 'a', label: 'Every request was locked with the service’s same public key' },
      {
        id: 'b',
        label: 'All films are encrypted with one shared film key',
        why: 'Each film’s key is asked for in its own licence. What the requests share is the service’s public key.',
      },
      {
        id: 'c',
        label: 'The pirate guessed the other keys from the first film',
        why: 'Nothing was guessed. Each film’s key came out of its own recorded answer.',
      },
      {
        id: 'd',
        label: 'The service switched its protection off',
        why: 'The protection stayed on. The recordings were opened later with the recovered key.',
      },
    ],
    correctId: 'a',
    explanation:
      'Each film has its own key, but every request for one was locked with the same public key. Its private key opens all the recorded requests.',
    answerFrom: ['Every request was locked with the same public key of the service.'],
    storyTextHash: '439eee26',
  },
}

/** A story's question, ready for Check yourself; undefined when the story has none. */
export function questionForStory(storyId: string): CheckQuestion | undefined {
  if (!Object.hasOwn(STORY_QUESTIONS, storyId)) return undefined
  // eslint-disable-next-line security/detect-object-injection
  const { prompt, options, correctId, explanation } = STORY_QUESTIONS[storyId]
  return { id: storyId, prompt, options, correctId, explanation }
}
