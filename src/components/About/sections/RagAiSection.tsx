// SPDX-License-Identifier: AGPL-3.0-only
import { ShieldAlert } from 'lucide-react'
import { ClosedSection } from '@/components/grammar'

export function RagAiSection() {
  return (
    <ClosedSection
      id="pqc-assistant"
      title="PQC Assistant"
      summary="Answers from the Hub's own records · no language model"
    >
      <div className="prose prose-invert max-w-none">
              <p className="text-muted-foreground">
                The PQC Assistant answers from the Hub&apos;s own records. When you ask a question,
                it looks through those records on your device &mdash; algorithms, standards,
                threats, compliance certifications, migration products, leaders, glossary terms and
                lessons &mdash; and shows the closest match first, with its source and a link to the
                exact page or section in the Hub.
              </p>
              <p className="text-muted-foreground mt-3">
                It does not write answers of its own: every answer is a record the Hub already
                holds. It can still pick a record that is not the one you meant, or one that has
                since changed, so open the source it names and check it before relying on an answer
                for a decision. When the Hub holds nothing on a question, it says so and shows the
                closest records instead of guessing.
              </p>
              <p className="text-muted-foreground mt-3">
                There is no language model behind it, so there is nothing to download and no API key
                to enter.
              </p>
              <div className="mt-4 flex items-start gap-3 p-3 rounded-lg bg-status-warning/10 border border-status-warning/30">
                <ShieldAlert className="text-status-warning mt-0.5 shrink-0" size={16} />
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Data routing notice:</strong> your question is
                  answered on your device from files the Hub itself serves. The question is also
                  recorded in Google Analytics as a usage event, scrubbed of email addresses, web
                  addresses, IP addresses and long key-like strings and cut to 80 characters, so we
                  can see what visitors ask. It is sent to no other outside service.
                </p>
              </div>
      </div>
    </ClosedSection>
  )
}
