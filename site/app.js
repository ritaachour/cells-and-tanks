import { initQuorumColonies } from "./colonies.js?v=20261208b";

// "./" on the list page, "../" on the map page (set on <html data-base>).
const PAGE_BASE = document.documentElement.getAttribute("data-base") || "./";
const CARD_HREF = PAGE_BASE === "./" ? "#" : `${PAGE_BASE}#`;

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
  pilotPlantOnly: false,
  row: "All",
  picks: [],
  infoId: null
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

// The map. Columns are the scale names used in datasets.csv.
const MAP_SCALES = ["flask or plate", "bench", "pilot", "plant or field", "not stated"];
const MAP_SCALE_NOTE = {
  "flask or plate": "under 0.25 L",
  "bench": "0.25 to 10 L",
  "pilot": "10 to 1,000 L",
  "plant or field": "full scale",
  "not stated": ""
};
const TIER_OF_SCALE = {
  "flask or plate": "Micro / flask (< 0.25 L)",
  "bench": "Bench (0.25 to 10 L)",
  "pilot": "Pilot (>10 to 1,000 L)",
  "plant or field": "Industrial / full-scale",
  "not stated": "Not stated / mixed"
};
const SCALE_OF_TIER = Object.fromEntries(Object.entries(TIER_OF_SCALE).map(([k, v]) => [v, k]));
const KIND_LABEL = {
  "Single cell": "single cells",
  "Gene activity": "gene activity",
  "Proteins or metabolites": "proteins or metabolites",
  "Community sequencing": "community sequencing",
  "Tank side only": "tank side only"
};
// A dataset sits on the row named in its scale_line. Without one, on the row of each organism its card names.
const ROW_RULES = [
  ["Escherichia coli", /escherichia coli|\be\. coli/i],
  ["Saccharomyces cerevisiae", /saccharomyces cerevisiae|\bs\. cerevisiae/i],
  ["Komagataella phaffii", /komagataella phaffii|pichia pastoris|\bk\. phaffii/i],
  ["Clostridium autoethanogenum", /autoethanogenum/i],
  ["Trichoderma reesei", /trichoderma reesei/i],
  ["Streptomyces coelicolor", /streptomyces coelicolor/i],
  ["Penicillium chrysogenum", /penicillium chrysogenum/i],
  ["Nannochloropsis", /nannochloropsis/i],
  ["Chain elongation communities", /chain-elongat/i],
  ["Wastewater communities", /wastewater|activated-sludge/i],
  ["Hydrogen-producing communities", /h2-producing/i]
];

function rowsOf(scaleLine, organism) {
  if (scaleLine) return [scaleLine];
  const hits = ROW_RULES.filter(([, re]) => re.test(organism)).map(([label]) => label);
  if (hits.length) return hits;
  return [String(organism).split(/[;(]/)[0].trim() || "Other"];
}

function kindShape(kind, hollow) {
  const paint = hollow ? 'fill="none" stroke="currentColor" stroke-width="1.6"' : 'fill="currentColor"';
  const shapes = {
    "Single cell": `<circle cx="6" cy="6" r="${hollow ? 4.2 : 4.8}" ${paint}/>`,
    "Gene activity": `<rect x="1.6" y="1.6" width="8.8" height="8.8" ${paint}/>`,
    "Proteins or metabolites": `<path d="M6 1.3 L11.1 10.5 L0.9 10.5 Z" ${paint}/>`,
    "Community sequencing": `<path d="M6 0.7 L11.3 6 L6 11.3 L0.7 6 Z" ${paint}/>`,
    "Tank side only": `<rect x="0.8" y="4" width="10.4" height="4" rx="2" ${paint}/>`
  };
  return `<svg class="shape" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">${shapes[kind] || shapes["Tank side only"]}</svg>`;
}

function kindShapes(d) {
  const hollow = d.scale_span === "no tank data";
  return d.data_types.map((k) => kindShape(k, hollow)).join("");
}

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

const UMLAUTS = { "\u00e4": "ae", "\u00f6": "oe", "\u00fc": "ue", "\u00df": "ss" };

function foldText(str) {
  // Lower case, no accents, punctuation as spaces: "M\u00fcller" and "RNA-seq" become "muller" and "rna seq".
  return String(str ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function searchText(d) {
  const raw = [
    d.title,
    d.section,
    d.organism_group,
    d.what_it_is,
    d.good_for,
    d.scale_tier,
    d.scale_span,
    d.scale_line,
    d.dataset_id,
    d.paper_citation,
    d.paper_doi,
    ...(d.data_types || []),
    ...Object.values(d.schema.contexts),
    ...Object.values(d.schema.perturbations),
    ...Object.values(d.schema.readouts),
    ...Object.values(d.schema.controls),
    ...Object.values(d.schema.access)
  ].join(" ");
  const plain = foldText(raw);
  // German spellings typed without the umlaut: "Mueller" for "M\u00fcller".
  const german = foldText(raw.toLowerCase().replace(/[\u00e4\u00f6\u00fc\u00df]/g, (c) => UMLAUTS[c]));
  // Neighbouring words joined, so "ecoli" finds "E. coli" and "rnaseq" finds "RNA-seq".
  const words = plain.split(" ");
  const joined = [];
  for (let i = 0; i < words.length - 1; i++) joined.push(words[i] + words[i + 1]);
  return `${plain} ${german} ${joined.join(" ")}`;
}

function matchesSearch(d, q) {
  const terms = foldText(q).split(" ").filter(Boolean);
  if (terms.length === 0) return true;
  if (!d.search_text) d.search_text = searchText(d);
  return terms.every((t) => d.search_text.includes(t));
}

function passes(d, s) {
  if (s.organism !== "All" && d.organism_group !== s.organism) return false;
  if (s.dataType !== "All" && !d.data_types.includes(s.dataType)) return false;
  if (s.scale !== "All" && !d.cov_tiers.includes(s.scale)) return false;
  if (s.scaleSpan !== "All" && d.scale_span !== s.scaleSpan) return false;
  if (s.pilotPlantOnly && !d.pilot_or_plant) return false;
  if (s.row !== "All" && !d.rows.includes(s.row)) return false;
  if (!matchesSearch(d, s.query)) return false;
  return true;
}

function getFiltered() {
  return state.datasets.filter((d) => passes(d, state));
}

// How many datasets an option would show, with every other active filter kept.
function countWith(change) {
  const s = { ...state, ...change };
  return state.datasets.filter((d) => passes(d, s)).length;
}

function filterButton(attr, value, label, n, active) {
  const off = n === 0 && !active;
  return `<button type="button" class="f-link ${active ? "is-active" : ""} ${off ? "is-zero" : ""}" ${attr}="${esc(value)}" aria-pressed="${active}" ${off ? "disabled" : ""}>${label}<span class="n">(${n})</span></button>`;
}

function hasActiveFilters() {
  return (
    state.query.trim() !== "" ||
    state.organism !== "All" ||
    state.dataType !== "All" ||
    state.scale !== "All" ||
    state.scaleSpan !== "All" ||
    state.pilotPlantOnly ||
    state.row !== "All"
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
  const mapImg = document.getElementById("coverage-map-img");
  if (mapImg) {
    const ppColi = state.datasets.filter((d) => d.pilot_or_plant && /e\.\s*coli|escherichia/i.test(`${d.title} ${d.what_it_is}`)).length;
    const coli = ppColi === 0 ? "none are E. coli" : `${ppColi} include E. coli`;
    mapImg.alt = `Map of ${total} public datasets by organism and scale. Only ${pp} are pilot or plant scale and ${coli}.`;
  }
  const elSc = document.getElementById("stat-sc");
  const elPp = document.getElementById("stat-pp");
  if (elSc) elSc.textContent = String(sc);
  if (elPp) elPp.textContent = String(pp);
  document.querySelectorAll(".stat-tot").forEach((el) => {
    el.textContent = String(total);
  });
}

function renderFilters() {
  updateMap();
  renderActive();
}

function renderActive() {
  const el = document.getElementById("active-filters");
  if (!el) return;
  const chips = [];
  const chip = (key, label) => chips.push(`<button type="button" class="chip" data-clear="${key}" aria-label="Remove filter: ${esc(label)}">${fmtBio(label)}<span aria-hidden="true"> \u00d7</span></button>`);
  if (state.row !== "All") chip("row", state.row);
  if (state.organism !== "All") chip("organism", state.organism);
  if (state.scale !== "All") chip("scale", SCALE_OF_TIER[state.scale] || state.scale);
  if (state.pilotPlantOnly) chip("pp", "pilot or plant");
  if (state.dataType !== "All") chip("dataType", KIND_LABEL[state.dataType] || state.dataType);
  if (state.scaleSpan !== "All") chip("scaleSpan", (SPAN_LABEL[state.scaleSpan] || state.scaleSpan).toLowerCase());
  el.innerHTML = chips.join("");
  el.hidden = chips.length === 0;
}

function mapRows() {
  const byRow = new Map();
  state.datasets.forEach((d) => d.rows.forEach((r) => {
    if (!byRow.has(r)) byRow.set(r, []);
    byRow.get(r).push(d);
  }));
  const rows = [...byRow.entries()].map(([label, sets]) => {
    const used = MAP_SCALES.slice(0, 4).filter((sc) => sets.some((d) => d.cov.includes(sc)));
    return { label, sets, used };
  });
  // First the rows that reach more than one scale, then rows with several datasets at one scale, then single datasets.
  rows.forEach((r) => { r.rank = r.used.length > 1 ? 0 : r.sets.length > 1 ? 1 : 2; });
  rows.sort((a, b) => a.rank - b.rank || b.used.length - a.used.length || b.sets.length - a.sets.length || a.label.localeCompare(b.label));
  return rows;
}

function markHTML(d, scaleName, alone) {
  const cls = ["mk"];
  if (d.data_types.length > 1) cls.push("is-multi");
  if (d.scale_span.startsWith("scale-down")) cls.push("is-down");
  const steps = d.cov.filter((c) => c !== "not stated");
  if (steps.length > 1 && !alone) cls.push(scaleName === steps[0] ? "tail-right" : "tail-left");
  const twin = d.scale_span === "multi-scale in one set" && steps.length < 2;
  const shapes = kindShapes(d);
  const inner = twin ? `${shapes}<i class="twin-bar"></i>${shapes}` : shapes;
  if (twin) cls.push("is-twin");
  const fresh = d.is_new ? '<i class="new-dot"></i>' : "";
  return `<button type="button" class="${cls.join(" ")}" data-id="${esc(d.dataset_id)}" data-scale="${esc(scaleName)}" aria-label="${esc(d.title)}, ${esc(scaleName)}">${inner}${fresh}</button>`;
}

function buildMap() {
  const el = document.getElementById("map-chart");
  if (!el) return;
  const rows = mapRows();
  state.rowLabels = rows.map((r) => r.label);
  const head = `
    <div class="map-row map-head">
      <span class="row-label"></span>
      ${MAP_SCALES.map((sc, i) => `<button type="button" class="col-head" style="grid-column:${i + 2}" data-scale="${esc(sc)}" aria-pressed="false"><span>${esc(sc)}</span><small>${esc(MAP_SCALE_NOTE[sc])}</small></button>`).join("")}
    </div>`;
  let singlesStarted = false;
  const body = rows.map((row) => {
    const first = row.used.length ? MAP_SCALES.indexOf(row.used[0]) : -1;
    const last = row.used.length ? MAP_SCALES.indexOf(row.used[row.used.length - 1]) : -1;
    const cells = MAP_SCALES.map((sc, i) => {
      const sets = row.sets.filter((d) => d.cov.includes(sc));
      if (sets.length) return `<span class="cell" style="grid-column:${i + 2}">${sets.map((d) => markHTML(d, sc, row.sets.length === 1)).join("")}</span>`;
      if (sc === "not stated") return `<span class="cell" style="grid-column:${i + 2}"></span>`;
      const between = i > first && i < last;
      return `<span class="cell" style="grid-column:${i + 2}"><button type="button" class="add ${between ? "is-gap" : ""}" data-row="${esc(row.label)}" data-scale="${esc(sc)}" aria-label="None in the atlas yet for ${esc(row.label)} at ${esc(sc)}. Add one.">${between ? "none" : "+"}</button></span>`;
    }).join("");
    // Dotted between separate studies; solid when one dataset holds both scales.
    const line = last > first ? `<i class="row-line ${row.sets.length === 1 ? "is-solid" : ""}" style="grid-column:${first + 2} / ${last + 3}; --n:${last - first + 1}"></i>` : "";
    let divider = "";
    if (!singlesStarted && row.rank === 2) {
      singlesStarted = true;
      divider = '<div class="map-divider">one dataset each</div>';
    }
    return `${divider}
      <div class="map-row" data-row="${esc(row.label)}">
        <button type="button" class="row-label" data-row="${esc(row.label)}" aria-pressed="false">${fmtBio(row.label)}<small>${row.sets.length}</small></button>
        ${line}${cells}
      </div>`;
  }).join("");
  el.innerHTML = head + body;

  const legend = document.getElementById("map-kinds");
  if (legend) {
    legend.innerHTML = DATA_TYPES.map((k) => `<button type="button" class="kind" data-kind="${esc(k)}" aria-pressed="false">${kindShape(k, false)}<span>${esc(KIND_LABEL[k])}</span><span class="n"></span></button>`).join("");
  }
  const info = document.getElementById("map-info");
  if (info && !info.querySelector(".info-tray")) {
    info.removeAttribute("aria-live");
    info.innerHTML = '<div class="info-tray" id="info-tray" hidden><span class="tray-n" role="status"></span><button type="button" class="tray-open">compare \u2193</button><button type="button" class="tray-clear">clear</button></div>';
    info.classList.add("is-empty");
    const label = document.createElement("div");
    label.className = "map-label";
    label.id = "map-label";
    label.hidden = true;
    el.appendChild(label);
    const tip = document.createElement("div");
    tip.className = "map-tip";
    tip.id = "map-tip";
    tip.setAttribute("aria-hidden", "true");
    tip.hidden = true;
    el.appendChild(tip);
    const cmp = document.createElement("div");
    cmp.className = "compare";
    cmp.id = "compare";
    cmp.hidden = true;
    // After the map section, so the pinned legend lets go before the table.
    (document.getElementById("map") || info).insertAdjacentElement("afterend", cmp);
  }
  const anyNew = state.datasets.some((d) => d.is_new);
  const newKey = document.getElementById("map-key-new");
  if (newKey) newKey.hidden = !anyNew;
}

function updateMap() {
  const el = document.getElementById("map-chart");
  if (!el) return;
  const on = new Set(getFiltered().map((d) => d.dataset_id));
  el.querySelectorAll(".mk").forEach((b) => b.classList.toggle("is-off", !on.has(b.getAttribute("data-id"))));
  el.querySelectorAll(".row-label[data-row]").forEach((b) => {
    const active = state.row === b.getAttribute("data-row");
    b.setAttribute("aria-pressed", String(active));
    b.classList.toggle("is-active", active);
  });
  el.querySelectorAll(".col-head").forEach((b) => {
    const active = state.scale === TIER_OF_SCALE[b.getAttribute("data-scale")];
    b.setAttribute("aria-pressed", String(active));
    b.classList.toggle("is-active", active);
  });
  document.querySelectorAll("#map-kinds .kind").forEach((b) => {
    const k = b.getAttribute("data-kind");
    const active = state.dataType === k;
    const n = countWith({ dataType: k });
    b.setAttribute("aria-pressed", String(active));
    b.classList.toggle("is-active", active);
    b.classList.toggle("is-zero", n === 0 && !active);
    b.querySelector(".n").textContent = `(${n})`;
  });
  document.querySelectorAll("#map-keys .span-key").forEach((b) => {
    const active = state.scaleSpan === b.getAttribute("data-span");
    b.setAttribute("aria-pressed", String(active));
    b.classList.toggle("is-active", active);
  });
}

function showInfo(d, scaleName, pin, mk) {
  const label = document.getElementById("map-label");
  const chart = document.getElementById("map-chart");
  if (!label) return;
  if (!d) {
    state.infoId = null;
    label.hidden = true;
    label.innerHTML = "";
    label.classList.remove("is-pinned");
    return;
  }
  state.infoId = d.dataset_id;
  const c = d.schema.contexts;
  const who = d.organism_group === "Mixed communities"
    ? `Fed: ${fmtBio(c.medium_composition)}`
    : `Strain: ${fmtBio(c.strain_id)}`;
  const kinds = d.data_types.map((k) => KIND_LABEL[k] || k).join(", ");
  const span = d.scale_span !== "single scale" ? ` \u00b7 ${esc((SPAN_LABEL[d.scale_span] || d.scale_span).toLowerCase())}` : "";
  const actions = pin
    ? `<span class="info-links">${pickButton("pick-btn", d)}<a href="${CARD_HREF}${esc(permalinkId(d))}">Read the card</a><a href="${esc(d.schema.access.primary_url)}" target="_blank" rel="noopener noreferrer">Source &#8599;</a></span>`
    : `<span class="label-hint">click to compare or open</span>`;
  label.innerHTML = `
    ${pin ? `<button type="button" class="label-close" aria-label="Close">\u00d7</button>` : ""}
    <b>${fmtBio(d.title)}</b>
    <span>${fmtBio(c.organism)} \u00b7 ${who}</span>
    <span>${esc(d.cov.join(" and "))}${d.scale_detail ? `: ${esc(d.scale_detail)}` : ""}${span} \u00b7 ${esc(kinds)}</span>
    ${actions}`;
  label.classList.toggle("is-pinned", Boolean(pin));
  if (mk) placeLabel(label, mk, pin);
}

// Hovering or focusing a mark shows only its name, in one line above it. The tip
// lets the pointer through, so the marks around it stay easy to reach.
function showTip(d, mk) {
  const tip = document.getElementById("map-tip");
  const chart = document.getElementById("map-chart");
  if (!tip || !chart) return;
  if (!d || !mk) {
    tip.hidden = true;
    return;
  }
  tip.innerHTML = fmtBio(d.title);
  tip.hidden = false;
  const cr = chart.getBoundingClientRect();
  const mr = mk.getBoundingClientRect();
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const head = chart.querySelector(".map-row.map-head");
  const minTop = head ? head.getBoundingClientRect().bottom : cr.top;
  const left = Math.max(0, Math.min(mr.left - cr.left + mr.width / 2 - w / 2, cr.width - w));
  let top = mr.top - cr.top - h - 5;
  if (mr.top - h - 5 < minTop) top = mr.bottom - cr.top + 5;
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

// The open dataset and the one under the pointer light up wherever they appear.
function markHot(ids) {
  document.querySelectorAll("#map-chart .mk").forEach((b) => b.classList.toggle("is-hot", ids.includes(b.getAttribute("data-id"))));
}

// Below the mark, or above it when there is no room below in the window and
// room above under the pinned headers. A pinned label that fits neither way
// stays below and the page scrolls just enough to show it.
function placeLabel(label, mk, pin) {
  const chart = document.getElementById("map-chart");
  if (!chart) return;
  label.hidden = false;
  const cr = chart.getBoundingClientRect();
  const mr = mk.getBoundingClientRect();
  const w = label.offsetWidth;
  const h = label.offsetHeight;
  const head = chart.querySelector(".map-row.map-head");
  const minTop = head ? head.getBoundingClientRect().bottom : cr.top;
  const fitsBelow = mr.bottom + 6 + h <= window.innerHeight;
  const fitsAbove = mr.top - 6 - h >= minTop;
  const left = Math.max(0, Math.min(mr.left - cr.left + mr.width / 2 - w / 2, cr.width - w));
  let top = mr.bottom - cr.top + 6;
  if (!fitsBelow && fitsAbove) top = mr.top - cr.top - h - 6;
  label.style.left = `${Math.round(left)}px`;
  label.style.top = `${Math.round(top)}px`;
  if (pin && !fitsBelow && !fitsAbove) {
    window.scrollBy({ top: Math.ceil(mr.bottom + 6 + h + 8 - window.innerHeight), behavior: "smooth" });
  }
}

function syncInfoVisibility() {
  const el = document.getElementById("map-info");
  if (el) el.classList.toggle("is-empty", state.picks.length === 0);
}

function isPicked(id) {
  return state.picks.includes(id);
}

function pickButton(cls, d) {
  const on = isPicked(d.dataset_id);
  return `<button type="button" class="${cls}" data-pick="${esc(d.dataset_id)}" aria-pressed="${on}" aria-label="Compare: ${esc(d.title)}"><span class="pk" aria-hidden="true">${on ? "\u2713" : "+"}</span> compare</button>`;
}

function togglePick(id) {
  const i = state.picks.indexOf(id);
  if (i >= 0) state.picks.splice(i, 1);
  else state.picks.push(id);
  renderPicks();
  writeStateToAddress();
}

function syncPickButtons() {
  document.querySelectorAll(".pick-btn, .card-pick").forEach((b) => {
    const on = isPicked(b.getAttribute("data-pick"));
    b.setAttribute("aria-pressed", String(on));
    const s = b.querySelector(".pk");
    if (s) s.textContent = on ? "\u2713" : "+";
  });
}

function renderPicks() {
  document.querySelectorAll("#map-chart .mk").forEach((b) => b.classList.toggle("is-picked", isPicked(b.getAttribute("data-id"))));
  syncPickButtons();
  const n = state.picks.length;
  const tray = document.getElementById("info-tray");
  if (tray) {
    tray.hidden = n === 0;
    const count = tray.querySelector(".tray-n");
    if (count) count.textContent = n === 1 ? "1 dataset picked" : `${n} datasets picked`;
  }
  renderCompare();
  syncInfoVisibility();
}

function renderCompare() {
  const el = document.getElementById("compare");
  if (!el) return;
  const sets = state.picks.map((id) => state.datasets.find((d) => d.dataset_id === id)).filter(Boolean);
  if (!sets.length) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  const rows = [
    ["Organism", (d) => fmtBio(d.schema.contexts.organism)],
    ["Strain or feed", (d) => fmtBio(d.organism_group === "Mixed communities" ? d.schema.contexts.medium_composition : d.schema.contexts.strain_id)],
    ["Scale", (d) => `${esc(d.cov.join(" and "))}${d.scale_detail ? `: ${esc(d.scale_detail)}` : ""}`],
    ["Changed", (d) => fmtBio(d.schema.perturbations.perturbation_variables)],
    ["Cells measured", (d) => esc(d.schema.readouts.cell_state_modality)],
    ["Tank measured", (d) => esc(d.schema.readouts.tank_signals)],
    ["Shared timeline", (d) => formatTimelineLine(d.shared_timeline, d.schema.readouts.pairing_and_clock)],
    ["Control", (d) => formatControlLine(d.schema.controls.within_study_control)],
    ["Licence", (d) => esc(d.schema.access.licence)]
  ];
  el.hidden = false;
  el.innerHTML = `
    <div class="compare-head">
      <h3>Compare</h3>
      <span class="compare-actions"><button type="button" class="cmp-copy">copy list</button><button type="button" class="tray-clear">clear</button></span>
    </div>
    <div class="compare-scroll">
      <table class="compare-table">
        <thead><tr><th scope="col"><span class="sr-only">Field</span></th>${sets.map((d) => `<th scope="col"><a href="${CARD_HREF}${esc(permalinkId(d))}">${fmtBio(d.title)}</a> <button type="button" class="cmp-remove" data-pick="${esc(d.dataset_id)}" aria-label="Remove ${esc(d.title)} from compare">\u00d7</button></th>`).join("")}</tr></thead>
        <tbody>${rows.map(([label, f]) => `<tr><th scope="row">${esc(label)}</th>${sets.map((d) => `<td>${f(d)}</td>`).join("")}</tr>`).join("")}
          <tr><th scope="row">Data</th>${sets.map((d) => `<td><a href="${esc(d.schema.access.primary_url)}" target="_blank" rel="noopener noreferrer">Source &#8599;</a></td>`).join("")}</tr>
        </tbody>
      </table>
    </div>`;
}

function copyPicks(btn) {
  const sets = state.picks.map((id) => state.datasets.find((d) => d.dataset_id === id)).filter(Boolean);
  const text = sets.map((d) => [d.title, d.schema.access.primary_url, d.paper_doi ? `https://doi.org/${d.paper_doi}` : ""].filter(Boolean).join("\n")).join("\n\n");
  const done = (label) => {
    btn.textContent = label;
    setTimeout(() => { btn.textContent = "copy list"; }, 1400);
  };
  if (!navigator.clipboard) return done("copy not available");
  navigator.clipboard.writeText(text).then(() => done("copied"), () => done("copy not available"));
}

function openAddForm(rowLabel, scaleName) {
  const box = document.querySelector("details.prefill-details");
  if (!box) {
    const qs = new URLSearchParams({ add: rowLabel, at: scaleName || "" });
    location.href = `${PAGE_BASE}?${qs}#add-yours`;
    return;
  }
  box.open = true;
  const org = document.getElementById("f-organism");
  const scale = document.getElementById("f-scale");
  if (org && !org.value) org.value = rowLabel;
  if (scale && TIER_OF_SCALE[scaleName]) scale.value = TIER_OF_SCALE[scaleName];
  document.getElementById("add-yours")?.scrollIntoView({ block: "start" });
  document.getElementById("f-title")?.focus({ preventScroll: true });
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
  return /^10\.1101\//.test(doi) || /^10\.20944\/preprints/.test(doi) || /^10\.64898\//.test(doi);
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
  const kinds = d.data_types.map((k) => `<span class="tag-kind">${kindShape(k, d.scale_span === "no tank data")}${esc(KIND_LABEL[k] || k)}</span>`).join("");
  const metaParts = [d.cov.join(" and "), spanPart.toLowerCase(), d.rows.join(", "), s.access.licence].filter(Boolean);
  const anchor = permalinkId(d);
  const fresh = d.is_new ? '<span class="tag-new">new</span>' : "";

  return `
    <details class="entry" id="${esc(anchor)}">
      <summary class="entry-sum">
        <span class="entry-top">
          <h4 class="entry-title"><a class="entry-hash" href="#${esc(anchor)}" aria-label="Copy link to this dataset">#</a>${fmtBio(d.title)}${fresh}</h4>
          <a class="entry-data-link" href="${esc(s.access.primary_url)}" target="_blank" rel="noopener noreferrer">Data &#8599;</a>
          ${pickButton("card-pick", d)}
          <span class="entry-toggle" aria-hidden="true"></span>
        </span>
        <span class="entry-meta">${kinds}<span>${fmtBio(metaParts.join(" \u00b7 "))}</span></span>
        <span class="entry-good">${fmtBio(d.good_for)}</span>
      </summary>
      <div class="entry-more">
      <p class="entry-body">${fmtBody(d.what_it_is)}</p>

      <dl class="entry-facts">
        <dt>Changed</dt>
        <dd>${fmtBio(s.perturbations.perturbation_variables)}</dd>

        <dt>Measured</dt>
        <dd>Cells: ${esc(s.readouts.cell_state_modality)} \u00b7 Tank: ${esc(s.readouts.tank_signals)}</dd>

        <dt>Shared timeline</dt>
        <dd>${formatTimelineLine(d.shared_timeline, s.readouts.pairing_and_clock)}</dd>

        <dt>Control</dt>
        <dd>${formatControlLine(s.controls.within_study_control)}</dd>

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
      </div>
    </details>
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
  if (el.tagName === "DETAILS") el.open = true;
  el.scrollIntoView({ block: "start" });
}

const URL_KEYS = { q: "query", organism: "organism", type: "dataType", scale: "scale", span: "scaleSpan", row: "row" };

function readStateFromAddress() {
  let params;
  try {
    params = new URLSearchParams(location.search);
  } catch (err) {
    return;
  }
  const known = {
    organism: ORGANISM_ORDER,
    type: DATA_TYPES,
    scale: SCALE_ORDER,
    span: SPAN_ORDER,
    row: state.rowLabels || []
  };
  for (const [key, field] of Object.entries(URL_KEYS)) {
    const value = params.get(key);
    if (value === null || value === "") continue;
    if (key === "q") state.query = value.slice(0, 120);
    else if (known[key].includes(value)) state[field] = value;
  }
  if (params.get("pp") === "1") {
    state.pilotPlantOnly = true;
    state.scale = "All";
  }
  const picked = params.get("pick");
  if (picked) {
    const ids = new Set(state.datasets.map((d) => d.dataset_id));
    state.picks = [...new Set(picked.split(","))].filter((id) => ids.has(id)).slice(0, 12);
  }
  const input = document.getElementById("search-input");
  if (input) input.value = state.query;
}

function writeStateToAddress() {
  try {
    const params = new URLSearchParams(location.search);
    for (const [key, field] of Object.entries(URL_KEYS)) {
      const value = key === "q" ? state.query.trim() : state[field];
      if (value && value !== "All") params.set(key, value);
      else params.delete(key);
    }
    if (state.pilotPlantOnly) params.set("pp", "1");
    else params.delete("pp");
    if (state.picks.length) params.set("pick", state.picks.join(","));
    else params.delete("pick");
    const qs = params.toString();
    history.replaceState(null, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
  } catch (err) {
    // Some frames refuse address changes. The page works without them.
  }
}

function renderCatalog() {
  const out = document.getElementById("catalog-output");
  const summary = document.getElementById("results-summary");
  const clearBtn = document.getElementById("clear-filters-btn");
  const filtered = getFiltered();
  const total = state.datasets.length;

  if (summary) summary.textContent = `${filtered.length} of ${total}`;
  if (clearBtn) clearBtn.hidden = !hasActiveFilters();
  writeStateToAddress();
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
  syncPickButtons();
}

function resetFilters() {
  state.query = "";
  state.organism = "All";
  state.dataType = "All";
  state.scale = "All";
  state.scaleSpan = "All";
  state.pilotPlantOnly = false;
  state.row = "All";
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
    renderFilters();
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

  const refresh = () => {
    renderFilters();
    renderCatalog();
  };
  const byId = (id) => state.datasets.find((d) => d.dataset_id === id);
  const noHover = Boolean(window.matchMedia && window.matchMedia("(hover: none)").matches);
  let pinnedId = null;
  let hoverId = null;
  const hot = () => markHot([pinnedId, hoverId].filter(Boolean));
  const hoverOn = (mk) => {
    hoverId = mk.getAttribute("data-id");
    showTip(hoverId === pinnedId ? null : byId(hoverId), mk);
    hot();
  };
  const hoverOff = () => {
    hoverId = null;
    showTip(null);
    hot();
  };
  const unpin = () => {
    pinnedId = null;
    showInfo(null);
    hot();
  };
  const mapEl = document.getElementById("map");
  mapEl?.addEventListener("mouseover", (e) => {
    const mk = e.target.closest(".mk");
    if (mk) hoverOn(mk);
  });
  mapEl?.addEventListener("mouseout", (e) => {
    if (e.target.closest(".mk") && !e.relatedTarget?.closest?.(".mk")) hoverOff();
  });
  mapEl?.addEventListener("focusout", (e) => {
    if (e.target.closest(".mk")) hoverOff();
  });
  mapEl?.addEventListener("focusin", (e) => {
    const mk = e.target.closest(".mk");
    if (!mk) return;
    // A mark reached with the keyboard can land under the pinned headers: bring it out.
    const head = document.querySelector(".map-row.map-head");
    if (head) {
      const gap = mk.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
      if (gap < 4) window.scrollBy({ top: gap - 12, behavior: "instant" });
    }
    hoverOn(mk);
  });
  document.getElementById("map-chart")?.addEventListener("mouseleave", hoverOff);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pinnedId) unpin();
  });
  document.addEventListener("click", (e) => {
    const pick = e.target.closest(".pick-btn, .card-pick, .cmp-remove");
    if (pick) {
      e.preventDefault();
      togglePick(pick.getAttribute("data-pick"));
      return;
    }
    if (e.target.closest(".tray-clear")) {
      state.picks = [];
      renderPicks();
      writeStateToAddress();
      return;
    }
    if (e.target.closest(".tray-open")) {
      document.getElementById("compare")?.scrollIntoView({ block: "start" });
      return;
    }
    const copy = e.target.closest(".cmp-copy");
    if (copy) return copyPicks(copy);
    if (pinnedId && !e.target.closest("#map")) unpin();
  });
  mapEl?.addEventListener("click", (e) => {
    if (e.target.closest(".label-close")) return unpin();
    const mk = e.target.closest(".mk");
    if (mk) {
      const id = mk.getAttribute("data-id");
      // A click or tap keeps the dataset's details open; a second click on the same mark closes them.
      showTip(null);
      if (pinnedId === id) return unpin();
      pinnedId = id;
      showInfo(byId(id), mk.getAttribute("data-scale"), true, mk);
      hot();
      return;
    }
    const rowBtn = e.target.closest(".row-label[data-row]");
    if (rowBtn) {
      const r = rowBtn.getAttribute("data-row");
      state.row = state.row === r ? "All" : r;
      return refresh();
    }
    const col = e.target.closest(".col-head");
    if (col) {
      const tier = TIER_OF_SCALE[col.getAttribute("data-scale")];
      state.pilotPlantOnly = false;
      state.scale = state.scale === tier ? "All" : tier;
      return refresh();
    }
    const kind = e.target.closest(".kind");
    if (kind) {
      const k = kind.getAttribute("data-kind");
      state.dataType = state.dataType === k ? "All" : k;
      return refresh();
    }
    const spanKey = e.target.closest(".span-key");
    if (spanKey) {
      const v = spanKey.getAttribute("data-span");
      state.scaleSpan = state.scaleSpan === v ? "All" : v;
      return refresh();
    }
    const add = e.target.closest(".add");
    if (add) return openAddForm(add.getAttribute("data-row"), add.getAttribute("data-scale"));
    if (pinnedId && !e.target.closest("#map-label, #map-info, #compare")) unpin();
  });

  document.getElementById("active-filters")?.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const key = chip.getAttribute("data-clear");
    if (key === "pp") state.pilotPlantOnly = false;
    else state[key] = "All";
    refresh();
    document.getElementById("search-input")?.focus({ preventScroll: true });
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
      fetch(`${PAGE_BASE}datasets.csv?v=20261216a`, { cache: "no-store" }),
      fetch(`${PAGE_BASE}site/schema.json?v=20261216a`, { cache: "no-store" }).catch(() => null)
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
        scale_detail: (row.scale_detail || "").trim(),
        cov: (() => {
          const listed = (row.scales_covered || "").split(";").map((x) => x.trim()).filter((x) => MAP_SCALES.includes(x));
          return listed.length ? listed : [MAP_SCALES.includes(row.scale) ? row.scale : "not stated"];
        })(),
        rows: rowsOf((row.scale_line || "").trim(), meta.schema.contexts.organism),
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
    state.datasets.forEach((d) => {
      d.cov_tiers = d.cov.map((c) => TIER_OF_SCALE[c]);
    });
    // "New" means added after the first batch and within 30 days of the latest addition.
    const dates = state.datasets.map((d) => d.date_added).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
    if (dates.length) {
      const firstDate = dates[0];
      const lastTime = Date.parse(dates[dates.length - 1]);
      state.datasets.forEach((d) => {
        const time = Date.parse(d.date_added);
        d.is_new = d.date_added > firstDate && lastTime - time <= 30 * 86400000;
      });
    }
  } catch (err) {
    const out = document.getElementById("catalog-output");
    if (out) out.innerHTML = `<p class="empty-msg">Could not load datasets.csv (${esc(err.message)}).</p>`;
    return;
  }

  buildMap();
  readStateFromAddress();
  renderCoverage();
  renderFilters();
  renderRecent();
  renderCatalog();
  wireEvents();
  revealHash();
  renderPicks();
  openAddFromAddress();
}

// The map page sends an empty cell here as ?add=<row>&at=<scale>.
function openAddFromAddress() {
  let params;
  try {
    params = new URLSearchParams(location.search);
  } catch (err) {
    return;
  }
  const row = params.get("add");
  if (!row) return;
  const at = params.get("at") || "";
  params.delete("add");
  params.delete("at");
  try {
    const qs = params.toString();
    history.replaceState(null, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
  } catch (err) {
    // Some frames refuse address changes.
  }
  openAddForm(row.slice(0, 120), at);
}

init();
