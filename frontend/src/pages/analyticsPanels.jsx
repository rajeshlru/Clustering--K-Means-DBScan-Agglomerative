import { useEffect, useMemo, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Maximize2,
  Minimize2,
  Crosshair,
  Layers,
  LayoutDashboard,
  ScatterChart,
  BarChart3,
  SlidersHorizontal,
  Users,
  Activity,
  Table,
  BookOpen,
} from "lucide-react";

export const NOISE_COLOR_LIGHT = "#DC2626";
export const NOISE_COLOR_DARK = "#F87171";

export const CLUSTER_PALETTE_LIGHT = [
  "#4F46E5",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#0284C7",
  "#DB2777",
  "#0D9488",
  "#EA580C",
  "#4338CA",
  "#15803D",
];

export const CLUSTER_PALETTE_DARK = [
  "#818CF8",
  "#34D399",
  "#FBBF24",
  "#A78BFA",
  "#38BDF8",
  "#F472B6",
  "#2DD4BF",
  "#FB923C",
  "#6366F1",
  "#4ADE80",
];

const CATEGORY_LIGHT = [
  "#0F766E",
  "#B45309",
  "#4338CA",
  "#BE185D",
  "#1D4ED8",
  "#15803D",
];
const CATEGORY_DARK = [
  "#2DD4BF",
  "#FBBF24",
  "#818CF8",
  "#F472B6",
  "#60A5FA",
  "#4ADE80",
];

export function buildAnalyticsTabs(algo) {
  const analysisLabel =
    algo === "KMeans"
      ? "Elbow & Silhouette"
      : algo === "DBSCAN"
        ? "Density & Noise"
        : "Ward Evaluation";

  return [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "scatter", label: "Cluster Scatter", icon: ScatterChart },
    { id: "distribution", label: "Distribution", icon: BarChart3 },
    { id: "features", label: "Feature Profiles", icon: SlidersHorizontal },
    { id: "demographics", label: "Demographics", icon: Users },
    { id: "analysis", label: analysisLabel, icon: Activity },
    { id: "records", label: "Customer Records", icon: Table },
    { id: "about", label: "How It Works", icon: BookOpen },
  ];
}

export const isNoiseCluster = (v) => Number(v) === -1;
export const formatClusterLabel = (c) =>
  isNoiseCluster(c) ? "Noise (-1)" : `Cluster ${c}`;

export function getClusterColor(clusterId, clusterIds, isDark) {
  if (isNoiseCluster(clusterId))
    return isDark ? NOISE_COLOR_DARK : NOISE_COLOR_LIGHT;
  const real = [...new Set((clusterIds || []).map(Number))]
    .filter((c) => c !== -1)
    .sort((a, b) => a - b);
  const idx = Math.max(0, real.indexOf(Number(clusterId)));
  const palette = isDark ? CLUSTER_PALETTE_DARK : CLUSTER_PALETTE_LIGHT;
  return palette[idx % palette.length];
}

export function tok(isDark) {
  return isDark
    ? {
        card: "#111827",
        sub: "#0B101B",
        border: "#1E293B",
        text: "#F8FAFC",
        heading: "#FFFFFF",
        muted: "#94A3B8",
        track: "#1E293B",
        axis: "#94A3B8",
        tip: "#0F172A",
      }
    : {
        card: "#FFFFFF",
        sub: "#F8FAFC",
        border: "#CBD5E1",
        text: "#0F172A",
        heading: "#020617",
        muted: "#475569",
        track: "#E2E8F0",
        axis: "#334155",
        tip: "#FFFFFF",
      };
}

const clusterIdsOf = (rows) =>
  [...new Set(rows.map((r) => Number(r.Assigned_Cluster)))].sort(
    (a, b) => a - b,
  );

function PillTabs({ items, value, onChange, isDark, accent }) {
  const T = tok(isDark);
  return (
    <div role="tablist" className="flex flex-wrap gap-1.5">
      {items.map((it) => {
        const on = it === value;
        return (
          <button
            key={it}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(it)}
            style={
              on
                ? {
                    backgroundColor: accent,
                    borderColor: accent,
                    color: "#FFFFFF",
                  }
                : {
                    backgroundColor: T.sub,
                    borderColor: T.border,
                    color: T.text,
                  }
            }
            className="px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors"
          >
            {it}
          </button>
        );
      })}
    </div>
  );
}

function Card({ isDark, children, className = "" }) {
  const T = tok(isDark);
  return (
    <div
      style={{ backgroundColor: T.card, borderColor: T.border, color: T.text }}
      className={`rounded-2xl border p-5 ${className}`}
    >
      {children}
    </div>
  );
}

function Heading({ title, sub, isDark }) {
  const T = tok(isDark);
  return (
    <div className="mb-4">
      <h3
        style={{ color: T.heading }}
        className="text-base font-extrabold tracking-tight"
      >
        {title}
      </h3>
      {sub && (
        <p style={{ color: T.muted }} className="text-xs mt-0.5">
          {sub}
        </p>
      )}
    </div>
  );
}

export function usePaged(items, size = 10) {
  const [p, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(p, pages);
  const i = (page - 1) * size;
  return {
    page,
    pages,
    setPage,
    slice: items.slice(i, i + size),
    start: items.length ? i + 1 : 0,
    end: Math.min(i + size, items.length),
    total: items.length,
  };
}

export function Pager({ pg, isDark, noun = "items" }) {
  const T = tok(isDark);
  if (pg.pages <= 1) return null;
  const b = { backgroundColor: T.sub, borderColor: T.border, color: T.text };
  return (
    <div
      style={{ color: T.muted }}
      className="flex items-center justify-between gap-2 text-[11px] font-semibold"
    >
      <span className="tabular-nums">
        {pg.start}–{pg.end} of {pg.total} {noun}
      </span>
      <span className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={pg.page <= 1}
          onClick={() => pg.setPage(pg.page - 1)}
          style={b}
          className="cg-lift w-7 h-7 rounded-lg border grid place-items-center disabled:opacity-30"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span style={{ color: T.text }} className="px-2 tabular-nums">
          {pg.page} / {pg.pages}
        </span>
        <button
          type="button"
          aria-label="Next page"
          disabled={pg.page >= pg.pages}
          onClick={() => pg.setPage(pg.page + 1)}
          style={b}
          className="cg-lift w-7 h-7 rounded-lg border grid place-items-center disabled:opacity-30"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </span>
    </div>
  );
}

export function Select({
  value,
  options,
  onChange,
  isDark,
  label,
  minWidth = 150,
}) {
  const T = tok(isDark);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", out);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const cur =
    options.find((o) => String(o.value) === String(value)) || options[0];
  const dot = (c) =>
    c && (
      <span
        className="w-2.5 h-2.5 rounded-sm shrink-0"
        style={{ backgroundColor: c }}
      />
    );
  return (
    <div ref={ref} className="relative" style={{ minWidth }}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{
          backgroundColor: T.sub,
          borderColor: open ? T.text : T.border,
          color: T.text,
        }}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-colors"
      >
        <span className="flex items-center gap-2 truncate">
          {dot(cur?.color)}
          {cur?.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul
          role="listbox"
          style={{ backgroundColor: T.card, borderColor: T.border }}
          className="cg-pop absolute right-0 z-40 mt-1.5 w-full min-w-[190px] max-h-72 overflow-y-auto rounded-xl border p-1 shadow-2xl"
        >
          {options.map((o) => {
            const on = String(o.value) === String(value);
            return (
              <li
                key={o.value}
                role="option"
                aria-selected={on}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                style={{
                  backgroundColor: on ? T.sub : "transparent",
                  color: T.text,
                }}
                className="cg-opt flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {dot(o.color)}
                  {o.label}
                </span>
                {on && <Check className="w-3.5 h-3.5" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function InteractiveClusterScatter({
  title,
  subtitle,
  points,
  assignments = [],
  selectedClusterFilter = "ALL",
  onToggleClusterFilter,
  onExplorePoints,
  onBackToClusters,
  emphasizeNoise = false,
  mode = "clusters",
  isDark = false,
}) {
  const T = tok(isDark);
  const [hoverCluster, setHoverCluster] = useState(null);
  const [hidden, setHidden] = useState([]);
  const [hoverPt, setHoverPt] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [full, setFull] = useState(false);
  const isPoints = mode === "points";

  useEffect(() => {
    if (!full) return undefined;
    const esc = (e) => {
      if (e.key === "Escape") setFull(false);
    };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [full]);

  const data = useMemo(
    () =>
      (points || [])
        .map((p, i) => {
          const rec = assignments[i] || {};
          const c = p.cluster ?? rec.Assigned_Cluster ?? 0;
          return {
            i,
            x: Number(p.x),
            y: Number(p.y),
            cluster: c,
            key: String(c),
            id: rec.Customer || `Record #${i + 1}`,
            feats: Object.entries(rec).filter(
              ([k]) =>
                !["Assigned_Cluster", "Segment_Label", "Customer"].includes(k),
            ),
          };
        })
        .filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y)),
    [points, assignments],
  );

  const legend = useMemo(() => {
    const counts = {};
    data.forEach((d) => {
      counts[d.key] = (counts[d.key] || 0) + 1;
    });
    return Object.keys(counts)
      .map(Number)
      .sort((a, b) => a - b)
      .map((c) => ({ cluster: c, key: String(c), count: counts[String(c)] }));
  }, [data]);
  const pg = usePaged(legend, 10);

  if (!data.length)
    return (
      <p style={{ color: T.muted }} className="text-xs py-10 text-center">
        No PCA coordinates are available for this run.
      </p>
    );

  const ids = legend.map((l) => l.cluster);
  const filtered = selectedClusterFilter !== "ALL";
  const visible = data.filter(
    (d) =>
      !hidden.includes(d.key) &&
      (!filtered || d.key === String(selectedClusterFilter)),
  );
  const W = 760,
    H = full ? 520 : 460,
    pl = 52,
    pr = 18,
    ptp = 16,
    pb = 44;
  const src = visible.length ? visible : data;
  const ext = (a) => {
    let lo = Math.min(...a),
      hi = Math.max(...a);
    if (lo === hi) {
      lo -= 1;
      hi += 1;
    }
    const pad = (hi - lo) * 0.06;
    return [lo - pad, hi + pad];
  };
  const [x0, x1] = ext(src.map((d) => d.x));
  const [y0, y1] = ext(src.map((d) => d.y));
  const sx = (v) => pl + ((v - x0) / (x1 - x0)) * (W - pl - pr);
  const sy = (v) => H - pb - ((v - y0) / (y1 - y0)) * (H - ptp - pb);
  const btn = { backgroundColor: T.sub, borderColor: T.border, color: T.text };
  const toggleFilter = (key) =>
    onToggleClusterFilter?.(
      String(selectedClusterFilter) === key ? "ALL" : key,
    );
  const resetView = () => {
    setHidden([]);
    setPinned(null);
    onToggleClusterFilter?.("ALL");
  };
  const shown = pinned || hoverPt;
  const viewKey = `${selectedClusterFilter}|${hidden.join(",")}`;

  const chart = (
    <div
      style={{ backgroundColor: T.sub, borderColor: T.border }}
      className="rounded-2xl border p-3"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto block select-none"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const xv = x0 + t * (x1 - x0),
            yv = y0 + t * (y1 - y0);
          return (
            <g key={t}>
              <line
                x1={pl}
                x2={W - pr}
                y1={sy(yv)}
                y2={sy(yv)}
                stroke={T.track}
                strokeDasharray="3 3"
              />
              <line
                x1={sx(xv)}
                x2={sx(xv)}
                y1={ptp}
                y2={H - pb}
                stroke={T.track}
                strokeDasharray="3 3"
              />
              <text
                x={pl - 8}
                y={sy(yv) + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fontWeight="600"
                fill={T.muted}
              >
                {yv.toFixed(1)}
              </text>
              <text
                x={sx(xv)}
                y={H - pb + 15}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill={T.muted}
              >
                {xv.toFixed(1)}
              </text>
            </g>
          );
        })}
        <line
          x1={pl}
          x2={pl}
          y1={ptp}
          y2={H - pb}
          stroke={T.axis}
          strokeWidth="1.2"
        />
        <line
          x1={pl}
          x2={W - pr}
          y1={H - pb}
          y2={H - pb}
          stroke={T.axis}
          strokeWidth="1.2"
        />
        <g key={viewKey}>
          {visible.map((d, n) => {
            const isNoise = isNoiseCluster(d.cluster);
            const faded =
              hoverCluster !== null
                ? d.key !== hoverCluster
                : emphasizeNoise && !isNoise;
            const on = shown?.i === d.i;
            const radius = on
              ? 7.5
              : faded
                ? 3.2
                : emphasizeNoise && isNoise
                  ? 6
                  : 4.6;
            const opacity = faded
              ? emphasizeNoise && hoverCluster === null
                ? 0.22
                : 0.1
              : isPoints && shown && !on
                ? 0.55
                : 0.94;
            return (
              <circle
                key={d.i}
                cx={sx(d.x)}
                cy={sy(d.y)}
                r={radius}
                fill={getClusterColor(d.cluster, ids, isDark)}
                fillOpacity={opacity}
                stroke={
                  on
                    ? T.text
                    : emphasizeNoise && isNoise
                      ? isDark
                        ? "#FECACA"
                        : "#7F1D1D"
                      : "none"
                }
                strokeWidth={
                  on ? "2.2" : emphasizeNoise && isNoise ? "1.3" : "0"
                }
                className={`cg-dot ${isPoints ? "cursor-crosshair" : ""}`}
                style={{
                  animationDelay: `${Math.min(n * 2, 500)}ms`,
                  transformOrigin: `${sx(d.x)}px ${sy(d.y)}px`,
                  transition:
                    "fill-opacity 220ms cubic-bezier(.22,1,.36,1), r 200ms cubic-bezier(.22,1,.36,1), stroke-width 180ms ease",
                }}
                onMouseEnter={isPoints ? () => setHoverPt(d) : undefined}
                onMouseLeave={isPoints ? () => setHoverPt(null) : undefined}
                onClick={
                  isPoints
                    ? () => setPinned((p) => (p?.i === d.i ? null : d))
                    : undefined
                }
              />
            );
          })}
        </g>
        <text
          x={(pl + W - pr) / 2}
          y={H - 6}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={T.heading}
        >
          Principal Component 1 (PC1)
        </text>
        <text
          x={14}
          y={(ptp + H - pb) / 2}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={T.heading}
          transform={`rotate(-90 14 ${(ptp + H - pb) / 2})`}
        >
          Principal Component 2 (PC2)
        </text>
      </svg>
    </div>
  );

  const legendPanel = (
    <aside
      aria-label="Cluster legend"
      style={{ backgroundColor: T.card, borderColor: T.border }}
      className="rounded-2xl border p-3 space-y-1.5"
    >
      <div
        style={{ color: T.muted }}
        className="flex justify-between text-[11px] font-bold px-1 pb-1"
      >
        <span>LEGEND · {legend.length} groups</span>
        <span>Hover · Click to isolate</span>
      </div>
      <div key={pg.page} className="cg-fade space-y-1.5">
        {pg.slice.map((item, n) => {
          const color = getClusterColor(item.cluster, ids, isDark);
          const isHidden = hidden.includes(item.key);
          const isFiltered = String(selectedClusterFilter) === item.key;
          const isHover = hoverCluster === item.key;
          return (
            <div
              key={item.key}
              role="button"
              tabIndex={0}
              onClick={() => toggleFilter(item.key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleFilter(item.key);
                }
              }}
              onMouseEnter={() => setHoverCluster(item.key)}
              onMouseLeave={() => setHoverCluster(null)}
              style={{
                borderColor: isFiltered || isHover ? color : T.border,
                backgroundColor: isFiltered
                  ? `${color}22`
                  : isHover
                    ? `${color}14`
                    : T.card,
                animation: `cgPop .3s ${n * 35}ms both`,
              }}
              className={`h-10 flex items-center justify-between gap-2 px-3 rounded-xl border text-xs cursor-pointer transition-all duration-150 ${isHover ? "translate-x-1" : ""} ${isHidden ? "opacity-50" : ""}`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-3 h-3 rounded-sm shrink-0 transition-transform ${isHover || isFiltered ? "scale-125" : ""}`}
                  style={{ backgroundColor: color }}
                />
                <span
                  style={{
                    color: isNoiseCluster(item.cluster) ? color : T.heading,
                  }}
                  className={`font-bold truncate ${isHidden ? "line-through" : ""}`}
                >
                  {formatClusterLabel(item.cluster)}
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <b className="tabular-nums">{item.count}</b>
                <button
                  type="button"
                  aria-label={`${isHidden ? "Show" : "Hide"} ${formatClusterLabel(item.cluster)}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHidden((h) =>
                      h.includes(item.key)
                        ? h.filter((k) => k !== item.key)
                        : [...h, item.key],
                    );
                  }}
                  style={btn}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[11px] font-semibold"
                >
                  {isHidden ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <EyeOff className="w-3 h-3" />
                  )}
                  {isHidden ? "Show" : "Hide"}
                </button>
              </span>
            </div>
          );
        })}
      </div>
      <div className="pt-1.5">
        <Pager pg={pg} isDark={isDark} noun="groups" />
      </div>
    </aside>
  );

  const details = (
    <aside
      style={{
        backgroundColor: T.card,
        borderColor: shown
          ? getClusterColor(shown.cluster, ids, isDark)
          : T.border,
      }}
      className="rounded-2xl border p-4 transition-all duration-300 ease-out h-full"
    >
      <div
        style={{ color: T.muted }}
        className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider mb-3"
      >
        <span>Point details</span>
        {pinned && (
          <button
            type="button"
            onClick={() => setPinned(null)}
            style={btn}
            className="cg-lift normal-case tracking-normal px-2.5 py-1 rounded-md border font-semibold transition-all duration-200"
          >
            Unpin
          </button>
        )}
      </div>
      {shown ? (
        <div key={shown.i} className="cg-smooth-pin space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <b style={{ color: T.heading }} className="text-base">
              {shown.id}
            </b>
            <span
              style={{
                backgroundColor: getClusterColor(shown.cluster, ids, isDark),
              }}
              className="px-2 py-0.5 rounded-md text-white text-[11px] font-bold"
            >
              {formatClusterLabel(shown.cluster)}
            </span>
            {pinned?.i === shown.i && (
              <span
                style={{ color: T.muted }}
                className="text-[11px] font-semibold"
              >
                pinned
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              ["PC1", shown.x.toFixed(2)],
              ["PC2", shown.y.toFixed(2)],
              ...shown.feats,
            ].map(([k, v], n) => (
              <div
                key={k}
                style={{
                  backgroundColor: T.sub,
                  borderColor: T.border,
                  animation: `cgSmoothPin .28s cubic-bezier(.22,1,.36,1) ${n * 22}ms both`,
                }}
                className="rounded-lg border px-2.5 py-1.5 min-w-0"
              >
                <div
                  style={{ color: T.muted }}
                  className="text-[10px] font-bold uppercase tracking-wide truncate"
                >
                  {k}
                </div>
                <div className="text-xs font-bold tabular-nums truncate">
                  {String(v)}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          key="unpinned-state"
          style={{ color: T.muted }}
          className="cg-fade text-xs leading-relaxed space-y-2"
        >
          <p>
            <b style={{ color: T.heading }}>Hover</b> a point to preview a
            customer.
          </p>
          <p>
            <b style={{ color: T.heading }}>Click</b> a point to pin its details
            here; click it again or press Unpin to release.
          </p>
        </div>
      )}
    </aside>
  );

  return (
    <div
      className={
        full
          ? "fixed inset-0 z-50 overflow-y-auto p-4 sm:p-8 cg-backdrop"
          : "min-w-0"
      }
      style={
        full
          ? {
              backgroundColor: isDark
                ? "rgba(2,6,23,.92)"
                : "rgba(241,245,249,.95)",
            }
          : undefined
      }
    >
      <div
        className={
          full
            ? "max-w-[1500px] mx-auto rounded-2xl border p-6 cg-modal space-y-4"
            : "space-y-4"
        }
        style={
          full
            ? { backgroundColor: T.card, borderColor: T.border, color: T.text }
            : undefined
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-2">
            <div>
              <h3
                style={{ color: T.heading }}
                className="text-base font-extrabold tracking-tight"
              >
                {title}
              </h3>
              {subtitle && (
                <p style={{ color: T.muted }} className="text-xs mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
            {(onExplorePoints || onBackToClusters) && (
              <div
                role="tablist"
                aria-label="Scatter sub-views"
                style={{ backgroundColor: T.sub, borderColor: T.border }}
                className="inline-flex items-center p-1 rounded-xl border gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isPoints}
                  onClick={() => !isPoints || onBackToClusters?.()}
                  style={
                    !isPoints
                      ? {
                          backgroundColor: isDark ? "#2563EB" : "#0F172A",
                          color: "#FFFFFF",
                        }
                      : { color: T.muted }
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Cluster Scatter</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isPoints}
                  onClick={() => isPoints || onExplorePoints?.()}
                  style={
                    isPoints
                      ? {
                          backgroundColor: isDark ? "#2563EB" : "#0F172A",
                          color: "#FFFFFF",
                        }
                      : { color: T.muted }
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Point Explorer</span>
                </button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {!isPoints && (
              <button
                type="button"
                style={btn}
                className="cg-lift px-2.5 py-1.5 rounded-lg border font-semibold"
                onClick={() => setHidden(legend.map((l) => l.key))}
              >
                Hide All
              </button>
            )}
            <button
              type="button"
              style={btn}
              className="cg-lift inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold"
              onClick={() => setFull((f) => !f)}
            >
              {full ? (
                <>
                  <Minimize2 className="w-3 h-3" /> Exit full screen
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" /> Full screen
                </>
              )}
            </button>
          </div>
        </div>

        {(filtered || hidden.length > 0) && (
          <div
            style={{
              backgroundColor: T.sub,
              borderColor: filtered
                ? getClusterColor(selectedClusterFilter, ids, isDark)
                : T.border,
            }}
            className="cg-pop flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
          >
            <span className="font-semibold">
              {filtered ? (
                <>
                  Showing only{" "}
                  <b>{formatClusterLabel(selectedClusterFilter)}</b>
                </>
              ) : (
                <>
                  {hidden.length} of {legend.length} groups hidden
                </>
              )}
              <span style={{ color: T.muted }}>
                {" "}
                · other points are hidden from the chart
              </span>
            </span>
            <button
              type="button"
              onClick={resetView}
              className="cg-lift inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-white"
              style={{ backgroundColor: isDark ? "#2563EB" : "#0F172A" }}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset view · show all
              clusters
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8 min-w-0">{chart}</div>
          <div className="lg:col-span-4 min-w-0">
            {isPoints ? details : legendPanel}
          </div>
        </div>
      </div>
    </div>
  );
}

function CountUp({ value, decimals = 0 }) {
  const n = Number(value);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (value === null || value === undefined || !Number.isFinite(n))
      return undefined;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 800);
      setV(n * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, value]);
  if (value === null || value === undefined || !Number.isFinite(n))
    return <>N/A</>;
  return <>{v.toFixed(decimals)}</>;
}

const silhouetteBand = (s) =>
  s == null
    ? "Not defined for this result"
    : s > 0.7
      ? "Strong structure"
      : s > 0.5
        ? "Reasonable structure"
        : s > 0.25
          ? "Weak structure; segments overlap"
          : "No substantial structure";

export function OverviewPanel({
  algo,
  metrics = {},
  distribution = [],
  total,
  params = {},
  features = [],
  isDark,
  accent,
  onOpen,
}) {
  const T = tok(isDark);
  const [hoveredSliceLabel, setHoveredSliceLabel] = useState(null);
  const ids = distribution.map((d) => d.cluster);
  const sorted = [...distribution].sort((a, b) => b.count - a.count);
  const real = sorted.filter((d) => !isNoiseCluster(d.cluster));
  const top = sorted.slice(0, 7);
  const rest = sorted.slice(7).reduce((a, d) => a + d.count, 0);
  const slices = [
    ...top.map((d) => ({
      label: formatClusterLabel(d.cluster),
      count: d.count,
      color: getClusterColor(d.cluster, ids, isDark),
    })),
    ...(rest
      ? [
          {
            label: `${sorted.length - 7} smaller groups`,
            count: rest,
            color: T.muted,
          },
        ]
      : []),
  ];
  const C = 2 * Math.PI * 70;
  let off = 0;
  const activeSlice = slices.find((s) => s.label === hoveredSliceLabel) || null;
  const kpis = [
    ["Records scored", total, 0, T.heading],
    ["Clusters found", metrics.clusters_found ?? 0, 0, accent],
    ["Silhouette", metrics.silhouette_score, 4, T.heading],
    algo === "DBSCAN"
      ? [
          "Noise (-1) points",
          metrics.noise_points ?? 0,
          0,
          isDark ? NOISE_COLOR_DARK : NOISE_COLOR_LIGHT,
        ]
      : ["Davies-Bouldin", metrics.davies_bouldin, 4, T.heading],
  ];
  const facts = [
    ["Quality", silhouetteBand(metrics.silhouette_score)],
    [
      "Largest segment",
      real[0]
        ? `${formatClusterLabel(real[0].cluster)} · ${real[0].count} (${((real[0].count / total) * 100).toFixed(1)}%)`
        : "—",
    ],
    [
      "Smallest segment",
      real.length
        ? `${formatClusterLabel(real[real.length - 1].cluster)} · ${real[real.length - 1].count}`
        : "—",
    ],
    ...(algo === "DBSCAN"
      ? [["Noise share", `${metrics.noise_percentage ?? 0}% of records`]]
      : []),
  ];
  const links = [
    ["scatter", "Cluster scatter"],
    ["features", "Feature profiles"],
    ["demographics", "Demographics"],
    ["records", "Customer records"],
  ];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(([label, value, dec, color], i) => (
          <div
            key={label}
            style={{
              backgroundColor: T.card,
              borderColor: T.border,
              animation: `cgRise .42s ${i * 65}ms both`,
            }}
            className="cg-lift rounded-2xl border p-5"
          >
            <div
              style={{ color: T.muted }}
              className="text-[11px] font-bold uppercase tracking-wider"
            >
              {label}
            </div>
            <div
              style={{ color }}
              className="text-3xl font-extrabold tabular-nums mt-1.5"
            >
              <CountUp value={value} decimals={dec} />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <Card isDark={isDark} className="cg-fade">
          <Heading
            isDark={isDark}
            title="Segment Share"
            sub="Hover a segment or row to highlight its share in the donut chart."
          />
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <svg viewBox="0 0 180 180" className="w-44 h-44 shrink-0 cg-donut">
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke={T.track}
                strokeWidth="22"
              />
              {slices.map((s) => {
                const len = (s.count / Math.max(1, total)) * C;
                const isLit = hoveredSliceLabel === s.label;
                const isDim =
                  hoveredSliceLabel !== null && hoveredSliceLabel !== s.label;
                const el = (
                  <circle
                    key={s.label}
                    cx="90"
                    cy="90"
                    r="70"
                    fill="none"
                    stroke={s.color}
                    strokeWidth={isLit ? "27" : "22"}
                    strokeOpacity={isDim ? 0.35 : 1}
                    strokeDasharray={`${Math.max(0, len - 1.5)} ${C}`}
                    strokeDashoffset={-off}
                    transform="rotate(-90 90 90)"
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredSliceLabel(s.label)}
                    onMouseLeave={() => setHoveredSliceLabel(null)}
                  />
                );
                off += len;
                return el;
              })}
              <text
                x="90"
                y="84"
                textAnchor="middle"
                fontSize={activeSlice ? "19" : "26"}
                fontWeight="800"
                fill={activeSlice ? activeSlice.color : T.heading}
              >
                {activeSlice
                  ? `${((activeSlice.count / Math.max(1, total)) * 100).toFixed(1)}%`
                  : (metrics.clusters_found ?? 0)}
              </text>
              <text
                x="90"
                y="104"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={T.muted}
              >
                {activeSlice ? activeSlice.label : "segments"}
              </text>
            </svg>
            <ul className="flex-1 w-full space-y-1.5 text-xs">
              {slices.map((s, i) => {
                const isLit = hoveredSliceLabel === s.label;
                return (
                  <li
                    key={s.label}
                    onMouseEnter={() => setHoveredSliceLabel(s.label)}
                    onMouseLeave={() => setHoveredSliceLabel(null)}
                    style={{
                      backgroundColor: isLit ? `${s.color}18` : "transparent",
                      borderColor: isLit ? s.color : "transparent",
                      animation: `cgPop .28s ${160 + i * 40}ms both`,
                    }}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all duration-150 ${
                      isLit ? "translate-x-1" : ""
                    }`}
                  >
                    <span
                      style={{ color: isLit ? T.heading : T.text }}
                      className="flex items-center gap-2 font-bold"
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-sm transition-transform ${
                          isLit ? "scale-125" : ""
                        }`}
                        style={{ backgroundColor: s.color }}
                      />
                      {s.label}
                    </span>
                    <span
                      style={{ color: isLit ? T.heading : T.muted }}
                      className="tabular-nums font-bold"
                    >
                      {s.count} ·{" "}
                      {((s.count / Math.max(1, total)) * 100).toFixed(1)}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>
        <Card isDark={isDark} className="cg-fade">
          <Heading
            isDark={isDark}
            title="Run Summary"
            sub={`${algo} on ${features.length} feature${features.length === 1 ? "" : "s"}.`}
          />
          <dl className="space-y-2.5 text-xs">
            {facts.map(([k, v]) => (
              <div
                key={k}
                style={{ borderColor: T.border }}
                className="flex justify-between gap-4 border-b pb-2"
              >
                <dt style={{ color: T.muted }} className="font-semibold">
                  {k}
                </dt>
                <dd
                  style={{ color: T.heading }}
                  className="font-bold text-right"
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {Object.entries(params || {}).map(([k, v]) => (
              <span
                key={k}
                style={{ backgroundColor: T.sub, borderColor: T.border }}
                className="px-2 py-0.5 rounded-md border text-[11px] font-semibold"
              >
                <span style={{ color: T.muted }}>{k}</span> {String(v)}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {features.map((f) => (
              <span
                key={f}
                style={{ borderColor: accent, color: accent }}
                className="px-2 py-0.5 rounded-md border text-[11px] font-bold"
              >
                {f}
              </span>
            ))}
          </div>
        </Card>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {links.map(([id, label], i) => (
          <button
            key={id}
            type="button"
            onClick={() => onOpen?.(id)}
            style={{
              backgroundColor: T.card,
              borderColor: T.border,
              color: T.heading,
              animation: `cgRise .4s ${240 + i * 55}ms both`,
            }}
            className="cg-lift group flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold"
          >
            {label}
            <ChevronRight
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
              style={{ color: accent }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ClusterDistributionPanel({ distribution = [], total, isDark }) {
  const T = tok(isDark);
  const ids = distribution.map((d) => d.cluster);
  const rows = useMemo(
    () =>
      [...distribution].sort((a, b) => Number(a.cluster) - Number(b.cluster)),
    [distribution],
  );
  const pg = usePaged(rows, 10);
  return (
    <Card isDark={isDark}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Heading
          isDark={isDark}
          title="Cluster Size Distribution"
          sub={`Share of all ${total} scored records in each cluster.`}
        />
        <div className="min-w-[220px]">
          <Pager pg={pg} isDark={isDark} noun="clusters" />
        </div>
      </div>
      <div
        key={pg.page}
        className="cg-fade grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5"
      >
        {pg.slice.map((d, i) => {
          const pct = (Number(d.count) / Math.max(1, total)) * 100;
          const color = getClusterColor(d.cluster, ids, isDark);
          return (
            <div key={d.cluster} className="space-y-1">
              <div className="flex justify-between text-xs">
                <b
                  style={{
                    color: isNoiseCluster(d.cluster) ? color : T.heading,
                  }}
                >
                  {formatClusterLabel(d.cluster)}
                </b>
                <span
                  style={{ color: T.muted }}
                  className="font-semibold tabular-nums"
                >
                  {d.count} · {pct.toFixed(1)}%
                </span>
              </div>
              <div
                style={{ backgroundColor: T.track }}
                className="h-3 rounded-full overflow-hidden"
              >
                <div
                  className="h-full rounded-full cg-grow"
                  style={{
                    width: `${Math.max(2, pct)}%`,
                    backgroundColor: color,
                    animationDelay: `${i * 40}ms`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function FeatureProfilesPanel({
  assignments = [],
  selectedFeatures = [],
  isDark,
  accent,
}) {
  const T = tok(isDark);
  const numeric = useMemo(
    () =>
      selectedFeatures.filter(
        (c) => assignments.length && typeof assignments[0][c] === "number",
      ),
    [assignments, selectedFeatures],
  );
  const [feature, setFeature] = useState(numeric[0]);
  const active = numeric.includes(feature) ? feature : numeric[0];
  const ids = clusterIdsOf(assignments);
  const stats = useMemo(() => {
    if (!active) return null;
    const by = ids.map((c) => {
      const vals = assignments
        .filter((r) => Number(r.Assigned_Cluster) === c)
        .map((r) => r[active]);
      return {
        c,
        n: vals.length,
        mean: vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length),
        min: Math.min(...vals),
        max: Math.max(...vals),
      };
    });
    const all = assignments.map((r) => r[active]);
    return {
      by,
      overall: all.reduce((a, b) => a + b, 0) / all.length,
      top: Math.max(...by.map((b) => b.max)),
      floor: Math.min(0, ...by.map((b) => b.min)),
    };
  }, [assignments, active, ids]);

  if (!stats)
    return (
      <Card isDark={isDark}>
        <p style={{ color: T.muted }} className="text-xs">
          No numeric features were selected, so there are no feature profiles to
          compare.
        </p>
      </Card>
    );
  const pos = (v) =>
    ((v - stats.floor) / Math.max(1e-9, stats.top - stats.floor)) * 100;

  return (
    <Card isDark={isDark}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <Heading
          isDark={isDark}
          title={`${active} by Cluster`}
          sub="Bar = cluster mean, thin line = min–max range, dashed line = overall mean."
        />
        <PillTabs
          items={numeric}
          value={active}
          onChange={setFeature}
          isDark={isDark}
          accent={accent}
        />
      </div>
      <div className="space-y-2.5">
        {stats.by.map((b) => {
          const color = getClusterColor(b.c, ids, isDark);
          return (
            <div
              key={b.c}
              className="grid grid-cols-[110px_1fr_70px] items-center gap-3 text-xs"
            >
              <b style={{ color: isNoiseCluster(b.c) ? color : T.heading }}>
                {formatClusterLabel(b.c)}{" "}
                <span style={{ color: T.muted }}>({b.n})</span>
              </b>
              <div
                style={{ backgroundColor: T.track }}
                className="relative h-5 rounded-md"
              >
                <div
                  className="absolute top-1/2 h-0.5 -translate-y-1/2"
                  style={{
                    left: `${pos(b.min)}%`,
                    width: `${pos(b.max) - pos(b.min)}%`,
                    backgroundColor: T.muted,
                  }}
                />
                <div
                  className="absolute inset-y-0 left-0 rounded-md transition-all duration-500"
                  style={{
                    width: `${Math.max(1, pos(b.mean))}%`,
                    backgroundColor: color,
                    opacity: 0.9,
                  }}
                />
                <div
                  className="absolute inset-y-[-3px] border-l-2 border-dashed"
                  style={{
                    left: `${pos(stats.overall)}%`,
                    borderColor: T.heading,
                  }}
                />
              </div>
              <b
                style={{ color: T.heading }}
                className="text-right tabular-nums"
              >
                {b.mean.toFixed(2)}
              </b>
            </div>
          );
        })}
      </div>
      <p style={{ color: T.muted }} className="text-xs mt-3">
        Overall mean:{" "}
        <b style={{ color: T.heading }}>{stats.overall.toFixed(2)}</b>
      </p>
    </Card>
  );
}

const DERIVED = [
  [
    "Age",
    "Age_Group",
    (v) =>
      v <= 25
        ? "Young (18-25)"
        : v <= 40
          ? "Prime (26-40)"
          : v <= 55
            ? "Mid-Age (41-55)"
            : "Senior (56+)",
  ],
  [
    "Annual Income (k$)",
    "Income_Tier",
    (v) => (v <= 40 ? "Low Income" : v <= 80 ? "Mid Income" : "High Income"),
  ],
  [
    "Spending Score (1-100)",
    "Spending_Tier",
    (v) =>
      v <= 39 ? "Low Spender" : v <= 69 ? "Moderate Spender" : "High Spender",
  ],
];

export function DemographicsPanel({
  assignments = [],
  selectedFeatures = [],
  isDark,
  accent,
}) {
  const T = tok(isDark);
  const dims = useMemo(() => {
    if (!assignments.length) return [];
    const out = selectedFeatures
      .filter((c) => typeof assignments[0][c] === "string")
      .map((c) => ({ name: c, get: (r) => String(r[c]) }));
    DERIVED.forEach(([src, name, fn]) => {
      if (
        selectedFeatures.includes(src) &&
        !selectedFeatures.includes(name) &&
        typeof assignments[0][src] === "number"
      )
        out.push({ name, from: src, get: (r) => fn(r[src]) });
    });
    return out;
  }, [assignments, selectedFeatures]);
  const ids = clusterIdsOf(assignments);
  const pg = usePaged(ids, 10);
  const [dimName, setDimName] = useState(null);
  const [hoveredClusterRow, setHoveredClusterRow] = useState(null);
  const palette = isDark ? CATEGORY_DARK : CATEGORY_LIGHT;
  const dim = dims.find((d) => d.name === dimName) || dims[0];

  if (!dims.length)
    return (
      <Card isDark={isDark}>
        <p style={{ color: T.muted }} className="text-xs">
          Select Gender, Age, Annual Income or Spending Score (or their tier
          columns) to see demographic composition.
        </p>
      </Card>
    );

  const levels = [...new Set(assignments.map(dim.get))].sort();
  const overallCounts = levels.map((l) => ({
    label: l,
    count: assignments.filter((r) => dim.get(r) === l).length,
  }));

  return (
    <Card isDark={isDark}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <Heading
          isDark={isDark}
          title={`${dim.name} Composition per Cluster`}
          sub={
            dim.from
              ? `Derived from ${dim.from} using backend bins. Hover any row to inspect exact counts and shares.`
              : "Each bar shows a cluster's real category mix (100%). Hover a row for exact counts."
          }
        />
        <PillTabs
          items={dims.map((d) => d.name)}
          value={dim.name}
          onChange={(nextDim) => {
            setDimName(nextDim);
            setHoveredClusterRow(null);
          }}
          isDark={isDark}
          accent={accent}
        />
      </div>

      <div
        style={{ backgroundColor: T.sub, borderColor: T.border }}
        className="rounded-xl border p-3.5 mb-4 flex flex-wrap items-center justify-between gap-3 text-xs"
      >
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-bold">
          {levels.map((l, i) => (
            <span
              key={l}
              style={{ color: T.heading }}
              className="inline-flex items-center gap-1.5"
            >
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: palette[i % palette.length] }}
              />
              {l}
            </span>
          ))}
        </div>
        <div style={{ color: T.muted }} className="font-semibold tabular-nums">
          Dataset mix:{" "}
          {overallCounts
            .map(
              (item) =>
                `${item.label} ${((item.count / Math.max(1, assignments.length)) * 100).toFixed(0)}%`,
            )
            .join(" · ")}
        </div>
      </div>

      <div key={`${dim.name}-${pg.page}`} className="cg-fade space-y-2.5">
        {pg.slice.map((c) => {
          const rows = assignments.filter(
            (r) => Number(r.Assigned_Cluster) === c,
          );
          const isRowLit = hoveredClusterRow === c;
          const clusterColor = isNoiseCluster(c)
            ? getClusterColor(c, ids, isDark)
            : T.heading;
          const breakdown = levels.map((l, i) => {
            const n = rows.filter((r) => dim.get(r) === l).length;
            const pct = (n / Math.max(1, rows.length)) * 100;
            return {
              label: l,
              count: n,
              pct,
              color: palette[i % palette.length],
            };
          });

          return (
            <div
              key={c}
              onMouseEnter={() => setHoveredClusterRow(c)}
              onMouseLeave={() => setHoveredClusterRow(null)}
              style={{
                backgroundColor: isRowLit ? T.sub : "transparent",
                borderColor: isRowLit ? T.border : "transparent",
              }}
              className="rounded-xl border p-2.5 transition-colors space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <b style={{ color: clusterColor }}>
                  {formatClusterLabel(c)}{" "}
                  <span style={{ color: T.muted }}>
                    ({rows.length} records)
                  </span>
                </b>
                <div
                  style={{ color: T.muted }}
                  className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] font-semibold tabular-nums"
                >
                  {breakdown.map((b) => (
                    <span key={b.label}>
                      <strong style={{ color: T.text }}>{b.count}</strong> (
                      {b.pct.toFixed(0)}%)
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 items-center gap-3">
                <div className="flex h-6 rounded-lg overflow-hidden cg-grow">
                  {breakdown.map(
                    (b) =>
                      b.pct > 0 && (
                        <div
                          key={b.label}
                          title={`${b.label}: ${b.count} (${b.pct.toFixed(1)}%)`}
                          style={{
                            width: `${b.pct}%`,
                            backgroundColor: b.color,
                          }}
                          className="flex items-center justify-center text-[10.5px] font-bold text-white transition-opacity"
                        >
                          {b.pct >= 12 ? `${Math.round(b.pct)}%` : ""}
                        </div>
                      ),
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-4">
        <Pager pg={pg} isDark={isDark} noun="clusters" />
      </div>
    </Card>
  );
}
