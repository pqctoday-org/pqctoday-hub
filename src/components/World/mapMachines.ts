// SPDX-License-Identifier: AGPL-3.0-only
// One button on the flat map for each kind of machine that has a story.
import { Bot, CarTaxiFront, Drone, Package, type LucideIcon } from 'lucide-react'
import { MACHINES, type MachineLink } from './cityLayout'

export const MAP_MACHINES: {
  id: string
  name: string
  Icon: LucideIcon
  /** Clear ground near one of them in the picture, in City units (x, z). */
  spot: readonly [number, number]
  opens: MachineLink
}[] = [
  { id: 'cab', name: 'Cabs', Icon: CarTaxiFront, spot: [20, 19.5], opens: MACHINES.cab },
  { id: 'rover', name: 'Rovers', Icon: Package, spot: [-25, 48], opens: MACHINES.deliveryRover },
  { id: 'robot', name: 'Robots', Icon: Bot, spot: [45.5, 52], opens: MACHINES.robot },
  { id: 'drone', name: 'Drones', Icon: Drone, spot: [30, 58], opens: MACHINES.drone },
]
