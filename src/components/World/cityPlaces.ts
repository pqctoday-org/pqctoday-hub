// SPDX-License-Identifier: AGPL-3.0-only
// One illustration per place in the city, shown at the top of its panel. Each is a drawing of the
// place at work, not a record; the alt text says what it shows. A building without an entry shows
// no picture.

export const PLACE_IMAGE_DIR = '/images/world/places/'

export const PLACE_PICTURES: Record<string, string> = {
  airport:
    'Drawing: a controller in the tower, a pilot in the cockpit and an engineer loading an update into the aircraft, with padlock badges on the links between them.',
  'container-port':
    'Drawing: a crane loads a container ship while a customs officer and a shipping agent check a document in the port office, linked to the ship.',
  'launch-site':
    'Drawing: a rocket on its pad, a ground-station dish linked to a satellite, and engineers watching telemetry in the mission room.',
  bank: 'Drawing: a bank cut away on three levels: a customer paying by phone at the counter, an analyst watching payments upstairs, and a secure server rack beside the archive below.',
  'digital-asset-exchange-custody-vault':
    'Drawing: three custody officers each approve one transaction with a hardware key, under a ring of chain links, beside a cabinet of hardware wallets.',
  'office-tower-every-organisation':
    'Drawing: an ordinary office where people email, call and browse, and an engineer at the firewall rack, with protected links leaving for the cloud and other offices.',
  'data-centre':
    'Drawing: a technician slides a hardware security module into a rack in a data centre while an operator watches a dashboard.',
  'government-defence-building':
    'Drawing: an official unlocks a door with an identity card, analysts work at secure terminals, and a technician updates a field radio.',
  'hospital-pharmacy':
    'Drawing: a doctor with a tablet beside a patient’s bed, a nurse opening a medicine cabinet with her badge, and a pharmacist reading an electronic prescription.',
  'shop-till-card':
    'Drawing: customers pay by card and by phone at a shop till, with a protected link from the terminal to a bank.',
  'software-company':
    'Drawing: developers review code, and one signs a software release with a hardware key before the package goes out to devices.',
  'street-car':
    'Drawing: a car charging at a street charger, a driver unlocking her car with a phone, a roadside unit talking to vehicles, and a mechanic with a diagnostic tablet.',
  'chip-factory':
    'Drawing: technicians in clean-room suits inspect a wafer, a robot arm sorts chips, and an engineer tests a security chip on a circuit board.',
  'smart-home-factory-floor':
    'Drawing: a woman sets up a smart lock, thermostat and speaker at home, and an engineer updates sensors on a factory floor with a robot arm.',
  'cinema-broadcaster':
    'Drawing: a projectionist loads a film drive, an operator watches broadcast monitors, and a viewer streams at home, all on protected links.',
  'passport-office-border-gate':
    'Drawing: a clerk issues a passport, a traveller passes an automatic border gate, and an officer reads a digital identity on a phone.',
  'telecom-mast-exchange':
    'Drawing: an engineer on a mobile mast, the network room below it, and people in the town making calls over protected links.',
  'insurance-office':
    'Drawing: an underwriter reviews a security questionnaire, and a claims handler meets a customer beside a secure archive and server rack.',
  'notary-law-office':
    'Drawing: a notary and two clients sign a contract on a tablet, and a lawyer checks a signed document, with a card reader and a notary seal on the desk.',
  'power-plant-substation':
    'Drawing: a power station, its substation and control room, an engineer reading a smart meter at a house, and an electric car charging.',
  'train-station-railway':
    'Drawing: passengers tap fare cards at the gates, a trackside unit links the signal to the train’s cab, and a signaller watches the track diagram.',
  'university-campus':
    'Drawing: students in a lecture hall, a researcher uploading lab results, a student at a library terminal, and the campus server room, linked to another campus.',
  'water-treatment-plant-dam':
    'Drawing: a treatment plant below a dam, with an operator in the control room, a technician testing a water sample, and a worker reading a household meter.',
  'pqc-today':
    'Drawing: the PQC Today tower cut away, one role at work on each floor, from the boardroom to the help desk, linked to the city around it.',
}

export function placePicture(buildingId: string): { src: string; alt: string } | undefined {
  const alt = PLACE_PICTURES[buildingId]
  return alt ? { src: `${PLACE_IMAGE_DIR}${buildingId}.webp`, alt } : undefined
}

export const ROOM_IMAGE_DIR = '/images/world/rooms/'

/** Rooms whose quantum and AI outcomes have a drawing, as "<room id>-<quantum|ai>". */
export const ROOM_PICTURES = new Set<string>([
  'control-air-traffic-ai',
  'control-air-traffic-normal',
  'control-air-traffic-quantum',
  'control-automotive-ai',
  'control-automotive-normal',
  'control-automotive-quantum',
  'control-cloud-ai',
  'control-cloud-normal',
  'control-cloud-quantum',
  'control-digital-asset-custody-ai',
  'control-digital-asset-custody-normal',
  'control-digital-asset-custody-quantum',
  'control-education-ai',
  'control-education-normal',
  'control-education-quantum',
  'control-finance-ai',
  'control-finance-normal',
  'control-finance-quantum',
  'control-government-defense-ai',
  'control-government-defense-normal',
  'control-government-defense-quantum',
  'control-government-id-ai',
  'control-government-id-normal',
  'control-government-id-quantum',
  'control-healthcare-pharma-ai',
  'control-healthcare-pharma-normal',
  'control-healthcare-pharma-quantum',
  'control-hsm-ai',
  'control-hsm-normal',
  'control-hsm-quantum',
  'control-insurance-ai',
  'control-insurance-normal',
  'control-insurance-quantum',
  'control-iot-fleet-ai',
  'control-iot-fleet-normal',
  'control-iot-fleet-quantum',
  'control-logistics-ai',
  'control-logistics-normal',
  'control-logistics-quantum',
  'control-media-ai',
  'control-media-normal',
  'control-media-quantum',
  'control-notary-ai',
  'control-notary-normal',
  'control-notary-quantum',
  'control-nuclear-ai',
  'control-nuclear-normal',
  'control-nuclear-quantum',
  'control-payment-card-ai',
  'control-payment-card-normal',
  'control-payment-card-quantum',
  'control-pipeline-ai',
  'control-pipeline-normal',
  'control-pipeline-quantum',
  'control-rail-ai',
  'control-rail-normal',
  'control-rail-quantum',
  'control-retail-ai',
  'control-retail-normal',
  'control-retail-quantum',
  'control-semiconductor-ai',
  'control-semiconductor-normal',
  'control-semiconductor-quantum',
  'control-shared-security-ai',
  'control-shared-security-normal',
  'control-shared-security-quantum',
  'control-software-release-ai',
  'control-software-release-normal',
  'control-software-release-quantum',
  'control-space-ai',
  'control-space-normal',
  'control-space-quantum',
  'control-telecom-ai',
  'control-telecom-normal',
  'control-telecom-quantum',
  'control-utility-ai',
  'control-utility-normal',
  'control-utility-quantum',
  'control-water-ai',
  'control-water-normal',
  'control-water-quantum',
  'data-center-ai',
  'data-center-normal',
  'data-center-quantum',
  'persona-architect-ai',
  'persona-architect-normal',
  'persona-architect-quantum',
  'persona-cert-engineer-ai',
  'persona-cert-engineer-normal',
  'persona-cert-engineer-quantum',
  'persona-curious-ai',
  'persona-curious-normal',
  'persona-curious-quantum',
  'persona-developer-ai',
  'persona-developer-normal',
  'persona-developer-quantum',
  'persona-executive-ai',
  'persona-executive-normal',
  'persona-executive-quantum',
  'persona-grc-ai',
  'persona-grc-normal',
  'persona-grc-quantum',
  'persona-ops-ai',
  'persona-ops-normal',
  'persona-ops-quantum',
  'persona-researcher-ai',
  'persona-researcher-normal',
  'persona-researcher-quantum',
])

/** A room's picture for a mode: the outcome when broken, or (PQC Today roles) the role at work when it holds. */
export function roomPicture(roomId: string, mode: 'normal' | 'quantum' | 'ai'): string | undefined {
  const key = `${roomId}-${mode}`
  return ROOM_PICTURES.has(key) ? `${ROOM_IMAGE_DIR}${key}.webp` : undefined
}
