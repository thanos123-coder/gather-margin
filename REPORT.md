# Gather Margin

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Allocate book sections to printable signatures with allowed sheet counts while respecting recto starts and protected spreads.**

## Who would open it

As a book designer, you have a seven-page essay and a two-page photograph that must open across facing pages. Putting the photo on pages 8 and 9 crosses an eight-page signature boundary. Compare a larger gathering with extra blanks before approving the layout.

## Proof the folded sheets

A designer can see that a spread fits a signature but still needs to check where its leaves actually fall on folded sheets. Gather Margin gives reading-order ranges and blanks. A printer or binder must translate those ranges into front and back pairs to inspect a mock-up, especially across two adjacent signatures.

A nested-sheet proof maps front and back page pairs to sections, planned blanks and protected openings.

Select `sheetProof` in **Results**. Read the four page positions for each sheet from the outside inward. Check blank and protected pages against the layout. Above 2,000 sheets the proof samples signature and section boundaries.

**Worked example** — The outer sheet pairs 12 with 1 on the front and 2 with 11 on the back. The photograph crosses sheets 2 and 3.

## Research and comparison

* [Adobe InDesign booklet imposition](https://helpx.adobe.com/indesign/desktop/print/print-booklets/impose-documents-for-booklet-printing.html) — Printer spreads are created for printing and folding while document pages remain in reader order. A proof should preserve both views.

* [Booklet Imposer on saddle stitching](https://bookletimposer.com/how-to-impose-pdf-for-saddle-stitch) — A nested eight-page booklet pairs 8 with 1 and 2 with 7 on the outside sheet, with 6 and 3 opposite 4 and 5 inside. Those symmetric pairs give a checkable sheet map.

InDesign imposes a composed document at print time. Gather Margin already knows signature boundaries before a PDF exists, enough for a paper dummy under a stated two-up folding assumption.

## Design and verification for version 0.2

Add a nested-sheet proof by signature, outermost sheet first. Identify front-left, front-right, back-left and back-right page numbers, their sections or blank status, and which sheets carry the protected opening.

For a signature running from first to last, sheet depth d pairs last minus 2d with first plus 2d. On the back, add one to the smaller number and subtract one from the larger. Restart at every boundary. Use range lookups. For very large runs show only boundary and section-transition sheets with a visible scope label.

**Check this case** — The twelve-page sample starts with front pages 12 and 1 and back pages 2 and 11. The photograph on pages 8 and 9 spans two sheets. Restricting signatures to two sheets puts blanks on pages 8 and 9 in different signatures. Pages 15 and 16 complete the second signature with two more blanks. An infeasible layout must yield no proof.

This assumes left-to-right nested folios. Duplex flipping, orientation, trimming and creep depend on the printing setup.

**Implementation limits** — The assumed layout uses left-to-right two-up nested folios. Confirm duplex orientation and folding with the printer.

## Follow-up review

A compact page lookup covers every interior sheet, even when the proof displays only selected sheets.

In pageLookup, match the page range and parity. Start at firstSheet and apply sheetStep for each two-page increment. Subtract the page from pairSum to find its partner. Code users can call locatePage(result, page).

**Regression case** — In a 2,001-sheet signature, page 999 is on the front right of sheet 500 opposite page 7,006, even though the proof omits that sheet.

Lookup uses physical page numbers including blanks. Printed folios and page labels can differ.

## Alternate example · Only two-sheet signatures are available

Restrict the printer to two sheets per signature. The book needs two signatures and four blanks, with the photograph facing across pages 10 and 11.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `signatures` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Proof the inclusive blank page ranges on both sides of each signature boundary. A trailing blank can sit directly beside a blank needed to start a spread.

## Why build a separate tool

Choose where to insert blank pages and signature boundaries before a PDF exists, with the extra sheets attributable to each constraint.

Try that task with [momijizukamori/bookbinder-js](https://github.com/momijizukamori/bookbinder-js) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`book imposition stars:>=1000`](https://github.com/search?type=repositories&q=book+imposition+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`book imposition in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=book+imposition+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`sections`** — In reading order give each unique section a positive integer pages count and a start rule of any, recto or spread. Each section stays within one signature. A spread needs at least two pages.

* **`settings`** — One row lists allowed positive whole sheet counts in sheets separated by pipes. Each folded sheet contributes four pages, starting on a right page.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Try every consecutive group of whole sections that fits each allowed capacity. Insert a leading blank where needed for odd recto or even spread starts. Fill remaining signature space with blanks. Keep the fewest sheets, then fewest signatures, for each prefix. Repeat with each individual start rule relaxed to measure its sheet cost. Limit to 80 sections and eight sizes.

## What to do with the result

The binder checks signatures for sheet counts and padding. The layout table shows section starts and individual savings. Compare another sheet size or divide a long section at an approved boundary.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`sections`** — `section` (string), `pages` (number), `start` (string)

* **`settings`** — `sheets` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`summary`** · 1 → 1 rows. `status`, `sheets`, `signatures`, `blanks`.

* **`signatures`** · 1 → 2 rows. `signature`, `sheets`, `firstPage`, `lastPage`, `firstSection`, `lastSection`, `internalBlanks`, `trailingBlanks`.

* **`layout`** · 3 → 3 rows. `section`, `pages`, `start`, `signature`, `blankBefore`, `firstPage`, `lastPage`, `savedIfRelaxed`.

* **`blankPages`** · 0 → 3 rows. `signature`, `firstPage`, `lastPage`, `pages`, `reason`.

* **`sheetProof`** · 3 → 4 rows. `signature`, `sheet`, `sheets`, `frontLeft`, `frontRight`, `backLeft`, `backRight`, `frontLeftSection`, `frontRightSection`, `backLeftSection`, `backRightSection`, `blankPages`, `protectedPages`, `scope`, `fold`.

* **`pageLookup`** · 4 → 8 rows. `signature`, `position`, `firstPage`, `lastPage`, `parity`, `firstSheet`, `sheetStep`, `pageStep`, `pairSum`, `rule`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Interacting constraints make savings nonadditive. Confirm folding, paper thickness and printer requirements separately.

## Acceptance cases

A four-page section fits one sheet. A spread starting a signature needs a leading blank. An oversized section returns no feasible plan.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* A larger gathering protects the photograph
* A spread at a signature opening needs a blank
* An oversized spread is diagnosed without a partial layout
* Measure the sheet cost of an individual rule
* Blank page ranges cover both sides of the signature boundary
* The outer sheet and both halves of a protected opening appear in the proof
* Page pairs restart at each signature including blanks on either side
* Large signatures expose a bounded sample and impossible spreads emit no proof
* For each size every page occurs once and each paired face has the same sum
* Any interior page in a sampled proof maps to a sheet, face and opposite page
* Lookup positions agree with the entire proof across multiple signatures

## Pilot before broader release

Compare with a hand-folded dummy. Check broken spreads, total sheets and placement corrections.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
