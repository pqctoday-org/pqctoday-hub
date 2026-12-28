// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  Database,
  Shield,
  Lock,
  Bot,
  Server,
  ArrowRight,
  AlertTriangle,
  FileCheck,
  Eye,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { TagChip, RoleButton } from '@/components/grammar'

// ── Introduction Component ───────────────────────────────────────────────

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  return (
    <div className="space-y-8 w-full">
      {/* Section 1: AI Data Pipeline Threats */}
      <LearnSection
        sectionId="pipeline-threats"
        title="AI Data Pipeline: The Quantum Threat Surface"
        icon={<Database size={20} className="text-primary" />}
        defaultOpen={true}
      >
        <p className="text-foreground/80 leading-relaxed">
          Every AI system depends on a <strong>data pipeline</strong> — the flow from raw data
          ingestion through preprocessing, storage, training, and inference. Each stage involves
          cryptographic operations that protect data confidentiality and integrity. With the advent
          of cryptographically relevant quantum computers (CRQCs), the public-key parts of these
          protections face a serious threat.
        </p>

        <div className="glass-panel p-4 border-l-4 border-status-warning">
          <h3 className="type-block-title flex items-center gap-2">
            <AlertTriangle size={16} className="text-status-warning" />
            Harvest Now, Decrypt Later (HNDL)
          </h3>
          <p className="text-sm text-foreground/70 mt-1">
            Adversaries can intercept and store encrypted training data today, then decrypt it when
            a CRQC becomes available. For proprietary datasets worth millions in curation costs,
            this is a direct intellectual property theft vector. The{' '}
            <strong>data&apos;s value outlives</strong> the encryption protecting it.
          </p>
        </div>

        <h3 className="type-block-title mt-4">Cryptographic Touchpoints</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              stage: 'Data Ingestion',
              crypto: 'TLS key exchange (ECDH → hybrid ECDH + ML-KEM)',
              risk: 'Channel harvest exposes raw training data',
            },
            {
              stage: 'Data Signing',
              crypto: 'Manifest signatures (ECDSA → ML-DSA)',
              risk: 'Forged manifests enable data poisoning',
            },
            {
              stage: 'Storage Encryption',
              crypto: 'Key wrapping (RSA → ML-KEM plus symmetric key wrapping)',
              risk: 'HNDL on encrypted datasets',
            },
            {
              stage: 'Model Output',
              crypto: 'Model signing (RSA/ECDSA → ML-DSA)',
              risk: 'Tampered models produce biased outputs',
            },
          ].map((item) => (
            <div key={item.stage} className="glass-panel p-3">
              <p className="text-sm font-bold text-foreground">{item.stage}</p>
              <p className="text-xs text-primary mt-1">{item.crypto}</p>
              <p className="text-xs text-status-warning mt-1">{item.risk}</p>
            </div>
          ))}
        </div>

        <p className="text-sm text-foreground/70 mt-2">
          <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> replaces ECDH for key exchange, and{' '}
          <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> replaces ECDSA/RSA for digital
          signatures.
        </p>
        <ReadingCompleteButton />
        <SectionQuestions section="pipeline-threats" />
      </LearnSection>

      {/* Section 2: Synthetic Data & Model Collapse */}
      <LearnSection
        sectionId="synthetic-data"
        title="The Synthetic Data Crisis: Model Collapse & Authenticity"
        icon={<FileCheck size={20} className="text-primary" />}
      >
        <p className="text-foreground/80 leading-relaxed">
          As AI-generated content spreads across the internet, researchers have asked what happens
          when models are trained on data produced by other models. The result known as{' '}
          <InlineTooltip term="Model Collapse">model collapse</InlineTooltip> is conditional, not
          universal. Shumailov et al. found that training on model-generated content caused
          irreversible defects, where the tails of the original data distribution disappear, in the
          settings they studied (variational autoencoders, Gaussian mixture models and language
          models). Gerstgrasser et al. found that replacing real data with each generation&apos;s
          synthetic data tends toward collapse, while accumulating synthetic data alongside the
          original real data avoided it in their experiments. Synthetic data can also help: the
          phi-1 code model was trained on filtered web data together with synthetically generated
          textbooks and exercises. The risk therefore depends on how real and synthetic data are
          mixed, not on synthetic data as such. Provenance records help you know what you are
          training on and let you select and review it; they do not by themselves determine training
          quality.
        </p>

        <div className="glass-panel p-4 border-l-4 border-status-error">
          <h3 className="type-block-title">
            One Illustrative Collapse Scenario (fictional numbers)
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-foreground/70">
            <span className="px-2 py-1 rounded bg-status-success/20 text-status-success">
              Gen 0: 100% Human Data
            </span>
            <ArrowRight size={14} className="text-muted-foreground" />
            <span className="px-2 py-1 rounded bg-status-warning/20 text-status-warning">
              Gen 2: 50% Synthetic
            </span>
            <ArrowRight size={14} className="text-muted-foreground" />
            <span className="px-2 py-1 rounded bg-status-error/20 text-status-error">
              Gen 5: 83% Synthetic — quality falls in this scenario
            </span>
          </div>
        </div>

        <h3 className="type-block-title mt-4">Cryptographic Defenses</h3>
        <ul className="list-disc list-inside space-y-2 text-sm text-foreground/80">
          <li>
            <strong>
              <InlineTooltip term="Content Credentials">Content Credentials (C2PA)</InlineTooltip>
            </strong>
            : Signed metadata embedded in content files — signer identity, creation tool, edit
            assertions. A consumer can check who signed the claims and whether the signed content
            was altered; a valid signature does not show that content is accurate or human-made.
          </li>
          <li>
            <strong>Cryptographic provenance chains</strong>: Hash-chain-based data lineage tracking
            where each transformation appends a signed entry to an append-only log.
          </li>
          <li>
            <strong>AI watermark detection</strong>: Identifying invisible watermarks embedded by AI
            generators (SynthID, statistical LLM watermarks) to flag content that carries one;
            finding no watermark proves nothing.
          </li>
        </ul>

        <div className="glass-panel p-4 border-l-4 border-primary mt-3">
          <h4 className="type-block-title flex items-center gap-2">
            <Shield size={16} className="text-primary" />
            PQC Imperative
          </h4>
          <p className="text-sm text-foreground/70 mt-1">
            Provenance signatures must stay trustworthy for as long as the data is used, potentially
            decades. Provenance records signed with ECDSA, RSA-PSS or Ed25519 become forgeable
            post-CRQC, allowing retroactive injection of synthetic data into verified datasets.
            Migrating to <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> signatures removes that
            quantum forgery risk for the signature algorithm. C2PA 2.4 does not allow ML-DSA;
            version 2.5 (October 2026) adds ML-DSA-44, ML-DSA-65 and ML-DSA-87. Trust in the signer,
            its key management and what its claims say remains a separate question.
          </p>
        </div>
        <ReadingCompleteButton />
        <SectionQuestions section="synthetic-data" />
      </LearnSection>

      {/* Section 3: Model Weight Protection */}
      <LearnSection
        sectionId="model-weights"
        title="Model Weight Protection & IP Security"
        icon={<Lock size={20} className="text-primary" />}
      >
        <p className="text-foreground/80 leading-relaxed">
          <InlineTooltip term="Model Weights">Model weights</InlineTooltip> are the crown jewels of
          an AI organization — billions of parameters representing multi-million dollar intellectual
          property (IP). Against Harvest-Now-Decrypt-Later (HNDL), protect the keys that encrypt the
          weights with quantum-resistant key establishment such as ML-KEM. Separately, sign models
          with ML-DSA to protect their integrity.
        </p>

        <h3 className="type-block-title mt-4">Three Layers of Protection</h3>
        <div className="space-y-3">
          {[
            {
              layer: 'Encryption at Rest',
              description:
                'Model files encrypted with AES-256-GCM, keys wrapped under a key established with ML-KEM. Even if storage is compromised, weights remain protected.',
              classical: 'RSA-2048 key wrapping',
              pqc: 'ML-KEM-768 / ML-KEM-1024',
              icon: <Lock size={16} className="text-primary" />,
            },
            {
              layer: 'Encryption in Transit',
              description:
                'Model distribution via TLS 1.3 with hybrid key exchange. Prevents interception during deployment to inference endpoints.',
              classical: 'ECDH P-256 (TLS 1.3)',
              pqc: 'X25519MLKEM768 / SecP256r1MLKEM768 hybrid (TLS 1.3, RFC 10024)',
              icon: <Shield size={16} className="text-primary" />,
            },
            {
              layer: 'Encryption in Use',
              description:
                'Model loaded inside a Trusted Execution Environment (TEE) — weights decrypted only within hardware-isolated memory.',
              classical: 'ECDSA attestation',
              pqc: 'PQC attestation (AES memory encryption stays; AES-256 gives more margin)',
              icon: <Eye size={16} className="text-primary" />,
            },
          ].map((item) => (
            <div key={item.layer} className="glass-panel p-4 flex gap-3">
              <div className="p-2 rounded-lg bg-primary/10 self-start">{item.icon}</div>
              <div>
                <h4 className="type-block-title">{item.layer}</h4>
                <p className="text-sm text-foreground/70 mt-1">{item.description}</p>
                <div className="flex flex-wrap gap-4 mt-2 text-xs">
                  <span className="text-status-error">Classical: {item.classical}</span>
                  <span className="text-status-success">PQC: {item.pqc}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <h3 className="type-block-title mt-4">Model Signing & Attestation</h3>
        <p className="text-sm text-foreground/70">
          Just as{' '}
          <Link to="/learn/code-signing" className="text-primary hover:underline">
            code signing
          </Link>{' '}
          verifies software integrity, <strong>model signing</strong> uses digital signatures to
          prove a model has not been tampered with. The algorithm registry of{' '}
          <strong>Sigstore</strong>, a signing project, lists ML-DSA as experimental and not yet
          operational. A signed attestation can also record{' '}
          <InlineTooltip term="Model Provenance">provenance</InlineTooltip> (who trained the model,
          on what data, when, and with what hyperparameters) if the publisher includes it.
        </p>
        <p className="text-sm text-foreground/70 mt-2">
          See also:{' '}
          <Link to="/learn/confidential-computing" className="text-primary hover:underline">
            Confidential Computing & TEEs
          </Link>{' '}
          for hardware-enforced model protection during inference.
        </p>
        <ReadingCompleteButton />
        <SectionQuestions section="model-weights" />
      </LearnSection>

      {/* Section 4: Agentic AI */}
      <LearnSection
        sectionId="agentic-ai"
        title="Agentic AI: Identity, Delegation & Commerce"
        icon={<Bot size={20} className="text-primary" />}
      >
        <p className="text-foreground/80 leading-relaxed">
          <InlineTooltip term="Agentic AI">Agentic AI</InlineTooltip> represents a paradigm shift —
          autonomous agents acting on behalf of users, making decisions, executing transactions, and
          communicating with other agents without continuous human oversight. This creates entirely
          new cryptographic challenges: how do you authenticate a machine? How do you delegate
          authority securely? How do agents trust each other?
        </p>

        <h3 className="type-block-title mt-4">Machine Identity vs Human Identity</h3>
        <p className="text-sm text-foreground/70">
          AI agents need cryptographic credentials — certificates, tokens, keys — that are{' '}
          <strong>not tied to a human session</strong>. Unlike a user who logs in once, an agent may
          operate for hours or days, delegating sub-tasks to other agents, each needing its own
          verifiable identity.
        </p>

        <h3 className="type-block-title mt-4">Delegation Chains</h3>
        <div className="glass-panel p-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <TagChip className="px-3 py-1.5 bg-primary/20 text-primary">Human</TagChip>
            <ArrowRight size={14} className="text-muted-foreground" />
            <TagChip className="px-3 py-1.5 border-[1.5px] bg-chip-info-bg text-chip-info-fg border-chip-info-border">
              Coordinator Agent
            </TagChip>
            <ArrowRight size={14} className="text-muted-foreground" />
            <TagChip className="px-3 py-1.5 border-[1.5px] bg-chip-warn-bg text-chip-warn-fg border-chip-warn-border">
              Task Agent
            </TagChip>
            <ArrowRight size={14} className="text-muted-foreground" />
            <TagChip className="px-3 py-1.5 border-[1.5px] bg-chip-ok-bg text-chip-ok-fg border-chip-ok-border">
              Service
            </TagChip>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            In a delegation design like this one, each hop carries a signed{' '}
            <InlineTooltip term="Delegation Token">delegation token</InlineTooltip> — a
            cryptographic credential granting limited authority with scope, expiration, and a
            signature chain back to the original delegating human. For post-quantum tokens, RFC 9964
            (May 2026) defines how ML-DSA signatures are carried in JOSE (JSON Object Signing and
            Encryption), which JSON Web Tokens use, and in COSE, its counterpart for the binary CBOR
            format.
          </p>
        </div>

        <h3 className="type-block-title mt-4">Agentic Commerce</h3>
        <p className="text-sm text-foreground/70">
          When agents transact on behalf of users — purchasing goods, negotiating contracts,
          managing subscriptions — a signature alone is not enough. One sample architecture, not a
          requirement of any standard: sign each order so it can be attributed, protect payment
          details in transit, and check every delegation hop. A signature shows which key signed;
          the system must also establish <strong>identity</strong> (which agent this is),{' '}
          <strong>authorization</strong> (what it may do, within what scope and until when),{' '}
          <strong>replay protection</strong> (nonces or timestamps) and{' '}
          <strong>key governance</strong> (issuance, rotation and revocation). In a post-quantum
          design ML-DSA can supply the signatures and ML-KEM the key establishment, with a symmetric
          cipher encrypting the data: a KEM generates a shared secret key and a symmetric scheme
          encrypts under it (NIST SP 800-227).
        </p>

        <div className="glass-panel p-4 border-l-4 border-status-warning mt-3">
          <h4 className="type-block-title flex items-center gap-2">
            <AlertTriangle size={16} className="text-status-warning" />
            Quantum Threat to Agent Systems
          </h4>
          <p className="text-sm text-foreground/70 mt-1">
            Agent communication channels harvested today can be decrypted post-CRQC to reconstruct
            entire transaction histories, business strategies, and negotiation patterns. Long-lived
            agent credentials (certificates with 1-year validity) are exposed once a CRQC exists: it
            could forge the agent&apos;s identity and impersonate it. That is a forgery risk, not
            harvest-now-decrypt-later, which concerns encrypted data. NIST IR 8547 (final, October
            2026) deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them
            after 2035. NIST said on 3 December 2026 that it will soon release a revised, more
            aggressive deprecation timeline. EO 14412 and OMB M-26-15 set earlier deadlines for US
            federal high value assets and high impact systems, not national security systems: 31
            December 2030 for key establishment and 31 December 2031 for digital signatures.
          </p>
        </div>

        <p className="text-sm text-foreground/70 mt-3">
          Related:{' '}
          <Link to="/learn/api-security-jwt" className="text-primary hover:underline">
            API Security & JWT
          </Link>{' '}
          for PQC migration patterns for JWT/DPoP tokens.
        </p>
        <ReadingCompleteButton />
        <SectionQuestions section="agentic-ai" />
      </LearnSection>

      {/* Section 5: Scale */}
      <LearnSection
        sectionId="scale"
        title="Protecting Data at Scale: Petabyte-Era Cryptography"
        icon={<Server size={20} className="text-primary" />}
      >
        <p className="text-foreground/80 leading-relaxed">
          AI systems operate at a scale that challenges conventional cryptographic approaches —
          training datasets measured in petabytes, billions of inference requests per day, thousands
          of models across global deployments. That scale turns key scope (per object, per dataset
          or per tenant), channel protection and model-integrity checks into design decisions rather
          than fixed rules.
        </p>

        <h3 className="type-block-title mt-4">Privacy-Preserving Machine Learning</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              tech: 'Homomorphic Encryption',
              desc: 'Compute on encrypted data without decrypting. Common libraries use ring learning-with-errors schemes, and the Homomorphic Encryption Standard gives separate parameter tables for classical and quantum attack-cost estimates. Quantum resistance therefore depends on the scheme and the parameters chosen, and is an estimate rather than a proof. Channels and key management still need their own protection.',
              badge: 'Scheme- and parameter-dependent',
            },
            {
              tech: 'Federated Learning',
              desc: 'Participants share model updates (gradients) instead of raw data. Shared gradients can leak training data (Zhu et al., Deep Leakage from Gradients), so deployments add protection such as secure aggregation, homomorphic encryption or differential privacy. Whether the channels and key agreement inside those protections are quantum-vulnerable has to be checked for each deployment.',
              badge: 'Depends on the protection used',
            },
            {
              tech: 'Secure MPC',
              desc: 'Joint computation without revealing inputs. Protocols differ: the Chou-Orlandi oblivious transfer is a tweak of Diffie-Hellman key exchange, so a quantum computer would break it, while other constructions rest on different assumptions. Check the assumptions of the protocol you actually use.',
              badge: 'Depends on the construction',
            },
            {
              tech: 'Differential Privacy',
              desc: 'Calibrated noise limits what any observer of the output can learn about one individual (NIST SP 800-226). It is not an encryption scheme, so it does not protect data in transit or at rest, and it depends on a trust model: in the central model the data curator must be trusted, and in the local model each individual adds noise before sending.',
              badge: 'Not a cryptographic scheme',
            },
          ].map((item) => (
            <div key={item.tech} className="glass-panel p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-foreground">{item.tech}</p>
                <TagChip className="px-2 py-0.5 rounded border bg-status-warning/20 text-status-warning border-status-warning/50">
                  {item.badge}
                </TagChip>
              </div>
              <p className="text-xs text-foreground/70 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>

        <h3 className="type-block-title mt-4">Key Management at Scale</h3>
        <p className="text-sm text-foreground/70">
          One common design is a hierarchical key management service (KMS) with envelope encryption:
          root keys wrap intermediate keys, which wrap data encryption keys (DEKs), and{' '}
          <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> can be the KEM used to establish the
          wrapping keys higher in the hierarchy. This is a sample architecture, not a requirement:
          how many keys you manage, what each key covers and how it is wrapped follow your threat
          model and the volume of data each key protects.
        </p>
        <ReadingCompleteButton />
        <SectionQuestions section="scale" />
      </LearnSection>

      {/* AI-Assisted Migration & the Human-Review Gate (Applied Quantum §5.7) */}
      <LearnSection
        sectionId="ai-assisted-migration"
        title="AI-Assisted Migration: the Human-Review Gate"
        icon={<Bot size={24} className="text-primary" />}
      >
        <p className="text-sm text-foreground/80">
          LLMs and code assistants are increasingly used to <em>accelerate</em> a PQC migration:
          finding crypto call-sites, drafting entries for a Cryptography Bill of Materials (CBOM),
          suggesting algorithm swaps, and rewriting config. They are powerful, but cryptographic
          changes are exactly where a confident-but-wrong suggestion is most dangerous. Treat AI as
          a drafting tool behind a mandatory <strong>human-review gate</strong> &mdash; never an
          unattended committer of cryptographic change.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg p-4 border border-primary/30 bg-primary/5">
            <div className="flex items-center gap-2 mb-1">
              <FileCheck size={16} className="text-primary" />
              <span className="text-sm font-bold text-foreground">Good fits for AI assistance</span>
            </div>
            <ul className="space-y-1 text-xs text-foreground/80 list-disc pl-4">
              <li>Surfacing candidate crypto call-sites for human triage.</li>
              <li>Drafting CBOM entries and migration-ticket boilerplate.</li>
              <li>Summarizing vendor docs and standards for reviewers.</li>
            </ul>
          </div>
          <div className="rounded-lg p-4 border border-destructive/30 bg-destructive/5">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={16} className="text-destructive" />
              <span className="text-sm font-bold text-foreground">Must pass the review gate</span>
            </div>
            <ul className="space-y-1 text-xs text-foreground/80 list-disc pl-4">
              <li>Any algorithm or parameter selection (e.g. ML-KEM vs hybrid).</li>
              <li>Generated key-management or crypto-config code.</li>
              <li>Anything merged into production crypto paths.</li>
            </ul>
          </div>
        </div>

        <div className="rounded-lg p-4 border border-border bg-muted/40">
          <div className="flex items-center gap-2 mb-1">
            <Eye size={16} className="text-primary" />
            <span className="text-sm font-bold text-foreground">Provenance: record the assist</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Tag every AI-assisted migration change with its provenance &mdash; which tool/model
            produced the suggestion and who reviewed and approved it. This audit trail is what lets
            a reviewer (and a future auditor) distinguish a verified human decision from an
            unverified machine suggestion.
          </p>
        </div>

        <p className="type-small text-muted-foreground">
          Source: Applied Quantum PQC Migration Framework §5.7 (AI-assisted migration).
        </p>
        <ReadingCompleteButton />
        <SectionQuestions section="ai-assisted-migration" />
      </LearnSection>

      {/* CTA */}
      <ReaderSection sectionId="end-of-module" kind="end" className="border-primary/20 text-center">
        <h3 className="type-block-title mb-2">Ready for the Workshop?</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Explore 7 interactive tools: audit AI pipelines, verify data authenticity, configure model
          protection, design agent authentication, simulate agentic commerce, build agent-to-agent
          protocols, and plan PQC migration at scale.
        </p>
        <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="gap-2">
          Start Workshop <ArrowRight size={16} />
        </RoleButton>
      </ReaderSection>
    </div>
  )
}
