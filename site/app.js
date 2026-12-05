import { renderHeroPlate, renderFooterStrip } from "./stipple.js";

const REPO_ISSUE_BASE = "https://github.com/ritaachour/cells-and-tanks/issues/new";

const ORGANISM_ORDER = [
  "Yeasts",
  "K. phaffii",
  "E. coli",
  "Other bacteria",
  "Fungi and Streptomyces",
  "Mixed communities",
  "Algae",
  "More than one"
];

const DATA_TYPES = [
  { id: "Single cell", dot: "dot-single", color: "#58B870" },
  { id: "Gene activity", dot: "dot-gene", color: "#DFB74E" },
  { id: "Proteins or metabolites", dot: "dot-prot", color: "#5B87D6" },
  { id: "Community sequencing", dot: "dot-dna", color: "#B5A792" },
  { id: "Tank side only", dot: "dot-tank", color: "#D8CAB6" }
];

const SCALE_ORDER = [
  "Micro / flask (< 0.25 L)",
  "Bench (0.25 to 5 L)",
  "Pilot (10 to 100 L)",
  "Industrial / full-scale",
  "Not stated / mixed"
];

const SCALE_RANK = {
  "Industrial / full-scale": 5,
  "Pilot (10 to 100 L)": 4,
  "Bench (0.25 to 5 L)": 3,
  "Micro / flask (< 0.25 L)": 2,
  "Not stated / mixed": 1
};

const state = {
  datasets: [],
  sectionOrder: [],
  query: "",
  organism: "All",
  dataTypes: new Set(),
  scale: "All",
  flags: {
    failure: false,
    timeline: false,
    pilot_plant: false
  },
  sort: "curated",
  view: "cards",
  openSchemas: new Set(),
  plateSeed: 20261204
};

/* --- RFC-4180 CSV parser (handles quoted commas and newlines cleanly) --- */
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

/* Italicize microbial species and genus names per standing scientific style rule.
   Applied strictly to already-escaped text strings (never to raw URLs or attributes). */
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
  "Nannochloropsis",
  "Chlorella vulgaris",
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

function slugify(str) {
  return String(str || "dataset")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 56);
}

/* Fallback classification for any newly added row in datasets.csv that isn't yet in site/schema.json */
function inferFallbackEntry(row, idx) {
  const blob = `${row.section} ${row.name} ${row.what_it_is} ${row.good_for} ${row.cant_do}`.toLowerCase();
  let orgGroup = "Other bacteria";
  if (/yeast|cerevisiae|pastorianus|yarrowia|rhodotorula|wine/.test(blob)) orgGroup = "Yeasts";
  if (/phaffii|pichia/.test(blob)) orgGroup = "K. phaffii";
  if (/e\.\s*coli|escherichia/.test(blob)) orgGroup = "E. coli";
  if (/fungi|streptomyces|trichoderma|penicillium|fusarium/.test(blob)) orgGroup = "Fungi and Streptomyces";
  if (/digester|biogas|sludge|wastewater|chain-elongation|mixed communit/.test(blob)) orgGroup = "Mixed communities";
  if (/algae|nannochloropsis|raceway/.test(blob)) orgGroup = "Algae";

  const dtypes = [];
  if (/cytometr|single-cell/.test(blob)) dtypes.push("Single cell");
  if (/rna-seq|transcriptom|microarray|arrays/.test(blob)) dtypes.push("Gene activity");
  if (/proteom|metabolom|secretom|lipid/.test(blob)) dtypes.push("Proteins or metabolites");
  if (/16s|metagenom|amplicon/.test(blob)) dtypes.push("Community sequencing");
  if (dtypes.length === 0) dtypes.push("Tank side only");

  let scaleTier = "Bench (0.25 to 5 L)";
  let pilotPlant = false;
  if (/full-scale|industrial|10,000|commercial|plant|pond|raceway/.test(blob)) {
    scaleTier = "Industrial / full-scale";
    pilotPlant = true;
  } else if (/pilot|100 l|20 l|10 l/.test(blob)) {
    scaleTier = "Pilot (10 to 100 L)";
    pilotPlant = true;
  } else if (/plate|flask|20 ml|50 ml|100 ml|bottle/.test(blob)) {
    scaleTier = "Micro / flask (< 0.25 L)";
  }

  return {
    slug: `csv-${idx}-${slugify(row.name)}`,
    organism_group: orgGroup,
    organism_tags: [orgGroup],
    data_types: dtypes,
    scale_tier: scaleTier,
    pilot_or_plant: pilotPlant,
    has_failure: /fail|crash|collapse|washout|acidif|foam|shock|crisis|decline|breakdown/.test(blob),
    shared_timeline: /time course|time series|every \d|over \d|daily|weekly|monthly|hours/.test(blob),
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
        within_study_control: "See dataset description",
        cross_study_anchor: "None across labs",
        normalization_state: "See repository"
      },
      access: {
        accession_or_url: row.data,
        primary_url: row.data,
        paper: "See data record",
        where_outcome_lives: "See dataset description",
        licence: "Check deposit",
        disclosure_or_restrictions: row.cant_do || "See dataset notes"
      }
    }
  };
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove("is-visible"), 2400);
}

function copyText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(successMsg),
      () => fallbackCopy(text, successMsg)
    );
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(successMsg);
  } catch {
    showToast("Could not copy automatically");
  }
  document.body.removeChild(ta);
}

function modalityDotClass(dtype) {
  const match = DATA_TYPES.find((d) => d.id === dtype);
  return match ? match.dot : "dot-tank";
}

function matchesSearch(d, q) {
  if (!q) return true;
  const hay = [
    d.title,
    d.section,
    d.organism_group,
    d.what_it_is,
    d.good_for,
    d.cant_do,
    d.idea,
    d.scale_tier,
    ...(d.data_types || []),
    ...Object.values(d.schema.contexts),
    ...Object.values(d.schema.perturbations),
    ...Object.values(d.schema.readouts),
    ...Object.values(d.schema.controls),
    ...Object.values(d.schema.access)
  ]
    .join(" ")
    .toLowerCase();
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return terms.every((t) => hay.includes(t));
}

function getFilteredDatasets() {
  const list = state.datasets.filter((d) => {
    if (state.organism !== "All") {
      const inGroup = d.organism_group === state.organism;
      const inTags = Array.isArray(d.organism_tags) && d.organism_tags.includes(state.organism);
      if (state.organism === "More than one") {
        if (!inGroup) return false;
      } else if (!inGroup && !inTags) {
        return false;
      }
    }
    if (state.dataTypes.size > 0) {
      for (const dt of state.dataTypes) {
        if (!d.data_types.includes(dt)) return false;
      }
    }
    if (state.scale !== "All" && d.scale_tier !== state.scale) return false;
    if (state.flags.failure && !d.has_failure) return false;
    if (state.flags.timeline && !d.shared_timeline) return false;
    if (state.flags.pilot_plant && !d.pilot_or_plant) return false;
    if (!matchesSearch(d, state.query)) return false;
    return true;
  });

  if (state.sort === "scale") {
    list.sort((a, b) => (SCALE_RANK[b.scale_tier] || 0) - (SCALE_RANK[a.scale_tier] || 0) || a.num - b.num);
  } else if (state.sort === "organism") {
    list.sort((a, b) => a.organism_group.localeCompare(b.organism_group) || a.num - b.num);
  } else if (state.sort === "title") {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    list.sort((a, b) => a.num - b.num);
  }

  return list;
}

function hasActiveFilters() {
  return (
    state.query.trim() !== "" ||
    state.organism !== "All" ||
    state.dataTypes.size > 0 ||
    state.scale !== "All" ||
    state.flags.failure ||
    state.flags.timeline ||
    state.flags.pilot_plant
  );
}

/* --- 8-column Interactive Coverage Matrix (matches README.md) --- */
function renderCoverageMatrix() {
  const tbody = document.getElementById("coverage-tbody");
  if (!tbody) return;

  const rowsHtml = ORGANISM_ORDER.map((org) => {
    const subset = state.datasets.filter((d) => d.organism_group === org);
    const cells = DATA_TYPES.map((dt) => {
      const count = subset.filter((d) => d.data_types.includes(dt.id)).length;
      const dotCount = Math.min(count, 8);
      const dots =
        count === 0
          ? `<i class="empty"></i>`
          : Array.from({ length: dotCount }, () => `<i style="background:${dt.color}"></i>`).join("");
      return `
        <td>
          <button
            type="button"
            class="cell-filter-btn ${count === 0 ? "is-zero" : ""}"
            data-org="${esc(org)}"
            data-dtype="${esc(dt.id)}"
            ${count === 0 ? "disabled" : ""}
            title="${count > 0 ? `Filter catalog to ${org} with ${dt.id}` : `No ${org} datasets with ${dt.id}`}"
          >
            <span>${count}</span>
            <span class="cell-dots" aria-hidden="true">${dots}</span>
          </button>
        </td>
      `;
    }).join("");

    const ppCount = subset.filter((d) => d.pilot_or_plant).length;
    const ppCell = `
      <td>
        <button
          type="button"
          class="cell-filter-btn ${ppCount === 0 ? "is-zero" : ""}"
          data-org="${esc(org)}"
          data-pp="1"
          ${ppCount === 0 ? "disabled" : ""}
          title="${ppCount > 0 ? `Filter catalog to ${org} at pilot or plant scale` : `No pilot or plant sets for ${org}`}"
        >
          <span>${ppCount}</span>
        </button>
      </td>
    `;

    return `
      <tr>
        <td>
          <button type="button" class="row-filter-btn" data-org="${esc(org)}" title="Filter catalog to ${org}">
            <span>${fmtBio(org)}</span>
          </button>
        </td>
        ${cells}
        ${ppCell}
        <td class="row-total" style="font-family: var(--font-mono); text-align: right;">${subset.length}</td>
      </tr>
    `;
  }).join("");

  tbody.innerHTML = rowsHtml;

  const total = state.datasets.length;
  const singleCell = state.datasets.filter((d) => d.data_types.includes("Single cell")).length;
  const pilotPlant = state.datasets.filter((d) => d.pilot_or_plant).length;
  const staticSets = state.datasets.filter((d) => !d.shared_timeline).length;

  const setTxt = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(v);
  };
  setTxt("topbar-count", `${total} public sets`);
  setTxt("hero-dataset-count", `${total} datasets`);
  setTxt("stat-single-cell", singleCell);
  setTxt("stat-pilot-plant", pilotPlant);
  setTxt("stat-single-snap", staticSets);
  document.querySelectorAll(".stat-total").forEach((el) => {
    el.textContent = String(total);
  });
}

/* --- Filter Chips --- */
function renderFilterChips() {
  const orgContainer = document.getElementById("organism-chips");
  const dtContainer = document.getElementById("datatype-chips");
  const scaleContainer = document.getElementById("scale-chips");

  if (orgContainer) {
    const orgItems = ["All", ...ORGANISM_ORDER];
    orgContainer.innerHTML = orgItems
      .map((org) => {
        const count =
          org === "All"
            ? state.datasets.length
            : org === "More than one"
            ? state.datasets.filter((d) => d.organism_group === org).length
            : state.datasets.filter((d) => d.organism_group === org || (d.organism_tags || []).includes(org)).length;
        const active = state.organism === org ? "is-active" : "";
        return `<button type="button" class="chip ${active}" data-org="${esc(org)}">${fmtBio(org)} <span class="chip-count">${count}</span></button>`;
      })
      .join("");
  }

  if (dtContainer) {
    dtContainer.innerHTML = DATA_TYPES.map((dt) => {
      const count = state.datasets.filter((d) => d.data_types.includes(dt.id)).length;
      const active = state.dataTypes.has(dt.id) ? "is-active" : "";
      return `<button type="button" class="chip ${active}" data-dtype="${esc(dt.id)}"><span class="dot ${dt.dot}"></span>${esc(dt.id)} <span class="chip-count">${count}</span></button>`;
    }).join("");
  }

  if (scaleContainer) {
    const scaleItems = ["All", ...SCALE_ORDER];
    scaleContainer.innerHTML = scaleItems
      .map((sc) => {
        const count = sc === "All" ? state.datasets.length : state.datasets.filter((d) => d.scale_tier === sc).length;
        const active = state.scale === sc ? "is-active" : "";
        return `<button type="button" class="chip ${active}" data-scale="${esc(sc)}">${esc(sc)} <span class="chip-count">${count}</span></button>`;
      })
      .join("");
  }

  document.querySelectorAll("#flag-chips .chip").forEach((btn) => {
    const flag = btn.getAttribute("data-flag");
    btn.classList.toggle("is-active", Boolean(state.flags[flag]));
  });
}

/* --- Dataset Card HTML --- */
function renderCardHtml(d) {
  const numStr = String(d.num).padStart(2, "0");
  const isOpen = state.openSchemas.has(d.slug);
  const s = d.schema;

  const modalityTags = d.data_types
    .map((dt) => `<span class="tag-item"><span class="dot ${modalityDotClass(dt)}"></span>${esc(dt)}</span>`)
    .join("");

  const failureTag = d.has_failure
    ? `<span class="tag-sep">·</span><span class="tag-item tag-fail"><span class="dot dot-fail"></span>Failure or breakdown</span>`
    : "";

  return `
    <article class="specimen-card ${isOpen ? "is-open" : ""}" id="dataset-${numStr}" data-slug="${esc(d.slug)}">
      <div class="card-head">
        <span class="specimen-num">#${numStr}</span>
        <div class="card-title-block">
          <h4>${fmtBio(d.title)}</h4>
          <div class="card-tags">
            <span class="tag-item">${fmtBio(d.organism_group)}</span>
            <span class="tag-sep">·</span>
            <span class="tag-item">${esc(d.scale_tier)}</span>
            <span class="tag-sep">·</span>
            ${modalityTags}
            ${failureTag}
          </div>
        </div>
        <div class="card-head-links">
          <a class="data-link" href="${esc(s.access.primary_url)}" target="_blank" rel="noopener noreferrer">Data record &#8599;</a>
          <span class="licence-tag" title="${esc(s.access.licence)}">${esc(s.access.licence)}</span>
        </div>
      </div>

      <div class="card-notes">
        <div class="note-field note-field-wide">
          <span class="note-label">What it is</span>
          <p class="note-text">${fmtBio(d.what_it_is)}</p>
        </div>
        <div class="note-field">
          <span class="note-label">Good for</span>
          <p class="note-text">${fmtBio(d.good_for)}</p>
        </div>
        <div class="note-field">
          <span class="note-label">Can't do</span>
          <p class="note-text is-limit">${fmtBio(d.cant_do)}</p>
        </div>
        <div class="note-field note-field-wide">
          <span class="note-label">Idea</span>
          <p class="note-text">${fmtBio(d.idea)}</p>
        </div>
      </div>

      <div class="schema-bar">
        <div class="schema-peek">
          <span><b>Mode:</b>${esc(s.contexts.operating_mode)}</span>
          <span><b>Type:</b>${esc(s.perturbations.study_type)}</span>
          <span><b>Runs:</b>${esc(s.perturbations.n_runs)}</span>
          <span><b>Outcomes:</b>${esc(s.access.where_outcome_lives)}</span>
        </div>
        <button
          type="button"
          class="schema-toggle-btn"
          data-toggle-schema="${esc(d.slug)}"
          aria-expanded="${isOpen ? "true" : "false"}"
        >
          ${isOpen ? "Hide 5-part schema" : "Inspect 5-part schema"}
        </button>
      </div>

      <div class="schema-sheet" ${isOpen ? "" : "hidden"}>
        <div class="schema-sheet-top">
          <span class="schema-sheet-title">Structured 5-part atlas schema · specimen #${numStr}</span>
          <button type="button" class="copy-json-btn" data-copy-slug="${esc(d.slug)}">Copy schema JSON</button>
        </div>

        <div class="schema-blocks">
          <div class="schema-block">
            <h5 class="schema-block-head"><span class="schema-block-num">01</span>Contexts</h5>
            <dl class="schema-dl">
              <dt>Organism</dt><dd>${fmtBio(s.contexts.organism)}</dd>
              <dt>Strain ID</dt><dd>${fmtBio(s.contexts.strain_id)}</dd>
              <dt>Medium</dt><dd>${fmtBio(s.contexts.medium_composition)}</dd>
              <dt>Scale &amp; vessel</dt><dd>${esc(s.contexts.scale_and_vessel)}</dd>
              <dt>Operating mode</dt><dd>${esc(s.contexts.operating_mode)}</dd>
            </dl>
          </div>

          <div class="schema-block">
            <h5 class="schema-block-head"><span class="schema-block-num">02</span>Perturbations and study type</h5>
            <dl class="schema-dl">
              <dt>Study type</dt><dd>${esc(s.perturbations.study_type)}</dd>
              <dt>Active variables</dt><dd>${fmtBio(s.perturbations.perturbation_variables)}</dd>
              <dt>Runs</dt><dd>${esc(s.perturbations.n_runs)}</dd>
              <dt>Conditions</dt><dd>${esc(s.perturbations.n_conditions)}</dd>
              <dt>Replicates</dt><dd>${esc(s.perturbations.replicates_per_condition)}</dd>
            </dl>
          </div>

          <div class="schema-block">
            <h5 class="schema-block-head"><span class="schema-block-num">03</span>Readouts and pairing</h5>
            <dl class="schema-dl">
              <dt>Cell-state modality</dt><dd>${esc(s.readouts.cell_state_modality)}</dd>
              <dt>Tank signals</dt><dd>${esc(s.readouts.tank_signals)}</dd>
              <dt>Outcomes</dt><dd>${fmtBio(s.readouts.outcome_variables)}</dd>
              <dt>Pairing &amp; clock</dt><dd>${esc(s.readouts.pairing_and_clock)}</dd>
            </dl>
          </div>

          <div class="schema-block">
            <h5 class="schema-block-head"><span class="schema-block-num">04</span>Shared controls and composability</h5>
            <dl class="schema-dl">
              <dt>Within-study control</dt><dd>${fmtBio(s.controls.within_study_control)}</dd>
              <dt>Cross-study anchor</dt><dd>${fmtBio(s.controls.cross_study_anchor)}</dd>
              <dt>Normalisation</dt><dd>${esc(s.controls.normalization_state)}</dd>
            </dl>
          </div>

          <div class="schema-block is-full">
            <h5 class="schema-block-head"><span class="schema-block-num">05</span>Access and provenance</h5>
            <dl class="schema-dl">
              <dt>Accession / URL</dt><dd><a href="${esc(s.access.primary_url)}" target="_blank" rel="noopener noreferrer">${esc(s.access.accession_or_url)}</a></dd>
              <dt>Paper</dt><dd>${esc(s.access.paper)}</dd>
              <dt>Where outcome lives</dt><dd>${esc(s.access.where_outcome_lives)}</dd>
              <dt>Licence</dt><dd>${esc(s.access.licence)}</dd>
              <dt>Restrictions</dt><dd>${fmtBio(s.access.disclosure_or_restrictions)}</dd>
            </dl>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderTableHtml(filtered) {
  const rows = filtered
    .map((d) => {
      const s = d.schema;
      const numStr = String(d.num).padStart(2, "0");
      return `
        <tr>
          <td class="td-num">#${numStr}</td>
          <td class="td-title">
            <a href="${esc(s.access.primary_url)}" target="_blank" rel="noopener noreferrer">${fmtBio(d.title)}</a>
          </td>
          <td>${fmtBio(s.contexts.organism)}<br /><span class="td-mono">${esc(s.contexts.scale_and_vessel)}</span></td>
          <td class="td-mono">${esc(d.data_types.join(", "))}</td>
          <td>${esc(s.perturbations.study_type)}<br /><span class="td-mono">${esc(s.perturbations.n_runs)}</span></td>
          <td>${fmtBio(s.controls.within_study_control)}</td>
          <td>${esc(s.access.where_outcome_lives)}<br /><span class="td-mono">${esc(s.access.licence)}</span></td>
        </tr>
      `;
    })
    .join("");

  return `
    <div class="compact-table-wrap">
      <table class="compact-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Dataset</th>
            <th>1. Context &amp; scale</th>
            <th>3. Data types</th>
            <th>2. Study &amp; runs</th>
            <th>4. Within-study control</th>
            <th>5. Outcome &amp; licence</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function renderCatalog() {
  const output = document.getElementById("catalog-output");
  const summary = document.getElementById("results-summary");
  const clearBtn = document.getElementById("clear-filters-btn");
  const expandBtn = document.getElementById("expand-all-btn");

  const filtered = getFilteredDatasets();
  const total = state.datasets.length;
  const active = hasActiveFilters();

  if (summary) {
    summary.textContent =
      filtered.length === total
        ? `Showing all ${total} datasets`
        : `Showing ${filtered.length} of ${total} datasets`;
  }
  if (clearBtn) clearBtn.hidden = !active;
  if (expandBtn) {
    expandBtn.hidden = state.view !== "cards" || filtered.length === 0;
    const allOpen = filtered.length > 0 && filtered.every((d) => state.openSchemas.has(d.slug));
    expandBtn.textContent = allOpen ? "Collapse all 5-part schemas" : "Expand all 5-part schemas";
  }

  if (!output) return;

  if (filtered.length === 0) {
    output.innerHTML = `
      <div class="empty-state">
        <p>No datasets match that combination of filters. That gap may be real in the public record.</p>
        <button type="button" class="secondary-btn" id="empty-reset-btn">Clear filters</button>
      </div>
    `;
    return;
  }

  if (state.view === "table") {
    output.innerHTML = renderTableHtml(filtered);
    return;
  }

  if (state.sort === "curated") {
    const htmlParts = [];
    for (const sec of state.sectionOrder) {
      const items = filtered.filter((d) => d.section === sec);
      if (items.length === 0) continue;
      htmlParts.push(`
        <div class="catalog-group-heading">
          <h3>${fmtBio(sec)}</h3>
          <span>${items.length} ${items.length === 1 ? "set" : "sets"}</span>
        </div>
        <div class="dataset-list">
          ${items.map(renderCardHtml).join("")}
        </div>
      `);
    }
    output.innerHTML = htmlParts.join("");
  } else {
    output.innerHTML = `<div class="dataset-list">${filtered.map(renderCardHtml).join("")}</div>`;
  }
}

function resetFilters() {
  state.query = "";
  state.organism = "All";
  state.dataTypes.clear();
  state.scale = "All";
  state.flags.failure = false;
  state.flags.timeline = false;
  state.flags.pilot_plant = false;
  const searchEl = document.getElementById("search-input");
  if (searchEl) searchEl.value = "";
  renderFilterChips();
  renderCatalog();
}

/* --- 5-Part Submission Helper -> GitHub Issue Form URL Builder --- */
function collectSubmission() {
  const form = document.getElementById("submission-form");
  const fd = new FormData(form);
  const get = (k) => String(fd.get(k) || "").trim();
  return {
    title: get("title"),
    organism: get("organism"),
    medium_composition: get("medium_composition"),
    scale_tier: get("scale_tier"),
    scale_and_vessel: get("scale_and_vessel"),
    study_type: get("study_type"),
    n_runs: get("n_runs"),
    perturbation_variables: get("perturbation_variables"),
    cell_state_modality: get("cell_state_modality"),
    tank_signals: get("tank_signals"),
    timeline: get("timeline"),
    outcome_variables: get("outcome_variables"),
    within_study_control: get("within_study_control"),
    normalization_state: get("normalization_state"),
    primary_url: get("primary_url"),
    licence: get("licence"),
    paper: get("paper"),
    where_outcome_lives: get("where_outcome_lives"),
    other: get("other")
  };
}

function buildGitHubIssueUrl(rec) {
  const params = new URLSearchParams();
  params.set("template", "add-a-dataset.yml");
  if (rec.title) {
    params.set("title", `Add: ${rec.title}`);
    params.set("name", rec.title);
  }
  if (rec.primary_url) params.set("link", rec.primary_url);
  if (rec.paper) params.set("paper", rec.paper);
  if (rec.licence) params.set("licence", rec.licence);
  if (rec.organism) params.set("organism", rec.organism);

  const setupParts = [rec.scale_tier, rec.scale_and_vessel, rec.medium_composition, rec.n_runs].filter(Boolean);
  if (setupParts.length) params.set("setup", setupParts.join("; "));

  const changedParts = [rec.study_type, rec.perturbation_variables].filter(Boolean);
  if (changedParts.length) params.set("changed", changedParts.join(": "));

  if (rec.cell_state_modality) params.set("cells", rec.cell_state_modality);

  const tankParts = [rec.tank_signals, rec.outcome_variables ? `Outcomes: ${rec.outcome_variables}` : ""].filter(Boolean);
  if (tankParts.length) params.set("tank", tankParts.join("\n"));

  if (rec.timeline) params.set("timeline", rec.timeline);
  if (rec.within_study_control) params.set("control", rec.within_study_control);

  const otherParts = [
    rec.where_outcome_lives ? `Where outcome lives: ${rec.where_outcome_lives}` : "",
    rec.normalization_state ? `Normalisation: ${rec.normalization_state}` : "",
    rec.other
  ].filter(Boolean);
  if (otherParts.length) params.set("other", otherParts.join("\n"));

  return `${REPO_ISSUE_BASE}?${params.toString()}`;
}

function submissionToMarkdown(rec) {
  return [
    `## ${rec.title || "Dataset submission"}`,
    ``,
    `### 1. Contexts`,
    `- Organism and strain: ${rec.organism || "Not stated"}`,
    `- Medium: ${rec.medium_composition || "Not stated"}`,
    `- Scale and vessel: ${[rec.scale_tier, rec.scale_and_vessel].filter(Boolean).join("; ") || "Not stated"}`,
    ``,
    `### 2. Perturbations and study type`,
    `- Study type: ${rec.study_type || "Not stated"}`,
    `- Runs / conditions: ${rec.n_runs || "Not stated"}`,
    `- What was changed: ${rec.perturbation_variables || "Not stated"}`,
    ``,
    `### 3. Readouts and pairing`,
    `- Cell measurements: ${rec.cell_state_modality || "Not stated"}`,
    `- Tank measurements: ${rec.tank_signals || "Not stated"}`,
    `- Outcomes: ${rec.outcome_variables || "Not stated"}`,
    `- Shared timeline: ${rec.timeline || "Don't know"}`,
    ``,
    `### 4. Shared controls and composability`,
    `- Control or reference condition: ${rec.within_study_control || "Not stated"}`,
    `- Normalisation state: ${rec.normalization_state || "Not stated"}`,
    ``,
    `### 5. Access and provenance`,
    `- Data link: ${rec.primary_url || "Not stated"}`,
    `- Paper: ${rec.paper || "Not stated"}`,
    `- Where outcome lives: ${rec.where_outcome_lives || "Not stated"}`,
    `- Licence: ${rec.licence || "Not stated"}`,
    `- Notes: ${rec.other || "None"}`
  ].join("\n");
}

function updateLivePreview() {
  const rec = collectSubmission();
  document.getElementById("pv-title").innerHTML = rec.title ? fmtBio(rec.title) : "Your dataset name appears here";
  document.getElementById("pv-meta").textContent = [
    rec.scale_tier || "Scale",
    rec.study_type || "Study type",
    rec.licence || "Licence"
  ].join(" · ");

  document.getElementById("pv-ctx").innerHTML = rec.organism
    ? fmtBio([rec.organism, rec.scale_and_vessel, rec.medium_composition].filter(Boolean).join("; "))
    : "Not filled yet";

  document.getElementById("pv-pert").textContent = [rec.study_type, rec.n_runs, rec.perturbation_variables]
    .filter(Boolean)
    .join(" · ");

  document.getElementById("pv-read").textContent =
    rec.cell_state_modality || rec.tank_signals
      ? [rec.cell_state_modality, rec.tank_signals, `Timeline: ${rec.timeline}`].filter(Boolean).join(" · ")
      : "Not filled yet";

  document.getElementById("pv-ctrl").textContent = [rec.within_study_control || "No control entered", rec.normalization_state].join(" · ");

  document.getElementById("pv-acc").textContent =
    rec.primary_url || rec.paper
      ? [rec.primary_url || "URL pending", rec.where_outcome_lives, rec.licence].filter(Boolean).join(" · ")
      : "Not filled yet";
}

function wireEvents() {
  const coverageTable = document.getElementById("coverage-table");
  if (coverageTable) {
    coverageTable.addEventListener("click", (e) => {
      const cellBtn = e.target.closest(".cell-filter-btn");
      if (cellBtn && !cellBtn.disabled) {
        state.organism = cellBtn.getAttribute("data-org");
        state.dataTypes.clear();
        state.flags.pilot_plant = false;
        if (cellBtn.getAttribute("data-pp") === "1") {
          state.flags.pilot_plant = true;
        } else {
          state.dataTypes.add(cellBtn.getAttribute("data-dtype"));
        }
        renderFilterChips();
        renderCatalog();
        document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const rowBtn = e.target.closest(".row-filter-btn");
      if (rowBtn) {
        state.organism = rowBtn.getAttribute("data-org");
        state.dataTypes.clear();
        state.flags.pilot_plant = false;
        renderFilterChips();
        renderCatalog();
        document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const colBtn = e.target.closest(".col-filter-btn");
      if (colBtn) {
        state.organism = "All";
        state.dataTypes.clear();
        if (colBtn.getAttribute("data-flag-col") === "pilot_plant") {
          state.flags.pilot_plant = true;
        } else {
          state.flags.pilot_plant = false;
          state.dataTypes.add(colBtn.getAttribute("data-dtype"));
        }
        renderFilterChips();
        renderCatalog();
        document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  const searchInput = document.getElementById("search-input");
  searchInput?.addEventListener("input", () => {
    state.query = searchInput.value;
    renderCatalog();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      e.preventDefault();
      searchInput?.focus();
    }
  });

  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderCatalog();
  });

  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.getAttribute("data-view");
      document.querySelectorAll(".view-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCatalog();
    });
  });

  document.getElementById("organism-chips")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    state.organism = btn.getAttribute("data-org");
    renderFilterChips();
    renderCatalog();
  });

  document.getElementById("datatype-chips")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    const dt = btn.getAttribute("data-dtype");
    if (state.dataTypes.has(dt)) {
      state.dataTypes.delete(dt);
    } else {
      state.dataTypes.add(dt);
    }
    renderFilterChips();
    renderCatalog();
  });

  document.getElementById("scale-chips")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    state.scale = btn.getAttribute("data-scale");
    renderFilterChips();
    renderCatalog();
  });

  document.getElementById("flag-chips")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    const flag = btn.getAttribute("data-flag");
    state.flags[flag] = !state.flags[flag];
    renderFilterChips();
    renderCatalog();
  });

  document.getElementById("clear-filters-btn")?.addEventListener("click", resetFilters);

  document.getElementById("expand-all-btn")?.addEventListener("click", () => {
    const filtered = getFilteredDatasets();
    const allOpen = filtered.length > 0 && filtered.every((d) => state.openSchemas.has(d.slug));
    if (allOpen) {
      filtered.forEach((d) => state.openSchemas.delete(d.slug));
    } else {
      filtered.forEach((d) => state.openSchemas.add(d.slug));
    }
    renderCatalog();
  });

  document.getElementById("catalog-output")?.addEventListener("click", (e) => {
    if (e.target.id === "empty-reset-btn") {
      resetFilters();
      return;
    }

    const toggleBtn = e.target.closest("[data-toggle-schema]");
    if (toggleBtn) {
      const slug = toggleBtn.getAttribute("data-toggle-schema");
      if (state.openSchemas.has(slug)) {
        state.openSchemas.delete(slug);
      } else {
        state.openSchemas.add(slug);
      }
      renderCatalog();
      return;
    }

    const copyBtn = e.target.closest("[data-copy-slug]");
    if (copyBtn) {
      const slug = copyBtn.getAttribute("data-copy-slug");
      const ds = state.datasets.find((d) => d.slug === slug);
      if (ds) {
        copyText(JSON.stringify(ds, null, 2), `Copied specimen #${String(ds.num).padStart(2, "0")} JSON`);
      }
    }
  });

  const glossaryToggle = document.getElementById("glossary-toggle");
  const glossaryGrid = document.getElementById("glossary-grid");
  glossaryToggle?.addEventListener("click", () => {
    const isHidden = glossaryGrid.hidden;
    glossaryGrid.hidden = !isHidden;
    glossaryToggle.setAttribute("aria-expanded", String(isHidden));
    glossaryToggle.textContent = isHidden ? "Hide glossary" : "Show glossary";
  });

  document.getElementById("reseed-btn")?.addEventListener("click", () => {
    state.plateSeed = Math.floor(Math.random() * 90000000) + 10000000;
    const label = document.getElementById("plate-seed-label");
    if (label) label.textContent = `seed ${state.plateSeed}`;
    drawPlates();
  });

  // Submission helper -> opens GitHub issue form pre-filled
  const form = document.getElementById("submission-form");
  const statusEl = document.getElementById("form-status");
  const exportOutput = document.getElementById("export-output");
  const prefillLink = document.getElementById("github-prefill-link");

  form?.addEventListener("input", updateLivePreview);
  form?.addEventListener("change", updateLivePreview);
  form?.addEventListener("reset", () => {
    setTimeout(() => {
      updateLivePreview();
      if (exportOutput) exportOutput.hidden = true;
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-error");
      }
    }, 0);
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const rec = collectSubmission();
    const missing = [];
    if (!rec.title) missing.push("Dataset name");
    if (!rec.organism) missing.push("Organism and strain");
    if (!rec.scale_tier) missing.push("Scale");
    if (!rec.primary_url) missing.push("Link to the data record");
    if (!rec.licence) missing.push("Licence");

    if (missing.length > 0) {
      statusEl.textContent = `Please fill in: ${missing.join(", ")}.`;
      statusEl.classList.add("is-error");
      return;
    }

    const url = buildGitHubIssueUrl(rec);
    if (prefillLink) prefillLink.href = url;
    if (exportOutput) exportOutput.hidden = false;
    statusEl.classList.remove("is-error");
    statusEl.textContent = "Opening pre-filled GitHub issue form for hand review.";
    window.open(url, "_blank", "noopener,noreferrer");
  });

  document.getElementById("copy-sub-md-btn")?.addEventListener("click", () => {
    const rec = collectSubmission();
    copyText(submissionToMarkdown(rec), "Copied 5-part Markdown");
  });
}

function drawPlates() {
  renderHeroPlate(document.getElementById("hero-canvas"), state.plateSeed);
  renderFooterStrip(document.getElementById("footer-canvas"), state.plateSeed);
}

async function init() {
  try {
    const [csvRes, schemaRes] = await Promise.all([
      fetch("./datasets.csv"),
      fetch("./site/schema.json").catch(() => null)
    ]);
    if (!csvRes.ok) throw new Error(`datasets.csv HTTP ${csvRes.status}`);
    const csvText = await csvRes.text();
    const rows = parseCSV(csvText);
    const schemaMap = schemaRes && schemaRes.ok ? await schemaRes.json() : {};

    const seenSections = [];
    state.datasets = rows.map((row, i) => {
      const num = i + 1;
      const url = row.data.trim();
      const meta = schemaMap[url] || inferFallbackEntry(row, num);
      if (!seenSections.includes(row.section)) seenSections.push(row.section);
      return {
        num,
        slug: meta.slug,
        section: row.section,
        title: row.name,
        what_it_is: row.what_it_is,
        good_for: row.good_for,
        cant_do: row.cant_do,
        idea: row.idea,
        organism_group: meta.organism_group,
        organism_tags: meta.organism_tags || [meta.organism_group],
        data_types: meta.data_types,
        scale_tier: meta.scale_tier,
        pilot_or_plant: Boolean(meta.pilot_or_plant),
        has_failure: Boolean(meta.has_failure),
        shared_timeline: Boolean(meta.shared_timeline),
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
    if (out) {
      out.innerHTML = `<div class="empty-state"><p>Could not load datasets.csv (${esc(err.message)}).</p></div>`;
    }
    return;
  }

  renderCoverageMatrix();
  renderFilterChips();
  renderCatalog();
  updateLivePreview();
  wireEvents();
  drawPlates();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawPlates, 140);
  });
}

init();
