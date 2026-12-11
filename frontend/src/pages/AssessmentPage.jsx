import { useEffect, useId, useRef, useState } from "react";
import {
  UserCheck,
  Sparkles,
  BarChart3,
  RotateCcw,
  AlertCircle,
  Check,
  ChevronDown,
  Users,
  Wallet,
  Activity,
  ArrowUpRight,
  TrendingUp,
  Gauge,
  LoaderCircle,
  Cpu,
  X,
  Download,
  Layers,
} from "lucide-react";

const GENDERS = ["Female", "Male"];

const SLIDER_META = {
  Age: {
    label: "Age",
    description: "Customer age in years",
    min: 18,
    max: 75,
    step: 1,
    unit: "yrs",
    icon: Users,
    color: "#5B3DF5",
  },
  "Annual Income (k$)": {
    label: "Annual Income",
    description: "Yearly income in thousands",
    min: 0,
    max: 150,
    step: 1,
    unit: "k$",
    icon: Wallet,
    color: "#1D6FE0",
  },
  "Spending Score (1-100)": {
    label: "Spending Score",
    description: "Historical spending index",
    min: 0,
    max: 100,
    step: 1,
    unit: "/100",
    icon: Activity,
    color: "#0A8F6A",
  },
};

const COLOR_AGE = SLIDER_META.Age.color;
const COLOR_INCOME = SLIDER_META["Annual Income (k$)"].color;
const COLOR_SPEND = SLIDER_META["Spending Score (1-100)"].color;
const COLOR_TIER = "#C0267A";

const DEFAULT_FORM = {
  Gender: "Female",
  Age: 32,
  "Annual Income (k$)": 88,
  "Spending Score (1-100)": 85,
};

const SAMPLE_CLUSTERING_CSV = [
  "CustomerID,Gender,Age,Annual Income (k$),Spending Score (1-100)",
  "1,Male,19,15,39",
  "2,Male,21,15,81",
  "3,Female,20,16,6",
  "4,Female,23,16,77",
  "5,Female,31,17,40",
  "6,Female,22,17,76",
  "7,Male,35,18,6",
  "8,Female,23,18,94",
  "9,Male,64,19,3",
  "10,Female,30,19,72",
  "11,Male,34,78,88",
  "12,Female,32,87,86",
  "13,Male,46,98,15",
  "14,Female,43,102,17",
  "15,Male,54,63,46",
  "16,Female,49,54,51",
  "17,Female,29,79,83",
  "18,Male,59,93,14",
  "19,Female,24,24,73",
  "20,Male,48,77,12",
].join("\n");

function downloadSampleCsv() {
  const blob = new Blob([SAMPLE_CLUSTERING_CSV], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "mall_customers_sample.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    let start;
    const animate = (time) => {
      if (start === undefined) start = time;
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function useOutsideClick(ref, callback) {
  useEffect(() => {
    const handleClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) callback();
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [ref, callback]);
}

function formatSource(raw) {
  const text = String(raw || "Trained model");
  const base = text.split("(")[0].trim().replace(/[_-]+/g, " ");
  const label = base || "Trained model";
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function Dropdown({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const id = useId();

  const close = () => setOpen(false);
  useOutsideClick(ref, close);

  const selected = options.indexOf(value);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (!open && ["Enter", " ", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      setActive(Math.max(0, selected));
      setOpen(true);
      return;
    }
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((prev) => Math.min(options.length - 1, prev + 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((prev) => Math.max(0, prev - 1));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      onChange(options[active]);
      close();
    }
  };

  return (
    <div ref={ref} className="ap-select">
      <label id={id} className="ap-label">
        {label}
      </label>

      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-labelledby={id}
        data-open={open}
        onClick={() => {
          setActive(Math.max(0, selected));
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleKeyDown}
        className="ap-select-btn"
      >
        <span className="ap-select-val">
          <span className="ap-select-dot">{value?.charAt(0)}</span>
          {value}
        </span>
        <ChevronDown size={16} className="ap-chevron" />
      </button>

      {open && (
        <div role="listbox" className="ap-list">
          {options.map((option, index) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={selected === index}
              data-active={active === index}
              onMouseEnter={() => setActive(index)}
              onClick={() => {
                onChange(option);
                close();
              }}
              className="ap-option"
            >
              <span>{option}</span>
              {selected === index && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Fader({ fieldKey, value, onChange, onHover, hot }) {
  const meta = SLIDER_META[fieldKey];
  const Icon = meta.icon;
  const color = meta.color;
  const percentage = Math.max(
    0,
    Math.min(100, ((Number(value) - meta.min) / (meta.max - meta.min)) * 100),
  );
  const isHot = hot === fieldKey;

  return (
    <div
      className="ap-fader"
      data-hot={isHot}
      style={{
        "--c": color,
        "--c-soft": `${color}14`,
        "--c-glow": `${color}33`,
      }}
      onMouseEnter={() => onHover(fieldKey)}
      onMouseLeave={() => onHover(null)}
    >
      <div className="ap-fader-top">
        <div className="ap-fader-id">
          <span className="ap-chip-icon">
            <Icon size={19} strokeWidth={2.1} />
          </span>
          <div className="ap-fader-text">
            <p className="ap-fader-name">{meta.label}</p>
            <p className="ap-fader-desc">{meta.description}</p>
          </div>
        </div>

        <div className="ap-fader-val">
          {value}
          <small>{meta.unit}</small>
        </div>
      </div>

      <div className="ap-track">
        <div className="ap-fill" style={{ width: `${percentage}%` }} />
        <div
          className="ap-bubble"
          style={{
            left: `calc(${percentage}% + ${(50 - percentage) * 0.22}px)`,
          }}
          aria-hidden="true"
        >
          {value}
        </div>
        <input
          type="range"
          min={meta.min}
          max={meta.max}
          step={meta.step}
          value={value}
          onChange={(event) => onChange(fieldKey, Number(event.target.value))}
          onFocus={() => onHover(fieldKey)}
          onBlur={() => onHover(null)}
          aria-label={meta.label}
          className="ap-range"
        />
      </div>

      <div className="ap-minmax">
        <span>{meta.min}</span>
        <span>{Math.round((meta.min + meta.max) / 2)}</span>
        <span>{meta.max}</span>
      </div>
    </div>
  );
}

function ProfileRing({ form, result, hot, loading }) {
  const age = Number(form.Age) || 18;
  const income = Number(form["Annual Income (k$)"]) || 0;
  const spend = Number(form["Spending Score (1-100)"]) || 0;

  const agePct = Math.min(100, Math.max(0, ((age - 18) / (75 - 18)) * 100));
  const incomePct = Math.min(100, Math.max(0, (income / 150) * 100));
  const spendPct = Math.min(100, Math.max(0, spend));

  const animatedCluster = useCountUp(
    Number(result?.predicted_cluster) || 0,
    700,
  );

  let mainText = `${spend}`;
  let subText = "SPENDING SCORE";
  let highlight = COLOR_SPEND;

  if (loading) {
    mainText = "Scoring";
    subText = "IN PROGRESS";
    highlight = COLOR_INCOME;
  } else if (hot === "Age") {
    mainText = `${age}y`;
    subText = "CUSTOMER AGE";
    highlight = COLOR_AGE;
  } else if (hot === "Annual Income (k$)") {
    mainText = `$${income}k`;
    subText = "ANNUAL INCOME";
    highlight = COLOR_INCOME;
  } else if (hot === "Spending Score (1-100)") {
    mainText = `${spend}`;
    subText = "SPENDING SCORE";
    highlight = COLOR_SPEND;
  } else if (result) {
    mainText = `C${Math.round(animatedCluster)}`;
    subText = "PREDICTED CLUSTER";
    highlight = COLOR_AGE;
  }

  const arcs = [
    { key: "Age", pct: agePct, color: COLOR_AGE, offset: -1.5 },
    {
      key: "Annual Income (k$)",
      pct: incomePct,
      color: COLOR_INCOME,
      offset: -34.5,
    },
    {
      key: "Spending Score (1-100)",
      pct: spendPct,
      color: COLOR_SPEND,
      offset: -67.5,
    },
  ];

  const legend = [
    { key: "Age", label: "Age", value: `${age}y`, color: COLOR_AGE },
    {
      key: "Annual Income (k$)",
      label: "Income",
      value: `${income}k$`,
      color: COLOR_INCOME,
    },
    {
      key: "Spending Score (1-100)",
      label: "Spend",
      value: `${spend}/100`,
      color: COLOR_SPEND,
    },
  ];

  return (
    <div>
      <div className="ap-h-row">
        <div>
          <p className="ap-h-title">Profile summary</p>
          <p className="ap-h-sub">Age, income & spending balance</p>
        </div>
      </div>

      <div className="ap-ring">
        <svg
          viewBox="0 0 200 200"
          role="img"
          aria-label={`Age ${age} years, Income ${income}k$, Spending score ${spend}`}
        >
          <defs>
            <radialGradient id="ap-ring-core" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F4F3FF" />
            </radialGradient>
          </defs>
          <circle
            cx="100"
            cy="100"
            r="58"
            fill="url(#ap-ring-core)"
            stroke="#ECEAFB"
          />
          <circle
            cx="100"
            cy="100"
            r="72"
            fill="none"
            stroke="#EEEFF5"
            strokeWidth="12"
          />

          <g transform="rotate(-90 100 100)">
            {arcs.map((a) => {
              const len = (a.pct / 100) * 30;
              if (len <= 0.2) return null;
              return (
                <circle
                  key={a.key}
                  cx="100"
                  cy="100"
                  r="72"
                  fill="none"
                  stroke={a.color}
                  strokeWidth={hot === a.key ? 15 : 12}
                  strokeLinecap="round"
                  pathLength="100"
                  strokeDasharray={`${len} ${100 - len}`}
                  strokeDashoffset={a.offset}
                  opacity={hot && hot !== a.key ? 0.25 : 1}
                  style={{ transition: "all 0.3s cubic-bezier(.22,1,.36,1)" }}
                />
              );
            })}

            {loading && (
              <circle
                cx="100"
                cy="100"
                r="72"
                fill="none"
                stroke={COLOR_INCOME}
                strokeWidth="4"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="18 82"
                className="ap-spin"
                style={{ transformOrigin: "100px 100px" }}
              />
            )}
          </g>

          <text
            x="100"
            y="101"
            textAnchor="middle"
            fontSize={mainText.length > 7 ? "19" : "30"}
            fontWeight="800"
            fill={highlight}
            style={{
              fontVariantNumeric: "tabular-nums",
              transition: "fill .25s ease",
            }}
          >
            {mainText}
          </text>
          <text
            x="100"
            y="118"
            textAnchor="middle"
            fontSize="6.6"
            fontWeight="700"
            letterSpacing="0.9"
            fill="#5E6A85"
          >
            {subText}
          </text>
        </svg>
      </div>

      <div className="ap-legend">
        {legend.map((item) => (
          <div
            key={item.label}
            className="ap-legend-cell"
            data-hot={hot === item.key}
            style={{ "--c": item.color, "--c-soft": `${item.color}12` }}
          >
            <div className="ap-legend-label">
              <i />
              <span>{item.label}</span>
            </div>
            <p>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, color }) {
  return (
    <div className="ap-kpi" style={{ "--c": color, "--c-soft": `${color}14` }}>
      <div className="ap-kpi-label">
        <span className="ap-kpi-icon">
          <Icon size={13} />
        </span>
        <span className="ap-kpi-text">{label}</span>
      </div>
      <p className="ap-kpi-value">{value}</p>
    </div>
  );
}

export default function AssessmentPage({
  apiBase,
  presets = [],
  nClusters,
  onCompleted,
  onNavigate,
}) {
  const [form, setForm] = useState(presets?.[0]?.customer || DEFAULT_FORM);
  const [activePreset, setActivePreset] = useState(presets?.[0]?.name || null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [hot, setHot] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [algoMenuOpen, setAlgoMenuOpen] = useState(false);

  const analyticsRef = useRef(null);
  const algoMenuRef = useRef(null);
  const algoHoverTimerRef = useRef(null);

  useOutsideClick(algoMenuRef, () => setAlgoMenuOpen(false));

  useEffect(() => {
    return () => clearTimeout(algoHoverTimerRef.current);
  }, []);

  const setField = (name, value) => {
    setActivePreset(null);
    setError("");
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const applyPreset = (preset) => {
    setForm({ ...preset.customer });
    setActivePreset(preset.name);
    setResult(null);
    setError("");
    setShowAnalytics(false);
  };

  const resetForm = () => {
    if (presets?.[0]) {
      applyPreset(presets[0]);
    } else {
      setForm(DEFAULT_FORM);
      setActivePreset(null);
      setResult(null);
      setError("");
      setShowAnalytics(false);
    }
  };

  const goToBatchScoring = () => {
    setAlgoMenuOpen(false);
    if (typeof onNavigate === "function") {
      onNavigate("batch");
      return;
    }
    window.dispatchEvent(
      new CustomEvent("app:navigate", { detail: { page: "batch" } }),
    );
  };

  const scrollToAnalytics = () => {
    requestAnimationFrame(() => {
      analyticsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const toggleAnalytics = () => {
    setShowAnalytics((previous) => {
      const next = !previous;
      if (next) scrollToAnalytics();
      return next;
    });
  };

  async function handlePredict(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");

    const age = Number(form.Age);
    const income = Number(form["Annual Income (k$)"]);
    const spend = Number(form["Spending Score (1-100)"]);

    if (!Number.isFinite(age) || age < 18 || age > 75) {
      setError("Age must be between 18 and 75 years.");
      return;
    }
    if (!Number.isFinite(income) || income < 0 || income > 150) {
      setError("Annual income must be between 0 and 150 k$.");
      return;
    }
    if (!Number.isFinite(spend) || spend < 0 || spend > 100) {
      setError("Spending score must be between 0 and 100.");
      return;
    }

    setSubmitting(true);
    setResult(null);
    setShowAnalytics(false);

    try {
      const response = await fetch(`${apiBase}/assess-customer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            ...form,
            Age: age,
            "Annual Income (k$)": income,
            "Spending Score (1-100)": spend,
          },
          n_clusters: Number(nClusters),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to predict customer segment.");
      }

      if (
        data.predicted_cluster === undefined ||
        data.predicted_cluster === null
      ) {
        throw new Error("The prediction response is incomplete.");
      }

      setResult(data);
      setShowAnalytics(true);

      if (onCompleted) onCompleted();

      setTimeout(scrollToAnalytics, 100);
    } catch (err) {
      setError(err.message || "Prediction request failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const income = Number(
    result?.profile?.["Annual Income (k$)"] ?? form["Annual Income (k$)"],
  );
  const spending = Number(
    result?.profile?.["Spending Score (1-100)"] ??
      form["Spending Score (1-100)"],
  );

  const incomePerAge = (
    Number(form["Annual Income (k$)"]) / Math.max(1, Number(form.Age))
  ).toFixed(2);

  const spendingIncomeRatio =
    Number(form["Annual Income (k$)"]) > 0
      ? (
          Number(form["Spending Score (1-100)"]) /
          Number(form["Annual Income (k$)"])
        ).toFixed(2)
      : "0.00";

  const ageGroup =
    form.Age <= 25
      ? "Young"
      : form.Age <= 40
        ? "Prime"
        : form.Age <= 55
          ? "Mid-Age"
          : "Senior";

  const sourceFull = String(result?.source || "Trained model");
  const sourceLabel = formatSource(result?.source);

  return (
    <div style={{ colorScheme: "light" }} data-theme="light" className="ap">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .ap {
          --bg: #F4F6FB;
          --surface: #FFFFFF;
          --surface-2: #F8F9FD;
          --surface-3: #F1F3F9;
          --line: #E4E8F1;
          --line-2: #D3DAE8;
          --ink: #101A3A;
          --ink-2: #2B3656;
          --ink-3: #5E6A85;
          --accent: #4F46E5;
          --accent-deep: #3730A3;
          --accent-ink: #FFFFFF;
          --accent-soft: #EEF0FF;
          --shadow: 0 1px 2px rgba(16,26,58,.04), 0 18px 40px -28px rgba(30,41,99,.28);
          --shadow-lg: 0 2px 4px rgba(16,26,58,.04), 0 28px 56px -30px rgba(55,48,163,.38);
          --ease: cubic-bezier(.22,1,.36,1);
          font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          position: relative;
          color: var(--ink);
          animation: ap-enter .45s var(--ease) both;
        }
        .ap, .ap *, .ap *::before, .ap *::after { box-sizing: border-box; }
        .ap h1, .ap h2, .ap p { margin: 0; color: var(--ink); }
        .ap button { font: inherit; cursor: pointer; }
        .ap :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

        @keyframes ap-enter { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes ap-rise { from { opacity: 0; transform: translateY(16px) scale(.99); } to { opacity: 1; transform: none; } }
        @keyframes ap-pop { from { opacity: 0; transform: translateY(-6px) scale(.98); } to { opacity: 1; transform: none; } }
        @keyframes ap-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes ap-spin { to { transform: rotate(360deg); } }
        @keyframes ap-pulse { 0% { box-shadow: 0 0 0 0 rgba(10,143,106,.45); } 100% { box-shadow: 0 0 0 7px rgba(10,143,106,0); } }

        .ap-spin, .ap-spinner { animation: ap-spin .9s linear infinite; }

        .ap-top-right-dock { position: fixed; top: 62px; right: 18px; z-index: 9999; }
        .ap-top-right-dock::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 12px; }

        .ap-algo-pill {
          height: 38px; padding: 0 15px; display: inline-flex; align-items: center; gap: 8px;
          border-radius: 999px; border: 1px solid var(--line); background: rgba(255,255,255,.92);
          backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
          color: var(--ink); font-size: 12px; font-weight: 700; white-space: nowrap;
          box-shadow: var(--shadow-lg); transition: border-color .2s, background .2s, color .2s, transform .2s var(--ease);
        }
        .ap-algo-pill-icon { width: 22px; height: 22px; display: grid; place-items: center; border-radius: 999px; background: var(--accent-soft); color: var(--accent); }
        .ap-algo-pill:hover, .ap-algo-pill[aria-expanded="true"] { border-color: #C7CBFB; color: var(--accent); transform: translateY(-1px); }
        .ap-algo-pill:active { transform: scale(.97); }

        .ap-algo-popover {
          position: absolute; z-index: 10000; right: 0; top: calc(100% + 10px); width: min(350px, 88vw);
          padding: 16px; border-radius: 20px; border: 1px solid var(--line); background: var(--surface);
          box-shadow: 0 30px 60px -24px rgba(30,41,99,.4); display: grid; gap: 12px;
          animation: ap-pop .2s var(--ease) both;
        }
        .ap-algo-pop-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; font-size: 13px; font-weight: 800; color: var(--ink); line-height: 1.35; }
        .ap-algo-pop-head > div { display: inline-flex; align-items: flex-start; gap: 8px; }
        .ap-algo-pop-head > div svg { flex: none; margin-top: 2px; }
        .ap-algo-close { width: 26px; height: 26px; flex: none; border: 0; border-radius: 8px; background: var(--surface-3); color: var(--ink-3); display: grid; place-items: center; transition: background .2s, color .2s; }
        .ap-algo-close:hover { background: var(--accent-soft); color: var(--accent); }
        .ap-algo-pop-copy { font-size: 12.5px; line-height: 1.6; color: var(--ink-2); }
        .ap-algo-pop-btns { display: flex; flex-wrap: wrap; gap: 8px; }

        .ap-head {
          position: relative; overflow: hidden; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
          gap: 18px 24px; margin-bottom: 24px; padding: clamp(20px, 3vw, 32px);
          border-radius: 28px; border: 1px solid var(--line); background-color: var(--surface);
          background-image: radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.14), transparent 55%), radial-gradient(ellipse at 100% 0%, rgba(14,165,233,.11), transparent 50%), radial-gradient(ellipse at 60% 130%, rgba(244,114,182,.09), transparent 55%);
          box-shadow: var(--shadow);
        }
        .ap-eyebrow { display: inline-flex; align-items: center; gap: 8px; padding: 5px 11px; border-radius: 999px; background: rgba(255,255,255,.8); border: 1px solid var(--line); font-size: 11.5px; font-weight: 700; color: var(--accent); }
        .ap-eyebrow svg { flex: none; }
        .ap-title { margin-top: 14px; font-size: clamp(24px, 3.4vw, 36px); line-height: 1.12; font-weight: 800; letter-spacing: -.03em; color: var(--ink); text-wrap: balance; }
        .ap-sub { margin-top: 10px; font-size: 14px; font-weight: 500; color: var(--ink-3); line-height: 1.55; }

        .ap-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; max-width: 100%; }
        .ap-seg-wrap { position: relative; max-width: 100%; }
        .ap-seg { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px; border-radius: 18px; background: rgba(255,255,255,.9); border: 1px solid var(--line); max-width: 100%; box-shadow: 0 1px 2px rgba(16,26,58,.04); }
        .ap-seg button { min-height: 36px; padding: 6px 14px; border-radius: 12px; border: 1px solid transparent; background: transparent; color: var(--ink-2); font-size: 12.5px; font-weight: 700; white-space: nowrap; transition: background .2s, color .2s, transform .2s var(--ease), box-shadow .2s, border-color .2s; }
        .ap-seg button:hover { color: var(--accent); background: var(--accent-soft); }
        .ap-seg button:active { transform: scale(.96); }
        .ap-seg button[aria-pressed="true"] { background: linear-gradient(135deg, var(--accent-deep), var(--accent)); color: #fff; box-shadow: 0 8px 18px -10px rgba(79,70,229,.85); }

        .ap-icon-btn { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 14px; border: 1px solid var(--line); background: rgba(255,255,255,.9); color: var(--ink-2); transition: border-color .2s, color .2s, transform .2s var(--ease), box-shadow .2s; }
        .ap-icon-btn svg { transition: transform .5s var(--ease); }
        .ap-icon-btn:hover { border-color: #C7CBFB; color: var(--accent); box-shadow: 0 8px 18px -12px rgba(79,70,229,.6); }
        .ap-icon-btn:hover svg { transform: rotate(-200deg); }
        .ap-icon-btn:active { transform: scale(.94); }

        .ap-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; align-items: stretch; }
        @media (min-width: 1100px) { .ap-grid { grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); } }
        .ap-form { display: flex; flex-direction: column; }
        .ap-spacer { flex: 1 1 0; min-height: 24px; }
        .ap-card { background: var(--surface); border: 1px solid var(--line); border-radius: 28px; padding: clamp(18px, 3vw, 30px); box-shadow: var(--shadow); }
        .ap-rise-1 { animation: ap-rise .55s var(--ease) .05s both; }
        .ap-rise-2 { animation: ap-rise .55s var(--ease) .14s both; }
        .ap-rise-3 { animation: ap-rise .5s var(--ease) both; }

        .ap-label { display: block; margin-bottom: 10px; font-size: 12px; font-weight: 700; color: var(--ink-3); }
        .ap-section-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 18px; }
        .ap-section-label { margin: 0; font-size: 15px; font-weight: 800; color: var(--ink); }
        .ap-section-hint { font-size: 11.5px; font-weight: 600; color: var(--ink-3); }

        .ap-fader { position: relative; padding: 16px 14px 12px; margin: 0 0 10px; border-radius: 20px; border: 1px solid transparent; transition: background .25s var(--ease), border-color .25s var(--ease), box-shadow .25s var(--ease); }
        .ap-fader:last-of-type { margin-bottom: 0; }
        .ap-fader:hover, .ap-fader[data-hot="true"] { background: var(--surface-2); border-color: var(--line); box-shadow: 0 12px 28px -24px var(--c); }
        .ap-fader-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .ap-fader-id { display: flex; align-items: center; gap: 12px; min-width: 0; }
        .ap-chip-icon { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 15px; background: var(--c-soft); color: var(--c); transition: transform .35s var(--ease), background .25s; }
        .ap-fader:hover .ap-chip-icon, .ap-fader[data-hot="true"] .ap-chip-icon { transform: scale(1.06) rotate(-5deg); background: var(--c); color: #fff; }
        .ap-fader-text { min-width: 0; }
        .ap-fader-name { font-size: 15px; font-weight: 800; line-height: 1.2; color: var(--ink); }
        .ap-fader-desc { margin-top: 4px; font-size: 12px; font-weight: 500; color: var(--ink-3); line-height: 1.3; }
        .ap-fader-val { flex: none; font-size: 32px; font-weight: 800; letter-spacing: -.035em; line-height: 1; font-variant-numeric: tabular-nums; color: var(--c); white-space: nowrap; }
        .ap-fader-val small { margin-left: 4px; font-size: 12px; font-weight: 700; letter-spacing: 0; color: var(--ink-3); }

        .ap-track { position: relative; height: 10px; margin-top: 24px; border-radius: 99px; background: var(--surface-3); box-shadow: inset 0 1px 2px rgba(16,26,58,.06); }
        .ap-fill { position: absolute; top: 0; bottom: 0; left: 0; border-radius: 99px; background: linear-gradient(90deg, var(--c-glow), var(--c)); transition: width .12s ease-out; }
        .ap-bubble { position: absolute; top: -34px; transform: translateX(-50%) translateY(4px) scale(.9); padding: 3px 8px; border-radius: 8px; background: var(--ink); color: #fff; font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums; opacity: 0; pointer-events: none; transition: opacity .18s, transform .18s var(--ease); white-space: nowrap; }
        .ap-bubble::after { content: ""; position: absolute; left: 50%; bottom: -4px; width: 8px; height: 8px; background: var(--ink); transform: translateX(-50%) rotate(45deg); border-radius: 1px; }
        .ap-track:hover .ap-bubble, .ap-track:focus-within .ap-bubble { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        .ap-range { -webkit-appearance: none; appearance: none; position: absolute; left: 0; top: -9px; width: 100%; height: 28px; margin: 0; padding: 0; background: transparent; cursor: grab; outline: none; }
        .ap-range:active { cursor: grabbing; }
        .ap-range::-webkit-slider-runnable-track { height: 10px; background: transparent; }
        .ap-range::-moz-range-track { height: 10px; background: transparent; }
        .ap-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; margin-top: -7px; border-radius: 50%; background: #fff; border: 6px solid var(--c); box-shadow: 0 4px 10px -2px rgba(16,26,58,.3), 0 0 0 0 var(--c-glow); transition: transform .18s var(--ease), box-shadow .18s; }
        .ap-range::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: #fff; border: 6px solid var(--c); box-shadow: 0 4px 10px -2px rgba(16,26,58,.3); transition: transform .18s var(--ease), box-shadow .18s; }
        .ap-range:hover::-webkit-slider-thumb { transform: scale(1.12); box-shadow: 0 4px 10px -2px rgba(16,26,58,.3), 0 0 0 6px var(--c-glow); }
        .ap-range:active::-webkit-slider-thumb { transform: scale(1.2); box-shadow: 0 4px 10px -2px rgba(16,26,58,.3), 0 0 0 10px var(--c-glow); }
        .ap-range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 8px var(--c-glow); }
        .ap-range:hover::-moz-range-thumb { transform: scale(1.12); box-shadow: 0 0 0 6px var(--c-glow); }
        .ap-minmax { display: flex; justify-content: space-between; margin-top: 12px; font-size: 11px; font-weight: 600; color: var(--ink-3); font-variant-numeric: tabular-nums; }

        .ap-form-foot { padding-top: 24px; margin-top: 14px; border-top: 1px solid var(--line); display: grid; gap: 20px; }
        .ap-actions { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; align-items: end; }
        @media (min-width: 600px) { .ap-actions { grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); } }

        .ap-select { position: relative; }
        .ap-select-btn { width: 100%; height: 52px; padding: 0 14px 0 10px; display: flex; align-items: center; justify-content: space-between; border-radius: 16px; border: 1px solid var(--line); background: var(--surface-2); color: var(--ink); font-size: 14px; font-weight: 700; transition: border-color .2s, background .2s, box-shadow .2s; }
        .ap-select-val { display: inline-flex; align-items: center; gap: 10px; }
        .ap-select-dot { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 10px; background: var(--accent-soft); color: var(--accent); font-size: 12px; font-weight: 800; }
        .ap-select-btn:hover { border-color: #C7CBFB; background: var(--surface); }
        .ap-select-btn[data-open="true"] { border-color: var(--accent); background: var(--surface); box-shadow: 0 0 0 4px rgba(79,70,229,.1); }
        .ap-chevron { color: var(--ink-3); transition: transform .3s var(--ease); }
        .ap-select-btn[data-open="true"] .ap-chevron { transform: rotate(180deg); color: var(--accent); }
        .ap-list { position: absolute; z-index: 40; left: 0; right: 0; bottom: calc(100% + 8px); padding: 6px; border-radius: 16px; border: 1px solid var(--line); background: var(--surface); box-shadow: 0 24px 48px -20px rgba(30,41,99,.35); animation: ap-pop .18s var(--ease) both; }
        .ap-option { width: 100%; height: 42px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between; border: 0; border-radius: 11px; background: transparent; color: var(--ink-2); font-size: 14px; font-weight: 600; text-align: left; transition: background .15s, color .15s; }
        .ap-option[data-active="true"] { background: var(--surface-2); color: var(--ink); }
        .ap-option[aria-selected="true"] { background: var(--accent-soft); color: var(--accent); font-weight: 800; }

        .ap-primary { position: relative; overflow: hidden; width: 100%; height: 52px; display: flex; align-items: center; justify-content: center; gap: 9px; border: 0; border-radius: 16px; background: linear-gradient(135deg, var(--accent-deep), var(--accent) 55%, #6366F1); color: var(--accent-ink); font-size: 14.5px; font-weight: 800; box-shadow: 0 14px 30px -14px rgba(79,70,229,.85); transition: transform .2s var(--ease), box-shadow .2s, filter .2s; }
        .ap-primary::after { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,.28) 50%, transparent 70%); transform: translateX(-120%); transition: transform .7s var(--ease); }
        .ap-primary:hover:not(:disabled)::after { transform: translateX(120%); }
        .ap-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 20px 36px -16px rgba(79,70,229,.9); }
        .ap-primary:active:not(:disabled) { transform: translateY(0) scale(.98); }
        .ap-primary:disabled { opacity: .7; cursor: progress; }
        .ap-primary .ap-arrow { transition: transform .2s var(--ease); }
        .ap-primary:hover .ap-arrow { transform: translate(3px, -3px); }

        .ap-kpis { display: grid; gap: 12px; }
        .ap-kpis.c3 { grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 560px) { .ap-kpis.c3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        .ap-kpis.c4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @media (min-width: 760px) { .ap-kpis.c4 { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
        .ap-kpi { min-width: 0; padding: 15px 16px; border-radius: 18px; border: 1px solid var(--line); background: var(--surface-2); transition: transform .25s var(--ease), border-color .2s, background .2s, box-shadow .25s; }
        .ap-kpi:hover { transform: translateY(-3px); background: var(--surface); border-color: var(--line-2); box-shadow: 0 16px 30px -22px var(--c); }
        .ap-kpi-label { display: flex; align-items: center; gap: 8px; font-size: 11.5px; font-weight: 700; color: var(--ink-3); min-width: 0; }
        .ap-kpi-icon { width: 24px; height: 24px; flex: none; display: grid; place-items: center; border-radius: 8px; background: var(--c-soft); color: var(--c); }
        .ap-kpi-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ap-kpi-value { margin-top: 10px; font-size: 22px; font-weight: 800; letter-spacing: -.025em; line-height: 1.15; color: var(--ink); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }

        .ap-error { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: 16px; border: 1px solid #FBCFD8; background: #FFF4F6; color: #BE123C; font-size: 13.5px; font-weight: 600; line-height: 1.45; animation: ap-pop .25s ease both; }
        .ap-error svg { flex: none; margin-top: 1px; }
        .ap-error span { flex: 1; }
        .ap-error button { flex: none; border: 0; background: transparent; color: inherit; opacity: .7; padding: 3px; border-radius: 8px; display: grid; place-items: center; transition: opacity .2s, background .2s; }
        .ap-error button:hover { opacity: 1; background: rgba(225,29,72,.08); }

        .ap-hero { position: relative; overflow: hidden; display: flex; flex-direction: column; border-radius: 28px; padding: clamp(18px, 3vw, 30px); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow); color: var(--ink); }
        .ap-hero-in { position: relative; z-index: 1; display: flex; flex-direction: column; flex: 1; }
        .ap-h-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .ap-h-title { font-size: 15px; font-weight: 800; color: var(--ink); }
        .ap-h-sub { margin-top: 4px; font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
        .ap-live { display: inline-flex; align-items: center; gap: 7px; padding: 5px 10px; border-radius: 999px; background: #E9F8F2; color: #087A5B; font-size: 11px; font-weight: 800; }
        .ap-live i { width: 7px; height: 7px; border-radius: 50%; background: #0A8F6A; display: block; animation: ap-pulse 1.6s ease-out infinite; }
        .ap-ring { width: 100%; max-width: 240px; margin: 20px auto; filter: drop-shadow(0 18px 26px rgba(79,70,229,.12)); }
        .ap-ring svg { display: block; width: 100%; height: auto; }
        .ap-legend { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
        .ap-legend-cell { padding: 12px 6px; text-align: center; min-width: 0; border-radius: 16px; border: 1px solid var(--line); background: var(--surface-2); transition: background .25s, border-color .25s, transform .25s var(--ease); }
        .ap-legend-cell[data-hot="true"] { background: var(--c-soft); border-color: var(--c); transform: translateY(-2px); }
        .ap-legend-label { display: flex; align-items: center; justify-content: center; gap: 5px; font-size: 11px; font-weight: 700; color: var(--ink-3); }
        .ap-legend-label i { width: 7px; height: 7px; border-radius: 50%; display: block; background: var(--c); flex: none; }
        .ap-legend-cell p { margin-top: 6px; font-size: 15px; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--c); }

        .ap-divider { height: 1px; margin: 26px 0; background: var(--line); }

        .ap-empty { display: flex; gap: 14px; padding: 18px; border-radius: 18px; border: 1px dashed var(--line-2); background: var(--surface-2); }
        .ap-empty-icon { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: 13px; background: var(--accent-soft); color: var(--accent); }
        .ap-empty strong { display: block; font-size: 14px; font-weight: 800; color: var(--ink); }
        .ap-empty p { margin-top: 6px; font-size: 13px; line-height: 1.6; color: var(--ink-2); }

        .ap-loading { display: grid; gap: 12px; }
        .ap-loading-row { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: var(--accent); }
        .ap-skel { height: 12px; border-radius: 8px; background-color: var(--surface-3); background-image: linear-gradient(90deg, transparent, #FFFFFF, transparent); background-size: 200% 100%; animation: ap-shimmer 1.4s linear infinite; }

        .ap-result { display: grid; gap: 22px; }
        .ap-result > * { animation: ap-rise .5s var(--ease) both; }
        .ap-result > *:nth-child(2) { animation-delay: .07s; }
        .ap-result > *:nth-child(3) { animation-delay: .14s; }
        .ap-result-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .ap-pill { display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px; border-radius: 99px; background: linear-gradient(135deg, var(--accent-deep), var(--accent)); color: #fff; font-size: 12px; font-weight: 800; box-shadow: 0 8px 18px -10px rgba(79,70,229,.85); }
        .ap-name { font-size: clamp(22px, 2.4vw, 28px); font-weight: 800; line-height: 1.15; letter-spacing: -.025em; color: var(--ink); text-wrap: balance; overflow-wrap: anywhere; }
        .ap-source { margin-top: 12px; display: inline-flex; align-items: center; gap: 8px; max-width: 100%; padding: 6px 11px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface-2); font-size: 11.5px; font-weight: 600; color: var(--ink-3); }
        .ap-source svg { flex: none; color: var(--accent); }
        .ap-source b { flex: none; font-weight: 700; color: var(--ink-2); }
        .ap-source u { flex: none; width: 1px; height: 12px; background: var(--line-2); text-decoration: none; }
        .ap-source span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink-2); }
        .ap-notes { display: grid; gap: 12px; }
        .ap-note { padding: 16px 18px; border-radius: 18px; background: var(--surface-2); border: 1px solid var(--line); transition: border-color .2s, background .2s; }
        .ap-note:hover { background: var(--surface); border-color: var(--line-2); }
        .ap-note.accent { background: #F6F5FF; border-color: #E3E1FD; }
        .ap-note-label { display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 800; color: var(--ink-2); }
        .ap-note.accent .ap-note-label { color: var(--accent); }
        .ap-note p:last-child { margin-top: 8px; font-size: 14px; line-height: 1.65; color: var(--ink-2); }

        .ap-btn { height: 36px; padding: 0 13px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex: none; border-radius: 12px; border: 1px solid var(--line); background: var(--surface); color: var(--ink-2); font-size: 12px; font-weight: 700; white-space: nowrap; transition: border-color .2s, color .2s, background .2s, transform .2s var(--ease), box-shadow .2s; }
        .ap-btn:hover { border-color: #C7CBFB; color: var(--accent); background: var(--accent-soft); transform: translateY(-1px); }
        .ap-btn:active { transform: scale(.97); }
        .ap-btn[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }

        .ap-analytics { margin-top: 24px; scroll-margin-top: 16px; display: grid; gap: 28px; }
        .ap-an-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
        .ap-an-id { display: flex; align-items: center; gap: 14px; }
        .ap-an-icon { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 15px; background: var(--accent-soft); color: var(--accent); }
        .ap-an-kicker { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: var(--accent); }
        .ap-an-title { margin-top: 4px; font-size: 22px; font-weight: 800; letter-spacing: -.025em; color: var(--ink); }
        .ap-bars { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
        @media (min-width: 760px) { .ap-bars { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        .ap-bar-card { padding: 18px 20px; border-radius: 20px; border: 1px solid var(--line); background: var(--surface-2); }
        .ap-bar-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
        .ap-bar-head span:first-child { font-size: 13.5px; font-weight: 700; color: var(--ink-2); }
        .ap-bar-head span:last-child { font-size: 24px; font-weight: 800; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
        .ap-bar { height: 12px; border-radius: 99px; background: var(--surface-3); overflow: hidden; box-shadow: inset 0 1px 2px rgba(16,26,58,.06); }
        .ap-bar > div { height: 100%; border-radius: 99px; animation: ap-grow 1s var(--ease) both; transform-origin: left; }
        @keyframes ap-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .ap-feats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        @media (min-width: 760px) { .ap-feats { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
        .ap-feat { min-width: 0; padding: 16px; border-radius: 18px; border: 1px solid var(--line); background: var(--surface); transition: transform .25s var(--ease), box-shadow .25s; }
        .ap-feat:hover { transform: translateY(-3px); box-shadow: 0 16px 30px -22px var(--c); }
        .ap-feat-label { display: flex; align-items: center; gap: 8px; font-size: 11.5px; font-weight: 700; color: var(--ink-3); }
        .ap-feat-label i { width: 7px; height: 7px; border-radius: 50%; flex: none; display: block; background: var(--c); }
        .ap-feat-label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ap-feat p { margin-top: 10px; font-size: 20px; font-weight: 800; letter-spacing: -.02em; color: var(--ink); overflow-wrap: anywhere; }

        @media (max-width: 640px) {
          .ap { padding-bottom: 76px; }
          .ap-tools { width: 100%; justify-content: space-between; align-items: flex-start; }
          .ap-seg-wrap { width: auto; flex: 1 1 auto; }
          .ap-seg {
            width: 100%;
            flex-wrap: wrap;
            gap: 6px;
            padding: 6px;
          }
          .ap-seg button {
            flex: 1 1 auto;
            white-space: normal;
            text-align: center;
            height: auto;
            min-height: 34px;
            padding: 6px 10px;
            font-size: 11.5px;
            border: 1px solid var(--line);
            background: var(--surface-2);
          }
          .ap-seg button[aria-pressed="true"] {
            border-color: transparent;
            background: linear-gradient(135deg, var(--accent-deep), var(--accent));
          }
          .ap-top-right-dock {
            position: fixed;
            top: auto;
            bottom: 14px;
            left: 14px;
            right: 14px;
            display: flex;
            justify-content: flex-end;
            pointer-events: none;
          }
          .ap-top-right-dock > button,
          .ap-top-right-dock > div { pointer-events: auto; }
          .ap-top-right-dock .ap-algo-popover {
            position: fixed;
            left: 14px;
            right: 14px;
            top: auto;
            bottom: 64px;
            width: auto;
            max-height: 70vh;
            overflow-y: auto;
          }
          .ap-algo-pop-btns { display: grid; grid-template-columns: 1fr; }
          .ap-algo-pop-btns .ap-btn { width: 100%; height: 40px; }
          .ap-fader-val { font-size: 26px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ap, .ap *, .ap *::before, .ap *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        ref={algoMenuRef}
        className="ap-top-right-dock"
        onMouseEnter={() => {
          clearTimeout(algoHoverTimerRef.current);
          setAlgoMenuOpen(true);
        }}
        onMouseLeave={() => {
          algoHoverTimerRef.current = setTimeout(() => {
            setAlgoMenuOpen(false);
          }, 180);
        }}
      >
        <button
          type="button"
          aria-expanded={algoMenuOpen}
          aria-haspopup="dialog"
          onClick={() => setAlgoMenuOpen((prev) => !prev)}
          className="ap-algo-pill"
        >
          <span className="ap-algo-pill-icon">
            <Layers size={13} />
          </span>
          <span>3 More Algorithms</span>
        </button>

        {algoMenuOpen && (
          <div
            role="dialog"
            aria-label="Clustering algorithms info"
            className="ap-algo-popover"
            onMouseEnter={() => clearTimeout(algoHoverTimerRef.current)}
          >
            <div className="ap-algo-pop-head">
              <div>
                <Layers size={15} style={{ color: "var(--accent)" }} />
                <span>Want to explore 3 clustering algorithms?</span>
              </div>
              <button
                type="button"
                onClick={() => setAlgoMenuOpen(false)}
                aria-label="Close algorithm info"
                className="ap-algo-close"
              >
                <X size={14} />
              </button>
            </div>
            <p className="ap-algo-pop-copy">
              This page uses only <strong>K-Means</strong>. Download the sample
              CSV and open <strong>Batch Scoring</strong> to compare the other
              clustering algorithms.
            </p>
            <div className="ap-algo-pop-btns">
              <button
                type="button"
                onClick={downloadSampleCsv}
                className="ap-btn"
              >
                <Download size={13} />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={goToBatchScoring}
                className="ap-btn"
              >
                <Layers size={13} />
                <span>Go to Batch Scoring</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>

      <header className="ap-head">
        <div style={{ minWidth: 0 }}>
          <p className="ap-eyebrow">
            <Sparkles size={12} />
            Segmentation • K-Means Only
          </p>
          <h1 className="ap-title">Individual Customer Assessment</h1>
          <p className="ap-sub">
            Uses only K-Means clustering ({nClusters} clusters) for single
            customer scoring.
          </p>
        </div>

        <div className="ap-tools">
          {presets.length > 0 && (
            <div className="ap-seg-wrap">
              <div role="group" aria-label="Presets" className="ap-seg">
                {presets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    aria-pressed={activePreset === preset.name}
                    onClick={() => applyPreset(preset)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={resetForm}
            title="Reset profile"
            aria-label="Reset profile"
            className="ap-icon-btn"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </header>

      <div className="ap-grid">
        <form onSubmit={handlePredict} className="ap-card ap-form ap-rise-1">
          <div className="ap-section-head">
            <p className="ap-label ap-section-label">Customer attributes</p>
          </div>

          <Fader
            fieldKey="Age"
            value={form.Age}
            onChange={setField}
            onHover={setHot}
            hot={hot}
          />
          <Fader
            fieldKey="Annual Income (k$)"
            value={form["Annual Income (k$)"]}
            onChange={setField}
            onHover={setHot}
            hot={hot}
          />
          <Fader
            fieldKey="Spending Score (1-100)"
            value={form["Spending Score (1-100)"]}
            onChange={setField}
            onHover={setHot}
            hot={hot}
          />

          <div className="ap-spacer" />

          <div className="ap-form-foot">
            <div className="ap-actions">
              <Dropdown
                label="Gender"
                value={form.Gender}
                options={GENDERS}
                onChange={(value) => setField("Gender", value)}
              />

              <button
                type="submit"
                disabled={submitting}
                className="ap-primary"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={17} className="ap-spinner" />
                    <span>Predicting…</span>
                  </>
                ) : (
                  <>
                    <UserCheck size={17} />
                    <span>Predict Segment</span>
                    <ArrowUpRight size={17} className="ap-arrow" />
                  </>
                )}
              </button>
            </div>

            <div className="ap-kpis c3">
              <Kpi
                icon={Wallet}
                label="Income / Age"
                value={result?.profile?.Income_per_Age ?? incomePerAge}
                color={COLOR_INCOME}
              />
              <Kpi
                icon={TrendingUp}
                label="Spend / Income"
                value={
                  result?.profile?.Spending_Income_Ratio ?? spendingIncomeRatio
                }
                color={COLOR_SPEND}
              />
              <Kpi
                icon={Users}
                label="Age Group"
                value={result?.profile?.Age_Group ?? ageGroup}
                color={COLOR_AGE}
              />
            </div>

            {error && (
              <div role="alert" className="ap-error">
                <AlertCircle size={18} />
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </form>

        <aside className="ap-hero ap-rise-2">
          <div className="ap-hero-in">
            <ProfileRing
              form={form}
              result={result}
              hot={hot}
              loading={submitting}
            />

            <div className="ap-divider" />

            {!result && !submitting && (
              <div className="ap-empty">
                <span className="ap-empty-icon">
                  <Sparkles size={18} />
                </span>
                <div>
                  <strong>Ready for prediction</strong>
                  <p>
                    Set Age, Income, Spending Score, and Gender, then click
                    Predict Segment to see K-Means cluster assignment and
                    guidance.
                  </p>
                </div>
              </div>
            )}

            {submitting && (
              <div className="ap-loading" aria-live="polite">
                <div className="ap-loading-row">
                  <LoaderCircle size={16} className="ap-spinner" />
                  <span>Evaluating customer segment…</span>
                </div>
                <div className="ap-skel" style={{ height: 22, width: "66%" }} />
                <div className="ap-skel" style={{ width: "100%" }} />
                <div className="ap-skel" style={{ width: "82%" }} />
              </div>
            )}

            {result && (
              <div className="ap-result">
                <div className="ap-result-top">
                  <span className="ap-pill">
                    <Sparkles size={12} />
                    Cluster {result.predicted_cluster}
                  </span>

                  <button
                    type="button"
                    onClick={toggleAnalytics}
                    aria-pressed={showAnalytics}
                    className="ap-btn"
                  >
                    <BarChart3 size={14} />
                    <span>
                      {showAnalytics ? "Hide analytics" : "View analytics"}
                    </span>
                  </button>
                </div>

                <div style={{ minWidth: 0 }}>
                  <h2 className="ap-name">{result.segment_name}</h2>
                  <div className="ap-source" title={sourceFull}>
                    <Cpu size={12} />
                    <b>Source</b>
                    <u />
                    <span>{sourceLabel}</span>
                  </div>
                </div>

                <div className="ap-notes">
                  <div className="ap-note accent">
                    <p className="ap-note-label">
                      <Sparkles size={13} />
                      Characteristics
                    </p>
                    <p>{result.characteristics || "—"}</p>
                  </div>
                  <div className="ap-note">
                    <p className="ap-note-label">
                      <TrendingUp size={13} />
                      Recommendations
                    </p>
                    <p>{result.recommendations || "—"}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {result && showAnalytics && (
        <section ref={analyticsRef} className="ap-card ap-analytics ap-rise-3">
          <div className="ap-an-head">
            <div className="ap-an-id">
              <span className="ap-an-icon">
                <Gauge size={20} />
              </span>
              <div>
                <div className="ap-an-kicker">
                  <span>Customer Analytics</span>
                </div>
                <h2 className="ap-an-title">
                  Engineered Features & Positioning
                </h2>
              </div>
            </div>

            <button type="button" onClick={toggleAnalytics} className="ap-btn">
              <X size={14} />
              <span>Close analytics</span>
            </button>
          </div>

          <div className="ap-kpis c4">
            <Kpi
              icon={Wallet}
              label="Annual Income"
              value={`${income}k$`}
              color={COLOR_INCOME}
            />
            <Kpi
              icon={Activity}
              label="Spending Score"
              value={`${spending}/100`}
              color={COLOR_SPEND}
            />
            <Kpi
              icon={Users}
              label="Age Group"
              value={result.profile?.Age_Group ?? ageGroup}
              color={COLOR_AGE}
            />
            <Kpi
              icon={Sparkles}
              label="Cluster"
              value={`Cluster ${result.predicted_cluster}`}
              color="#4F46E5"
            />
          </div>

          <div className="ap-bars">
            {[
              {
                name: "Income Index (0–150k$)",
                pct: Math.min(100, Math.max(0, (income / 150) * 100)),
                text: `${Math.round((income / 150) * 100)}%`,
                color: COLOR_INCOME,
              },
              {
                name: "Spending Score (0–100)",
                pct: Math.min(100, Math.max(0, spending)),
                text: `${spending}%`,
                color: COLOR_SPEND,
              },
            ].map((bar) => (
              <div key={bar.name} className="ap-bar-card">
                <div className="ap-bar-head">
                  <span>{bar.name}</span>
                  <span style={{ color: bar.color }}>{bar.text}</span>
                </div>
                <div className="ap-bar">
                  <div
                    style={{
                      width: `${bar.pct}%`,
                      background: `linear-gradient(90deg, ${bar.color}55, ${bar.color})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="ap-feats">
            {[
              {
                name: "Income per age",
                value: result.profile?.Income_per_Age ?? incomePerAge,
                color: COLOR_INCOME,
              },
              {
                name: "Spend / Income ratio",
                value:
                  result.profile?.Spending_Income_Ratio ?? spendingIncomeRatio,
                color: COLOR_SPEND,
              },
              {
                name: "Income tier",
                value: result.profile?.Income_Tier ?? "—",
                color: COLOR_AGE,
              },
              {
                name: "Spending tier",
                value: result.profile?.Spending_Tier ?? "—",
                color: COLOR_TIER,
              },
            ].map((item) => (
              <div
                key={item.name}
                className="ap-feat"
                style={{ "--c": item.color }}
              >
                <div className="ap-feat-label">
                  <i />
                  <span>{item.name}</span>
                </div>
                <p>{item.value}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
