/**
 * Pipeline code generation.
 *
 * Emits one Python script driving the bundled `p11` package (PKCS#11 v3.2, negotiated
 * through C_GetInterface), so ML-KEM encapsulate/decapsulate are real C_EncapsulateKey /
 * C_DecapsulateKey calls on the pipeline's own keys.
 *
 * The single rule that makes this safe: **no user-supplied string ever reaches the
 * generated source unquoted.** Every value goes through `render()`, which either emits a
 * Python literal via `pyStr`/`pyBytes` or an identifier derived from a step id. The
 * previous generator interpolated free-text config directly into expressions, so a
 * default value of `'ciphertext.bin || KEM ct'` became a SyntaxError and shipped that way.
 *
 * Steps address each other by id, never by prose:
 *   result_<id>          the step's data output
 *   pub_<id> / priv_<id> its keypair handles
 *   key_<id>             its secret-key handle
 *   pipeline_input       the pipeline-level input
 */
import { PRIMITIVES, mechName, type Op, type PrimSpec } from './pipelinePrimitives'

/** Tells the regression harness this module takes typed params, not legacy config strings. */
export const SUPPORTS_TYPED_PARAMS = true

export const PIPELINE_INPUT_ID = '__input__'
export const DEFAULT_PIPELINE_INPUT = 'pqctoday sandbox payload'

export type ParamValue =
  | { bind: 'literal'; value: string }
  | { bind: 'bytes'; value: string }
  /** Hex-encoded bytes — an ACVP known-answer test's own fixed key/
   *  ciphertext material, verbatim from the vector. Distinct from
   *  'bytes' (a UTF-8 text literal): this is `bytes.fromhex(value)`, not
   *  `value.encode()`. */
  | { bind: 'hex'; value: string }
  | { bind: 'ref'; step: string }
  | { bind: 'key'; step: string; part: 'pub' | 'priv' | 'secret' }

export type StepStatus = 'idle' | 'running' | 'ok' | 'error' | 'skipped'

/** A single named byte payload Inspect can render (e.g. a signature or a
 *  shared secret) — always real bytes the step's own summary print already
 *  extracted, never a fresh read of a key handle's own value. */
export interface StepDetailField {
  name: string
  hex: string
  bytesLen: number
}

/** Emitted alongside (never instead of) the existing ok/error summary line —
 *  carries the data an opt-in "Inspect" view renders. `tree` is the KMIP
 *  lane's decoded namedResponseTree; the PKCS#11 lane never sets it. */
export type StepDetail =
  | { kind: 'output'; fields: StepDetailField[]; tree?: unknown }
  | { kind: 'error'; excType: string; message: string; traceback: string; tree?: unknown }

export interface StepResult {
  text: string
  status: 'ok' | 'error'
  detail?: StepDetail
}

export interface PipelineStep {
  id: string
  primId: string
  op: Op
  params: Record<string, ParamValue>
  status?: StepStatus
  output?: StepResult | null
}

export interface EmitOptions {
  /** The pipeline-level input node's value. */
  input?: string
  /**
   * PKCS#11 slot to open the session on (dev-tabs-pkcs11-kmip plan D6: the
   * Developer tab gets its OWN slot, separate from the rest of the HSM
   * playground's shared token). Hub-specific: the sandbox's real p11
   * package always targets `avail[0]` (its container has exactly one HSM
   * state, no sibling browser tabs sharing an engine instance) — omitting
   * this falls back to that same behavior for parity with the sandbox's
   * emitted code. Passing a slot changes ONE line of the emitted script
   * (`open_session(slot=N, pin=...)` instead of `open_session(pin=...)`);
   * every other line, including the p11 API surface itself, is identical.
   */
  slot?: number
}

/* ── identifiers ─────────────────────────────────────────────────────────────── */

const sym = (id: string) => id.replace(/[^A-Za-z0-9_]/g, '_')
const resultVar = (id: string) =>
  id === PIPELINE_INPUT_ID ? 'pipeline_input' : `result_${sym(id)}`
const pubVar = (id: string) => `pub_${sym(id)}`
const privVar = (id: string) => `priv_${sym(id)}`
const secretVar = (id: string) => `key_${sym(id)}`

/** Python single-quoted string literal. The only path by which user text becomes source. */
const pyStr = (s: string) =>
  `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r')}'`

const pyBytes = (s: string) => `b${pyStr(s)}`
const pyBytesFromHex = (hex: string) => `bytes.fromhex(${pyStr(hex)})`

function render(pv: ParamValue | undefined, fallback = 'None'): string {
  if (!pv) return fallback
  switch (pv.bind) {
    case 'literal':
      return pyStr(pv.value)
    case 'bytes':
      return pyBytes(pv.value)
    case 'hex':
      return pyBytesFromHex(pv.value)
    case 'ref':
      return resultVar(pv.step)
    case 'key':
      return pv.part === 'pub'
        ? pubVar(pv.step)
        : pv.part === 'priv'
          ? privVar(pv.step)
          : secretVar(pv.step)
  }
}

/* ── per-op emission ─────────────────────────────────────────────────────────── */

/** `p11.CKM_ML_DSA`, not `0x1d` — the generated script is read as much as it is run. */
const mechConst = (n: number) => `p11.${mechName(n)}`

function emitGenerate(step: PipelineStep, spec: PrimSpec): string[] {
  const kg = spec.keygen
  if (!kg) return [`raise RuntimeError(${pyStr(`${spec.label} has no key generation`)})`]
  const pub = pubVar(step.id),
    priv = privVar(step.id),
    key = secretVar(step.id)
  const L = pyStr(spec.label)

  // token=True: these keys need to survive past the generating session
  // closing (s.logout() at the end of this very script) so the Developer
  // tab's own Key inspector — a real PKCS#11 attribute query, not a
  // reconstruction — can still find them afterward. Scoped to the
  // Developer tab's own isolated DevSequences slot (devSlot.ts); nothing
  // else on the token shares it.
  switch (kg.kind) {
    case 'ml-dsa':
      return [
        `${pub}, ${priv} = s.generate_ml_dsa(p11.${kg.paramSetName}, token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'ml-kem':
      return [
        `${pub}, ${priv} = s.generate_ml_kem(p11.${kg.paramSetName}, token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'slh-dsa':
      return [
        `${pub}, ${priv} = s.generate_slh_dsa(p11.${kg.paramSetName}, token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'hss':
      // Stateful: the token tracks CKA_HSS_KEYS_REMAINING and the key is spent when it hits 0.
      return [
        `# CKA_HSS_KEYS_REMAINING decrements on every signature (PKCS#11 v3.2 §6.65)`,
        `${pub}, ${priv} = s.generate_hss(p11.${kg.lmsName}, p11.${kg.lmotsName}, token=True)`,
        `print('%s keypair · pub=%d priv=%d · %d signatures available'`,
        `      % (${L}, ${pub}, ${priv}, s.hss_keys_remaining(${priv})))`,
      ]
    case 'rsa':
      return [
        `${pub}, ${priv} = s.generate_rsa(${kg.bits}, token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'ec-p256':
      return [
        `${pub}, ${priv} = s.generate_ec_p256(token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'ec-p384':
      return [
        `${pub}, ${priv} = s.generate_ec_p384(token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'ed25519':
      return [
        `${pub}, ${priv} = s.generate_ed25519(token=True)`,
        `print('%s keypair · pub=%d priv=%d' % (${L}, ${pub}, ${priv}))`,
      ]
    case 'aes256':
      return [
        `${key} = s.generate_aes256(token=True)`,
        `print('%s key · handle=%d' % (${L}, ${key}))`,
      ]
  }
}

/** RSA-PSS and RSA-OAEP need a CK_MECHANISM parameter; everything else passes None. */
function mechParam(primId: string, op: Op): string {
  if (primId === 'rsa-pss' && (op === 'sign' || op === 'verify')) return ', s.pss_params()'
  if (primId === 'rsa-oaep' && (op === 'encrypt' || op === 'decrypt')) return ', s.oaep_params()'
  return ''
}

function emitOp(step: PipelineStep, spec: PrimSpec): string[] {
  const p = step.params
  const L = pyStr(spec.label)
  const out = resultVar(step.id)
  const mech = spec.ops[step.op]?.mech
  const m = mech === undefined ? 'None' : mechConst(mech)
  // Context-string signature schemes (CKM_SLH_DSA — PKCS#11 v3.2's
  // CK_SIGN_ADDITIONAL_CONTEXT) build their parameter the same explicit,
  // named-struct-builder way HKDF's derive() does above, rather than through
  // mechParam()'s fixed-default snippets (pss_params()/oaep_params() below):
  // the context bytes are per-step vector data, not a static default. `p.context`
  // is deliberately NOT part of OpSpec.requires (pipelinePrimitives.ts) — no
  // visual-builder UI slot exists for it yet, only ACVP templates set it.
  const contextExtra = p.context ? `, s.sign_context_params(context=${render(p.context)})` : ''
  const extra = contextExtra || mechParam(step.primId, step.op)

  switch (step.op) {
    case 'generate':
      return emitGenerate(step, spec)

    case 'sign': {
      const lines = [
        `${out} = s.sign(${render(p.privKey)}, ${render(p.input, 'pipeline_input')}, ${m}${extra})`,
      ]
      if (spec.stateful) {
        lines.push(
          `print('%s signature · %d B · %d signatures remaining'`,
          `      % (${L}, len(${out}), s.hss_keys_remaining(${render(p.privKey)})))`
        )
      } else {
        lines.push(`print('%s signature · %d B' % (${L}, len(${out})))`)
      }
      return lines
    }

    case 'verify':
      return [
        `${out} = s.verify(${render(p.pubKey)}, ${render(p.input, 'pipeline_input')}, ` +
          `${render(p.signature)}, ${m}${extra})`,
        `print('%s verify · %s' % (${L}, 'PASS' if ${out} else 'FAIL'))`,
      ]

    case 'encapsulate':
      return [
        `${out}, ${secretVar(step.id)} = s.encapsulate(${render(p.pubKey)})`,
        `print('%s encapsulate · ct=%d B secret=%d B'`,
        `      % (${L}, len(${out}), len(s.value(${secretVar(step.id)}))))`,
      ]

    case 'decapsulate': {
      const lines = [
        `${secretVar(step.id)} = s.decapsulate(${render(p.privKey)}, ${render(p.ciphertext)})`,
        `${out} = s.value(${secretVar(step.id)})`,
      ]
      // A fixed (hex-bound) ciphertext — an ACVP vector's own, not a
      // prior encapsulate step's — has no earlier secret to self-compare
      // against; refStep's PIPELINE_INPUT_ID fallback would reference a
      // secretVar that was never assigned. An 'assert' step (if the
      // template has one) does the real comparison instead.
      if (p.ciphertext?.bind === 'hex') {
        lines.push(`print('%s decapsulate · secret=%d B' % (${L}, len(${out})))`)
      } else {
        lines.push(
          `print('%s decapsulate · secret=%d B match=%s'`,
          `      % (${L}, len(${out}), ${out} == s.value(${secretVar(refStep(p.ciphertext))})))`
        )
      }
      return lines
    }

    case 'derive': {
      // HKDF (PKCS#11 v3.2 §6.62): the parameter struct is built as its own
      // statement via s.hkdf_params(...), then passed into the SAME generic
      // derive_key() every other 'derive'/keygen-adjacent call in this file
      // uses — deliberately not one opaque s.hkdf(...) convenience call, so
      // the generated script shows the real CK_HKDF_PARAMS construction a
      // PKCS#11 v3.2 caller actually has to do (see hkdf_params' own
      // docstring for the byte layout this mirrors).
      if (step.primId === 'hkdf') {
        // okmLen is template/config, not user-escaped text — read the raw
        // literal value directly (same pattern emitOp's 'import' case
        // already uses for keyPart below), not through render()/pyStr().
        const okmLen = p.length?.bind === 'literal' ? parseInt(p.length.value, 10) || 32 : 32
        const paramVar = `hkdf_params_${sym(step.id)}`
        const tplVar = `derive_tpl_${sym(step.id)}`
        const key = secretVar(step.id)
        return [
          `# CKM_SHA256 as the HKDF PRF (PKCS#11 v3.2 §6.62's own hashAlg field)`,
          `${paramVar} = s.hkdf_params(p11.CKM_SHA256, salt=${render(p.salt, 'None')}, info=${render(p.info, 'None')})`,
          `${tplVar} = [`,
          `    (p11.CKA_CLASS, p11.CKO_SECRET_KEY),`,
          `    (p11.CKA_KEY_TYPE, p11.CKK_GENERIC_SECRET),`,
          `    (p11.CKA_TOKEN, False),`,
          `    (p11.CKA_SENSITIVE, False),`,
          `    (p11.CKA_EXTRACTABLE, True),`,
          `    (p11.CKA_VALUE_LEN, ${okmLen}),`,
          `]`,
          `${key} = s.derive_key(${render(p.baseKey)}, ${m}, ${tplVar}, parameter=${paramVar})`,
          `${out} = s.value(${key})`,
          `print('%s derive · secret=%d B' % (${L}, len(${out})))`,
        ]
      }
      return [
        `# ${mechName(mech ?? 0)} with CKD_NULL — key agreement, not encapsulation`,
        `${secretVar(step.id)} = s.ecdh_derive(${render(p.privKey)}, s.ec_point(${render(p.peer)}))`,
        `${out} = s.value(${secretVar(step.id)})`,
        `print('%s derive · secret=%d B' % (${L}, len(${out})))`,
      ]
    }

    case 'encrypt': {
      if (step.primId === 'aes-256-gcm') {
        return [
          `iv_${sym(step.id)} = os.urandom(12)`,
          `${out} = s.encrypt_gcm(${render(p.key)}, ${render(p.input, 'pipeline_input')}, iv_${sym(step.id)})`,
          `print('%s ciphertext · %d B' % (${L}, len(${out})))`,
        ]
      }
      if (step.primId === 'aes-256-cbc') {
        return [
          `iv_${sym(step.id)} = os.urandom(16)`,
          `${out} = s.encrypt(${render(p.key)}, ${m}, ${render(p.input, 'pipeline_input')}, iv_${sym(step.id)})`,
          `print('%s ciphertext · %d B' % (${L}, len(${out})))`,
        ]
      }
      return [
        `${out} = s.encrypt(${render(p.pubKey)}, ${m}, ${render(p.input, 'pipeline_input')}${extra})`,
        `print('%s ciphertext · %d B' % (${L}, len(${out})))`,
      ]
    }

    case 'decrypt': {
      const src = p.input?.bind === 'ref' ? p.input.step : null
      if (step.primId === 'aes-256-gcm') {
        return [
          `${out} = s.decrypt_gcm(${render(p.key)}, ${render(p.input)}, iv_${src ? sym(src) : 'MISSING'})`,
          `print('%s plaintext · %d B match=%s' % (${L}, len(${out}), ${out} == pipeline_input))`,
        ]
      }
      if (step.primId === 'aes-256-cbc') {
        // A fixed (hex-bound) IV — an ACVP vector's own, not a prior
        // encrypt step's — has no earlier iv_<id> variable to reference
        // (same reasoning as decapsulate's hex-ciphertext case above), so
        // it's its own bound param instead of inheriting a sibling step's IV.
        const iv = p.iv?.bind === 'ref' ? `iv_${sym(src ?? '')}` : render(p.iv)
        return [
          `${out} = s.decrypt(${render(p.key)}, ${m}, ${render(p.input)}, ${iv})`,
          `print('%s plaintext · %d B' % (${L}, len(${out})))`,
        ]
      }
      return [
        `${out} = s.decrypt(${render(p.privKey)}, ${m}, ${render(p.input)}${extra})`,
        `print('%s plaintext · %d B match=%s' % (${L}, len(${out}), ${out} == pipeline_input))`,
      ]
    }

    case 'import': {
      // ACVP known-answer test: import the vector's own fixed key material
      // via real C_CreateObject (PKCS#11 v3.2 §4.1.1), not
      // C_GenerateKeyPair — the only way a KAT's expected output is even
      // reachable, since a freshly generated key is random. requires.
      // keyMaterial's kind is 'label' at the type level (see
      // pipelinePrimitives.ts's comment); the codegen here is what actually
      // treats the value as hex.
      //
      // `keyPart` ('pub' | 'priv', default 'priv') picks which half of the
      // keypair this step imports — a decapsulate-direction KAT (ML-KEM)
      // needs the vector's private key, a verify-direction KAT (ML-DSA
      // sigVer) needs its public key instead. Deliberately NOT part of
      // OpSpec.requires (pipelinePrimitives.ts): every existing/future
      // caller that doesn't set it keeps importing a private key exactly as
      // before, with zero UI/validation footprint for this one internal
      // switch.
      const material = render(p.keyMaterial)

      // AES secret-key import (CKK_AES) — the Symmetric/AEAD ACVP KAT below
      // decrypts a fixed ciphertext under the vector's own fixed key, which
      // C_GenerateKeyPair/C_GenerateKey can never reproduce (a fresh key is
      // always random). No PARAMETER_SET, no keypair — a single secret key.
      if (step.primId === 'aes-256-cbc' || step.primId === 'aes-256-gcm') {
        const key = secretVar(step.id)
        return [
          `secret_template_${sym(step.id)} = [`,
          `    (p11.CKA_CLASS, p11.CKO_SECRET_KEY),`,
          `    (p11.CKA_KEY_TYPE, p11.CKK_AES),`,
          `    (p11.CKA_VALUE, ${material}),`,
          `    (p11.CKA_ENCRYPT, True),`,
          `    (p11.CKA_DECRYPT, True),`,
          `    (p11.CKA_TOKEN, True),`,
          `]`,
          `${key} = s.create_object(secret_template_${sym(step.id)})`,
          `print('%s imported · key=%d' % (${L}, ${key}))`,
        ]
      }

      // HKDF base key (IKM) import — CKK_GENERIC_SECRET, CKA_DERIVE only
      // (no CKA_SIGN/CKA_ENCRYPT — this key's only legal use is C_DeriveKey).
      if (step.primId === 'hkdf') {
        const key = secretVar(step.id)
        return [
          `secret_template_${sym(step.id)} = [`,
          `    (p11.CKA_CLASS, p11.CKO_SECRET_KEY),`,
          `    (p11.CKA_KEY_TYPE, p11.CKK_GENERIC_SECRET),`,
          `    (p11.CKA_VALUE, ${material}),`,
          `    (p11.CKA_DERIVE, True),`,
          `    (p11.CKA_TOKEN, True),`,
          `]`,
          `${key} = s.create_object(secret_template_${sym(step.id)})`,
          `print('%s imported (IKM) · key=%d' % (${L}, ${key}))`,
        ]
      }

      const kg = spec.keygen

      // EC public-key import (P-384 sigVer KAT) — CKA_EC_PARAMS + CKA_EC_POINT,
      // not CKA_PARAMETER_SET (that shape is ML-DSA/ML-KEM/SLH-DSA's, below).
      // `material` is the vector's qx/qy, already DER-OCTET-STRING-wrapped by
      // the template (see pipelineTemplates.ts) — building that DER wrapping
      // here would need a general DER-length encoder for a single call site.
      if (kg && kg.kind === 'ec-p384') {
        const pub = pubVar(step.id)
        return [
          `pub_template_${sym(step.id)} = [`,
          `    (p11.CKA_CLASS, p11.CKO_PUBLIC_KEY),`,
          `    (p11.CKA_KEY_TYPE, p11.CKK_EC),`,
          `    (p11.CKA_EC_PARAMS, p11.EC_P384_OID),`,
          `    (p11.CKA_VERIFY, True),`,
          `    (p11.CKA_EC_POINT, ${material}),`,
          `    (p11.CKA_TOKEN, True),`,
          `]`,
          `${pub} = s.create_object(pub_template_${sym(step.id)})`,
          `print('%s imported (public) · pub=%d' % (${L}, ${pub}))`,
        ]
      }

      if (!kg || (kg.kind !== 'ml-kem' && kg.kind !== 'ml-dsa' && kg.kind !== 'slh-dsa')) {
        return [
          `raise RuntimeError(${pyStr(`${spec.label} import is only wired for ML-KEM/ML-DSA/SLH-DSA/AES/HKDF/EC-P384`)})`,
        ]
      }
      const ckkName =
        kg.kind === 'ml-kem' ? 'CKK_ML_KEM' : kg.kind === 'ml-dsa' ? 'CKK_ML_DSA' : 'CKK_SLH_DSA'
      const keyPart = p.keyPart?.bind === 'literal' && p.keyPart.value === 'pub' ? 'pub' : 'priv'

      if (keyPart === 'pub') {
        const pub = pubVar(step.id)
        return [
          `pub_template_${sym(step.id)} = [`,
          `    (p11.CKA_CLASS, p11.CKO_PUBLIC_KEY),`,
          `    (p11.CKA_KEY_TYPE, p11.${ckkName}),`,
          `    (p11.CKA_VERIFY, True),`,
          `    (p11.CKA_PARAMETER_SET, p11.${kg.paramSetName}),`,
          `    (p11.CKA_VALUE, ${material}),`,
          `    (p11.CKA_TOKEN, True),`,
          `]`,
          `${pub} = s.create_object(pub_template_${sym(step.id)})`,
          `print('%s imported (public) · pub=%d' % (${L}, ${pub}))`,
        ]
      }
      const priv = privVar(step.id)
      const usageAttr = kg.kind === 'ml-kem' ? 'CKA_DECAPSULATE' : 'CKA_SIGN'
      return [
        `priv_template_${sym(step.id)} = [`,
        `    (p11.CKA_CLASS, p11.CKO_PRIVATE_KEY),`,
        `    (p11.CKA_KEY_TYPE, p11.${ckkName}),`,
        `    (p11.${usageAttr}, True),`,
        `    (p11.CKA_PARAMETER_SET, p11.${kg.paramSetName}),`,
        `    (p11.CKA_VALUE, ${material}),`,
        `    (p11.CKA_TOKEN, True),`,
        `]`,
        `${priv} = s.create_object(priv_template_${sym(step.id)})`,
        `print('%s imported · priv=%d' % (${L}, ${priv}))`,
      ]
    }

    case 'assert': {
      const label = p.label?.bind === 'literal' ? p.label.value : 'ACVP known-answer check'
      // 'assert-verified' (pipelinePrimitives.ts): the vector's own
      // signature must verify by construction — no expected byte string to
      // compare, just the prior `verify` step's boolean result.
      if (p.verified) {
        return [
          `if not ${render(p.verified)}: raise RuntimeError(${pyStr(`ACVP KAT MISMATCH — ${label}: verify returned False`)})`,
          `print(${pyStr(`  ACVP KAT MATCH: ${label}`)})`,
        ]
      }
      // 'assert-bytes-equal': `actual` is already plain bytes (a digest or
      // decrypt result) — compared directly, no s.value() key-handle read.
      if (p.actual) {
        const actual = render(p.actual)
        const expected = p.expected?.bind === 'hex' ? p.expected.value.toLowerCase() : ''
        return [
          `_actual = (${actual}).hex()`,
          `_expected = ${pyStr(expected)}`,
          `if _actual != _expected: raise RuntimeError(f'ACVP KAT MISMATCH — expected {_expected[:32]}..., got {_actual[:32]}...')`,
          `print(${pyStr(`  ACVP KAT MATCH: ${label}`)})`,
        ]
      }
      // 'assert-equals': `secret` is a key handle (ML-KEM decapsulate's own
      // shared-secret object) — read via s.value() first.
      const secret = render(p.secret)
      const expected = p.expected?.bind === 'hex' ? p.expected.value.toLowerCase() : ''
      return [
        `_actual = s.value(${secret}).hex()`,
        `_expected = ${pyStr(expected)}`,
        `if _actual != _expected: raise RuntimeError(f'ACVP KAT MISMATCH — expected {_expected[:32]}..., got {_actual[:32]}...')`,
        `print(${pyStr(`  ACVP KAT MATCH: ${label}`)})`,
      ]
    }

    case 'digest':
      return [
        `${out} = s.digest(${m}, ${render(p.input, 'pipeline_input')})`,
        `print('%s · %s' % (${L}, ${out}.hex()[:32]))`,
      ]
  }
}

/** The step a ciphertext binding came from, so decapsulate can compare both secrets. */
function refStep(pv: ParamValue | undefined): string {
  return pv && pv.bind === 'ref' ? pv.step : PIPELINE_INPUT_ID
}

/**
 * Python dict-literal fragments for the ###STEP <id> detail### line's
 * 'fields' array — one per real byte payload this op's own summary print
 * (emitOp above) already extracted via s.value()/a direct return. Never a
 * fresh CKA_VALUE read of a key handle itself — generate/import/assert/
 * verify contribute nothing beyond what the summary already shows.
 */
function detailFields(step: PipelineStep): string[] {
  const out = resultVar(step.id)
  const secret = secretVar(step.id)
  const field = (name: string, expr: string) =>
    `{'name': ${pyStr(name)}, 'hex': (${expr}).hex(), 'bytesLen': len(${expr})}`

  switch (step.op) {
    case 'sign':
      return [field('signature', out)]
    case 'encapsulate':
      return [field('ciphertext', out), field('shared secret', `s.value(${secret})`)]
    case 'decapsulate':
    case 'derive':
      return [field('shared secret', out)]
    case 'encrypt':
      return [field('ciphertext', out)]
    case 'decrypt':
      return [field('plaintext', out)]
    case 'digest':
      return [field('digest', out)]
    case 'generate':
    case 'import':
    case 'assert':
    case 'verify':
      return []
  }
}

/* ── whole-pipeline emission ─────────────────────────────────────────────────── */

/** The delimiter comment `emitPipeline` writes ahead of every step — kept as its own
 *  function so `tryParsePipelineFromEditedCode` below never has to duplicate the exact
 *  format it needs to recognize. */
function emitStepMarker(step: PipelineStep, spec: PrimSpec | undefined): string {
  return `        # ── ${step.id} · ${spec?.label ?? step.primId} · ${step.op} ──`
}

/**
 * Everything for one step AFTER its marker comment: the try/except wrapper plus
 * whatever `emitOp` produces. Factored out of `emitPipeline`'s loop so
 * `tryParsePipelineFromEditedCode` can regenerate the exact same text — with a
 * step's literal/bytes params swapped for unique placeholder tokens — and use it as
 * a matching template against edited code, rather than re-deriving this shape by
 * hand and risking the two falling out of sync.
 */
function emitStepBody(step: PipelineStep, spec: PrimSpec | undefined): string[] {
  const lines: string[] = ['        try:']
  const supported = !!spec && !!spec.ops[step.op]
  if (!supported) {
    lines.push(
      `            raise RuntimeError(${pyStr(`${step.primId} does not support ${step.op}`)})`
    )
  } else {
    for (const l of emitOp(step, spec)) lines.push(`            ${l}`)
  }
  const fields = supported ? detailFields(step) : []
  lines.push(
    `            print('###STEP ${step.id} detail### ' + json.dumps({'kind': 'output', 'fields': [${fields.join(', ')}]}))`
  )
  lines.push(`            print('###STEP ${step.id} ok###')`)
  lines.push('        except Exception as _e:')
  lines.push(
    `            print('###STEP ${step.id} detail### ' + json.dumps({'kind': 'error', 'excType': type(_e).__name__, 'message': str(_e), 'traceback': traceback.format_exc()}))`
  )
  lines.push(`            print('###STEP ${step.id} error### %s: %s' % (type(_e).__name__, _e))`)
  lines.push('            raise')
  lines.push('')
  return lines
}

export function emitPipeline(steps: PipelineStep[], opts: EmitOptions = {}): string {
  const input = opts.input ?? DEFAULT_PIPELINE_INPUT
  const lines: string[] = [
    '"""Generated by the pqctoday sandbox pipeline builder.',
    '',
    'Runs against the softhsmv3 token through the bundled p11 package, which negotiates',
    'the PKCS#11 v3.2 interface with C_GetInterface. Keys are created as TOKEN objects',
    '(token=True below), so they survive this session closing.',
    '',
    "s.sign()/s.generate_*()/etc. are p11's own convenience API (the same public",
    'surface as pqctoday-sandbox/samples/py/p11, which runs this exact script against',
    'a real libsofthsmv3.so) — not literal PKCS#11 C_* function names. Each one really',
    'does issue the real calls underneath (s.sign() -> C_SignInit/C_Sign,',
    's.generate_ml_dsa() -> C_GenerateKeyPair, ...) — See this run in the PKCS#11',
    'calls panel (Show PKCS#11 calls) for the literal C_* call trace.',
    '"""',
    'import os',
    'import json',
    'import traceback',
    'import p11',
    'from p11 import Module',
    '',
    `PIN = os.environ.get('PKCS11_PIN', '1234')`,
    `pipeline_input = ${pyBytes(input)}`,
    '',
    'with Module() as hsm:',
    `    print('PKCS#11 interface · v%d.%d' % hsm.interface_version)`,
    opts.slot != null
      ? `    s = hsm.open_session(slot=${opts.slot}, pin=PIN)`
      : '    s = hsm.open_session(pin=PIN)',
    '    try:',
  ]

  if (!steps.length) {
    lines.push('        pass  # empty pipeline')
  }

  for (const step of steps) {
    const spec = PRIMITIVES[step.primId]
    lines.push(emitStepMarker(step, spec))
    lines.push(...emitStepBody(step, spec))
  }

  lines.push('    finally:')
  lines.push('        s.logout()')
  lines.push('        s.close()')
  return lines.join('\n')
}

/** Back-compat alias — the page imported `generatePython` before the rewrite. */
export const generatePython = emitPipeline

/* ── reverse-parse: edited Code-tab text → pipeline steps (Change 3) ────────────
 *
 * The inverse of emitPipeline, scoped deliberately narrowly: it recognizes exactly
 * three kinds of edit — a literal/bytes param's rendered value changed, a step's
 * whole marker+body block removed, or the surviving blocks reordered — and refuses
 * (with a specific, named reason) anything else, including a genuinely new step or
 * any change to a ref/key-bound identifier or the surrounding code shape. It never
 * attempts general Python parsing: recognition works by regenerating exactly what
 * `emitStepBody` would still produce for the original step with its literal/bytes
 * params swapped for placeholder tokens, then matching that as a template against
 * the edited text.
 */

export interface ParseSuccess {
  ok: true
  steps: PipelineStep[]
}
export interface ParseFailure {
  ok: false
  reason: string
}
export type ParseResult = ParseSuccess | ParseFailure

/** Matches emitStepMarker's own format, tolerant of the label/op text after the id
 *  (which isn't part of the id and is never compared) — id is whatever sits between
 *  the opening "── " and the first " · ". */
const STEP_MARKER_LINE_RE = /^[ \t]*#[ \t]*──[ \t]*([^\s·]+)[ \t]*·/

/** emitPipeline's fixed closer, written after the LAST step's block — with no
 *  marker following it to bound that step's body, it has to be recognized and
 *  stripped explicitly so it is never mistaken for part of the last step's own
 *  edited text. */
const TRAILING_BOILERPLATE = ['    finally:', '        s.logout()', '        s.close()']

function stripTrailingBoilerplate(bodyLines: string[]): string[] {
  let end = bodyLines.length
  while (end > 0 && bodyLines[end - 1].trim() === '') end--
  const n = TRAILING_BOILERPLATE.length
  if (end < n) return bodyLines
  const tail = bodyLines.slice(end - n, end).map((l) => l.trimEnd())
  if (tail.every((l, i) => l === TRAILING_BOILERPLATE[i])) return bodyLines.slice(0, end - n)
  return bodyLines
}

/** Trailing/leading blank lines and trailing per-line whitespace are the only
 *  "insignificant" differences this tolerates — everything else, including
 *  reflowed indentation, is a real difference the pattern match below must catch. */
function normalizeBody(s: string): string {
  return s
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\s+$/, '')
}

function regexEscapeLiteral(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Reverses pyStr's escaping — the inner text of a Python single-quoted literal
 *  (quotes already stripped by the caller). Written as an explicit char scan
 *  rather than chained global replaces, since reversing pyStr's ordered escaping
 *  with regex replaces would need the exact reverse order to stay unambiguous. */
function unpyStr(inner: string): string {
  let out = ''
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i]
    if (c === '\\' && i + 1 < inner.length) {
      const n = inner[i + 1]
      if (n === '\\') {
        out += '\\'
        i++
      } else if (n === "'") {
        out += "'"
        i++
      } else if (n === 'n') {
        out += '\n'
        i++
      } else if (n === 'r') {
        out += '\r'
        i++
      } else {
        out += c
      }
    } else {
      out += c
    }
  }
  return out
}

interface LiteralSlot {
  name: string
  bind: 'literal' | 'bytes'
  token: string
}

/**
 * Regenerates emitStepBody's exact text for `step`, but with every literal/bytes
 * param's value swapped for a unique token first — then turns that into a regex:
 * the fixed surrounding text (identifiers, mechanism constants, control flow) is
 * escaped literally, and each token's rendered quoted form becomes a capture
 * group matching any Python single-quoted literal. A step with no literal/bytes
 * params gets a pattern with no capture groups at all, which makes this the same
 * check as an exact (whitespace-normalized) text comparison for those steps.
 */
function buildStepPattern(
  step: PipelineStep,
  spec: PrimSpec | undefined
): { pattern: RegExp; slots: LiteralSlot[] } {
  const candidates: LiteralSlot[] = []
  const templated: PipelineStep = { ...step, params: { ...step.params } }
  let i = 0
  for (const [name, v] of Object.entries(step.params)) {
    if (v.bind !== 'literal' && v.bind !== 'bytes') continue
    const token = `PQCLITTOKEN${i}`
    candidates.push({ name, bind: v.bind, token })
    templated.params[name] = { bind: v.bind, value: token } as ParamValue
    i++
  }

  const templatedBody = normalizeBody(emitStepBody(templated, spec).join('\n'))

  // Not every literal/bytes-bound param necessarily reaches the emitted text —
  // `generate`'s `keyLabel` is UI-display-only and never rendered by emitOp at
  // all (confirmed by reading emitGenerate directly) — so a candidate whose
  // token never appears must not claim a capture group. The survivors are then
  // ordered by where they actually occur in the text: capture-group numbering
  // in the final regex follows textual left-to-right position, not param
  // object key order, and those can differ.
  const slots = candidates
    .filter((c) => templatedBody.includes(`'${c.token}'`))
    .sort((a, b) => templatedBody.indexOf(`'${a.token}'`) - templatedBody.indexOf(`'${b.token}'`))

  let source = regexEscapeLiteral(templatedBody)
  for (const slot of slots) {
    const marker = `'${slot.token}'`
    source = source.split(marker).join(`'((?:[^'\\\\]|\\\\.)*)'`)
  }
  return { pattern: new RegExp(`^${source}$`), slots }
}

/**
 * Reverse-parses edited Code-tab text back into pipeline steps. See this module's
 * header comment above for the exact scope. `originalSteps` must be the steps the
 * edited code was generated FROM (i.e. what `pipeline` state held when the editor
 * detached) — this never re-derives step identity from anything but ids already
 * present in `originalSteps`.
 */
export function tryParsePipelineFromEditedCode(
  editedCode: string,
  originalSteps: PipelineStep[]
): ParseResult {
  const lines = editedCode.replace(/\r\n/g, '\n').split('\n')
  const markers: { id: string; lineIndex: number }[] = []
  lines.forEach((line, idx) => {
    const m = line.match(STEP_MARKER_LINE_RE)
    if (m) markers.push({ id: m[1], lineIndex: idx })
  })

  const originalById = new Map(originalSteps.map((s) => [s.id, s]))
  const seen = new Set<string>()
  for (const m of markers) {
    if (!originalById.has(m.id)) {
      return {
        ok: false,
        reason: `Step \`${m.id}\` looks new — added steps aren't recognized from code yet. Add it via the Builder, then edit code again.`,
      }
    }
    if (seen.has(m.id)) {
      return {
        ok: false,
        reason: `Step \`${m.id}\` appears more than once in the edited code — can't tell which block is which.`,
      }
    }
    seen.add(m.id)
  }

  const resultSteps: PipelineStep[] = []
  for (let i = 0; i < markers.length; i++) {
    const { id, lineIndex } = markers[i]
    const original = originalById.get(id) as PipelineStep
    const bodyStart = lineIndex + 1
    const isLast = i === markers.length - 1
    let bodyLines = lines.slice(
      bodyStart,
      i + 1 < markers.length ? markers[i + 1].lineIndex : lines.length
    )
    if (isLast) bodyLines = stripTrailingBoilerplate(bodyLines)
    const body = normalizeBody(bodyLines.join('\n'))

    const spec = PRIMITIVES[original.primId]
    const { pattern, slots } = buildStepPattern(original, spec)
    const match = pattern.exec(body)
    if (!match) {
      const label = spec?.label ?? original.primId
      return {
        ok: false,
        reason: `Step \`${id}\` (${label}) has changes beyond its literal inputs — kept as a custom script.`,
      }
    }

    if (slots.length === 0) {
      resultSteps.push(original)
      continue
    }

    let changed = false
    const nextParams = { ...original.params }
    slots.forEach((slot, idx) => {
      const decoded = unpyStr(match[idx + 1])
      const originalValue = (original.params[slot.name] as { value?: string } | undefined)?.value
      if (decoded !== originalValue) {
        changed = true
        nextParams[slot.name] = { bind: slot.bind, value: decoded } as ParamValue
      }
    })
    resultSteps.push(changed ? { ...original, params: nextParams } : original)
  }

  return { ok: true, steps: resultSteps }
}
