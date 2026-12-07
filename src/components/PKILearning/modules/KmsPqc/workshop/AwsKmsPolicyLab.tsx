// SPDX-License-Identifier: AGPL-3.0-only
import React, { useId, useMemo, useState } from 'react'
import { ShieldCheck, ShieldAlert, Cloud, Code, FileJson, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { validateKmsPqcPolicy, type SampleCreateKeyRequest } from '../utils/kmsPolicyEngine'

// An IAM policy for the people who create KMS keys. kms:CreateKey is governed
// by IAM policy, not by a key policy (the key does not exist yet).
const INITIAL_JSON = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowKeyAdministration",
      "Effect": "Allow",
      "Action": ["kms:DescribeKey", "kms:ListKeys", "kms:TagResource"],
      "Resource": "*"
    }
  ]
}`

const SIGNING_SOLUTION = `    ,{
      "Sid": "CreateMlDsaSigningKeysOnly",
      "Effect": "Allow",
      "Action": "kms:CreateKey",
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "kms:KeySpec": ["ML_DSA_65", "ML_DSA_87"],
          "kms:KeyUsage": "SIGN_VERIFY"
        }
      }
    }`

// Optional extra, kept apart from the signing-only solution: a second creation path
// for key-establishment keys. It is recognised as the optional ML-KEM pattern, and it
// stops the signing-only check from completing because that path is not a signing key.
const ML_KEM_OPTIONAL = `    ,{
      "Sid": "CreateMlKemKeyEstablishmentKeysOnly",
      "Effect": "Allow",
      "Action": "kms:CreateKey",
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "kms:KeySpec": ["ML_KEM_768", "ML_KEM_1024"],
          "kms:KeyUsage": "ENCAPSULATE_DECAPSULATE"
        }
      }
    }`

const SAMPLE_REQUESTS = [
  { id: 'signer', label: 'ML-DSA-65 for signing', spec: 'ML_DSA_65', usage: 'SIGN_VERIFY' },
  {
    id: 'kem',
    label: 'ML-KEM-768 for key establishment',
    spec: 'ML_KEM_768',
    usage: 'ENCAPSULATE_DECAPSULATE',
  },
  { id: 'mismatched', label: 'ML-KEM-768 for signing', spec: 'ML_KEM_768', usage: 'SIGN_VERIFY' },
] as const satisfies ReadonlyArray<SampleCreateKeyRequest & { id: string; label: string }>

export const AwsKmsPolicyLab: React.FC = () => {
  const [policyJson, setPolicyJson] = useState(INITIAL_JSON)
  const id = useId()
  const [requestId, setRequestId] = useState<string>(SAMPLE_REQUESTS[0].id)
  const request = SAMPLE_REQUESTS.find((sample) => sample.id === requestId) ?? SAMPLE_REQUESTS[0]
  const validation = useMemo(() => validateKmsPqcPolicy(policyJson, request), [policyJson, request])
  const requestResult = validation.request

  const insertSnippet = (snippet: string) => {
    const insertPos = policyJson.lastIndexOf(']')
    if (insertPos !== -1) {
      setPolicyJson(
        policyJson.substring(0, insertPos) + snippet + '\n  ' + policyJson.substring(insertPos)
      )
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h2 className="type-section-title">AWS KMS Policy Lab</h2>
        <p className="text-muted-foreground mt-2">
          Explore the structure of a sample IAM policy fragment for post-quantum signing-key
          creation. AWS KMS offers ML-DSA keys for signing (key specs <code>ML_DSA_44</code>,{' '}
          <code>ML_DSA_65</code>, <code>ML_DSA_87</code>, key usage <code>SIGN_VERIFY</code>).
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Your task: add an <code>Allow</code> statement for <code>kms:CreateKey</code> whose
          condition limits <code>kms:KeySpec</code> to ML-DSA specs and requires{' '}
          <code>kms:KeyUsage</code> to be <code>SIGN_VERIFY</code>. The sample solution allows{' '}
          <code>ML_DSA_65</code> and <code>ML_DSA_87</code> and leaves out <code>ML_DSA_44</code>;
          that is a policy choice, so add <code>ML_DSA_44</code> if your policy needs the smallest
          parameter set. The solution snippet is signing-only and completes the task. Optional
          extra: a separate snippet adds a second creation path for ML-KEM key-establishment keys (
          <code>ML_KEM_768</code>, <code>ML_KEM_1024</code>) with key usage{' '}
          <code>ENCAPSULATE_DECAPSULATE</code>. The optional pattern is detected on its own row, but
          that path is not a signing key, so the signing-only check reports incomplete while it is
          present; remove it to return to the signing-only result. Neither is an account-wide
          permissions result.
        </p>
      </div>

      <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
        This local sample checks every CreateKey Allow path in the declared fragment. It supports
        only Allow, literal kms:DescribeKey, kms:ListKeys, kms:TagResource and kms:CreateKey
        actions, Resource * (or its one-element array), and one StringEquals or
        StringEqualsIgnoreCase block using kms:KeySpec and kms:KeyUsage. Unsupported features remain
        incomplete; they are not an AWS deny verdict. In production, use your provider’s tools to
        evaluate the full policy/request context and test both intended access and unintended
        grants.
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="min-w-0 glass-panel overflow-hidden flex flex-col h-[500px]">
          <div className="bg-muted px-4 py-2 flex justify-between items-center border-b gap-2 flex-wrap">
            <span className="font-mono text-xs flex items-center gap-2 min-w-0 truncate">
              <FileJson size={14} className="shrink-0" /> key-admin-iam-policy.json
            </span>
            <div className="flex flex-wrap gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => insertSnippet(SIGNING_SOLUTION)}
                className="h-6 type-small px-2 shrink-0 max-md:min-h-touch"
              >
                Insert Solution Snippet
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => insertSnippet(ML_KEM_OPTIONAL)}
                className="h-6 type-small px-2 shrink-0 max-md:min-h-touch"
              >
                Insert optional ML-KEM snippet
              </Button>
            </div>
          </div>
          <textarea
            aria-label="key-admin-iam-policy.json editor"
            value={policyJson}
            onChange={(e) => setPolicyJson(e.target.value)}
            spellCheck={false}
            className="w-full h-full p-4 font-mono text-sm bg-transparent border-none outline-none resize-none text-foreground leading-relaxed max-md:min-h-touch"
          />
        </div>

        {/* Validation Dashboard */}
        <div className="min-w-0 glass-panel p-6 flex flex-col justify-between h-[500px] overflow-y-auto">
          <div>
            <h3 className="type-block-title mb-6 flex items-center gap-2">
              <Cloud size={20} /> Declared sample subset check
            </h3>

            <div className="space-y-3">
              <ValidationRow label="Valid JSON syntax" isSuccess={validation.isValidJson} />
              <ValidationRow
                label="All features are in the declared sample subset"
                isSuccess={validation.isSupportedSubset}
              />
              <ValidationRow
                label="A supported Allow path names kms:CreateKey"
                isSuccess={validation.allowsCreateKey}
              />
              <ValidationRow
                label="Every CreateKey Allow restricts KeySpec to ML-DSA"
                isSuccess={validation.restrictsKeySpecToMlDsa}
              />
              <ValidationRow
                label="Every CreateKey Allow requires SIGN_VERIFY"
                isSuccess={validation.requiresSignVerify}
              />
              <ValidationRow
                label="No TLS-like condition names detected (limited check)"
                isSuccess={validation.usesOnlyRealConditionKeys}
              />
              <ValidationRow
                label="One optional ML-KEM creation pattern detected"
                isSuccess={validation.allowsMlKemKeyEstablishment}
              />
            </div>
          </div>

          <div className="mt-6">
            {validation.isComplete ? (
              <div className="bg-success/10 border border-success/30 p-4 rounded-lg flex gap-3 text-foreground">
                <ShieldCheck size={28} className="shrink-0 text-success" />
                <div>
                  <h4 className="type-block-title mb-1">Sample constraints satisfied</h4>
                  <p className="text-sm opacity-90">
                    All CreateKey Allow paths in this supported sample fragment require the selected
                    ML-DSA signing-key conditions. This does not establish effective account
                    permissions: other policies, principals, boundaries and request context are
                    outside this sample.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg flex gap-3 text-status-error">
                <ShieldAlert size={28} className="shrink-0" />
                <div className="w-full">
                  <h4 className="type-block-title text-status-error mb-1">
                    Incomplete sample check
                  </h4>
                  <p className="text-sm opacity-90">
                    {validation.errorMessage ?? 'The policy does not meet the task yet.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <section aria-labelledby={id} className="glass-panel space-y-3 p-4 text-sm">
        <h3 id={id} className="type-block-title">
          Try a sample CreateKey request
        </h3>
        <p className="text-muted-foreground">
          Compare the key specification and intended use with the supported IAM fragment above.
          Creating a key and authorizing a later cryptographic operation are separate decisions.
        </p>
        <label htmlFor={`${id}-request`} className="block font-medium">
          Sample key request
        </label>
        {/* eslint-disable-next-line no-restricted-syntax -- Native <select> preserved for form semantics and Playwright combobox/selectOption tests */}
        <select
          id={`${id}-request`}
          value={requestId}
          onChange={(event) => setRequestId(event.target.value)}
          className="w-full rounded-md border border-input bg-background p-2 sm:w-auto max-md:min-h-touch"
        >
          {SAMPLE_REQUESTS.map((sample) => (
            <option key={sample.id} value={sample.id}>
              {sample.label}
            </option>
          ))}
        </select>
        <p>
          <code>{request.spec}</code> with <code>{request.usage}</code>
        </p>
        <p role="status" aria-label="CreateKey sample result">
          {requestResult?.outcome === 'matching-allow'
            ? `The request matches an Allow in this sample fragment. Matching statement numbers: ${requestResult.statements.join(', ')}.`
            : requestResult?.outcome === 'no-matching-allow'
              ? 'No Allow in this sample fragment matches the request.'
              : requestResult?.outcome === 'invalid-combination'
                ? 'The selected key specification and usage are incompatible.'
                : 'The fragment needs valid JSON in the supported subset before checking the request.'}
        </p>
        <a
          href="https://docs.aws.amazon.com/kms/latest/developerguide/symm-asymm-choose-key-spec.html"
          className="text-primary underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          AWS KMS key specification reference
        </a>
      </section>

      <div className="glass-panel p-5 space-y-2 text-sm text-muted-foreground">
        <h3 className="type-block-title flex items-center gap-2">
          <Info size={16} /> What a policy cannot do: require post-quantum TLS
        </h3>
        <p>
          AWS KMS endpoints accept hybrid post-quantum TLS (ECDH with ML-KEM), but no IAM or key
          policy condition can require it. It is a client setting: for example, in the AWS SDK for
          Java 2.x, build the AWS CRT HTTP client with <code>postQuantumTlsEnabled(true)</code>{' '}
          (aws-crt-client 2.30.22 or later). To check that it is in use, look at the{' '}
          <code>tlsDetails.keyExchange</code> field of the call's CloudTrail entry, which shows a
          hybrid group such as <code>X25519MLKEM768</code>.
        </p>
        <p>
          AWS KMS offers ML-KEM key specs (ML_KEM_512, ML_KEM_768, ML_KEM_1024) and hybrid
          post-quantum TLS. AWS pages differ on the edges: the AWS KMS hybrid post-quantum TLS page
          says all endpoints, including FIPS 140-3 validated endpoints, in the Regions where AWS KMS
          is available; the AWS PQ readiness page lists FIPS and non-FIPS endpoints in commercial
          and US GovCloud Regions as launched; and the Infrastructure security in AWS KMS page says
          hybrid post-quantum TLS is supported in all Regions except the China Regions and is not
          supported on AWS GovCloud (US) FIPS endpoints, so check the endpoint and Region you use.
          Data encrypted under KMS symmetric keys uses AES-256-GCM. ML-KEM keys are for key
          establishment, not signing, and use the key usage <code>ENCAPSULATE_DECAPSULATE</code>.
          Using one needs the <code>kms:Encapsulate</code> and <code>kms:Decapsulate</code>{' '}
          permissions; <code>kms:Decapsulate</code> hands the shared secret to the caller in
          plaintext, so grant it narrowly.
        </p>
      </div>
    </div>
  )
}

function ValidationRow({ label, isSuccess }: { label: string; isSuccess: boolean }) {
  return (
    <div className="border-t border-border pt-3 first:border-t-0 first:pt-0 flex items-center justify-between">
      <span className="text-sm font-medium">{label}</span>
      <div
        className={`w-5 h-5 rounded-full flex items-center justify-center ${isSuccess ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'}`}
      >
        {isSuccess ? <ShieldCheck size={12} /> : <Code size={12} />}
      </div>
    </div>
  )
}
