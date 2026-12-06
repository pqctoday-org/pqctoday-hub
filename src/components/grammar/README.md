# UX grammar components

One copy of each piece; pages only compose. Import from `@/components/grammar` (the barrel
`index.ts`). The spec is the UX grammar handoff v2.1; the section column below names the part of it
each piece implements. Facts live in one table each: chips in `chipRegistry.ts`, verbs in
`verbs.ts`, record types in `src/data/recordTypes.ts`, colours and type styles in
`src/styles/grammarTokens.json` (generated into `grammar-tokens.css`; run
`npm run gen:grammar-tokens`).

**Rule for lanes:** a published prop keeps its name and meaning. New behaviour arrives as a new
optional prop, listed in the change log at the end of this file.

## The rules (owner decisions 113 to 118)

**Who changes what (113).** One grammar lane changes the shared parts (`src/components/grammar`)
and the tokens and type classes (`src/styles`). A page lane only chooses a shape, fills its slots
with shared parts and passes data. A page that needs something the grammar lacks asks for a new
part (below); it never draws a look-alike, never adds page-local sizes, colours, borders or
spacing, and never puts a block of its own between two slots.

**First screen (114).** On a laptop, the first screen is, in this order and nothing else: the page
header (eyebrow, title, one-line summary, count chip, ONE For-you line), the notice band, ONE
filter row (lens pills, type pills, search; the rest behind More filters), the At a glance tiles,
then the start of the main list or tool. On a phone: the header (count chip and a one-line For-you
toggle kept), one row with the Filters sheet button and the search, the tiles (number, label,
action), then the first rows.

**Everything else (115).** Four places only: the left facet column (desktop; the same groups in
the Filters sheet on a phone), named closed sections after the main block (`ClosedSection`: title,
one-line summary, count; opens in place; `#id` opens it), the one record viewer for record detail,
and the notice band's More (or a block's ⓘ, `info`) for a short explanation. A paragraph above a
list, a caption under the header, a second banner or a strip above the tiles is not allowed.

**Rows (118).** The rich row is two lines plus details on demand. Line 1: type chip (`before`),
title, status chips (lifecycle; New or Updated), the row's own controls (bookmark, Open source).
Line 2: ID · publisher · date · one-line summary, clamped. Topics (`topics`, as `TagChip`s),
Trust, review status, size and source notes (`details`) sit behind the row's expand ▸ and in the
viewer. One chip shape per row: registry words use `Chip`, free words `TagChip`.

**Filters and view tools.** Filters are `FacetPill`s with the 2 px ink outline. View tools (sort,
Rows/Cards/Table, Advanced search) change how the list shows, not what it holds: `SortControl`,
`ViewSwitch` and `ViewToggle` in the muted view-tool look, in the main block's heading `aside`.

## Approved evolution rules (owner decisions, 29 Nov and 4 Dec 2026)

These rules govern the next evolution of the UX grammar. They roll out in phases (shared grammar
parts, four-page pilot, then wave rollout); existing pages stay on decisions 113–118 until
migrated.

**Six goals.** Consistency · no clutter · progressive disclosure · restrained enjoyment (clarity is
the enjoyment) · educational feeling · most important information first.

**Importance ladder (`R-Ladder`).** At every level (page, section, block, row and record viewer),
information appears in one fixed order:

| Level | What                                                                            | Default visibility                                     |
| ----- | ------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1     | **Decision and takeaway** for the learner's role                                | Always visible, without a click                        |
| 2     | **The answer**: main list, tool, step or text                                   | Visible                                                |
| 3     | **Next action** (`R-Next`): one Hub step and one "with your own tools" step     | Visible                                                |
| 4     | **Evidence**: details, breakdowns, tables                                       | Depth ① inline expand or ② closed section              |
| 5     | **Limits and provenance**: what this does not establish, sources, trust         | Depth ② closed section or viewer Source & trust        |
| 6     | **Related** records and reading                                                 | Depth ② closed section or viewer Related               |
| 7     | **Metadata**: ID, type, dates, revision, unmapped lenses (`LensBar` hides them) | Last, in small muted text; never in the top filter row |

**First screen (`R-Header`, amends 114).** The header holds the decision line ("Your decision: …")
and a one-line takeaway (3 px heading-colour bar on the left) on desktop and phone. Area eyebrows
drop where the navigation already names the area (Home keeps its role eyebrow). The notice line
(`NoticeLine`) renders only when it says something specific to the page, as one short line under
the header — never a generic educational banner. Filters come after.

**Three disclosure depths (`R-Depth`).** Content reveals in three ranked depths only: ① inline
expand (`Expander`, one or two lines; tooltips hold glossary definitions only — icon-only buttons
keep `aria-label`), ② closed section (`ClosedSection` / `AccordionGroup`, sorted by ladder level
with ties keeping the page's order), ③ the one record viewer (`RecordViewer`). Dialogs confirm
actions only and never hold content; the one exception is the image viewer (`ImageLightbox`), which is the
one non-confirmation dialog and holds a picture only. Raw `<details>` outside the grammar, content dialogs and
non-glossary tooltips are ratcheted to zero. On chronological or grouped feeds (such as Changelog),
keep only the active/latest group open with its inner categories collapsible (primary category open,
secondary/long categories closed with counts) and start older groups collapsed with date/version,
summary and total count (auto-opening on filter, search or `#hash` deep link).

**Density (`R-Density`).** The full sticker look (2 px ink outline + offset edge) applies to
top-level/active cards and primary actions only. Older feed cards, nested cards, summary tiles,
table rows, card-grid links (where the whole card is the link) and dense data blocks use the plain
bordered look with no offset edge. Per-item roles and cross-links inside feeds render as quiet
inline text and links rather than rows of pill chips.

**Rows and record viewer (`R-Order`, amends 118 and viewer slots V1–V3).** Title and one-line
summary come first, with status chips beside the title. Next action follows the summary in the
viewer. Evidence, limits and related fold in ladder order. ID, type, publisher and dates move to
the bottom as muted metadata.

**List sorting (`R-Sort`).** Lists default to **most relevant to the chosen role, then newest**,
with the active sort shown and changeable. Catalogues without role tags fall back to **newest
first** until tagged.

**Learning frame (`R-Frame`).** Every Playground tool, Business tool and workshop sample includes a
shared `LearningFrame` directly under its result with three required fields drawn from the tool's
real sample and checks: _What this shows_ · _Its limits_ · _With your own tools_ (never boilerplate;
missing text is flagged as a gap). Catalogue pages (`ListPage`) carry a light variant — one closed
line under the header/notice: _What this list establishes · What it does not_.

**Restraint (`R-Restraint`).** Pop-up achievement and phase-completion toasts are replaced by an
inline `CompletionLine` where the step finishes; badges and path progress stay. No decorative
motion; `prefers-reduced-motion` is honoured globally.

**Exempt pages (`R-Exempt`).** Simulation, Navigate and the printable board brief stay outside the
four page shapes and follow element rules only (tokens, chips, buttons, typography). OpenSSL Studio
follows `ToolPage` with framed panels.

**Canvas pages on a phone (`R-Canvas`).** A page whose main block is a canvas (Navigate's 3D graph)
keeps the canvas usable on a phone: the header is `PageHeader phone="compact"` (below 768 px the
eyebrow and summary are not drawn; title, count chip and For-you line stay; the summary's words
live in the page's About panel), and the canvas sits in the `CANVAS_STAGE` stage inside the
`CANVAS_PAGE_COLUMN` column (it scrolls itself, so controls at the bottom of the stage are never
left under the phone's bottom bar), which fills the
height under the header and never drops below 70 % of the screen (and 18 rem), so a short or
landscape phone still gets a usable canvas and the page scrolls to reach it. Score it at 390 × 664
and in landscape (750 × 340): the canvas is at least 70 % of the screen high.

### Evaluation rubric

Every migrated page is scored in light and dark, desktop (1440 px) and phone (390 px):

| #   | Criterion                                                                                                                                       | Target                                            |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 1   | Decision and takeaway visible without a click                                                                                                   | 100 % of migrated pages                           |
| 2   | Disclosure uses the three depths only (0 raw `<details>`, 0 content dialogs, 0 non-glossary tooltips)                                           | 0 violations                                      |
| 3   | Clutter (0 sticker-in-sticker nesting; first-screen slots match `R-Header`)                                                                     | 0 violations                                      |
| 4   | Restraint (0 pop-up toasts, 0 decorative motion, reduced motion honoured)                                                                       | 0 violations                                      |
| 5   | Learning frame present and filled from real sample/checks (0 gap markers)                                                                       | 100 % of tools/samples; light frame on catalogues |
| 6   | Ladder order (0 metadata-before-summary or out-of-order section inversions)                                                                     | 0 inversions                                      |
| 7   | Task test: automated first-screen check (decision + takeaway inside first viewport, no click) + owner 10-second review of the 16 baseline pages | Passes on all migrated routes; ≤ 10 s             |

## The four shapes (decision 116)

Every page is one shape (`shapes.tsx`), with one fixed order. A shape takes named slots only; it
has no `children`, so nothing can be put between them. In development each shape checks its
first-screen slots (`checkFirstScreen`) and warns, naming the page and the slot, when a slot holds
something that is not the grammar part named for it; a page test can call
`checkFirstScreen(root, 'list')` and expect `[]`.

| Shape         | Pages                                                                                                          | Slots, in order                                                                                                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ListPage`    | Library, Threats, Timeline, Patents, Community, Algorithms, Compliance, Changelog, Revisions, Migrate products | `header` · `notice` · `tabs` · `filters` · `activeFilters` · `tiles` · [`facets` \| `main`] · `sections` · `viewer`                                                                                                         |
| `ToolPage`    | 61 Playground tools, 37 Business tools, OpenSSL Studio                                                         | `header` (T1) · `notice` (B) · `seeded` (S) · `brief` (T2) · `engine` (T3) · `tabs` (T4) · [`setup` T5 · `run` T6 · `output` T7 · `checks` T8 · `checkYourself` T10 · `next` T11 · `record` T12 \| `panel` T9] · `sections` |
| `StepPage`    | Assess, quiz setup, Migrate plan                                                                               | `header` · `notice` · `tabs` · `progress` · `step` · `sections` · `viewer`                                                                                                                                                  |
| `ReadingPage` | lessons, About, Terms, Editorial independence, FAQ                                                             | `header` · `notice` · [`contents` \| `body` · `stepBar`] · `sections` · `related` · `viewer`                                                                                                                                |

**Hub pages** (Home, Explore, Learn, Report, Command Center, Simulation, Navigate) are assembled
from the same parts in the same order of ideas: `PageHeader`, `NoticeLine`, at most one row of
choices (`ChoiceChips`, `PageTabBar` or `FilterRow`), `StatTiles` or one `CardGrid` as the main
block, then `ShapeSections`. Simulation and Navigate keep their full-screen frames; inside them
only element rules apply (chips, buttons, type, tokens). A hub page with a list in it uses
`ListPage` for that part of the page.

### Which part for what

| You have                                            | Use                                                                     | Slot                  |
| --------------------------------------------------- | ----------------------------------------------------------------------- | --------------------- |
| The page title, summary, count, For-you note        | `PageHeader` (`eyebrow`, `count.title` for a hover note, `forYou`)      | `header`              |
| A disclaimer, a banner, a long caveat               | `NoticeLine` (`more` folds the long text)                               | `notice`              |
| A deep-link or "changed since you saved" note       | the page's note wrapped in `<div data-notice>`                          | `notice`              |
| Role, industry, region narrowing                    | `LensBar`, passed as `FilterRow.lens` (role narrowing stays visible)    | `filters`             |
| Type or category pills, search                      | `FilterRow` (`maxVisible` puts the rest behind More filters)            | `filters`             |
| Filters in force                                    | `activeFilters` (`ActiveFilters`)                                       | `activeFilters`       |
| Counts that filter, purpose doors                   | `StatTiles` titled At a glance (`info` for its note)                    | `tiles`               |
| Many filter groups with counts                      | `FacetColumn` (`detail` for a line under a row)                         | `facets`              |
| Records                                             | `RecordList` of `RecordRow`s, `DataTable` (cards on phones), `CardGrid` | `main`                |
| Sort, view switch, Advanced search                  | `SortControl`, `ViewSwitch`, `ViewToggle` in the block's `aside`        | `main`                |
| A bar or column chart                               | `ChartPanel` (`layout` `bars` or `columns`, `selectedBar`, `note`)      | `main` or a section   |
| Countries or lanes over years (dots, phases, today) | `LanesChart`                                                            | `main` or a section   |
| Dated lanes, a message sequence                     | `TimelineLanes` (`pageSize` lists long lanes)                           | `main` or a section   |
| Recently changed, picks for the role                | `RecordStrip`, `FeaturedRow` with `hideTitle`, inside a section         | `sections`            |
| Panels, clocks, breakdowns, extra tables            | the block with `hideTitle`, inside a section                            | `sections`            |
| Record detail, Endorse, Flag, Try, Spec             | `RecordViewer` (or `KnowledgeRecordViewer`)                             | `viewer`              |
| A tool's description, worked example, next tools    | `ToolBriefCard`, `NextCards`                                            | `brief`, `next`       |
| A long text's contents and section steps            | `ContentsRail` / `ProseBlock`, `SectionStepBar`                         | `contents`, `stepBar` |

### How a page asks for a new part

Write to the grammar lane: the page, the screenshot of the board or live 4.228.2 that shows the
need, why no existing part or prop fits, and the smallest prop that would. The grammar lane adds
it once (with a story, a test and a change-log line) for every page. Until then the page keeps
the live behaviour in a closed section; it does not draw its own version.

### How to build a page on a shape (for the page lanes)

1. Pick the shape from the table above. Replace the page's outer `<div>` with it.
2. `header`: one `PageHeader`. Move any caption into `count.title`; any second line into the
   notice band's `more`.
3. `notice`: one `NoticeLine`. Fold every banner of the page into its `more` (text unchanged).
4. `filters`: on a desktop one `FilterRow` with `lens={<LensBar …/>}`, the type pills and the
   search; on a phone `<div data-filter-part>` with the `FilterDrawer` button and the search
   (the drawer holds the lens, the type pills, quick views and the facet groups).
5. `activeFilters`: the page's active filter list and its Clear filters.
6. `tiles`: `StatTiles` titled "At a glance"; explanations go in `info`.
7. `facets`: `FacetColumn` (desktop only). `main`: the one main block, its tools in `aside`.
8. `sections`: everything else live 4.228.2 shows, each as `{ id, title, summary, count,
content }`. Keep all richness (decision 48): exposure clocks, more breakdowns, consent
   strips, panels, exports. Put a block in with `hideTitle`; `defaultOpen` only where the owner
   chose open (Library's Recently changed and Start here).
9. `viewer`: the record viewer; row actions (Try, Spec, Endorse, Flag) live there.
10. Check: `checkFirstScreen(root, shape)` returns `[]` in the page's test, and the page shows in
    the consistency sheet (`/dev-gate/grammar` and the consistency images) like its peers.

## Element rules (section 2)

| Export                                   | File                            | Props (main ones)                                                                                                                                                                                               | Section  |
| ---------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `Chip`                                   | `Chip.tsx`                      | `family`, `word` (typed per family), optional `value` (Confidence), `date` (Verified), `from` (Seeded)                                                                                                          | 2.1      |
| `ChipRow`                                | `Chip.tsx`                      | `chips: ChipProps[]`, `label`; Source and Evidence on one row throws in development                                                                                                                             | 2.1      |
| `CHIP_FAMILIES`, `chipWordSpec`          | `chipRegistry.ts`               | the table of words, tones and glyphs                                                                                                                                                                            | 2.1      |
| `RoleButton`                             | `RoleButton.tsx`                | `emphasis` `primary` / `secondary` (default) / `quiet`, `dense`; the existing `Button` set to a role                                                                                                            | 2.2      |
| `FacetPill`                              | `FacetPill.tsx`                 | `label`, `pressed`, `onToggle`, `count`; a toggle with `aria-pressed`                                                                                                                                           | 2.2      |
| `ChoiceChips`                            | `ChoiceChips.tsx`               | `options` (`value`, `label`, `title`, `marker`, `testId`), `value`, `onChange`, `label` or `labelledBy`; single-choice chips that wrap: `radiogroup`, `aria-checked`, arrow keys, Home and End, 44 px on phones | 2.2      |
| `FramePanel`                             | `panels.tsx`                    | `label` (eyebrow, also the group's name), `as`, `dataAttrs`; a panel with the thin ink outline and 24 px corners for an application frame                                                                       | 4.229    |
| `FramePanels`                            | `panels.tsx`                    | `start` (list, 260 px, optional), `main`, `end` (side panel, 220 px, optional); three across from 880 px of its own width, two from 600 px, one under that (container rule)                                     | 4.229    |
| `ChoiceRows`                             | `panels.tsx`                    | `options` (`value`, `label`, `ariaLabel`, `title`, `testId`), `value`, `onChange`, `label`; one choice among long labels, a row each, `aria-current` on the chosen row, 44 px on phones                         | 4.229    |
| `MonoBox`, `OutputPane`                  | `panels.tsx`                    | `MonoBox` (`as`): the muted code-style box; `OutputPane` (`emptyLine`, `label`, `minHeight`, children): the Output label and a polite live region holding what a command printed                                | 4.229    |
| `VERBS`, `verbLabel`, `verbIcon`         | `verbs.ts`                      | `verbLabel('add', 'risk')` gives "Add risk"                                                                                                                                                                     | 2.3      |
| `ProvenanceLine`                         | `FixedLines.tsx`                | `reviewed`, `draftedByAi`, `verified`, `dateless`, `sourceHref`                                                                                                                                                 | 2.5      |
| `NoticeLine` (part B)                    | `FixedLines.tsx`                | `notA`, `onMore` or `moreHref`                                                                                                                                                                                  | 2.5      |
| `EmptyState`                             | `FixedLines.tsx`                | `thing`, `reason`, `action`                                                                                                                                                                                     | 2.5      |
| `Expander`                               | `FixedLines.tsx`                | `title`, `defaultOpen`, `open`, `onOpenChange`                                                                                                                                                                  | 2.5      |
| `DataSourceLine`                         | `FixedLines.tsx`                | `name`, `updated`                                                                                                                                                                                               | 2.5      |
| type styles                              | `src/styles/grammar-tokens.css` | classes `type-hero`, `type-section-title`, `type-block-title`, `type-eyebrow`, `type-body`, `type-small`, `type-button`, `type-chip`, `type-code`, `type-field` (the page title is not here)                    | 2.6      |
| `recordTypes`, `labelFor`, `countryName` | `src/data/recordTypes.ts`       | the 46-type table, label dictionary (D6)                                                                                                                                                                        | 2.10, D6 |

**Touch size.** A control's 44 px touch target is `h-touch`, `min-h-touch`, `w-touch`,
`min-w-touch` or `size-touch` (with any variant, e.g. `max-md:min-h-touch`), from `sizes.touch` in
`grammarTokens.json` (`--spacing-touch: 44px`). It is px, not rem, because the page's base text is
14 px: `h-11` (2.75 rem) draws 38.5 px. Never write `h-11` or `min-h-[44px]` for a touch target.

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
| 4   | `StatTiles`      | `tiles` (`id`, `label`, `value`, `hint`, `onSelect`, `href`, `pressed`)                                                        |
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
or fewer options are a segmented control, six or more a select or, with `visibleOptions`, wrapping `ChoiceChips`; several choices check chips; `pickerKind` is the rule as a function) and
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
- 4.232.0 (Learn): `AccordionItem` takes optional `actions` (controls drawn beside the row, before its button, never inside it), `disabled` (a locked row that never opens and does not mount its content) and `rowAttrs` (data attributes on the row button, for a guided cue that clicks the row).
- 4.229.0 (Migrate and operations pages, round 2): `WizardOption.description` (a line under the label) and `.badge` (a chip after it); `WizardStep` takes optional `intro` (lines between the question and its options), `actions` (more controls after Back and Continue), `backLabel`, `backOnFirst` (Back also on step 1), `continueLabel` and `columns` (2 sets the options in two columns from 768 px); new export `WizardOptions` (the radiogroup of option cards, for a step that brings its own body); `FacetPill.icon` and `PickerOption.icon` (a small mark before the label of a check chip).
- 4.229.0 (playground, crypto labs, randomness analysers and calculators): new `ToolOutput` (optional `valuesSlot`, cards a tool draws itself), `DeltaTable` (cells may be nodes; on a phone each row is a record card), `OperationBar` (optional `extras`) and `SetupSheet` (all new, no existing prop changes); new verb `runWithoutHsm` ("Run without the HSM") in the verb dictionary. In the tool frame (`Playground/toolFrame`): `useToolParam` and `useToolStepParam` keep `alg`, `tab` and `step` in the address (in a frame only), `PlaygroundToolOutput` joins `ToolOutput` to the frame's session, and a tool whose output draws the operation log makes the frame leave its own out.
- 4.229.0 (playground, crypto labs, randomness analysers and calculators): `StepStrip` draws its list inside a scrolling wrapper (the list itself no longer scrolls, because the app gives a scrollable element a region role and that left the list items outside a list); `className` now sits on the wrapper. Props unchanged. In the tool frame, `useSyncedToolStep` keeps a wizard's step in the tool's own state and writes it to the address, `StepSections` shows a multi-demo tool one stage at a time, and `useRegisterToolDownloads` puts a tool's CSV in the frame's Download menu. The tool page route no longer starts a tool over when the tool changed `?step=` itself.
- 4.229.0 (playground lane, guided flows and protocol simulators): new `FieldTable` and `CodeSection` (`FieldTable.tsx`, a read-only `DataTable` and the fixed code expander). `DataTable.onOpen` is optional: left out, rows are not controls, the scrolling area takes focus and a phone card is a plain card. `TimelineLanes` takes optional `sequence` and `LaneItem.seq` (a message sequence: lanes are parties, messages numbered in order, no dates). `FacetPill` takes optional `title` and `disabled`; `PickerOption.title` reaches a check chip.
- 4.229.0 (Business tools, round 2): new verb `seedFromAssessment` ("Seed from my assessment"). `SeededFromLine` takes optional `onLoadSample`, `onSeedFromAssessment`, `assessmentReady` (false: the seed button is disabled and a "Needs data ›" cue links to `needsDataHref`, default `/assess`) and may have no `sources`. The Business tools use the shared `SetupSheet` (T5 on a phone: one row, "Setup · n settings · value", opens the fields as a bottom sheet; from 768 px the fields stay in the page); its `current` is now optional. `RecordExportBar` takes optional `pinSave` (Save full width at the bottom of a phone, above the navigation bar); `PinSaveOnPhoneContext` sets it for every record bar inside a frame. New URL hooks `useToolUrlParam`, `useToolStepParam` and `withToolParam` for the Business tool keys `step view mode lens group cell open` (`step` and `open` add a history entry, the rest replace it).
- 4.229.0 (Business tools, round 2): new `FormulaLine` (the formula behind a scenario model's numbers, one monospace line); `StatTiles` items carry `data-stat-tile` so a check can find every tile.
- 4.229.0 (Business tools e2e): `StatTile.href` and `StatTile.hrefState`: a tile that opens another page (the Business tools essentials) is a link, not a button, like a `StepStrip` step; a Hub address (`/...`) is a router link inside a router, and `onSelect` still runs on a click.
- 4.229.0 (Business tools, round 2): `useToolUrlParamOrLocal` is `useToolUrlParam` for a part that is also drawn without an address of its own (a Learn module embed, a unit test): with `routed` false, or outside a router, the value lives in the component.
- 4.229.0 (Business tools, round 2): `useToolUrlParam` shows the reader's choice at once and follows the address when it changes on its own (a router navigation is a transition and can wait behind a lazy part of the page). `useToolUrlParam`, `useToolUrlParamOrLocal` and `SetupSheet`, `FormulaLine` and `PinSaveOnPhoneContext` have stories; `SeededFromLine` and `RecordExportBar` props are optional.
- 4.229.0 (site pages, Simulation): `StepStrip` takes optional `orientation` (`vertical` stacks the stages in a column beside a panel), and `StripStep` takes optional `mark` (the circle's glyph, for a phase numbered from 0 or a closing stage), `detail` (a second line), `extra` (a marker after the label) and `trailing` (a node at the end, such as a progress ring). `Workbench` draws no instrument column when `instrument` is `null`: the controls then take the whole width.
- 4.229.0 (site pages, round 3): new verb `sendEnquiry` ("Send enquiry": an email opens in the reader's own program; nothing is collected); `GridCard.emphasis` (the card the page puts forward gets the highlight tone, without `aria-current`); `GridCard.action.onNavigate` (called when the card's link is followed).
- 4.229.0 (Learn): `ProvenanceLine` takes optional `dateless` (a text reviewed as a whole with no date kept for it reads "✓ Reviewed by PQC Today" without "verified <date>"; a `verified` date still shows when given). Used under the Visual tab's summary.
- 4.229.0 (r3 For You and Report): `BlockFrame` (and so every block) takes optional `description` (one line under the heading, Small style), `dataAttrs` (data attributes on the block's section) and `emptyReason` (an empty block with no filters draws the fixed empty state, "No [thing] yet." and a line on why, instead of the filter sentence). `RecordRow` takes optional `trailing` (a control after the whole-row button, such as a trust-path pop-up) and `hint` (a hover note on the row). `WizardOptions` takes optional `multiple`, `values` and `onToggle` (a step that takes several answers: a group of check boxes, each flipping on its own). `FacetPill` takes optional `targetId` (`data-workshop-target`). A `DataTable` with `printAll` also hides its phone cards when printing, so a printed page holds the table once.
- 4.229.0 (guided flows, round 3): the shared step bar of a guided flow. Verbs `nextStep` ("Next step"), `nextQuestion` ("Next question", now what Check yourself says) and `skipped` ("Skipped"). `WizardFooter` says "Next step" by default and takes optional `nextLabel`, `finishLabel` (the flow's own words for the next and last buttons) and `backOnFirst` (Back also on step 1); on a phone in a tool page its next operation (the run button while Next is hidden, otherwise Next) is pinned full width at 48 px above the bottom bar, from the exported `PINNED_NEXT_ON_PHONE` class that `OperationBar` uses too. `StepStrip` takes optional `skippedIds` (the skip mark and the word "Skipped" instead of a tick). `TimelineLanes` takes optional `selectedId` (a message sequence marks the chosen message with `aria-current`). `PickerOption.marker` (a chip that says how an option runs: in a select it sits in the option's row and the chosen option's marker stays beside the select). Tool frame: `useSyncedToolParam` keeps a picker or a lens that the tool holds in its own state in `?alg=` or `?tab=`; it replaces the second address helper (`useToolAddress`, `stepAddress`) and the frame's parameter writer, so `toolAddress.ts` is the one place that writes a tool's address.
- 4.229.0 (Business tools, round 3): `StripStep` takes optional `href` and `hrefState` (a step that goes to another page is a link: a Hub address is a router link inside a router, and `onSelect` still runs on a click); `ChartPanel` takes optional `formatValue` (how a phone bar's value reads), and an empty `source` draws no source line (a slot whose wording is not written yet).
- 4.229.0 (data, D9): the label dictionary (`LABEL_DICTIONARY` in `recordTypes.ts`) reads `country` as "Country" and `industry` or `industries` as "Industry". No part changed. A threat's `country` and a product's `industries` are optional data columns; the record viewer shows them as key facts (`ViewerFact`, keys `country` and `industries`), and a record with none reads "Not mapped" once the column is in use for another record.
- 4.229.0 (site pages, round 4): new `ChoiceChips` (single-choice chips that wrap: `radiogroup`, `aria-checked`, roving tab stop, arrow keys with Home and End, 44 px high on phones) with a story and tests; `PickerField` takes optional `visibleOptions` (a visible single choice over five options is `ChoiceChips` instead of a select) and the rule is the exported `pickerKind(count, { multi, visibleOptions })`. The Home board's answer chips (desktop board, phone board, Curious phone board) are `ChoiceChips`. Timeline lanes: `TIMELINE_PHASE_LANES` in `timelineData.ts` folds the ten phases into eight lanes.
- 4.229.0 (site pages, round 4): `GridCard` takes optional `bookmark` (`label`, `pressed`, `onToggle`: a small Save toggle in the card's top corner, `aria-pressed`, 44 px on phones) and `startAction` (`label`, `onClick`, `ariaLabel`, `disabled`: a primary button after the card's action, for a sandbox scenario whose runtime must be started). The Playground tool cards use both; the catalogue's preview dialog is gone, and the tool page's `ToolRunContext` (`Playground/toolFrame`) draws where the tool runs, the sandbox Start action and the device warning under the brief.
- 4.229.0 (playground, round 4): `Pkcs11Panel` takes optional `origin` and `onOriginChange` (the origin filter All, Operate, Build, Learn and Setup, drawn as facet pills; it shows only when `onOriginChange` is given) and each `Pkcs11Call` takes optional `details` (every run of the function with its decoded parameters: the function then opens to them). New exports `PKCS11_ORIGIN_FILTERS`, `Pkcs11CallDetail`, `Pkcs11Origin`, `Pkcs11OriginFilter`, `Pkcs11Param`. `ToolOutput` loses `onRunWithoutHsm` and the verb dictionary loses `runWithoutHsm` (owner decision: the start-up error gives the cause and Try again, no software fallback). `WizardFooter` takes optional `runOnly` (a page whose own step bar holds Back, Skip step and Next step: the footer keeps only the run button) and `more` (more steps follow, so Next step and Skip step show on the footer's last step). Learn: `lessonStepBar.tsx` (`LessonStepBarHost`, `useLessonFlowBar`) lets a guided flow inside a lesson's workshop hand its steps to the lesson's step bar; `StepWizard` takes optional `keepCompleteInLesson`.
- 4.229.0 (workshops, round 4): `StepStrip`'s wrapper is positioned, so the hidden "(done)" word of a finished step stays inside the scroller (on a phone a strip with four finished steps widened the page). No prop changed.
- 4.229.0 (r4 Assess): `WizardStep` takes optional `stickyActions` (the button row sticks to the bottom of the screen without `fitViewport`'s scrolling region, so Back and Continue stay in view while a long step scrolls under them) and `footerActions` (quiet controls after the button row, outside the part that sticks). `StepStrip`'s scroller is now `relative`: the screen-reader-only marks of a done stage (positioned) were not clipped by it, so a done stage far along the strip widened the whole page (Assess step 13, phones). `WizardStep`'s fieldset is `min-w-0`, so a long line in a step's body wraps inside a phone-width panel instead of being cut off at the screen edge (Assess compliance step). Used by Assess: from the second question the page header is its title line, and "Why we ask" and the sample-estate offer are closed `Expander` rows.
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
- 4.229.0 (mockup round, blocks lane): the remaining shared blocks follow the boards. Props that exist keep working; every new prop is optional.
  - `NoticeLine` (part B) is the slim band: an ⓘ mark, the sentence and More › in a pill with the 2 px ink outline. New optional `more` (a node kept in the page, closed on arrival, opened and closed by More ›; the Algorithms "Educational boundary" and "Catalogue evidence health" banners and the Compliance "Educational reference" banner with its density label are folded into it, their text unchanged) and `defaultOpen`. `onMore` and `moreHref` work as before.
  - New `SegmentedControl` (`options`, `value`, `onChange`, `ariaLabel` or `labelledBy`, `disabled`; `SegmentedOption` takes `marker`, `title`, `disabled`): one joined group, 1.5 px ink outline, 12 px corners, 12.5 px bold labels, 34 px high (44 px on a phone), the chosen segment on the highlight fill with a 3 px violet underline. `PickerField` draws a few-option choice with it (same `radiogroup` and arrow keys). `SwitchField` is a 34 x 20 track with a 13 px knob (violet on the highlight fill when on) over the same native `role="switch"` check box.
  - `AccordionGroup` is one framed group (1 px border, 16 px corners); each row is 13.5 px bold with the site's `ChevronDown` expander icon on the right (it turns over when open), and the open row has the highlight tint. The text glyph is gone.
  - `PageTabBar` (and so the module tabs): 39 px high (44 px on a phone), 13 px bold; the chosen tab is ink text over a 3 px violet underline, the others are the secondary text colour.
  - `RecordViewer` is the board's sticker card: 2 px ink outline, 24 px corners, the flat 6 px edge, 480 px wide and 12 px in from the screen edge (a bottom sheet on a phone). The close control is an X in the first row (Expand sits beside it on a phone); the actions are pinned at the bottom in the order Copy link (primary), Save, Ask Assistant, ⋯ (the ⋯ menu opens upward); key facts are a 120 px label column with bold labels; "Source & trust" is a quiet row. Every slot (V1 to V9) and every action is kept.
  - `RelatedPanel` takes optional `paged` (the viewer sets it): an eyebrow heading, one count pill per group (a filter with `aria-pressed`, not a tab bar; the first group is chosen on arrival), the chosen group's records as cards, and a Prev, dots, range and Next stepper (`RELATED_PAGE_SIZE` = 4) when a group holds more than a page. Without `paged` every group is listed in full, as before (a References tab holds every row on the page).
  - `EmptyState` is the dashed tile on one row (bold sentence, muted reason, quiet action), the same tile `BlockFrame` draws.
  - Buttons: the primary hovers to the darker `--primary-hover` (lighter in dark mode, as the board's `--pri-h`), the outline button hovers to `--muted-strong` (the board's `--mut2`); a role button is 20 px (dense 14 px) wide-padded and a quiet one 6 px. Fields: `Input` and `StoryInput` have 16 px corners (the boards), not the pill. New tokens `--primary-hover`, `--muted-strong` and `--fg2` (secondary text, brighter than muted in dark mode), with the Tailwind colours `primary-hover`, `muted-strong` and `fg2`. The page's base text is 14 px on a 1.45 line, as the boards.
- 4.229.0 (mockup round, planning pages: Migrate, Assess, Report, Command Center). All additions are optional; every earlier prop works as before.
  - `LensBar`: renders only mapped/available dimensions in the top filter row; unmapped lenses (Level 7 metadata under `R-Ladder`) are hidden by default (`showNotMapped?: boolean`), and `LensBar` renders nothing when no dimension is available.
  - `BlockFrame` (every block): optional `emptyTitle` (the first sentence of an empty block that has nothing yet: "No backlog yet.") and `emptyAction` (`label` and `onClick` or `href`; an address inside the Hub is a router link).
  - `NoticeLine`: optional `about` (what the content is, before the "not": "a fast-track report from 6 of 13 answers") and `action` (one link or button after the line: "Start assessment").
  - `CardGrid`: cards are compact (3.5 by 3 padding, 12 px gap) and the body is the small muted style, as the mockup cards.
  - `StepStrip`: pills are 30 px high with a 2 px ink border (44 px on a phone), a finished step is outlined green, the current step violet; optional `wrap` (the row wraps instead of scrolling), `arrows` (an arrow between the steps), `marks` (false leaves out the number circle) and `StripStep.countLabel` (the count as text, "0/22" or "—").
  - `WizardStep`: the question is the Section title style; optional `header` (first in the step: the progress line and the step pills), `hideStepCount` (the page shows "Step n of N" as its own heading), `endActions` (controls at the right, before Continue), `quietBack` (Back is a quiet link) and `columns` 3. `WizardOptions` cards have a 2 px border, a ring that fills when chosen, and `columns` 3.
  - New `ProgressLine` (`value`, `max`, `label`, `caption`): a bar with its caption at the right (how far a reader is through a run of steps).
- 4.229.0 (mockup round 5, site pages): optional additions only; every published prop keeps its name and meaning.
  - `ChoiceChips`: optional `arrows` (an arrow between the chips, for choices that are steps in a path; still one single choice) and `ChoiceChipOption.suffix` (a muted word after the label, a phase: "P3"). The Home role board's "Your path as <role>" row.
  - `PageSection`: optional `aside` (small text at the right of the heading line) and `description`; the gap under the heading is 10 px.
  - `RecordList`: optional `initialSize` (rows shown first, when that is not a whole page: Home's "Start with these" opens with 12).
  - `CardGrid`: `GridCard.icon` (a decorative mark before the title); a card's action is the pill button whether it is a link or not, with a "›" that is not part of its name (a toggle has none).
  - `ProseBlock` / `ContentsNav` (new, exported): the contents rail is a 2 px ink card with a "Contents" eyebrow, the section the reader is in filled in the info tone, and a 44 px Contents button on phones. `ProseSection.group` lists sections under a group name and makes a phone show each group as one accordion item; `contentsOpenOnPhone` starts the phone's Contents open (`NumberedProse` sets it). `ContentsNav` takes `label` when a page holds two (Changelog's month rail). `useActiveSection` and `useRouterHash` are exported for a page that draws its own list beside the card.
  - `PageHeader`: optional `headingId` (the title's id, for a section that names itself by it).
  - `FilterRow`: optional `scroll` (one row of pills that scrolls sideways and never shrinks a pill: FAQ's topics).
  - Pages: the site pages (Home role board and chooser, Explore, About, Sponsor, Terms, Editorial independence, FAQ, Changelog, Revisions, Page not found) compose these parts; Terms, Editorial independence and About body text is the normal text colour, with violet for links and emphasis (decision 107).
- 4.229.0 (mockup round, Learn pages): all optional; without them a part renders as before.
  - `PageHeader.actions` (buttons at the end of the summary line, for a page whose one action is not a tab: Learn's Practice quiz).
  - `LensBar.order` (the pills in the order a page draws them) and `LensBar.groupNotMapped` (the Learn page's own dashed pill, "Not mapped: Industry, Geography", in the bold small style without the percentages; without it the planning pages' shared dashed pill is drawn, which also names every unmapped dimension once and adds its share).
  - `StepStrip.arrows` also takes `'after'` (an arrow after each stage, the last one too: the Learn path stepper; `true` stays an arrow between the stages and, as before, no arrow in a vertical strip), `StepStrip.bare` (no number circle: the path stepper) and `StepStrip.wrap` also takes `'md'` (the stages scroll sideways below 768 px and wrap from there); `StripStep.unit` (the word after the count: "5 modules"; `countLabel` still wins).
  - New `ContentsRail` (`items`, `currentId`, `onSelect`, `doneIds`, `title`, `label`): the bordered "Contents" list of a long reading page, the current section marked with `aria-current`, a tick (and "(read)" for a screen reader) on finished ones. The Learn reader draws it beside the lesson from 1,024 px and above it on a phone, in place of the sticky module map.
  - `NoticeLine.text` (the page's own sentence in place of "About this content: educational — not …"), `NoticeLine.moreLabel` and `NoticeLine.actions` (more controls after the line). Used by the lesson's one-line "Outside the <role> path" and "Opened where you left off" notices and by the Quiz's source line.
  - `WizardStep.panel` (one bordered card holding the bar, the pills, the question and the buttons), `.progress` (a bar and "n of m answered" in place of "Step n of m"), `.stepChips`, `.currentChipId` and `.onChipSelect` (the step names as pills that go to a step); `.columns` also takes 3 and the panel's question is a section title.
  - `GridCard.action.disabled` (an action that cannot be used yet, a locked capstone, keeps its label).
- 4.229.0 (mockup-match round 5, application pages): new `FramePanel`, `FramePanels`, `ChoiceRows`, `MonoBox` and `OutputPane` (`panels.tsx`, one story, tests) for an application frame that keeps a list, a working area with its output, and a side panel together (OpenSSL Studio's Learn, Explore and Workbench). `NoticeLine` takes optional `expanded` (written as `aria-expanded` on More when `onMore` opens a longer note). `GlossaryRail` (learnkit) takes optional `variant` (`rail` is unchanged; `panel` draws no card of its own: the sections are closed rows with their counts, the search field appears once a section is open) and `extraSections` (more closed rows after the glossary's, for the tool's Files). Simulation: the local `Eyebrow` atom now uses the grammar's `type-eyebrow` style (a caller's own text colour still wins); the start picker is a `StickerCard` with `RoleButton`s and `roleButtonClass` links, its heading in the section title style. Navigate: `PageHeader` above the canvas; the guide starts closed on a phone (`guideStartsClosed`).
- 4.229.0 (grammar consolidation, decisions 113 to 118): one part each, four shapes.
  - Merged: `ColumnBars` (Compliance) and the Community `layout`/`toggleAt` into `ChartPanel`
    (`layout` `bars` | `columns`, `selectedBar`, `note`; "Show as table" always at the top);
    the Timeline `DatedRowChart` is `LanesChart` (`LaneRow`, `LaneMark`, `LaneBar`);
    `TimelineLanes.listed` is implied by `pageSize`; the Library `SortControl` is the grammar's
    (`options` required; the Library keeps its options in `Library/SortControl.tsx`);
    `PageHeader.caption` and `captionTitle` are gone (`count.title` is the hover note);
    `NoticeLine.tail` was not taken (use `text`); `PageHeader.forYouOnPhone` was not taken (the
    For-you line shows on phones as a one-line toggle, and the count chip shows on phones).
  - Taken from the page lanes: `DataTable.flowing`, `.expandWhen` and child rows as phone cards
    (Algorithms); `FilterRow.maxVisible` (now "More filters") and `search.placeholder`
    (Business tools); `FacetOption.tone` and `ToneDot`, `Chip.tone` for a category chip, the
    external-link mark on a `CardGrid` action (site); `FacetColumnItem.detail` (Timeline);
    `PageTab.note` and the `›` not doubled on card actions (planning); `ChoiceChipOption.icon`
    (apps); `RecordRow.progress` and `SectionStepBar` (Learn); `PageHeader.titleAside`,
    `ToolBriefCard`, `NextCards`, `ForYouLine` (Playground); the `pqcStatus` chip family
    (Compliance); the page's own summary wins in `KnowledgeRecordViewer` (Timeline).
  - New: `ClosedSection` and `ExpanderIcon`; `ListPage`, `ToolPage`, `StepPage`, `ReadingPage`,
    `ShapeSections`, `ActiveFilters`, `checkFirstScreen`, `SLOT_PARTS`, `FIRST_SCREEN_SLOTS`;
    `ViewSwitch`, `ViewToggle`, `VIEW_TOOL_CLASS` (and `SegmentedControl.look`); `TagChip`;
    `FilterRow.lens`; `BlockFrame.info` (every block); `RecordStrip.hideTitle`,
    `FeaturedRow.hideTitle` (a hidden-title block still shows its `aside`).
  - Changed look: `RecordRow` is two lines with an expand for `topics` and `details`
    (decision 118); `FilterRow.view` is a view switch (radios, not pressed buttons); `StatTiles`
    hide the hint and shrink the number on a phone.
  - Library is the first page on `ListPage`. The development-only route `/dev-gate/grammar`
    renders every story.
- 4.229.0 (grammar lane, after the base review): `FilterRow` with a `lens` fits its type pills to the one line by itself (the rest go behind More filters, the search keeps the right end); the rich row on a phone is two lines (title, up to two lines, with the status chips; then the type chip and the last two meta fields), its own controls behind the expand; `StatTiles` stay one row on a phone (number and label) and take `columns` (3 to 6 from 768 px); `NextCard.note` (a line on why it comes next).
- 4.229.0 (grammar lane, requests from the steps-reading lane): verb `saveLink` ("Save link"); `Expander.compact` (one inline "Why we ask ▸" link that opens its text under it, 44 px on a phone). On a step page the progress bar and step pills may sit inside the step card through `WizardStep.header`: leave `StepPage.progress` empty then (the first-screen check does not require it).
- 4.229.0 (Learn e2e fixes): `Heading` takes an optional `ref` (a part that moves focus to its heading, with `tabIndex={-1}`: the "Where do I start?" answer). The Filters sheet (`FilterDrawer`, the phone home of the facet groups) closes on Esc through the app's Escape stack, takes focus when it opens and gives it back to its button when it closes. `PageTabBar` keeps focus on the chosen tab after an arrow, Home or End move also when the page draws a new tab bar for the new tab (Learn draws the bar inside each tab's shape; focus fell to the page after the first arrow). No other prop changed.
- 4.229.0 (Learn e2e fixes, owner decision 28 Nov 2026): `ClosedSection` opens on its `#id` also when the page controls it (`open` with `onOpenChange`): on arrival with the anchor it calls `onOpenChange(true)` once, so the page's state opens it and the reader can still close it. Learn's Your path opens its "Your objectives" section by itself while the learner has an active objective. No prop changed.
- 4.229.0 (touch size): one touch size for every control, `h-touch` / `min-h-touch` / `w-touch` / `min-w-touch` / `size-touch` (44 px, `sizes.touch` in `grammarTokens.json`, see Element rules). It replaces `h-11` and `min-h-11` (38.5 px on the 14 px base text) and the ad-hoc `[44px]` sizes; `Button` size `lg` and `icon` are 44 px high again. `cn` merges the touch classes with the other sizes (`cn('h-touch', 'h-7')` is `h-7`). No prop changed.
- 4.229.0 (catalog pages, phone role pill): `ListPage` takes optional `roleNarrowing` (`RoleNarrowing`: `role`, `onClear`, optional `onClearAll`; null when the Role pill reads All roles). On a phone, where the lens sits in the Filters sheet, the role is the first of the filters in force, "Role: <role>"; a tap clears it and Clear filters clears it too (decision 47). `withRoleNarrowing` builds that list; Library, Timeline, Threats, Compliance (through `ListChrome.role`) and Migrate pass it.
- 4.230.0 (canvas pages on a phone, `R-Canvas`): `PageHeader` takes optional `phone` (`'full'`, the default, or `'compact'`: below 768 px the eyebrow and summary are not drawn). New exported classes `CANVAS_PAGE_COLUMN` (the page column, which scrolls itself so the stage's bottom controls clear the phone's bottom bar) and `CANVAS_STAGE` (the stage of a canvas page: fills the height under the header, at least `max(70dvh, 18rem)`; pin the canvas host inside it with `absolute inset-0`). Navigate uses both.
- 4.230.x (P7 hardening): shared chart token helper `chartTokens.ts` (`GRAPH_SERIES_TOKENS`, `chartCssColor`, `resolveChartColor`, `buildMermaidClassDef`) removes hard-coded hex/rgba colours from `FrameworkConceptGraph`, `graphVisuals`, and `ForceClusterView`, pairing series with non-colour border/dash patterns; `useFocusTrap` added to `PersonaSwitchModal`, `ReportMethodologyModal`, `SectionInfoModal`, `FilterDrawer`, and `ScopeConflictModal`; `grammarGuards.baseline.json` ratcheted down by 38 colour findings.
- 4.232.0 (type styles): new `type-stat` in `grammar-tokens.css`, the one style for a standalone number a reader scans (a count, a score, a result): display font, bold, 26 px (19 px under 768 px), line 1.15, heading colour; a status class may set another colour. `StatTiles` values use it. The bold-heading guard accepts it (it carries no heading-size utility).
- 4.232.0 (print): `Expander` and `ClosedSection` take optional `printOpen`. The content is always in the page; while closed it is hidden on screen and printed open (rules in the base layer of `index.css`: `[data-print-open][hidden]` prints a block, `[data-print-open='flex']` the ClosedSection flex column). `type-stat` is now generated from `grammarTokens.json` (`typeStyles.stat`) like the other type styles.
- 4.232.0 (Learn workshops, owner decision 6 Dec 2026): `R-Frame` now reaches every Learn workshop step. `WorkshopPart` (`ModuleShell`) takes optional `frame` (`shows`, `limits`, `withYourTools`), and the lesson's workshop stepper draws the shared full `LearningFrame` under the step's result. New guard `workshopStepsWithoutFrame` (a ratchet to 0): a `WorkshopPart[]` entry with no `frame`. The frame replaces a step's hand-made "Key insight", "Key takeaway" or "Educational use only" note.
- 4.232.0 (What's New, owner decision 6 Dec 2026): `NoticeLine` takes optional `onDismiss`, called after the reader dismisses the notice (Home's "Updated to <release>" line marks the release seen with it). Nothing else changes.
