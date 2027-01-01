// SPDX-License-Identifier: AGPL-3.0-only
// What stands in front of the open place turns to glass. A place that opens is faded by its own materials;
// a town building shares its shape and materials with others of its kind, so it steps aside for a copy.
import * as THREE from 'three'

/** How much is left to see of a building that has turned to glass: nothing, or it would look like a fault. */
const GLASS = 0
const FADE_SECONDS = 0.35

export interface CityGhosts {
  /** Exactly these are glass from now on. */
  set: (ids: ReadonlySet<string>) => void
  has: (id: string) => boolean
  /** How solid it is drawn now, from `GLASS` to 1. */
  opacityOf: (id: string) => number
  /** Piece `index` of these instanced meshes is one town building. */
  addTown: (id: string, meshes: THREE.InstancedMesh[], index: number) => void
  /** Call before every drawing. */
  step: (seconds: number) => void
  dispose: () => void
}

export function createGhosts(city: {
  scene: THREE.Scene
  /** Change at once instead of fading. */
  instant: boolean
  /** Give a copy's new material the City's surfaces. */
  dress: (mesh: THREE.Mesh) => void
  /** A place, or its marker, is drawn differently now. */
  onPlace: (id: string) => void
}): CityGhosts {
  const wanted = new Set<string>()
  /** How far each has turned to glass, from 0 to 1. Those that are solid are left out. */
  const turned = new Map<string, number>()
  const town = new Map<string, { meshes: THREE.InstancedMesh[]; index: number }>()
  const copies = new Map<string, { group: THREE.Group; places: THREE.Matrix4[] }>()

  const opacityOf = (id: string) => 1 - (turned.get(id) ?? 0) * (1 - GLASS)

  /** Put a see-through copy in the place of a town building. It casts the shadow it cast before. */
  const stepAside = (id: string) => {
    const piece = town.get(id)
    if (!piece) return
    const group = new THREE.Group()
    const nowhere = new THREE.Matrix4().makeScale(0, 0, 0)
    const places = piece.meshes.map((inst) => {
      const place = new THREE.Matrix4()
      inst.getMatrixAt(piece.index, place)
      const materials = [inst.material].flat().map((m) => {
        const glass = m.clone()
        glass.transparent = true
        if (inst.instanceColor && glass instanceof THREE.MeshStandardMaterial) {
          const tint = new THREE.Color()
          inst.getColorAt(piece.index, tint)
          glass.color.multiply(tint)
        }
        return glass
      })
      const copy = new THREE.Mesh(
        inst.geometry,
        Array.isArray(inst.material) ? materials : materials[0]
      )
      copy.matrixAutoUpdate = false
      copy.matrix.copy(place)
      copy.castShadow = inst.castShadow
      copy.receiveShadow = true
      city.dress(copy)
      group.add(copy)
      inst.setMatrixAt(piece.index, nowhere)
      inst.instanceMatrix.needsUpdate = true
      return place
    })
    city.scene.add(group)
    copies.set(id, { group, places })
  }
  const materialsOf = (group: THREE.Group) =>
    group.children.flatMap((o) => [(o as THREE.Mesh).material].flat())
  const comeBack = (id: string) => {
    const piece = town.get(id)
    const copy = copies.get(id)
    if (!piece || !copy) return
    piece.meshes.forEach((inst, i) => {
      inst.setMatrixAt(piece.index, copy.places[i])
      inst.instanceMatrix.needsUpdate = true
    })
    copy.group.removeFromParent()
    for (const m of materialsOf(copy.group)) m.dispose()
    copies.delete(id)
  }

  const draw = (id: string) => {
    const place = id.replace(/^marker:/, '')
    if (!town.has(id)) return city.onPlace(place)
    if (turned.has(id) && !copies.has(id)) stepAside(id)
    if (!turned.has(id)) return comeBack(id)
    const { group } = copies.get(id)!
    group.visible = opacityOf(id) > 0
    for (const m of materialsOf(group)) m.opacity = opacityOf(id)
  }

  return {
    set: (ids) => {
      const changed = [...ids].filter((id) => !wanted.has(id))
      for (const id of wanted) if (!ids.has(id)) changed.push(id)
      if (changed.length === 0) return
      wanted.clear()
      for (const id of ids) wanted.add(id)
      for (const id of changed) {
        if (!turned.has(id)) turned.set(id, 0)
        draw(id)
      }
    },
    has: (id) => wanted.has(id),
    opacityOf,
    addTown: (id, meshes, index) => town.set(id, { meshes, index }),
    step: (seconds) => {
      const by = city.instant ? 1 : seconds / FADE_SECONDS
      for (const [id, was] of [...turned]) {
        const now = wanted.has(id) ? Math.min(1, was + by) : Math.max(0, was - by)
        if (now === was) continue
        if (now === 0) turned.delete(id)
        else turned.set(id, now)
        draw(id)
      }
    },
    dispose: () => {
      for (const id of [...copies.keys()]) comeBack(id)
    },
  }
}
