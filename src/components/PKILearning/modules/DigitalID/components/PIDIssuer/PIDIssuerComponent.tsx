// SPDX-License-Identifier: AGPL-3.0-only
import React, { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import type { WalletInstance, CryptoKey, VerifiableCredential } from '../../types'
import { useDigitalIDLogs } from '../../hooks/useDigitalIDLogs'
import { createMdoc } from '../../utils/mdoc-utils'
import type { CryptoProvider } from '../../utils/crypto-provider'
import { OpenSSLCryptoProvider } from '../../utils/openssl-crypto-provider'
import { SoftHSMCryptoProvider, isHsmBackedKey } from '../../utils/hsm-crypto-provider'
import { DualCryptoProvider } from '../../utils/dual-crypto-provider'
import { generateX509Certificate } from '../../utils/x509-utils'
import { Loader2, CheckCircle, Smartphone, Lock, UserCheck, CreditCard } from 'lucide-react'
import { MARIA_IDENTITY } from '../../constants'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import type { UseHSMResult, HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'

const PID_LIVE_OPERATIONS = ['C_GenerateKeyPair', 'C_GetAttributeValue', 'C_SignInit', 'C_Sign']

interface PIDIssuerComponentProps {
  wallet: WalletInstance
  hsm: UseHSMResult
  onCredentialIssued: (cred: VerifiableCredential, key: CryptoKey) => void
  onBack: () => void
}

type IssuanceStep = 'DISCOVERY' | 'AUTH' | 'KEY_GEN' | 'ISSUANCE' | 'COMPLETE'

const KeyIcon = (props: React.ComponentProps<'svg'>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </svg>
)

export const PIDIssuerComponent: React.FC<PIDIssuerComponentProps> = ({
  wallet,
  hsm,
  onCredentialIssued,
  onBack,
}) => {
  const [step, setStep] = useState<IssuanceStep>('DISCOVERY')
  const [loading, setLoading] = useState(false)
  const [failure, setFailure] = useState<{ stage: string; message: string } | null>(null)
  const runningRef = useRef(false)
  const stageRef = useRef('Authorization')
  const { logs, opensslLogs, activeLogTab, setActiveLogTab, addLog, addOpenSSLLog } =
    useDigitalIDLogs()

  const handleStart = async () => {
    setFailure(null)
    setStep('AUTH')
    addLog('Starting PID Issuance Flow...')
    addLog('Discovered Issuer: https://pid-provider.gob.es')
  }

  const handleAuth = async () => {
    stageRef.current = 'Authorization'
    addLog('Requesting Authorization Code (OpenID4VCI)...')
    await new Promise((r) => setTimeout(r, 1000)) // Simulate net
    addLog('Authorization Code received. Exchanging for Access Token...')
    await new Promise((r) => setTimeout(r, 500))
    addLog('Access Token acquired.')
    setStep('KEY_GEN')
  }

  const getCryptoProvider = (): CryptoProvider => {
    const ossl = new OpenSSLCryptoProvider()
    if (hsm.isReady && hsm.moduleRef.current && hsm.hSessionRef.current) {
      const hsmProvider = new SoftHSMCryptoProvider(
        hsm.moduleRef.current,
        hsm.hSessionRef.current,
        { addKey: hsm.addKey }
      )
      return new DualCryptoProvider(hsmProvider, ossl)
    }
    return ossl
  }

  const handleKeyGen = async (provider: CryptoProvider): Promise<CryptoKey> => {
    stageRef.current = 'Wallet key generation'
    addLog('Generating secure key pair in Wallet...')

    // Generate Wallet PoP Key
    if (hsm.isReady) {
      hsm.addStepLog("🔑 The Wallet's Proof of Possession (PoP) Key")
    }

    const key = await provider.generateKeyPair('ES256', 'P-256', addOpenSSLLog)
    addLog(`Key Generated: ${key.id} (P-256/ES256)`)

    const nonce = 'nonce-' + Math.random().toString(36).substring(2)
    addLog(`Creating Proof of Possession (PoP) for nonce: ${nonce}`)
    const popPayload = JSON.stringify({
      iss: 'wallet-instance',
      aud: 'https://pid-provider',
      nonce: nonce,
      cnonce: 'generated-cnonce',
    })

    stageRef.current = 'Wallet proof signing'
    const popSig = await provider.signData(key, popPayload, addOpenSSLLog)
    addLog(`PoP Signed: ${popSig.substring(0, 20)}...`)

    setStep('ISSUANCE')
    return key
  }

  const handleIssuance = async (key: CryptoKey, provider: CryptoProvider) => {
    stageRef.current = 'Issuer key generation'
    addLog('Requesting Credential: eu.europa.ec.eudi.pid.1')

    await new Promise((r) => setTimeout(r, 1500)) // Simulate server processing

    // Create attributes from user profile
    const attributes = [
      { name: 'family_name', value: MARIA_IDENTITY.family_name },
      { name: 'given_name', value: MARIA_IDENTITY.given_name },
      { name: 'birth_date', value: wallet.owner.birthDate },
      { name: 'birth_place', value: MARIA_IDENTITY.birth_place },
      { name: 'nationality', value: wallet.owner.nationality },
      // Simplified sample element, not part of the PID data set in Regulation (EU) 2024/2977.
      { name: 'age_over_18', value: true },
      { name: 'issuing_country', value: 'ES' },
    ]

    // Mock Issuer Key
    if (hsm.isReady) {
      hsm.addStepLog('🏛️ The PID Issuer Key')
    }
    const issuerKey = await provider.generateKeyPair('ES256', 'P-256', addOpenSSLLog)

    // EUDI ARF Document Signer Certificate (DSC) representation
    stageRef.current = 'Sample certificate construction'
    const issuerCertPem = await generateX509Certificate(
      issuerKey,
      provider,
      '/CN=Member State PID Issuer DSC/C=EU',
      addOpenSSLLog
    )
    addLog('Document Signer Certificate (X.509 DER) constructed via @peculiar.')
    addOpenSSLLog(issuerCertPem)

    // Create mDoc (EU PID format)
    addLog('Issuer generating mdoc (eu.europa.ec.eudi.pid.1)...')
    stageRef.current = 'Sample credential construction'
    const mDoc = await createMdoc(
      attributes,
      issuerKey,
      key,
      provider,
      'eu.europa.ec.eudi.pid.1',
      addOpenSSLLog
    )

    const credential: VerifiableCredential = {
      id: `pid-${Date.now()}`,
      type: ['VerifiableCredential', 'PersonIdentificationData'],
      issuer: 'Ministerio del Interior (PID Provider)',
      issuanceDate: new Date().toISOString(),
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      credentialSubject: attributes.reduce(
        (acc, curr) => ({ ...acc, [curr.name]: curr.value }),
        {}
      ),
      format: 'mso_mdoc',
      raw: JSON.stringify(mDoc),
    }

    stageRef.current = 'Saving sample credential'
    addLog('Sample credential constructed.')
    onCredentialIssued(credential, key)
    setStep('COMPLETE')
  }

  const runFlow = async () => {
    if (runningRef.current) return
    runningRef.current = true
    setLoading(true)
    setFailure(null)
    setStep('AUTH')
    stageRef.current = 'Provider setup'
    try {
      // Keep one existing provider for the attempt, rather than changing
      // providers between asynchronous steps if the mode controls change.
      const provider = getCryptoProvider()
      await handleAuth()
      const key = await handleKeyGen(provider)
      await handleIssuance(key, provider)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setFailure({ stage: stageRef.current, message })
      addLog(`Sample issuance stopped during ${stageRef.current}: ${message}`)
      // Retry starts authorization again; no failed partial credential is saved.
      setStep('AUTH')
    } finally {
      runningRef.current = false
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-7xl mx-auto border-primary/30 shadow-xl">
      <CardHeader className="bg-primary/5">
        <CardTitle className="text-primary flex items-center gap-2">
          <UserCheck className="w-6 h-6" />
          National Identity Authority (PID Provider)
        </CardTitle>
        <CardDescription>
          Issue your{' '}
          <InlineTooltip term="Person Identification Data">
            Person Identification Data (PID)
          </InlineTooltip>{' '}
          using <InlineTooltip term="OpenID4VCI">OpenID4VCI</InlineTooltip>
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <LiveHSMToggle
          hsm={hsm}
          operations={PID_LIVE_OPERATIONS}
          className="mb-4"
          preventDisable={wallet.keys.some(isHsmBackedKey)}
          preventDisableReason="Disable is locked while your wallet holds HSM-backed keys — Reset the workshop to release them."
        />
        {failure && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-destructive/30 bg-status-error/5 p-4 text-sm break-words"
          >
            <p className="font-semibold text-status-error">
              Sample issuance stopped during {failure.stage}.
            </p>
            <p className="mt-1 whitespace-pre-wrap break-all">{failure.message}</p>
            <p className="mt-2">
              This attempt did not complete. Retry from authorization using the same sample profile.
            </p>
          </div>
        )}
        {loading && (
          <p role="status" className="mb-4 text-sm text-muted-foreground">
            Sample issuance in progress.
          </p>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* status visualization */}
          <div className="space-y-6 lg:col-span-2">
            <div className="flex flex-col gap-4">
              <StepIndicator
                busy={loading}
                current={step}
                step="DISCOVERY"
                label="Discovery"
                icon={Smartphone}
              />
              <StepIndicator
                busy={loading}
                current={step}
                step="AUTH"
                label="Authorization"
                icon={Lock}
              />
              <StepIndicator
                busy={loading}
                current={step}
                step="KEY_GEN"
                label="HSM Key Gen"
                icon={KeyIcon}
              />
              <StepIndicator
                busy={loading}
                current={step}
                step="ISSUANCE"
                label="Issuance"
                icon={CreditCard}
              />
            </div>

            {step === 'DISCOVERY' && (
              <div className="space-y-4">
                <div className="bg-primary/5 p-3 rounded-lg border border-primary/20 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">Note: wallet unit attestations</p>
                  <p>
                    In a production EUDI Wallet, activation begins with the Wallet Provider issuing
                    wallet unit attestations. In the Architecture and Reference Framework (ARF)
                    these are a Wallet Instance Attestation (WIA), for the app installed on the
                    device, and a Key Attestation (KA), for the secure store that holds the keys.
                    Before issuing a PID, the PID Provider authenticates and validates the wallet
                    unit attestation; Implementing Regulation (EU) 2024/2977 also allows another
                    authentication mechanism under an electronic identity scheme notified at
                    assurance level high. Commission Implementing Regulation (EU) 2024/2981 requires
                    the wallet secure cryptographic device (WSCD) to be assessed against assurance
                    level high as a prerequisite to certification under national schemes. When that
                    hardware is provided, directly or indirectly, by the wallet solution and is
                    needed to meet the desired level of assurance, the evaluation also includes a
                    Common Criteria AVA_VAN.5 vulnerability assessment, unless it is duly justified
                    to the certification body that the security characteristics of the wallet secure
                    cryptographic application (WSCA) make a lower assessment level possible while
                    the overall assurance level stays high. This simulation starts from PID issuance
                    for simplicity.
                  </p>
                </div>
                <Button variant="ghost" onClick={handleStart} className="w-full max-md:min-h-touch">
                  Start Issuance Flow
                </Button>
              </div>
            )}
            {step === 'AUTH' && (
              <div className="space-y-4">
                <div className="bg-primary/5 p-3 rounded-lg border border-primary/20 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">
                    Format: ISO 18013-5 (mDoc) via CBOR
                  </p>
                  <p>
                    A real PID Provider issues the PID in two formats, mso_mdoc and SD-JWT VC (EUDI
                    ARF). This simulation builds only the binary{' '}
                    <InlineTooltip term="mso_mdoc">mso_mdoc</InlineTooltip> one, using
                    <InlineTooltip term="CBOR"> CBOR</InlineTooltip> (Concise Binary Object
                    Representation) encoding, and protects your attributes in a{' '}
                    <InlineTooltip term="COSE_Sign1">COSE_Sign1</InlineTooltip> signature container
                    signed with the issuer key.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  onClick={runFlow}
                  disabled={loading}
                  className="w-full max-md:min-h-touch"
                >
                  {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                  {failure ? 'Retry from authorization' : 'Proceed with Authentication'}
                </Button>
              </div>
            )}
            {step === 'COMPLETE' && (
              <div className="text-center p-4 bg-success/5 rounded-lg border border-success/30">
                <CheckCircle className="w-12 h-12 text-success mx-auto mb-2" />
                <h3 className="type-block-title text-success">Success!</h3>
                <p className="text-sm text-success">PID has been securely stored in your Wallet.</p>
                <Button onClick={onBack} variant="outline" className="mt-4">
                  Return to Wallet
                </Button>
              </div>
            )}
          </div>

          {/* Logs */}
          <div className="flex flex-col h-[400px] border rounded-lg bg-card overflow-hidden lg:col-span-3">
            {/* Tabs */}
            <div className="flex items-center border-b border-border bg-muted/30">
              <Button
                variant="ghost"
                onClick={() => setActiveLogTab('protocol')}
                className={`flex-1 px-4 py-2 text-xs font-medium transition-colors ${
                  activeLogTab === 'protocol'
                    ? 'text-primary bg-muted/50 border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                } max-md:min-h-touch`}
              >
                Protocol log
              </Button>
              <Button
                variant="ghost"
                onClick={() => setActiveLogTab('openssl')}
                className={`flex-1 px-4 py-2 text-xs font-medium transition-colors ${
                  activeLogTab === 'openssl'
                    ? 'text-success bg-muted/50 border-b-2 border-success'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                } max-md:min-h-touch`}
              >
                OpenSSL log
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 font-mono text-xs text-foreground">
              {activeLogTab === 'protocol' ? (
                <>
                  {logs.map((log: string, i: number) => (
                    <div key={i} className="mb-1">
                      {log}
                    </div>
                  ))}
                  {logs.length === 0 && (
                    <span className="text-muted-foreground">Waiting to start...</span>
                  )}
                </>
              ) : (
                <>
                  {opensslLogs.map((log: string, i: number) => (
                    <div key={i} className="mb-2 whitespace-pre-wrap break-all text-success/80">
                      {log}
                    </div>
                  ))}
                  {opensslLogs.length === 0 && (
                    <span className="text-muted-foreground">
                      No cryptographic operations logged yet. Run the flow to see OpenSSL commands.
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        {hsm.isReady && (
          <Pkcs11LogPanel
            log={hsm.log}
            onClear={hsm.clearLog}
            title="PKCS#11 Call Log — PID Issuance"
            className="mt-4"
            filterFns={PID_LIVE_OPERATIONS}
          />
        )}
        {hsm.isReady && (
          <HsmKeyInspector
            keys={hsm.keys}
            moduleRef={hsm.moduleRef}
            hSessionRef={hsm.hSessionRef}
            onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
          />
        )}
      </CardContent>
    </Card>
  )
}

interface StepIndicatorProps {
  current: IssuanceStep
  busy: boolean
  step: IssuanceStep
  label: string
  icon: React.ElementType
}

const StepIndicator = ({ current, busy, step, label, icon: Icon }: StepIndicatorProps) => {
  const steps = ['DISCOVERY', 'AUTH', 'KEY_GEN', 'ISSUANCE', 'COMPLETE']
  const idx = steps.indexOf(step)
  const currentIdx = steps.indexOf(current)

  let status = 'pending'
  if (currentIdx > idx) status = 'completed'
  if (currentIdx === idx) status = 'active'

  const colors = {
    pending: 'text-muted-foreground bg-muted/20',
    active: 'text-primary bg-primary/20 border-primary',
    completed: 'text-success bg-success/20',
  }

  return (
    <div
      className={`flex items-center gap-4 p-3 rounded-lg border transition-colors ${status === 'active' ? 'border-primary shadow-sm' : 'border-transparent'}`}
    >
      <div className={`p-2 rounded-full ${colors[status as keyof typeof colors]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p
          className={`font-medium ${status === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}
        >
          {label}
        </p>
        {status === 'active' && busy && <p className="text-xs text-primary">Processing...</p>}
      </div>
      {status === 'completed' && <CheckCircle className="w-5 h-5 text-success ml-auto" />}
    </div>
  )
}
