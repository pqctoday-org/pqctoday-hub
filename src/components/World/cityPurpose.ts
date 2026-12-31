// SPDX-License-Identifier: AGPL-3.0-only
// The first sentence of every building's panel: what the place does for people, and what
// cryptography protects there. Each is written from the building's own services and rooms, and says
// no more than they do (some links, such as controller messages to aircraft, are not encrypted today).

export const BUILDING_PURPOSE: Readonly<Record<string, string>> = {
  airport:
    'The airport gets people and drones safely into the air and back, and digital signatures help show that aircraft software and drone identities are genuine.',
  'container-port':
    'The port moves goods between ship and shore, and digital signatures help show who holds a cargo’s papers and that a customs declaration is genuine.',
  'launch-site':
    'The launch site runs satellites for communication and navigation, and cryptography protects the links to them and shows that a navigation signal is genuine.',
  bank: 'The bank keeps your money and moves your payments, and cryptography protects your sign-in, your transfers and the records it keeps for years.',
  'digital-asset-exchange-custody-vault':
    'The vault looks after digital coins for their owners, and a digital signature is what allows each coin to be moved.',
  'office-tower-every-organisation':
    'Every organization relies on these shared services, and cryptography protects their websites, email, Wi-Fi and software updates.',
  'data-centre':
    'The data center stores data and runs online services for other organizations, and cryptography protects that data, its backups and the keys to both.',
  'government-defence-building':
    'Government and defense staff work here, and cryptography protects classified messages, signed documents and staff identity cards.',
  'hospital-pharmacy':
    'The hospital and pharmacy treat patients, and cryptography protects patient records, prescriptions and the software in medical devices.',
  'shop-till-card':
    'The shop takes your payment, and cryptography protects your card, your PIN and your online orders.',
  'software-company':
    'This company makes software that others rely on, and cryptography protects its sign-ins and shows that each release is genuine.',
  'street-car':
    'Cars, chargers and roadside units share this street, and cryptography protects digital car keys, software updates and the warnings vehicles send each other.',
  'chip-factory':
    'The factory makes the chips inside cards, phones and computers, and cryptography gives a security chip an identity that others can check.',
  'smart-home-factory-floor':
    'Homes and factories run on connected devices here, and cryptography protects how a device joins, the commands it receives and its software updates.',
  'cinema-broadcaster':
    'The cinema and broadcaster bring films and programs to your screen, and cryptography helps stop them being copied and shows where a picture came from.',
  'passport-office-border-gate':
    'The office issues passports and identity cards and the gate checks them, and digital signatures show that each document is genuine.',
  'telecom-mast-exchange':
    'The mobile network carries your calls and data, and cryptography protects your identity, the links between networks and the routes traffic takes.',
  'insurance-office':
    'The insurer covers people and businesses and pays their claims, and cryptography protects the personal files it keeps for years.',
  'notary-law-office':
    'The notary and lawyers make agreements official, and digital signatures and time stamps show who signed a document and when.',
  'power-plant-substation':
    'The power plant and substation supply electricity, and cryptography protects control commands, meter readings and engineers’ remote access.',
  'train-station-railway':
    'Trains and passengers move through here, and cryptography protects train control messages, railway radio and fare cards.',
  'university-campus':
    'The university teaches students and does research, and cryptography protects sign-ins, student records, research data and digital diplomas.',
  'water-treatment-plant-dam':
    'The water utility treats water and looks after dams and meters, and cryptography protects its remote controls and its readings.',
  'pqc-today':
    'The PQC team: eight roles that plan and run the move to post-quantum cryptography. Open a role to see what it does.',
}
