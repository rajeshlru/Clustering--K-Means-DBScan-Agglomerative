import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UserCheck,
  Layers,
  History,
  BookOpen,
  X,
  ArrowRight,
} from "lucide-react";

const NAV_ITEMS = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    accent: "#4F46E5",
  },
  { id: "assessment", label: "Assessment", icon: UserCheck, accent: "#059669" },
  { id: "batch", label: "Batch Scoring", icon: Layers, accent: "#7C3AED" },
  { id: "history", label: "History", icon: History, accent: "#D97706" },
  {
    id: "how-it-works",
    label: "How It Works",
    icon: BookOpen,
    accent: "#0284C7",
  },
];

const ALGO_CHIPS = [
  { name: "KMeans", color: "#4F46E5" },
  { name: "DBSCAN", color: "#EA580C" },
  { name: "Agglomerative", color: "#7C3AED" },
];

const SB_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.sb-root{font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
.sb-root button:focus-visible{outline:2px solid #4F46E5;outline-offset:2px}
@keyframes sbFade{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
.sb-fade{animation:sbFade .28s cubic-bezier(.22,1,.36,1) both}
@keyframes sbPulse{0%,100%{box-shadow:0 0 0 0 rgba(217,119,6,.45)}50%{box-shadow:0 0 0 6px rgba(217,119,6,0)}}
.sb-pulse{animation:sbPulse 2s ease-in-out infinite}
@keyframes sbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.sb-logo:hover svg{animation:sbFloat 1.2s ease-in-out infinite}
.sb-item{transition:background-color .2s,border-color .2s,transform .2s cubic-bezier(.22,1,.36,1)}
.sb-item:active{transform:scale(.97)}
.sb-tile{transition:transform .25s cubic-bezier(.34,1.56,.64,1),background .2s,color .2s,box-shadow .2s}
.sb-item:hover .sb-tile{transform:scale(1.1) rotate(-4deg)}
.sb-shine{position:relative;overflow:hidden}
.sb-shine::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .7s cubic-bezier(.22,1,.36,1)}
.sb-shine:hover::after{transform:translateX(120%)}
@media (prefers-reduced-motion:reduce){.sb-root *{animation:none!important;transition:none!important}}
`;

function ClusterLogoSvg() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-9 w-9 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sb-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3730A3" />
          <stop offset="55%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="34" height="34" rx="10" fill="url(#sb-bg)" />
      <line
        x1="12.5"
        y1="13"
        x2="23.5"
        y2="13.5"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <line
        x1="12.5"
        y1="13"
        x2="18"
        y2="23.5"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <line
        x1="23.5"
        y1="13.5"
        x2="18"
        y2="23.5"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <circle
        cx="12.5"
        cy="13"
        r="5"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />
      <circle
        cx="23.5"
        cy="13.5"
        r="4.6"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />
      <circle
        cx="18"
        cy="23.5"
        r="5"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />
      <circle cx="12.5" cy="13" r="2.4" fill="#FDE68A" />
      <circle cx="23.5" cy="13.5" r="2.3" fill="#F9A8D4" />
      <circle cx="18" cy="23.5" r="2.5" fill="#FFFFFF" />
    </svg>
  );
}

function AnimatedBurgerIcon({ isExpanded, color }) {
  return (
    <span className="relative flex h-3.5 w-4 flex-col items-center justify-between">
      <span
        style={{ backgroundColor: color }}
        className={`h-[2px] w-4 origin-center rounded-full transition-all duration-300 ${
          isExpanded ? "translate-y-[6px] rotate-45" : ""
        }`}
      />
      <span
        style={{ backgroundColor: color }}
        className={`h-[2px] w-4 rounded-full transition-all duration-200 ${
          isExpanded ? "scale-x-0 opacity-0" : "opacity-100"
        }`}
      />
      <span
        style={{ backgroundColor: color }}
        className={`h-[2px] w-4 origin-center rounded-full transition-all duration-300 ${
          isExpanded ? "-translate-y-[6px] -rotate-45" : ""
        }`}
      />
    </span>
  );
}

export default function Sidebar({
  activePage,
  onSelectPage,
  expanded,
  onToggleExpanded,
  mobileOpen,
  onCloseMobile,
  darkMode,
  historyCount,
}) {
  const [hovered, setHovered] = useState(false);
  const [hoverId, setHoverId] = useState(null);
  const isOpen = expanded || hovered || mobileOpen;

  const C = darkMode
    ? {
        bg: "#0F1530",
        border: "#232C52",
        ink: "#F1F4FF",
        text: "#CBD3EE",
        muted: "#8B96B8",
        subtle: "#151C3D",
        subtle2: "#1B2348",
      }
    : {
        bg: "#FFFFFF",
        border: "#E4E8F1",
        ink: "#101A3A",
        text: "#24304F",
        muted: "#5E6A85",
        subtle: "#F8F9FD",
        subtle2: "#F1F3F9",
      };

  useEffect(() => {
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      const tag = t && t.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        (t && t.isContentEditable)
      )
        return;
      const idx = Number(e.key) - 1;
      if (Number.isInteger(idx) && idx >= 0 && idx < NAV_ITEMS.length) {
        onSelectPage(NAV_ITEMS[idx].id);
        onCloseMobile();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSelectPage, onCloseMobile]);

  const body = (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        backgroundColor: C.bg,
        borderColor: C.border,
        color: C.ink,
        backgroundImage:
          "radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.14), transparent 45%), radial-gradient(ellipse at 100% 100%, rgba(244,114,182,.12), transparent 45%)",
      }}
      className={`sb-root flex h-full select-none flex-col justify-between overflow-hidden border-r transition-all duration-300 ${
        isOpen ? "w-[272px]" : "w-20"
      }`}
    >
      <style>{SB_CSS}</style>

      <div>
        <div
          style={{ borderColor: C.border }}
          className={`flex h-16 items-center border-b px-3.5 transition-all duration-300 ${
            isOpen ? "justify-between" : "justify-center"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onSelectPage("overview");
              onCloseMobile();
            }}
            title="Go to Overview"
            className="sb-logo group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-xl text-left"
          >
            <ClusterLogoSvg />
            {isOpen && (
              <span className="sb-fade min-w-0">
                <span
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #4F46E5, #0EA5E9 60%, #EC4899)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                  className="block truncate text-[15px] font-extrabold tracking-tight"
                >
                  SegmentStudio
                </span>
                <span
                  style={{ color: C.muted }}
                  className="block truncate text-[10.5px] font-semibold"
                >
                  Customer clustering
                </span>
              </span>
            )}
          </button>

          {isOpen && (
            <button
              type="button"
              onClick={onToggleExpanded}
              aria-label={expanded ? "Collapse sidebar" : "Pin sidebar open"}
              title={expanded ? "Collapse sidebar" : "Pin sidebar open"}
              style={{
                backgroundColor: expanded ? "#4F46E514" : C.subtle,
                borderColor: expanded ? "#4F46E555" : C.border,
              }}
              className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-all duration-200 active:scale-95 md:flex"
            >
              <AnimatedBurgerIcon
                isExpanded={expanded}
                color={expanded ? "#4F46E5" : C.ink}
              />
            </button>
          )}

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close mobile menu"
              style={{ backgroundColor: C.subtle2, color: C.muted }}
              className="shrink-0 cursor-pointer rounded-lg p-1.5 transition active:scale-95 md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {!isOpen && (
          <div className="hidden justify-center pb-1 pt-3 md:flex">
            <button
              type="button"
              onClick={onToggleExpanded}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              style={{ backgroundColor: C.subtle, borderColor: C.border }}
              className="flex h-8 w-10 cursor-pointer items-center justify-center rounded-lg border transition-all duration-200 hover:border-indigo-300 active:scale-95"
            >
              <AnimatedBurgerIcon isExpanded={false} color={C.ink} />
            </button>
          </div>
        )}

        <nav aria-label="Main navigation" className="space-y-1.5 p-3">
          {isOpen && (
            <div
              style={{ color: C.muted }}
              className="sb-fade px-2 pb-1 pt-2 text-[10.5px] font-extrabold uppercase tracking-wider"
            >
              Workspace
            </div>
          )}
          {NAV_ITEMS.map(({ id, label, icon: Icon, accent }, i) => {
            const active = activePage === id;
            const isHover = hoverId === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHoverId(id)}
                onMouseLeave={() => setHoverId(null)}
                onClick={() => {
                  onSelectPage(id);
                  onCloseMobile();
                }}
                title={!isOpen ? label : undefined}
                style={{
                  backgroundColor: active
                    ? `${accent}18`
                    : isHover
                      ? `${accent}0D`
                      : "transparent",
                  color: active || isHover ? accent : C.text,
                }}
                className={`sb-item relative flex w-full cursor-pointer items-center rounded-2xl text-sm font-bold ${
                  isOpen
                    ? "justify-start gap-3 px-2.5 py-2"
                    : "justify-center py-2"
                }`}
              >
                {active && (
                  <span
                    style={{ backgroundColor: accent }}
                    className="absolute -left-3 top-2.5 bottom-2.5 w-1 rounded-r-full"
                  />
                )}
                <span
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg, ${accent}, ${accent}CC)`,
                          color: "#FFFFFF",
                          boxShadow: `0 10px 20px -10px ${accent}`,
                        }
                      : { backgroundColor: `${accent}16`, color: accent }
                  }
                  className="sb-tile grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>

                {isOpen && (
                  <span
                    style={{ animationDelay: `${i * 35}ms` }}
                    className="sb-fade flex min-w-0 flex-1 items-center justify-between gap-2"
                  >
                    <span className="truncate">{label}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {id === "history" && historyCount > 0 && (
                        <span
                          style={{
                            background:
                              "linear-gradient(135deg, #D97706, #F59E0B)",
                            color: "#FFFFFF",
                          }}
                          className="sb-pulse rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums"
                        >
                          {historyCount}
                        </span>
                      )}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {isOpen ? (
        <button
          type="button"
          onClick={() => {
            onSelectPage("how-it-works");
            onCloseMobile();
          }}
          style={{
            backgroundColor: C.subtle,
            borderColor: C.border,
            color: C.text,
          }}
          className="sb-fade sb-shine m-3 cursor-pointer rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_30px_-20px_rgba(55,48,163,.5)]"
        >
          <div className="flex flex-wrap gap-1.5">
            {ALGO_CHIPS.map((a) => (
              <span
                key={a.name}
                style={{ backgroundColor: `${a.color}18`, color: a.color }}
                className="rounded-full px-2 py-0.5 text-[10.5px] font-extrabold"
              >
                {a.name}
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span style={{ color: C.ink }} className="text-xs font-extrabold">
              See how clustering works
            </span>
            <ArrowRight className="h-3.5 w-3.5" style={{ color: "#4F46E5" }} />
          </div>
          <p
            style={{ color: C.muted }}
            className="mt-0.5 text-[11px] font-medium"
          >
            {expanded ? "Pinned open" : "Hover rail or click ≡ to pin"}
          </p>
        </button>
      ) : (
        <div className="flex flex-col items-center gap-2 pb-5">
          {ALGO_CHIPS.map((a) => (
            <span
              key={a.name}
              title={a.name}
              style={{ backgroundColor: a.color }}
              className="h-2 w-2 rounded-full"
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="z-30 hidden h-screen shrink-0 overflow-hidden md:block">
        {body}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="h-full shrink-0">{body}</div>
          <div
            className="flex-1 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
        </div>
      )}
    </>
  );
}
