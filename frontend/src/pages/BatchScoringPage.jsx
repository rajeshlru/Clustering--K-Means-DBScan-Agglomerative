import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Download,
  Upload,
  CheckCircle2,
  Search,
  Trash2,
  X,
  Sliders,
  ChevronDown,
  ChevronRight,
  Loader2,
  AlertCircle,
  GitBranch,
  Activity,
  Sparkles,
  Lightbulb,
  Check,
  Plus,
  FileSpreadsheet,
  ArrowUpDown,
  ArrowLeft,
  ArrowRight,
  Play,
} from "lucide-react";
import {
  InteractiveClusterScatter,
  ClusterDistributionPanel,
  OverviewPanel,
  FeatureProfilesPanel,
  DemographicsPanel,
  buildAnalyticsTabs,
  getClusterColor,
  isNoiseCluster,
  formatClusterLabel,
  Select,
  NOISE_COLOR_LIGHT,
} from "./analyticsPanels";

const T = {
  card: "#FFFFFF",
  subtle: "#F8F9FD",
  subtle2: "#F1F3F9",
  border: "#E4E8F1",
  borderStrong: "#D3DAE8",
  ink: "#101A3A",
  text: "#24304F",
  muted: "#5E6A85",
  grid: "#EDF0F7",
  axis: "#A3AEC4",
  brand: "#4F46E5",
  brandDeep: "#3730A3",
  brandSoft: "#EEF0FF",
  brandLine: "#C7CBFB",
  success: "#059669",
  successSoft: "#E7F8F1",
  successLine: "#A7F3D0",
};

const IS_DARK = false;
const DEFAULT_PAGE_SIZE = 10;

const RECOMMENDED_COLUMNS = [
  "Age",
  "Annual Income (k$)",
  "Spending Score (1-100)",
  "Gender",
];

const SEED_PROFILES = [
  {
    Gender: "Male",
    Age: 19,
    "Annual Income (k$)": 15,
    "Spending Score (1-100)": 39,
  },
  {
    Gender: "Male",
    Age: 21,
    "Annual Income (k$)": 15,
    "Spending Score (1-100)": 81,
  },
  {
    Gender: "Female",
    Age: 20,
    "Annual Income (k$)": 16,
    "Spending Score (1-100)": 6,
  },
  {
    Gender: "Female",
    Age: 23,
    "Annual Income (k$)": 16,
    "Spending Score (1-100)": 77,
  },
  {
    Gender: "Female",
    Age: 31,
    "Annual Income (k$)": 17,
    "Spending Score (1-100)": 40,
  },
  {
    Gender: "Female",
    Age: 22,
    "Annual Income (k$)": 17,
    "Spending Score (1-100)": 76,
  },
  {
    Gender: "Male",
    Age: 35,
    "Annual Income (k$)": 18,
    "Spending Score (1-100)": 6,
  },
  {
    Gender: "Female",
    Age: 23,
    "Annual Income (k$)": 18,
    "Spending Score (1-100)": 94,
  },
  {
    Gender: "Male",
    Age: 64,
    "Annual Income (k$)": 19,
    "Spending Score (1-100)": 3,
  },
  {
    Gender: "Female",
    Age: 30,
    "Annual Income (k$)": 19,
    "Spending Score (1-100)": 72,
  },
  {
    Gender: "Male",
    Age: 34,
    "Annual Income (k$)": 78,
    "Spending Score (1-100)": 88,
  },
  {
    Gender: "Female",
    Age: 32,
    "Annual Income (k$)": 87,
    "Spending Score (1-100)": 86,
  },
  {
    Gender: "Male",
    Age: 46,
    "Annual Income (k$)": 98,
    "Spending Score (1-100)": 15,
  },
  {
    Gender: "Female",
    Age: 43,
    "Annual Income (k$)": 102,
    "Spending Score (1-100)": 17,
  },
  {
    Gender: "Male",
    Age: 54,
    "Annual Income (k$)": 63,
    "Spending Score (1-100)": 46,
  },
  {
    Gender: "Female",
    Age: 49,
    "Annual Income (k$)": 54,
    "Spending Score (1-100)": 51,
  },
  {
    Gender: "Female",
    Age: 29,
    "Annual Income (k$)": 79,
    "Spending Score (1-100)": 83,
  },
  {
    Gender: "Male",
    Age: 59,
    "Annual Income (k$)": 93,
    "Spending Score (1-100)": 14,
  },
  {
    Gender: "Female",
    Age: 24,
    "Annual Income (k$)": 24,
    "Spending Score (1-100)": 73,
  },
  {
    Gender: "Male",
    Age: 48,
    "Annual Income (k$)": 77,
    "Spending Score (1-100)": 12,
  },
];

const MODEL_ORDER = ["KMeans", "DBSCAN", "Agglomerative"];

const MODEL_META = {
  KMeans: {
    name: "KMeans",
    analyticsTitle: "K-Means Analytics",
    title: "K-Means Centroid Clustering",
    category: "Centroid Partitioning",
    accent: "#4F46E5",
    soft: "#EEF0FF",
    icon: Sparkles,
    principle:
      "Iterative centroid assignment & Euclidean variance minimization",
    description:
      "Partitions standardized customer records into K compact groups by minimizing squared Euclidean distance to cluster centroids.",
    interpretation:
      "Compare WCSS elbow inflection points and silhouette scores across K to balance cluster compactness against over-splitting.",
    steps: [
      "Validating & scaling features",
      "Optimizing centroids & computing metrics",
      "Building PCA scatter & segment records",
    ],
    specs: [
      { label: "Target K", value: "Integer 2–10" },
      { label: "Quality Metrics", value: "WCSS, Silhouette & DB" },
      { label: "Geometry", value: "Compact Centroids" },
    ],
    howItWorksCards: [
      {
        title: "1. What K-Means Is & What K Means",
        body: "K-Means divides customers into K distinct non-overlapping groups around central prototypes called centroids. K is the number of segments you choose upfront (2 to 10).",
      },
      {
        title: "2. Why Feature Scaling Matters",
        body: "Features like Annual Income (k$) and Spending Score have different scales. Standardizing features gives each selected column balanced influence during distance calculations.",
      },
      {
        title: "3. Centroid Initialization & Assignment",
        body: "Initial cluster centers are placed across the data space, and every customer record is assigned to the nearest centroid using Euclidean distance.",
      },
      {
        title: "4. Centroid Updates, Convergence & WCSS",
        body: "Each centroid shifts to the mean of its assigned members until assignments stabilize. WCSS measures within-cluster tightness; higher silhouette and lower Davies-Bouldin indicate cleaner separation.",
      },
    ],
    limitations: [
      "Assumes relatively compact, spherical-like clusters in scaled feature space.",
      "Sensitive to extreme outliers and requires choosing K in advance.",
    ],
  },
  DBSCAN: {
    name: "DBSCAN",
    analyticsTitle: "DBSCAN Analytics",
    title: "DBSCAN Density Clustering",
    category: "Density & Outliers (-1)",
    accent: "#EA580C",
    soft: "#FFF1E8",
    icon: Activity,
    principle: "eps neighborhood radius & min_pts density reachability",
    description:
      "Discovers high-density customer groups within radius eps requiring at least min_pts neighbors while marking isolated records as Noise (-1).",
    interpretation:
      "Inspect Noise (-1) records in red to spot atypical profiles or boundary cases rather than forcing them into clusters.",
    steps: [
      "Validating & scaling features",
      "Evaluating eps neighborhoods & core points",
      "Isolating Noise (-1) & mapping PCA space",
    ],
    specs: [
      { label: "eps Radius", value: "Positive (> 0)" },
      { label: "min_pts", value: "Integer (>= 1)" },
      { label: "Outlier Label", value: "Noise (-1) in Red" },
    ],
    howItWorksCards: [
      {
        title: "1. Density-Based Clustering (No Preset K)",
        body: "Instead of forcing every record into K buckets, DBSCAN forms clusters wherever points pack closely together—so the number of clusters emerges naturally from density.",
      },
      {
        title: "2. eps Radius & min_pts Threshold",
        body: "eps defines the neighborhood radius around a point, while min_pts sets the minimum neighbor count required for a dense region.",
      },
      {
        title: "3. Core, Border & Noise (-1) Points",
        body: "Core points meet min_pts inside eps; border points sit near a core point without meeting min_pts themselves; points outside dense reachability become Noise (-1).",
      },
      {
        title: "4. Density Reachability & Metric Caveats",
        body: "Connected core neighborhoods merge into clusters. Standard cluster metrics are only meaningful when at least 2 clusters exist beyond noise.",
      },
    ],
    limitations: [
      "Choosing eps and min_pts requires tuning to your feature scale and density.",
      "Clusters with sharply different local densities can be harder to capture with one eps.",
    ],
  },
  Agglomerative: {
    name: "Agglomerative",
    analyticsTitle: "Agglomerative Analytics",
    title: "Agglomerative Ward Clustering",
    category: "Hierarchical Merging",
    accent: "#7C3AED",
    soft: "#F3ECFE",
    icon: GitBranch,
    principle: "Bottom-up Ward minimum-variance merging & tree cut",
    description:
      "Builds nested customer hierarchies bottom-up using Ward linkage and cuts the tree at your requested number of target clusters (K).",
    interpretation:
      "Compare cluster feature means and silhouette scores across K to verify how cleanly hierarchical merges separate customer segments.",
    steps: [
      "Validating & scaling features",
      "Running Ward minimum-variance merges",
      "Cutting hierarchy & generating PCA views",
    ],
    specs: [
      { label: "Target K", value: "Integer 2–10" },
      { label: "Linkage", value: "Ward Variance" },
      { label: "Structure", value: "Bottom-Up Hierarchy" },
    ],
    howItWorksCards: [
      {
        title: "1. Bottom-Up Hierarchical Merging",
        body: "Every customer starts as its own single-record cluster. At each step, the closest pair of clusters merges until the hierarchy reaches your target K.",
      },
      {
        title: "2. Ward Minimum-Variance Linkage",
        body: "Ward linkage merges the pair that causes the smallest increase in total within-cluster variance, keeping merged groups cohesive.",
      },
      {
        title: "3. Dendrogram & Tree Cut Height",
        body: "A dendrogram records merge order and distance height. Cutting the tree at a chosen level yields K customer segments.",
      },
      {
        title: "4. Segment Profiling & Comparison",
        body: "Inspecting average feature values across the resulting K segments shows which traits separate high-value, moderate, or low-activity customers.",
      },
    ],
    limitations: [
      "Pairwise distance work grows with dataset size and merges are irreversible.",
      "Requires choosing the target cluster count K to cut the hierarchy.",
    ],
  },
};

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.cg-root{--cg-thumb:#D3DAE8;--cg-thumb-h:#A3AEC4;--cg-hover:#F1F3F9;font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
.cg-root *{scrollbar-width:thin;scrollbar-color:var(--cg-thumb) transparent}
.cg-root ::-webkit-scrollbar{width:8px;height:8px}
.cg-root ::-webkit-scrollbar-track{background:transparent}
.cg-root ::-webkit-scrollbar-thumb{background:var(--cg-thumb);border-radius:999px;border:2px solid transparent;background-clip:padding-box}
.cg-root ::-webkit-scrollbar-thumb:hover{background:var(--cg-thumb-h);background-clip:padding-box}
.cg-root button:focus-visible,.cg-root input:focus-visible,.cg-root [tabindex]:focus-visible,.cg-root label:focus-within{outline:2px solid ${T.brand};outline-offset:2px}
.cg-opt:hover{background:var(--cg-hover)!important}
.cg-panel{box-shadow:0 1px 2px rgba(16,26,58,.04),0 18px 40px -28px rgba(30,41,99,.28)}
.cg-input{transition:border-color .2s,box-shadow .2s,background-color .2s}
.cg-input:hover{border-color:${T.brandLine}!important}
.cg-input:focus{border-color:${T.brand}!important;background-color:#fff!important;box-shadow:0 0 0 4px rgba(79,70,229,.12);outline:none}
.cg-row{transition:background-color .15s}
.cg-row:hover{background-color:#F5F6FE!important}
.cg-btn{transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s,background-color .2s,border-color .2s,color .2s,filter .2s}
.cg-btn:hover{transform:translateY(-1px)}
.cg-btn:active{transform:translateY(0) scale(.98)}
.cg-btn:disabled{opacity:.45;pointer-events:none}
.cg-shine{position:relative;overflow:hidden}
.cg-shine::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.3) 50%,transparent 70%);transform:translateX(-120%);transition:transform .7s cubic-bezier(.22,1,.36,1)}
.cg-shine:hover::after{transform:translateX(120%)}
.cg-drop{transition:border-color .2s,background-color .2s,transform .2s}
.cg-drop:hover,.cg-drop[data-over=true]{border-color:${T.brand}!important;background-color:${T.brandSoft}!important}
.cg-drop[data-over=true]{transform:scale(1.01)}
@keyframes cgFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes cgTabSlide{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.cg-tab-slide{animation:cgTabSlide .28s cubic-bezier(.22,1,.36,1)}
@keyframes cgPop{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}.cg-pop{animation:cgPop .22s cubic-bezier(.22,1,.36,1)}
@keyframes cgSmoothPin{from{opacity:0;transform:translateY(6px) scale(.985)}to{opacity:1;transform:none}}.cg-smooth-pin{animation:cgSmoothPin .3s cubic-bezier(.22,1,.36,1) both}
@keyframes cgBackdrop{from{opacity:0}to{opacity:1}}.cg-backdrop{animation:cgBackdrop .22s ease-out}
@keyframes cgModal{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}.cg-modal{animation:cgModal .32s cubic-bezier(.2,.8,.2,1)}
@keyframes cgShake{0%,100%{transform:none}20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}.cg-shake{animation:cgShake .42s ease}
@keyframes cgToast{from{opacity:0;transform:translateY(-10px) scale(.96)}to{opacity:1;transform:none}}.cg-toast{animation:cgToast .32s cubic-bezier(.2,.8,.2,1)}
@keyframes cgGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}.cg-grow{transform-origin:left;animation:cgGrow .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes cgSweep{from{transform:translateX(-110%)}to{transform:translateX(260%)}}
@keyframes cgOrbit{to{transform:rotate(360deg)}}
@keyframes cgPulse{0%,100%{opacity:.35;transform:scale(.82)}50%{opacity:1;transform:scale(1)}}
.cg-lift{transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease,border-color .22s}.cg-lift:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(16,26,58,.04),0 24px 44px -26px rgba(55,48,163,.38)}
@keyframes cgRise{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
@keyframes cgDot{from{opacity:0;transform:scale(0)}to{opacity:1;transform:scale(1)}}.cg-dot{animation:cgDot .42s cubic-bezier(.34,1.56,.64,1) both}
@keyframes cgDonut{from{opacity:0;transform:rotate(-110deg) scale(.84)}to{opacity:1;transform:none}}.cg-donut{animation:cgDonut .75s cubic-bezier(.2,.8,.2,1) both}
.cg-fade{animation:cgRise .38s cubic-bezier(.2,.8,.2,1)}
@media (prefers-reduced-motion:reduce){.cg-root *{animation:none!important;transition:none!important}}
`;

function deriveValue(col, row) {
  const age = Number(row.Age);
  const inc = Number(row["Annual Income (k$)"]);
  const sp = Number(row["Spending Score (1-100)"]);
  if (col === "Income_per_Age")
    return age > 0 ? Number((inc / age).toFixed(2)) : 0;
  if (col === "Spending_Income_Ratio")
    return inc > 0 ? Number((sp / inc).toFixed(2)) : 0;
  if (col === "Age_Group") {
    if (age <= 25) return "Young (18-25)";
    if (age <= 40) return "Prime (26-40)";
    if (age <= 55) return "Mid-Age (41-55)";
    return "Senior (56+)";
  }
  if (col === "Income_Tier") {
    if (inc <= 40) return "Low Income";
    if (inc <= 80) return "Mid Income";
    return "High Income";
  }
  if (col === "Spending_Tier") {
    if (sp <= 39) return "Low Spender";
    if (sp <= 69) return "Moderate Spender";
    return "High Spender";
  }
  return row[col];
}

function buildSampleRows(cols, count = 300) {
  const bands = [
    {
      ageMin: 18,
      ageMax: 25,
      incMin: 15,
      incMax: 35,
      spMin: 68,
      spMax: 98,
      g: "Female",
    },
    {
      ageMin: 20,
      ageMax: 38,
      incMin: 15,
      incMax: 38,
      spMin: 4,
      spMax: 35,
      g: "Male",
    },
    {
      ageMin: 27,
      ageMax: 40,
      incMin: 72,
      incMax: 120,
      spMin: 72,
      spMax: 99,
      g: "Female",
    },
    {
      ageMin: 38,
      ageMax: 62,
      incMin: 75,
      incMax: 130,
      spMin: 3,
      spMax: 32,
      g: "Male",
    },
    {
      ageMin: 28,
      ageMax: 52,
      incMin: 42,
      incMax: 76,
      spMin: 40,
      spMax: 66,
      g: "Female",
    },
    {
      ageMin: 42,
      ageMax: 68,
      incMin: 44,
      incMax: 78,
      spMin: 38,
      spMax: 64,
      g: "Male",
    },
    {
      ageMin: 18,
      ageMax: 24,
      incMin: 42,
      incMax: 70,
      spMin: 70,
      spMax: 92,
      g: "Female",
    },
    {
      ageMin: 50,
      ageMax: 70,
      incMin: 18,
      incMax: 38,
      spMin: 5,
      spMax: 28,
      g: "Male",
    },
  ];

  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const b = bands[i % bands.length];
    const seed = SEED_PROFILES[i % SEED_PROFILES.length];
    const t1 = ((i * 37) % 100) / 100;
    const t2 = ((i * 61) % 100) / 100;
    const t3 = ((i * 29) % 100) / 100;

    const baseRow = {
      Gender: i % 3 === 0 ? seed.Gender : b.g,
      Age: Math.round(b.ageMin + t1 * (b.ageMax - b.ageMin)),
      "Annual Income (k$)": Math.round(b.incMin + t2 * (b.incMax - b.incMin)),
      "Spending Score (1-100)": Math.round(b.spMin + t3 * (b.spMax - b.spMin)),
    };

    const obj = {};
    for (const c of cols) {
      obj[c] = c in baseRow ? baseRow[c] : deriveValue(c, baseRow);
    }
    rows.push(obj);
  }
  return rows;
}

function splitCsvRow(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function toCsv(cols, rows) {
  if (!cols.length || !rows.length) return "";
  const head = cols.join(",");
  const body = rows.map((r) =>
    cols
      .map((c) => {
        const s = String(r[c] ?? "");
        return s.includes(",") || s.includes('"') || s.includes("\n")
          ? `"${s.replace(/"/g, '""')}"`
          : s;
      })
      .join(","),
  );
  return [head, ...body].join("\n");
}

function parseExactCsv(text, cols) {
  const trimmedText = String(text ?? "").trim();
  if (!trimmedText) {
    return {
      ok: false,
      error: "Uploaded CSV file is empty. Provide a header row and data rows.",
    };
  }

  const lines = trimmedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      ok: false,
      error: "CSV file must include a header row and at least 4 data rows.",
    };
  }

  const headers = splitCsvRow(lines[0]).map((h) => h.replace(/^"|"$/g, ""));
  if (headers.some((h) => !h)) {
    return { ok: false, error: "CSV header contains an empty column name." };
  }
  if (new Set(headers).size !== headers.length) {
    return {
      ok: false,
      error: "Duplicate column names detected in CSV header.",
    };
  }

  const missing = cols.filter((c) => !headers.includes(c));
  const extra = headers.filter((h) => !cols.includes(h));
  if (missing.length || extra.length) {
    return {
      ok: false,
      mismatch: true,
      missing,
      extra,
      error: `Selected columns [${cols.join(", ")}] do not match CSV columns [${headers.join(", ")}].`,
    };
  }

  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCsvRow(lines[i]).map((c) => c.replace(/^"|"$/g, ""));
    if (cells.length !== headers.length) {
      return {
        ok: false,
        error: `Row ${i} column count mismatch (${cells.length} vs ${headers.length}).`,
      };
    }
    const row = {};
    for (let j = 0; j < headers.length; j += 1) {
      const col = headers[j];
      const val = cells[j];
      if (val === "") {
        return {
          ok: false,
          error: `Missing value at row ${i}, column "${col}".`,
        };
      }
      const lower = val.toLowerCase();
      if (
        lower === "inf" ||
        lower === "-inf" ||
        lower === "infinity" ||
        lower === "-infinity" ||
        lower === "nan"
      ) {
        return {
          ok: false,
          error: `Non-finite value ("${val}") found at row ${i}, column "${col}".`,
        };
      }
      const num = Number(val);
      if (!Number.isNaN(num) && !Number.isFinite(num)) {
        return {
          ok: false,
          error: `Infinite numeric value at row ${i}, column "${col}".`,
        };
      }
      row[col] = !Number.isNaN(num) ? num : val;
    }
    rows.push(row);
  }

  if (rows.length < 4) {
    return {
      ok: false,
      error: `At least 4 valid rows are required (found ${rows.length}).`,
    };
  }
  return { ok: true, rows };
}

function validateKInput(raw, totalRows) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed)
    return { valid: false, message: "K must be an integer between 2 and 10." };
  if (!/^-?\d+$/.test(trimmed)) {
    return {
      valid: false,
      message: "K must be a whole integer between 2 and 10.",
    };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 2 || value > 10) {
    return { valid: false, message: "K must be between 2 and 10." };
  }
  if (typeof totalRows === "number" && totalRows > 0 && value >= totalRows) {
    return {
      valid: false,
      message: `Dataset has ${totalRows} records, which is too few for K = ${value}.`,
    };
  }
  return { valid: true, value };
}

function validateEpsInput(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed)
    return {
      valid: false,
      message: "Epsilon (eps) must be greater than zero.",
    };
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) {
    return {
      valid: false,
      message: "Epsilon (eps) must be greater than zero.",
    };
  }
  return { valid: true, value: Number(num.toFixed(4)) };
}

function validateMinPtsInput(raw, totalRows) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      message: "min_pts must be a positive integer (>= 1).",
    };
  }
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < 1) {
    return {
      valid: false,
      message: "min_pts must be a positive integer (>= 1).",
    };
  }
  if (typeof totalRows === "number" && totalRows > 0 && num > totalRows) {
    return {
      valid: false,
      message: `min_pts (${num}) cannot exceed total records (${totalRows}).`,
    };
  }
  return { valid: true, value: num };
}

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7)
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([
    1,
    totalPages,
    currentPage,
    currentPage - 1,
    currentPage + 1,
  ]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
  const output = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1)
      output.push(`ellipsis-${sorted[i - 1]}`);
    output.push(sorted[i]);
  }
  return output;
}

function downloadBlob(text, name) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function Btn({
  as,
  variant = "secondary",
  accent,
  className = "",
  style,
  children,
  ...rest
}) {
  const Comp = as || "button";
  const c = accent || T.brand;
  const variants = {
    primary: {
      background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand} 60%, #6366F1)`,
      color: "#FFFFFF",
      boxShadow: "0 10px 22px -12px rgba(79,70,229,.85)",
      border: "1px solid transparent",
    },
    accent: {
      background: `linear-gradient(135deg, ${c}, ${c}D6)`,
      color: "#FFFFFF",
      boxShadow: `0 10px 22px -12px ${c}`,
      border: "1px solid transparent",
    },
    success: {
      background: "linear-gradient(135deg, #047857, #10B981)",
      color: "#FFFFFF",
      boxShadow: "0 10px 22px -12px rgba(5,150,105,.85)",
      border: "1px solid transparent",
    },
    danger: {
      background: "linear-gradient(135deg, #BE123C, #E11D48)",
      color: "#FFFFFF",
      boxShadow: "0 10px 22px -12px rgba(225,29,72,.8)",
      border: "1px solid transparent",
    },
    soft: {
      background: T.brandSoft,
      color: T.brand,
      border: `1px solid ${T.brandLine}`,
    },
    secondary: {
      background: T.card,
      color: T.ink,
      border: `1px solid ${T.border}`,
      boxShadow: "0 1px 2px rgba(16,26,58,.04)",
    },
  };
  const isSolid = ["primary", "accent", "success", "danger"].includes(variant);
  return (
    <Comp
      {...(Comp === "button" ? { type: "button" } : {})}
      {...rest}
      style={{ ...variants[variant], ...style }}
      className={`cg-btn ${isSolid ? "cg-shine" : ""} inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold ${className}`}
    >
      {children}
    </Comp>
  );
}

function Panel({ className = "", style, children, ...rest }) {
  return (
    <div
      {...rest}
      style={{ backgroundColor: T.card, borderColor: T.border, ...style }}
      className={`cg-panel rounded-3xl border ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHead({ icon: Icon, accent = T.brand, title, sub, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span
            style={{ backgroundColor: `${accent}14`, color: accent }}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl"
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        <div className="min-w-0">
          <h2
            style={{ color: T.ink }}
            className="text-lg font-extrabold tracking-tight"
          >
            {title}
          </h2>
          {sub && (
            <div
              style={{ color: T.muted }}
              className="mt-1 text-xs leading-relaxed"
            >
              {sub}
            </div>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

function Chip({ bg, color, children, className = "" }) {
  return (
    <span
      style={{ backgroundColor: bg, color }}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${className}`}
    >
      {children}
    </span>
  );
}

function AlertBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      style={{
        backgroundColor: "#FFF4F6",
        borderColor: "#FBCFD8",
        color: "#9F1239",
      }}
      className="cg-pop cg-shake mt-2 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold"
    >
      <div className="flex items-start gap-2.5">
        <span
          style={{ backgroundColor: "#FFE4E9", color: "#E11D48" }}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-lg"
        >
          <AlertCircle className="h-3.5 w-3.5" />
        </span>
        <span className="pt-0.5 leading-snug">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss alert"
          className="shrink-0 cursor-pointer rounded-lg p-1 opacity-70 transition hover:bg-rose-100 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function TextField({ id, label, value, onChange, onBlur, inputMode, large }) {
  return (
    <div>
      <label
        htmlFor={id}
        style={{ color: T.ink }}
        className="mb-1.5 block text-xs font-bold"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        style={{
          backgroundColor: T.subtle,
          borderColor: T.border,
          color: T.ink,
        }}
        className={`cg-input w-full rounded-xl border font-bold tabular-nums ${large ? "px-3.5 py-2.5 text-sm" : "px-3 py-2 text-xs"}`}
      />
    </div>
  );
}

function Modal({ label, onClose, maxW = "max-w-lg", children }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className="cg-backdrop cg-root fixed inset-0 flex items-center justify-center p-4"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(16, 26, 58, 0.45)",
        backdropFilter: "blur(8px)",
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{
          backgroundColor: T.card,
          borderColor: T.border,
          color: T.text,
        }}
        onClick={(e) => e.stopPropagation()}
        className={`cg-modal w-full ${maxW} space-y-4 rounded-3xl border p-6 shadow-[0_40px_80px_-30px_rgba(16,26,58,.5)]`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

function CloseBtn({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{ backgroundColor: T.subtle2, color: T.muted }}
      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-xl transition hover:bg-indigo-50 hover:text-indigo-600"
    >
      <X className="h-4 w-4" />
    </button>
  );
}

function Pagination({ page, totalPages, numbers, onPage, info }) {
  const nav = (label, disabled, onClick, icon) => (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{ backgroundColor: T.card, borderColor: T.border, color: T.ink }}
      className="cg-btn inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 font-bold"
    >
      {icon === "left" && <ArrowLeft className="h-3 w-3" />}
      {label}
      {icon === "right" && <ArrowRight className="h-3 w-3" />}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
      <span style={{ color: T.muted }} className="font-semibold">
        {info}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {nav("First", page <= 1, () => onPage(1))}
        {nav(
          "Previous",
          page <= 1,
          () => onPage(Math.max(1, page - 1)),
          "left",
        )}
        <div
          style={{ backgroundColor: T.subtle, borderColor: T.border }}
          className="flex items-center gap-1 rounded-xl border p-1"
        >
          {numbers.map((item) => {
            if (typeof item === "string") {
              return (
                <span
                  key={item}
                  style={{ color: T.muted }}
                  className="px-1.5 font-bold"
                >
                  ...
                </span>
              );
            }
            const isActive = item === page;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onPage(item)}
                style={
                  isActive
                    ? {
                        background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                        color: "#FFFFFF",
                        boxShadow: "0 6px 14px -8px rgba(79,70,229,.9)",
                      }
                    : { color: T.ink }
                }
                className="min-w-[30px] cursor-pointer rounded-lg px-2 py-1 text-xs font-bold tabular-nums transition hover:bg-white"
              >
                {item}
              </button>
            );
          })}
        </div>
        {nav(
          "Next",
          page >= totalPages,
          () => onPage(Math.min(totalPages, page + 1)),
          "right",
        )}
        {nav("Last", page >= totalPages, () => onPage(totalPages))}
      </div>
    </div>
  );
}

function TableShell({ children }) {
  return (
    <div
      style={{ borderColor: T.border }}
      className="max-h-[560px] overflow-auto rounded-2xl border"
    >
      <table className="w-full border-collapse text-xs">{children}</table>
    </div>
  );
}

function Th({ children }) {
  return (
    <th
      style={{
        backgroundColor: T.subtle2,
        color: T.ink,
        borderColor: T.border,
      }}
      className="sticky top-0 z-[1] whitespace-nowrap border-b px-3.5 py-3 text-left text-[11.5px] font-extrabold"
    >
      {children}
    </th>
  );
}

function OrbitLoader({ color, size = 48, children }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center"
    >
      <span
        className="absolute inset-0 rounded-full border-[3px]"
        style={{ borderColor: T.grid }}
      />
      <span
        className="absolute inset-0 rounded-full border-[3px] border-transparent"
        style={{
          borderTopColor: color,
          borderRightColor: color,
          animation: "cgOrbit .85s linear infinite",
        }}
      />
      {children}
    </div>
  );
}

function Sweep({ color }) {
  return (
    <div
      style={{ backgroundColor: T.grid }}
      className="relative h-1.5 overflow-hidden rounded-full"
    >
      <div
        className="absolute inset-y-0 w-2/5 rounded-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          animation: "cgSweep 1.15s ease-in-out infinite",
        }}
      />
    </div>
  );
}

function OverlayShell({ children, maxW }) {
  const overlay = (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(16, 26, 58, 0.45)",
      }}
      className="cg-backdrop cg-root fixed inset-0 flex items-center justify-center p-4 backdrop-blur-md"
    >
      <div
        style={{
          backgroundColor: T.card,
          borderColor: T.border,
          color: T.text,
        }}
        className={`cg-modal w-full ${maxW} space-y-5 rounded-3xl border p-6 shadow-[0_40px_80px_-30px_rgba(16,26,58,.5)]`}
      >
        {children}
      </div>
    </div>
  );
  return typeof document !== "undefined"
    ? createPortal(overlay, document.body)
    : overlay;
}

function CsvPrepOverlay({ columns, modeLabel }) {
  return (
    <OverlayShell maxW="max-w-md">
      <div className="flex items-center gap-3.5">
        <OrbitLoader color={T.brand}>
          <FileSpreadsheet className="h-5 w-5" style={{ color: T.brand }} />
        </OrbitLoader>
        <div className="min-w-0 flex-1">
          <h2
            style={{ color: T.ink }}
            className="text-base font-extrabold tracking-tight"
          >
            Preparing your CSV based on your selected columns
          </h2>
          <p style={{ color: T.muted }} className="mt-1 text-xs">
            {modeLabel} ({columns.length} columns selected)
          </p>
        </div>
      </div>
      <Sweep color={T.brand} />
      <div className="flex flex-wrap gap-1.5">
        {columns.map((col, i) => (
          <span
            key={col}
            style={{
              backgroundColor: T.brandSoft,
              color: T.brand,
              animation: `cgPop .3s ${i * 50}ms both`,
            }}
            className="rounded-lg px-2.5 py-1 text-[11px] font-bold"
          >
            {col}
          </span>
        ))}
      </div>
    </OverlayShell>
  );
}

function ExecutionOverlay({
  title,
  subtitle,
  steps,
  activeStageIdx,
  accentColor,
}) {
  const [t0] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  return (
    <OverlayShell maxW="max-w-lg">
      <div className="flex items-center gap-4">
        <OrbitLoader color={accentColor} size={56}>
          <span
            className="absolute inset-[18px] rounded-full"
            style={{
              backgroundColor: accentColor,
              animation: "cgPulse 1.4s ease-in-out infinite",
            }}
          />
        </OrbitLoader>
        <div className="min-w-0 flex-1">
          <h2
            style={{ color: T.ink }}
            className="text-lg font-extrabold tracking-tight"
          >
            {title}
          </h2>
          <p style={{ color: T.muted }} className="mt-0.5 text-xs">
            {subtitle}
          </p>
        </div>
        <div
          style={{ backgroundColor: `${accentColor}12` }}
          className="shrink-0 rounded-2xl px-3 py-2 text-right"
        >
          <div
            style={{ color: accentColor }}
            className="text-xl font-extrabold tabular-nums"
          >
            {((now - t0) / 1000).toFixed(1)}s
          </div>
          <div style={{ color: T.muted }} className="text-[10px] font-bold">
            elapsed
          </div>
        </div>
      </div>
      <Sweep color={accentColor} />
      <ul className="space-y-2">
        {steps.map((label, idx) => {
          const done = idx < activeStageIdx;
          const current = idx === activeStageIdx;
          return (
            <li
              key={label}
              style={{
                borderColor: current ? `${accentColor}66` : T.border,
                backgroundColor: current
                  ? `${accentColor}0D`
                  : done
                    ? T.subtle
                    : "transparent",
                animation: `cgPop .3s ${idx * 90}ms both`,
                transition: "border-color .25s, background-color .25s",
              }}
              className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                {done ? (
                  <CheckCircle2 className="cg-pop h-4 w-4 shrink-0 text-emerald-500" />
                ) : current ? (
                  <Loader2
                    className="h-4 w-4 shrink-0 animate-spin"
                    style={{ color: accentColor }}
                  />
                ) : (
                  <span
                    style={{ backgroundColor: T.grid }}
                    className="mx-0.5 h-3 w-3 shrink-0 rounded-full"
                  />
                )}
                <span
                  style={{ color: T.ink }}
                  className="truncate font-semibold"
                >
                  {label}
                </span>
              </span>
              <Chip
                bg={
                  done
                    ? T.successSoft
                    : current
                      ? `${accentColor}18`
                      : T.subtle2
                }
                color={done ? T.success : current ? accentColor : T.muted}
              >
                {done ? "Done" : current ? "Running" : "Queued"}
              </Chip>
            </li>
          );
        })}
      </ul>
      <p style={{ color: T.muted }} className="text-[11px] leading-relaxed">
        Stages follow the real request: the server computes the clustering in
        one call, so no percentage is shown.
      </p>
    </OverlayShell>
  );
}

function MetricCurve({
  title,
  description,
  xLabel,
  yLabel,
  series,
  strokeColor = T.brand,
  highlightX = null,
}) {
  const [hover, setHover] = useState(null);
  const clean = (series || [])
    .filter((d) => d.x != null && d.y != null)
    .map((d) => ({ x: Number(d.x), y: Number(d.y) }))
    .filter((d) => !Number.isNaN(d.x) && !Number.isNaN(d.y));

  if (clean.length < 2) {
    return (
      <div
        style={{ color: T.muted }}
        className="py-8 text-center text-xs font-medium"
      >
        Diagnostic curve requires at least two K values from the run.
      </div>
    );
  }

  const w = 520;
  const h = 260;
  const pl = 56;
  const pr = 18;
  const pt = 20;
  const pb = 42;
  const pw = w - pl - pr;
  const ph = h - pt - pb;

  const minX = Math.min(...clean.map((d) => d.x));
  const maxX = Math.max(...clean.map((d) => d.x));
  let minY = Math.min(...clean.map((d) => d.y));
  let maxY = Math.max(...clean.map((d) => d.y));
  if (minY === maxY) {
    minY -= 0.5;
    maxY += 0.5;
  }
  const padY = (maxY - minY) * 0.12;
  minY -= padY;
  maxY += padY;

  const sx = (v) =>
    maxX === minX ? pl + pw / 2 : pl + ((v - minX) / (maxX - minX)) * pw;
  const sy = (v) => pt + ph - ((v - minY) / (maxY - minY)) * ph;

  const dStr = clean
    .map(
      (p, idx) =>
        `${idx === 0 ? "M" : "L"} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`,
    )
    .join(" ");
  const area = `${dStr} L ${sx(clean[clean.length - 1].x).toFixed(1)} ${h - pb} L ${sx(clean[0].x).toFixed(1)} ${h - pb} Z`;
  const gid = `mc-${title.replace(/\W/g, "")}`;
  const hp = hover !== null ? clean[hover] : null;
  const fmt = (v) => (Math.abs(v) >= 10 ? v.toFixed(2) : v.toFixed(4));

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 style={{ color: T.ink }} className="text-sm font-extrabold">
            {title}
          </h3>
          {description && (
            <p
              style={{ color: T.muted }}
              className="mt-0.5 text-xs leading-relaxed"
            >
              {description}
            </p>
          )}
        </div>
        {hp && (
          <Chip
            bg={`${strokeColor}14`}
            color={strokeColor}
            className="shrink-0 tabular-nums"
          >
            K={hp.x} · {fmt(hp.y)}
          </Chip>
        )}
      </div>
      <div
        style={{ backgroundColor: T.subtle, borderColor: T.border }}
        className="rounded-2xl border p-2.5"
      >
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="block h-auto w-full"
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.18" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((t, i) => {
            const yv = minY + t * (maxY - minY);
            return (
              <g key={i}>
                <line
                  x1={pl}
                  y1={sy(yv)}
                  x2={w - pr}
                  y2={sy(yv)}
                  stroke={T.grid}
                />
                <text
                  x={pl - 8}
                  y={sy(yv) + 3.5}
                  textAnchor="end"
                  fontSize="10.5"
                  fontWeight="600"
                  fill={T.muted}
                >
                  {Math.abs(yv) >= 10 ? yv.toFixed(0) : yv.toFixed(2)}
                </text>
              </g>
            );
          })}
          <line
            x1={pl}
            y1={h - pb}
            x2={w - pr}
            y2={h - pb}
            stroke={T.axis}
            strokeWidth="1.2"
          />
          {hp && (
            <line
              x1={sx(hp.x)}
              y1={pt}
              x2={sx(hp.x)}
              y2={h - pb}
              stroke={strokeColor}
              strokeOpacity="0.35"
              strokeDasharray="4 4"
            />
          )}
          <path d={area} fill={`url(#${gid})`} />
          <path
            d={dStr}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {clean.map((p, i) => {
            const cx = sx(p.x);
            const cy = sy(p.y);
            const active =
              highlightX !== null && Number(p.x) === Number(highlightX);
            const hov = hover === i;
            const slot = pw / Math.max(1, clean.length - 1);
            return (
              <g
                key={i}
                onMouseEnter={() => setHover(i)}
                className="cursor-pointer"
              >
                <rect
                  x={cx - slot / 2}
                  y={pt}
                  width={slot}
                  height={ph}
                  fill="transparent"
                />
                <text
                  x={cx}
                  y={h - pb + 16}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={active || hov ? "800" : "600"}
                  fill={active || hov ? strokeColor : T.muted}
                >
                  {p.x}
                </text>
                <circle
                  cx={cx}
                  cy={cy}
                  r={active || hov ? 6 : 4}
                  fill={active || hov ? "#FFFFFF" : strokeColor}
                  stroke={strokeColor}
                  strokeWidth={active || hov ? 2.6 : 0}
                  style={{ transition: "r .15s ease" }}
                />
              </g>
            );
          })}
          <text
            x={pl + pw / 2}
            y={h - 6}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={T.text}
          >
            {xLabel}
          </text>
          <text
            x={14}
            y={pt + ph / 2}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={T.text}
            transform={`rotate(-90 14 ${pt + ph / 2})`}
          >
            {yLabel}
          </text>
        </svg>
      </div>
    </div>
  );
}

export default function BatchScoringPage({
  apiBase,
  availableFeatures,
  featureDescriptions = {},
  selectedFeatures,
  onToggleFeature,
  nClusters,
  onChangeClusters,
  dbscanEps,
  onChangeEps,
  onCompleted,
}) {
  const isDark = IS_DARK;
  const hasInitializedDefaults = useRef(false);

  useEffect(() => {
    if (hasInitializedDefaults.current) return;
    if (availableFeatures?.length > 0 && selectedFeatures?.length === 0) {
      hasInitializedDefaults.current = true;
      RECOMMENDED_COLUMNS.forEach((col) => {
        if (availableFeatures.includes(col)) onToggleFeature(col);
      });
    }
  }, [availableFeatures, selectedFeatures, onToggleFeature]);

  const [step, setStep] = useState("columns");
  const [errorMsg, setErrorMsg] = useState("");
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [recommendationsPopupOpen, setRecommendationsPopupOpen] =
    useState(false);
  const [preparingCsv, setPreparingCsv] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [columnMismatchPopup, setColumnMismatchPopup] = useState(null);
  const [hoveredGoToAlgo, setHoveredGoToAlgo] = useState(null);
  const mismatchFileInputRef = useRef(null);
  const prepTimerRef = useRef(null);
  const tabContentRef = useRef(null);

  const [runningAlgo, setRunningAlgo] = useState(null);
  const [, setProgressPct] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [algoStatusByName, setAlgoStatusByName] = useState({
    KMeans: "idle",
    DBSCAN: "idle",
    Agglomerative: "idle",
  });
  const [algoErrorByName, setAlgoErrorByName] = useState({
    KMeans: "",
    DBSCAN: "",
    Agglomerative: "",
  });

  const initialK = String(
    Number.isInteger(nClusters) && nClusters >= 2 && nClusters <= 10
      ? nClusters
      : 5,
  );
  const [kmeansKDraft, setKmeansKDraft] = useState(initialK);
  const [kmeansKError, setKmeansKError] = useState("");
  const [agglomerativeKDraft, setAgglomerativeKDraft] = useState(initialK);
  const [aggloKError, setAggloKError] = useState("");
  const [epsDraft, setEpsDraft] = useState(
    String(typeof dbscanEps === "number" && dbscanEps > 0 ? dbscanEps : 0.65),
  );
  const [minPtsDraft, setMinPtsDraft] = useState("4");
  const [dbscanError, setDbscanError] = useState("");

  const [resultsByAlgo, setResultsByAlgo] = useState({
    KMeans: null,
    DBSCAN: null,
    Agglomerative: null,
  });

  const [activeAlgo, setActiveAlgo] = useState("KMeans");
  const [activeTab, setActiveTab] = useState("overview");
  const [scatterSubTab, setScatterSubTab] = useState("clusters");
  const [goToOpen, setGoToOpen] = useState(false);
  const goToRef = useRef(null);

  const [uploadPage, setUploadPage] = useState(1);
  const uploadPageSize = DEFAULT_PAGE_SIZE;

  const [clusterFilter, setClusterFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    return () => {
      if (prepTimerRef.current) clearTimeout(prepTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (goToRef.current && !goToRef.current.contains(e.target))
        setGoToOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function scrollToTabContent() {
    requestAnimationFrame(() => {
      tabContentRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  function handleSelectAnalyticsTab(tabId) {
    setActiveTab(tabId);
    if (tabId === "scatter") setScatterSubTab("clusters");
    scrollToTabContent();
  }

  function startCsvPreparation(modeLabel, onFinish) {
    if (prepTimerRef.current) clearTimeout(prepTimerRef.current);
    setPreparingCsv(modeLabel);
    prepTimerRef.current = setTimeout(() => {
      setPreparingCsv(null);
      onFinish();
    }, 750);
  }

  const sampleRows = useMemo(
    () => buildSampleRows(selectedFeatures, 300),
    [selectedFeatures],
  );

  const recommendedAvailable = useMemo(
    () => RECOMMENDED_COLUMNS.filter((col) => availableFeatures.includes(col)),
    [availableFeatures],
  );

  function resetAllResults() {
    setResultsByAlgo({ KMeans: null, DBSCAN: null, Agglomerative: null });
    setAlgoStatusByName({
      KMeans: "idle",
      DBSCAN: "idle",
      Agglomerative: "idle",
    });
    setAlgoErrorByName({ KMeans: "", DBSCAN: "", Agglomerative: "" });
  }

  function handleDownloadSample() {
    if (!selectedFeatures.length) {
      setErrorMsg(
        "Select at least one column before downloading a sample CSV.",
      );
      return;
    }
    setErrorMsg("");
    downloadBlob(
      toCsv(selectedFeatures, sampleRows),
      "sample_300_customers.csv",
    );
  }

  function handleTrySample() {
    if (!selectedFeatures.length) {
      setErrorMsg("Select at least one column first.");
      return;
    }
    setErrorMsg("");
    startCsvPreparation("Generating 300 sample records", () => {
      setFileName("sample_300_customers.csv");
      setRows(sampleRows);
      setUploadPage(1);
      resetAllResults();
      setStep("upload");
    });
  }

  async function processUploadedCsvFile(file) {
    setErrorMsg("");
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setErrorMsg("Invalid file extension. Please upload a .csv file.");
      return;
    }

    const text = await file.text();
    const check = parseExactCsv(text, selectedFeatures);
    if (!check.ok) {
      if (check.mismatch) {
        setColumnMismatchPopup({
          selectedCols: [...selectedFeatures],
          missing: check.missing || [],
          extra: check.extra || [],
        });
      } else {
        setErrorMsg(check.error);
      }
      return;
    }

    setColumnMismatchPopup(null);
    startCsvPreparation(`Validating "${file.name}"`, () => {
      setFileName(file.name);
      setRows(check.rows);
      setUploadPage(1);
      resetAllResults();
      setStep("upload");
    });
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setErrorMsg("");
    if (!file) return;
    if (rows.length > 0) {
      setConfirmDeleteOpen(true);
      return;
    }
    await processUploadedCsvFile(file);
  }

  async function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    setErrorMsg("");
    if (!file) return;
    if (rows.length > 0) {
      setConfirmDeleteOpen(true);
      return;
    }
    await processUploadedCsvFile(file);
  }

  async function handleMismatchFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await processUploadedCsvFile(file);
  }

  function confirmDeleteCsv() {
    setRows([]);
    setFileName("");
    setUploadPage(1);
    resetAllResults();
    setConfirmDeleteOpen(false);
    setErrorMsg("");
  }

  async function executeAlgorithm(algoName, params, navigateToAnalytics) {
    if (rows.length < 4) {
      setErrorMsg("Upload a valid CSV dataset with at least 4 records first.");
      return;
    }

    setErrorMsg("");
    setRunningAlgo(algoName);
    setActiveStageIdx(0);
    setProgressPct(18);
    setAlgoStatusByName((prev) => ({ ...prev, [algoName]: "running" }));
    setAlgoErrorByName((prev) => ({ ...prev, [algoName]: "" }));

    const kVal =
      algoName === "Agglomerative" ? params.agglomerativeK : params.kmeansK;

    try {
      setActiveStageIdx(1);
      setProgressPct(52);

      const strictRows = rows.map((r) => {
        const clean = {};
        for (const c of selectedFeatures) clean[c] = r[c];
        return clean;
      });

      const res = await fetch(`${apiBase}/batch-analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selected_features: selectedFeatures,
          rows: strictRows,
          strict_columns: true,
          algorithm: algoName,
          n_clusters: Number(kVal),
          dbscan_eps: Number(params.eps),
          dbscan_min_samples: Number(params.minPts),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const d = data.detail;
        throw new Error(
          Array.isArray(d)
            ? d.map((e) => e.msg).join("; ")
            : d || `${algoName} clustering failed.`,
        );
      }

      setActiveStageIdx(2);
      setProgressPct(88);

      const modelSummary = (data.models || []).find(
        (m) => m.model === algoName,
      );
      const modelAnalytics = data.analytics_by_model?.[algoName] || null;
      if (!modelAnalytics) {
        throw new Error(
          `Backend did not return analytics payload for ${algoName}.`,
        );
      }

      setResultsByAlgo((prev) => ({
        ...prev,
        [algoName]: {
          rows_analyzed: data.rows_analyzed ?? rows.length,
          k_curve: data.k_curve || [],
          summary: modelSummary,
          analytics: modelAnalytics,
          params: { ...params },
        },
      }));

      setProgressPct(100);
      setAlgoStatusByName((prev) => ({ ...prev, [algoName]: "success" }));
      if (onCompleted) onCompleted();

      setActiveAlgo(algoName);
      setClusterFilter("ALL");
      setPage(1);
      if (navigateToAnalytics) {
        setActiveTab("overview");
        setScatterSubTab("clusters");
        setStep("analytics");
      }
    } catch (err) {
      const msg = err.message || `Failed to run ${algoName}.`;
      setAlgoStatusByName((prev) => ({ ...prev, [algoName]: "error" }));
      setAlgoErrorByName((prev) => ({ ...prev, [algoName]: msg }));
      setErrorMsg(msg);
      if (navigateToAnalytics) {
        setActiveAlgo(algoName);
        setStep("analytics");
      }
    } finally {
      setRunningAlgo(null);
    }
  }

  function validateParamsForAlgo(algoName) {
    const kCheck = validateKInput(kmeansKDraft, rows.length);
    const aggCheck = validateKInput(agglomerativeKDraft, rows.length);
    const epsCheck = validateEpsInput(epsDraft);
    const minCheck = validateMinPtsInput(minPtsDraft, rows.length);

    if (algoName === "KMeans" && !kCheck.valid) {
      setKmeansKError(kCheck.message);
      return null;
    }
    if (algoName === "Agglomerative" && !aggCheck.valid) {
      setAggloKError(aggCheck.message);
      return null;
    }
    if (algoName === "DBSCAN" && (!epsCheck.valid || !minCheck.valid)) {
      setDbscanError(!epsCheck.valid ? epsCheck.message : minCheck.message);
      return null;
    }

    setKmeansKError("");
    setAggloKError("");
    setDbscanError("");

    return {
      kmeansK: kCheck.valid ? kCheck.value : 5,
      agglomerativeK: aggCheck.valid ? aggCheck.value : 5,
      eps: epsCheck.valid ? epsCheck.value : 0.65,
      minPts: minCheck.valid ? minCheck.value : 4,
    };
  }

  function handleRunModel(algoName, navigateToAnalytics = true) {
    const validated = validateParamsForAlgo(algoName);
    if (!validated) return;
    if (algoName === "KMeans" && onChangeClusters)
      onChangeClusters(validated.kmeansK);
    if (algoName === "Agglomerative" && onChangeClusters)
      onChangeClusters(validated.agglomerativeK);
    if (algoName === "DBSCAN" && onChangeEps) onChangeEps(validated.eps);
    executeAlgorithm(algoName, validated, navigateToAnalytics);
  }

  function handleGoToModel(targetAlgo) {
    setGoToOpen(false);
    setHoveredGoToAlgo(null);
    setActiveAlgo(targetAlgo);
    setClusterFilter("ALL");
    setPage(1);
    setActiveTab("overview");
    setScatterSubTab("clusters");
    setStep("analytics");

    if (!resultsByAlgo[targetAlgo]) {
      const validated = validateParamsForAlgo(targetAlgo) || {
        kmeansK: 5,
        agglomerativeK: 5,
        eps: 0.65,
        minPts: 4,
      };
      executeAlgorithm(targetAlgo, validated, true);
    }
  }

  const uploadTotalPages = Math.max(1, Math.ceil(rows.length / uploadPageSize));
  const safeUploadPage = Math.min(uploadPage, uploadTotalPages);
  const uploadStartIdx = (safeUploadPage - 1) * uploadPageSize;
  const uploadEndIdx = Math.min(uploadStartIdx + uploadPageSize, rows.length);
  const uploadPagedRows = rows.slice(uploadStartIdx, uploadEndIdx);
  const uploadPageNumbers = useMemo(
    () => buildPageNumbers(safeUploadPage, uploadTotalPages),
    [safeUploadPage, uploadTotalPages],
  );

  const activeResult = resultsByAlgo[activeAlgo];
  const currentDetails = activeResult?.analytics || null;
  const allAssignments = currentDetails?.customer_assignments || [];

  const analyticsTabs = useMemo(
    () => buildAnalyticsTabs(activeAlgo),
    [activeAlgo],
  );

  const clusterIds = useMemo(
    () => (currentDetails?.cluster_distribution || []).map((x) => x.cluster),
    [currentDetails],
  );

  const filteredRecords = useMemo(() => {
    const byCluster =
      clusterFilter === "ALL"
        ? allAssignments
        : allAssignments.filter(
            (r) => String(r.Assigned_Cluster) === String(clusterFilter),
          );

    const q = searchQuery.trim().toLowerCase();
    const bySearch = !q
      ? byCluster
      : byCluster.filter((r) =>
          Object.values(r).some((v) => String(v).toLowerCase().includes(q)),
        );

    return [...bySearch].sort((a, b) => {
      const av = Number(a.Assigned_Cluster);
      const bv = Number(b.Assigned_Cluster);
      if (!Number.isNaN(av) && !Number.isNaN(bv))
        return sortAsc ? av - bv : bv - av;
      return sortAsc
        ? String(a.Assigned_Cluster).localeCompare(String(b.Assigned_Cluster))
        : String(b.Assigned_Cluster).localeCompare(String(a.Assigned_Cluster));
    });
  }, [allAssignments, clusterFilter, searchQuery, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const recordStartIdx = (safePage - 1) * pageSize;
  const recordEndIdx = Math.min(
    recordStartIdx + pageSize,
    filteredRecords.length,
  );
  const pagedRecords = filteredRecords.slice(recordStartIdx, recordEndIdx);
  const recordPageNumbers = useMemo(
    () => buildPageNumbers(safePage, totalPages),
    [safePage, totalPages],
  );

  function exportFullDatasetCsv() {
    if (!filteredRecords.length) return;
    const cols = Object.keys(filteredRecords[0]);
    downloadBlob(
      toCsv(cols, filteredRecords),
      `${activeAlgo.toLowerCase()}_customer_segments.csv`,
    );
  }

  const hasValidCsv = rows.length >= 4;
  const meta = MODEL_META[activeAlgo] || MODEL_META.KMeans;
  const otherModels = MODEL_ORDER.filter((name) => name !== activeAlgo);
  const isActiveAlgoRunning = runningAlgo === activeAlgo;
  const activeAlgoError = algoErrorByName[activeAlgo] || "";
  const accentColor = meta.accent;
  const noiseRed = NOISE_COLOR_LIGHT;

  const steps = [
    { id: "columns", label: "1. Select Columns", disabled: false },
    { id: "upload", label: "2. Upload CSV", disabled: false },
    { id: "models", label: "3. Algorithms", disabled: !hasValidCsv },
    {
      id: "analytics",
      label: `4. ${meta.analyticsTitle}`,
      disabled:
        !hasValidCsv ||
        (!activeResult && !isActiveAlgoRunning && !activeAlgoError),
    },
  ];
  const currentStepIdx = steps.findIndex((s) => s.id === step);

  return (
    <div
      style={{ color: T.text, backgroundColor: "transparent" }}
      data-theme="light"
      className="cg-root"
    >
      <div className="mx-auto min-w-0 max-w-[1440px] space-y-6">
        <style>{GLOBAL_CSS}</style>

        {preparingCsv && (
          <CsvPrepOverlay columns={selectedFeatures} modeLabel={preparingCsv} />
        )}

        {runningAlgo && (
          <ExecutionOverlay
            title={`${MODEL_META[runningAlgo]?.analyticsTitle || runningAlgo} — Computing Segments`}
            subtitle={`Processing ${rows.length} customer records across ${selectedFeatures.length} selected features.`}
            steps={MODEL_META[runningAlgo]?.steps || meta.steps}
            activeStageIdx={activeStageIdx}
            accentColor={MODEL_META[runningAlgo]?.accent || T.brand}
          />
        )}

        {recommendationsPopupOpen && (
          <Modal
            label="Column Selection Recommendations"
            onClose={() => setRecommendationsPopupOpen(false)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Chip bg={T.brandSoft} color={T.brand}>
                  <Lightbulb className="h-3.5 w-3.5" />
                  Feature Guide
                </Chip>
                <h2
                  style={{ color: T.ink }}
                  className="mt-2.5 text-lg font-extrabold tracking-tight"
                >
                  Recommendations for Selecting Columns
                </h2>
                <p style={{ color: T.muted }} className="mt-1 text-xs">
                  Guiding tips to pick features that produce clean customer
                  segments.
                </p>
              </div>
              <CloseBtn
                onClick={() => setRecommendationsPopupOpen(false)}
                label="Close recommendations popup"
              />
            </div>

            <ul
              style={{
                backgroundColor: T.subtle,
                borderColor: T.border,
                color: T.text,
              }}
              className="space-y-2.5 rounded-2xl border p-4 text-xs leading-relaxed"
            >
              {[
                <>
                  Start with <strong style={{ color: T.ink }}>Age</strong>,{" "}
                  <strong style={{ color: T.ink }}>Annual Income (k$)</strong>,
                  and{" "}
                  <strong style={{ color: T.ink }}>
                    Spending Score (1-100)
                  </strong>{" "}
                  for strong behavioral separation.
                </>,
                <>
                  Add <strong style={{ color: T.ink }}>Gender</strong> or
                  tier/ratio columns when you want demographic or spending-rate
                  insights.
                </>,
                <>
                  Your uploaded CSV header must match the exact columns you
                  select here.
                </>,
              ].map((content, i) => (
                <li key={i} className="flex gap-2.5">
                  <span
                    style={{ backgroundColor: T.brandSoft, color: T.brand }}
                    className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full"
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  <span>{content}</span>
                </li>
              ))}
            </ul>

            {recommendedAvailable.length > 0 && (
              <div className="space-y-2">
                <div
                  style={{ color: T.muted }}
                  className="text-[11.5px] font-bold"
                >
                  Quick-pick recommended columns
                </div>
                <div className="flex flex-wrap gap-2">
                  {recommendedAvailable.map((col) => {
                    const active = selectedFeatures.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => {
                          setErrorMsg("");
                          resetAllResults();
                          onToggleFeature(col);
                        }}
                        style={{
                          backgroundColor: active ? T.successSoft : T.card,
                          borderColor: active ? T.successLine : T.border,
                          color: T.ink,
                        }}
                        className="cg-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold"
                      >
                        <span>{col}</span>
                        <span style={{ color: active ? T.success : T.brand }}>
                          {active ? "✓ Selected" : "+ Add"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <Btn
                variant="primary"
                onClick={() => setRecommendationsPopupOpen(false)}
              >
                Close
              </Btn>
            </div>
          </Modal>
        )}

        <input
          ref={mismatchFileInputRef}
          type="file"
          accept=".csv"
          onChange={handleMismatchFileChange}
          className="hidden"
        />

        {columnMismatchPopup && (
          <Modal
            label="CSV Column Mismatch"
            maxW="max-w-xl"
            onClose={() => setColumnMismatchPopup(null)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Chip bg="#FFE4E9" color="#BE123C">
                  Schema Mismatch
                </Chip>
                <h2
                  style={{ color: T.ink }}
                  className="mt-2.5 text-lg font-extrabold tracking-tight"
                >
                  CSV Columns Do Not Match Selected Columns
                </h2>
              </div>
              <CloseBtn
                onClick={() => setColumnMismatchPopup(null)}
                label="Close"
              />
            </div>
            <p
              style={{ color: T.muted }}
              className="text-xs font-medium leading-relaxed"
            >
              Your CSV must match your selected columns:{" "}
              <strong style={{ color: T.ink }}>
                {columnMismatchPopup.selectedCols.join(", ")}
              </strong>
              .
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                [
                  "Missing from your CSV",
                  columnMismatchPopup.missing,
                  "#E11D48",
                  "#FFF4F6",
                ],
                [
                  "Not selected (extra in CSV)",
                  columnMismatchPopup.extra,
                  "#D97706",
                  "#FFFAEB",
                ],
              ].map(([label, cols, c, bg]) => (
                <div
                  key={label}
                  style={{ backgroundColor: bg, borderColor: `${c}33` }}
                  className="space-y-2 rounded-2xl border p-3.5"
                >
                  <div style={{ color: c }} className="text-xs font-extrabold">
                    {label} ({cols.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cols.length ? (
                      cols.map((col) => (
                        <span
                          key={col}
                          style={{
                            backgroundColor: "#FFFFFF",
                            borderColor: `${c}55`,
                            color: c,
                          }}
                          className="rounded-lg border px-2.5 py-0.5 text-xs font-bold"
                        >
                          {col}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: T.muted }} className="text-xs">
                        None
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Btn onClick={() => setColumnMismatchPopup(null)}>Cancel</Btn>
              <Btn
                variant="soft"
                onClick={() => mismatchFileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Choose Another File</span>
              </Btn>
              <Btn
                variant="primary"
                onClick={() => {
                  setColumnMismatchPopup(null);
                  setStep("columns");
                }}
              >
                Select Columns
              </Btn>
            </div>
          </Modal>
        )}

        {confirmDeleteOpen && (
          <Modal
            label="Replace Loaded CSV"
            maxW="max-w-md"
            onClose={() => setConfirmDeleteOpen(false)}
          >
            <div className="flex items-start gap-3.5">
              <span
                style={{ backgroundColor: "#FFF1E8", color: "#C2410C" }}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
              >
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <Chip bg="#FEF3C7" color="#92400E">
                  Dataset Action
                </Chip>
                <h2
                  style={{ color: T.ink }}
                  className="mt-2 text-lg font-extrabold tracking-tight"
                >
                  Replace Loaded CSV?
                </h2>
                <p
                  style={{ color: T.muted }}
                  className="mt-1 text-xs font-medium leading-relaxed"
                >
                  <strong style={{ color: T.ink }}>
                    {fileName || "Current dataset"}
                  </strong>{" "}
                  is active. Remove it before uploading a different file.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <Btn onClick={() => setConfirmDeleteOpen(false)}>Cancel</Btn>
              <Btn variant="danger" onClick={confirmDeleteCsv}>
                Delete CSV
              </Btn>
            </div>
          </Modal>
        )}

        <header
          style={{
            borderColor: T.border,
            backgroundColor: T.card,
            backgroundImage:
              "radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.14), transparent 55%), radial-gradient(ellipse at 100% 0%, rgba(14,165,233,.11), transparent 50%), radial-gradient(ellipse at 60% 130%, rgba(244,114,182,.09), transparent 55%)",
          }}
          className="cg-panel overflow-hidden rounded-3xl border px-5 py-6 sm:px-8 sm:py-7"
        >
          <h1
            style={{ color: T.ink }}
            className="text-2xl font-extrabold tracking-tight sm:text-[30px] sm:leading-tight"
          >
            Customer Segmentation & Batch Scoring
          </h1>
          <p
            style={{ color: T.muted }}
            className="mt-2 max-w-2xl text-sm leading-relaxed"
          >
            Select columns, upload dataset records, and run K-Means, DBSCAN, or
            Agglomerative clustering.
          </p>

          <nav
            aria-label="Workflow steps"
            className="mt-5 flex flex-wrap items-center gap-1.5"
          >
            {steps.map((st, idx) => {
              const isCurrent = step === st.id;
              const isPassed = idx < currentStepIdx;
              return (
                <div key={st.id} className="flex items-center gap-1.5">
                  {idx > 0 && (
                    <ChevronRight
                      style={{ color: T.axis }}
                      className="hidden h-4 w-4 sm:block"
                    />
                  )}
                  <button
                    type="button"
                    disabled={st.disabled}
                    onClick={() => {
                      if (st.id === "upload" && !selectedFeatures.length) {
                        setErrorMsg("Select at least one column first.");
                        return;
                      }
                      setErrorMsg("");
                      if (st.id === "upload" && step === "columns") {
                        startCsvPreparation(
                          "Preparing CSV upload view for selected columns",
                          () => setStep("upload"),
                        );
                      } else {
                        setStep(st.id);
                      }
                    }}
                    style={
                      isCurrent
                        ? {
                            background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                            borderColor: "transparent",
                            color: "#FFFFFF",
                            boxShadow: "0 10px 22px -12px rgba(79,70,229,.85)",
                          }
                        : isPassed
                          ? {
                              backgroundColor: T.successSoft,
                              borderColor: T.successLine,
                              color: "#065F46",
                            }
                          : {
                              backgroundColor: "rgba(255,255,255,.85)",
                              borderColor: T.border,
                              color: T.ink,
                            }
                    }
                    className="cg-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
                  >
                    {isPassed && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {st.label}
                  </button>
                </div>
              );
            })}
          </nav>
        </header>

        <AlertBanner message={errorMsg} onClose={() => setErrorMsg("")} />

        {step === "columns" && (
          <Panel className="cg-fade space-y-5 p-5 sm:p-6">
            <SectionHead
              icon={Sliders}
              title="Select Columns Based on Your Dataset"
              sub="Choose the columns included in your CSV file. Sample data generates 300 records across your selected columns."
            >
              <div className="flex items-center gap-2.5">
                <Btn
                  variant="soft"
                  onClick={() => setRecommendationsPopupOpen(true)}
                  className="py-2"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Show Recommendations</span>
                </Btn>
                <Chip bg={T.brand} color="#FFFFFF" className="tabular-nums">
                  {selectedFeatures.length} selected
                </Chip>
              </div>
            </SectionHead>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {availableFeatures.map((col) => {
                const active = selectedFeatures.includes(col);
                return (
                  <button
                    key={col}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setErrorMsg("");
                      resetAllResults();
                      onToggleFeature(col);
                    }}
                    style={{
                      borderColor: active ? T.brandLine : T.border,
                      backgroundColor: active ? "#F6F5FF" : T.card,
                      boxShadow: active
                        ? "0 14px 28px -22px rgba(79,70,229,.8)"
                        : "0 1px 2px rgba(16,26,58,.04)",
                    }}
                    className="cg-lift group cursor-pointer rounded-2xl border p-4 text-left"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm font-bold">
                      <span style={{ color: T.ink }}>{col}</span>
                      <span
                        style={
                          active
                            ? {
                                background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                                color: "#FFFFFF",
                              }
                            : { backgroundColor: T.subtle2, color: T.ink }
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition"
                      >
                        {active ? (
                          <Check className="h-3 w-3" strokeWidth={3} />
                        ) : (
                          <Plus className="h-3 w-3" strokeWidth={3} />
                        )}
                        {active ? "Selected" : "Add"}
                      </span>
                    </div>
                    {featureDescriptions[col] && (
                      <p
                        style={{ color: T.muted }}
                        className="mt-1.5 text-xs leading-relaxed"
                      >
                        {featureDescriptions[col]}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              style={{ borderColor: T.border }}
              className="flex flex-wrap gap-3 border-t pt-5"
            >
              <Btn onClick={handleDownloadSample}>
                <Download className="h-4 w-4" />
                Download Sample CSV
              </Btn>
              <Btn variant="soft" onClick={handleTrySample}>
                <Sparkles className="h-4 w-4" />
                Try Sample CSV
              </Btn>
              <Btn
                variant="primary"
                className="px-5"
                onClick={() => {
                  if (!selectedFeatures.length) {
                    setErrorMsg("Select at least one column first.");
                    return;
                  }
                  setErrorMsg("");
                  startCsvPreparation(
                    "Preparing CSV format based on your selected features",
                    () => setStep("upload"),
                  );
                }}
              >
                Proceed to CSV Upload
                <ArrowRight className="h-4 w-4" />
              </Btn>
            </div>
          </Panel>
        )}

        {step === "upload" && (
          <Panel className="cg-fade space-y-5 p-5 sm:p-6">
            <SectionHead
              icon={Upload}
              title="Upload Dataset CSV"
              sub={
                <>
                  CSV format prepared for your selected features:{" "}
                  <strong style={{ color: T.ink }}>
                    {selectedFeatures.join(", ")}
                  </strong>
                </>
              }
            >
              <Btn onClick={() => setStep("columns")}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Columns
              </Btn>
            </SectionHead>

            {rows.length > 0 ? (
              <div
                style={{
                  backgroundColor: T.successSoft,
                  borderColor: T.successLine,
                }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    style={{ backgroundColor: "#FFFFFF", color: T.success }}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
                  >
                    <FileSpreadsheet className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div
                      style={{ color: "#065F46" }}
                      className="truncate text-sm font-extrabold"
                    >
                      {fileName || "Uploaded Dataset"}
                    </div>
                    <div
                      style={{ color: "#047857" }}
                      className="text-xs font-semibold tabular-nums"
                    >
                      {rows.length} records · {selectedFeatures.length} columns
                    </div>
                  </div>
                </div>
                <Btn
                  variant="danger"
                  onClick={() => setConfirmDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete CSV ({fileName || "Uploaded Dataset"})
                </Btn>
              </div>
            ) : (
              <label
                data-over={dragOver}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{
                  borderColor: T.borderStrong,
                  backgroundColor: T.subtle,
                }}
                className="cg-drop flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-10 text-center"
              >
                <span
                  style={{
                    background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                    color: "#FFFFFF",
                  }}
                  className="grid h-14 w-14 place-items-center rounded-2xl shadow-[0_14px_28px_-14px_rgba(79,70,229,.9)]"
                >
                  <Upload className="h-6 w-6" />
                </span>
                <span
                  style={{
                    background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                  }}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
                >
                  <Upload className="h-4 w-4" />
                  <span>Choose CSV File</span>
                </span>
                <span
                  style={{ color: T.muted }}
                  className="text-xs font-medium"
                >
                  .csv
                </span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}

            {hasValidCsv && (
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div style={{ color: T.ink }} className="font-bold">
                    Showing {uploadStartIdx + 1}–{uploadEndIdx} of {rows.length}{" "}
                    records
                    {fileName ? ` (${fileName})` : ""}
                  </div>
                  <Chip bg={T.subtle2} color={T.muted} className="tabular-nums">
                    Page {safeUploadPage} of {uploadTotalPages} (
                    {uploadPageSize} rows/page)
                  </Chip>
                </div>

                <TableShell>
                  <thead>
                    <tr>
                      <Th>#</Th>
                      {selectedFeatures.map((col) => (
                        <Th key={col}>{col}</Th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {uploadPagedRows.map((r, idx) => {
                      const rowNumber = uploadStartIdx + idx + 1;
                      return (
                        <tr
                          key={rowNumber}
                          style={{
                            backgroundColor: idx % 2 === 1 ? T.subtle : T.card,
                            borderColor: T.grid,
                            color: T.text,
                          }}
                          className="cg-row border-b"
                        >
                          <td
                            style={{ color: T.muted }}
                            className="whitespace-nowrap px-3.5 py-2.5 font-bold tabular-nums"
                          >
                            {rowNumber}
                          </td>
                          {selectedFeatures.map((col) => {
                            const val = r[col];
                            const isNum = typeof val === "number";
                            return (
                              <td
                                key={col}
                                className={`whitespace-nowrap px-3.5 py-2.5 font-medium ${isNum ? "text-right tabular-nums" : "text-left"}`}
                              >
                                {String(val)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </TableShell>

                <Pagination
                  page={safeUploadPage}
                  totalPages={uploadTotalPages}
                  numbers={uploadPageNumbers}
                  onPage={setUploadPage}
                  info={`Showing ${uploadStartIdx + 1}–${uploadEndIdx} of ${rows.length} records • Page ${safeUploadPage} of ${uploadTotalPages}`}
                />

                <div className="pt-2">
                  <Btn
                    variant="primary"
                    className="px-5"
                    onClick={() => setStep("models")}
                  >
                    Choose Clustering Algorithm
                    <ArrowRight className="h-4 w-4" />
                  </Btn>
                </div>
              </div>
            )}
          </Panel>
        )}

        {step === "models" && hasValidCsv && (
          <Panel className="cg-fade space-y-5 p-5 sm:p-6">
            <SectionHead
              icon={GitBranch}
              title="Select Clustering Algorithm"
              sub={
                <>
                  <span>
                    Loaded{" "}
                    <strong style={{ color: T.ink }}>{rows.length}</strong>{" "}
                    records across{" "}
                    <strong style={{ color: T.ink }}>
                      {selectedFeatures.length}
                    </strong>{" "}
                    columns. Choose a model card to configure and run.
                  </span>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span>Each algorithm uses distinct parameters.</span>
                    <Btn
                      variant="soft"
                      className="px-3 py-1.5"
                      onClick={() => {
                        if (resultsByAlgo[activeAlgo]) {
                          setActiveTab("config");
                          setStep("analytics");
                        } else {
                          handleRunModel(activeAlgo, true);
                        }
                      }}
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Inspect or update Model Configuration</span>
                    </Btn>
                  </div>
                </>
              }
            >
              <Btn onClick={() => setStep("upload")}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to CSV
              </Btn>
            </SectionHead>

            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
              {Object.values(MODEL_META).map((m) => {
                const Icon = m.icon;
                const isSelected = activeAlgo === m.name;
                const isRunning = runningAlgo === m.name;
                const status = algoStatusByName[m.name] || "idle";
                const cardErr = algoErrorByName[m.name] || "";
                const savedRun = resultsByAlgo[m.name]?.summary;
                const cardAccent = m.accent;

                return (
                  <div
                    key={m.name}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => setActiveAlgo(m.name)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveAlgo(m.name);
                      }
                    }}
                    style={{
                      borderColor: isSelected ? cardAccent : T.border,
                      backgroundColor: isSelected ? `${cardAccent}08` : T.card,
                      boxShadow: isSelected
                        ? `0 0 0 3px ${cardAccent}1F, 0 22px 40px -28px ${cardAccent}`
                        : "0 1px 2px rgba(16,26,58,.04)",
                    }}
                    className="cg-lift flex cursor-pointer flex-col justify-between gap-4 rounded-3xl border p-5"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-3">
                          <div
                            style={{
                              background: isSelected
                                ? `linear-gradient(135deg, ${cardAccent}, ${cardAccent}CC)`
                                : m.soft,
                              color: isSelected ? "#FFFFFF" : cardAccent,
                            }}
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl transition"
                          >
                            <Icon className="h-[18px] w-[18px]" />
                          </div>
                          <div className="min-w-0">
                            <div
                              style={{ color: cardAccent }}
                              className="text-[11.5px] font-bold"
                            >
                              {m.category}
                            </div>
                            <h3
                              style={{ color: T.ink }}
                              className="mt-0.5 text-sm font-extrabold"
                            >
                              {m.title}
                            </h3>
                          </div>
                        </div>
                        <Chip
                          bg={isSelected ? cardAccent : T.subtle2}
                          color={isSelected ? "#FFFFFF" : T.muted}
                          className="shrink-0"
                        >
                          {isSelected && (
                            <Check className="h-3 w-3" strokeWidth={3} />
                          )}
                          {isSelected ? "Selected" : "Unselected"}
                        </Chip>
                      </div>

                      <p
                        style={{ color: T.muted }}
                        className="text-xs leading-relaxed"
                      >
                        {m.description}
                      </p>

                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          backgroundColor: T.subtle,
                          borderColor: T.border,
                        }}
                        className="space-y-2 rounded-2xl border p-3"
                      >
                        {m.name === "KMeans" && (
                          <div>
                            <TextField
                              id="card-kmeans-k"
                              label="Clusters (K: integer 2–10)"
                              inputMode="numeric"
                              value={kmeansKDraft}
                              onChange={(e) => {
                                setKmeansKDraft(e.target.value);
                                if (kmeansKError) setKmeansKError("");
                              }}
                              onBlur={() => {
                                const check = validateKInput(
                                  kmeansKDraft,
                                  rows.length,
                                );
                                setKmeansKError(
                                  check.valid ? "" : check.message,
                                );
                              }}
                            />
                            <AlertBanner
                              message={kmeansKError}
                              onClose={() => setKmeansKError("")}
                            />
                          </div>
                        )}

                        {m.name === "DBSCAN" && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2.5">
                              <TextField
                                id="card-dbscan-eps"
                                label="eps (> 0)"
                                inputMode="decimal"
                                value={epsDraft}
                                onChange={(e) => {
                                  setEpsDraft(e.target.value);
                                  if (dbscanError) setDbscanError("");
                                }}
                                onBlur={() => {
                                  const check = validateEpsInput(epsDraft);
                                  if (!check.valid)
                                    setDbscanError(check.message);
                                }}
                              />
                              <TextField
                                id="card-dbscan-minpts"
                                label="min_pts (≥ 1)"
                                inputMode="numeric"
                                value={minPtsDraft}
                                onChange={(e) => {
                                  setMinPtsDraft(e.target.value);
                                  if (dbscanError) setDbscanError("");
                                }}
                                onBlur={() => {
                                  const check = validateMinPtsInput(
                                    minPtsDraft,
                                    rows.length,
                                  );
                                  if (!check.valid)
                                    setDbscanError(check.message);
                                }}
                              />
                            </div>
                            <AlertBanner
                              message={dbscanError}
                              onClose={() => setDbscanError("")}
                            />
                          </div>
                        )}

                        {m.name === "Agglomerative" && (
                          <div>
                            <TextField
                              id="card-agglo-k"
                              label="Target Clusters (K: integer 2–10)"
                              inputMode="numeric"
                              value={agglomerativeKDraft}
                              onChange={(e) => {
                                setAgglomerativeKDraft(e.target.value);
                                if (aggloKError) setAggloKError("");
                              }}
                              onBlur={() => {
                                const check = validateKInput(
                                  agglomerativeKDraft,
                                  rows.length,
                                );
                                setAggloKError(
                                  check.valid ? "" : check.message,
                                );
                              }}
                            />
                            <AlertBanner
                              message={aggloKError}
                              onClose={() => setAggloKError("")}
                            />
                          </div>
                        )}
                      </div>

                      {!isRunning && status === "success" && savedRun && (
                        <div
                          style={{
                            backgroundColor: T.successSoft,
                            borderColor: T.successLine,
                            color: "#065F46",
                          }}
                          className="cg-pop flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Ready ({savedRun.clusters_found} clusters)
                          </span>
                          <span className="tabular-nums">
                            Sil: {savedRun.silhouette_score ?? "N/A"}
                          </span>
                        </div>
                      )}

                      {!isRunning && status === "error" && cardErr && (
                        <AlertBanner
                          message={cardErr}
                          onClose={() =>
                            setAlgoErrorByName((prev) => ({
                              ...prev,
                              [m.name]: "",
                            }))
                          }
                        />
                      )}
                    </div>

                    <div onClick={(e) => e.stopPropagation()} className="pt-1">
                      <Btn
                        variant={isSelected ? "accent" : "secondary"}
                        accent={cardAccent}
                        disabled={Boolean(runningAlgo)}
                        className="w-full py-3"
                        onClick={() => {
                          setActiveAlgo(m.name);
                          handleRunModel(m.name, true);
                        }}
                      >
                        {isRunning ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                        {isRunning
                          ? `Running ${m.name}...`
                          : `Run ${m.name} Analytics`}
                      </Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {step === "analytics" && hasValidCsv && (
          <section className="min-w-0 space-y-5">
            {!isActiveAlgoRunning && !currentDetails && (
              <Panel className="cg-fade space-y-4 p-6">
                <SectionHead
                  icon={meta.icon}
                  accent={accentColor}
                  title={`${meta.analyticsTitle} Not Yet Computed`}
                  sub={
                    activeAlgoError ||
                    `Run ${meta.title} on your ${rows.length} records to view metrics, scatter plots, and customer segments.`
                  }
                />
                <div className="flex flex-wrap gap-3">
                  <Btn
                    variant="accent"
                    accent={accentColor}
                    onClick={() => handleRunModel(activeAlgo, true)}
                  >
                    <Play className="h-3.5 w-3.5" />
                    Run {activeAlgo} Now
                  </Btn>
                  <Btn onClick={() => setStep("models")}>
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Algorithms
                  </Btn>
                </div>
              </Panel>
            )}

            {currentDetails && activeResult && (
              <>
                <Panel
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                  style={{
                    backgroundImage: `radial-gradient(ellipse at 0% 0%, ${accentColor}14, transparent 55%)`,
                  }}
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${accentColor}, ${accentColor}CC)`,
                        color: "#FFFFFF",
                      }}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
                    >
                      <meta.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div
                        style={{ color: accentColor }}
                        className="text-[11.5px] font-bold tabular-nums"
                      >
                        {meta.category} • {activeResult.rows_analyzed} Records
                      </div>
                      <h2
                        style={{ color: T.ink }}
                        className="mt-0.5 text-lg font-extrabold tracking-tight"
                      >
                        {meta.analyticsTitle}
                      </h2>
                      <p
                        style={{ color: T.muted }}
                        className="mt-1 text-xs leading-relaxed"
                      >
                        {meta.interpretation}
                      </p>
                    </div>
                  </div>

                  <div ref={goToRef} className="relative shrink-0">
                    <Btn
                      variant="primary"
                      onClick={() => setGoToOpen((o) => !o)}
                      onMouseEnter={() => {
                        if (
                          typeof window !== "undefined" &&
                          window.innerWidth >= 768
                        )
                          setGoToOpen(true);
                      }}
                    >
                      <span>GO TO</span>
                      <ChevronDown
                        className="h-3.5 w-3.5 transition-transform duration-200"
                        style={{
                          transform: goToOpen ? "rotate(180deg)" : "none",
                        }}
                      />
                    </Btn>

                    {goToOpen && (
                      <div
                        role="menu"
                        onMouseLeave={() => {
                          setHoveredGoToAlgo(null);
                          if (
                            typeof window !== "undefined" &&
                            window.innerWidth >= 768
                          )
                            setGoToOpen(false);
                        }}
                        style={{
                          backgroundColor: T.card,
                          borderColor: T.border,
                          color: T.ink,
                        }}
                        className="cg-pop absolute left-0 z-30 mt-2 w-[calc(100vw-4rem)] max-w-xs space-y-1 rounded-2xl border p-1.5 shadow-[0_30px_60px_-24px_rgba(30,41,99,.45)] sm:left-auto sm:right-0 sm:w-72"
                      >
                        {otherModels.map((otherName) => {
                          const otherMeta = MODEL_META[otherName];
                          const OtherIcon = otherMeta.icon;
                          const dotCol = otherMeta.accent;
                          const isItemHovered = hoveredGoToAlgo === otherName;
                          return (
                            <button
                              key={otherName}
                              type="button"
                              role="menuitem"
                              onMouseEnter={() => setHoveredGoToAlgo(otherName)}
                              onMouseLeave={() => setHoveredGoToAlgo(null)}
                              onClick={() => handleGoToModel(otherName)}
                              style={{
                                backgroundColor: isItemHovered
                                  ? `${dotCol}10`
                                  : "transparent",
                                color: isItemHovered ? dotCol : T.ink,
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all duration-150"
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span
                                  style={{
                                    backgroundColor: isItemHovered
                                      ? dotCol
                                      : otherMeta.soft,
                                    color: isItemHovered ? "#FFFFFF" : dotCol,
                                  }}
                                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg transition"
                                >
                                  <OtherIcon className="h-3.5 w-3.5" />
                                </span>
                                <span className="truncate">
                                  Go to {otherMeta.analyticsTitle}
                                </span>
                              </span>
                              <ArrowRight
                                className="h-3.5 w-3.5 shrink-0 transition-transform duration-150"
                                style={{
                                  transform: isItemHovered
                                    ? "translateX(3px)"
                                    : "none",
                                  opacity: isItemHovered ? 1 : 0.4,
                                }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </Panel>

                <div
                  role="tablist"
                  aria-label={`${activeAlgo} analytics navigation`}
                  style={{ backgroundColor: T.card, borderColor: T.border }}
                  className="cg-panel sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-1.5"
                >
                  <div className="flex flex-wrap items-center gap-1">
                    {analyticsTabs.map((t) => {
                      const Icon = t.icon;
                      const isTabActive = activeTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={isTabActive}
                          onClick={() => handleSelectAnalyticsTab(t.id)}
                          style={
                            isTabActive
                              ? {
                                  background: `linear-gradient(135deg, ${accentColor}, ${accentColor}D6)`,
                                  color: "#FFFFFF",
                                  boxShadow: `0 8px 18px -10px ${accentColor}`,
                                }
                              : { color: T.text }
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 hover:bg-slate-100"
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "config"}
                    onClick={() => handleSelectAnalyticsTab("config")}
                    style={
                      activeTab === "config"
                        ? {
                            backgroundColor: T.ink,
                            borderColor: T.ink,
                            color: "#FFFFFF",
                          }
                        : {
                            backgroundColor: T.subtle,
                            borderColor: T.border,
                            color: T.ink,
                          }
                    }
                    className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-200"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Model Configuration</span>
                  </button>
                </div>

                <div
                  ref={tabContentRef}
                  key={`${activeAlgo}-${activeTab}-${scatterSubTab}`}
                  className="cg-tab-slide scroll-mt-24 space-y-5"
                >
                  {activeTab === "overview" && (
                    <OverviewPanel
                      algo={activeAlgo}
                      metrics={currentDetails.metrics || {}}
                      distribution={currentDetails.cluster_distribution || []}
                      total={activeResult.rows_analyzed}
                      params={currentDetails.params || {}}
                      features={selectedFeatures}
                      isDark={isDark}
                      accent={accentColor}
                      onOpen={(targetId) => handleSelectAnalyticsTab(targetId)}
                    />
                  )}

                  {activeTab === "scatter" && (
                    <Panel className="p-5 sm:p-6">
                      {scatterSubTab === "clusters" ? (
                        <InteractiveClusterScatter
                          title={`${activeAlgo} — Interactive Cluster Scatter`}
                          subtitle="Hover a legend row to highlight a cluster; click it to isolate. Switch to Point Explorer to inspect individual points."
                          mode="clusters"
                          onExplorePoints={() => setScatterSubTab("points")}
                          onBackToClusters={() => setScatterSubTab("clusters")}
                          points={currentDetails.scatter_points}
                          assignments={allAssignments}
                          selectedClusterFilter={clusterFilter}
                          onToggleClusterFilter={(val) => {
                            setClusterFilter(String(val));
                            setPage(1);
                          }}
                          isDark={isDark}
                        />
                      ) : (
                        <InteractiveClusterScatter
                          title={`${activeAlgo} — Point Explorer`}
                          subtitle="Hover a point to preview a customer; click to pin their details on the right."
                          mode="points"
                          onExplorePoints={() => setScatterSubTab("points")}
                          onBackToClusters={() => setScatterSubTab("clusters")}
                          points={currentDetails.scatter_points}
                          assignments={allAssignments}
                          selectedClusterFilter="ALL"
                          isDark={isDark}
                        />
                      )}
                    </Panel>
                  )}

                  {activeTab === "distribution" && (
                    <ClusterDistributionPanel
                      distribution={currentDetails.cluster_distribution || []}
                      total={activeResult.rows_analyzed}
                      isDark={isDark}
                    />
                  )}
                  {activeTab === "features" && (
                    <FeatureProfilesPanel
                      assignments={allAssignments}
                      selectedFeatures={selectedFeatures}
                      isDark={isDark}
                      accent={accentColor}
                    />
                  )}
                  {activeTab === "demographics" && (
                    <DemographicsPanel
                      assignments={allAssignments}
                      selectedFeatures={selectedFeatures}
                      isDark={isDark}
                      accent={accentColor}
                    />
                  )}

                  {activeTab === "analysis" && (
                    <div className="space-y-5">
                      {activeAlgo === "KMeans" && (
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                          <Panel className="p-5">
                            <MetricCurve
                              title="Elbow Method (WCSS vs. K)"
                              description="Within-cluster sum of squares decreases as K increases; look for where marginal drop slows."
                              xLabel="Number of Clusters (K)"
                              yLabel="WCSS"
                              series={(activeResult.k_curve || []).map(
                                (pt) => ({ x: pt.k, y: pt.wcss }),
                              )}
                              strokeColor="#4F46E5"
                              highlightX={activeResult.params?.kmeansK}
                            />
                          </Panel>
                          <Panel className="p-5">
                            <MetricCurve
                              title="Silhouette Score vs. K"
                              description="Measures cluster cohesion and separation across candidate cluster counts."
                              xLabel="Number of Clusters (K)"
                              yLabel="Silhouette Score"
                              series={(activeResult.k_curve || []).map(
                                (pt) => ({ x: pt.k, y: pt.silhouette }),
                              )}
                              strokeColor="#059669"
                              highlightX={activeResult.params?.kmeansK}
                            />
                          </Panel>
                        </div>
                      )}

                      {activeAlgo === "DBSCAN" && (
                        <div className="space-y-5">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {[
                              [
                                "Clustered records",
                                Math.max(
                                  0,
                                  activeResult.rows_analyzed -
                                    (currentDetails.metrics?.noise_points ?? 0),
                                ),
                                "#059669",
                                CheckCircle2,
                              ],
                              [
                                "Noise (-1)",
                                `${currentDetails.metrics?.noise_points ?? 0} · ${currentDetails.metrics?.noise_percentage ?? 0}%`,
                                noiseRed,
                                AlertCircle,
                              ],
                              [
                                "Parameters",
                                `eps ${activeResult.params?.eps} · min_pts ${activeResult.params?.minPts}`,
                                accentColor,
                                Sliders,
                              ],
                            ].map(([label, value, color, Icon], i) => (
                              <Panel
                                key={label}
                                style={{
                                  animation: `cgPop .35s ${i * 70}ms both`,
                                }}
                                className="cg-lift p-5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    style={{ color: T.muted }}
                                    className="text-xs font-bold"
                                  >
                                    {label}
                                  </span>
                                  <span
                                    style={{
                                      backgroundColor: `${color}14`,
                                      color,
                                    }}
                                    className="grid h-8 w-8 place-items-center rounded-xl"
                                  >
                                    <Icon className="h-4 w-4" />
                                  </span>
                                </div>
                                <div
                                  style={{ color }}
                                  className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums"
                                >
                                  {value}
                                </div>
                              </Panel>
                            ))}
                          </div>
                          <Panel className="p-5 sm:p-6">
                            <InteractiveClusterScatter
                              title="DBSCAN Noise (-1) Focus View"
                              subtitle="Noise (-1) points are emphasized in red above clustered records to highlight outlier density."
                              mode="clusters"
                              emphasizeNoise
                              points={currentDetails.scatter_points}
                              assignments={allAssignments}
                              selectedClusterFilter={clusterFilter}
                              onToggleClusterFilter={(val) => {
                                setClusterFilter(String(val));
                                setPage(1);
                              }}
                              isDark={isDark}
                            />
                          </Panel>
                        </div>
                      )}

                      {activeAlgo === "Agglomerative" && (
                        <Panel className="p-5">
                          <MetricCurve
                            title="Ward Linkage Silhouette Score Across K"
                            description="Compares segment separation when cutting the hierarchical Ward tree at each K."
                            xLabel="Target Clusters (K)"
                            yLabel="Silhouette Score"
                            series={(activeResult.k_curve || []).map((pt) => ({
                              x: pt.k,
                              y: pt.silhouette,
                            }))}
                            strokeColor="#7C3AED"
                            highlightX={activeResult.params?.agglomerativeK}
                          />
                        </Panel>
                      )}
                    </div>
                  )}

                  {activeTab === "config" && (
                    <Panel className="cg-fade space-y-5 p-5 sm:p-6">
                      <SectionHead
                        icon={Sliders}
                        accent={accentColor}
                        title={`${activeAlgo} Model Configuration`}
                        sub={`Update parameters for ${activeAlgo} and re-run on your loaded dataset.`}
                      />

                      {currentDetails.params && (
                        <div className="space-y-2">
                          <div
                            style={{ color: T.muted }}
                            className="text-[11.5px] font-bold"
                          >
                            Applied in this run (reported by scikit-learn)
                          </div>
                          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-5">
                            {Object.entries(currentDetails.params).map(
                              ([k, v]) => (
                                <div
                                  key={k}
                                  style={{
                                    backgroundColor: T.subtle,
                                    borderColor: T.border,
                                  }}
                                  className="rounded-2xl border px-3.5 py-2.5"
                                >
                                  <div
                                    style={{ color: T.muted }}
                                    className="truncate text-[10.5px] font-bold"
                                  >
                                    {k}
                                  </div>
                                  <div
                                    style={{ color: accentColor }}
                                    className="mt-0.5 truncate text-sm font-extrabold tabular-nums"
                                  >
                                    {String(v)}
                                  </div>
                                </div>
                              ),
                            )}
                          </div>
                        </div>
                      )}

                      <div
                        style={{ borderColor: T.border }}
                        className="border-t pt-5"
                      >
                        {activeAlgo === "KMeans" && (
                          <div className="max-w-md space-y-3">
                            <TextField
                              id="cfg-kmeans-k"
                              large
                              label="Number of Clusters (K: integer 2–10)"
                              inputMode="numeric"
                              value={kmeansKDraft}
                              onChange={(e) => {
                                setKmeansKDraft(e.target.value);
                                if (kmeansKError) setKmeansKError("");
                              }}
                              onBlur={() => {
                                const check = validateKInput(
                                  kmeansKDraft,
                                  rows.length,
                                );
                                setKmeansKError(
                                  check.valid ? "" : check.message,
                                );
                              }}
                            />
                            <AlertBanner
                              message={kmeansKError}
                              onClose={() => setKmeansKError("")}
                            />
                            <Btn
                              variant="accent"
                              accent={MODEL_META.KMeans.accent}
                              className="px-5"
                              onClick={() => handleRunModel("KMeans", true)}
                            >
                              Apply K-Means Settings
                            </Btn>
                          </div>
                        )}

                        {activeAlgo === "DBSCAN" && (
                          <div className="max-w-md space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <TextField
                                id="cfg-dbscan-eps"
                                large
                                label="Epsilon (eps > 0)"
                                inputMode="decimal"
                                value={epsDraft}
                                onChange={(e) => {
                                  setEpsDraft(e.target.value);
                                  if (dbscanError) setDbscanError("");
                                }}
                              />
                              <TextField
                                id="cfg-dbscan-minpts"
                                large
                                label="Minimum Samples (min_pts ≥ 1)"
                                inputMode="numeric"
                                value={minPtsDraft}
                                onChange={(e) => {
                                  setMinPtsDraft(e.target.value);
                                  if (dbscanError) setDbscanError("");
                                }}
                              />
                            </div>
                            <AlertBanner
                              message={dbscanError}
                              onClose={() => setDbscanError("")}
                            />
                            <Btn
                              variant="accent"
                              accent={MODEL_META.DBSCAN.accent}
                              className="px-5"
                              onClick={() => handleRunModel("DBSCAN", true)}
                            >
                              Apply DBSCAN Settings
                            </Btn>
                          </div>
                        )}

                        {activeAlgo === "Agglomerative" && (
                          <div className="max-w-md space-y-3">
                            <TextField
                              id="cfg-agglo-k"
                              large
                              label="Target Clusters (K: integer 2–10)"
                              inputMode="numeric"
                              value={agglomerativeKDraft}
                              onChange={(e) => {
                                setAgglomerativeKDraft(e.target.value);
                                if (aggloKError) setAggloKError("");
                              }}
                              onBlur={() => {
                                const check = validateKInput(
                                  agglomerativeKDraft,
                                  rows.length,
                                );
                                setAggloKError(
                                  check.valid ? "" : check.message,
                                );
                              }}
                            />
                            <AlertBanner
                              message={aggloKError}
                              onClose={() => setAggloKError("")}
                            />
                            <Btn
                              variant="accent"
                              accent={MODEL_META.Agglomerative.accent}
                              className="px-5"
                              onClick={() =>
                                handleRunModel("Agglomerative", true)
                              }
                            >
                              Apply Agglomerative Settings
                            </Btn>
                          </div>
                        )}
                      </div>
                    </Panel>
                  )}

                  {activeTab === "about" && (
                    <Panel className="space-y-6 p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="max-w-3xl">
                          <Chip bg={`${accentColor}14`} color={accentColor}>
                            {meta.category}
                          </Chip>
                          <h3
                            style={{ color: T.ink }}
                            className="mt-2.5 text-xl font-extrabold tracking-tight"
                          >
                            How {meta.title} Works
                          </h3>
                          <p
                            style={{ color: T.text }}
                            className="mt-1.5 text-xs font-medium leading-relaxed"
                          >
                            {meta.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          {meta.specs.map((sp) => (
                            <div
                              key={sp.label}
                              style={{
                                backgroundColor: T.subtle,
                                borderColor: T.border,
                              }}
                              className="rounded-2xl border px-3.5 py-2.5"
                            >
                              <div
                                style={{ color: T.muted }}
                                className="text-[10.5px] font-bold"
                              >
                                {sp.label}
                              </div>
                              <div
                                style={{ color: T.ink }}
                                className="mt-0.5 text-xs font-extrabold"
                              >
                                {sp.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div
                        style={{
                          backgroundColor: T.subtle,
                          borderColor: T.border,
                        }}
                        className="space-y-3 rounded-2xl border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4
                            style={{ color: T.ink }}
                            className="text-sm font-extrabold"
                          >
                            Execution Pipeline Steps
                          </h4>
                          <Chip
                            bg={currentDetails ? T.successSoft : T.subtle2}
                            color={currentDetails ? T.success : T.muted}
                          >
                            {currentDetails
                              ? "All 3 stages completed for current run"
                              : "Ready to execute"}
                          </Chip>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                          {meta.steps.map((stLabel, idx) => {
                            const completed = Boolean(currentDetails);
                            return (
                              <div
                                key={stLabel}
                                style={{
                                  backgroundColor: T.card,
                                  borderColor: T.border,
                                }}
                                className="flex items-center justify-between gap-2.5 rounded-xl border p-3"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0"
                                    style={{
                                      color: completed ? T.success : T.muted,
                                    }}
                                  />
                                  <span
                                    style={{ color: T.ink }}
                                    className="truncate text-xs font-bold"
                                  >
                                    {idx + 1}. {stLabel}
                                  </span>
                                </div>
                                <Chip
                                  bg={completed ? T.successSoft : T.subtle2}
                                  color={completed ? "#065F46" : T.muted}
                                  className="shrink-0 text-[10px]"
                                >
                                  {completed ? "Completed" : "Standby"}
                                </Chip>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {meta.howItWorksCards.map((c) => (
                          <div
                            key={c.title}
                            style={{
                              backgroundColor: T.card,
                              borderColor: T.border,
                            }}
                            className="cg-lift space-y-1.5 rounded-2xl border p-4"
                          >
                            <h4
                              style={{ color: T.ink }}
                              className="text-sm font-extrabold"
                            >
                              {c.title}
                            </h4>
                            <p
                              style={{ color: T.text }}
                              className="text-xs leading-relaxed"
                            >
                              {c.body}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          backgroundColor: "#FFFAEB",
                          borderColor: "#FDE7B0",
                        }}
                        className="space-y-2 rounded-2xl border p-4"
                      >
                        <div
                          style={{ color: "#92400E" }}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          Practical Trade-offs & Limitations
                        </div>
                        <ul
                          style={{ color: T.text }}
                          className="list-inside list-disc space-y-1 text-xs leading-relaxed"
                        >
                          {meta.limitations.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </Panel>
                  )}

                  {activeTab === "records" && (
                    <Panel className="min-w-0 space-y-4 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3
                            style={{ color: T.ink }}
                            className="text-base font-extrabold tracking-tight"
                          >
                            Scored Customer Records ({filteredRecords.length} of{" "}
                            {allAssignments.length})
                          </h3>
                          <p
                            style={{ color: T.muted }}
                            className="text-xs tabular-nums"
                          >
                            Showing{" "}
                            {filteredRecords.length ? recordStartIdx + 1 : 0}–
                            {recordEndIdx} of {filteredRecords.length} records
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            style={{
                              backgroundColor: T.subtle,
                              borderColor: T.border,
                            }}
                            className="cg-input flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
                          >
                            <Search
                              style={{ color: T.muted }}
                              className="h-3.5 w-3.5"
                            />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(1);
                              }}
                              placeholder="Search rows..."
                              style={{ color: T.ink }}
                              className="w-32 bg-transparent font-semibold outline-none"
                            />
                            {searchQuery && (
                              <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => {
                                  setSearchQuery("");
                                  setPage(1);
                                }}
                                style={{ color: T.muted }}
                                className="cursor-pointer rounded p-0.5 hover:text-indigo-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </label>

                          <Select
                            label="Filter by cluster"
                            isDark={isDark}
                            minWidth={170}
                            value={clusterFilter}
                            onChange={(v) => {
                              setClusterFilter(String(v));
                              setPage(1);
                            }}
                            options={[
                              { value: "ALL", label: "All Clusters" },
                              ...(
                                currentDetails.cluster_distribution || []
                              ).map((d) => ({
                                value: String(d.cluster),
                                label: formatClusterLabel(d.cluster),
                                color: getClusterColor(
                                  d.cluster,
                                  clusterIds,
                                  isDark,
                                ),
                              })),
                            ]}
                          />

                          <Select
                            label="Rows per page"
                            isDark={isDark}
                            minWidth={120}
                            value={pageSize}
                            onChange={(v) => {
                              setPageSize(Number(v));
                              setPage(1);
                            }}
                            options={[10, 20, 50, 100].map((n) => ({
                              value: n,
                              label: `${n} / page`,
                            }))}
                          />

                          <Btn
                            className="px-3 py-1.5"
                            onClick={() => setSortAsc((s) => !s)}
                          >
                            <ArrowUpDown className="h-3.5 w-3.5" />
                            Cluster {sortAsc ? "Asc" : "Desc"}
                          </Btn>

                          <Btn
                            variant="success"
                            className="px-3.5 py-1.5"
                            onClick={exportFullDatasetCsv}
                          >
                            <Download className="h-3.5 w-3.5" />
                            Export CSV
                          </Btn>
                        </div>
                      </div>

                      <TableShell>
                        <thead>
                          <tr>
                            <Th>#</Th>
                            {Object.keys(
                              pagedRecords[0] || {
                                ...Object.fromEntries(
                                  selectedFeatures.map((f) => [f, ""]),
                                ),
                                Assigned_Cluster: 0,
                              },
                            ).map((col) => (
                              <Th key={col}>{col}</Th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {pagedRecords.map((row, idx) => {
                            const rowNum = recordStartIdx + idx + 1;
                            const rowNoise = isNoiseCluster(
                              row.Assigned_Cluster,
                            );
                            const clusterColor = rowNoise
                              ? noiseRed
                              : getClusterColor(
                                  row.Assigned_Cluster,
                                  clusterIds,
                                  isDark,
                                );
                            return (
                              <tr
                                key={rowNum}
                                style={{
                                  backgroundColor:
                                    idx % 2 === 1 ? T.subtle : T.card,
                                  borderColor: T.grid,
                                  color: T.text,
                                }}
                                className="cg-row border-b"
                              >
                                <td
                                  style={{ color: T.muted }}
                                  className="whitespace-nowrap px-3.5 py-2.5 font-bold tabular-nums"
                                >
                                  {rowNum}
                                </td>
                                {Object.entries(row).map(
                                  ([colName, val], j) => {
                                    const isClusterCol =
                                      colName === "Assigned_Cluster";
                                    const isNum = typeof val === "number";
                                    if (isClusterCol) {
                                      return (
                                        <td
                                          key={j}
                                          className="whitespace-nowrap px-3.5 py-2"
                                        >
                                          <span
                                            style={{
                                              backgroundColor: `${clusterColor}16`,
                                              color: clusterColor,
                                              borderColor: `${clusterColor}40`,
                                            }}
                                            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold"
                                          >
                                            <span
                                              style={{
                                                backgroundColor: clusterColor,
                                              }}
                                              className="h-1.5 w-1.5 rounded-full"
                                            />
                                            {rowNoise
                                              ? "Noise (-1)"
                                              : String(val)}
                                          </span>
                                        </td>
                                      );
                                    }
                                    return (
                                      <td
                                        key={j}
                                        className={`whitespace-nowrap px-3.5 py-2.5 font-medium ${isNum ? "text-right tabular-nums" : "text-left"}`}
                                      >
                                        {String(val)}
                                      </td>
                                    );
                                  },
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </TableShell>

                      <Pagination
                        page={safePage}
                        totalPages={totalPages}
                        numbers={recordPageNumbers}
                        onPage={setPage}
                        info={`Showing ${filteredRecords.length ? recordStartIdx + 1 : 0}–${recordEndIdx} of ${filteredRecords.length} records • Page ${safePage} of ${totalPages}`}
                      />
                    </Panel>
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
