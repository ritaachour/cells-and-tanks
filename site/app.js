import { initQuorumColonies } from "./colonies.js?v=20261208b";

const REPO_ISSUE_BASE = "https://github.com/ritaachour/cells-and-tanks/issues/new";

const ORGANISM_ORDER = [
  "Bacteria",
  "Yeasts",
  "Filamentous fungi",
  "Mixed communities",
  "Microalgae",
  "Multi-organism"
];

const DATA_TYPES = [
  "Single cell",
  "Gene activity",
  "Proteins or metabolites",
  "Community sequencing",
  "Tank side only"
];

const SCALE_ORDER = [
  "Micro / flask (< 0.25 L)",
  "Bench (0.25 to 10 L)",
  "Pilot (>10 to 1,000 L)",
  "Industrial / full-scale",
  "Not stated / mixed"
];

const state = {
  datasets: [],
  sectionOrder: [],
  query: "",
  organism: "All",
  dataType: "All",
  scale: "All",
  scaleSpan: "All",
  pilotPlantOnly: false
};

const SPAN_ORDER = [
  "multi-scale in one set",
  "scale-down (mimics large tanks at bench)",
  "no tank data",
  "single scale",
  "not stated"
];
const SPAN_LABEL = {
  "multi-scale in one set": "Multi-scale in one set",
  "scale-down (mimics large tanks at bench)": "Scale-down",
  "no tank data": "No tank data",
  "single scale": "Single scale",
  "not stated": "Not stated"
};

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().replace(/^\uFEFF/, ""));
  return rows
    .slice(1)
    .filter((r) => r.some((cell) => cell.trim() !== ""))
    .map((r) => {
      const obj = {};
      header.forEach((h, idx) => {
        obj[h] = (r[idx] ?? "").trim();
      });
      return obj;
    });
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const ADDED_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RECENT_LIMIT = 10;

function slugify(name) {
  // Keep in step with slugify() in scripts/make_feed.py.
  return String(name || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function formatAdded(iso) {
  const [year, month, day] = String(iso || "").split("-");
  const label = ADDED_MONTHS[Number(month) - 1] || month;
  return `${Number(day)} ${label} ${year}`;
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function isISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
}

const ORGANISM_PATTERNS = [
  "Pseudomonas putida",
  "P\\. putida",
  "Saccharomyces cerevisiae",
  "S\\. cerevisiae",
  "Saccharomyces pastorianus",
  "S\\. pastorianus",
  "Saccharomyces",
  "Escherichia coli",
  "E\\. coli",
  "Komagataella phaffii",
  "K\\. phaffii",
  "Komagataella pastoris",
  "Pichia pastoris",
  "P\\. pastoris",
  "Rhodotorula toruloides",
  "Yarrowia lipolytica",
  "Y\\. lipolytica",
  "Kluyveromyces marxianus",
  "K\\. marxianus",
  "Cupriavidus necator",
  "C\\. necator",
  "Zymomonas mobilis",
  "Clostridium autoethanogenum",
  "C\\. autoethanogenum",
  "Clostridium beijerinckii",
  "Lactiplantibacillus plantarum",
  "Lactobacillus plantarum",
  "L\\. plantarum",
  "Lactobacillus amylovorus",
  "Limosilactobacillus fermentum",
  "Lactococcus lactis",
  "L\\. lactis",
  "Bacillus licheniformis",
  "Bacillus subtilis",
  "B\\. subtilis",
  "Trichoderma reesei",
  "T\\. reesei",
  "Streptomyces coelicolor",
  "S\\. coelicolor",
  "Streptomyces albidoflavus",
  "S\\. albidoflavus",
  "Streptomyces",
  "Penicillium chrysogenum",
  "P\\. chrysogenum",
  "Fusarium venenatum",
  "F\\. venenatum",
  "Nannochloropsis oceanica",
  "N\\. oceanica",
  "Nannochloropsis",
  "Chlorella vulgaris",
  "C\\. vulgaris",
  "Desmodesmus",
  "Methanobacterium",
  "Methanoculleus",
  "Syntrophobotulus",
  "Aminobacterium",
  "Petrimonas",
  "Clostridia",
  "Clostridium",
  "Ethanoligenens",
  "Enterococcus",
  "Microthrix",
  "Moraxella",
  "Gordoniaceae"
];

const ORGANISM_RE = new RegExp(`\\b(${ORGANISM_PATTERNS.join("|")})\\b`, "g");

function fmtBio(str) {
  return esc(str).replace(ORGANISM_RE, "<em>$1</em>");
}

const URL_RE = /https?:\/\/[^\s<]+/g;

function linkifyUrls(html) {
  // Runs on already-escaped text, so a match carries no markup of its own.
  return html.replace(URL_RE, (match) => {
    const url = match.replace(/[.,;:)\]]+$/, "");
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>${match.slice(url.length)}`;
  });
}

function fmtBody(str) {
  return linkifyUrls(fmtBio(str));
}

function inferFallbackEntry(row, idx) {
  const blob = `${row.section} ${row.name} ${row.what_it_is} ${row.good_for}`.toLowerCase();
  let orgGroup = "Bacteria";
  if (/yeast|cerevisiae|pastorianus|yarrowia|rhodotorula|phaffii|pichia|wine/.test(blob)) orgGroup = "Yeasts";
  if (/e\.\s*coli|escherichia/.test(blob)) orgGroup = "Bacteria";
  if (/trichoderma|penicillium|fusarium|filamentous/.test(blob)) orgGroup = "Filamentous fungi";
  if (/digester|biogas|sludge|wastewater|chain-elongation|mixed communit/.test(blob)) orgGroup = "Mixed communities";
  if (/algae|nannochloropsis|raceway|chlorella/.test(blob)) orgGroup = "Microalgae";

  const dtypes = [];
  if (/cytometr|single-cell/.test(blob)) dtypes.push("Single cell");
  if (/rna-seq|transcriptom|microarray|arrays/.test(blob)) dtypes.push("Gene activity");
  if (/proteom|metabolom|secretom|lipid/.test(blob)) dtypes.push("Proteins or metabolites");
  if (/16s|metagenom|amplicon/.test(blob)) dtypes.push("Community sequencing");
  if (dtypes.length === 0) dtypes.push("Tank side only");

  let scaleTier = "Bench (0.25 to 10 L)";
  let pilotPlant = false;
  if (/full-scale|industrial|10,000|commercial|plant|pond|raceway/.test(blob)) {
    scaleTier = "Industrial / full-scale";
    pilotPlant = true;
  } else if (/pilot|100 l|20 l/.test(blob)) {
    scaleTier = "Pilot (>10 to 1,000 L)";
    pilotPlant = true;
  } else if (/plate|flask|20 ml|50 ml|100 ml|bottle/.test(blob)) {
    scaleTier = "Micro / flask (< 0.25 L)";
  }

  return {
    slug: `csv-${idx}`,
    organism_group: orgGroup,
    data_types: dtypes,
    scale_tier: scaleTier,
    pilot_or_plant: pilotPlant,
    schema: {
      contexts: {
        organism: orgGroup,
        strain_id: "See dataset description",
        medium_composition: "See dataset description",
        scale_and_vessel: scaleTier,
        operating_mode: "See dataset description"
      },
      perturbations: {
        study_type: "See dataset description",
        perturbation_variables: "See dataset description",
        n_runs: "See dataset description",
        n_conditions: "See dataset description",
        replicates_per_condition: "See dataset description"
      },
      readouts: {
        cell_state_modality: dtypes.join(", "),
        tank_signals: "See dataset description",
        outcome_variables: "See dataset description",
        pairing_and_clock: "See dataset description"
      },
      controls: {
        within_study_control: "Not confirmed (see dataset description)",
        cross_study_anchor: "None across labs",
        normalization_state: "See repository"
      },
      access: {
        accession_or_url: row.data,
        primary_url: row.data,
        paper: "See data record",
        where_outcome_lives: "See dataset description",
        licence: "Check deposit",
        disclosure_or_restrictions: "See data record"
      }
    }
  };
}

function matchesSearch(d, q) {
  if (!q) return true;
  const hay = [
    d.title,
    d.section,
    d.organism_group,
    d.what_it_is,
    d.good_for,
    d.scale_tier,
    d.scale_span,
    d.scale_line,
    ...(d.data_types || []),
    ...Object.values(d.schema.contexts),
    ...Object.values(d.schema.perturbations),
    ...Object.values(d.schema.readouts),
    ...Object.values(d.schema.controls),
    ...Object.values(d.schema.access)
  ]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => hay.includes(t));
}

function getFiltered() {
  return state.datasets.filter((d) => {
    if (state.organism !== "All" && d.organism_group !== state.organism) return false;
    if (state.dataType !== "All" && !d.data_types.includes(state.dataType)) return false;
    if (state.scale !== "All" && d.scale_tier !== state.scale) return false;
    if (state.scaleSpan !== "All" && d.scale_span !== state.scaleSpan) return false;
    if (state.pilotPlantOnly && !d.pilot_or_plant) return false;
    if (!matchesSearch(d, state.query)) return false;
    return true;
  });
}

function hasActiveFilters() {
  return (
    state.query.trim() !== "" ||
    state.organism !== "All" ||
    state.dataType !== "All" ||
    state.scale !== "All" ||
    state.scaleSpan !== "All" ||
    state.pilotPlantOnly
  );
}

function renderCoverage() {
  const tbody = document.getElementById("coverage-tbody");
  if (!tbody) return;

  tbody.innerHTML = ORGANISM_ORDER.map((org) => {
    const sub = state.datasets.filter((d) => d.organism_group === org);
    const cells = DATA_TYPES.map((dt) => {
      const n = sub.filter((d) => d.data_types.includes(dt)).length;
      return `<td><button type="button" class="tbl-btn ${n === 0 ? "is-zero" : ""}" data-org="${esc(org)}" data-dtype="${esc(dt)}" ${n === 0 ? "disabled" : ""}>${n}</button></td>`;
    }).join("");
    const pp = sub.filter((d) => d.pilot_or_plant).length;
    return `
      <tr>
        <td><button type="button" class="tbl-btn" data-org="${esc(org)}">${fmtBio(org)}</button></td>
        ${cells}
        <td><button type="button" class="tbl-btn ${pp === 0 ? "is-zero" : ""}" data-org="${esc(org)}" data-pp="1" ${pp === 0 ? "disabled" : ""}>${pp}</button></td>
        <td>${sub.length}</td>
      </tr>
    `;
  }).join("");

  const total = state.datasets.length;
  const sc = state.datasets.filter((d) => d.data_types.includes("Single cell")).length;
  const pp = state.datasets.filter((d) => d.pilot_or_plant).length;
  const elSc = document.getElementById("stat-sc");
  const elPp = document.getElementById("stat-pp");
  if (elSc) elSc.textContent = String(sc);
  if (elPp) elPp.textContent = String(pp);
  document.querySelectorAll(".stat-tot").forEach((el) => {
    el.textContent = String(total);
  });
}

function renderFilters() {
  const orgEl = document.getElementById("organism-filters");
  const dtEl = document.getElementById("datatype-filters");
  const scEl = document.getElementById("scale-filters");
  const spEl = document.getElementById("span-filters");

  if (orgEl) {
    orgEl.innerHTML = ["All", ...ORGANISM_ORDER]
      .map((org) => {
        const n = org === "All" ? state.datasets.length : state.datasets.filter((d) => d.organism_group === org).length;
        const active = state.organism === org ? "is-active" : "";
        return `<button type="button" class="f-link ${active}" data-org="${esc(org)}">${fmtBio(org)}<span class="n">(${n})</span></button>`;
      })
      .join("");
  }

  if (dtEl) {
    dtEl.innerHTML = ["All", ...DATA_TYPES]
      .map((dt) => {
        const n = dt === "All" ? state.datasets.length : state.datasets.filter((d) => d.data_types.includes(dt)).length;
        const active = state.dataType === dt ? "is-active" : "";
        return `<button type="button" class="f-link ${active}" data-dtype="${esc(dt)}">${esc(dt)}<span class="n">(${n})</span></button>`;
      })
      .join("");
  }

  if (spEl) {
    const present = SPAN_ORDER.filter((v) => state.datasets.some((d) => d.scale_span === v));
    spEl.innerHTML = ["All", ...present]
      .map((v) => {
        const n = v === "All" ? state.datasets.length : state.datasets.filter((d) => d.scale_span === v).length;
        const active = state.scaleSpan === v ? "is-active" : "";
        const label = v === "All" ? "All" : SPAN_LABEL[v] || v;
        return `<button type="button" class="f-link ${active}" data-span="${esc(v)}">${esc(label)}<span class="n">(${n})</span></button>`;
      })
      .join("");
  }

  if (scEl) {
    const ppCount = state.datasets.filter((d) => d.pilot_or_plant).length;
    const scaleLinks = ["All", ...SCALE_ORDER]
      .map((sc) => {
        const n = sc === "All" ? state.datasets.length : state.datasets.filter((d) => d.scale_tier === sc).length;
        const active = !state.pilotPlantOnly && state.scale === sc ? "is-active" : "";
        return `<button type="button" class="f-link ${active}" data-scale="${esc(sc)}">${esc(sc)}<span class="n">(${n})</span></button>`;
      })
      .join("");
    const ppLink = `<button type="button" class="f-link ${state.pilotPlantOnly ? "is-active" : ""}" data-pp="1">Pilot or plant only<span class="n">(${ppCount})</span></button>`;
    scEl.innerHTML = `${scaleLinks}${ppLink}`;
  }
}

function formatControlLine(ctrl) {
  const raw = String(ctrl || "").trim();
  const open = raw.match(/^not confirmed\b\s*\(?(.*?)\)?$/i);
  if (open) {
    return `<span class="flag-no">Not confirmed</span>${open[1] ? ` · ${fmtBio(open[1])}` : ""}`;
  }
  if (!raw || /^none\b/i.test(raw)) {
    const rest = raw.replace(/^none\b\s*/i, "").replace(/^\((.*)\)$/, "$1").trim();
    return `<span class="flag-no">None</span>${rest ? ` · ${fmtBio(rest)}` : ""}`;
  }
  return `<span class="flag-yes">Yes (within study)</span> · ${fmtBio(raw)}`;
}

function formatTimelineLine(shared, pairing) {
  if (shared) {
    return `<span class="flag-yes">Yes</span> · ${esc(pairing)}`;
  }
  return `<span class="flag-no">${shared === false ? "No" : "Not confirmed"}</span> · ${esc(pairing)}`;
}

function permalinkId(d) {
  return d.dataset_id ? `ds-${d.dataset_id}` : d.slug;
}

function isPreprintDoi(doi) {
  return /^10\.1101\//.test(doi) || /^10\.20944\/preprints/.test(doi);
}

function renderPaper(d) {
  const cite = (d.paper_citation || "").trim();
  const doi = (d.paper_doi || "").trim();
  if (!cite && !doi) return "See data record";
  const label = isPreprintDoi(doi) ? `<span class="paper-note">Preprint</span> ` : "";
  const text = cite ? fmtBio(cite) : "";
  const link = doi
    ? ` <a href="https://doi.org/${esc(doi)}" target="_blank" rel="noopener noreferrer">doi:${esc(doi)}</a>`
    : "";
  return `${label}${text}${link}`;
}

function renderEntry(d) {
  const s = d.schema;
  const spanPart = d.scale_span && d.scale_span !== "single scale" ? SPAN_LABEL[d.scale_span] || d.scale_span : "";
  const metaParts = [d.organism_group, d.scale_tier, spanPart, d.scale_line ? `scale line: ${d.scale_line}` : "", d.data_types.join(", "), s.access.licence].filter(Boolean);
  const anchor = permalinkId(d);

  return `
    <article class="entry" id="${esc(anchor)}">
      <div class="entry-top">
        <h4 class="entry-title"><a class="entry-hash" href="#${esc(anchor)}" aria-label="Copy link to this dataset">#</a>${fmtBio(d.title)}</h4>
        <a class="entry-data-link" href="${esc(s.access.primary_url)}" target="_blank" rel="noopener noreferrer">Data &#8599;</a>
      </div>
      <p class="entry-meta">${fmtBio(metaParts.join(" · "))}</p>
      <p class="entry-body">${fmtBody(d.what_it_is)}</p>

      <dl class="entry-facts">
        <dt>Changed</dt>
        <dd>${fmtBio(s.perturbations.perturbation_variables)}</dd>

        <dt>Measured</dt>
        <dd>Cells: ${esc(s.readouts.cell_state_modality)} · Tank: ${esc(s.readouts.tank_signals)}</dd>

        <dt>Shared timeline</dt>
        <dd>${formatTimelineLine(d.shared_timeline, s.readouts.pairing_and_clock)}</dd>

        <dt>Control</dt>
        <dd>${formatControlLine(s.controls.within_study_control)}</dd>

        <dt>Good for</dt>
        <dd class="is-soft">${fmtBio(d.good_for)}</dd>

        <dt>Paper</dt>
        <dd>${renderPaper(d)}</dd>
      </dl>

      <details class="schema-details">
        <summary>Full 5-part schema</summary>
        <div class="schema-list">
          <div class="schema-part">
            <p class="schema-part-title">1. Contexts</p>
            <dl class="schema-dl">
              <dt>Organism</dt><dd>${fmtBio(s.contexts.organism)}</dd>
              <dt>Strain ID</dt><dd>${fmtBio(s.contexts.strain_id)}</dd>
              <dt>Medium</dt><dd>${fmtBio(s.contexts.medium_composition)}</dd>
              <dt>Scale &amp; vessel</dt><dd>${esc(s.contexts.scale_and_vessel)}</dd>
              <dt>Operating mode</dt><dd>${esc(s.contexts.operating_mode)}</dd>
            </dl>
          </div>
          <div class="schema-part">
            <p class="schema-part-title">2. Perturbations and study type</p>
            <dl class="schema-dl">
              <dt>Study type</dt><dd>${esc(s.perturbations.study_type)}</dd>
              <dt>What was varied</dt><dd>${fmtBio(s.perturbations.perturbation_variables)}</dd>
              <dt>Runs</dt><dd>${esc(s.perturbations.n_runs)}</dd>
              <dt>Conditions</dt><dd>${esc(s.perturbations.n_conditions)}</dd>
              <dt>Replicates</dt><dd>${esc(s.perturbations.replicates_per_condition)}</dd>
            </dl>
          </div>
          <div class="schema-part">
            <p class="schema-part-title">3. Readouts and pairing</p>
            <dl class="schema-dl">
              <dt>Cell-state modality</dt><dd>${esc(s.readouts.cell_state_modality)}</dd>
              <dt>Tank signals</dt><dd>${esc(s.readouts.tank_signals)}</dd>
              <dt>Outcomes</dt><dd>${fmtBio(s.readouts.outcome_variables)}</dd>
              <dt>Pairing &amp; clock</dt><dd>${esc(s.readouts.pairing_and_clock)}</dd>
            </dl>
          </div>
          <div class="schema-part">
            <p class="schema-part-title">4. Shared controls and composability</p>
            <dl class="schema-dl">
              <dt>Within-study control</dt><dd>${fmtBio(s.controls.within_study_control)}</dd>
              <dt>Cross-study anchor</dt><dd>${fmtBio(s.controls.cross_study_anchor)}</dd>
              <dt>Normalisation</dt><dd>${esc(s.controls.normalization_state)}</dd>
            </dl>
          </div>
          <div class="schema-part">
            <p class="schema-part-title">5. Access and provenance</p>
            <dl class="schema-dl">
              <dt>Accession / URL</dt><dd><a href="${esc(s.access.primary_url)}" target="_blank" rel="noopener noreferrer">${esc(s.access.accession_or_url)}</a></dd>
              <dt>Paper</dt><dd>${renderPaper(d)}</dd>
              <dt>Where outcome lives</dt><dd>${esc(s.access.where_outcome_lives)}</dd>
              <dt>Licence</dt><dd>${esc(s.access.licence)}</dd>
              <dt>Notes</dt><dd>${fmtBio(s.access.disclosure_or_restrictions)}</dd>
            </dl>
          </div>
        </div>
      </details>
    </article>
  `;
}

function renderRecent() {
  const list = document.getElementById("recent-list");
  if (!list) return;
  const items = state.datasets
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date_added || ""))
    .sort((a, b) => (a.date_added < b.date_added ? 1 : a.date_added > b.date_added ? -1 : a.num - b.num))
    .slice(0, RECENT_LIMIT);
  if (items.length === 0) {
    list.innerHTML = `<li class="recent-empty">No dated datasets yet.</li>`;
    return;
  }
  list.innerHTML = items
    .map((d) => {
      const note = (d.good_for || "").trim();
      return `
        <li>
          <a href="#${esc(permalinkId(d))}">
            <time class="recent-date" datetime="${esc(d.date_added)}">${esc(formatAdded(d.date_added))}</time>
            <span class="recent-title">${fmtBio(d.title)}</span>
            ${note ? `<span class="recent-note">${fmtBio(note)}</span>` : ""}
          </a>
        </li>
      `;
    })
    .join("");
}

function revealHash() {
  const id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (!id) return;
  let el = document.getElementById(id);
  if (!el) {
    resetFilters();
    el = document.getElementById(id);
  }
  if (!el) return;
  const details = el.querySelector("details.schema-details");
  if (details) details.open = true;
  el.scrollIntoView({ block: "start" });
}

function renderCatalog() {
  const out = document.getElementById("catalog-output");
  const summary = document.getElementById("results-summary");
  const clearBtn = document.getElementById("clear-filters-btn");
  const filtered = getFiltered();
  const total = state.datasets.length;

  if (summary) summary.textContent = `${filtered.length} of ${total}`;
  if (clearBtn) clearBtn.hidden = !hasActiveFilters();
  if (!out) return;

  if (filtered.length === 0) {
    out.innerHTML = `<p class="empty-msg">No datasets match that filter. <button type="button" class="clear-link" id="empty-clear">Clear filters</button></p>`;
    return;
  }

  const parts = [];
  for (const grp of ORGANISM_ORDER) {
    const items = filtered.filter((d) => d.organism_group === grp);
    if (items.length === 0) continue;
    parts.push(`
      <div class="section-head">
        <span>${fmtBio(grp)}</span>
        <span class="mono">${items.length}</span>
      </div>
      ${items.map(renderEntry).join("")}
    `);
  }
  out.innerHTML = parts.join("");
}

function resetFilters() {
  state.query = "";
  state.organism = "All";
  state.dataType = "All";
  state.scale = "All";
  state.scaleSpan = "All";
  state.pilotPlantOnly = false;
  const input = document.getElementById("search-input");
  if (input) input.value = "";
  renderFilters();
  renderCatalog();
}

function wireEvents() {
  document.getElementById("coverage-table")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".tbl-btn");
    if (!btn || btn.disabled) return;
    const org = btn.getAttribute("data-org");
    const dt = btn.getAttribute("data-dtype");
    const pp = btn.getAttribute("data-pp");
    const ppCol = btn.getAttribute("data-pp-col");

    state.organism = org || "All";
    state.dataType = dt || "All";
    state.scale = "All";
    state.scaleSpan = "All";
    state.pilotPlantOnly = Boolean(pp || ppCol);
    renderFilters();
    renderCatalog();
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  });

  const input = document.getElementById("search-input");
  input?.addEventListener("input", () => {
    state.query = input.value;
    renderCatalog();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      input?.focus();
    }
  });

  document.getElementById("organism-filters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".f-link");
    if (!btn) return;
    state.organism = btn.getAttribute("data-org");
    renderFilters();
    renderCatalog();
  });

  document.getElementById("datatype-filters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".f-link");
    if (!btn) return;
    state.dataType = btn.getAttribute("data-dtype");
    renderFilters();
    renderCatalog();
  });

  document.getElementById("scale-filters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".f-link");
    if (!btn) return;
    if (btn.getAttribute("data-pp") === "1") {
      state.pilotPlantOnly = !state.pilotPlantOnly;
      state.scale = "All";
    } else {
      state.pilotPlantOnly = false;
      state.scale = btn.getAttribute("data-scale");
    }
    renderFilters();
    renderCatalog();
  });

  document.getElementById("span-filters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".f-link");
    if (!btn) return;
    state.scaleSpan = btn.getAttribute("data-span");
    renderFilters();
    renderCatalog();
  });

  document.getElementById("clear-filters-btn")?.addEventListener("click", resetFilters);
  document.getElementById("catalog-output")?.addEventListener("click", (e) => {
    if (e.target.id === "empty-clear") resetFilters();
    const hashLink = e.target.closest(".entry-hash");
    if (!hashLink) return;
    const abs = new URL(hashLink.getAttribute("href"), location.href).href;
    navigator.clipboard?.writeText(abs).then(() => {
      hashLink.textContent = "copied";
      setTimeout(() => {
        hashLink.textContent = "#";
      }, 1000);
    }).catch(() => {});
  });

  document.getElementById("recent-list")?.addEventListener("click", (e) => {
    const link = e.target.closest("a[href^='#']");
    if (!link) return;
    const id = decodeURIComponent(link.getAttribute("href").slice(1));
    if (document.getElementById(id)) return;
    e.preventDefault();
    history.replaceState(null, "", `#${id}`);
    revealHash();
  });
  window.addEventListener("hashchange", revealHash);

  // Pre-filled GitHub issue form submission
  const form = document.getElementById("submission-form");
  const statusEl = document.getElementById("form-status");
  const dateInput = document.getElementById("f-date-added");
  if (dateInput && !dateInput.value) dateInput.value = todayISO();
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const get = (k) => String(fd.get(k) || "").trim();
    const title = get("title");
    const organism = get("organism");
    const scale = get("scale_tier");
    const link = get("primary_url");
    const licence = get("licence");

    const missing = [];
    if (!title) missing.push("dataset name");
    if (!organism) missing.push("organism and strain");
    if (!scale) missing.push("scale");
    if (!link) missing.push("data link");
    if (!licence) missing.push("licence");

    let added = get("date_added");
    if (!added) added = todayISO();
    if (!isISODate(added)) missing.push("date added as YYYY-MM-DD");

    if (missing.length) {
      statusEl.textContent = `Please fill in: ${missing.join(", ")}.`;
      return;
    }

    const params = new URLSearchParams();
    params.set("template", "add-a-dataset.yml");
    params.set("title", `Add: ${title}`);
    params.set("name", title);
    params.set("link", link);
    params.set("date_added", added);
    params.set("licence", licence);
    params.set("organism", organism);
    if (get("paper")) params.set("paper", get("paper"));

    const setup = [scale, get("scale_and_vessel"), get("medium_composition"), get("n_runs")].filter(Boolean).join("; ");
    if (setup) params.set("setup", setup);
    const changed = [get("study_type"), get("perturbation_variables")].filter(Boolean).join(": ");
    if (changed) params.set("changed", changed);
    if (get("cell_state_modality")) params.set("cells", get("cell_state_modality"));
    if (get("tank_signals")) params.set("tank", get("tank_signals"));
    if (get("timeline")) params.set("timeline", get("timeline"));
    if (get("within_study_control")) params.set("control", get("within_study_control"));

    const other = [
      get("where_outcome_lives") ? `Where outcome lives: ${get("where_outcome_lives")}` : "",
      get("normalization_state") ? `Normalisation: ${get("normalization_state")}` : "",
      get("other")
    ]
      .filter(Boolean)
      .join("\n");
    if (other) params.set("other", other);

    const url = `${REPO_ISSUE_BASE}?${params.toString()}`;
    statusEl.innerHTML = `Opened pre-filled GitHub issue. If blocked, <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">click here</a>.`;
    window.open(url, "_blank", "noopener,noreferrer");
  });
}

async function init() {
  initQuorumColonies(document.getElementById("colony-canvas"));

  try {
    const [csvRes, schemaRes] = await Promise.all([
      fetch("./datasets.csv?v=20261216a", { cache: "no-store" }),
      fetch("./site/schema.json?v=20261216a", { cache: "no-store" }).catch(() => null)
    ]);
    if (!csvRes.ok) throw new Error(`HTTP ${csvRes.status}`);
    const rows = parseCSV(await csvRes.text());
    const schemaMap = schemaRes && schemaRes.ok ? await schemaRes.json() : {};

    const seenSections = [];
    const seenSlugs = new Map();
    state.datasets = rows.map((row, i) => {
      const url = row.data.trim();
      const schemaHit = schemaMap[url];
      const meta = schemaHit || inferFallbackEntry(row, i + 1);
      const base = (schemaHit && schemaHit.slug) || slugify(row.name) || `row-${i + 1}`;
      const taken = (seenSlugs.get(base) || 0) + 1;
      seenSlugs.set(base, taken);
      const slug = taken === 1 ? base : `${base}-${taken}`;
      if (!seenSections.includes(row.section)) seenSections.push(row.section);
      return {
        num: i + 1,
        slug,
        dataset_id: (row.dataset_id || "").trim(),
        paper_citation: (row.paper_citation || "").trim(),
        paper_doi: (row.paper_doi || "").trim(),
        date_added: (row.date_added || "").trim(),
        section: row.section,
        title: row.name,
        what_it_is: row.what_it_is,
        good_for: row.good_for,
        organism_group: meta.organism_group,
        data_types: meta.data_types,
        scale_tier: meta.scale_tier,
        scale_span: (row.scale_span || "").trim().toLowerCase() || "single scale",
        scale_line: (row.scale_line || "").trim(),
        pilot_or_plant: Boolean(meta.pilot_or_plant),
        shared_timeline: meta.shared_timeline ?? null,
        schema: {
          ...meta.schema,
          access: {
            ...meta.schema.access,
            primary_url: url
          }
        }
      };
    });
    state.sectionOrder = seenSections;
  } catch (err) {
    const out = document.getElementById("catalog-output");
    if (out) out.innerHTML = `<p class="empty-msg">Could not load datasets.csv (${esc(err.message)}).</p>`;
    return;
  }

  renderCoverage();
  renderFilters();
  renderRecent();
  renderCatalog();
  wireEvents();
  revealHash();
}

init();
