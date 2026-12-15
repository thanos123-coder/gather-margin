export const example = {
  sections: [
    {
      section: "Essay",
      pages: 7,
      start: "recto",
    },
    {
      section: "Harbor photograph",
      pages: 2,
      start: "spread",
    },
    {
      section: "Colophon",
      pages: 3,
      start: "any",
    },
  ],
  settings: [
    {
      sheets: "2 | 3",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function whole(value, label, min = 0, max = 1e12) {
  check(
    Number.isSafeInteger(value) && value >= min && value <= max,
    label + " must be a whole number between " + min + " and " + max,
  );
}

function list(text) {
  if (!text.trim()) return [];
  const parts = text.split("|").map((x) => x.trim());
  check(parts.every(Boolean), "Empty item in pipe-separated list");
  return parts;
}

function setting(rows) {
  check(rows.length === 1, "Provide one settings row");
  return rows[0];
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

// A signature always starts on a recto. Future sections depend only on how
// many sections are complete, so each prefix needs one winning arrangement.
function padding(used, start) {
  return Number((start === "recto" && used % 2 === 1) || (start === "spread" && used % 2 === 0));
}
function plan(sections, sizes, relax = -1) {
  const best = [{ total: 0, count: 0 }];
  for (let i = 0; i < sections.length; i++) {
    if (!best[i]) continue;
    let used = 0;
    for (let j = i; j < sections.length; j++) {
      used += padding(used, j === relax ? "any" : sections[j].start) + sections[j].pages;
      const sheets = sizes.find((s) => 4 * s >= used);
      if (!sheets) break;
      const total = best[i].total + sheets,
        count = best[i].count + 1,
        old = best[j + 1];
      if (!old || total < old.total || (total === old.total && count < old.count))
        best[j + 1] = { i, j, used, sheets, total, count, prior: best[i] };
    }
  }
  return best[sections.length];
}
export function analyze(input) {
  const { sections } = input,
    sizes = [
      ...new Set(
        list(setting(input.settings).sheets).map((x) => {
          check(/^\d+$/.test(x), "Sheet counts must be positive integers");
          whole(Number(x), "sheets", 1, 1000000);
          return Number(x);
        }),
      ),
    ].sort((a, b) => a - b);
  check(sizes.length > 0 && sizes.length <= 8, "Enter one to eight sheet sizes");
  check(sections.length <= 80, "Limit a book to 80 sections");
  ids(sections, "section");
  for (const s of sections) {
    whole(s.pages, "pages", 1);
    check(["any", "recto", "spread"].includes(s.start), "Unknown start rule for " + s.section);
    check(s.start !== "spread" || s.pages >= 2, "A protected spread needs at least two pages");
  }
  const winner = plan(sections, sizes);
  const signatures = [],
    layout = [],
    blankPages = [],
    summary = [];
  if (!winner) {
    for (const s of sections)
      if (s.pages + padding(0, s.start) > 4 * sizes.at(-1))
        summary.push({
          status: "No feasible plan",
          section: s.section,
          requiredPages: s.pages + padding(0, s.start),
          largestCapacity: 4 * sizes.at(-1),
        });
    return { summary, signatures, layout, blankPages, sheetProof: [], pageLookup: [] };
  }
  summary.push({
    status: "Feasible",
    sheets: winner.total,
    signatures: winner.count,
    blanks: winner.total * 4 - sections.reduce((sum, s) => sum + s.pages, 0),
  });
  const path = [];
  for (let p = winner; p.prior; p = p.prior) path.push(p);
  for (const p of path.reverse()) {
    let used = 0,
      inner = 0;
    const base = p.prior.total * 4;
    for (let i = p.i; i <= p.j; i++) {
      const s = sections[i],
        blank = padding(used, s.start);
      if (blank)
        blankPages.push({
          signature: p.count,
          firstPage: base + used + 1,
          lastPage: base + used + 1,
          pages: 1,
          reason: "Before " + s.section,
        });
      inner += blank;
      used += blank;
      const saved = s.start === "any" ? 0 : winner.total - plan(sections, sizes, i).total;
      layout.push({
        ...s,
        signature: p.count,
        blankBefore: blank,
        firstPage: base + used + 1,
        lastPage: base + used + s.pages,
        savedIfRelaxed: saved,
      });
      used += s.pages;
    }
    if (used < 4 * p.sheets)
      blankPages.push({
        signature: p.count,
        firstPage: base + used + 1,
        lastPage: p.total * 4,
        pages: 4 * p.sheets - used,
        reason: "End of signature",
      });
    signatures.push({
      signature: p.count,
      sheets: p.sheets,
      firstPage: base + 1,
      lastPage: p.total * 4,
      firstSection: sections[p.i].section,
      lastSection: sections[p.j].section,
      internalBlanks: inner,
      trailingBlanks: 4 * p.sheets - used,
    });
  }
  return {
    summary,
    signatures,
    layout,
    blankPages,
    sheetProof: proof(signatures, layout, blankPages, winner.total),
    pageLookup: lookupRanges(signatures),
  };
}

// Four arithmetic progressions cover every physical page, including those
// on interior sheets omitted from the sampled proof.
function lookupRanges(signatures) {
  return signatures.flatMap(({ signature, sheets, firstPage: first, lastPage: last }) => {
    const rows = [];
    for (const [position, start, step] of [
      ["frontRight", first, 1],
      ["backLeft", first + 1, 1],
      ["backRight", last - 1, -1],
      ["frontLeft", last, -1],
    ]) {
      const end = start + step * 2 * (sheets - 1);
      const firstPage = Math.min(start, end),
        lastPage = Math.max(start, end);
      rows.push({
        signature,
        position,
        firstPage,
        lastPage,
        parity: firstPage % 2 ? "Odd" : "Even",
        firstSheet: step === 1 ? 1 : sheets,
        sheetStep: step,
        pageStep: 2,
        pairSum: first + last,
        rule: step === 1 ? "Add one sheet per two pages" : "Subtract one sheet per two pages",
      });
    }
    return rows;
  });
}
export function locatePage(result, page) {
  whole(page, "page", 1);
  const row = result.pageLookup.find(
    (r) => r.firstPage <= page && page <= r.lastPage && (page - r.firstPage) % 2 === 0,
  );
  check(row, "Page is outside the planned signatures");
  const part = result.layout.find((p) => p.firstPage <= page && page <= p.lastPage);
  return {
    page,
    signature: row.signature,
    sheet: row.firstSheet + (row.sheetStep * (page - row.firstPage)) / 2,
    position: row.position,
    pairedPage: row.pairSum - page,
    section: part?.section ?? "",
    blank: !part,
    protected: part?.start === "spread" && page < part.firstPage + 2,
  };
}

function proof(signatures, layout, blankPages, total) {
  const rows = [],
    sample = total > 2000;
  const byPage = [...layout, ...blankPages].sort((a, b) => a.firstPage - b.firstPage);
  function range(page) {
    let lo = 0,
      hi = byPage.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (byPage[mid].lastPage < page) lo = mid + 1;
      else hi = mid;
    }
    return byPage[lo];
  }
  for (const s of signatures) {
    const { signature, firstPage: first, lastPage: last, sheets } = s;
    const depths = new Set([0, sheets - 1]);
    if (sample) {
      const add = (page) => depths.add(Math.floor(Math.min(page - first, last - page) / 2));
      for (const row of byPage)
        if (row.signature === signature) {
          add(row.firstPage);
          add(row.lastPage);
          if (row.start === "spread") add(row.firstPage + 1);
        }
    } else for (let d = 0; d < sheets; d++) depths.add(d);
    for (const d of [...depths].sort((a, b) => a - b)) {
      const low = first + d * 2,
        high = last - d * 2;
      const side = { frontLeft: high, frontRight: low, backLeft: low + 1, backRight: high - 1 };
      const blank = [],
        protectedPages = [],
        labels = {};
      for (const [position, page] of Object.entries(side)) {
        const part = range(page);
        if (!part.section) blank.push(page);
        if (part.start === "spread" && page < part.firstPage + 2) protectedPages.push(page);
        const title = part.section ?? "Blank";
        labels[position + "Section"] =
          title.length > 160 ? title.slice(0, 159).replace(/[\uD800-\uDBFF]$/u, "") + "…" : title;
      }
      rows.push({
        signature,
        sheet: d + 1,
        sheets,
        ...side,
        ...labels,
        blankPages: blank.join(" | "),
        protectedPages: protectedPages.join(" | "),
        scope: sample ? "Sample of outer, inner and boundary sheets" : "All sheets",
        fold: "Nested two-up, left to right",
      });
    }
  }
  return rows;
}
