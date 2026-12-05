// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One 3D shape per /navigate node type (shield = trusted source, gear =
 * crypto mechanism, chip = product, …) so a category reads by form as well as
 * by color — twelve hues alone are hard to tell apart, and impossible for
 * some color-vision deficiencies.
 *
 * The shapes ship as one small glTF file (public/models/navigate-node-shapes.glb):
 * one mesh per type, named after the type, fitting a radius-1 sphere (the
 * same footprint as the sphere it replaces) and facing +Z. It carries no
 * materials — ForceClusterView colors each shape from the site's
 * `--graph-*` theme tokens exactly as it colored the spheres.
 *
 * Loading is best-effort: any type the file doesn't provide (or a failed
 * fetch) falls back to the sphere, so the graph never fails to draw.
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { ForceClusterNodeType } from '@/data/forceClusterGraph'
import { NODE_TYPES } from './graphVisuals'

export const NODE_SHAPES_URL = '/models/navigate-node-shapes.glb'

export type NodeShapeGeometries = ReadonlyMap<ForceClusterNodeType, THREE.BufferGeometry>

/** Picks the type-named meshes out of a loaded glTF scene; anything else in the file is ignored. */
export function geometriesFromScene(root: THREE.Object3D): NodeShapeGeometries {
  const known = new Set<string>(NODE_TYPES)
  const out = new Map<ForceClusterNodeType, THREE.BufferGeometry>()
  root.updateMatrixWorld(true)
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    // The exporter names the node after the type; the mesh itself may be a
    // child of that node, so accept either name.
    const name = known.has(obj.name) ? obj.name : (obj.parent?.name ?? '')
    if (!known.has(name) || out.has(name as ForceClusterNodeType)) return
    const geometry = (obj.geometry as THREE.BufferGeometry).clone()
    // Bake any node transform so the geometry alone is the shape.
    geometry.applyMatrix4(obj.matrixWorld)
    geometry.computeBoundingSphere()
    out.set(name as ForceClusterNodeType, geometry)
  })
  return out
}

/** Fetches and parses the shape file. Resolves to an empty map on any failure (callers fall back to spheres). */
export async function loadNodeShapes(url: string = NODE_SHAPES_URL): Promise<NodeShapeGeometries> {
  try {
    const gltf = await new GLTFLoader().loadAsync(url)
    return geometriesFromScene(gltf.scene)
  } catch {
    return new Map()
  }
}

/**
 * A fixed tilt applied after facing the camera, so the shapes' extruded
 * depth stays visible instead of reading as flat cut-outs.
 */
const SHOWCASE_TILT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(THREE.MathUtils.degToRad(12), THREE.MathUtils.degToRad(-22), 0)
)

const groupWorldQuaternion = new THREE.Quaternion()

/**
 * The orientation (in the graph group's local space) that turns a +Z-facing
 * shape toward the camera, keeping it upright on screen, plus the showcase
 * tilt. Writes into `out` and returns it.
 */
export function faceCameraQuaternion(
  camera: THREE.Camera,
  group: THREE.Object3D,
  out: THREE.Quaternion
): THREE.Quaternion {
  group.getWorldQuaternion(groupWorldQuaternion)
  return out.copy(groupWorldQuaternion).invert().multiply(camera.quaternion).multiply(SHOWCASE_TILT)
}

/**
 * How much bigger the shapes draw in the overview when the camera is far
 * out (ForceClusterView applies it only with no spotlight or selection). At
 * the default overview distance a radius-0.4 shape is a few pixels wide and
 * its form is lost; zoomed in it reads well. So the scale is OVERVIEW_SHAPE_SCALE from
 * SHAPE_SCALE_FAR_DISTANCE out, 1 from SHAPE_SCALE_NEAR_DISTANCE in (where
 * node labels start to show), and eases between the two.
 */
export const OVERVIEW_SHAPE_SCALE = 1.4
export const SHAPE_SCALE_NEAR_DISTANCE = 20
export const SHAPE_SCALE_FAR_DISTANCE = 55

/** The shape scale for a camera this far from what it looks at. */
export function shapeScaleForDistance(distance: number): number {
  const t = THREE.MathUtils.smoothstep(
    distance,
    SHAPE_SCALE_NEAR_DISTANCE,
    SHAPE_SCALE_FAR_DISTANCE
  )
  return 1 + (OVERVIEW_SHAPE_SCALE - 1) * t
}

const composeScale = new THREE.Vector3()
const composeMatrix = new THREE.Matrix4()

/**
 * Rewrites every instance matrix of a node layer from its layout positions:
 * visible instances get `orientation`, hidden ones (outside a spotlight) a
 * zero scale. `scale` multiplies the layer's radius (see
 * shapeScaleForDistance). Expects `userData.positions` (Vector3[]),
 * `userData.radius` (number) and `userData.hidden` (boolean[]), set when the
 * layer is built.
 */
export function writeNodeLayerMatrices(
  mesh: THREE.InstancedMesh,
  orientation: THREE.Quaternion,
  scale = 1
): void {
  const positions = mesh.userData.positions as (THREE.Vector3 | undefined)[]
  const hidden = mesh.userData.hidden as boolean[]
  const radius = (mesh.userData.radius as number) * scale
  for (let i = 0; i < positions.length; i++) {
    // eslint-disable-next-line security/detect-object-injection -- i is this loop's own numeric index, not user input
    const pos = positions[i]
    if (!pos) continue
    // eslint-disable-next-line security/detect-object-injection -- i is this loop's own numeric index, not user input
    composeScale.setScalar(hidden[i] ? 0 : radius)
    composeMatrix.compose(pos, orientation, composeScale)
    mesh.setMatrixAt(i, composeMatrix)
  }
  mesh.instanceMatrix.needsUpdate = true
}
