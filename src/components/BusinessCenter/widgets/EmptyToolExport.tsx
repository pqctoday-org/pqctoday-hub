// SPDX-License-Identifier: AGPL-3.0-only
import { FramePanel, RecordExportBar } from '@/components/grammar'

const unavailable = () => {}

export function EmptyToolExport({ title }: { title: string }) {
  return (
    <FramePanel label={title + ' — Export'} as="section">
      <p className="type-small text-muted-foreground">Not saved</p>
      <RecordExportBar
        disabled
        onSave={unavailable}
        onCopy={unavailable}
        onPrint={unavailable}
        downloads={[{ id: 'markdown', label: 'Markdown', onSelect: unavailable }]}
      />
    </FramePanel>
  )
}
