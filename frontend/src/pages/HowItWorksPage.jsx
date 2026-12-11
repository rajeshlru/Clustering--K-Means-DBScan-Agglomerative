import { useEffect, useMemo, useRef, useState } from "react";
import {
  Database,
  Layers,
  Columns3,
  SlidersHorizontal,
  Compass,
  GitBranch,
  Cpu,
  Radar,
  Network,
  Play,
  Pause,
  ArrowLeft,
  ArrowRight,
  Shuffle,
  ChevronDown,
  Check,
  X,
  Sparkles,
  Target,
  Gauge,
  HelpCircle,
  RotateCcw,
  Lightbulb,
} from "lucide-react";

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
  danger: "#E11D48",
  dangerSoft: "#FFF4F6",
  warn: "#D97706",
  warnSoft: "#FFFAEB",
};

const PALETTE = [
  "#4F46E5",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#14B8A6",
  "#F97316",
  "#84CC16",
  "#06B6D4",
];
const NOISE = "#E11D48";

const STAGES = [
  {
    step: "01",
    short: "Collect",
    title: "Dataset Collection",
    detail:
      "Loads reference customer data (Mall_Customers.csv) or user-supplied CSV rows.",
    why: "Everything downstream depends on clean, complete rows, so the first gate rejects empty cells, duplicate headers and non-finite values.",
    input: "CSV file",
    output: "Validated customer rows",
    icon: Database,
    accent: "#6D28D9",
  },
  {
    step: "02",
    short: "Engineer",
    title: "Feature Engineering",
    detail:
      "Computes ratios and tiers (Income_per_Age, Spending_Income_Ratio, Age_Group, Income_Tier, Spending_Tier).",
    why: "Ratios and tiers expose behaviour that raw columns hide, such as how much someone spends relative to what they earn.",
    input: "Age, Income, Spending",
    output: "5 derived columns",
    icon: Layers,
    accent: "#B45309",
  },
  {
    step: "03",
    short: "Select",
    title: "Column Selection",
    detail:
      "Users choose exact columns from all 9 raw and engineered features for batch scoring and schema validation.",
    why: "The uploaded CSV header must match the chosen columns exactly, which keeps the model input predictable.",
    input: "Selected columns",
    output: "Schema contract",
    icon: Columns3,
    accent: "#0F766E",
  },
  {
    step: "04",
    short: "Scale",
    title: "Preprocessing & Scaling",
    detail:
      "StandardScaler for numeric features and OneHotEncoder(drop='first') for categorical features via ColumnTransformer.",
    why: "Distance based algorithms treat big numbers as more important, so every numeric feature is moved onto the same footing.",
    input: "Mixed columns",
    output: "Numeric matrix",
    icon: SlidersHorizontal,
    accent: "#4338CA",
  },
  {
    step: "05",
    short: "Project",
    title: "Dimensionality Reduction",
    detail:
      "2D PCA projection supports clean visual cluster exploration and boundary inspection.",
    why: "PCA keeps the direction with the most spread, so a flat chart can still show how customers separate.",
    input: "Scaled matrix",
    output: "2D coordinates",
    icon: Compass,
    accent: "#2563EB",
  },
  {
    step: "06",
    short: "Cluster",
    title: "Clustering & Evaluation",
    detail:
      "Runs K-Means, DBSCAN, and Agglomerative (Ward) with Silhouette, Davies-Bouldin, and Calinski-Harabasz checks.",
    why: "Three algorithms and three quality scores let you compare segmentations instead of trusting a single run.",
    input: "Scaled matrix",
    output: "Segments and scores",
    icon: GitBranch,
    accent: "#BE185D",
  },
];

const ALGOS = [
  {
    key: "KMeans",
    name: "K-Means",
    tag: "Centroid & Elbow / WCSS",
    icon: Cpu,
    accent: "#4F46E5",
    soft: "#EEF0FF",
    description:
      "Centroid-based clustering with k-means++ initialization. Supports direct cluster assignment for new customers and elbow/WCSS analysis across k.",
    bestFor: [
      "Compact, evenly sized groups",
      "Scoring brand new customers instantly",
    ],
    watch: ["You must pick K upfront", "Extreme outliers pull centroids"],
  },
  {
    key: "DBSCAN",
    name: "DBSCAN",
    tag: "Density & Noise (-1)",
    icon: Radar,
    accent: "#EA580C",
    soft: "#FFF1E8",
    description:
      "Density-based clustering using eps and min_samples. Marks isolated outliers as -1 (noise) rather than forcing them into spherical clusters.",
    bestFor: ["Finding unusual customers", "Irregular cluster shapes"],
    watch: ["eps needs tuning to the scale", "Struggles with mixed densities"],
  },
  {
    key: "Agglomerative",
    name: "Agglomerative Clustering",
    tag: "Hierarchical Ward Linkage",
    icon: Network,
    accent: "#7C3AED",
    soft: "#F3ECFE",
    description:
      "Hierarchical Ward linkage clustering that merges clusters to minimize variance growth at each step.",
    bestFor: ["Seeing how segments nest", "Small to medium datasets"],
    watch: ["Merges are irreversible", "Cost grows quickly with rows"],
  },
];

const CRITERIA = [
  { id: "noK", label: "No preset K needed", vals: [false, true, false] },
  { id: "noise", label: "Flags outliers as noise", vals: [false, true, false] },
  {
    id: "shape",
    label: "Handles odd cluster shapes",
    vals: [false, true, false],
  },
  {
    id: "assign",
    label: "Scores new customers directly",
    vals: [true, false, false],
  },
  { id: "fast", label: "Fast on large datasets", vals: [true, true, false] },
  { id: "tree", label: "Shows merge hierarchy", vals: [false, false, true] },
];

const METRICS = [
  {
    id: "sil",
    name: "Silhouette Score",
    range: "-1 to 1",
    dir: "Higher is better",
    accent: "#059669",
    reads:
      "For every customer it compares the distance to its own cluster against the nearest other cluster, then averages the result.",
    good: "Above 0.5 means clearly separated segments. Near 0 means clusters overlap.",
    watch:
      "Needs at least two clusters, and DBSCAN noise is left out of the calculation.",
  },
  {
    id: "db",
    name: "Davies-Bouldin Index",
    range: "0 and up",
    dir: "Lower is better",
    accent: "#2563EB",
    reads:
      "Measures how similar each cluster is to its closest neighbour, using cluster spread against centroid distance.",
    good: "Values close to 0 mean tight clusters that sit far apart.",
    watch: "It favours round clusters, so density shapes can score unfairly.",
  },
  {
    id: "ch",
    name: "Calinski-Harabasz Index",
    range: "0 and up",
    dir: "Higher is better",
    accent: "#B45309",
    reads:
      "Ratio of between-cluster spread to within-cluster spread, scaled by the number of clusters.",
    good: "A higher score means dense clusters that are well separated.",
    watch:
      "It tends to rise with K, so compare it only at similar cluster counts.",
  },
  {
    id: "wcss",
    name: "WCSS / Elbow",
    range: "0 and up",
    dir: "Look for the bend",
    accent: "#7C3AED",
    reads:
      "Total squared distance from each point to its centroid. It always falls as K grows.",
    good: "Pick the K where the curve stops dropping steeply and starts to flatten.",
    watch: "K-Means only, and the elbow can be subtle on smooth data.",
  },
];

const FAQS = [
  {
    q: "Why does my CSV have to match the selected columns exactly?",
    a: "The pipeline builds its scaler and encoder from the selected columns, so a missing or extra header would change the shape of the model input. Exact matching is how the page keeps scoring reliable.",
  },
  {
    q: "How do I choose K for K-Means or Agglomerative?",
    a: "Compare silhouette scores across several K values and look for the elbow in WCSS. The playground has an auto-pick button that tries K from 2 to 8 and keeps the best silhouette.",
  },
  {
    q: "What does Noise (-1) mean in DBSCAN?",
    a: "A record labelled -1 has too few neighbours inside the eps radius to belong to any dense region. Treat these as unusual profiles worth reviewing rather than errors.",
  },
  {
    q: "Why do all three algorithms give different segments?",
    a: "Each one defines a cluster differently: nearest centroid, connected density, or lowest variance merge. Agreement between them is a good sign, and disagreement tells you where the boundaries are fuzzy.",
  },
  {
    q: "Is the PCA view the same data the model clusters?",
    a: "Clustering runs on the full scaled feature space. PCA is only used to draw the points in two dimensions so you can inspect the result by eye.",
  },
];

const SAMPLE_ROWS = [
  {
    Gender: "Male",
    Age: 19,
    "Annual Income (k$)": 15,
    "Spending Score (1-100)": 39,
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
    Gender: "Male",
    Age: 64,
    "Annual Income (k$)": 19,
    "Spending Score (1-100)": 3,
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
];

const DATA_COLS = [
  "Gender",
  "Age",
  "Annual Income (k$)",
  "Spending Score (1-100)",
];

const ALL_COLS = [
  "Gender",
  "Age",
  "Annual Income (k$)",
  "Spending Score (1-100)",
  "Income_per_Age",
  "Spending_Income_Ratio",
  "Age_Group",
  "Income_Tier",
  "Spending_Tier",
];

const CSV_HEADER = [
  "Gender",
  "Age",
  "Annual Income (k$)",
  "Spending Score (1-100)",
];

const STATS = {
  Age: [38.9, 14.0],
  "Annual Income (k$)": [60.6, 26.3],
  "Spending Score (1-100)": [50.2, 25.8],
};

const HIW_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.hiw-root{font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;color:${T.text}}
.hiw-root *{scrollbar-width:thin;scrollbar-color:${T.borderStrong} transparent}
.hiw-root button:focus-visible,.hiw-root input:focus-visible,.hiw-root [tabindex]:focus-visible{outline:2px solid ${T.brand};outline-offset:2px}
.hiw-panel{box-shadow:0 1px 2px rgba(16,26,58,.04),0 18px 40px -28px rgba(30,41,99,.28)}
.hiw-btn{transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s,background-color .2s,border-color .2s,color .2s}
.hiw-btn:hover{transform:translateY(-1px)}
.hiw-btn:active{transform:translateY(0) scale(.98)}
.hiw-btn:disabled{opacity:.45;pointer-events:none}
.hiw-shine{position:relative;overflow:hidden}
.hiw-shine::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.3) 50%,transparent 70%);transform:translateX(-120%);transition:transform .7s cubic-bezier(.22,1,.36,1)}
.hiw-shine:hover::after{transform:translateX(120%)}
.hiw-lift{transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease,border-color .22s}
.hiw-lift:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(16,26,58,.04),0 24px 44px -26px rgba(55,48,163,.38)}
.hiw-row{transition:background-color .15s}
.hiw-row:hover{background-color:#F5F6FE!important}
@keyframes hiwRise{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
.hiw-rise{animation:hiwRise .45s cubic-bezier(.2,.8,.2,1) both}
@keyframes hiwSlide{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.hiw-slide{animation:hiwSlide .3s cubic-bezier(.22,1,.36,1)}
@keyframes hiwPop{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}
.hiw-pop{animation:hiwPop .22s cubic-bezier(.22,1,.36,1)}
@keyframes hiwBar{from{width:0}to{width:100%}}
@keyframes hiwDot{from{opacity:0;transform:scale(0)}to{opacity:1;transform:scale(1)}}
.hiw-dot{animation:hiwDot .45s cubic-bezier(.34,1.56,.64,1) both;transform-box:fill-box;transform-origin:center}
@keyframes hiwFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.hiw-float{animation:hiwFloat 5s ease-in-out infinite}
@keyframes hiwPulse{0%,100%{box-shadow:0 0 0 0 var(--ring)}50%{box-shadow:0 0 0 8px transparent}}
.hiw-pulse{animation:hiwPulse 1.8s ease-in-out infinite}
.hiw-range{-webkit-appearance:none;appearance:none;width:100%;height:8px;border-radius:999px;outline:none;cursor:pointer}
.hiw-range::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid var(--acc);box-shadow:0 4px 10px -2px rgba(16,26,58,.35);transition:transform .15s}
.hiw-range::-webkit-slider-thumb:hover{transform:scale(1.18)}
.hiw-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--acc)}
.hiw-pt{transition:fill .35s ease,opacity .25s ease}
@media (prefers-reduced-motion:reduce){.hiw-root *{animation:none!important;transition:none!important}}
`;

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r) {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function generateData(seed) {
  const r = mulberry32(seed * 9973 + 11);
  const centers = [
    [20, 80],
    [24, 22],
    [52, 52],
    [80, 84],
    [82, 18],
  ];
  const out = [];
  centers.forEach(([cx, cy]) => {
    for (let i = 0; i < 14; i += 1) {
      out.push({
        id: out.length + 1,
        x: clamp(cx + gauss(r) * 5.5, 2, 98),
        y: clamp(cy + gauss(r) * 5.5, 2, 98),
      });
    }
  });
  for (let i = 0; i < 5; i += 1) {
    out.push({
      id: out.length + 1,
      x: 5 + r() * 90,
      y: 5 + r() * 90,
    });
  }
  return out;
}

function dist2(a, b) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

function runKMeansOnce(pts, k, seed) {
  const r = mulberry32(seed);
  const cents = [pts[Math.floor(r() * pts.length)]].map((p) => ({
    x: p.x,
    y: p.y,
  }));
  while (cents.length < k) {
    const d = pts.map((p) => Math.min(...cents.map((c) => dist2(p, c))));
    const sum = d.reduce((a, b) => a + b, 0);
    let t = r() * sum;
    let i = 0;
    for (; i < d.length - 1; i += 1) {
      t -= d[i];
      if (t <= 0) break;
    }
    cents.push({ x: pts[i].x, y: pts[i].y });
  }
  let labels = new Array(pts.length).fill(-1);
  for (let it = 0; it < 40; it += 1) {
    let changed = false;
    labels = pts.map((p, idx) => {
      let best = 0;
      let bd = Infinity;
      cents.forEach((c, ci) => {
        const dd = dist2(p, c);
        if (dd < bd) {
          bd = dd;
          best = ci;
        }
      });
      if (best !== labels[idx]) changed = true;
      return best;
    });
    cents.forEach((c, ci) => {
      const m = pts.filter((_, i) => labels[i] === ci);
      if (m.length) {
        c.x = m.reduce((a, p) => a + p.x, 0) / m.length;
        c.y = m.reduce((a, p) => a + p.y, 0) / m.length;
      }
    });
    if (!changed) break;
  }
  const wcss = pts.reduce((a, p, i) => a + dist2(p, cents[labels[i]]), 0);
  return { labels, centroids: cents, wcss };
}

function runKMeans(pts, k, seed) {
  let best = null;
  for (let i = 0; i < 6; i += 1) {
    const res = runKMeansOnce(pts, k, seed * 31 + i * 17 + 3);
    if (!best || res.wcss < best.wcss) best = res;
  }
  return best;
}

function runDBSCAN(pts, eps, minPts) {
  const n = pts.length;
  const labels = new Array(n).fill(undefined);
  const e2 = eps * eps;
  const nb = (i) => {
    const o = [];
    for (let j = 0; j < n; j += 1) {
      if (dist2(pts[i], pts[j]) <= e2) o.push(j);
    }
    return o;
  };
  let c = 0;
  for (let i = 0; i < n; i += 1) {
    if (labels[i] !== undefined) continue;
    const ns = nb(i);
    if (ns.length < minPts) {
      labels[i] = -1;
      continue;
    }
    labels[i] = c;
    const queue = [...ns];
    while (queue.length) {
      const q = queue.pop();
      if (labels[q] === -1) labels[q] = c;
      if (labels[q] !== undefined) continue;
      labels[q] = c;
      const qn = nb(q);
      if (qn.length >= minPts) queue.push(...qn);
    }
    c += 1;
  }
  return { labels, centroids: [] };
}

function runWard(pts, k) {
  let cl = pts.map((p, i) => ({ x: p.x, y: p.y, n: 1, m: [i] }));
  while (cl.length > k) {
    let bi = 0;
    let bj = 1;
    let bd = Infinity;
    for (let i = 0; i < cl.length; i += 1) {
      for (let j = i + 1; j < cl.length; j += 1) {
        const a = cl[i];
        const b = cl[j];
        const d = ((a.n * b.n) / (a.n + b.n)) * dist2(a, b);
        if (d < bd) {
          bd = d;
          bi = i;
          bj = j;
        }
      }
    }
    const a = cl[bi];
    const b = cl[bj];
    const n = a.n + b.n;
    const merged = {
      x: (a.x * a.n + b.x * b.n) / n,
      y: (a.y * a.n + b.y * b.n) / n,
      n,
      m: [...a.m, ...b.m],
    };
    cl = cl.filter((_, i) => i !== bi && i !== bj);
    cl.push(merged);
  }
  const labels = new Array(pts.length).fill(0);
  cl.forEach((c, ci) => c.m.forEach((i) => (labels[i] = ci)));
  return { labels, centroids: cl.map((c) => ({ x: c.x, y: c.y })) };
}

function silhouette(pts, labels) {
  const ids = [...new Set(labels.filter((l) => l !== -1))];
  if (ids.length < 2) return null;
  const idx = [];
  labels.forEach((l, i) => {
    if (l !== -1) idx.push(i);
  });
  let total = 0;
  idx.forEach((i) => {
    const d = {};
    const cnt = {};
    idx.forEach((j) => {
      if (i === j) return;
      const l = labels[j];
      d[l] = (d[l] || 0) + Math.sqrt(dist2(pts[i], pts[j]));
      cnt[l] = (cnt[l] || 0) + 1;
    });
    const own = labels[i];
    if (!cnt[own]) return;
    const a = d[own] / cnt[own];
    let b = Infinity;
    ids.forEach((l) => {
      if (l !== own && cnt[l]) b = Math.min(b, d[l] / cnt[l]);
    });
    total += (b - a) / Math.max(a, b);
  });
  return total / idx.length;
}

function daviesBouldin(pts, labels) {
  const ids = [...new Set(labels.filter((l) => l !== -1))];
  if (ids.length < 2) return null;
  const cs = ids.map((l) => {
    const m = pts.filter((_, i) => labels[i] === l);
    const cx = m.reduce((a, p) => a + p.x, 0) / m.length;
    const cy = m.reduce((a, p) => a + p.y, 0) / m.length;
    const s =
      m.reduce((a, p) => a + Math.hypot(p.x - cx, p.y - cy), 0) / m.length;
    return { cx, cy, s };
  });
  let tot = 0;
  cs.forEach((a, i) => {
    let w = 0;
    cs.forEach((b, j) => {
      if (i === j) return;
      const d = Math.hypot(a.cx - b.cx, a.cy - b.cy) || 1e-9;
      w = Math.max(w, (a.s + b.s) / d);
    });
    tot += w;
  });
  return tot / cs.length;
}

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

function fmt(v, d = 2) {
  return v === null || v === undefined || Number.isNaN(v) ? "—" : v.toFixed(d);
}

function jump(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Btn({
  variant = "secondary",
  accent,
  className = "",
  style,
  children,
  ...rest
}) {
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
    soft: {
      background: `${c}12`,
      color: c,
      border: `1px solid ${c}38`,
    },
    secondary: {
      background: T.card,
      color: T.ink,
      border: `1px solid ${T.border}`,
      boxShadow: "0 1px 2px rgba(16,26,58,.04)",
    },
  };
  const solid = variant === "primary" || variant === "accent";
  return (
    <button
      type="button"
      {...rest}
      style={{ ...variants[variant], ...style }}
      className={`hiw-btn ${solid ? "hiw-shine" : ""} inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold ${className}`}
    >
      {children}
    </button>
  );
}

function Panel({ className = "", style, children, ...rest }) {
  return (
    <div
      {...rest}
      style={{ backgroundColor: T.card, borderColor: T.border, ...style }}
      className={`hiw-panel rounded-3xl border ${className}`}
    >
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

function SectionHead({ icon: Icon, accent = T.brand, title, sub, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span
          style={{ backgroundColor: `${accent}14`, color: accent }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl"
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0">
          <h2
            style={{ color: T.ink }}
            className="text-lg font-extrabold tracking-tight"
          >
            {title}
          </h2>
          <p
            style={{ color: T.muted }}
            className="mt-1 text-xs leading-relaxed"
          >
            {sub}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  accent,
  format,
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold">
        <label htmlFor={id} style={{ color: T.ink }}>
          {label}
        </label>
        <span
          style={{ color: accent, backgroundColor: `${accent}14` }}
          className="rounded-full px-2.5 py-0.5 tabular-nums"
        >
          {format ? format(value) : value}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="hiw-range"
        style={{
          "--acc": accent,
          background: `linear-gradient(90deg, ${accent} ${pct}%, ${T.grid} ${pct}%)`,
        }}
      />
    </div>
  );
}

function StageDataset({ accent }) {
  const [sort, setSort] = useState({ col: null, asc: true });
  const [hover, setHover] = useState(null);
  const rows = useMemo(() => {
    if (!sort.col) return SAMPLE_ROWS;
    return [...SAMPLE_ROWS].sort((a, b) => {
      const av = a[sort.col];
      const bv = b[sort.col];
      const r =
        typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sort.asc ? r : -r;
    });
  }, [sort]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Chip bg={`${accent}14`} color={accent}>
          Mall_Customers.csv
        </Chip>
        <Chip bg={T.subtle2} color={T.muted}>
          200 rows · 4 columns
        </Chip>
        <span style={{ color: T.muted }} className="text-[11px] font-semibold">
          Click a header to sort, hover a row to inspect.
        </span>
      </div>
      <div
        style={{ borderColor: T.border }}
        className="overflow-auto rounded-2xl border"
      >
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {DATA_COLS.map((c) => {
                const on = sort.col === c;
                return (
                  <th
                    key={c}
                    style={{
                      backgroundColor: T.subtle2,
                      borderColor: T.border,
                    }}
                    className="whitespace-nowrap border-b px-3 py-2.5 text-left"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSort((s) => ({
                          col: c,
                          asc: s.col === c ? !s.asc : true,
                        }))
                      }
                      style={{ color: on ? accent : T.ink }}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-extrabold"
                    >
                      {c}
                      <span className="text-[10px]">
                        {on ? (sort.asc ? "▲" : "▼") : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={`${r.Gender}-${r.Age}-${r["Annual Income (k$)"]}`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                style={{
                  backgroundColor:
                    hover === i ? `${accent}12` : i % 2 ? T.subtle : T.card,
                  borderColor: T.grid,
                }}
                className="hiw-row border-b"
              >
                {DATA_COLS.map((c) => (
                  <td
                    key={c}
                    style={{ color: hover === i ? accent : T.text }}
                    className={`whitespace-nowrap px-3 py-2 font-semibold ${typeof r[c] === "number" ? "tabular-nums" : ""}`}
                  >
                    {r[c]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {[
          ["Empty cells", "Rejected"],
          ["Duplicate headers", "Rejected"],
          ["inf / NaN values", "Rejected"],
        ].map(([a, b]) => (
          <div
            key={a}
            style={{ backgroundColor: T.dangerSoft, borderColor: "#FBCFD8" }}
            className="rounded-xl border px-3 py-2"
          >
            <div style={{ color: T.muted }} className="text-[10.5px] font-bold">
              {a}
            </div>
            <div
              style={{ color: "#9F1239" }}
              className="text-xs font-extrabold"
            >
              {b}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StageFeatures({ accent }) {
  const [age, setAge] = useState(28);
  const [inc, setInc] = useState(64);
  const [sp, setSp] = useState(72);
  const row = {
    Age: age,
    "Annual Income (k$)": inc,
    "Spending Score (1-100)": sp,
  };
  const derived = [
    "Income_per_Age",
    "Spending_Income_Ratio",
    "Age_Group",
    "Income_Tier",
    "Spending_Tier",
  ];
  const tones = ["#6D28D9", "#B45309", "#0F766E", "#2563EB", "#BE185D"];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Slider
          id="f-age"
          label="Age"
          value={age}
          min={18}
          max={70}
          onChange={setAge}
          accent={accent}
        />
        <Slider
          id="f-inc"
          label="Income (k$)"
          value={inc}
          min={15}
          max={140}
          onChange={setInc}
          accent={accent}
        />
        <Slider
          id="f-sp"
          label="Spending Score"
          value={sp}
          min={1}
          max={99}
          onChange={setSp}
          accent={accent}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {derived.map((c, i) => (
          <div
            key={c}
            style={{
              backgroundColor: `${tones[i]}0D`,
              borderColor: `${tones[i]}33`,
            }}
            className="hiw-lift rounded-2xl border p-3"
          >
            <div
              style={{ color: T.muted }}
              className="truncate text-[10.5px] font-bold"
            >
              {c}
            </div>
            <div
              key={String(deriveValue(c, row))}
              style={{ color: tones[i] }}
              className="hiw-pop mt-1 text-sm font-extrabold tabular-nums"
            >
              {String(deriveValue(c, row))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StageColumns({ accent }) {
  const [sel, setSel] = useState(CSV_HEADER);
  const missing = sel.filter((c) => !CSV_HEADER.includes(c));
  const extra = CSV_HEADER.filter((c) => !sel.includes(c));
  const match = sel.length > 0 && !missing.length && !extra.length;
  const toggle = (c) =>
    setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  return (
    <div className="space-y-4">
      <div>
        <div
          style={{ color: T.muted }}
          className="mb-2 text-[11.5px] font-bold"
        >
          1 · Pick from all 9 available features (4 raw + 5 engineered)
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_COLS.map((c) => {
            const on = sel.includes(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(c)}
                style={{
                  backgroundColor: on ? `${accent}14` : T.card,
                  borderColor: on ? accent : T.border,
                  color: on ? accent : T.ink,
                }}
                className="hiw-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold"
              >
                {on ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                {c}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <div
          style={{ color: T.muted }}
          className="mb-2 text-[11.5px] font-bold"
        >
          2 · Header of the CSV you uploaded
        </div>
        <div
          style={{ backgroundColor: T.subtle, borderColor: T.border }}
          className="flex flex-wrap gap-1.5 rounded-2xl border p-3"
        >
          {CSV_HEADER.map((c) => (
            <span
              key={c}
              style={{
                backgroundColor: T.card,
                borderColor: T.border,
                color: T.ink,
              }}
              className="rounded-lg border px-2.5 py-1 text-[11px] font-bold"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <div
        key={`${sel.join("|")}`}
        style={{
          backgroundColor: match ? T.successSoft : T.dangerSoft,
          borderColor: match ? T.successLine : "#FBCFD8",
          color: match ? "#065F46" : "#9F1239",
        }}
        className="hiw-pop rounded-2xl border p-3.5 text-xs font-semibold leading-relaxed"
      >
        <div className="flex items-center gap-2 font-extrabold">
          {match ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
          {match ? "Schema match. Ready for scoring." : "Schema mismatch."}
        </div>
        {!match && (
          <div className="mt-1.5 space-y-0.5">
            {missing.length > 0 && (
              <div>Not in your CSV: {missing.join(", ")}</div>
            )}
            {extra.length > 0 && (
              <div>Extra in your CSV: {extra.join(", ")}</div>
            )}
            {!sel.length && <div>Select at least one column.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

function StageScaling({ accent }) {
  const [mode, setMode] = useState("raw");
  const [age, setAge] = useState(34);
  const [inc, setInc] = useState(78);
  const [sp, setSp] = useState(88);
  const [gender, setGender] = useState("Female");
  const items = [
    ["Age", age, setAge, 18, 70],
    ["Annual Income (k$)", inc, setInc, 15, 140],
    ["Spending Score (1-100)", sp, setSp, 1, 99],
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          style={{ backgroundColor: T.subtle2 }}
          className="inline-flex rounded-xl p-1"
        >
          {[
            ["raw", "Raw values"],
            ["scaled", "StandardScaler"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              style={
                mode === id
                  ? { backgroundColor: accent, color: "#FFFFFF" }
                  : { color: T.ink }
              }
              className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition"
            >
              {label}
            </button>
          ))}
        </div>
        <span style={{ color: T.muted }} className="text-[11px] font-semibold">
          {mode === "raw"
            ? "Income dominates distance because its numbers are bigger."
            : "Every feature is now measured in standard deviations."}
        </span>
      </div>

      <div className="space-y-3.5">
        {items.map(([name, val, set, lo, hi], i) => {
          const [mean, sd] = STATS[name];
          const z = (val - mean) / sd;
          const tone = ["#4338CA", "#0EA5E9", "#EC4899"][i];
          return (
            <div key={name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span style={{ color: T.ink }}>{name}</span>
                <span style={{ color: tone }} className="tabular-nums">
                  {mode === "raw" ? val : `z = ${z.toFixed(2)}`}
                </span>
              </div>
              <div
                style={{ backgroundColor: T.grid }}
                className="relative h-3 overflow-hidden rounded-full"
              >
                {mode === "raw" ? (
                  <div
                    style={{
                      width: `${(val / 140) * 100}%`,
                      backgroundColor: tone,
                      transition: "width .45s cubic-bezier(.2,.8,.2,1)",
                    }}
                    className="h-full rounded-full"
                  />
                ) : (
                  <>
                    <div
                      style={{ backgroundColor: T.axis }}
                      className="absolute inset-y-0 left-1/2 w-px"
                    />
                    <div
                      style={{
                        left:
                          z < 0 ? `${50 - (Math.min(3, -z) / 3) * 50}%` : "50%",
                        width: `${(Math.min(3, Math.abs(z)) / 3) * 50}%`,
                        backgroundColor: tone,
                        transition: "all .45s cubic-bezier(.2,.8,.2,1)",
                      }}
                      className="absolute inset-y-0 rounded-full"
                    />
                  </>
                )}
              </div>
              <input
                aria-label={name}
                type="range"
                min={lo}
                max={hi}
                value={val}
                onChange={(e) => set(Number(e.target.value))}
                className="hiw-range"
                style={{
                  "--acc": tone,
                  background: `linear-gradient(90deg, ${tone} ${((val - lo) / (hi - lo)) * 100}%, ${T.grid} 0)`,
                }}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{ backgroundColor: T.subtle, borderColor: T.border }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5"
      >
        <div>
          <div style={{ color: T.ink }} className="text-xs font-extrabold">
            OneHotEncoder(drop=&apos;first&apos;) · Gender
          </div>
          <div style={{ color: T.muted }} className="text-[11px] font-medium">
            Drops the first category (&apos;Female&apos;) to emit a single
            binary column.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {["Female", "Male"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              style={
                gender === g
                  ? {
                      backgroundColor: accent,
                      color: "#FFFFFF",
                      borderColor: accent,
                    }
                  : {
                      backgroundColor: T.card,
                      color: T.ink,
                      borderColor: T.border,
                    }
              }
              className="cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition"
            >
              {g}
            </button>
          ))}
          <span
            style={{ backgroundColor: `${accent}14`, color: accent }}
            className="rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold"
          >
            {gender === "Male" ? "[1]" : "[0]"}
          </span>
        </div>
      </div>
    </div>
  );
}

const PCA_DATA = (() => {
  const d = generateData(11);
  const mx = d.reduce((a, p) => a + p.x, 0) / d.length;
  const my = d.reduce((a, p) => a + p.y, 0) / d.length;
  return d.map((p, idx) => ({ id: p.id ?? idx, x: p.x - mx, y: p.y - my }));
})();

function varianceAt(deg) {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return (
    PCA_DATA.reduce((a, p) => a + (p.x * c + p.y * s) ** 2, 0) / PCA_DATA.length
  );
}

function StagePCA({ accent }) {
  const [deg, setDeg] = useState(20);
  const total = varianceAt(0) + varianceAt(90);
  const pct = (varianceAt(deg) / total) * 100;
  const best = useMemo(() => {
    let b = 0;
    let bv = -1;
    for (let d = 0; d < 180; d += 1) {
      const v = varianceAt(d);
      if (v > bv) {
        bv = v;
        b = d;
      }
    }
    return b;
  }, []);
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const W = 400;
  const H = 260;
  const cx = W / 2;
  const cy = H / 2;
  const k = 2.1;

  return (
    <div className="space-y-4">
      <div
        style={{ backgroundColor: T.subtle, borderColor: T.border }}
        className="rounded-2xl border p-2"
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full">
          <line
            x1={cx - 175 * c}
            y1={cy + 175 * s}
            x2={cx + 175 * c}
            y2={cy - 175 * s}
            stroke={accent}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {PCA_DATA.map((p) => {
            const px = cx + p.x * k;
            const py = cy - p.y * k;
            const proj = p.x * c + p.y * s;
            const qx = cx + proj * k * c;
            const qy = cy - proj * k * s;
            return (
              <g key={p.id}>
                <line
                  x1={px}
                  y1={py}
                  x2={qx}
                  y2={qy}
                  stroke={accent}
                  strokeOpacity="0.18"
                />
                <circle cx={qx} cy={qy} r="2" fill={accent} fillOpacity="0.7" />
                <circle
                  cx={px}
                  cy={py}
                  r="4"
                  fill="#0EA5E9"
                  fillOpacity="0.75"
                />
              </g>
            );
          })}
        </svg>
      </div>
      <Slider
        id="pca-angle"
        label="Rotate the projection axis"
        value={deg}
        min={0}
        max={179}
        onChange={setDeg}
        accent={accent}
        format={(v) => `${v}°`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[180px] flex-1">
          <div className="mb-1 flex justify-between text-[11px] font-bold">
            <span style={{ color: T.muted }}>Variance kept on this axis</span>
            <span style={{ color: accent }} className="tabular-nums">
              {pct.toFixed(1)}%
            </span>
          </div>
          <div
            style={{ backgroundColor: T.grid }}
            className="h-2.5 overflow-hidden rounded-full"
          >
            <div
              style={{
                width: `${pct}%`,
                backgroundColor: accent,
                transition: "width .3s cubic-bezier(.2,.8,.2,1)",
              }}
              className="h-full rounded-full"
            />
          </div>
        </div>
        <Btn variant="soft" accent={accent} onClick={() => setDeg(best)}>
          <Target className="h-3.5 w-3.5" />
          Snap to PC1 ({best}°)
        </Btn>
      </div>
    </div>
  );
}

function StageEval({ accent }) {
  const [sil, setSil] = useState(0.55);
  const verdict =
    sil >= 0.7
      ? ["Excellent", "#059669", "Segments are tight and far apart."]
      : sil >= 0.5
        ? ["Strong", "#10B981", "Clear structure with little overlap."]
        : sil >= 0.25
          ? ["Fair", "#D97706", "Some structure, but boundaries blur."]
          : sil >= 0
            ? ["Weak", "#F97316", "Clusters overlap heavily."]
            : ["Poor", NOISE, "Many points sit in the wrong cluster."];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          ["Silhouette", "Higher is better", "#059669"],
          ["Davies-Bouldin", "Lower is better", "#2563EB"],
          ["Calinski-Harabasz", "Higher is better", "#B45309"],
        ].map(([n, d, c]) => (
          <div
            key={n}
            style={{ backgroundColor: `${c}0D`, borderColor: `${c}33` }}
            className="hiw-lift rounded-2xl border p-3"
          >
            <div style={{ color: c }} className="text-xs font-extrabold">
              {n}
            </div>
            <div
              style={{ color: T.muted }}
              className="mt-0.5 text-[11px] font-semibold"
            >
              {d}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{ backgroundColor: T.subtle, borderColor: T.border }}
        className="space-y-3 rounded-2xl border p-4"
      >
        <Slider
          id="sil-demo"
          label="Try a silhouette score"
          value={sil}
          min={-1}
          max={1}
          step={0.05}
          onChange={setSil}
          accent={verdict[1]}
          format={(v) => v.toFixed(2)}
        />
        <div key={verdict[0]} className="hiw-pop flex items-center gap-2.5">
          <Chip bg={`${verdict[1]}18`} color={verdict[1]}>
            {verdict[0]}
          </Chip>
          <span style={{ color: T.text }} className="text-xs font-medium">
            {verdict[2]}
          </span>
        </div>
      </div>
      <Btn
        variant="accent"
        accent={accent}
        onClick={() => jump("hiw-playground")}
      >
        <Play className="h-3.5 w-3.5" />
        Try it live in the playground
      </Btn>
    </div>
  );
}

function Playground({ algo, setAlgo }) {
  const [seed, setSeed] = useState(7);
  const [extras, setExtras] = useState([]);
  const [k, setK] = useState(4);
  const [eps, setEps] = useState(9);
  const [minPts, setMinPts] = useState(4);
  const [hover, setHover] = useState(null);
  const [focus, setFocus] = useState(null);
  const svgRef = useRef(null);

  const W = 560;
  const H = 360;
  const PL = 46;
  const PR = 16;
  const PT = 16;
  const PB = 40;
  const PW = W - PL - PR;
  const PH = H - PT - PB;
  const sx = (x) => PL + (x / 100) * PW;
  const sy = (y) => PT + PH - (y / 100) * PH;

  const base = useMemo(() => generateData(seed), [seed]);
  const pts = useMemo(() => [...base, ...extras], [base, extras]);
  const meta = ALGOS.find((a) => a.key === algo);
  const accent = meta.accent;

  const res = useMemo(() => {
    if (algo === "KMeans") return runKMeans(pts, k, seed);
    if (algo === "DBSCAN") return runDBSCAN(pts, eps, minPts);
    return runWard(pts, k);
  }, [algo, pts, k, eps, minPts, seed]);

  const labels = res.labels;
  const ids = useMemo(
    () => [...new Set(labels.filter((l) => l !== -1))].sort((a, b) => a - b),
    [labels],
  );
  const counts = useMemo(() => {
    const o = {};
    labels.forEach((l) => {
      o[l] = (o[l] || 0) + 1;
    });
    return o;
  }, [labels]);
  const sil = useMemo(() => silhouette(pts, labels), [pts, labels]);
  const db = useMemo(() => daviesBouldin(pts, labels), [pts, labels]);
  const noiseCount = counts[-1] || 0;
  const colorOf = (l) => (l === -1 ? NOISE : PALETTE[l % PALETTE.length]);
  const silTone =
    sil === null
      ? T.muted
      : sil >= 0.5
        ? "#059669"
        : sil >= 0.25
          ? "#D97706"
          : NOISE;

  function selectAlgo(key) {
    setFocus(null);
    setHover(null);
    setAlgo(key);
  }

  function handleAdd(e) {
    const rect = svgRef.current.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * W;
    const vy = ((e.clientY - rect.top) / rect.height) * H;
    const x = ((vx - PL) / PW) * 100;
    const y = 100 - ((vy - PT) / PH) * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;
    setExtras((prev) =>
      prev.length >= 40 ? prev : [...prev, { id: 1000 + prev.length, x, y }],
    );
  }

  function autoPick() {
    let bestK = 2;
    let bestS = -2;
    for (let kk = 2; kk <= 8; kk += 1) {
      const l =
        algo === "KMeans"
          ? runKMeans(pts, kk, seed).labels
          : runWard(pts, kk).labels;
      const s = silhouette(pts, l);
      if (s !== null && s > bestS) {
        bestS = s;
        bestK = kk;
      }
    }
    setK(bestK);
  }

  function reshuffle() {
    setSeed((s) => s + 1);
    setExtras([]);
    setFocus(null);
    setHover(null);
  }

  const hp = hover !== null ? pts[hover] : null;
  const hl = hover !== null ? labels[hover] : null;

  return (
    <Panel className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {ALGOS.map((a) => {
          const Icon = a.icon;
          const on = a.key === algo;
          return (
            <button
              key={a.key}
              type="button"
              aria-pressed={on}
              onClick={() => selectAlgo(a.key)}
              style={
                on
                  ? {
                      background: `linear-gradient(135deg, ${a.accent}, ${a.accent}D6)`,
                      color: "#FFFFFF",
                      borderColor: "transparent",
                      boxShadow: `0 10px 22px -12px ${a.accent}`,
                    }
                  : {
                      backgroundColor: T.card,
                      color: T.ink,
                      borderColor: T.border,
                    }
              }
              className="hiw-btn inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold"
            >
              <Icon className="h-3.5 w-3.5" />
              {a.name}
            </button>
          );
        })}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Btn onClick={reshuffle} className="py-2">
            <Shuffle className="h-3.5 w-3.5" />
            New data
          </Btn>
          <Btn
            onClick={() => {
              setExtras([]);
              setFocus(null);
            }}
            disabled={!extras.length}
            className="py-2"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear my points{extras.length ? ` (${extras.length})` : ""}
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          <div
            style={{ backgroundColor: T.subtle, borderColor: T.border }}
            className="relative rounded-2xl border p-2"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="block h-auto w-full cursor-crosshair select-none"
              onClick={handleAdd}
              onMouseLeave={() => setHover(null)}
            >
              {[0, 25, 50, 75, 100].map((t) => (
                <g key={t}>
                  <line
                    x1={sx(0)}
                    x2={sx(100)}
                    y1={sy(t)}
                    y2={sy(t)}
                    stroke={T.grid}
                  />
                  <line
                    x1={sx(t)}
                    x2={sx(t)}
                    y1={sy(0)}
                    y2={sy(100)}
                    stroke={T.grid}
                  />
                  <text
                    x={PL - 8}
                    y={sy(t) + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fontWeight="600"
                    fill={T.muted}
                  >
                    {t}
                  </text>
                  <text
                    x={sx(t)}
                    y={H - PB + 16}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill={T.muted}
                  >
                    {t}
                  </text>
                </g>
              ))}
              <text
                x={PL + PW / 2}
                y={H - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={T.text}
              >
                Annual Income (scaled)
              </text>
              <text
                x={13}
                y={PT + PH / 2}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={T.text}
                transform={`rotate(-90 13 ${PT + PH / 2})`}
              >
                Spending Score (scaled)
              </text>

              {algo === "DBSCAN" && hp && (
                <ellipse
                  cx={sx(hp.x)}
                  cy={sy(hp.y)}
                  rx={(eps / 100) * PW}
                  ry={(eps / 100) * PH}
                  fill={accent}
                  fillOpacity="0.08"
                  stroke={accent}
                  strokeDasharray="5 4"
                  strokeOpacity="0.7"
                />
              )}

              {pts.map((p, i) => {
                const l = labels[i];
                const dim = focus !== null && l !== focus;
                const isHover = hover === i;
                return (
                  <circle
                    key={`${seed}-${p.id}`}
                    className="hiw-dot hiw-pt cursor-pointer"
                    style={{ animationDelay: `${Math.min(i, 60) * 8}ms` }}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r={isHover ? 8 : p.id >= 1000 ? 6 : 5.5}
                    fill={colorOf(l)}
                    fillOpacity={dim ? 0.12 : 0.9}
                    stroke="#FFFFFF"
                    strokeWidth={isHover || p.id >= 1000 ? 2.4 : 1.4}
                    onMouseEnter={() => setHover(i)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setHover(i);
                    }}
                  />
                );
              })}

              {res.centroids.map((c, i) => (
                <g key={i} pointerEvents="none">
                  <circle
                    cx={sx(c.x)}
                    cy={sy(c.y)}
                    r="11"
                    fill="#FFFFFF"
                    fillOpacity="0.9"
                    stroke={T.ink}
                    strokeWidth="2"
                  />
                  <circle cx={sx(c.x)} cy={sy(c.y)} r="4" fill={T.ink} />
                </g>
              ))}
            </svg>

            {hp && (
              <div
                style={{
                  left: `${Math.min(78, Math.max(2, (sx(hp.x) / W) * 100 + 2))}%`,
                  top: `${Math.max(2, (sy(hp.y) / H) * 100 - 22)}%`,
                  backgroundColor: T.card,
                  borderColor: T.border,
                }}
                className="hiw-pop pointer-events-none absolute z-10 w-44 rounded-xl border p-2.5 shadow-[0_18px_36px_-18px_rgba(16,26,58,.5)]"
              >
                <div
                  style={{ color: T.ink }}
                  className="text-[11px] font-extrabold"
                >
                  {hp.id >= 1000 ? "Your customer" : `Customer #${hp.id}`}
                </div>
                <div
                  style={{ color: T.muted }}
                  className="mt-0.5 text-[10.5px] font-semibold tabular-nums"
                >
                  Income ≈ {Math.round(15 + hp.x * 1.1)}k$ · Score{" "}
                  {Math.round(hp.y)}
                </div>
                <div className="mt-1.5">
                  <Chip bg={`${colorOf(hl)}18`} color={colorOf(hl)}>
                    {hl === -1 ? "Noise (-1)" : `Cluster ${hl}`}
                  </Chip>
                </div>
              </div>
            )}
          </div>
          <p
            style={{ color: T.muted }}
            className="flex items-center gap-1.5 text-[11.5px] font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: accent }} />
            Click empty space to drop a new customer and watch the segments
            react. Hover a point to inspect it.
          </p>
        </div>

        <div className="space-y-4">
          <div
            style={{ backgroundColor: T.subtle, borderColor: T.border }}
            className="space-y-4 rounded-2xl border p-4"
          >
            <div style={{ color: accent }} className="text-xs font-extrabold">
              {meta.name} settings
            </div>
            {algo !== "DBSCAN" ? (
              <>
                <Slider
                  id="pg-k"
                  label="Clusters (K)"
                  value={k}
                  min={2}
                  max={Math.min(10, pts.length - 1)}
                  onChange={setK}
                  accent={accent}
                />
                <Btn
                  variant="soft"
                  accent={accent}
                  onClick={autoPick}
                  className="w-full"
                >
                  <Target className="h-3.5 w-3.5" />
                  Auto-pick best K
                </Btn>
              </>
            ) : (
              <>
                <Slider
                  id="pg-eps"
                  label="eps (radius)"
                  value={eps}
                  min={2}
                  max={20}
                  step={0.5}
                  onChange={setEps}
                  accent={accent}
                />
                <Slider
                  id="pg-min"
                  label="min_pts"
                  value={minPts}
                  min={2}
                  max={10}
                  onChange={setMinPts}
                  accent={accent}
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              ["Clusters", ids.length, accent],
              ["Silhouette", fmt(sil), silTone],
              ["Davies-Bouldin", fmt(db), "#2563EB"],
              [
                algo === "KMeans" ? "WCSS" : "Noise (-1)",
                algo === "KMeans" ? fmt(res.wcss, 0) : noiseCount,
                algo === "KMeans" ? "#7C3AED" : NOISE,
              ],
            ].map(([a, b, c]) => (
              <div
                key={a}
                style={{ backgroundColor: `${c}0D`, borderColor: `${c}33` }}
                className="rounded-xl border px-3 py-2"
              >
                <div
                  style={{ color: T.muted }}
                  className="text-[10.5px] font-bold"
                >
                  {a}
                </div>
                <div
                  key={String(b)}
                  style={{ color: c }}
                  className="hiw-pop text-lg font-extrabold tabular-nums"
                >
                  {b}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{ borderColor: T.border }}
            className="space-y-1.5 rounded-2xl border p-3"
          >
            <div className="flex items-center justify-between">
              <span style={{ color: T.ink }} className="text-xs font-extrabold">
                Legend
              </span>
              {focus !== null && (
                <button
                  type="button"
                  onClick={() => setFocus(null)}
                  style={{ color: accent }}
                  className="cursor-pointer text-[11px] font-bold"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="max-h-40 space-y-1 overflow-auto">
              {[...ids, ...(noiseCount ? [-1] : [])].map((l) => {
                const on = focus === l;
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setFocus(on ? null : l)}
                    style={{
                      backgroundColor: on ? `${colorOf(l)}14` : "transparent",
                      color: T.ink,
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-bold transition hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: colorOf(l) }}
                        className="h-2.5 w-2.5 rounded-full"
                      />
                      {l === -1 ? "Noise (-1)" : `Cluster ${l}`}
                    </span>
                    <span style={{ color: T.muted }} className="tabular-nums">
                      {counts[l]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function Accordion({ items, accentFor }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="space-y-2.5">
      {items.map((it, i) => {
        const on = open === i;
        const c = accentFor ? accentFor(it) : T.brand;
        return (
          <div
            key={it.q || it.name}
            style={{
              backgroundColor: on ? `${c}08` : T.card,
              borderColor: on ? `${c}55` : T.border,
            }}
            className="overflow-hidden rounded-2xl border transition-colors"
          >
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(on ? -1 : i)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <span style={{ color: T.ink }} className="text-sm font-extrabold">
                {it.q || it.name}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {it.dir && (
                  <Chip
                    bg={`${c}14`}
                    color={c}
                    className="hidden sm:inline-flex"
                  >
                    {it.dir}
                  </Chip>
                )}
                <ChevronDown
                  className="h-4 w-4 transition-transform duration-200"
                  style={{
                    color: c,
                    transform: on ? "rotate(180deg)" : "none",
                  }}
                />
              </span>
            </button>
            {on && (
              <div className="hiw-pop space-y-2.5 px-4 pb-4 text-xs leading-relaxed">
                {it.a ? (
                  <p style={{ color: T.text }} className="font-medium">
                    {it.a}
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <Chip bg={`${c}14`} color={c}>
                        Range {it.range}
                      </Chip>
                      <Chip bg={`${c}14`} color={c} className="sm:hidden">
                        {it.dir}
                      </Chip>
                    </div>
                    {[
                      ["What it reads", it.reads],
                      ["What good looks like", it.good],
                      ["Watch out", it.watch],
                    ].map(([a, b]) => (
                      <p
                        key={a}
                        style={{ color: T.text }}
                        className="font-medium"
                      >
                        <strong style={{ color: T.ink }}>{a}: </strong>
                        {b}
                      </p>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const STAGE_DEMOS = [
  StageDataset,
  StageFeatures,
  StageColumns,
  StageScaling,
  StagePCA,
  StageEval,
];

export default function HowItWorksPage() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [algo, setAlgo] = useState("KMeans");
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(
      () => setActive((a) => (a + 1) % STAGES.length),
      6000,
    );
    return () => clearInterval(id);
  }, [playing]);

  const stage = STAGES[active];
  const Demo = STAGE_DEMOS[active];
  const StageIcon = stage.icon;

  const scores = ALGOS.map(
    (_, ai) =>
      CRITERIA.filter((c) => picked.includes(c.id) && c.vals[ai]).length,
  );
  const topScore = Math.max(...scores);

  function goStage(i) {
    setPlaying(false);
    setActive(i);
  }

  function tryAlgo(key) {
    setAlgo(key);
    jump("hiw-playground");
  }

  const nav = [
    ["hiw-pipeline", "Pipeline", GitBranch],
    ["hiw-algorithms", "Algorithms", Cpu],
    ["hiw-playground", "Playground", Play],
    ["hiw-compare", "Compare", Target],
    ["hiw-metrics", "Metrics", Gauge],
    ["hiw-faq", "FAQ", HelpCircle],
  ];

  return (
    <div className="hiw-root">
      <style>{HIW_CSS}</style>
      <div className="mx-auto min-w-0 max-w-[1440px] space-y-8">
        <header
          style={{
            borderColor: T.border,
            backgroundColor: T.card,
            backgroundImage:
              "radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.16), transparent 55%), radial-gradient(ellipse at 100% 0%, rgba(14,165,233,.13), transparent 50%), radial-gradient(ellipse at 60% 130%, rgba(244,114,182,.12), transparent 55%)",
          }}
          className="hiw-panel hiw-rise relative overflow-hidden rounded-3xl border px-5 py-7 sm:px-8 sm:py-9"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Chip bg={T.brandSoft} color={T.brand}>
              <Sparkles className="h-3.5 w-3.5" />
              6-Stage ML Pipeline
            </Chip>
            <Chip bg="#FFF1E8" color="#C2410C">
              3 Clustering Algorithms
            </Chip>
            <Chip bg={T.successSoft} color="#065F46">
              Live Playground
            </Chip>
          </div>
          <h1
            style={{ color: T.ink }}
            className="mt-4 max-w-3xl text-2xl font-extrabold tracking-tight sm:text-[34px] sm:leading-tight"
          >
            How It Works & Model Architecture
          </h1>
          <p
            style={{ color: T.muted }}
            className="mt-2.5 max-w-2xl text-sm leading-relaxed"
          >
            End-to-end engineering pipeline connecting FastAPI ML inference with
            an interactive React analytics client. Touch every stage, tweak the
            numbers and run the algorithms yourself.
          </p>
          <nav aria-label="Page sections" className="mt-6 flex flex-wrap gap-2">
            {nav.map(([id, label, Icon], i) => (
              <button
                key={id}
                type="button"
                onClick={() => jump(id)}
                style={{
                  backgroundColor: "rgba(255,255,255,.85)",
                  borderColor: T.border,
                  color: T.ink,
                  animationDelay: `${i * 60}ms`,
                }}
                className="hiw-btn hiw-rise inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
              >
                <Icon className="h-3.5 w-3.5" style={{ color: T.brand }} />
                {label}
              </button>
            ))}
          </nav>
        </header>

        <section id="hiw-pipeline" className="scroll-mt-4 space-y-4">
          <SectionHead
            icon={GitBranch}
            accent={stage.accent}
            title="End-to-End Workflow"
            sub="Data ingestion, feature engineering, preprocessing, and cluster evaluation. Pick a stage to try its demo."
          >
            <div className="flex items-center gap-2">
              <Btn
                onClick={() =>
                  goStage((active + STAGES.length - 1) % STAGES.length)
                }
                className="px-3 py-2"
                aria-label="Previous stage"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </Btn>
              <Btn
                variant={playing ? "accent" : "secondary"}
                accent={stage.accent}
                onClick={() => setPlaying((p) => !p)}
                className="py-2"
              >
                {playing ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {playing ? "Pause tour" : "Auto tour"}
              </Btn>
              <Btn
                onClick={() => goStage((active + 1) % STAGES.length)}
                className="px-3 py-2"
                aria-label="Next stage"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </Btn>
            </div>
          </SectionHead>

          <div
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") goStage((active + 1) % STAGES.length);
              if (e.key === "ArrowLeft")
                goStage((active + STAGES.length - 1) % STAGES.length);
            }}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
          >
            {STAGES.map((st, i) => {
              const Icon = st.icon;
              const on = i === active;
              const done = i < active;
              return (
                <button
                  key={st.step}
                  type="button"
                  aria-pressed={on}
                  onClick={() => goStage(i)}
                  style={{
                    borderColor: on
                      ? st.accent
                      : done
                        ? `${st.accent}55`
                        : T.border,
                    backgroundColor: on ? `${st.accent}0F` : T.card,
                    boxShadow: on
                      ? `0 0 0 3px ${st.accent}1F, 0 20px 36px -26px ${st.accent}`
                      : "0 1px 2px rgba(16,26,58,.04)",
                  }}
                  className="hiw-lift cursor-pointer overflow-hidden rounded-2xl border p-3.5 text-left"
                >
                  <div className="flex items-center justify-between">
                    <span
                      style={
                        on
                          ? {
                              background: `linear-gradient(135deg, ${st.accent}, ${st.accent}CC)`,
                              color: "#FFFFFF",
                            }
                          : {
                              backgroundColor: `${st.accent}14`,
                              color: st.accent,
                            }
                      }
                      className="grid h-9 w-9 place-items-center rounded-xl transition"
                    >
                      {done ? (
                        <Check className="h-4 w-4" strokeWidth={3} />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </span>
                    <span
                      style={{ color: st.accent }}
                      className="text-[11px] font-extrabold tabular-nums"
                    >
                      {st.step}
                    </span>
                  </div>
                  <div
                    style={{ color: T.ink }}
                    className="mt-2.5 text-xs font-extrabold"
                  >
                    {st.short}
                  </div>
                  <div
                    style={{ backgroundColor: T.grid }}
                    className="mt-2 h-1 overflow-hidden rounded-full"
                  >
                    {on && playing ? (
                      <div
                        key={`${active}-play`}
                        style={{
                          backgroundColor: st.accent,
                          animation: "hiwBar 6s linear both",
                        }}
                        className="h-full"
                      />
                    ) : (
                      <div
                        style={{
                          width: on || done ? "100%" : "0%",
                          backgroundColor: st.accent,
                          transition: "width .4s ease",
                        }}
                        className="h-full"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <Panel
            key={stage.step}
            className="hiw-slide grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-5"
            style={{
              backgroundImage: `radial-gradient(ellipse at 0% 0%, ${stage.accent}12, transparent 55%)`,
            }}
          >
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center gap-3">
                <span
                  style={{
                    background: `linear-gradient(135deg, ${stage.accent}, ${stage.accent}CC)`,
                    color: "#FFFFFF",
                  }}
                  className="hiw-float grid h-12 w-12 place-items-center rounded-2xl"
                >
                  <StageIcon className="h-5 w-5" />
                </span>
                <div>
                  <div
                    style={{ color: stage.accent }}
                    className="text-[11.5px] font-extrabold"
                  >
                    Stage {stage.step} of 06
                  </div>
                  <h3
                    style={{ color: T.ink }}
                    className="text-lg font-extrabold tracking-tight"
                  >
                    {stage.title}
                  </h3>
                </div>
              </div>
              <p
                style={{ color: T.text }}
                className="text-sm font-medium leading-relaxed"
              >
                {stage.detail}
              </p>
              <div
                style={{
                  backgroundColor: `${stage.accent}0D`,
                  borderColor: `${stage.accent}33`,
                }}
                className="flex gap-2.5 rounded-2xl border p-3.5"
              >
                <Lightbulb
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: stage.accent }}
                />
                <p
                  style={{ color: T.text }}
                  className="text-xs font-medium leading-relaxed"
                >
                  {stage.why}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  ["Goes in", stage.input],
                  ["Comes out", stage.output],
                ].map(([a, b]) => (
                  <div
                    key={a}
                    style={{ backgroundColor: T.subtle, borderColor: T.border }}
                    className="rounded-xl border px-3 py-2.5"
                  >
                    <div
                      style={{ color: T.muted }}
                      className="text-[10.5px] font-bold"
                    >
                      {a}
                    </div>
                    <div
                      style={{ color: T.ink }}
                      className="mt-0.5 text-xs font-extrabold"
                    >
                      {b}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div
              style={{ backgroundColor: T.card, borderColor: T.border }}
              className="rounded-3xl border p-4 sm:p-5 lg:col-span-3"
            >
              <div className="mb-3 flex items-center gap-2">
                <Chip bg={`${stage.accent}14`} color={stage.accent}>
                  <Sparkles className="h-3 w-3" />
                  Interactive demo
                </Chip>
              </div>
              <Demo accent={stage.accent} />
            </div>
          </Panel>
        </section>

        <section id="hiw-algorithms" className="scroll-mt-4 space-y-4">
          <SectionHead
            icon={Cpu}
            title="The Three Algorithms"
            sub="Each one defines a cluster in a different way. Open any card in the playground to see it work."
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {ALGOS.map((a, i) => {
              const Icon = a.icon;
              return (
                <div
                  key={a.key}
                  style={{
                    borderColor: T.border,
                    backgroundColor: T.card,
                    animationDelay: `${i * 90}ms`,
                    backgroundImage: `radial-gradient(ellipse at 100% 0%, ${a.accent}12, transparent 55%)`,
                  }}
                  className="hiw-lift hiw-rise hiw-panel flex flex-col justify-between gap-4 rounded-3xl border p-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{
                          background: `linear-gradient(135deg, ${a.accent}, ${a.accent}CC)`,
                          color: "#FFFFFF",
                        }}
                        className="grid h-11 w-11 place-items-center rounded-2xl"
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <Chip bg={`${a.accent}14`} color={a.accent}>
                        {a.tag}
                      </Chip>
                    </div>
                    <h3
                      style={{ color: a.accent }}
                      className="text-base font-extrabold"
                    >
                      {a.name}
                    </h3>
                    <p
                      style={{ color: T.text }}
                      className="text-xs font-medium leading-relaxed"
                    >
                      {a.description}
                    </p>
                    <div className="space-y-2">
                      <div className="space-y-1">
                        {a.bestFor.map((t) => (
                          <div
                            key={t}
                            style={{ color: T.text }}
                            className="flex items-start gap-2 text-xs font-semibold"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              style={{ color: T.success }}
                              strokeWidth={3}
                            />
                            {t}
                          </div>
                        ))}
                      </div>
                      <div className="space-y-1">
                        {a.watch.map((t) => (
                          <div
                            key={t}
                            style={{ color: T.muted }}
                            className="flex items-start gap-2 text-xs font-semibold"
                          >
                            <X
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              style={{ color: T.warn }}
                              strokeWidth={3}
                            />
                            {t}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Btn
                    variant="accent"
                    accent={a.accent}
                    onClick={() => tryAlgo(a.key)}
                    className="w-full py-3"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Try {a.name} live
                  </Btn>
                </div>
              );
            })}
          </div>
        </section>

        <section id="hiw-playground" className="scroll-mt-4 space-y-4">
          <SectionHead
            icon={Play}
            accent="#EC4899"
            title="Clustering Playground"
            sub="Real K-Means, DBSCAN and Ward clustering run in your browser on a small customer sample. Change a setting and the result recomputes instantly."
          />
          <Playground algo={algo} setAlgo={setAlgo} />
        </section>

        <section id="hiw-compare" className="scroll-mt-4 space-y-4">
          <SectionHead
            icon={Target}
            accent="#0F766E"
            title="Which Algorithm Fits You?"
            sub="Tick what matters for your dataset. The best matching algorithm lights up."
          />
          <Panel className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap gap-2">
              {CRITERIA.map((c) => {
                const on = picked.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setPicked((p) =>
                        p.includes(c.id)
                          ? p.filter((x) => x !== c.id)
                          : [...p, c.id],
                      )
                    }
                    style={{
                      backgroundColor: on ? "#0F766E" : T.card,
                      borderColor: on ? "#0F766E" : T.border,
                      color: on ? "#FFFFFF" : T.ink,
                    }}
                    className="hiw-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold"
                  >
                    {on && <Check className="h-3 w-3" strokeWidth={3} />}
                    {c.label}
                  </button>
                );
              })}
              {picked.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPicked([])}
                  style={{ color: T.muted }}
                  className="cursor-pointer px-2 text-xs font-bold hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {ALGOS.map((a, ai) => {
                const best =
                  picked.length > 0 && scores[ai] === topScore && topScore > 0;
                return (
                  <div
                    key={a.key}
                    style={{
                      borderColor: best ? a.accent : T.border,
                      backgroundColor: best ? `${a.accent}0A` : T.card,
                      boxShadow: best ? `0 0 0 3px ${a.accent}22` : "none",
                      opacity: picked.length > 0 && !best ? 0.6 : 1,
                      transition: "all .3s ease",
                    }}
                    className="rounded-2xl border p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        style={{ color: a.accent }}
                        className="text-sm font-extrabold"
                      >
                        {a.name}
                      </span>
                      {best ? (
                        <Chip bg={a.accent} color="#FFFFFF" className="hiw-pop">
                          Best match
                        </Chip>
                      ) : (
                        picked.length > 0 && (
                          <Chip
                            bg={T.subtle2}
                            color={T.muted}
                            className="tabular-nums"
                          >
                            {scores[ai]}/{picked.length}
                          </Chip>
                        )
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {CRITERIA.map((c) => {
                        const yes = c.vals[ai];
                        const sel = picked.includes(c.id);
                        return (
                          <div
                            key={c.id}
                            style={{
                              backgroundColor: sel
                                ? yes
                                  ? T.successSoft
                                  : T.dangerSoft
                                : "transparent",
                              color: sel ? T.ink : T.muted,
                            }}
                            className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11.5px] font-semibold transition-colors"
                          >
                            <span>{c.label}</span>
                            {yes ? (
                              <Check
                                className="h-3.5 w-3.5 shrink-0"
                                style={{ color: T.success }}
                                strokeWidth={3}
                              />
                            ) : (
                              <X
                                className="h-3.5 w-3.5 shrink-0"
                                style={{ color: T.axis }}
                                strokeWidth={3}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </section>

        <section id="hiw-metrics" className="scroll-mt-4 space-y-4">
          <SectionHead
            icon={Gauge}
            accent="#2563EB"
            title="How Clusters Are Judged"
            sub="Open a metric to see what it measures and how to read it."
          />
          <Panel className="p-4 sm:p-5">
            <Accordion items={METRICS} accentFor={(m) => m.accent} />
          </Panel>
        </section>

        <section id="hiw-faq" className="scroll-mt-4 space-y-4 pb-4">
          <SectionHead
            icon={HelpCircle}
            accent="#BE185D"
            title="Quick Answers"
            sub="Common questions about the pipeline and the results."
          />
          <Panel className="p-4 sm:p-5">
            <Accordion items={FAQS} accentFor={() => "#BE185D"} />
          </Panel>
        </section>
      </div>
    </div>
  );
}
