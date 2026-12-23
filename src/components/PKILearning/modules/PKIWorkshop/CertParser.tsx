// SPDX-License-Identifier: AGPL-3.0-only
import React, { useRef, useState } from 'react'
import { Link, useInRouterContext } from 'react-router'
import {
  FileText,
  Search,
  Loader2,
  AlertTriangle,
  Download,
  ArrowRightLeft,
  Check,
  Eye,
  Code,
  ShieldCheck,
} from 'lucide-react'
import { openSSLService } from '@/services/crypto/OpenSSLService'
import { useModuleStore } from '@/store/useModuleStore'
import { useOpenSSLStore } from '../../../OpenSSLStudio/store'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import {
  inspectSampleIssuer,
  inspectSampleCrl,
  classifySampleVerify,
  sampleVerifyFailure,
  sampleInputId,
  type SampleCheckStatus,
} from './crlOutcomes'
import { getCryptoErrorHint } from '@/utils/cryptoErrorHint'
import { MeasuredChainExample } from './MeasuredChainExample'

interface VerificationRecord {
  success: boolean
  status: SampleCheckStatus
  message: string
  diagnostic: string
  binding: string
}

interface CertParserProps {
  onComplete: () => void
}

export const CertParser: React.FC<CertParserProps> = ({ onComplete }) => {
  const csrs = useModuleStore((state) => state.artifacts.csrs)
  const allCertificates = useModuleStore((state) => state.artifacts.certificates)

  const rootCAs = allCertificates.filter((c) => c.tags?.includes('root') && c.tags?.includes('ca'))
  const certificates = allCertificates.filter(
    (c) => !(c.tags?.includes('root') && c.tags?.includes('ca'))
  )

  const [isMeasuringChain, setIsMeasuringChain] = useState(false)
  const [certInput, setCertInput] = useState('')
  const [selectedArtifactId, setSelectedArtifactId] = useState('')
  const [selectedArtifactName, setSelectedArtifactName] = useState('')
  const [parsedOutput, setParsedOutput] = useState<string | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const inRouter = useInRouterContext()
  const [isConverting, setIsConverting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [conversionResult, setConversionResult] = useState<{
    name: string
    url: string
    format: string
  } | null>(null)
  const [viewMode, setViewMode] = useState<'tree' | 'raw'>('tree')
  const [isVerifying, setIsVerifying] = useState(false)
  const [verifyResult, setVerifyResult] = useState<VerificationRecord | null>(null)
  const [fingerprint, setFingerprint] = useState<string | null>(null)
  const [isFingerprintLoading, setIsFingerprintLoading] = useState(false)
  const [isVerifyingCsr, setIsVerifyingCsr] = useState(false)
  const [csrVerifyResult, setCsrVerifyResult] = useState<{
    success: boolean
    message: string
  } | null>(null)
  const [isVerifyingCrl, setIsVerifyingCrl] = useState(false)
  const [crlVerifyResult, setCrlVerifyResult] = useState<VerificationRecord | null>(null)
  const [selectedCaKey, setSelectedCaKey] = useState('')
  const [selectedCrlKey, setSelectedCrlKey] = useState('')
  const verificationRunning = useRef(false)

  // CRL files from OpenSSL Studio virtual filesystem
  const openSSLFiles = useOpenSSLStore((state) => state.files)
  const crlFiles = openSSLFiles.filter((f) => f.name.toLowerCase().endsWith('.crl'))
  // Choice keys bind names to exact bytes; array order and filename fragments
  // never select trust inputs. Identical duplicates represent the same input.
  const caChoices = [
    ...new Map(
      rootCAs.map((ca) => {
        const key = `${ca.id}:${sampleInputId(ca.pem)}`
        return [key, { ...ca, choiceKey: key }]
      })
    ).values(),
  ]
  const crlChoices = [
    ...new Map(
      crlFiles.map((crl) => {
        const key = `${crl.name}:${sampleInputId(crl.content)}`
        return [key, { ...crl, choiceKey: key }]
      })
    ).values(),
  ]
  const selectedCA = caChoices.find((c) => c.choiceKey === selectedCaKey)
  const selectedCRL = crlChoices.find((c) => c.choiceKey === selectedCrlKey)
  const chainBinding = sampleInputId(JSON.stringify([certInput, selectedCA?.choiceKey ?? '']))
  const crlBinding = sampleInputId(JSON.stringify([chainBinding, selectedCRL?.choiceKey ?? '']))
  const visibleVerifyResult = verifyResult?.binding === chainBinding ? verifyResult : null
  const visibleCrlResult = crlVerifyResult?.binding === crlBinding ? crlVerifyResult : null
  const verificationBusy = isVerifying || isVerifyingCrl

  // Hybrid cert files pushed by HybridCertFormats workshop
  const hybridCertFiles = openSSLFiles.filter(
    (f) => f.name.startsWith('hybrid-') && f.name.endsWith('.pem')
  )
  const [selectedHybridFile, setSelectedHybridFile] = useState('')

  // Check if selected artifact is a non-Root-CA certificate (eligible for chain verification)
  const selectedIsEndEntity = Boolean(
    selectedArtifactId && certificates.find((c) => c.id === selectedArtifactId)
  )
  const canVerifyChain = selectedIsEndEntity && Boolean(selectedCA)
  const canVerifyCrl = canVerifyChain && Boolean(selectedCRL)
  const isCrlInput = certInput.includes('BEGIN X509 CRL')
  const isCsrInput = certInput.includes('BEGIN CERTIFICATE REQUEST')
  const isCertInput = certInput.includes('BEGIN CERTIFICATE') && !isCrlInput

  const performVerification = async (withCrl: boolean) => {
    if (!(withCrl ? canVerifyCrl : canVerifyChain) || !selectedCA || verificationRunning.current)
      return
    const ca = selectedCA
    const crl = selectedCRL
    const input = certInput
    const binding = withCrl ? crlBinding : chainBinding
    const checkedAt = Math.floor(Date.now() / 1000)
    const setResult = withCrl ? setCrlVerifyResult : setVerifyResult
    verificationRunning.current = true
    if (withCrl) setIsVerifyingCrl(true)
    else setIsVerifying(true)
    setResult(null)
    setError(null)
    let status: SampleCheckStatus = 'incomplete'
    let diagnostic = ''
    let operationStarted = false
    let interval = ''
    try {
      inspectSampleIssuer(input, ca.pem)
      if (withCrl) {
        if (!crl) throw new Error('Select a sample CRL explicitly')
        const inspected = inspectSampleCrl(input, ca.pem, crl.content)
        interval = `\nCRL interval: ${inspected.thisUpdate} to ${inspected.nextUpdate}`
      }
      const files = [
        { name: 'cert.pem', data: new TextEncoder().encode(input) },
        { name: 'ca.pem', data: new TextEncoder().encode(ca.pem) },
      ]
      if (withCrl && crl)
        files.push({
          name: 'crl.crl',
          data:
            typeof crl.content === 'string'
              ? new TextEncoder().encode(crl.content)
              : crl.content.slice(),
        })
      operationStarted = true
      const result = await openSSLService.execute(
        `openssl verify -attime ${checkedAt} -no-CApath -no-CAstore -CAfile ca.pem ${withCrl ? '-CRLfile crl.crl -crl_check ' : ''}cert.pem`,
        files
      )
      status = classifySampleVerify(result, withCrl)
      diagnostic = [result.stdout, result.stderr, result.error].filter(Boolean).join('\n')
    } catch (err) {
      const failure = sampleVerifyFailure(err)
      status = operationStarted ? classifySampleVerify(failure, withCrl) : 'incomplete'
      diagnostic = err instanceof Error ? err.message : String(err)
    } finally {
      const outcome =
        status === 'passed'
          ? `Configured sample ${withCrl ? 'chain and CRL' : 'chain'} check passed.`
          : status === 'revoked'
            ? 'Sample certificate revoked: OpenSSL reported leaf revocation (error 23).'
            : `Sample ${withCrl ? 'CRL' : 'chain'} check ${status === 'error' ? 'could not run' : 'incomplete'}${withCrl ? '—revocation status not established' : ''}.`
      setResult({
        success: status === 'passed',
        status,
        binding,
        diagnostic,
        message: `${outcome}\nCertificate: ${selectedArtifactName || 'selected PEM sample'}\nIssuer CA: ${ca.name} (input SHA-256 ${sampleInputId(ca.pem).slice(0, 12)})${withCrl && crl ? `\nCRL: ${crl.name} (input SHA-256 ${sampleInputId(crl.content).slice(0, 12)})` : ''}\nChecked at: ${new Date(checkedAt * 1000).toISOString()}${interval}\n${withCrl ? 'Only the configured direct full-CRL sample check is covered; OCSP and ongoing status are not established.' : 'No CRL or OCSP revocation check was requested.'}`,
      })
      verificationRunning.current = false
      setIsVerifying(false)
      setIsVerifyingCrl(false)
    }
  }
  const handleVerifyChain = () => performVerification(false)
  const handleVerifyCrl = () => performVerification(true)

  const handleGetFingerprint = async () => {
    if (!certInput.trim() || !isCertInput) return

    setIsFingerprintLoading(true)
    setFingerprint(null)

    try {
      const fileName = selectedArtifactName || 'manual_input.pem'
      const file = { name: fileName, data: new TextEncoder().encode(certInput) }
      const result = await openSSLService.execute(
        `openssl x509 -in ${fileName} -fingerprint -sha256 -noout`,
        [file]
      )
      if (!result.error) {
        setFingerprint(result.stdout.trim())
      } else {
        setFingerprint(`Error: ${result.stderr || result.error}`)
      }
    } catch (err) {
      setFingerprint(err instanceof Error ? err.message : 'Fingerprint failed')
    } finally {
      setIsFingerprintLoading(false)
    }
  }

  const handleVerifyCsr = async () => {
    if (!certInput.trim() || !isCsrInput) return

    setIsVerifyingCsr(true)
    setCsrVerifyResult(null)

    try {
      const fileName = selectedArtifactName || 'manual_input.csr'
      const file = { name: fileName, data: new TextEncoder().encode(certInput) }
      const result = await openSSLService.execute(`openssl req -verify -in ${fileName} -noout`, [
        file,
      ])
      const ok = !result.error && (result.stdout.includes('OK') || result.stderr.includes('OK'))
      setCsrVerifyResult({
        success: ok,
        message: ok
          ? `CSR signature verified. The requester holds the private key matching this CSR's public key.`
          : `CSR signature verification failed: ${result.stderr || result.stdout}`,
      })
    } catch (err) {
      setCsrVerifyResult({
        success: false,
        message: err instanceof Error ? err.message : 'Verification failed',
      })
    } finally {
      setIsVerifyingCsr(false)
    }
  }

  // Collapsible tree node component
  const TreeNode: React.FC<{
    label: string
    value?: string
    children?: React.ReactNode
    defaultOpen?: boolean
  }> = ({ label, value, children, defaultOpen = false }) => {
    if (children) {
      return (
        <div className="text-xs">
          <Expander
            compact
            defaultOpen={defaultOpen}
            title={
              <>
                <span className="text-primary font-medium">{label}:</span>
                {value && <span className="text-foreground ml-1">{value}</span>}
              </>
            }
          >
            <div className="ml-4 border-l border-border pl-2">{children}</div>
          </Expander>
        </div>
      )
    }
    return (
      <div className="text-xs">
        <div className="flex items-start gap-1 py-0.5">
          <span className="text-primary font-medium">{label}:</span>
          {value && <span className="text-foreground">{value}</span>}
        </div>
      </div>
    )
  }

  // Parse OpenSSL text output into structured data
  type TreeNodeData =
    | { type: 'text'; content: string }
    | { type: 'leaf'; label: string; value: string }
    | { type: 'node'; label: string; value?: string; children: TreeNodeData[] }

  const ParsedCertView: React.FC<{ output: string }> = ({ output }) => {
    const lines = output.split('\n')

    // Enhanced parser to create deeper tree structure
    const parseLines = (
      lines: string[],
      startIdx: number = 0,
      baseIndent: number = 0
    ): { nodes: TreeNodeData[]; endIdx: number } => {
      const nodes: TreeNodeData[] = []
      let i = startIdx

      while (i < lines.length) {
        // eslint-disable-next-line security/detect-object-injection
        const line = lines[i]
        if (!line.trim()) {
          i++
          continue
        }

        // Calculate indentation
        const indent = line.search(/\S/)

        // If less indented than base, we're done with this level
        if (indent < baseIndent && i > startIdx) {
          break
        }

        const trimmed = line.trim()

        // Check for key: value format
        const match = trimmed.match(/^([^:]+):\s*(.*)$/)

        if (match) {
          const key = match[1].trim()
          const value = match[2].trim()

          // Look ahead to see if there are nested items
          let hasNested = false
          if (i + 1 < lines.length) {
            const nextLine = lines[i + 1]
            const nextIndent = nextLine.search(/\S/)
            hasNested = nextIndent > indent && !!nextLine.trim()
          }

          if (hasNested) {
            // Parse nested content
            const { nodes: children, endIdx } = parseLines(lines, i + 1, indent + 1)
            nodes.push({ type: 'node', label: key, value: value || undefined, children })
            i = endIdx
          } else {
            // Simple key-value pair
            nodes.push({ type: 'leaf', label: key, value: value || '(empty)' })
            i++
          }
        } else {
          // Plain text line
          nodes.push({ type: 'text', content: trimmed })
          i++
        }
      }

      return { nodes, endIdx: i }
    }

    const { nodes } = parseLines(lines)

    const renderNode = (node: TreeNodeData, idx: number, depth: number = 0): React.ReactNode => {
      if (node.type === 'text') {
        return (
          <div key={idx} className="text-muted-foreground py-0.5 ml-4">
            {node.content}
          </div>
        )
      }

      if (node.type === 'leaf') {
        return <TreeNode key={idx} label={node.label} value={node.value} />
      }

      if (node.type === 'node') {
        // Top level (depth 0) should always be expanded and non-collapsible
        if (depth === 0) {
          return (
            <div key={idx} className="mb-2">
              <div className="text-xs py-0.5">
                <span className="text-primary font-bold">{node.label}:</span>
                {node.value && <span className="text-foreground ml-1">{node.value}</span>}
              </div>
              <div className="ml-4 border-l border-border pl-2">
                {node.children.map((child, childIdx) => renderNode(child, childIdx, depth + 1))}
              </div>
            </div>
          )
        }

        // Deeper levels are collapsible
        return (
          <TreeNode key={idx} label={node.label} value={node.value} defaultOpen={depth < 3}>
            {node.children.map((child, childIdx) => renderNode(child, childIdx, depth + 1))}
          </TreeNode>
        )
      }

      return null
    }

    return <div className="space-y-1">{nodes.map((node, idx) => renderNode(node, idx, 0))}</div>
  }
  const handleArtifactSelect = (id: string) => {
    if (verificationRunning.current) return
    if (id === 'All') id = ''
    setSelectedArtifactId(id)
    setParsedOutput(null)
    setConversionResult(null)
    setVerifyResult(null)
    setError(null)

    if (!id) {
      setCertInput('')
      setSelectedArtifactName('')
      return
    }

    // Search in all collections
    const csr = csrs.find((c) => c.id === id)
    if (csr) {
      setCertInput(csr.pem)
      setSelectedArtifactName(csr.name)
      return
    }

    const rootCA = rootCAs.find((c) => c.id === id)
    if (rootCA) {
      setCertInput(rootCA.pem)
      setSelectedArtifactName(rootCA.name)
      return
    }

    const cert = certificates.find((c) => c.id === id)
    if (cert) {
      setCertInput(cert.pem)
      setSelectedArtifactName(cert.name)
      return
    }
  }

  const handleHybridSelect = (fileName: string) => {
    if (verificationRunning.current) return
    if (fileName === 'All') fileName = ''
    setSelectedHybridFile(fileName)
    setSelectedArtifactId('')
    setParsedOutput(null)
    setConversionResult(null)
    setVerifyResult(null)
    setFingerprint(null)
    setError(null)

    if (!fileName) {
      setCertInput('')
      setSelectedArtifactName('')
      return
    }

    const file = hybridCertFiles.find((f) => f.name === fileName)
    if (!file) return

    const pem =
      typeof file.content === 'string'
        ? file.content
        : new TextDecoder().decode(file.content as Uint8Array)
    setCertInput(pem)
    setSelectedArtifactName(fileName)
  }

  // Map hybrid file name prefix → educational note
  const HYBRID_FORMAT_NOTES: Record<string, { title: string; note: string }> = {
    'hybrid-pure-pqc.pem': {
      title: 'Pure PQC — ML-DSA-65 end entity (RFC 9881)',
      note: 'An ML-DSA-65 end-entity certificate issued by the ML-DSA-65 workshop CA (hybrid-pure-pqc-ca.pem). Critical keyUsage digitalSignature, cA=FALSE. No classical fallback — the relying party must support ML-DSA. OpenSSL 3.5+ parses and verifies it.',
    },
    'hybrid-pure-pqc-slh.pem': {
      title: 'Pure PQC — SLH-DSA-SHA2-128s end entity (RFC 9909)',
      note: 'An SLH-DSA end-entity certificate issued by an SLH-DSA workshop CA. Stateless hash-based signatures (7,856 B each) whose security rests only on hash-function properties (BSI TR-02102-1 section 5.3.4; FIPS 205 section 1.1). Algorithm OID 2.16.840.1.101.3.4.3.20.',
    },
    'hybrid-composite.pem': {
      title: 'Composite signature (RFC 10073)',
      note: 'One certificate whose key and signature each concatenate an ML-DSA component and a classical component under a single composite OID. BOTH signatures must verify, and a split-off ML-DSA signature fails when verified on its own as plain ML-DSA over M’ with an empty context, because it was signed with the composite Label as context, while the traditional signature still verifies (RFC 10073 §9.2.3). Published as RFC 10073 (November 2026). OpenSSL 3.6.3 has no composite algorithms, so it shows the key and signature as an unknown algorithm.',
    },
    'hybrid-alt-sig.pem': {
      title: 'Alternative Signature (Alt-Sig) — ITU-T X.509 (2019) §7.2.2, §9.8',
      note: 'A classical ECDSA certificate carrying a PQC key and signature in extensions 2.5.29.72/73/74. Classical verifiers ignore the extensions; PQC-aware verifiers can also check the alternative signature, which covers the TBSCertificate without its signature field and without the AltSignatureValue extension. OpenSSL shows the extensions as unrecognised.',
    },
    'hybrid-related-certs-cert-a.pem': {
      title: 'Related Certificates — existing Cert A (RFC 9763)',
      note: 'The existing classical certificate (ECDSA P-256). It is issued first and never modified, and it carries no RelatedCertificate extension — the link is one-way, from Cert B to Cert A.',
    },
    'hybrid-related-certs-cert-b.pem': {
      title: 'Related Certificates — new Cert B (RFC 9763)',
      note: "The new ML-DSA-65 certificate, issued by the workshop CA after it verified a relatedCertRequest signed with Cert A's key. Its RelatedCertificate extension (OID 1.3.6.1.5.5.7.1.36, non-critical) holds the SHA-256 hash of the complete Cert A. A protocol may use either certificate or both.",
    },
    'hybrid-pure-pqc-kem.pem': {
      title: 'ML-KEM-768 end entity (RFC 9935)',
      note: 'The subject key is ML-KEM-768 (1,184 B); it encapsulates and decapsulates but cannot sign, so the ML-DSA-65 workshop CA signs the certificate. Critical keyUsage keyEncipherment only.',
    },
    'hybrid-composite-kem.pem': {
      title: 'Composite ML-KEM (draft-ietf-lamps-pq-composite-kem-23)',
      note: 'An ML-KEM-768 + X25519 composite public key under id-MLKEM768-X25519-SHA3-256 (1.3.6.1.5.5.7.6.58), ML-KEM component first, issued by the ML-DSA-65 workshop CA. Encoding only — no encapsulation is performed. The sample follows draft -23; revision -24 (4 December 2026, in the RFC Editor queue) keeps this identifier. OpenSSL 3.6.3 cannot parse the composite key.',
    },
    'hybrid-chameleon.pem': {
      title: 'Chameleon Certificate — historical (expired draft-bonnell-lamps-chameleon-certs-07)',
      note: 'Historical design: draft-bonnell-lamps-chameleon-certs-07 is an expired individual draft; it has neither IETF endorsement nor formal standing in the IETF standards process. The primary cert uses ML-DSA-65; a DeltaCertificateDescriptor extension (OID 2.16.840.1.114027.80.6.1) encodes the differences for an ECDSA partner cert. A classical verifier sees only the ML-DSA-65 primary, which it cannot verify; only a chameleon-aware parser can rebuild the ECDSA partner.',
    },
  }

  /** Every *-ca.pem the hybrid workshop pushes is a workshop root CA. */
  const WORKSHOP_CA_NOTE = {
    title: 'Workshop root CA (self-signed)',
    note: 'The workshop CA that issued the matching end-entity certificate: self-signed, critical basicConstraints cA=TRUE, critical keyUsage keyCertSign + cRLSign. Load it as the trust anchor to verify the chain.',
  }

  const selectedHybridNote = selectedHybridFile
    ? // eslint-disable-next-line security/detect-object-injection
      (HYBRID_FORMAT_NOTES[selectedHybridFile] ??
      (selectedHybridFile.endsWith('-ca.pem') ? WORKSHOP_CA_NOTE : null))
    : null

  const handleParse = async () => {
    if (!certInput.trim()) return

    setIsParsing(true)
    setError(null)
    setParsedOutput(null)

    try {
      const isCsrLocal = certInput.includes('BEGIN CERTIFICATE REQUEST')
      const isCrlLocal = certInput.includes('BEGIN X509 CRL')
      // Use selected name or default
      const fileName =
        selectedArtifactName ||
        (isCsrLocal ? 'manual_input.csr' : isCrlLocal ? 'manual_input.crl' : 'manual_input.pem')

      const file = {
        name: fileName,
        data: new TextEncoder().encode(certInput),
      }

      const command = isCsrLocal
        ? `openssl req -in ${fileName} -text -noout`
        : isCrlLocal
          ? `openssl crl -in ${fileName} -text -noout`
          : `openssl x509 -in ${fileName} -text -noout`

      const result = await openSSLService.execute(command, [file])

      if (result.error) {
        setError(result.error)
      } else {
        setParsedOutput(result.stdout)
        onComplete()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
    } finally {
      setIsParsing(false)
    }
  }

  const handleConvert = async (format: 'DER' | 'P7B') => {
    if (!certInput.trim()) return

    setIsConverting(true)
    setError(null)
    setConversionResult(null)

    try {
      const isCsr = certInput.includes('BEGIN CERTIFICATE REQUEST')
      const isCrl = certInput.includes('BEGIN X509 CRL')
      const inputName =
        selectedArtifactName ||
        (isCsr ? 'manual_input.csr' : isCrl ? 'manual_input.crl' : 'manual_input.pem')
      const inputFile = {
        name: inputName,
        data: new TextEncoder().encode(certInput),
      }

      let command = ''
      let outputName = ''

      if (format === 'DER') {
        // Preserve base name if possible
        const baseName = inputName.replace(/\.(pem|crt|csr|crl|key)$/, '')
        outputName = `${baseName}.der`

        command = isCsr
          ? `openssl req -in "${inputName}" -outform DER -out "${outputName}"`
          : isCrl
            ? `openssl crl -in "${inputName}" -outform DER -out "${outputName}"`
            : `openssl x509 -in "${inputName}" -outform DER -out "${outputName}"`
      } else if (format === 'P7B') {
        if (isCsr) throw new Error('CSRs cannot be converted to P7B.')
        const baseName = inputName.replace(/\.(pem|crt|csr|crl|key)$/, '')
        outputName = `${baseName}.p7b`

        // P7B (PKCS#7) uses crl2pkcs7 in OpenSSL CLI (-in for CRL, -nocrl -certfile for cert)
        command = isCrl
          ? `openssl crl2pkcs7 -in "${inputName}" -out "${outputName}"`
          : `openssl crl2pkcs7 -nocrl -certfile "${inputName}" -out "${outputName}"`
      }

      const result = await openSSLService.execute(command, [inputFile])

      if (result.error) {
        setError(result.stderr || result.error)
      } else {
        const outFile = result.files.find((f) => f.name === outputName)
        if (outFile) {
          const blob = new Blob([outFile.data as unknown as BlobPart], {
            type: 'application/octet-stream',
          })
          const url = URL.createObjectURL(blob)
          setConversionResult({ name: outputName, url, format })

          // Add to OpenSSL Store so it appears in Key Files
          const { addFile } = useOpenSSLStore.getState()
          addFile({
            name: outputName,
            type: 'binary', // DER and P7B are binary/structured
            content: outFile.data,
            size: outFile.data.length,
            timestamp: Date.now(),
          })
        } else {
          const availableFiles = result.files.map((f) => f.name).join(', ')
          throw new Error(
            `Conversion output file '${outputName}' not found. Available: ${availableFiles || 'None'}`
          )
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Conversion failed'
      setError(errorMessage)
    } finally {
      setIsConverting(false)
    }
  }

  const loadExampleCert = () => {
    // Self-signed X.509 v3 sample CA certificate (RSA-2048, SHA-256, C=US, O=PQC Demo, CN=exampleCA, valid 2026-12-17 to 2036-12-14)
    const example = `-----BEGIN CERTIFICATE-----
MIIDXDCCAkSgAwIBAgIUGa0/UlDx7lCXffuuUCo1bBSAGjwwDQYJKoZIhvcNAQEL
BQAwNDELMAkGA1UEBhMCVVMxETAPBgNVBAoMCFBRQyBEZW1vMRIwEAYDVQQDDAll
eGFtcGxlQ0EwHhcNMjYxMjE3MDAwNzE4WhcNMzYxMjE0MDAwNzE4WjA0MQswCQYD
VQQGEwJVUzERMA8GA1UECgwIUFFDIERlbW8xEjAQBgNVBAMMCWV4YW1wbGVDQTCC
ASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBALT3kbCChrzup/kAT0rNrRGk
aiTIaxWNXv9EKje8xhNH77B1NQkMftt9Y03oyBiHyinbaimD9jnWD0qQ3oR0Vwu1
KmYc4UvAqr5+BEDhOjrzncqVSrFk3/foOgj9dRY5PPJ4rifkZxPbYT61YW9K9iwt
D4zWK2bSCL9bP/MJB0iHcEaQaEyJM3yMDtrADAa1fbBSfWQo90m7rX1bigi2hY/D
92H5gK717XTivYN05H5nl1Gxxx5VslJgLPUzzmr9gGZZk8maxk1qJKovG+XvKJ+p
snE4fUOZAmRTsRQSFbm6i+XruGwu5J7/9tfecY1f9pKjvw+Pbh2NO4gVAC3dV8EC
AwEAAaNmMGQwEgYDVR0TAQH/BAgwBgEB/wIBADAOBgNVHQ8BAf8EBAMCAQYwHQYD
VR0OBBYEFHCYKkcN7CtydCKVr6B1pPcq5YjLMB8GA1UdIwQYMBaAFHCYKkcN7Cty
dCKVr6B1pPcq5YjLMA0GCSqGSIb3DQEBCwUAA4IBAQAkS2vs0O/qH4AJSZv/vB3V
9B/3svZXpJ0PxjB5SF+YzALU+yFK+D0kzlfWKPW2mJhX5VM5c8Y5LZSDZxpqjGl3
FyyCbJO8KmPgv7EtMthm8zBziqqgghH2Yjv1IYgODvZQ2e+rDI8+cN9nnfKtc919
xLrnfUyKCulA35OcPL9wWjDxzrNjVLjM65JVI1dn7B9GL0kLmbvqfwjoAjYprQVA
lgcGtRz2pv3EgpJPrdqwB+fMaQLnw6FUhedgCgaLkEW6y3ts+aNSa949gnl7zTUc
d7GcfwCsBbg9jA4hv3kzM6NO9As3wqXyPKjWLBV7cGUO+vvAqg2aqHax4ZY9q2W1
-----END CERTIFICATE-----`
    setCertInput(example)
    setSelectedArtifactId('')
    setSelectedArtifactName('example_cert.pem')
  }

  return (
    <div className="space-y-6">
      <MeasuredChainExample
        disabled={
          isParsing ||
          isConverting ||
          isVerifying ||
          isVerifyingCrl ||
          isFingerprintLoading ||
          isVerifyingCsr
        }
        onBusyChange={setIsMeasuringChain}
        onInspect={(certificate, name) => {
          setCertInput(certificate.pem)
          setSelectedArtifactId('')
          setSelectedArtifactName(name)
          setSelectedHybridFile('')
          setParsedOutput(null)
          setFingerprint(null)
          setCsrVerifyResult(null)
          setConversionResult(null)
          setError(null)
        }}
      />
      {/* Artifact Selection */}
      <div>
        <h3 className="type-block-title mb-4 flex items-center gap-2">
          <Search className="text-primary" size={20} />
          Inspect Generated Artifacts
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <FilterDropdown
              disabled={isMeasuringChain}
              label="Select a Certificate or CSR to inspect"
              items={[
                ...csrs.map((csr) => ({
                  id: csr.id,
                  label: csr.name,
                })),
                ...rootCAs.map((ca) => ({
                  id: ca.id,
                  label: ca.name,
                })),
                ...certificates.map((cert) => ({
                  id: cert.id,
                  label: cert.name,
                })),
              ]}
              selectedId={selectedArtifactId}
              onSelect={handleArtifactSelect}
              defaultLabel="-- Select from Workshop --"
              noContainer
              className="w-full"
            />
          </div>
          <div className="flex items-end">
            <Button
              disabled={isMeasuringChain}
              variant="ghost"
              onClick={loadExampleCert}
              className="text-sm text-primary hover:text-primary-hover underline mb-2 max-md:min-h-touch"
            >
              Or load example certificate
            </Button>
          </div>
        </div>

        {/* Hybrid cert picker — only shown when certs are available from Playground */}
        {hybridCertFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            <FilterDropdown
              disabled={isMeasuringChain}
              label="Or load a Hybrid / PQC Certificate (from Playground)"
              items={hybridCertFiles.map((f) => ({
                id: f.name,
                label: f.name.replace(/^hybrid-/, '').replace(/\.pem$/, ''),
              }))}
              selectedId={selectedHybridFile}
              onSelect={handleHybridSelect}
              defaultLabel="-- Select hybrid certificate --"
              noContainer
              className="w-full"
            />
            {selectedHybridNote && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs space-y-1">
                <p className="font-semibold text-primary">{selectedHybridNote.title}</p>
                <p className="text-muted-foreground">{selectedHybridNote.note}</p>
              </div>
            )}
          </div>
        )}

        {hybridCertFiles.length === 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Hybrid/PQC certificates are optional. To explore the hybrid formats (Pure PQC,
            Composite, Alt-Sig, Related Certs, KEM certificates), generate them in{' '}
            {inRouter ? (
              <Link
                to="/playground/hybrid-certs"
                className="text-primary font-medium hover:underline"
              >
                Playground → Hybrid Certs
              </Link>
            ) : (
              <a
                href="/playground/hybrid-certs"
                className="text-primary font-medium hover:underline"
              >
                Playground → Hybrid Certs
              </a>
            )}
            , then return here to parse and compare their X.509 structures.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-border pt-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="type-block-title">Input Content (PEM)</h3>
          </div>

          <textarea
            aria-label="Certificate, CSR or CRL PEM"
            disabled={isMeasuringChain || verificationBusy}
            value={certInput}
            onChange={(e) => {
              setCertInput(e.target.value)
              setSelectedArtifactId('') // Clear selection on manual edit
              setSelectedArtifactName('')
            }}
            className="w-full h-64 bg-muted/30 border border-border rounded p-3 text-foreground font-mono text-xs resize-none focus:border-primary/50 outline-none max-md:min-h-touch"
            placeholder="Paste PEM content here..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="default"
              onClick={handleParse}
              disabled={isMeasuringChain || isParsing || !certInput}
              className="flex items-center justify-center gap-2 px-4 py-2 font-bold rounded transition-colors disabled:opacity-50"
            >
              {isParsing ? <Loader2 className="animate-spin" size={16} /> : <Search size={16} />}
              {isCrlInput ? 'Parse CRL' : 'Parse Details'}
            </Button>

            <div className="space-y-1">
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => handleConvert('DER')}
                  disabled={isMeasuringChain || isConverting || !certInput}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-medium rounded hover:bg-secondary/90 transition-colors disabled:opacity-50 text-xs max-md:min-h-touch"
                >
                  {isConverting ? (
                    <Loader2 className="animate-spin" size={14} />
                  ) : (
                    <ArrowRightLeft size={14} />
                  )}
                  To DER
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => handleConvert('P7B')}
                  disabled={
                    isMeasuringChain ||
                    isConverting ||
                    !certInput ||
                    certInput.includes('REQUEST') ||
                    isCrlInput
                  }
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-medium rounded hover:bg-secondary/90 transition-colors disabled:opacity-50 text-xs max-md:min-h-touch"
                >
                  {isConverting ? (
                    <Loader2 className="animate-spin" size={14} />
                  ) : (
                    <ArrowRightLeft size={14} />
                  )}
                  To P7B
                </Button>
              </div>
              <p className="type-small text-muted-foreground">
                CSRs and CRLs cannot be converted to P7B.
              </p>
            </div>
          </div>

          {/* Fingerprint button — shown for X.509 certificates */}
          {isCertInput && certInput && (
            <>
              <Button
                variant="ghost"
                onClick={handleGetFingerprint}
                disabled={isMeasuringChain || isFingerprintLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-medium rounded hover:bg-secondary/90 transition-colors disabled:opacity-50 text-sm max-md:min-h-touch"
              >
                {isFingerprintLoading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <FileText size={16} />
                )}
                Get SHA-256 Fingerprint
              </Button>
              <p className="type-small text-muted-foreground">
                Compute the SHA-256 fingerprint of this certificate.
              </p>
            </>
          )}

          {fingerprint && (
            <div className="rounded p-3 bg-muted/30 border border-border text-xs font-mono text-foreground whitespace-pre-wrap break-all">
              <span className="text-muted-foreground">Fingerprint: </span>
              {fingerprint}
            </div>
          )}

          {/* CSR self-signature verify — shown when input is a CSR */}
          {isCsrInput && certInput && (
            <>
              <Button
                variant="ghost"
                onClick={handleVerifyCsr}
                disabled={isMeasuringChain || isVerifyingCsr}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-medium rounded hover:bg-secondary/90 transition-colors disabled:opacity-50 text-sm max-md:min-h-touch"
              >
                {isVerifyingCsr ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <ShieldCheck size={16} />
                )}
                Verify CSR Signature
              </Button>
              <p className="type-small text-muted-foreground">
                Verify the CSR's self-signature (proves key possession).
              </p>
            </>
          )}

          {csrVerifyResult && (
            <div
              className={`rounded p-3 flex items-start gap-2 text-sm ${
                csrVerifyResult.success
                  ? 'bg-status-success/10 border border-status-success/30 text-status-success'
                  : 'bg-status-error/10 border border-status-error/30 text-status-error'
              }`}
            >
              {csrVerifyResult.success ? (
                <Check size={16} className="shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              )}
              <span>{csrVerifyResult.message}</span>
            </div>
          )}

          {selectedIsEndEntity && rootCAs.length > 0 && (
            <fieldset disabled={isMeasuringChain || verificationBusy} className="min-w-0 space-y-3">
              <p className="text-xs text-muted-foreground">
                Choose the sample issuer explicitly. Menu suffixes hash input bytes; they are not
                certificate fingerprints. This bounded checker compares encoded issuer names and
                available key identifiers, then relies on OpenSSL for signatures, dates and
                configured validation. Equivalent names with different encodings may require a
                different tool. Delta, indirect and scoped CRLs are not supported here.
              </p>
              <FilterDropdown
                disabled={isMeasuringChain}
                label="Sample issuer CA (explicit trust anchor)"
                items={caChoices.map((c) => ({
                  id: c.choiceKey,
                  label: `${c.name} · ${sampleInputId(c.pem).slice(0, 8)}`,
                }))}
                selectedId={selectedCaKey}
                onSelect={(id) => {
                  if (!verificationRunning.current) setSelectedCaKey(id === 'All' ? '' : id)
                }}
                defaultLabel="-- Select sample issuer --"
                noContainer
                className="w-full"
              />
              <FilterDropdown
                disabled={isMeasuringChain}
                label="Sample CRL"
                items={crlChoices.map((c) => ({
                  id: c.choiceKey,
                  label: `${c.name} · ${sampleInputId(c.content).slice(0, 8)}`,
                }))}
                selectedId={selectedCrlKey}
                onSelect={(id) => {
                  if (!verificationRunning.current) setSelectedCrlKey(id === 'All' ? '' : id)
                }}
                defaultLabel="-- Select sample CRL --"
                noContainer
                className="w-full"
              />
            </fieldset>
          )}
          {!canVerifyChain && selectedArtifactId && (
            <p className="text-xs text-muted-foreground">
              {rootCAs.length === 0
                ? 'Chain verification requires a Root CA. Generate one in Step 2, then return here.'
                : selectedIsEndEntity
                  ? 'Select the sample issuer CA explicitly before checking.'
                  : 'Select an end-entity certificate (not a Root CA or CSR) to enable chain verification.'}
            </p>
          )}

          {canVerifyChain && (
            <>
              <Button
                variant="ghost"
                onClick={handleVerifyChain}
                disabled={isMeasuringChain || verificationBusy}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-medium rounded hover:bg-secondary/90 transition-colors disabled:opacity-50 text-sm max-md:min-h-touch"
              >
                {isVerifying ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <ShieldCheck size={16} />
                )}
                Verify Chain Against Root CA
              </Button>
              <p className="type-small text-muted-foreground">
                Verify this certificate's trust chain against the Root CA.
              </p>
            </>
          )}

          {visibleVerifyResult && (
            <div
              className={`rounded p-3 flex items-start gap-2 text-sm ${
                visibleVerifyResult.success
                  ? 'bg-status-success/10 border border-status-success/30 text-status-success'
                  : 'bg-status-error/10 border border-status-error/30 text-status-error'
              }`}
            >
              {visibleVerifyResult.success ? (
                <Check size={16} className="shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <p className="whitespace-pre-line break-words">{visibleVerifyResult.message}</p>
                <Expander title="Original verification diagnostic" compact className="mt-2">
                  <pre className="whitespace-pre-wrap break-all text-xs">
                    {visibleVerifyResult.diagnostic}
                  </pre>
                </Expander>
              </div>
            </div>
          )}

          {!canVerifyCrl && selectedIsEndEntity && rootCAs.length > 0 && (
            <p className="text-xs text-muted-foreground">
              CRL status is not assessed. Select the sample issuer and CRL explicitly; generate a
              CRL in Step 5 if none is available.
            </p>
          )}

          {canVerifyCrl && (
            <>
              <Button
                variant="ghost"
                onClick={handleVerifyCrl}
                disabled={isMeasuringChain || verificationBusy}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:text-secondary-foreground font-medium rounded hover:bg-secondary/90 transition-colors disabled:opacity-50 text-sm max-md:min-h-touch"
              >
                {isVerifyingCrl ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <ShieldCheck size={16} />
                )}
                Check Revocation Status (CRL)
              </Button>
              <p className="type-small text-muted-foreground">
                Check revocation with the selected sample issuer and CRL.
              </p>
            </>
          )}

          {visibleCrlResult && (
            <div
              className={`rounded p-3 flex items-start gap-2 text-sm ${
                visibleCrlResult.success
                  ? 'bg-status-success/10 border border-status-success/30 text-status-success'
                  : 'bg-status-error/10 border border-status-error/30 text-status-error'
              }`}
            >
              {visibleCrlResult.success ? (
                <Check size={16} className="shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <p className="whitespace-pre-line break-words">{visibleCrlResult.message}</p>
                <Expander title="Original verification diagnostic" compact className="mt-2">
                  <pre className="whitespace-pre-wrap break-all text-xs">
                    {visibleCrlResult.diagnostic}
                  </pre>
                </Expander>
              </div>
            </div>
          )}

          {error && (
            <div className="space-y-2">
              <div className="bg-destructive/10 border border-destructive/30 rounded p-3 flex items-start gap-2 text-status-error text-sm">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <pre className="whitespace-pre-wrap font-mono">{error}</pre>
              </div>
              {getCryptoErrorHint(error) && (
                <div className="bg-status-info/10 border border-status-info/30 rounded p-3 flex items-start gap-2 text-status-info text-xs">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>
                    <strong>What this means:</strong> {getCryptoErrorHint(error)?.summary}
                  </span>
                </div>
              )}
            </div>
          )}

          {conversionResult && (
            <div className="bg-success/10 border border-success/30 rounded p-3 flex items-center justify-between text-success text-sm">
              <div className="flex items-center gap-2">
                <Check size={16} />
                <span>
                  Converted to {conversionResult.format} successfully:{' '}
                  <strong>{conversionResult.name}</strong>
                </span>
              </div>
              <a
                href={conversionResult.url}
                download={conversionResult.name}
                className="flex items-center gap-1 hover:underline font-bold"
              >
                <Download size={14} />
                Download
              </a>
            </div>
          )}
        </div>

        {/* Output Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="type-block-title">Parsed Output</h3>
            {parsedOutput && (
              <div className="flex gap-2">
                <Button
                  disabled={isMeasuringChain}
                  variant="ghost"
                  onClick={() => setViewMode('tree')}
                  className={`max-md:min-h-touch flex items-center gap-1 px-3 py-1 rounded text-xs font-medium transition-colors ${
                    viewMode === 'tree'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground hover:text-secondary-foreground hover:bg-secondary/90'
                  }`}
                >
                  <Eye size={14} />
                  Tree View
                </Button>
                <Button
                  disabled={isMeasuringChain}
                  variant="ghost"
                  onClick={() => setViewMode('raw')}
                  className={`max-md:min-h-touch flex items-center gap-1 px-3 py-1 rounded text-xs font-medium transition-colors ${
                    viewMode === 'raw'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground hover:text-secondary-foreground hover:bg-secondary/90'
                  }`}
                >
                  <Code size={14} />
                  Raw Text
                </Button>
              </div>
            )}
          </div>
          <div className="bg-muted/30 rounded-lg p-4 font-mono text-xs h-[400px] overflow-y-auto custom-scrollbar border border-border">
            {parsedOutput ? (
              viewMode === 'tree' ? (
                <ParsedCertView output={parsedOutput} />
              ) : (
                <pre className="text-muted-foreground whitespace-pre-wrap break-all break-words max-w-full">
                  {parsedOutput}
                </pre>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <FileText size={48} className="mb-4 opacity-20" />
                <p>Parsed details will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
