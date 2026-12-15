# Gather Margin

Allocate book sections to printable signatures with allowed sheet counts while respecting recto starts and protected spreads.

As a book designer, you have a seven-page essay and a two-page photograph that must open across facing pages. Putting the photo on pages 8 and 9 crosses an eight-page signature boundary. Compare a larger gathering with extra blanks before approving the layout.

## Proof the folded sheets

A nested-sheet proof maps front and back page pairs to sections, planned blanks and protected openings. The outer sheet pairs 12 with 1 on the front and 2 with 11 on the back. The photograph crosses sheets 2 and 3.

A compact page lookup covers every interior sheet, even when the proof displays only selected sheets.

![Gather Margin offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `sheetProof` in Results. Read the four page positions for each sheet from the outside inward. Check blank and protected pages against the layout. Above 2,000 sheets the proof samples signature and section boundaries.

In pageLookup, match the page range and parity. Start at firstSheet and apply sheetStep for each two-page increment. Subtract the page from pairSum to find its partner. Code users can call locatePage(result, page).

The assumed layout uses left-to-right two-up nested folios. Confirm duplex orientation and folding with the printer. Lookup uses physical page numbers including blanks. Printed folios and page labels can differ.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Only two-sheet signatures are available** — Restrict the printer to two sheets per signature. The book needs two signatures and four blanks, with the photograph facing across pages 10 and 11.

Choose **Compare examples** to load the second case and inspect `signatures`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Proof the inclusive blank page ranges on both sides of each signature boundary. A trailing blank can sit directly beside a blank needed to start a spread.

## Input reference

- **`sections`** · In reading order give each unique section a positive integer pages count and a start rule of any, recto or spread. Each section stays within one signature. A spread needs at least two pages.
  
  Headers — `section`, `pages`, `start`
- **`settings`** · One row lists allowed positive whole sheet counts in sheets separated by pipes. Each folded sheet contributes four pages, starting on a right page.
  
  Headers — `sheets`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `summary` · 1 sample rows
- `signatures` · 1 sample rows
- `layout` · 3 sample rows
- `blankPages` · 0 sample rows
- `sheetProof` · 3 sample rows
- `pageLookup` · 4 sample rows

First row of `sheetProof` from the included example

```json
{
  "signature": 1,
  "sheet": 1,
  "sheets": 3,
  "frontLeft": 12,
  "frontRight": 1,
  "backLeft": 2,
  "backRight": 11,
  "frontLeftSection": "Colophon",
  "frontRightSection": "Essay",
  "backLeftSection": "Essay",
  "backRightSection": "Colophon",
  "blankPages": "",
  "protectedPages": "",
  "scope": "All sheets",
  "fold": "Nested two-up, left to right"
}
```

The binder checks signatures for sheet counts and padding. The layout table shows section starts and individual savings. Compare another sheet size or divide a long section at an approved boundary.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv sheetProof
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace sections=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `gather-margin --demo`. Remove it with `npm uninstall --global gather-margin`.

## Method and limits

Try every consecutive group of whole sections that fits each allowed capacity. Insert a leading blank where needed for odd recto or even spread starts. Fill remaining signature space with blanks. Keep the fewest sheets, then fewest signatures, for each prefix. Repeat with each individual start rule relaxed to measure its sheet cost. Limit to 80 sections and eight sizes.

Interacting constraints make savings nonadditive. Confirm folding, paper thickness and printer requirements separately.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
