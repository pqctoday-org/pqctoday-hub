// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'long-term-validation',
    id: 'embedding-ocsp-response-at-signing-time-cannot',
    question:
      'Why can an OCSP response embedded at signing time not prove validity thirty years later?',
    answer: [
      'An OCSP (Online Certificate Status Protocol) response carries its own digital signature, whose responder certificate and cryptographic algorithm also expire or weaken over decades.',
      'IETF RFC 6960 requires every definitive OCSP response to be digitally signed by the issuing authority or an authorized responder key.',
      'IETF RFC 4998 explains that a timestamp must be renewed when its public-key or hash algorithm is no longer secure.',
      'ETSI EN 319 102-1 also notes that revocation status issued too early can miss a revocation occurring before signature creation.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'inline-pades-b-lta-document-timestamps-versus',
    question:
      'Should a 50-year medical archive use inline PAdES-B-LTA document timestamps or external RFC 4998 Evidence Records?',
    answer: [
      'Inline PAdES-B-LTA keeps each PDF self-contained for standard PDF verifiers, whereas external RFC 4998 Evidence Records scale better across huge, multi-format archives.',
      'ETSI EN 319 142-1 specifies PAdES-B-LTA for PDF documents by embedding validation data and appending a new Document Time-stamp to each file.',
      'IETF RFC 4998 groups any type of data object into a Merkle hash tree so one timestamp covers an entire batch during renewal.',
      'ETSI TS 119 511 recognizes both signature augmentation and RFC 4998 evidence records, including hash-tree renewal when an older hash algorithm weakens.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'difference-cades-archive-timestamp-v2-archive-timestamp',
    question:
      'What is the difference between CAdES archive-timestamp-v2 and archive-timestamp-v3, and which one do validators expect?',
    answer: [
      'CAdES archive-timestamp-v2 from ETSI TS 101 733 is deprecated, so new signatures use archive-timestamp-v3, and v2 remains only for handling legacy signatures.',
      'ETSI EN 319 122-1 specifies that archive-timestamp-v3 pairs the timestamp with an ats-hash-index-v3 attribute, an unsigned index listing hashes of protected components.',
      'When validating archive-timestamp-v3, a verifier recalculates hashes of certificates, revocation data, and unsigned attributes and trusts only items matching ats-hash-index-v3.',
      'ETSI EN 319 122-1 forbids creating new archive-timestamp-v2 attributes, while allowing systems to extend existing legacy v2 signatures by adding archive-timestamp-v3.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'rfc-4998-evidence-record-syntax-uses-merkle',
    question:
      'How does RFC 4998 Evidence Record Syntax use Merkle hash trees to renew millions of archived files?',
    answer: [
      "RFC 4998 hashes each archived file into a leaf of a Merkle hash tree and requests one single timestamp for the tree's root hash.",
      'To verify an individual file later, a reduced hash tree is enough, meaning the small set of hashes connecting that file to the root.',
      "When a timestamp's signing key or algorithm weakens, Timestamp Renewal wraps the existing Archive Timestamp under a fresh timestamp without rehashing every file.",
      "When the tree's underlying hash algorithm loses security, Hash-Tree Renewal builds a new hash tree with a stronger hash algorithm over the files and prior timestamps.",
    ],
  },
  {
    section: 'long-term-validation',
    id: 'recover-ltv-status-after-ocsp-responder-returns',
    question:
      'How do you recover LTV status after an OCSP responder returns unknown or times out during signing?',
    answer: [
      'LTV (Long-Term Validation) data can be embedded after signing by fetching valid OCSP or CRL status before the signing certificate expires.',
      "Adobe states that embedding validation elements can occur after signature creation, before certificate expiration ends the issuer's duty to provide revocation status.",
      'IETF RFC 6960 notes that an OCSP unknown response means the responder does not recognize the certificate, so verifiers cannot rely on it.',
      "The European Commission's DSS documentation explains that revocation fallback tries OCSP or CRL sources until one succeeds, then appends B-LT and B-LTA unsigned attributes.",
    ],
  },
  {
    section: 'long-term-validation',
    id: 'ltv-enabled-message-signed-pdf-means',
    question: 'What does the LTV enabled message in a signed PDF mean?',
    answer: [
      'An LTV (Long-Term Validation) enabled message means the PDF embeds the validation material needed to verify the signature long after signing.',
      'Adobe states that those required elements include the signing certificate chain, certificate revocation status, and possibly a timestamp.',
      'ETSI EN 319 142-1 defines the Document Security Store (DSS) and Document Time-stamp extensions in PAdES-B-LT and PAdES-B-LTA to carry this validation material inside the PDF.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'pades-b-lta-keeps-pdf-signature-valid',
    question:
      'How does PAdES-B-LTA keep a PDF signature valid after both the signer and TSA certificates expire?',
    answer: [
      'PAdES-B-LTA embeds validation data for the signer and each Time-Stamping Authority (TSA) inside the PDF Document Security Store (DSS) and chains new Document Time-stamps over them.',
      'ETSI EN 319 142-1 specifies that the DSS dictionary stores certificates and revocation information such as CRLs or OCSP responses inside the PDF.',
      "Before the last Document Time-stamp's TSA certificate expires or its algorithm weakens, the archive adds DSS data validating that timestamp and appends a fresh Document Time-stamp.",
      'Repeating this DSS and Document Time-stamp chain extends long-term integrity across decades even after every earlier certificate has expired.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'incremental-pdf-updates-dss-dictionary-work-without',
    question:
      'How do incremental PDF updates and the DSS dictionary work without breaking the original signature hash?',
    answer: [
      'A PDF signature hashes only the exact byte range listed in its ByteRange entry, while incremental updates append new data after the original file ends.',
      'ISO 32000-1 specifies that incremental updates append changes to the end of the PDF without rewriting or altering the original file contents.',
      "Because those earlier bytes stay untouched, ISO 32000-1 notes that the original signature's byte range is preserved and its digest still validates.",
      'ETSI EN 319 142-1 describes updating the Document Security Store (DSS) dictionary through incremental updates too, so validation data can be added later.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'adobe-acrobat-say-timestamped-signature-not-ltv',
    question: 'Why does Adobe Acrobat say a timestamped signature is not LTV enabled?',
    answer: [
      'Adobe Acrobat requires the full signing certificate chain and revocation status embedded inside the PDF, not just a timestamp, for Long-Term Validation (LTV).',
      'Adobe explains that without embedded revocation status, a signature cannot be validated after its certificate expires because issuing authorities stop providing status data.',
      'ETSI EN 319 142-1 specifies storing all signer and timestamp authority certificates and revocation records in the PDF Document Security Store (DSS) dictionary.',
      'Adobe documents that you can fix a timestamped PDF while online by right clicking the signature, choosing Add Verification Information, and saving the file.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'eidas-article-34-legally-require-using-qualified',
    question: 'Does eIDAS Article 34 legally require using a qualified preservation service?',
    answer: [
      'No, the eIDAS Regulation does not create a general legal obligation to use a qualified preservation service, so organizations may operate internal renewal archives.',
      'Recital 21 of eIDAS states that the regulation establishes a legal framework for trust services without creating a general obligation to use them.',
      'The European Commission notes that organizations can preserve long-term validity through periodic B-LTA augmentation, which renews embedded validation data and archive timestamps.',
      'Using a qualified preservation service under Article 34 uses a regulated provider to extend qualified signature trustworthiness, while national formal rules still apply.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'qualified-preservation-differ-from-eidas-2-0',
    question:
      'How does qualified preservation differ from eIDAS 2.0 qualified electronic archiving?',
    answer: [
      'A qualified preservation service extends the cryptographic trustworthiness of qualified signatures and seals, whereas a qualified electronic archiving service preserves any electronic data or documents.',
      'Under eIDAS Article 34, a qualified preservation service uses procedures and technologies to keep qualified electronic signatures trustworthy beyond their technological validity period.',
      'Under eIDAS 2.0 Articles 45i and 45j, a qualified electronic archiving service receives, stores, retrieves, and deletes signed or unsigned records with presumptions of integrity and origin.',
      'Recital 66 of eIDAS 2.0 explains that when archived records contain qualified signatures or seals, the archiving service may also rely on qualified preservation services.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'qualified-electronic-archiving-service-under-eidas-2',
    question: 'What is a qualified electronic archiving service under eIDAS 2.0?',
    answer: [
      'A qualified electronic archiving service is a regulated service from a qualified trust service provider that receives, stores, retrieves, and deletes electronic records over long periods.',
      'Under eIDAS 2.0 Article 45j, the provider uses procedures and technologies that keep archived data durable, legible, and protected against loss or unauthorized alteration.',
      'Under Article 45i, records kept in this archive carry a legal presumption of data integrity and accurate origin throughout the preservation period, backed by automated reports.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'eu-dss-mark-pades-b-lt-signature',
    question: 'Why does EU DSS mark a PAdES-B-LT signature INDETERMINATE for revocation freshness?',
    answer: [
      'EU Digital Signature Services (DSS) returns INDETERMINATE when embedded revocation data is older than the policy allows relative to the best-signature-time, the earliest proven signing time.',
      'The EU DSS documentation states that the RevocationFreshness check fails if revocation data was issued at or before the best-signature-time plus the configured time constraint.',
      'ETSI EN 319 102-1 explains that revocation freshness checks verify that status data is recent enough to prove the certificate was not revoked before signing.',
      'EU DSS enforces a revocation update when the issuance time is too old, so embedding fresher revocation data is the way to clear this check.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'shell-model-chain-model-differ-historical-certificate',
    question: 'How do the shell model and chain model differ in historical certificate validation?',
    answer: [
      'In historical validation, the shell model requires every certificate in the chain to be valid at the same validation time, while the chain model checks issuance times.',
      'ETSI EN 319 102-1 defines the shell model as requiring all X.509 certificates in the chain to be valid at one given validation time.',
      'By contrast, ETSI EN 319 102-1 defines the chain model as requiring each certificate authority certificate to be valid when issuing the next certificate.',
      "Under the chain model, the signer's end-entity certificate only needs to be valid when creating the signature, and revocation checking runs for each certificate in the chain.",
    ],
  },
  {
    section: 'long-term-validation',
    id: 'steps-upgrade-pades-b-t-file-pades',
    question: 'What steps upgrade a PAdES-B-T file to PAdES-B-LTA before certificate expiry?',
    answer: [
      'To upgrade a PAdES-B-T file to PAdES-B-LTA, collect all certificates and fresh revocation records, embed them in a Document Security Store dictionary, and add a Document Time-stamp.',
      'ETSI EN 319 142-1 specifies gathering every certificate and Certificate Revocation List or Online Certificate Status Protocol response needed to validate both the signer and timestamp authority.',
      'Those validation records are added inside a PDF Document Security Store (DSS) dictionary via an incremental update, which appends data without altering earlier signed bytes.',
      'Finally, ETSI EN 319 142-1 requires appending an RFC 3161 Document Time-stamp dictionary with SubFilter ETSI.RFC3161 over the updated PDF to reach PAdES-B-LTA.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'renewal-timestamps-still-needed-files-sit-s3',
    question: 'Are renewal timestamps still needed if files sit in S3 Object Lock storage?',
    answer: [
      'Yes, renewal timestamps remain necessary because cloud storage locks only protect files inside one storage system, whereas timestamps provide portable cryptographic proof.',
      'Amazon Web Services states that S3 Object Lock uses a write-once-read-many (WORM) model to prevent Amazon S3 objects from being deleted or overwritten.',
      'RFC 4998 explains that hash and public-key algorithms weaken over time, requiring periodic timestamp renewal over the data and prior timestamps before algorithms fail.',
      'ETSI EN 319 142-1 notes that the B-LTA level helps validate a signature after algorithms weaken or validation data expires, during both preservation and transmission.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'changed-etsi-ts-101-903-xades-en',
    question: 'What changed between ETSI TS 101 903 XAdES-A and EN 319 132 XAdES-B-LTA?',
    answer: [
      'ETSI EN 319 132-1 replaced older XAdES forms with four harmonized baseline levels, B-B, B-T, B-LT, and B-LTA, and tightened optionality to improve interoperability.',
      'ETSI EN 319 132-1 explains that each baseline level requires specific XML qualifying properties suitably profiled to reduce optionality across business and government use cases.',
      'Annex D of ETSI EN 319 132-1 deprecates older TS 101 903 v1.3.2 properties, including the legacy ArchiveTimeStamp element, forbidding them in new XAdES signatures.',
      'Instead, XAdES-B-LTA uses the ArchiveTimeStamp property defined in the v1.4.1 XML namespace, which had already replaced the older one in TS 101 903 V1.4.2.',
    ],
  },
  {
    section: 'long-term-validation',
    id: 'xml-canonicalization-work-xades-whitespace-changes-break',
    question:
      'How does XML canonicalization work in XAdES, and why do whitespace changes break signatures?',
    answer: [
      'XML canonicalization converts an XML document into one standard byte sequence before hashing, but it keeps whitespace inside text content so editing that whitespace breaks the signature.',
      'W3C XML Signature specifies that the required CanonicalizationMethod algorithm runs on the SignedInfo element before signature calculations so logically equivalent XML produces identical bytes.',
      'W3C Canonical XML 1.1 normalizes UTF-8 encoding, line breaks, attribute order, superfluous namespaces, and whitespace inside tags or outside the document element.',
      'However, W3C Canonical XML 1.1 retains all whitespace inside character content, so inserting or removing a space there changes the canonicalized bytes and breaks digest verification.',
    ],
  },
  {
    section: 'qualified-signatures',
    id: 'must-spanish-bank-notary-automatically-accept-estonian',
    question:
      'Must a Spanish bank or notary automatically accept an Estonian qualified electronic signature?',
    answer: [
      'No, while Spain must legally recognize an Estonian qualified electronic signature as qualified, private banks and notaries are not automatically forced to accept it for every transaction.',
      'Under eIDAS Article 25 and eIDAS 2.0 Article 24a, a qualified electronic signature based on a qualified certificate from one Member State is recognized across all Member States.',
      'A qualified electronic signature carries the equivalent legal effect of a handwritten signature, but eIDAS Recital 21 states that it creates no general obligation to use trust services.',
      'Moreover, eIDAS Article 2(3) leaves national contract law and formal procedural requirements untouched, so Spanish rules requiring in-person notarization or specific bank procedures still apply.',
    ],
  },
  {
    section: 'qualified-signatures',
    id: 'printing-digitally-signed-pdf-green-checkmark-preserve',
    question:
      'Does printing a digitally signed PDF with a green checkmark preserve a qualified signature?',
    answer: [
      'No, printing a digitally signed PDF removes the electronic cryptographic data, so a paper copy showing a green checkmark is not a valid qualified electronic signature.',
      'Under eIDAS Article 3, an electronic signature is data in electronic form attached to or logically associated with other electronic data.',
      'Under eIDAS Article 26, a qualified signature must also detect any subsequent change in the signed electronic data, which a static paper printout cannot verify.',
    ],
  },
  {
    section: 'qualified-signatures',
    id: 'eidas-qualified-electronic-signature-differ-from-pasted',
    question:
      'How does an eIDAS qualified electronic signature differ from a pasted scanned signature?',
    answer: [
      'An eIDAS qualified electronic signature uses a qualified certificate and certified signing device, whereas a pasted scanned image is only a basic electronic signature.',
      'Under eIDAS Article 3, a basic electronic signature is simply electronic data attached to other electronic data, with no built-in proof of identity or tampering.',
      'By contrast, eIDAS Articles 3 and 26 require a qualified signature to be uniquely linked to the signer and to detect any later change in the signed data.',
      'Under eIDAS Article 25, only a qualified electronic signature automatically carries the same legal effect as a handwritten signature across the European Union.',
    ],
  },
  {
    section: 'qualified-signatures',
    id: 'qualified-electronic-signature-matter-counterparties-already',
    question:
      'Why does a qualified electronic signature matter if counterparties already accept DocuSign or Adobe Sign?',
    answer: [
      'A qualified electronic signature matters when European law requires handwritten form, because standard commercial signing plans do not provide qualified status automatically.',
      'Docusign states that qualified electronic signatures are an add-on to its standard plans and are used for regulated or high-value agreements requiring rigorous signer identification.',
      'Under the European eIDAS regulation, only a qualified electronic signature has the same automatic legal effect as a handwritten signature across all member states.',
      'For standard electronic signatures, national law decides their legal weight, so counterparties accepting a platform does not replace statutory handwritten requirements.',
    ],
  },
  {
    section: 'qualified-signatures',
    id: 'practical-difference-qualified-electronic-signature-qualifie',
    question:
      'What is the practical difference between a qualified electronic signature and a qualified electronic seal for company invoices?',
    answer: [
      'A qualified electronic signature belongs to a natural person and equals a handwritten signature, while a qualified electronic seal belongs to a legal entity like a company.',
      'Under the European eIDAS regulation, a qualified electronic seal carries a legal presumption that the invoice data is unchanged and truly came from that organization.',
      'Electronic seals serve as evidence that a legal person issued an electronic document, making them fit automated company billing systems where no individual signs each invoice.',
    ],
  },
  {
    section: 'timestamping',
    id: 'happens-signers-certificate-revoked-retroactively-key-compro',
    question:
      "What happens when a signer's certificate is revoked retroactively for key compromise, and can an archive timestamp still save older documents?",
    answer: [
      'An archive timestamp can still save older signed documents only if it proves the signature existed before the key compromise date.',
      'RFC 5280 defines an invalidity date on a certificate revocation list (CRL) showing when a private key was suspected compromised, which can predate when the authority revoked it.',
      'RFC 3161 explains that a trusted time-stamp establishes proof that a signature existed before certificate revocation, while RFC 4998 renews archive timestamps before earlier mechanisms fail.',
      'ETSI EN 319 102-1 notes that long-term validation material helps validate signatures when a certificate is revoked after signing, whereas signatures lacking prior proof cannot be confirmed.',
    ],
  },
  {
    section: 'timestamping',
    id: 'eidas-qualified-timestamps-compare-anchoring-document-hashes',
    question:
      'How do eIDAS qualified timestamps compare to anchoring document hashes on a public blockchain for long-term proof of existence?',
    answer: [
      'An eIDAS qualified electronic timestamp carries an automatic European legal presumption of accurate time and unchanged data, whereas anchoring a hash on a public blockchain does not.',
      'Qualified timestamps rely on an audited Qualified Trust Service Provider (QTSP) linked to Coordinated Universal Time, while NIST describes blockchains as distributed ledgers without a central authority.',
      'Under eIDAS 2.0, even qualified electronic ledgers carry legal presumptions of chronological ordering and integrity only when created and managed by one or more QTSPs.',
      'For long-term cryptographic renewal, RFC 4998 lets archive timestamps be renewed periodically before older hash or signature algorithms weaken.',
    ],
  },
  {
    section: 'timestamping',
    id: 'qualified-trust-service-provider-read-confidential-contracts',
    question:
      'Can a Qualified Trust Service Provider read confidential contracts when they are sent for timestamping or preservation?',
    answer: [
      'A time-stamping authority cannot read a contract because it only receives a one-way cryptographic hash, which is a fixed mathematical fingerprint of the file.',
      'RFC 3161 requires a time-stamping authority to timestamp only a hash representation of the data rather than the original document.',
      'For long-term signature preservation, ETSI TS 119 511 explains that organizations can submit only document hashes for confidentiality reasons while keeping the contracts locally.',
      'When full documents are stored with a qualified electronic archiving service instead, eIDAS 2.0 requires the service to preserve their confidentiality throughout the retention period.',
    ],
  },
  {
    section: 'trust-providers',
    id: 'adobe-acrobat-reader-verify-eu-trusted-list',
    question:
      'Does Adobe Acrobat Reader verify EU Trusted List qualified signatures out of the box, or does it need a specific setting?',
    answer: [
      'Adobe states that Adobe Acrobat and Acrobat Reader include built-in support for the European Union Trusted List (EUTL) out of the box through automatic updates.',
      'Adobe states that Acrobat downloads a monthly EUTL snapshot automatically with internet access, and users can trigger a manual refresh under Preferences, Trust Manager, and Update Now.',
      'Adobe warns that Acrobat checks a local snapshot rather than the live EUTL, so member state changes can take up to 30 days plus 14 days to appear.',
      'Adobe adds that Acrobat does not integrate with external qualified validation services, so its qualified signature banner reflects only the last checked local EUTL snapshot.',
    ],
  },
  {
    section: 'trust-providers',
    id: 'eidas-2-0-rules-qualified-electronic-archiving',
    question:
      'When do the eIDAS 2.0 rules for qualified electronic archiving and free EUDI Wallet qualified signatures take effect?',
    answer: [
      'Regulation (EU) 2024/1183, known as eIDAS 2.0, entered into force on 20 May 2024, twenty days after its 30 April 2024 Official Journal publication.',
      'After a 21 May 2025 Article 45j deadline, the European Commission adopted qualified electronic archiving Implementing Regulation (EU) 2025/2532 on 16 December 2025, taking effect 6 January 2026.',
      'Member States had to provide a European Digital Identity (EUDI) Wallet within 24 months of the wallet implementing rules, meaning by 24 December 2026.',
      'Each EUDI Wallet must let natural persons create qualified electronic signatures free of charge by default, though Member States may limit free use to non-professional purposes.',
    ],
  },
  {
    section: 'trust-providers',
    id: 'qualified-trust-service-providers-eu-trusted-list',
    question:
      'Who are the Qualified Trust Service Providers on the EU Trusted List, and who supervises them?',
    answer: [
      "Qualified Trust Service Providers (QTSPs) on the EU Trusted List are organizations granted qualified status by a Member State's national supervisory body to provide qualified trust services.",
      'Under eIDAS, each QTSP must fund an audit at least every 24 months by an accredited conformity assessment body and submit the report within three working days.',
      "National supervisory bodies review those audits, can order extra inspections, and notify the national authority that maintains each Member State's signed Trusted List.",
      'Each Member State publishes its own national Trusted List electronically, and the European Commission compiles them at the EU level into one consolidated Trusted List.',
    ],
  },
  {
    section: 'trust-providers',
    id: 'organizations-qtsp-issued-old-employee-certificates-shuts',
    question:
      'What should organizations do when a QTSP that issued old employee certificates shuts down or loses qualified status?',
    answer: [
      'Signatures created while the Qualified Trust Service Provider (QTSP) held qualified status remain verifiable if backed by a trusted timestamp and preserved validation data from before termination.',
      'European Commission DSS documentation explains that trust service entries are never removed from Trusted Lists, keeping status history so validators can confirm past qualification at signing time.',
      'Organizations can augment existing signatures to Baseline LTA (long-term archive) level by embedding remaining certificates and revocation data with archive timestamps before endpoints go offline.',
      'Under eIDAS, a ceasing QTSP must maintain an up-to-date termination plan keeping evidence accessible, while organizations move new employee certificates to another active QTSP.',
    ],
  },
]
