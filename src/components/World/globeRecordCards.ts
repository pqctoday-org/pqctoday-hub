// SPDX-License-Identifier: AGPL-3.0-only
// Cards for kinds of Globe site that no City building stands for (owner-approved 10 Dec 2026).
// They show what the site's own records hold for that kind of site, and say so when the records
// hold nothing: no scene is written where no threat is documented.
import { CURRENT_QUANTUM_COMPUTERS } from '@/components/PKILearning/modules/QuantumThreats/data/quantumConstants'
import { ALL_BUILDINGS } from './cityBuildings'
import { NO_AI_SCENE } from './globePlaces'

export interface GlobeRecordCard {
  title: string
  lead: string[]
  /** Said in the AI-assisted attack view, where these kinds of place have no scene. */
  noAi: string
  itemsTitle?: string
  items?: { label: string; detail?: string }[]
  /** Links to pages of the site. */
  links?: { label: string; href: string }[]
  /** The City building a visitor can open from the card. */
  building?: { id: string; name: string }
}

const number = (n: number) => n.toLocaleString('en-US')

/** The quantum computers the site's record lists, newest first, with the figures it records. */
export function quantumMakersCard(): GlobeRecordCard {
  const machines = [...CURRENT_QUANTUM_COMPUTERS].sort(
    (a, b) => b.year - a.year || a.vendor.localeCompare(b.vendor)
  )
  return {
    title: 'Quantum computers on record',
    noAi: NO_AI_SCENE,
    lead: [
      'The site keeps a record of quantum computers, with the qubits each has. It lists the machines below. A maker on the map that is not listed has no machine in that record.',
    ],
    itemsTitle: `Machines in the record (${machines.length})`,
    items: machines.map((m) => ({
      label: `${m.vendor}: ${m.name} (${m.year})`,
      detail: `${number(m.physicalQubits)} physical qubits · ${number(m.estimatedLogicalQubits)} estimated logical qubits · ${m.qubitType}`,
    })),
    links: [
      {
        label: 'How close a code-breaking quantum computer is: the Threats page',
        href: '/threats',
      },
      {
        label: 'Quantum computing research and references',
        href: '/quantum',
      },
    ],
  }
}

/** Chip-making suppliers: what they supply, and where the City shows the chips' cryptography. */
function supplierCard(supplies: string): GlobeRecordCard {
  const factory = ALL_BUILDINGS.find((b) => b.id === 'chip-factory')
  return {
    title: 'No cryptography on record',
    noAi: NO_AI_SCENE,
    lead: [
      `Sites of this kind supply ${supplies} for chipmaking. The site records no cryptography and no documented threat for them.`,
      'The City’s Chip factory shows the security chips that chip factories make and the cryptography they carry.',
    ],
    building: factory ? { id: factory.id, name: factory.name } : undefined,
  }
}

/** Globe layer id → its card, for the kinds of site with no City building. */
export function globeRecordCards(): Record<string, GlobeRecordCard> {
  return {
    'quantum-manufacturer-hq': quantumMakersCard(),
    substrate: supplierCard('blank wafers'),
    'chip-materials': supplierCard('raw materials'),
  }
}
