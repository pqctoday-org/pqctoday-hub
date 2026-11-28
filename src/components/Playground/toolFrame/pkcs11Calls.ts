// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What the tool frame's PKCS#11 panel (T9) lists: the engine's call log grouped by function, each
 * call's decoded parameters, and the origin each call came from (the filter All, Operate, Build,
 * Learn and Setup that the HSM playground's old Inspect log had, now on every HSM tool).
 */
import type { Pkcs11LogEntry } from '@/wasm/softhsm'
import type { Pkcs11Call, Pkcs11CallDetail, Pkcs11Origin, Pkcs11Param } from '@/components/grammar'

const CRYPTOGRAPHIC_CALL =
  /^C_(GenerateKey|GenerateKeyPair|Sign|Verify|Encrypt|Decrypt|Digest|Wrap|Unwrap|Derive|Encapsulate|Decapsulate|GenerateRandom|SeedRandom|SignMessage|VerifyMessage|EncryptMessage|DecryptMessage|WrapKey|UnwrapKey|DeriveKey)/

/** Session, slot and token management: what a tool does before any key is used. */
const SETUP_CALL =
  /^C_(Initialize|Finalize|GetInfo|GetFunctionList|GetInterfaceList|GetInterface|GetSlotList|GetSlotInfo|GetTokenInfo|GetMechanismList|GetMechanismInfo|InitToken|InitPIN|SetPIN|OpenSession|CloseSession|CloseAllSessions|GetSessionInfo|Login|Logout)$/

const ORIGINS: readonly string[] = ['operate', 'build', 'learn', 'setup']

/**
 * The origin of one logged call. The HSM playground stamps each call with the surface that made it
 * (`operate:<rail>`, `build:<suite>`, `learn`, `setup`). A stamp that is none of the four
 * (`inspect`, `parity`) has no filter of its own, so the call shows under All only. A tool that does
 * not stamp its calls is the learner using the tool (Operate), except the session and token set-up
 * calls (Setup).
 */
export function pkcs11CallOrigin(e: Pick<Pkcs11LogEntry, 'fn' | 'origin'>): Pkcs11Origin | null {
  if (e.origin) {
    const head = e.origin.split(':')[0]
    return ORIGINS.includes(head) ? (head as Pkcs11Origin) : null
  }
  return SETUP_CALL.test(e.fn) ? 'setup' : 'operate'
}

/** A call's decoded parameters, in the order the engine's decoder gave them. */
export function pkcs11CallParams(
  e: Pick<Pkcs11LogEntry, 'args' | 'inspect' | 'inspectNote'>
): Pkcs11Param[] {
  const out: Pkcs11Param[] = []
  if (e.args) out.push({ section: 'Call', name: 'Arguments', value: e.args })
  const insp = e.inspect
  if (insp) {
    for (const sec of insp.inputs) {
      const section = sec.label
      if (sec.mechanism) {
        out.push({
          section,
          name: 'Mechanism',
          value: `${sec.mechanism.name} ${sec.mechanism.typeHex}`,
          note: sec.mechanism.description,
        })
        const p = sec.mechanism.param
        if (p) {
          out.push({
            section,
            name: 'CK_SIGN_ADDITIONAL_CONTEXT',
            value: p.hedgeName,
            note: p.hedgeDescription,
          })
          out.push({ section, name: 'contextLen', value: String(p.contextLen) })
          if (p.contextHex) out.push({ section, name: 'context', value: p.contextHex })
        }
      }
      for (const a of sec.attributes ?? []) {
        out.push({ section, name: a.typeName, value: a.value.display, note: a.value.description })
      }
      for (const p of sec.primitives ?? []) {
        out.push({ section, name: p.name, value: p.value, note: p.note })
      }
    }
    for (const o of insp.outputs ?? []) {
      out.push({ section: 'Output', name: o.name, value: o.value, note: o.note })
    }
    if (insp.spec) out.push({ section: 'Specification', name: 'Section', value: insp.spec })
    if (insp.decodeError)
      out.push({ section: 'Call', name: 'Decode error', value: insp.decodeError })
  } else if (e.inspectNote) {
    out.push({ section: 'Call', name: 'Not decoded', value: e.inspectNote })
  }
  return out
}

type GroupableEntry = Pick<Pkcs11LogEntry, 'fn' | 'rvName' | 'isStepHeader'> &
  Partial<Pick<Pkcs11LogEntry, 'id' | 'timestamp' | 'ms' | 'args' | 'inspect' | 'inspectNote'>>

/** Calls grouped by function: the function, its return, how many times it ran, and each run's decoded parameters. */
export function groupPkcs11Calls(log: readonly GroupableEntry[]): Pkcs11Call[] {
  const by = new Map<string, Pkcs11Call>()
  for (const e of log) {
    if (e.isStepHeader) continue
    const detail: Pkcs11CallDetail | null =
      e.id === undefined
        ? null
        : {
            id: `${e.fn}-${e.id}`,
            returned: e.rvName || 'CKR_OK',
            time: e.timestamp,
            ms: e.ms,
            params: pkcs11CallParams({
              args: e.args ?? '',
              inspect: e.inspect,
              inspectNote: e.inspectNote,
            }),
          }
    const row = by.get(e.fn)
    if (row) {
      row.count += 1
      if (e.rvName && row.returned !== e.rvName) row.returned = 'mixed'
      if (detail) (row.details ??= []).push(detail)
    } else {
      by.set(e.fn, {
        fn: e.fn,
        returned: e.rvName || 'CKR_OK',
        count: 1,
        cryptographic: CRYPTOGRAPHIC_CALL.test(e.fn),
        details: detail ? [detail] : undefined,
      })
    }
  }
  return [...by.values()]
}
