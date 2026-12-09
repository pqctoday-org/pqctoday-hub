// SPDX-License-Identifier: AGPL-3.0-only
// A day in a life: a guided walk through the city. Each stop names an everyday moment, the
// building where it happens and one use case, and quotes that use case's own Industry Landscape
// summary (cut, never rewritten; cityTour.test.ts checks every quote).

export interface TourStop {
  /** The everyday moment, in plain words. */
  moment: string
  buildingId: string
  useCaseId: string
  /** An exact excerpt of the use case's summary. */
  quote: string
}

export const CITY_TOUR: TourStop[] = [
  {
    moment: 'Wake up: the smart home switches on',
    buildingId: 'smart-home-factory-floor',
    useCaseId: 'iot-matter-attestation',
    quote:
      'Its device attestation certificate (DAC) proves the authenticity of the manufacturer and is used by the commissioner during commissioning.',
  },
  {
    moment: 'Leave home: your phone unlocks the car',
    buildingId: 'street-car',
    useCaseId: 'auto-digital-key',
    quote:
      'The CCC Digital Key applet generates ECC keys on P-256, signs with ECDSA on P-256 and agrees session keys with ephemeral elliptic-curve Diffie-Hellman',
  },
  {
    moment: 'Pay at the shop with your card',
    buildingId: 'shop-till-card',
    useCaseId: 'pci-emv',
    quote: 'RSA 2048 is in use for multiple use cases such as EMV cards and remote key loading',
  },
  {
    moment: 'See the doctor: the clinician signs your record',
    buildingId: 'hospital-pharmacy',
    useCaseId: 'hlth-clinician-identity',
    quote:
      'TOPPAN Digital, NICT and ISARA tested a smart card system whose hybrid certificates support both ML-DSA and ECDSA',
  },
  {
    moment: 'Fly abroad: the border gate reads your passport',
    buildingId: 'passport-office-border-gate',
    useCaseId: 'id-emrtd-passport',
    quote:
      "Passive Authentication verifies the issuing State's signature over the Document Security Object",
  },
  {
    moment: 'Board the plane: its software is checked',
    buildingId: 'airport',
    useCaseId: 'aero-avionics-pki',
    quote:
      'securing loadable software parts used in aircraft systems with digital signatures and public key infrastructure (PKI), to ensure their integrity and authenticity',
  },
  {
    moment: 'Evening: stream a film',
    buildingId: 'cinema-broadcaster',
    useCaseId: 'media-streaming',
    quote: 'Streaming platforms deliver content keys and licenses over TLS.',
  },
]
