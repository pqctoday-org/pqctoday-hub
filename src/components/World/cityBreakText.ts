// SPDX-License-Identifier: AGPL-3.0-only
// What a person sees at the moment a story's protection fails: one sentence per story, told from
// the story's own cause. The "How it breaks" box under it names the cause, and every story is
// already labelled illustrative, so these sentences neither repeat the cause nor say "fictional".

export const BREAK_TEXT: Record<string, string> = {
  rail: 'With a flaw AI helped find, a service order skips the signature check and contradicts the one staff already hold.',
  aviation:
    'A software release record that looks properly signed vouches for a package maintenance never approved.',
  telecom:
    'With a flaw AI helped find, a partner the carrier never approved passes its trust check. Once staff spot it, they suspend the affected route.',
  etcs: 'The train can no longer tell genuine trackside messages from forged ones.',
  ami: 'A forged meter identity passes the check, and the utility records power the household did not use.',
  charging:
    'An impostor passes as the charging station. When the two identities clash, the operator suspends the station.',
  medical_device: 'The bedside monitor accepts firmware that clinical engineering never approved.',
  vehicle_update: 'The car accepts an update that looks signed but matches no approved release.',
  iot_firmware: 'Sensors across the fleet accept a firmware package nobody authorised.',
  clinician_id: 'A record entry appears signed by a clinician who never wrote it.',
  national_eid:
    'A forged electronic identity passes as valid, and the clerk finds records that do not agree.',
  qualified_signature:
    'An altered contract carries what looks like a valid binding signature, and it no longer matches the agreed copy.',
  ehr_exchange: 'A patient referral recorded in transit years ago becomes readable.',
  cloud_backup: 'A backup copied in transit years ago becomes readable.',
  bank_archive:
    'Customer records from an old recorded transfer become readable, and they are still sensitive.',
  passport_gate:
    "A forged chip record passes the automated gate, but it does not match the traveller's other evidence.",
  customs: 'A declaration looks properly signed, but its details do not match the shipment.',
  emv_card: "A counterfeit chip card passes the terminal's offline check as genuine.",
  v2x: 'Drivers receive a signed traffic advisory that contradicts what they can see on the road.',
  bill_of_lading:
    'A forged transfer names a new holder of the cargo, contradicting the confirmed one.',
  dnssec: 'An altered DNS answer looks properly signed and sends people to the wrong destination.',
  wearable: 'A patient reading recorded over Bluetooth earlier becomes readable.',
  cloud_hsm: 'An approval looks signed by the root key, yet the HSM never performed the operation.',
  cpdlc: 'Pilot and controller hold conflicting instructions, and one of them was forged.',
  content_provenance: 'A fake image carries genuine-looking camera credentials.',
  digital_wallet: 'An age proof passes verification although the issuer never issued it.',
  cloud_kms:
    'A wrapped encryption key captured earlier can now be unwrapped, unlocking any captured data it protects.',
  secure_mail: 'An email and its attachment, captured earlier, become readable.',
  satcom_link: 'A forged satellite weather image looks as trustworthy as a real one.',
  signed_code:
    "A fake release looks signed by the publisher but does not match the publisher's records.",
  timestamp:
    'A forged token says 10:39, though independent intake shows the document arrived at 11:07.',
  tpm_attest: 'A compromised laptop presents boot evidence that says it is clean.',
  media_drm: 'Forged viewing rights pass the licence check.',
  water_sensor:
    'A forged zero-flow report arrives with a signature the utility trusts, while water is leaking.',
  esim: 'The phone accepts a counterfeit carrier profile as genuine.',
  software_supplychain:
    'Version 2.8 is altered inside the build system, then signed by the genuine key, so its signature is valid.',
  water_control:
    "The remote status report disagrees with the plant's own indication, and the operator notices the conflict.",
  retail_checkout: 'The order on screen still says $84, but $840 is sent for payment.',
  disk_recovery:
    "A copy of the designer's laptop disk is opened and the files read, without the encryption ever being broken.",
  open_banking:
    "The bank history the customer agreed to share is copied out of the provider's breached servers.",
  pharma_trace: 'Swapped tracing records are accepted as if they were the genuine ones.',
  tachograph_review: 'An altered driving-hours record looks genuinely signed.',
  private_messaging:
    "Spyware on the recipient's own device reads the meeting note just after it is decrypted.",
  pdf_archive:
    'A forged $42,000 contract copy looks signed, and a lax check accepts it without consulting the archive record.',
  'diploma-ai':
    "Through a flaw AI helped find, the attacker gets into the university's document workflow before anything is signed.",
}

/** Exact corrections to other steps that still called the story "fictional". */
export const STEP_TEXT_FIXES: Record<string, Record<string, string>> = {
  frmcs: {
    'On the fictional migration route, the driver and dispatcher use a verified voice connection.':
      'On the migration route, the driver and dispatcher use a verified voice connection.',
  },
  cpdlc: {
    'A fictional authenticated data-link deployment shows matching records at the two endpoints.':
      'The authenticated data link shows matching records at the two endpoints.',
  },
  hsm_entropy: {
    'In the fictional system the hardware module generates an archive key after its entropy health check passes.':
      'The hardware module generates an archive key after its entropy health check passes.',
    'The copy was protected using a weak key from the affected batch. The attacker succeeds in reading the archive in this fictional scenario.':
      'The copy was protected using a weak key from the affected batch, so the attacker can read the archive.',
  },
  classified_comms: {
    'The sender submits a fictional confidential dispatch and the intended recipient opens it through authorized access.':
      'The sender submits a confidential dispatch and the intended recipient opens it through authorized access.',
  },
  policyholder_privacy: {
    'I use the insurer\u2019s protected upload flow for a fictional policyholder form.':
      'I use the insurer\u2019s protected upload flow for a policyholder form.',
  },
  mobile_licence: {
    'The renter shares name and licence class under this fictional rental policy. The clerk checks the credential\u2019s authenticity.':
      'The renter shares name and licence class under the rental policy. The clerk checks the credential\u2019s authenticity.',
  },
  pharma_trace: {
    'During routine intake, the pharmacist checks a fictional package against its trading partner record. This deployment also signs the record.':
      'During routine intake, the pharmacist checks a package against its trading partner record. This deployment also signs the record.',
  },
  tpm_attest: {
    'In this fictional sequence, the verifier trusts a false quote. The workspace admits my separately authenticated session, and the laptop silently shares my budget file.':
      'The verifier trusts a false quote. The workspace admits my separately authenticated session, and the laptop silently shares my budget file.',
  },
}
