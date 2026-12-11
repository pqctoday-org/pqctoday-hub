// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState } from 'react'
import { mnemonicToSeedSync } from '@scure/bip39'
import { bytesToHex } from '@noble/hashes/utils.js'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import { deriveErc8517, type Erc8517Role } from '../utils/erc8517'

// The public test mnemonic and passphrase of ERC-8517 test cases 0 to 3.
const TEST_MNEMONIC =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
const TEST_PASSPHRASE = 'TREZOR'

// Published account seeds for the test mnemonic, keyed by path.
const PUBLISHED: Record<string, { testCase: number; accountSeed: string }> = {
  'm/5326/3600/1/0/0': {
    testCase: 0,
    accountSeed: '78897286a417216b2c8fed7023496767bff03e25ce194c3c8123ab1a93feaed1',
  },
  'm/5326/3600/1/0/1': {
    testCase: 1,
    accountSeed: '6f2f82f43e691d722ec3b2c3c6acd4e27e171089c32147e5b9287d18be9c34c1',
  },
  'm/5326/3600/1/1/0': {
    testCase: 2,
    accountSeed: 'c7e588290de2bacb01c12a2fdab2e5cb7d92d3eaa0ca7dd4964cc5dadc0004c6',
  },
  'm/5326/3600/560048/0/0': {
    testCase: 3,
    accountSeed: '0c605f1757ec93579bd21b36fc405485831805b12c83f7192a6d8e2e2288f029',
  },
}

interface Result {
  path: string
  accountSeed: string
  xmssSeed: string
  vrfSeed: string | null
  published: { testCase: number; matches: boolean } | null
}

const isIndex = (text: string, min: number) =>
  /^\d+$/.test(text) && Number(text) >= min && Number(text) < 0x80000000

export function Erc8517SeedCheck() {
  const chainId = useId()
  const accountId = useId()
  const [chainText, setChainText] = useState('1')
  const [accountText, setAccountText] = useState('0')
  const [role, setRole] = useState<Erc8517Role>('validator')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const valid = isIndex(chainText, 1) && isIndex(accountText, 0)

  const reset = () => {
    setResult(null)
    setError('')
  }

  const derive = () => {
    if (!valid) return
    reset()
    try {
      const seed = mnemonicToSeedSync(TEST_MNEMONIC, TEST_PASSPHRASE)
      const r = deriveErc8517(seed, Number(chainText), role, Number(accountText))
      const accountSeed = bytesToHex(r.accountSeed)

      const known = PUBLISHED[r.path]
      setResult({
        path: r.path,
        accountSeed,
        xmssSeed: bytesToHex(r.xmssSeed),
        vrfSeed: r.vrfSeed ? bytesToHex(r.vrfSeed) : null,
        published: known
          ? { testCase: known.testCase, matches: known.accountSeed === accountSeed }
          : null,
      })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The derivation could not finish.')
    }
  }

  return (
    <div className="glass-panel mb-4 p-4">
      <Expander
        title="Post-quantum validator seeds from the same mnemonic (ERC-8517, Draft)"
        className="border-b-0"
      >
        <div className="mt-3 space-y-3">
          <p className="text-sm text-muted-foreground">
            ERC-8517 is a draft Ethereum standard, created on 24 November 2026, that derives the
            post-quantum seeds of an Ethereum validator or builder from a BIP-39 mnemonic. It reuses
            the hardened child step of SLIP-0010, the same step this flow uses for Solana, but
            starts the tree with its own master-key string, &ldquo;Ethereum PQ seed&rdquo;, instead
            of &ldquo;ed25519 seed&rdquo;, so its keys never collide with any SLIP-0010 wallet tree
            of the same seed. Every level of its path m/5326/3600/chain ID/role/account is hardened.
          </p>
          <p className="text-sm text-muted-foreground">
            The key at that path is the account seed. Two 32-byte seeds are then expanded from it
            with HKDF-Expand (RFC 5869, SHA-256): one for the validator&apos;s leanXMSS signing key
            and one for its verifiable random function (VRF) tree. Builders have no VRF tree. The
            draft covers validator and builder keys only: it does not derive ML-DSA, Falcon or
            SLH-DSA keys for user wallets.
          </p>
          <p className="text-xs text-muted-foreground">
            Two limits the draft states: post-quantum security is bounded by the mnemonic&apos;s
            entropy, so a 24-word mnemonic keeps about 128 bits against Grover&apos;s algorithm and
            a 12-word one about 64 bits; and the seed does not record which one-time leaves a
            leanXMSS key has already signed with, so restoring from the mnemonic alone is not enough
            to sign safely. This sample uses the public test mnemonic of the ERC with the passphrase
            &ldquo;TREZOR&rdquo;, never your own.
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor={chainId} className="mb-1 block text-sm font-medium">
                Chain ID (1 = mainnet, 560048 = Hoodi)
              </label>
              <Input
                id={chainId}
                inputMode="numeric"
                value={chainText}
                aria-invalid={!isIndex(chainText, 1)}
                onChange={(event) => {
                  setChainText(event.target.value)
                  reset()
                }}
              />
            </div>
            <div>
              <label htmlFor={accountId} className="mb-1 block text-sm font-medium">
                Account index
              </label>
              <Input
                id={accountId}
                inputMode="numeric"
                value={accountText}
                aria-invalid={!isIndex(accountText, 0)}
                onChange={(event) => {
                  setAccountText(event.target.value)
                  reset()
                }}
              />
            </div>
            <div role="group" aria-label="Role" className="flex gap-2">
              {(['validator', 'builder'] as const).map((r) => (
                <Button
                  key={r}
                  type="button"
                  variant={role === r ? 'default' : 'outline'}
                  aria-pressed={role === r}
                  onClick={() => {
                    setRole(r)
                    reset()
                  }}
                >
                  {r === 'validator' ? 'Validator' : 'Builder'}
                </Button>
              ))}
            </div>
            <Button type="button" disabled={!valid} onClick={derive}>
              Derive seeds
            </Button>
          </div>
          {!valid && (
            <p className="text-sm text-status-error">
              Enter a chain ID from 1 and an account from 0, both below 2,147,483,648.
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          {result && (
            <div role="status" className="space-y-2 rounded-lg border border-border p-3 text-sm">
              {result.published && (
                <p className="font-semibold">
                  {result.published.matches
                    ? `Account seed matches published test case ${result.published.testCase}`
                    : `Account seed does not match published test case ${result.published.testCase}`}
                </p>
              )}
              <p>Path {result.path} · JavaScript (@noble/hashes)</p>
              <dl className="space-y-1">
                <dt>Account seed</dt>
                <dd className="break-all font-mono text-xs">{result.accountSeed}</dd>
                <dt>leanXMSS seed</dt>
                <dd className="break-all font-mono text-xs">{result.xmssSeed}</dd>
                <dt>VRF seed</dt>
                <dd className="break-all font-mono text-xs">
                  {result.vrfSeed ?? 'none: builders have no VRF tree'}
                </dd>
              </dl>
            </div>
          )}
          <a
            href="https://eips.ethereum.org/EIPS/eip-8517"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary underline"
          >
            ERC-8517 (Draft)
          </a>
        </div>
      </Expander>
    </div>
  )
}
