// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Which engine may use a key: the browser HSM, or software.
 *
 * The browser HSM starts on its own after the page loads, so on a slow device a lesson
 * step can make a key in software before the HSM is ready and use it after. Choosing
 * the engine from "is the HSM ready" alone then sends a software key to the HSM, which
 * has no handle for it. Use the HSM for a key only when the HSM holds that key.
 */
export interface HsmSessionRefs {
  isReady: boolean
  moduleRef: { current: unknown }
  hSessionRef: { current: unknown }
}

/** True when the browser HSM is ready and has an open session. */
export function hsmSessionOpen(hsm: HsmSessionRefs): boolean {
  return Boolean(hsm.isReady && hsm.moduleRef.current && hsm.hSessionRef.current)
}

/**
 * True when a step may use the HSM for the key behind `handle`: the session is open and
 * the key was made in the HSM (it has a PKCS#11 handle; 0 is never a valid handle).
 */
export function hsmHoldsKey(hsm: HsmSessionRefs, handle: number | null | undefined): boolean {
  return hsmSessionOpen(hsm) && typeof handle === 'number' && handle > 0
}
