import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Trash2,
  Search,
  Download,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  X,
  History,
  ClipboardCheck,
  Layers,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FileText,
  Hash,
  Sliders,
  BarChart3,
  TrendingUp,
  MousePointerClick,
  User,
  Target,
} from "lucide-react";

const ADMIN_PASSWORD = import.meta.env?.VITE_ADMIN_PASSWORD || "";
const PAGE_SIZE = 10;

const T = {
  card: "#FFFFFF",
  subtle: "#F6F7FC",
  subtle2: "#ECEFF8",
  border: "#DFE4F0",
  borderStrong: "#C5CDE3",
  ink: "#17203F",
  text: "#2B3556",
  muted: "#5F6B88",
  grid: "#E9ECF5",
  axis: "#9AA6C0",
  brand: "#4F46E5",
  brandDeep: "#4338CA",
  brandSoft: "#EDEFFF",
  brandLine: "#C3C8F7",
  success: "#059669",
  successSoft: "#E4F6EE",
  successLine: "#A5E3C8",
  band: "#EEF1FF",
  bandLine: "#D6DCFA",
};

const CLUSTER_COLORS = [
  "#4F46E5",
  "#059669",
  "#EA580C",
  "#0284C7",
  "#9333EA",
  "#DB2777",
  "#0D9488",
  "#D97706",
  "#65A30D",
  "#7C3AED",
];

const TYPE_META = {
  assessment: { accent: "#4F46E5", soft: "#EDEFFF", icon: ClipboardCheck },
  batch: { accent: "#EA580C", soft: "#FFF1E8", icon: Layers },
};

const FALLBACK_META = { accent: "#5F6B88", soft: "#ECEFF8", icon: History };

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.hp-root{font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
.hp-root *{scrollbar-width:thin;scrollbar-color:#C5CDE3 transparent}
.hp-root ::-webkit-scrollbar{width:8px;height:8px}
.hp-root ::-webkit-scrollbar-track{background:transparent}
.hp-root ::-webkit-scrollbar-thumb{background:#C5CDE3;border-radius:999px;border:2px solid transparent;background-clip:padding-box}
.hp-root button:focus-visible{outline:2px solid ${T.brand};outline-offset:2px}
.hp-root input,.hp-root input:focus,.hp-root input:focus-visible{outline:none!important;box-shadow:none!important}
.hp-panel{box-shadow:0 1px 2px rgba(23,32,63,.05)}
.hp-input{transition:border-color .15s,box-shadow .15s,background-color .15s}
.hp-input:hover{border-color:${T.borderStrong}!important}
.hp-input:focus-within{border-color:${T.brand}!important;background-color:#FFFFFF!important;box-shadow:0 0 0 3px rgba(79,70,229,.14)!important}
.hp-row{transition:background-color .12s;cursor:pointer}
.hp-row:hover{background-color:#F1F3FD!important}
.hp-btn{transition:background-color .15s,border-color .15s,color .15s,filter .15s}
.hp-btn:hover{filter:brightness(.94)}
.hp-btn:disabled{opacity:.45;pointer-events:none}
@keyframes hpFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.hp-fade{animation:hpFade .25s ease-out}
@keyframes hpBackdrop{from{opacity:0}to{opacity:1}}.hp-backdrop{animation:hpBackdrop .18s ease-out}
@keyframes hpModal{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.hp-modal{animation:hpModal .22s ease-out}
@keyframes hpShake{0%,100%{transform:none}25%,75%{transform:translateX(-3px)}50%{transform:translateX(3px)}}.hp-shake{animation:hpShake .3s ease}
@media (prefers-reduced-motion:reduce){.hp-root *{animation:none!important;transition:none!important}}
`;

function Btn({
  variant = "secondary",
  className = "",
  style,
  children,
  ...rest
}) {
  const variants = {
    primary: {
      backgroundColor: T.brand,
      color: "#FFFFFF",
      border: `1px solid ${T.brand}`,
    },
    danger: {
      backgroundColor: "#DC2626",
      color: "#FFFFFF",
      border: "1px solid #DC2626",
    },
    dangerSoft: {
      backgroundColor: "#FEF2F2",
      color: "#B91C1C",
      border: "1px solid #FECACA",
    },
    soft: {
      backgroundColor: T.brandSoft,
      color: T.brandDeep,
      border: `1px solid ${T.brandLine}`,
    },
    secondary: {
      backgroundColor: T.card,
      color: T.ink,
      border: `1px solid ${T.borderStrong}`,
    },
  };
  return (
    <button
      type="button"
      {...rest}
      style={{ ...variants[variant], ...style }}
      className={`hp-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold ${className}`}
    >
      {children}
    </button>
  );
}

function Chip({ bg, color, children, className = "" }) {
  return (
    <span
      style={{ backgroundColor: bg, color }}
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold ${className}`}
    >
      {children}
    </span>
  );
}

function Th({ children, className = "" }) {
  return (
    <th
      style={{ backgroundColor: T.band, color: T.ink, borderColor: T.bandLine }}
      className={`sticky top-0 z-[1] whitespace-nowrap border-b px-3.5 py-3 text-left text-xs font-bold ${className}`}
    >
      {children}
    </th>
  );
}

function CloseBtn({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{ backgroundColor: T.subtle2, color: T.muted }}
      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg transition hover:bg-indigo-100 hover:text-indigo-700"
    >
      <X className="h-4 w-4" />
    </button>
  );
}

function Modal({ label, onClose, maxWidthClass = "max-w-md", children }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className="hp-backdrop hp-root fixed inset-0 flex items-center justify-center p-4"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(23, 32, 63, 0.5)",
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
        className={`hp-modal w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto space-y-4 rounded-2xl border p-6 sm:p-7 shadow-2xl`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

function RealCurveChart({
  title,
  subtitle,
  points = [],
  valueKey,
  strokeColor = "#4F46E5",
  activeK = null,
  decimals = 2,
}) {
  const valid = (points || []).filter(
    (p) => p && typeof p[valueKey] === "number" && Number.isFinite(p[valueKey]),
  );
  if (valid.length < 2) return null;

  const W = 440;
  const H = 190;
  const pad = { top: 22, right: 22, bottom: 32, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const vals = valid.map((d) => d[valueKey]);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const span = maxVal - minVal || 1;

  const coords = valid.map((d, idx) => {
    const x =
      pad.left +
      (valid.length === 1 ? plotW / 2 : (idx / (valid.length - 1)) * plotW);
    const y = pad.top + plotH - ((d[valueKey] - minVal) / span) * plotH;
    return { ...d, x, y, val: d[valueKey] };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    pad.top + plotH
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const yTicks = [0, 0.5, 1].map((t) => ({
    y: pad.top + plotH - t * plotH,
    label: (minVal + t * span).toFixed(decimals),
  }));

  const gradId = `grad_${valueKey}_${strokeColor.replace("#", "")}`;

  return (
    <div
      style={{ backgroundColor: T.card, borderColor: T.border }}
      className="space-y-2 rounded-2xl border p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div
            style={{ color: T.ink }}
            className="flex items-center gap-1.5 text-xs font-extrabold"
          >
            <TrendingUp
              style={{ color: strokeColor }}
              className="h-3.5 w-3.5"
            />
            {title}
          </div>
          {subtitle && (
            <p style={{ color: T.muted }} className="text-[11px] font-medium">
              {subtitle}
            </p>
          )}
        </div>
        {activeK !== null && (
          <Chip bg={T.brandSoft} color={T.brandDeep}>
            Selected K={activeK}
          </Chip>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tk, i) => (
          <g key={i}>
            <line
              x1={pad.left}
              y1={tk.y}
              x2={W - pad.right}
              y2={tk.y}
              stroke={T.grid}
              strokeDasharray="3 3"
            />
            <text
              x={pad.left - 8}
              y={tk.y + 3.5}
              textAnchor="end"
              fill={T.muted}
              fontSize="10"
              fontWeight="600"
            >
              {tk.label}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((c) => {
          const isSelected =
            activeK !== null && Number(c.k) === Number(activeK);
          return (
            <g key={c.k}>
              <circle
                cx={c.x}
                cy={c.y}
                r={isSelected ? 5.5 : 3.5}
                fill={isSelected ? "#EA580C" : strokeColor}
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
              <text
                x={c.x}
                y={c.y - 8}
                textAnchor="middle"
                fill={isSelected ? "#EA580C" : T.ink}
                fontSize="9.5"
                fontWeight="700"
              >
                {c.val.toFixed(decimals)}
              </text>
              <text
                x={c.x}
                y={H - 8}
                textAnchor="middle"
                fill={isSelected ? "#EA580C" : T.muted}
                fontSize="10"
                fontWeight={isSelected ? "800" : "600"}
              >
                K={c.k}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function formatIstTimestamp(rawTs = "") {
  if (!rawTs) return "—";
  const normalized = String(rawTs).endsWith(" UTC")
    ? String(rawTs).replace(" UTC", "Z").replace(" ", "T")
    : String(rawTs);
  const dt = new Date(normalized);
  if (Number.isNaN(dt.getTime())) return String(rawTs);
  const ist = dt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return `${ist} IST`;
}

function formatReadableKey(key = "") {
  return String(key)
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatExtraValue(val) {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  if (typeof val === "object") return JSON.stringify(val, null, 2);
  return String(val);
}

export default function HistoryPage({
  items = [],
  onClear,
  onClearHistory,
  onRemoveItem,
}) {
  const [filterType, setFilterType] = useState("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [activeModelTab, setActiveModelTab] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [modalState, setModalState] = useState({
    mode: null,
    targetItem: null,
    step: "password",
    passwordInput: "",
    errorMessage: "",
    submitting: false,
  });

  const clearAction = onClear || onClearHistory;

  const counts = useMemo(() => {
    const list = items || [];
    return {
      ALL: list.length,
      assessment: list.filter((i) => i.type === "assessment").length,
      batch: list.filter((i) => i.type === "batch").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items || []).filter((item) => {
      const typeOk = filterType === "ALL" || item.type === filterType;
      if (!typeOk) return false;
      if (!q) return true;
      return (
        String(item.summary || "")
          .toLowerCase()
          .includes(q) ||
        String(item.algorithm || "")
          .toLowerCase()
          .includes(q) ||
        String(item.type || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [items, filterType, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [filterType, query, items?.length]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const startRecord =
    filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endRecord = Math.min(currentPage * PAGE_SIZE, filtered.length);

  const openRecordPopup = (item, rowNumber) => {
    const modelsMap = item?.payload?.analytics_by_model;
    const firstModel =
      modelsMap && typeof modelsMap === "object"
        ? Object.keys(modelsMap)[0] || null
        : null;
    setActiveModelTab(firstModel);
    setSelectedRecord({ item, rowNumber });
  };

  const openProtectedModal = (mode, targetItem = null) => {
    setSelectedRecord(null);
    setShowPassword(false);
    setModalState({
      mode,
      targetItem,
      step: "password",
      passwordInput: "",
      errorMessage: "",
      submitting: false,
    });
  };

  const closeModal = (force = false) => {
    if (modalState.submitting && !force) return;
    setShowPassword(false);
    setModalState({
      mode: null,
      targetItem: null,
      step: "password",
      passwordInput: "",
      errorMessage: "",
      submitting: false,
    });
  };

  const handlePasswordVerify = (e) => {
    e.preventDefault();
    if (!ADMIN_PASSWORD) {
      setModalState((prev) => ({
        ...prev,
        errorMessage: "VITE_ADMIN_PASSWORD is not configured in frontend .env.",
      }));
      return;
    }
    if (!modalState.passwordInput) {
      setModalState((prev) => ({
        ...prev,
        errorMessage: "Password is required to delete history.",
      }));
      return;
    }
    if (modalState.passwordInput !== ADMIN_PASSWORD) {
      setModalState((prev) => ({
        ...prev,
        errorMessage: "Invalid password. History was not deleted.",
      }));
      return;
    }
    setModalState((prev) => ({
      ...prev,
      step: "confirm",
      errorMessage: "",
    }));
  };

  const handleFinalConfirm = async () => {
    if (modalState.passwordInput !== ADMIN_PASSWORD) {
      setModalState((prev) => ({
        ...prev,
        step: "password",
        errorMessage: "Password verification failed. Please try again.",
      }));
      return;
    }

    const { mode, targetItem } = modalState;
    setModalState((prev) => ({
      ...prev,
      submitting: true,
      errorMessage: "",
    }));

    try {
      if (mode === "clear-all") {
        await clearAction?.(modalState.passwordInput);
      } else if (mode === "remove-one" && targetItem) {
        setBusyId(targetItem.id);
        await onRemoveItem?.(targetItem, modalState.passwordInput);
      }
      closeModal(true);
    } catch (err) {
      setModalState((prev) => ({
        ...prev,
        submitting: false,
        errorMessage:
          err?.message || "Could not delete history. Please try again.",
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    if (!filtered.length) return;
    const headers = [
      "Type",
      "Algorithm",
      "Summary",
      "Timestamp (IST)",
      "Raw Timestamp",
    ];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...filtered.map((item) =>
        [
          esc(item.type),
          esc(item.algorithm || ""),
          esc(item.summary || ""),
          esc(formatIstTimestamp(item.timestamp)),
          esc(item.timestamp || ""),
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `segmentation_history_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      key: "ALL",
      label: "Total records",
      color: T.brand,
      soft: T.brandSoft,
      icon: History,
    },
    {
      key: "assessment",
      label: "Assessments",
      color: TYPE_META.assessment.accent,
      soft: TYPE_META.assessment.soft,
      icon: ClipboardCheck,
    },
    {
      key: "batch",
      label: "Batch runs",
      color: TYPE_META.batch.accent,
      soft: TYPE_META.batch.soft,
      icon: Layers,
    },
  ];

  const hasRemove = Boolean(onRemoveItem);
  const coreKeys = new Set([
    "id",
    "type",
    "algorithm",
    "summary",
    "timestamp",
    "payload",
  ]);

  return (
    <div style={{ color: T.text }} className="hp-root">
      <style>{GLOBAL_CSS}</style>

      <div className="mx-auto min-w-0 max-w-[1440px] space-y-6">
        <header
          style={{ borderColor: T.bandLine, backgroundColor: T.band }}
          className="rounded-2xl border px-5 py-6 sm:px-8 sm:py-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1
                style={{ color: T.ink }}
                className="text-2xl font-extrabold tracking-tight sm:text-[30px] sm:leading-tight"
              >
                Run & Assessment History
              </h1>
              <p
                style={{ color: T.muted }}
                className="mt-2 max-w-2xl text-sm leading-relaxed"
              >
                Persisted backend runs from K-Means, DBSCAN, and Agglomerative
                clustering. Click any row to inspect real cluster distributions,
                Elbow/Silhouette curves, and model metrics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Btn onClick={handleExportCsv} disabled={filtered.length === 0}>
                <Download className="h-4 w-4" />
                Export CSV
              </Btn>

              {(items || []).length > 0 && (
                <Btn
                  variant="danger"
                  onClick={() => openProtectedModal("clear-all")}
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All Data
                </Btn>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.key}
                style={{ backgroundColor: T.card, borderColor: T.border }}
                className="hp-panel flex items-center justify-between gap-3 rounded-2xl border p-5"
              >
                <div>
                  <p style={{ color: T.muted }} className="text-xs font-bold">
                    {s.label}
                  </p>
                  <p
                    style={{ color: s.color }}
                    className="mt-1 text-3xl font-extrabold tabular-nums"
                  >
                    {counts[s.key]}
                  </p>
                </div>
                <span
                  style={{ backgroundColor: s.soft, color: s.color }}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            );
          })}
        </div>

        <section
          style={{ backgroundColor: T.card, borderColor: T.border }}
          className="hp-panel hp-fade min-w-0 space-y-4 rounded-2xl border p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  style={{ color: T.ink }}
                  className="text-base font-extrabold tracking-tight"
                >
                  History Records ({filtered.length} of {counts.ALL})
                </h2>
                <Chip bg={T.brandSoft} color={T.brandDeep}>
                  <MousePointerClick className="h-3 w-3" />
                  Click any row for real graphs & curves
                </Chip>
              </div>
              <p
                style={{ color: T.muted }}
                className="mt-0.5 text-xs tabular-nums"
              >
                Showing {PAGE_SIZE} records per page · Timestamps displayed in
                IST.
              </p>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <div className="flex flex-wrap items-center gap-1.5">
                {["ALL", "assessment", "batch"].map((t) => {
                  const active = filterType === t;
                  const accent = t === "ALL" ? T.brand : TYPE_META[t].accent;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFilterType(t)}
                      aria-pressed={active}
                      style={
                        active
                          ? {
                              backgroundColor: accent,
                              borderColor: accent,
                              color: "#FFFFFF",
                            }
                          : {
                              backgroundColor: T.card,
                              borderColor: T.borderStrong,
                              color: T.ink,
                            }
                      }
                      className="hp-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold capitalize"
                    >
                      {t}
                      <span
                        style={{ opacity: active ? 0.85 : 0.6 }}
                        className="tabular-nums"
                      >
                        {counts[t]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  backgroundColor: T.card,
                  borderColor: T.borderStrong,
                }}
                className="hp-input flex h-10 w-full min-w-0 items-center gap-2 rounded-lg border px-3 text-xs sm:w-72"
              >
                <Search
                  style={{ color: T.muted }}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <input
                  type="text"
                  aria-label="Search history or algorithm"
                  placeholder="Search history or algorithm..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{ color: T.ink }}
                  className="min-w-0 flex-1 border-0 bg-transparent text-xs font-semibold placeholder:font-medium placeholder:text-slate-400"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    style={{ color: T.muted }}
                    className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-slate-100 hover:text-indigo-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div
              style={{
                borderColor: T.borderStrong,
                backgroundColor: T.subtle,
              }}
              className="rounded-2xl border-2 border-dashed px-6 py-14 text-center"
            >
              <span
                style={{ backgroundColor: T.brandSoft, color: T.brand }}
                className="mx-auto grid h-14 w-14 place-items-center rounded-xl"
              >
                <History className="h-6 w-6" />
              </span>
              <p
                style={{ color: T.ink }}
                className="mt-4 text-base font-extrabold"
              >
                No matching history records found.
              </p>
              <p style={{ color: T.muted }} className="mt-1 text-sm">
                Try a different search or switch the filter to see more runs.
              </p>
              {(query || filterType !== "ALL") && (
                <Btn
                  variant="soft"
                  className="mt-4"
                  onClick={() => {
                    setQuery("");
                    setFilterType("ALL");
                  }}
                >
                  Reset filters
                </Btn>
              )}
            </div>
          ) : (
            <>
              <div
                style={{ borderColor: T.border }}
                className="overflow-x-auto rounded-xl border"
              >
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr>
                      <Th>#</Th>
                      <Th>Type</Th>
                      <Th>Algorithm</Th>
                      <Th>Summary</Th>
                      <Th>Timestamp (IST)</Th>
                      {hasRemove && <Th className="text-right">Action</Th>}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedItems.map((item, idx) => {
                      const rowNumber = (currentPage - 1) * PAGE_SIZE + idx + 1;
                      const isBusy = busyId === item.id;
                      const tm = TYPE_META[item.type] || FALLBACK_META;
                      const Icon = tm.icon;
                      return (
                        <tr
                          key={item.id ?? rowNumber}
                          onClick={() => openRecordPopup(item, rowNumber)}
                          style={{
                            backgroundColor: idx % 2 === 1 ? T.subtle : T.card,
                            borderColor: T.grid,
                            color: T.text,
                            opacity: isBusy ? 0.6 : 1,
                          }}
                          className="hp-row border-b last:border-b-0"
                        >
                          <td
                            style={{ color: T.muted }}
                            className="whitespace-nowrap px-3.5 py-3 font-bold tabular-nums"
                          >
                            {rowNumber}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-3">
                            <span
                              style={{
                                backgroundColor: tm.soft,
                                color: tm.accent,
                                borderColor: `${tm.accent}40`,
                              }}
                              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-bold capitalize"
                            >
                              <Icon className="h-3 w-3" />
                              {item.type}
                            </span>
                          </td>
                          <td
                            style={{ color: T.muted }}
                            className="whitespace-nowrap px-3.5 py-3 font-semibold"
                          >
                            {item.algorithm || "—"}
                          </td>
                          <td
                            style={{ color: T.ink }}
                            className="min-w-[240px] px-3.5 py-3 text-[13px] font-bold"
                          >
                            {item.summary}
                          </td>
                          <td
                            style={{ color: T.muted }}
                            className="whitespace-nowrap px-3.5 py-3 font-medium tabular-nums"
                          >
                            {formatIstTimestamp(item.timestamp)}
                          </td>
                          {hasRemove && (
                            <td
                              onClick={(e) => e.stopPropagation()}
                              className="whitespace-nowrap px-3.5 py-2 text-right"
                            >
                              <Btn
                                variant="dangerSoft"
                                className="px-3 py-1.5"
                                disabled={isBusy}
                                onClick={() =>
                                  openProtectedModal("remove-one", item)
                                }
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {isBusy ? "Removing..." : "Remove"}
                              </Btn>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p
                  style={{ color: T.muted }}
                  className="text-xs font-semibold tabular-nums"
                >
                  Showing{" "}
                  <span style={{ color: T.ink }} className="font-bold">
                    {startRecord}–{endRecord}
                  </span>{" "}
                  of{" "}
                  <span style={{ color: T.ink }} className="font-bold">
                    {filtered.length}
                  </span>{" "}
                  records (Page {currentPage} of {totalPages})
                </p>

                <div className="flex items-center gap-2">
                  <Btn
                    variant="secondary"
                    className="px-3 py-1.5"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Btn>
                  <Btn
                    variant="primary"
                    className="px-3 py-1.5"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Btn>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {selectedRecord &&
        (() => {
          const { item, rowNumber } = selectedRecord;
          const tm = TYPE_META[item.type] || FALLBACK_META;
          const Icon = tm.icon;
          const payload =
            item.payload && typeof item.payload === "object"
              ? item.payload
              : null;

          const batchModels = Array.isArray(payload?.models)
            ? payload.models
            : [];
          const analyticsMap =
            payload?.analytics_by_model &&
            typeof payload.analytics_by_model === "object"
              ? payload.analytics_by_model
              : {};
          const modelNames = Object.keys(analyticsMap);
          const currentModelKey =
            activeModelTab && analyticsMap[activeModelTab]
              ? activeModelTab
              : modelNames[0] || null;
          const activeAnalytics = currentModelKey
            ? analyticsMap[currentModelKey]
            : null;

          const rawDist = Array.isArray(activeAnalytics?.cluster_distribution)
            ? activeAnalytics.cluster_distribution
            : [];
          const totalDistCount = rawDist.reduce(
            (sum, d) => sum + Number(d.count || 0),
            0,
          );
          const distBars = rawDist.map((d, idx) => {
            const count = Number(d.count || 0);
            const pct = totalDistCount > 0 ? (count / totalDistCount) * 100 : 0;
            return {
              label:
                d.label ||
                (Number(d.cluster) === -1
                  ? "Noise (-1)"
                  : `Cluster ${d.cluster ?? idx}`),
              count,
              pct,
              color:
                Number(d.cluster) === -1
                  ? "#DC2626"
                  : CLUSTER_COLORS[idx % CLUSTER_COLORS.length],
            };
          });

          const clusterProfiles = Array.isArray(
            activeAnalytics?.cluster_profiles,
          )
            ? activeAnalytics.cluster_profiles
            : [];
          const profileCols =
            clusterProfiles.length > 0
              ? Object.keys(clusterProfiles[0]).filter(
                  (k) => k !== "Assigned_Cluster" && k !== "customers_count",
                )
              : [];

          const kCurve = Array.isArray(payload?.k_curve) ? payload.k_curve : [];
          const activeKParam = activeAnalytics?.params?.n_clusters ?? null;

          const selectedFeatures = Array.isArray(payload?.selected_features)
            ? payload.selected_features
            : Array.isArray(payload?.features_used)
              ? payload.features_used
              : [];

          const profile =
            payload?.profile && typeof payload.profile === "object"
              ? payload.profile
              : null;

          const assessmentBars = profile
            ? [
                {
                  label: "Age",
                  val: Number(profile.Age),
                  max: 100,
                  unit: " yrs",
                  color: "#4F46E5",
                },
                {
                  label: "Annual Income",
                  val: Number(profile["Annual Income (k$)"]),
                  max: 150,
                  unit: "k$",
                  color: "#059669",
                },
                {
                  label: "Spending Score",
                  val: Number(profile["Spending Score (1-100)"]),
                  max: 100,
                  unit: " / 100",
                  color: "#EA580C",
                },
              ].filter((b) => Number.isFinite(b.val))
            : [];

          const extraEntries = Object.entries(item || {}).filter(
            ([k, v]) => !coreKeys.has(k) && v !== undefined,
          );

          return (
            <Modal
              label="Record details"
              maxWidthClass="max-w-5xl"
              onClose={() => setSelectedRecord(null)}
            >
              <div className="space-y-5">
                <div
                  style={{ borderColor: T.border }}
                  className="flex items-start justify-between gap-3 border-b pb-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        style={{
                          backgroundColor: tm.soft,
                          color: tm.accent,
                          borderColor: `${tm.accent}40`,
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-bold capitalize"
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.type || "record"}
                      </span>
                      <Chip bg={T.brandSoft} color={T.brandDeep}>
                        Record #{rowNumber}
                      </Chip>
                      {item.algorithm && (
                        <Chip bg={T.subtle2} color={T.ink}>
                          {item.algorithm}
                        </Chip>
                      )}
                    </div>
                    <h2
                      style={{ color: T.ink }}
                      className="mt-2.5 text-2xl font-extrabold tracking-tight"
                    >
                      Real Run Analytics, Curves & Cluster Breakdown
                    </h2>
                    <p style={{ color: T.muted }} className="mt-0.5 text-xs">
                      Exact values computed by scikit-learn during this run.
                    </p>
                  </div>
                  <CloseBtn
                    onClick={() => setSelectedRecord(null)}
                    label="Close record details"
                  />
                </div>

                <div
                  style={{
                    backgroundColor: T.subtle,
                    borderColor: T.borderStrong,
                  }}
                  className="space-y-1.5 rounded-xl border p-4"
                >
                  <div
                    style={{ color: T.muted }}
                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Execution Summary
                  </div>
                  <p
                    style={{ color: T.ink }}
                    className="break-words text-sm font-extrabold leading-relaxed"
                  >
                    {item.summary || "—"}
                  </p>
                </div>

                {modelNames.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {modelNames.map((mName) => {
                          const active = mName === currentModelKey;
                          return (
                            <button
                              key={mName}
                              type="button"
                              onClick={() => setActiveModelTab(mName)}
                              style={
                                active
                                  ? {
                                      backgroundColor: T.brand,
                                      borderColor: T.brand,
                                      color: "#FFFFFF",
                                    }
                                  : {
                                      backgroundColor: T.card,
                                      borderColor: T.borderStrong,
                                      color: T.ink,
                                    }
                              }
                              className="hp-btn cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold"
                            >
                              {mName}
                            </button>
                          );
                        })}
                      </div>

                      {selectedFeatures.length > 0 && (
                        <span
                          style={{ color: T.muted }}
                          className="text-[11px] font-semibold"
                        >
                          Features: {selectedFeatures.join(", ")}
                        </span>
                      )}
                    </div>

                    {distBars.length > 0 && (
                      <div
                        style={{
                          backgroundColor: T.card,
                          borderColor: T.border,
                        }}
                        className="space-y-3.5 rounded-2xl border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div
                              style={{ color: T.ink }}
                              className="flex items-center gap-1.5 text-sm font-extrabold"
                            >
                              <BarChart3
                                style={{ color: T.brand }}
                                className="h-4 w-4"
                              />
                              Real Cluster Distribution ({currentModelKey})
                            </div>
                            <p
                              style={{ color: T.muted }}
                              className="text-[11px] font-medium"
                            >
                              Exact customer count & share per cluster across{" "}
                              {totalDistCount} rows
                            </p>
                          </div>
                          <Chip bg={T.brandSoft} color={T.brandDeep}>
                            {distBars.length}{" "}
                            {distBars.length === 1 ? "Cluster" : "Clusters"}
                          </Chip>
                        </div>

                        <div className="flex h-5 w-full overflow-hidden rounded-full bg-slate-100">
                          {distBars.map((bar) => (
                            <div
                              key={bar.label}
                              title={`${bar.label}: ${bar.count} (${bar.pct.toFixed(1)}%)`}
                              style={{
                                width: `${Math.max(3, bar.pct)}%`,
                                backgroundColor: bar.color,
                              }}
                              className="h-full transition-all duration-300"
                            />
                          ))}
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                          {distBars.map((bar) => (
                            <div
                              key={bar.label}
                              style={{
                                backgroundColor: T.subtle,
                                borderColor: T.border,
                              }}
                              className="space-y-1.5 rounded-xl border p-3"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span
                                  style={{ color: T.ink }}
                                  className="inline-flex items-center gap-2 font-bold"
                                >
                                  <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                                    style={{ backgroundColor: bar.color }}
                                  />
                                  {bar.label}
                                </span>
                                <span
                                  style={{ color: T.muted }}
                                  className="font-bold tabular-nums"
                                >
                                  {bar.count} · {bar.pct.toFixed(1)}%
                                </span>
                              </div>
                              <div
                                style={{ backgroundColor: T.grid }}
                                className="h-2 w-full overflow-hidden rounded-full"
                              >
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.min(100, Math.max(3, bar.pct))}%`,
                                    backgroundColor: bar.color,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {clusterProfiles.length > 0 && (
                      <div
                        style={{
                          backgroundColor: T.card,
                          borderColor: T.border,
                        }}
                        className="space-y-2.5 rounded-2xl border p-4"
                      >
                        <div
                          style={{ color: T.ink }}
                          className="text-xs font-extrabold uppercase tracking-wider"
                        >
                          Real Cluster Feature Averages ({currentModelKey})
                        </div>
                        <div
                          style={{ borderColor: T.border }}
                          className="overflow-x-auto rounded-xl border"
                        >
                          <table className="w-full border-collapse text-xs">
                            <thead>
                              <tr>
                                <Th>Cluster</Th>
                                <Th>Customers</Th>
                                {profileCols.map((col) => (
                                  <Th key={col}>{col}</Th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {clusterProfiles.map((cp, idx) => (
                                <tr
                                  key={cp.Assigned_Cluster}
                                  style={{
                                    backgroundColor:
                                      idx % 2 === 1 ? T.subtle : T.card,
                                    borderColor: T.grid,
                                  }}
                                  className="border-b last:border-b-0"
                                >
                                  <td
                                    style={{ color: T.ink }}
                                    className="whitespace-nowrap px-3.5 py-2.5 font-extrabold"
                                  >
                                    {cp.Assigned_Cluster === -1
                                      ? "Noise (-1)"
                                      : `Cluster ${cp.Assigned_Cluster}`}
                                  </td>
                                  <td
                                    style={{ color: T.brandDeep }}
                                    className="whitespace-nowrap px-3.5 py-2.5 font-bold tabular-nums"
                                  >
                                    {cp.customers_count}
                                  </td>
                                  {profileCols.map((col) => (
                                    <td
                                      key={col}
                                      style={{ color: T.text }}
                                      className="whitespace-nowrap px-3.5 py-2.5 font-semibold tabular-nums"
                                    >
                                      {cp[col] ?? "—"}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {kCurve.length >= 2 && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <RealCurveChart
                      title="Real Elbow Curve (WCSS / Inertia vs K)"
                      subtitle="Lower WCSS indicates tighter within-cluster variance"
                      points={kCurve}
                      valueKey="wcss"
                      strokeColor="#4F46E5"
                      activeK={activeKParam}
                      decimals={1}
                    />
                    <RealCurveChart
                      title="Real Silhouette Score Curve (vs K)"
                      subtitle="Higher Silhouette indicates better cluster separation"
                      points={kCurve}
                      valueKey="silhouette"
                      strokeColor="#059669"
                      activeK={activeKParam}
                      decimals={3}
                    />
                  </div>
                )}

                {batchModels.length > 0 && (
                  <div className="space-y-3">
                    <div
                      style={{ color: T.ink }}
                      className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"
                    >
                      <BarChart3
                        style={{ color: T.brand }}
                        className="h-4 w-4"
                      />
                      Model Validity Metrics (
                      {payload?.rows_analyzed ?? item.customer_count ?? "—"}{" "}
                      rows)
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      {batchModels.map((m) => (
                        <div
                          key={m.model}
                          style={{
                            backgroundColor: T.card,
                            borderColor: T.borderStrong,
                          }}
                          className="space-y-2.5 rounded-2xl border p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              style={{ color: T.ink }}
                              className="text-sm font-extrabold"
                            >
                              {m.model}
                            </span>
                            <Chip bg={T.brandSoft} color={T.brandDeep}>
                              {m.clusters_found ?? 0} clusters
                            </Chip>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div
                              style={{ backgroundColor: T.subtle }}
                              className="rounded-lg p-2"
                            >
                              <div
                                style={{ color: T.muted }}
                                className="text-[10.5px] font-bold"
                              >
                                Silhouette
                              </div>
                              <div
                                style={{ color: T.ink }}
                                className="mt-0.5 font-extrabold tabular-nums"
                              >
                                {m.silhouette_score ?? "—"}
                              </div>
                            </div>

                            <div
                              style={{ backgroundColor: T.subtle }}
                              className="rounded-lg p-2"
                            >
                              <div
                                style={{ color: T.muted }}
                                className="text-[10.5px] font-bold"
                              >
                                Davies-Bouldin
                              </div>
                              <div
                                style={{ color: T.ink }}
                                className="mt-0.5 font-extrabold tabular-nums"
                              >
                                {m.davies_bouldin ?? "—"}
                              </div>
                            </div>

                            <div
                              style={{ backgroundColor: T.subtle }}
                              className="rounded-lg p-2"
                            >
                              <div
                                style={{ color: T.muted }}
                                className="text-[10.5px] font-bold"
                              >
                                Calinski-Harabasz
                              </div>
                              <div
                                style={{ color: T.ink }}
                                className="mt-0.5 font-extrabold tabular-nums"
                              >
                                {m.calinski_harabasz ?? "—"}
                              </div>
                            </div>

                            <div
                              style={{ backgroundColor: T.subtle }}
                              className="rounded-lg p-2"
                            >
                              <div
                                style={{ color: T.muted }}
                                className="text-[10.5px] font-bold"
                              >
                                Noise (-1)
                              </div>
                              <div
                                style={{ color: T.ink }}
                                className="mt-0.5 font-extrabold tabular-nums"
                              >
                                {m.noise_points ?? 0} ({m.noise_percentage ?? 0}
                                %)
                              </div>
                            </div>
                          </div>

                          {m.metric_note && (
                            <p
                              style={{ color: T.muted }}
                              className="text-[11px] leading-snug"
                            >
                              {m.metric_note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {item.type === "assessment" && payload && (
                  <div className="space-y-3">
                    <div
                      style={{ color: T.ink }}
                      className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"
                    >
                      <Target style={{ color: T.brand }} className="h-4 w-4" />
                      Assessment Result & Customer Metrics
                    </div>

                    {assessmentBars.length > 0 && (
                      <div
                        style={{
                          backgroundColor: T.card,
                          borderColor: T.border,
                        }}
                        className="grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-3"
                      >
                        {assessmentBars.map((b) => {
                          const pct = Math.min(
                            100,
                            Math.max(4, (b.val / b.max) * 100),
                          );
                          return (
                            <div
                              key={b.label}
                              style={{
                                backgroundColor: T.subtle,
                                borderColor: T.border,
                              }}
                              className="space-y-1.5 rounded-xl border p-3"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span
                                  style={{ color: T.muted }}
                                  className="font-bold"
                                >
                                  {b.label}
                                </span>
                                <span
                                  style={{ color: b.color }}
                                  className="font-extrabold tabular-nums"
                                >
                                  {b.val}
                                  {b.unit}
                                </span>
                              </div>
                              <div
                                style={{ backgroundColor: T.grid }}
                                className="h-2 w-full overflow-hidden rounded-full"
                              >
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: b.color,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div
                        style={{
                          backgroundColor: T.subtle,
                          borderColor: T.border,
                        }}
                        className="rounded-xl border p-3.5"
                      >
                        <div
                          style={{ color: T.muted }}
                          className="text-[11px] font-bold"
                        >
                          Predicted Cluster & Segment
                        </div>
                        <div
                          style={{ color: T.ink }}
                          className="mt-1 text-sm font-extrabold"
                        >
                          Cluster {payload.predicted_cluster ?? "—"} —{" "}
                          {payload.segment_name || "—"}
                        </div>
                      </div>

                      <div
                        style={{
                          backgroundColor: T.subtle,
                          borderColor: T.border,
                        }}
                        className="rounded-xl border p-3.5"
                      >
                        <div
                          style={{ color: T.muted }}
                          className="text-[11px] font-bold"
                        >
                          Model Source
                        </div>
                        <div
                          style={{ color: T.ink }}
                          className="mt-1 break-all text-xs font-bold"
                        >
                          {payload.source || "—"}
                        </div>
                      </div>

                      {payload.characteristics && (
                        <div
                          style={{
                            backgroundColor: T.card,
                            borderColor: T.border,
                          }}
                          className="rounded-xl border p-3.5"
                        >
                          <div
                            style={{ color: T.muted }}
                            className="text-[11px] font-bold"
                          >
                            Characteristics
                          </div>
                          <p
                            style={{ color: T.text }}
                            className="mt-1 text-xs font-semibold leading-relaxed"
                          >
                            {payload.characteristics}
                          </p>
                        </div>
                      )}

                      {payload.recommendations && (
                        <div
                          style={{
                            backgroundColor: T.card,
                            borderColor: T.border,
                          }}
                          className="rounded-xl border p-3.5"
                        >
                          <div
                            style={{ color: T.muted }}
                            className="text-[11px] font-bold"
                          >
                            Recommendations
                          </div>
                          <p
                            style={{ color: T.text }}
                            className="mt-1 text-xs font-semibold leading-relaxed"
                          >
                            {payload.recommendations}
                          </p>
                        </div>
                      )}
                    </div>

                    {profile && (
                      <div
                        style={{
                          backgroundColor: T.card,
                          borderColor: T.border,
                        }}
                        className="space-y-2.5 rounded-2xl border p-4"
                      >
                        <div
                          style={{ color: T.ink }}
                          className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"
                        >
                          <User className="h-3.5 w-3.5" />
                          Customer Profile & Engineered Features
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                          {Object.entries(profile).map(([k, v]) => (
                            <div
                              key={k}
                              style={{
                                backgroundColor: T.subtle,
                                borderColor: T.border,
                              }}
                              className="rounded-xl border p-2.5"
                            >
                              <div
                                style={{ color: T.muted }}
                                className="text-[10.5px] font-bold"
                              >
                                {formatReadableKey(k)}
                              </div>
                              <div
                                style={{ color: T.ink }}
                                className="mt-0.5 break-words text-xs font-extrabold tabular-nums"
                              >
                                {formatExtraValue(v)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div
                    style={{ backgroundColor: T.card, borderColor: T.border }}
                    className="rounded-xl border p-3.5"
                  >
                    <div
                      style={{ color: T.muted }}
                      className="flex items-center gap-1.5 text-[11px] font-bold"
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      Algorithm Used
                    </div>
                    <p
                      style={{ color: T.ink }}
                      className="mt-1 text-xs font-extrabold"
                    >
                      {item.algorithm || "—"}
                    </p>
                  </div>

                  <div
                    style={{ backgroundColor: T.card, borderColor: T.border }}
                    className="rounded-xl border p-3.5"
                  >
                    <div
                      style={{ color: T.muted }}
                      className="flex items-center gap-1.5 text-[11px] font-bold"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Recorded Time
                    </div>
                    <p
                      style={{ color: T.ink }}
                      className="mt-1 text-xs font-extrabold tabular-nums"
                    >
                      {formatIstTimestamp(item.timestamp)}
                    </p>
                    {item.timestamp && (
                      <p
                        style={{ color: T.muted }}
                        className="mt-0.5 text-[10.5px] tabular-nums"
                      >
                        {item.timestamp}
                      </p>
                    )}
                  </div>

                  <div
                    style={{ backgroundColor: T.card, borderColor: T.border }}
                    className="rounded-xl border p-3.5"
                  >
                    <div
                      style={{ color: T.muted }}
                      className="flex items-center gap-1.5 text-[11px] font-bold"
                    >
                      <Hash className="h-3.5 w-3.5" />
                      Record Identifier
                    </div>
                    <p
                      style={{ color: T.ink }}
                      className="mt-1 break-all text-xs font-bold tabular-nums"
                    >
                      {item.id ?? "—"}
                    </p>
                  </div>
                </div>

                {extraEntries.length > 0 && (
                  <div className="space-y-2.5">
                    <div
                      style={{ color: T.ink }}
                      className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"
                    >
                      <Sliders className="h-3.5 w-3.5" />
                      Additional Record Fields ({extraEntries.length})
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {extraEntries.map(([key, val]) => {
                        const isComplex =
                          typeof val === "object" && val !== null;
                        return (
                          <div
                            key={key}
                            style={{
                              backgroundColor: T.subtle,
                              borderColor: T.border,
                            }}
                            className={`rounded-xl border p-3.5 ${
                              isComplex ? "sm:col-span-2" : ""
                            }`}
                          >
                            <div
                              style={{ color: T.muted }}
                              className="text-[11px] font-bold"
                            >
                              {formatReadableKey(key)}
                            </div>
                            <pre
                              style={{
                                color: T.ink,
                                backgroundColor: isComplex
                                  ? T.card
                                  : "transparent",
                                borderColor: isComplex
                                  ? T.border
                                  : "transparent",
                              }}
                              className={`mt-1.5 whitespace-pre-wrap break-words font-sans text-xs font-bold ${
                                isComplex
                                  ? "max-h-52 overflow-auto rounded-lg border p-3 font-mono text-[11px]"
                                  : ""
                              }`}
                            >
                              {formatExtraValue(val)}
                            </pre>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div
                  style={{ borderColor: T.border }}
                  className="flex flex-wrap items-center justify-between gap-2 border-t pt-4"
                >
                  {hasRemove ? (
                    <Btn
                      variant="dangerSoft"
                      onClick={() => openProtectedModal("remove-one", item)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Record
                    </Btn>
                  ) : (
                    <span />
                  )}

                  <Btn
                    variant="primary"
                    onClick={() => setSelectedRecord(null)}
                  >
                    Close
                  </Btn>
                </div>
              </div>
            </Modal>
          );
        })()}

      {modalState.mode && (
        <Modal label="History deletion" onClose={() => closeModal()}>
          {modalState.step === "password" ? (
            <form onSubmit={handlePasswordVerify} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Chip bg="#FEE2E2" color="#991B1B">
                    Password Verification Required
                  </Chip>
                  <h2
                    style={{ color: T.ink }}
                    className="mt-2.5 text-lg font-extrabold tracking-tight"
                  >
                    {modalState.mode === "clear-all"
                      ? "Clear All History Data"
                      : "Delete History Record"}
                  </h2>
                  <p
                    style={{ color: T.muted }}
                    className="mt-1 text-xs font-medium leading-relaxed"
                  >
                    {modalState.mode === "clear-all"
                      ? "Enter the password to verify and clear all stored history data."
                      : `Enter the password to verify and remove "${modalState.targetItem?.summary || "this record"}".`}
                  </p>
                </div>
                <CloseBtn onClick={() => closeModal()} label="Close" />
              </div>

              <div>
                <label
                  htmlFor="historyClearPassInput"
                  style={{ color: T.ink }}
                  className="mb-1.5 block text-xs font-bold"
                >
                  Password
                </label>

                <div
                  style={{
                    backgroundColor: T.card,
                    borderColor: modalState.errorMessage
                      ? "#F87171"
                      : T.borderStrong,
                  }}
                  className={`hp-input flex h-11 min-w-0 items-center rounded-lg border pr-1.5 ${
                    modalState.errorMessage ? "hp-shake" : ""
                  }`}
                >
                  <input
                    id="historyClearPassInput"
                    type={showPassword ? "text" : "password"}
                    autoFocus
                    value={modalState.passwordInput}
                    onChange={(e) =>
                      setModalState((prev) => ({
                        ...prev,
                        passwordInput: e.target.value,
                        errorMessage: "",
                      }))
                    }
                    placeholder="Enter password"
                    style={{ color: T.ink }}
                    className="min-w-0 flex-1 border-0 bg-transparent px-3.5 text-sm font-semibold placeholder:font-medium placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{ color: T.muted }}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-bold transition hover:bg-slate-100 hover:text-indigo-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {modalState.errorMessage && (
                  <div
                    role="alert"
                    style={{
                      backgroundColor: "#FEF2F2",
                      borderColor: "#FECACA",
                      color: "#991B1B",
                    }}
                    className="mt-2.5 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span className="leading-snug">
                      {modalState.errorMessage}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Btn onClick={() => closeModal()}>Cancel</Btn>
                <Btn variant="primary" type="submit">
                  Verify Password
                </Btn>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Chip bg={T.successSoft} color="#065F46">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Password Verified
                  </Chip>
                  <h2
                    style={{ color: T.ink }}
                    className="mt-2.5 text-lg font-extrabold tracking-tight"
                  >
                    Are you sure?
                  </h2>
                  <p
                    style={{ color: T.muted }}
                    className="mt-1 text-xs font-medium leading-relaxed"
                  >
                    {modalState.mode === "clear-all"
                      ? `This will permanently delete all ${(items || []).length} history records.`
                      : `This will permanently delete "${modalState.targetItem?.summary || "this record"}".`}
                  </p>
                </div>
                <CloseBtn onClick={() => closeModal()} label="Close" />
              </div>

              {modalState.errorMessage && (
                <div
                  role="alert"
                  style={{
                    backgroundColor: "#FEF2F2",
                    borderColor: "#FECACA",
                    color: "#991B1B",
                  }}
                  className="flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span className="leading-snug">
                    {modalState.errorMessage}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Btn
                  disabled={modalState.submitting}
                  onClick={() => closeModal()}
                >
                  Cancel
                </Btn>
                <Btn
                  variant="danger"
                  disabled={modalState.submitting}
                  onClick={handleFinalConfirm}
                >
                  <Trash2 className="h-4 w-4" />
                  {modalState.submitting
                    ? "Deleting..."
                    : modalState.mode === "clear-all"
                      ? "Yes, Clear All Data"
                      : "Yes, Delete"}
                </Btn>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
