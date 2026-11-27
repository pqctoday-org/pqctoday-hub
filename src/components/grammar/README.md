# UX grammar components

One copy of each piece; pages only compose. Import from `@/components/grammar` (the barrel
`index.ts`). The spec is the UX grammar handoff v2.1; the section column below names the part of it
each piece implements. Facts live in one table each: chips in `chipRegistry.ts`, verbs in
`verbs.ts`, record types in `src/data/recordTypes.ts`, colours and type styles in
`src/styles/grammarTokens.json` (generated into `grammar-tokens.css`; run
`npm run gen:grammar-tokens`).

**Rule for lanes:** a published prop keeps its name and meaning. New behaviour arrives as a new
optional prop, listed in the change log at the end of this file.

## Element rules (section 2)

| Export                                   | File                            | Props (main ones)                                                                                                                                                                            | Section  |
| ---------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `Chip`                                   | `Chip.tsx`                      | `family`, `word` (typed per family), optional `value` (Confidence), `date` (Verified), `from` (Seeded)                                                                                       | 2.1      |
| `ChipRow`                                | `Chip.tsx`                      | `chips: ChipProps[]`, `label`; Source and Evidence on one row throws in development                                                                                                          | 2.1      |
| `CHIP_FAMILIES`, `chipWordSpec`          | `chipRegistry.ts`               | the table of words, tones and glyphs                                                                                                                                                         | 2.1      |
| `RoleButton`                             | `RoleButton.tsx`                | `emphasis` `primary` / `secondary` (default) / `quiet`, `dense`; the existing `Button` set to a role                                                                                         | 2.2      |
| `FacetPill`                              | `FacetPill.tsx`                 | `label`, `pressed`, `onToggle`, `count`; a toggle with `aria-pressed`                                                                                                                        | 2.2      |
| `VERBS`, `verbLabel`, `verbIcon`         | `verbs.ts`                      | `verbLabel('add', 'risk')` gives "Add risk"                                                                                                                                                  | 2.3      |
| `ProvenanceLine`                         | `FixedLines.tsx`                | `reviewed`, `draftedByAi`, `verified`, `dateless`, `sourceHref`                                                                                                                              | 2.5      |
| `NoticeLine` (part B)                    | `FixedLines.tsx`                | `notA`, `onMore` or `moreHref`                                                                                                                                                               | 2.5      |
| `EmptyState`                             | `FixedLines.tsx`                | `thing`, `reason`, `action`                                                                                                                                                                  | 2.5      |
| `Expander`                               | `FixedLines.tsx`                | `title`, `defaultOpen`, `open`, `onOpenChange`                                                                                                                                               | 2.5      |
| `DataSourceLine`                         | `FixedLines.tsx`                | `name`, `updated`                                                                                                                                                                            | 2.5      |
| type styles                              | `src/styles/grammar-tokens.css` | classes `type-hero`, `type-section-title`, `type-block-title`, `type-eyebrow`, `type-body`, `type-small`, `type-button`, `type-chip`, `type-code`, `type-field` (the page title is not here) | 2.6      |
| `recordTypes`, `labelFor`, `countryName` | `src/data/recordTypes.ts`       | the 46-type table, label dictionary (D6)                                                                                                                                                     | 2.10, D6 |

## Page parts A to I (section 4.1)

| Part | Export                  | Props (main ones)                                                                                                                      |
| ---- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| A    | `PageHeader`            | `breadcrumb`, `title`, `summary`, `count`, `forYou`, `titleClassName`                                                                  |
| B    | `NoticeLine`            | see above                                                                                                                              |
| C    | `PageTabBar`            | `tabs` (`slug`, `label`, `hidden`), `value`, `onChange`, `label`; at most 6 tabs; arrows, Home, End                                    |
| D    | `LensBar`               | `dimensions` (`dimension`, `options`, `value`, `available`, `notMappedPercent`), `onChange`                                            |
| E    | `FilterRow`             | `facetKey`, `facets`, `value`, `onFacetChange`, `search`, `view`                                                                       |
| F    | `RecordRow`             | `tag`, `title`, `titleFromSummary`, `meta`, `chips`, `onOpen`, `selected`; keeps `data-record-tag`                                     |
| G    | `ListFooter`            | `shown`, `total`, `onShowMore`                                                                                                         |
| H    | `RecordViewer`          | `record` (`ViewerRecord`, null is closed), `onClose`, `onAskAssistant`, `onCopyLink`, `onSave`, `onOpenRelated`, `onEndorse`, `onFlag` |
| H    | `KnowledgeRecordViewer` | `tag`, `onClose`, `onOpenRelated`, `extra`, `feedbackCategory`: the viewer filled from the knowledge file by tag                       |
| I    | `RelatedPanel`          | `items` (`tag`, `title`, `type`, `phrase`, `relation`), `relations`, `onOpen`, `title`                                                 |

## Section blocks 1 to 12 (section 4.2)

Every block takes `title`, `hideTitle`, `status` (`ready`, `loading`, `empty`, `error`, `partial`),
`emptyThing`, `activeFilter`, `onClearFilters`, `onSuggest`, `onRetry`, `onReport`, `partialNote`,
`skeleton` (section 3.3) through `BlockFrame`.

| #   | Export           | Block props                                                                                                                    |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `RecordList`     | `rows`, `total`, `toRow`, `onOpen`, `openTag`, `pageSize` (25)                                                                 |
| 2   | `DataTable`      | `columns` (`key`, `header`, `render`, `numeric`, `phone`), `rows`, `getTag`, `onOpen` (left out: a read-only table), `openTag` |
| 3   | `CompareBlock`   | `fields`, `columns` (3 at most), `onRemove`                                                                                    |
| 4   | `StatTiles`      | `tiles` (`id`, `label`, `value`, `hint`, `onSelect`, `pressed`)                                                                |
| 5   | `ChartPanel`     | `children` (the chart), `table`, `source`, `bars` (phone)                                                                      |
| 6   | `CardGrid`       | `cards` (`id`, `title`, `body`, `chips`, `action`)                                                                             |
| 7   | `AccordionGroup` | `items`, `defaultOpenId`                                                                                                       |
| 8   | `TimelineLanes`  | `lanes`, `onOpen`, `sequence` (a message sequence: lanes are parties, items carry `seq`)                                       |
| 9   | `WizardStep`     | `step`, `total`, `question`, `options`, `value`, `onChange`, `onContinue`, `onBack`, `last`                                    |
| 10  | `Workbench`      | `controls`, `run`, `instrument`                                                                                                |
| 11  | `ProseBlock`     | `sections` (`id`, `heading`, `body`)                                                                                           |
| 12  | `StepStrip`      | `steps`, `currentId`, `doneIds`, `onSelect`, `label`                                                                           |

## Guided flow step parts (section 7.2)

`FieldTable` (`rows` of `field`, `value`, `meaning`, optional `type`: headed Field · Value · What it means, plus Type when a row has one; block 2 in its read-only form) and `CodeSection` (`code`, `language`: the step's code in the fixed collapsed expander "Code · what this step calls"). `FIELD_TABLE_HEADERS` and `CODE_SECTION_TITLE` hold the words.

## Heading levels, Related slot and Back to record (r2-grammar-core)

| Export                                                                                        | File                                     | What it is                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageSection`                                                                                 | `headingLevel.tsx`                       | A page section: an H2 in the Section title style (`title`, `hideTitle`, `id`). Blocks inside it are H3, a card title inside a block H4.                                                                                                                                                                                                                                                                                   |
| `Heading`, `HeadingLevelProvider`, `HeadingLevelBelow`, `useHeadingLevel`, `nextHeadingLevel` | `headingLevel.tsx`                       | The contract: a heading takes the level of the place it sits in. `BlockFrame` draws its title at that level (H2 straight under the page's H1) and hands the next level to its content. The viewer sets H2 for its title and H3 for its slots. A page inside a drawer (`PageHeader headingLevel={2}`) wraps its blocks in `<HeadingLevelProvider level={3}>`. A component with its own H2 does the same for what it holds. |
| `relatedFromLinks`, `useRelatedRecords`, `relationTableOf`                                    | `relatedAdapter.tsx`                     | The Related slot (V8): the knowledge file's links of a tag, active records once, with `relation` and, for an approved pair only, the sentence. `RecordViewer` uses it for any record that brings no `related` list, so every viewer shows its links.                                                                                                                                                                      |
| `RecordReturnBar`, `useRecordReturnStore`, `useViewerReplaced`, `assistantShowing`            | `recordReturn.ts`, `RecordReturnBar.tsx` | Ask Assistant replaces the viewer; the Assistant (drawer or phone sheet) shows "Back to record" (`verbLabel('backToRecord')`). Nothing to wire on a page: the viewer starts the way back itself and `RightPanel` shows the bar.                                                                                                                                                                                           |

## URL contract (section 3.2)

`url/recordUrl.ts` (pure) and `url/useGrammarUrl.ts` (React Router): `parseGrammarSearch`,
`applyGrammarChange` (returns the new search and `push` or `replace`), `rewriteRecordAliases`
(old record keys to `?open=`, by page), `RECORD_KEY_ALIASES`, `TAB_KEY_ALIASES`,
`FACET_KEY_BY_PAGE`, `slugify`, `goPath`. Hooks: `useGrammarUrl(facetKey?)` and
`useRecordParam()` (`const [open, setOpen] = useRecordParam()`).

## Tool frame (section 7)

`ToolFrame` (`archetype`, `slots` keyed `T1`, `B`, `S`, `T2` to `T12`; `ARCHETYPE_SLOTS` says which
slots an archetype uses) and the shared components in `tool/components.tsx`: `EngineBar` (T3),
`Pkcs11Panel` (T9), `WizardFooter` (T6), `KnownAnswerTable` and `TamperTest` (T8), `Verdict`,
`ValueCard` and `OperationLog` (T7), `CheckYourself` (T10), `RecordExportBar` (T12),
`SeededFromLine` (S), `OriginChip`, `EvidenceChip`, `HowItRunsChip`, `OutputKindChip`. `StepStrip`
is block 12. The setup fields of T5 are in `tool/fields.tsx`: `PairedSlider` (a slider and a number
field with the same accessible name, units inside the field), `PickerField` (the picker rule: five
or fewer options are a segmented control, six or more a select, several choices check chips) and
`SwitchField` (yes/no). `DOWNLOAD_FORMAT_LABELS` names the formats of the Download menu and `BLANK_DOWNLOADS` is the menu of a blank tool.

The setup, run and output slots of a Playground tool (T5 to T7, `tool/outputs.tsx`): `ToolOutput` (the output in one order, operation log, value cards, verdict rows, test grid, tables, with the four states Ready, Running, Done and Error), `DeltaTable` (a table with a separate Δ column), `OperationBar` (T6: the operations in order, numbered when ordered, the next one primary and, on a phone, pinned full width at 48 px; Start over at the right) and `SetupSheet` (T5 on a phone: one row, "Setup · n settings · current value", opening a bottom sheet; in place from 768 px).

## Stories and guards

There is no Storybook in the Hub (adding it is a heavy dependency). `grammarStories.tsx` holds one
fixture per component group; `grammarStories.test.tsx` renders each in light and dark, runs an
axe check and fails when an exported component has no story. `grammarGuards.test.ts` fails on a
hard-coded colour or heading size in the grammar (and any increase elsewhere, against
`grammarGuards.baseline.json`), on a second record viewer, and on duplicated code in the grammar.

## Change log of published props

- 4.229.0: first publication.
- 4.229.0: `ProvenanceLine` with `draftedByAi` reads "✓ Reviewed by PQC Today" (no wording about how the draft was made). Props unchanged.
- 4.229.0: `RelatedPanel` gains the optional `relations` prop (the knowledge file's `relations` section) and `RelatedItem` the optional `relation`. A phrase shows only for a relation with `approved: true`; without the prop no phrase shows. `RecordViewer` passes an optional `relations` prop through. New pure helpers `relationApproved` and `relationSentence` (`relationPhrase.ts`) build a relation sentence only for an approved pair.
- 4.229.0: `ToolFrame` with the `fullPlayground` archetype is a container (`@container`) and puts T9 beside the main column only from 900 px of its own width (`@[900px]:grid-cols-...`) instead of from the 1,024 px window width; every other archetype keeps the `lg:` rule. Props unchanged. With the Assistant open below 1,440 px, the drawer on a Workbench route is 400 px wide (`Assistant/workbenchRoutes.ts`).
- 4.229.0 (site pages): `AccordionGroup` takes optional `openId` and `onOpenChange` (an open item held in the address, `?q=`); `PageHeader` takes optional `headingLevel` (2 inside a drawer); `roleButtonClass(emphasis, dense)` gives a link the look of a role button; `AccordionGroup`, `CardGrid`, `CompareBlock` and `TimelineLanes` now honour `emptyThing` (it was overridden).
- 4.229.0 (site pages, Revisions): `PageHeader.summary` takes text or text with a link (`ReactNode`); `ViewerRecord.provenance` is optional (a revision log entry is not a reviewed record and leaves the line out).
- 4.229.0 (site pages, Explore): `GridCard.action` takes an optional `ariaLabel` (a card whose action word repeats, such as Open, names its topic).
- 4.229.0 (site pages, About): `ProseSection` takes optional `hideHeading` (the body brings its own heading) and `dataAttrs` (data attributes on the section); `ProseBlock` takes optional `wide` (no 72-character cap on the reading column).
- 4.229.0 (site pages, Terms): `ProseBlock` sections are focusable targets (`tabIndex=-1`, a focus ring) so a `#slug` jump can focus its section.
- 4.229.0 (site pages, Editorial independence): new `NumberedProse` and `NumberedSection` (a page of numbered sections as one prose block, with `#4-export-compliance-and-sanctions` anchors and an `oldAnchorPrefix` for older addresses), used by Terms and Editorial independence.
- 4.229.0 (site pages, Sponsor): `GridCard.action` is optional (a card that only informs has none) and takes `external` (opens in a new tab); a `CardGrid` action whose `href` is a Hub address (`/...` or `#...`) is a router link inside a router.
- 4.229.0 (site pages, Business tools): `GridCard.dataAttrs`, `GridCard.action.dataAttrs` and `GridCard.action.state` (a catalogue's result and opener markers, and router state sent with a Hub link); `FilterRow.search.dataAttrs` (the search marker where focus returns).
- 4.229.0 (site pages, Business tools): `src/components/BusinessCenter/lib/outputKind.ts` names each Business tool's Output kind (the five words, the four corrections of handoff 7.3 and the Design worksheet of O12). The business-tools lane's `outputKind` field on the registry replaced it; the helper is gone and the pages read `tool.outputKind`.
- 4.229.0 (site pages, Playground index): `src/components/Playground/toolFrame/toolMeta.ts` is the Playground lane's route table (archetype and How it runs word); the index cards and the tool pages read the one file.
- 4.229.0 (catalog pages): new optional `keepKeys` second argument of `useGrammarUrl` and third
  argument of `rewriteRecordAliases`: old keys a page still uses as a filter are not rewritten to
  `?open=` (Timeline keeps `?country=`). New component `KnowledgeRecordViewer` (part H filled from
  the knowledge file by tag), with `relatedOf` and `toViewerRecord`.
- 4.229.0 (catalog pages): `ChartPanel` `children` is optional; without it the `bars` show at every
  width (a bar chart with values), not only on a phone.
- 4.229.0 (catalog pages, fixes): `RecordRow` is an `li` that holds the `role="button"` row (a list
  may only hold list items); the facet count no longer uses `opacity-80` (contrast on the
  selected fill).
- 4.229.0 (catalog pages): `DataTable` takes `sort`, `onSort` and `DataColumn.sortable` (a sortable
  header is a button with `aria-sort`); `ChartPanel` takes `onSelectBar` (each bar is a button).
- 4.229.0 (catalog pages, fixes): the record viewer sits at the panel layer (`z-panel`), above the top bar.
- 4.229.0 (catalog pages): `DataTable` takes `pageSize` (rows 25 at a time with the list footer);
  `KnowledgeRecordViewer` takes `onSave`.
- 4.229.0 (catalog pages): `PageTab.workshopTarget` (written as `data-workshop-target`).
- 4.229.0 (catalog pages, fixes): `RecordViewer` closes through the app's Escape stack (`useOverlayEscape`), so one Esc closes only the topmost overlay.
- 4.229.0 (catalog pages): `FilterRow` `search.focusToken` (raise the number to move focus to the search box).
- 4.229.0: `StatTile.extra` (more lines under the hint) and `LaneItem.chips` (chips after a lane item's label), both optional. `RecordRow` is a list item with the button inside it (the same change the foundation branch makes). `AccordionGroup.mountClosed` (false mounts an item's content only while it is open). `GridCard.tag` (a `data-record-tag` on the card). `PageTab.workshopTarget` (a `data-workshop-target` for a guided tour). `DataColumn.phoneText` (the text a title or meta column shows on a phone when `render` returns more than text). `FilterRow` draws no facet group when `facets` is empty (a page whose facet is a row of tiles). `RecordViewer` stacks at the panel level (`z-panel`), above the top bar, so its first row is not hidden under it.
- 4.229.0 (Migrate and operations pages): `Chip` takes an optional `title` (a hover note). `DataTable` takes optional `pageSize` and `total` (25 at a time with the list footer) and `printAll` (no height cap when printing). `TAB_KEY_ALIASES` gains the five Migrate tab keys. `GridCard` takes optional `selected`, `data` and `action.ariaLabel`. `StripStep` takes optional `data`. `StepStrip` takes optional `disabledIds`.
- 4.229.0, Learn tabs and quiz (all optional; without them a part renders as before):
  - `PageTab.dot`: a small in-progress mark, with the tab's title saying "In progress". `PageTabBar`
    `tabId` and `panelId`: the ids of the tabs and the panel the selected tab controls
    (`aria-controls`). Every tab carries `data-workshop-target="tab-<slug>"` for guided cues.
  - `GridCard.action.ariaLabel`, `.pressed` (a toggle card: `aria-pressed`, primary look when on)
    and `.targetId` (`data-workshop-target`). `CardGrid.columns={1}`: one full-width column.
  - `WizardStep`: `options`, `value` and `onChange` may be left out when the step has a `body`;
    `body`, `canContinue`, `finishLabel` (the word of the last step, "Start") and `continueTarget`.
    `WizardOption.describedBy` and `.inputRef`.
  - `WizardFooter.nextDisabled` and `.targets` (`data-workshop-target` of Back, Skip step, Run
    step and Next).
  - `RelatedItem.href` and `.external` (a row that is a link), `.extra` (chips and facts after the
    title) and `.note` (a line under the row).
  - `CheckYourself.controller` (the caller keeps the position, the picks and which answers are
    checked: choose, then Check answer, then the options lock) and `.finish` (the button that
    ends a run). `CheckQuestion.correctIds` (several right answers: check boxes), `.eyebrow` (a
    line above the question) and `.after(correct)` (a link or a follow-up under the feedback).
- 4.229.0 (Learn remainder): `WizardStep` takes optional `fitViewport` (a long `body` of controls scrolls in its own region named by the question, so the step fits `100dvh`, and its buttons stay at the bottom of the screen) and `statusLine` (a line under the body that stays in view). Without them a step renders as before.
- 4.229.0 (playground lane): `EngineBar` takes an optional `extra` node, drawn beside the status.
- 4.229.0 (playground lane): `PageHeader` takes an optional `meta` node under the title, and a breadcrumb `href` that starts with `/` is a client-side link inside a router.
- 4.229.0 (playground lane): `KnownAnswerRow.status` also takes `Warning` (a check that could not run, shown with "not tested"); new optional row fields `sourceHref`, `evidence` and `rawStatus`.
- 4.229.0 (playground lane): `OperationEntry.status` also takes `skipped`; new optional entry field `rawStatus` (kept as `data-operation-status`); `OperationLog` is a scrollable, focusable `role="log"` and shows a progress bar while a call runs.
- 4.229.0 (playground lane): `WizardFooter` takes optional `runLabel`, `running`, `nextDisabled` and `hideNext`.
- 4.229.0 (Business tools): new optional `StatTile.origin` (an Origin chip under the number) and `StatTile.valueTestId`;
  new optional `RecordExportBar` props `disabled` (a blank tool still shows its bar), `editedSinceSave`, an optional `saved.at` (the time is left out when it is not known), `saveTarget`, `onCopy`, `copied`, and Esc or a
  click elsewhere closes the Download menu; `SeededFromLine.onStartBlank` is now optional (a line
  that only names its sources) and `SeededFromLine.details` is new (what was seeded, closed until asked for); new exports `PairedSlider`, `PickerField`, `SwitchField`,
  `NO_CHOICE_LABEL`, `SEGMENTED_MAX` and `DOWNLOAD_FORMAT_LABELS`; new optional `PairedSlider.hideLabel` and `PairedSlider.rangeTarget`; new optional `Crumb.onNavigate`
  (a breadcrumb link that moves inside the app).
- 4.229.0 (r2-grammar-core): heading-level contract. `BlockFrame` titles and the headings inside blocks (card titles, accordion rows, prose sections, the timeline's undated note) and `RelatedPanel`, `ValueCard` and the viewer's "Source & trust" follow the level of the place they sit in (`headingLevel.tsx`); the default is H2 under the page's H1, so a block no longer jumps from H1 to H3. New `PageSection`. A block that sits under a heading of its own wraps in `HeadingLevelProvider` (the CRQC strip does). Props unchanged; the look is unchanged.
- 4.229.0 (r2-grammar-core): `RecordViewer` sits at the panel layer by default (a page passes no `className` for it); `ViewerRecord.related` left out means the viewer reads the links itself (`relatedAdapter.tsx`); `KnowledgeRecordViewer` passes the file's `relations` so an approved pair shows its sentence (`relatedOf` is the adapter's `relatedFromLinks`); `RelatedPanel` takes optional `loading`. New verb `backToRecord`.
- 4.229.0 (r2-grammar-core): Ask Assistant replaces the viewer. After `onAskAssistant` the viewer steps aside while the Assistant shows (`useRecordReturnStore`), Esc belongs to the Assistant, and "Back to record" (`RecordReturnBar`, in `RightPanel`) closes the Assistant, goes back to the page that held the record when the learner moved on, and puts the viewer in place with focus. Closing the Assistant any other way brings the viewer back too.
- 4.229.0 (phone screens): `PageTabBar` leaves a key press with Alt, Ctrl or Cmd held to the browser (Alt+Left is Back); no prop change.
- 4.229.0 (Compliance lane): `RelatedItem.inert` (a related record the Hub holds nothing for shows as text, with its `note` saying why, and no button); `RecordViewer.saved` (Save carries `aria-pressed` once the record is saved); `StatTile.title` (a hover note on a tile). `ComplianceDetailDrawer`, `PillarPipeline`, the Library pop-up and the framework and certificate pop-ups are gone: Compliance opens a framework (`FrameworkViewerHost`), a certificate (`CertificateViewerHost`), a library document or a timeline event (`KnowledgeRecordViewer`) in the one record viewer.
- 4.229.0 (Library parity): `ViewerRecord` takes optional `chips` (more chips after the status chip), `identityNote` (one line under the identity line) and `saved` (Save shows `aria-pressed`); `ViewerFact` takes optional `label` (a fact the page works out itself). `ViewerExtra` takes optional `status`, `chips`, `summary` (for a record whose file entry has none), `identityNote`, `saved`, `endorseUrl` and `flagUrl` (addresses the page prepared), `assistantQuestion` and `omitFacts` (own fields the page shows its own way). A month-only date in the file (`2020-09`) reads "Sep 2020". `LibraryRecordViewer` (in `components/Library`) fills the viewer for a Library document; it is a third filler beside `KnowledgeRecordViewer` and `MigrateRecordViewer`.
- 4.229.0 (Algorithms): `DataTable` takes optional `caption` (a caption for a screen reader), `rowAttrs` (data attributes on a row and its phone card, for a deep link's marker), `rowMarked` (rows the page has marked, tinted with the highlight tone), `select` (a pick column: a check box before the first column and beside the card on a phone; `DataSelect`) and `cellControls` (a click or Enter on a link or button inside a cell does not open the row); `DataColumn` takes optional `className` and `headerTitle`. `RecordRow` takes optional `leading` (a control beside the whole-row button) and `dataAttrs`. `CompareColumn` takes optional `fixed` (no Remove) and `note` (a word after the title), and a missing value in any row of a `CompareBlock` reads "Not recorded".
- 4.229.0 (Algorithms, Validation): `AccordionItem` takes optional `dataAttrs` (data attributes on the item, for a deep link's marker and a guided cue's target).
- 4.229.0 (Migrate and operations pages, round 2): `WizardOption.description` (a line under the label) and `.badge` (a chip after it); `WizardStep` takes optional `intro` (lines between the question and its options), `actions` (more controls after Back and Continue), `backLabel`, `backOnFirst` (Back also on step 1), `continueLabel` and `columns` (2 sets the options in two columns from 768 px); new export `WizardOptions` (the radiogroup of option cards, for a step that brings its own body); `FacetPill.icon` and `PickerOption.icon` (a small mark before the label of a check chip).
- 4.229.0 (playground, crypto labs, randomness analysers and calculators): new `ToolOutput` (optional `valuesSlot`, cards a tool draws itself), `DeltaTable` (cells may be nodes; on a phone each row is a record card), `OperationBar` (optional `extras`) and `SetupSheet` (all new, no existing prop changes); new verb `runWithoutHsm` ("Run without the HSM") in the verb dictionary. In the tool frame (`Playground/toolFrame`): `useToolParam` and `useToolStepParam` keep `alg`, `tab` and `step` in the address (in a frame only), `PlaygroundToolOutput` joins `ToolOutput` to the frame's session, and a tool whose output draws the operation log makes the frame leave its own out.
- 4.229.0 (playground, crypto labs, randomness analysers and calculators): `StepStrip` draws its list inside a scrolling wrapper (the list itself no longer scrolls, because the app gives a scrollable element a region role and that left the list items outside a list); `className` now sits on the wrapper. Props unchanged. In the tool frame, `useSyncedToolStep` keeps a wizard's step in the tool's own state and writes it to the address, `StepSections` shows a multi-demo tool one stage at a time, and `useRegisterToolDownloads` puts a tool's CSV in the frame's Download menu. The tool page route no longer starts a tool over when the tool changed `?step=` itself.
- 4.229.0 (playground lane, guided flows and protocol simulators): new `FieldTable` and `CodeSection` (`FieldTable.tsx`, a read-only `DataTable` and the fixed code expander). `DataTable.onOpen` is optional: left out, rows are not controls, the scrolling area takes focus and a phone card is a plain card. `TimelineLanes` takes optional `sequence` and `LaneItem.seq` (a message sequence: lanes are parties, messages numbered in order, no dates). `FacetPill` takes optional `title` and `disabled`; `PickerOption.title` reaches a check chip.
- 4.229.0 (Business tools, round 2): new verb `seedFromAssessment` ("Seed from my assessment"). `SeededFromLine` takes optional `onLoadSample`, `onSeedFromAssessment`, `assessmentReady` (false: the seed button is disabled and a "Needs data ›" cue links to `needsDataHref`, default `/assess`) and may have no `sources`. The Business tools use the shared `SetupSheet` (T5 on a phone: one row, "Setup · n settings · value", opens the fields as a bottom sheet; from 768 px the fields stay in the page); its `current` is now optional. `RecordExportBar` takes optional `pinSave` (Save full width at the bottom of a phone, above the navigation bar); `PinSaveOnPhoneContext` sets it for every record bar inside a frame. New URL hooks `useToolUrlParam`, `useToolStepParam` and `withToolParam` for the Business tool keys `step view mode lens group cell open` (`step` and `open` add a history entry, the rest replace it).
- 4.229.0 (Business tools, round 2): new `FormulaLine` (the formula behind a scenario model's numbers, one monospace line); `StatTiles` items carry `data-stat-tile` so a check can find every tile.
- 4.229.0 (Business tools, round 2): `useToolUrlParamOrLocal` is `useToolUrlParam` for a part that is also drawn without an address of its own (a Learn module embed, a unit test): with `routed` false, or outside a router, the value lives in the component.
- 4.229.0 (Business tools, round 2): `useToolUrlParam` shows the reader's choice at once and follows the address when it changes on its own (a router navigation is a transition and can wait behind a lazy part of the page). `useToolUrlParam`, `useToolUrlParamOrLocal` and `SetupSheet`, `FormulaLine` and `PinSaveOnPhoneContext` have stories; `SeededFromLine` and `RecordExportBar` props are optional.
- 4.229.0 (site pages, Simulation): `StepStrip` takes optional `orientation` (`vertical` stacks the stages in a column beside a panel), and `StripStep` takes optional `mark` (the circle's glyph, for a phase numbered from 0 or a closing stage), `detail` (a second line), `extra` (a marker after the label) and `trailing` (a node at the end, such as a progress ring). `Workbench` draws no instrument column when `instrument` is `null`: the controls then take the whole width.
- 4.229.0 (site pages, round 3): new verb `sendEnquiry` ("Send enquiry": an email opens in the reader's own program; nothing is collected); `GridCard.emphasis` (the card the page puts forward gets the highlight tone, without `aria-current`); `GridCard.action.onNavigate` (called when the card's link is followed).
- 4.229.0 (Learn): `ProvenanceLine` takes optional `dateless` (a text reviewed as a whole with no date kept for it reads "✓ Reviewed by PQC Today" without "verified <date>"; a `verified` date still shows when given). Used under the Visual tab's summary.
- 4.229.0 (r3 For You and Report): `BlockFrame` (and so every block) takes optional `description` (one line under the heading, Small style), `dataAttrs` (data attributes on the block's section) and `emptyReason` (an empty block with no filters draws the fixed empty state, "No [thing] yet." and a line on why, instead of the filter sentence). `RecordRow` takes optional `trailing` (a control after the whole-row button, such as a trust-path pop-up) and `hint` (a hover note on the row). `WizardOptions` takes optional `multiple`, `values` and `onToggle` (a step that takes several answers: a group of check boxes, each flipping on its own). `FacetPill` takes optional `targetId` (`data-workshop-target`). A `DataTable` with `printAll` also hides its phone cards when printing, so a printed page holds the table once.
- 4.229.0 (guided flows, round 3): the shared step bar of a guided flow. Verbs `nextStep` ("Next step"), `nextQuestion` ("Next question", now what Check yourself says) and `skipped` ("Skipped"). `WizardFooter` says "Next step" by default and takes optional `nextLabel`, `finishLabel` (the flow's own words for the next and last buttons) and `backOnFirst` (Back also on step 1); on a phone in a tool page its next operation (the run button while Next is hidden, otherwise Next) is pinned full width at 48 px above the bottom bar, from the exported `PINNED_NEXT_ON_PHONE` class that `OperationBar` uses too. `StepStrip` takes optional `skippedIds` (the skip mark and the word "Skipped" instead of a tick). `TimelineLanes` takes optional `selectedId` (a message sequence marks the chosen message with `aria-current`). `PickerOption.marker` (a chip that says how an option runs: in a select it sits in the option's row and the chosen option's marker stays beside the select). Tool frame: `useSyncedToolParam` keeps a picker or a lens that the tool holds in its own state in `?alg=` or `?tab=`; it replaces the second address helper (`useToolAddress`, `stepAddress`) and the frame's parameter writer, so `toolAddress.ts` is the one place that writes a tool's address.
- 4.229.0 (Business tools, round 3): `StripStep` takes optional `href` and `hrefState` (a step that goes to another page is a link: a Hub address is a router link inside a router, and `onSelect` still runs on a click); `ChartPanel` takes optional `formatValue` (how a phone bar's value reads), and an empty `source` draws no source line (a slot whose wording is not written yet).
- 4.229.0 (data, D9): the label dictionary (`LABEL_DICTIONARY` in `recordTypes.ts`) reads `country` as "Country" and `industry` or `industries` as "Industry". No part changed. A threat's `country` and a product's `industries` are optional data columns; the record viewer shows them as key facts (`ViewerFact`, keys `country` and `industries`), and a record with none reads "Not mapped" once the column is in use for another record.
- 4.229.0 (mockup round, Library pilot): the shared parts' default look now follows the page mockups.
  - `PageHeader`: optional `eyebrow`; the count is an info chip at the right of the title row (not a line under the summary; hidden on a phone); the For-you line reads "For you, <role>: what this means ▸" in the link colour (hidden on a phone); header gap 4 px.
  - `LensBar`: the word "Lens" (`pillsLabel`) then one pill per dimension ("Role ▾", the choice after the name once made); `LensDimensionState.control` brings a page's own control for a dimension (a multi-select). `FilterDropdown` takes `pill` (the pill trigger), `GeoFilter` and `SectorFilter` pass it through.
  - `FilterRow`: optional `label` ("Type") and `allLabel`; an All pill comes first (on when no facet is chosen); the search box is a 160 px pill with a magnifier at the right of the row.
  - `RecordRow`: optional `before` (a chip before the title); title (13.5 px, 800) and meta clamp to one line; arrow in the link colour; 8 px by 12 px padding; `RecordList` rows 6 px apart. `ListFooter` sits inline, not spread across the row.
  - `StatTiles`: the number (26 px) first, then the label, then `StatTile.action` ("See the list ›") on a tile that filters; 2 px ink border; default loading skeleton is two 84 px bars.
  - `BlockFrame`: a visible heading is the Section title size (22 px); optional `aside` (small text at the right of the heading; "loading…" while loading), `errorThing` ("We couldn't load documents."), `emptyNote`; Empty is a dashed box and Error a 2 px critical-border box; `BlockSkeleton` is four 38 px bars, the last at 80 %.
  - Chips: the Category family is the info tone (was neutral); Lifecycle words carry glyphs (● Final, ● Active, ◐ Draft, ◐ Pilot, ○ Superseded, ○ Expired); an interactive chip (`FacetPill`) is a card-coloured pill with the 2 px ink outline, 12.5 px, with its count in the muted colour.
  - `FilterDrawer` trigger is a pill with a gear.
  - `FilterRow` takes optional `extra` (pills of another key, drawn after the facet pills; the Library's "New & updated").
  - Owner decisions applied (blocks audit, 8 of 8 listed; 1, 2, 3, 4 and 6 and the rows done here): (1) the `type-section-title`, `type-block-title` and `type-eyebrow` styles carry the heading colour (`color` in `grammarTokens.json`, regenerated), so titles, block titles, eyebrows, table heads and tile numbers are teal; (2) a role or dense button keeps the pill, with a 22 px radius (the 16 px rule is gone); (3) a selected facet pill, tile or row has the violet border (`--highlight-border` is #6E42F0 light, #A58EF7 dark) on the light violet fill with ink text, an unselected pill is card-coloured; (4) the page header as above; (6) tiles have the 2 px ink outline, number first, "See the list ›"; table heads are filled (`bg-muted`) with teal caps and a 2 px ink rule. Not done (next lane): 5 notice line band, 7 segmented control and switch, 8 accordion arrow and open-row tint.
  - `RecordRow` takes optional `wrap` (the whole title wraps instead of one clamped line): used by the Mobile My Path list and the Regulatory clock list, whose tests pin full titles.
  - Rich rows, facet column, doors (Library, owner answers): `RecordRow` takes optional `summary`, `topics`, `details`, `metaLimit` and `actions` (controls drawn at the right inside the row's own box, outside the whole-row button; a row without them is unchanged). New `FacetColumn` (groups of `FacetPill` rows with counts and a heading that opens and closes the group; `FacetPill` takes `block`). `BlockFrame.aside` and `description` take any content (tools beside the heading, a panel under it). The Source family has a `Trust` word ("Trust 84"). `SortControl` is a pill.
  - Restoring what 4.228.2 showed, in the mockup design (Library, owner decisions 35, 48, 52): new `RecordStrip` (a block: compact record cards that scroll sideways, its count and "See all"), `FeaturedRow` (a highlighted row of up to three rich cards with a star, three across), `FacetStrip` (facet pills in one row that scrolls and never wraps). `PageHeader` takes `caption` and `captionTitle` (a small line under the summary with a hover note). `FacetPill` takes `iconOnlyOnPhone`. `FacetColumnItem.emphasis` draws a star before the label (a row put forward for the reader's role). `FilterRow`'s search is full width on a phone. `DataTable` takes `getChildren` and `childrenLabel` (a row with children gets a toggle in its first cell and shows them indented under it; the children carry `data-child-tag`, not `data-record-tag`). A `BlockFrame` aside does not wrap on a phone.
