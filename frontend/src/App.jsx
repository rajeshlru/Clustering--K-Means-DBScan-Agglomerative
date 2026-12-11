import { useCallback, useEffect, useRef, useState } from "react";
import {
  Menu,
  LayoutDashboard,
  UserCheck,
  Layers,
  History as HistoryIcon,
  BookOpen,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import GetStartedPage from "./pages/GetStartedPage";
import OverviewPage from "./pages/OverviewPage";
import AssessmentPage from "./pages/AssessmentPage";
import BatchScoringPage from "./pages/BatchScoringPage";
import HistoryPage from "./pages/HistoryPage";
import HowItWorksPage from "./pages/HowItWorksPage";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const LANDING_PATH = "/landing";
const WELCOME_STORAGE_KEY = "cg_seen_welcome";

const PAGE_PATHS = {
  overview: "/overview",
  assessment: "/assessment",
  batch: "/batch",
  history: "/history",
  "how-it-works": "/how-it-works",
};

const PAGE_TITLES = {
  overview: "Overview",
  assessment: "Customer Assessment",
  batch: "Batch Scoring",
  history: "Scoring History",
  "how-it-works": "How It Works",
};

const PAGE_ICONS = {
  overview: LayoutDashboard,
  assessment: UserCheck,
  batch: Layers,
  history: HistoryIcon,
  "how-it-works": BookOpen,
};

const PAGE_ACCENTS = {
  overview: "#4F46E5",
  assessment: "#059669",
  batch: "#7C3AED",
  history: "#D97706",
  "how-it-works": "#0284C7",
};

const APP_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.app-shell{font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
@keyframes appPageIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.app-page-in{animation:appPageIn .42s cubic-bezier(.22,1,.36,1) both}
@keyframes appHeaderIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
.app-header-in{animation:appHeaderIn .35s cubic-bezier(.22,1,.36,1) both}
@keyframes appDot{0%,100%{opacity:.4;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
.app-dot-live{animation:appDot 1.2s ease-in-out infinite}
.app-main::-webkit-scrollbar{width:10px}
.app-main::-webkit-scrollbar-track{background:transparent}
.app-main::-webkit-scrollbar-thumb{background:#C7CBFB;border-radius:999px;border:3px solid transparent;background-clip:padding-box}
@media (prefers-reduced-motion:reduce){.app-shell *{animation:none!important;transition:none!important}}
`;

function getPageFromPathname(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";

  if (clean === "/" || clean === "/overview" || clean === LANDING_PATH) {
    return "overview";
  }
  if (clean === "/assessment") return "assessment";
  if (clean === "/batch" || clean === "/batch-scoring") return "batch";
  if (clean === "/history") return "history";
  if (clean === "/how-it-works") return "how-it-works";

  return "overview";
}

function hasSeenWelcome() {
  try {
    return sessionStorage.getItem(WELCOME_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markWelcomeSeen() {
  try {
    sessionStorage.setItem(WELCOME_STORAGE_KEY, "1");
  } catch {
    return;
  }
}

const DEFAULT_FEATURES = [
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

const DEFAULT_DESCRIPTIONS = {
  Gender: "Customer gender (Male / Female)",
  Age: "Customer age in years",
  "Annual Income (k$)": "Annual income in thousands of dollars",
  "Spending Score (1-100)": "Behavioral spending index score (1 to 100)",
  Income_per_Age: "Engineered ratio: Annual Income (k$) / Age",
  Spending_Income_Ratio:
    "Engineered ratio: Spending Score / Annual Income (k$)",
  Age_Group: "Binned age cohort (Young, Prime, Mid-Age, Senior)",
  Income_Tier: "Income bracket (Low Income, Mid Income, High Income)",
  Spending_Tier: "Spending bracket (Low, Moderate, High Spender)",
};

const DEFAULT_PRESETS = [
  {
    name: "VIP High-Value Customer",
    customer: {
      Gender: "Female",
      Age: 32,
      "Annual Income (k$)": 88,
      "Spending Score (1-100)": 85,
    },
  },
  {
    name: "Careful High-Income",
    customer: {
      Gender: "Male",
      Age: 45,
      "Annual Income (k$)": 92,
      "Spending Score (1-100)": 18,
    },
  },
  {
    name: "Young Impulse Shopper",
    customer: {
      Gender: "Female",
      Age: 22,
      "Annual Income (k$)": 18,
      "Spending Score (1-100)": 82,
    },
  },
  {
    name: "Steady Mid-Market Shopper",
    customer: {
      Gender: "Male",
      Age: 50,
      "Annual Income (k$)": 55,
      "Spending Score (1-100)": 50,
    },
  },
];

export default function App() {
  const [showWelcome, setShowWelcome] = useState(() => !hasSeenWelcome());

  const [activePage, setActivePage] = useState(() =>
    getPageFromPathname(window.location.pathname),
  );

  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [availableFeatures, setAvailableFeatures] = useState(DEFAULT_FEATURES);
  const [featureDescriptions, setFeatureDescriptions] =
    useState(DEFAULT_DESCRIPTIONS);
  const [presets, setPresets] = useState(DEFAULT_PRESETS);

  const [selectedFeatures, setSelectedFeatures] = useState([
    "Gender",
    "Age",
    "Annual Income (k$)",
    "Spending Score (1-100)",
  ]);
  const [nClusters, setNClusters] = useState(5);
  const [dbscanEps, setDbscanEps] = useState(0.65);
  const [historyItems, setHistoryItems] = useState([]);

  const [scrollPct, setScrollPct] = useState(0);
  const mainRef = useRef(null);

  const navigateToPage = useCallback((pageId, replace = false) => {
    const validPage = PAGE_PATHS[pageId] ? pageId : "overview";
    setActivePage(validPage);

    const targetPath = PAGE_PATHS[validPage];

    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({ page: validPage }, "", targetPath);
      } else {
        window.history.pushState({ page: validPage }, "", targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const path = window.location.pathname;

    if (showWelcome) {
      if (path !== LANDING_PATH) {
        window.history.replaceState({ page: "landing" }, "", LANDING_PATH);
      }
      return;
    }

    if (path === "/" || path === LANDING_PATH) {
      window.history.replaceState(
        { page: "overview" },
        "",
        PAGE_PATHS.overview,
      );
      setActivePage("overview");
      return;
    }

    const targetPath = PAGE_PATHS[activePage] || PAGE_PATHS.overview;

    if (path !== targetPath) {
      window.history.replaceState({ page: activePage }, "", targetPath);
    }
  }, [showWelcome, activePage]);

  useEffect(() => {
    const onPopState = () => {
      if (!hasSeenWelcome()) {
        setShowWelcome(true);

        if (window.location.pathname !== LANDING_PATH) {
          window.history.replaceState({ page: "landing" }, "", LANDING_PATH);
        }
        return;
      }

      setShowWelcome(false);

      const path = window.location.pathname;

      if (path === "/" || path === LANDING_PATH) {
        setActivePage("overview");
        window.history.replaceState(
          { page: "overview" },
          "",
          PAGE_PATHS.overview,
        );
        return;
      }

      setActivePage(getPageFromPathname(path));
    };

    window.addEventListener("popstate", onPopState);

    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTo({ top: 0 });
    setScrollPct(0);
  }, [activePage]);

  const refreshBackendData = useCallback(async () => {
    setLoadingSummary(true);

    try {
      const [metaRes, dashRes, histRes] = await Promise.all([
        fetch(`${API_BASE}/metadata`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${API_BASE}/dashboard-summary`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${API_BASE}/history`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);

      if (metaRes?.available_features?.length) {
        setAvailableFeatures(metaRes.available_features);
      }

      if (metaRes?.feature_descriptions) {
        setFeatureDescriptions((prev) => ({
          ...prev,
          ...metaRes.feature_descriptions,
        }));
      }

      if (metaRes?.presets?.length) {
        setPresets(metaRes.presets);
      }

      if (dashRes) {
        setSummary(dashRes);
      }

      if (Array.isArray(histRes?.items)) {
        setHistoryItems(histRes.items);
      }
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initFetch() {
      const [metaRes, dashRes, histRes] = await Promise.all([
        fetch(`${API_BASE}/metadata`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${API_BASE}/dashboard-summary`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${API_BASE}/history`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);

      if (cancelled) return;

      if (metaRes?.available_features?.length) {
        setAvailableFeatures(metaRes.available_features);
      }

      if (metaRes?.feature_descriptions) {
        setFeatureDescriptions((prev) => ({
          ...prev,
          ...metaRes.feature_descriptions,
        }));
      }

      if (metaRes?.presets?.length) {
        setPresets(metaRes.presets);
      }

      if (dashRes) {
        setSummary(dashRes);
      }

      if (Array.isArray(histRes?.items)) {
        setHistoryItems(histRes.items);
      }
    }

    initFetch();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleGetStarted() {
    markWelcomeSeen();
    setShowWelcome(false);
    navigateToPage("overview", true);
  }

  function handleToggleFeature(col) {
    setSelectedFeatures((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    );
  }

  async function handleClearHistory() {
    await fetch(`${API_BASE}/history`, { method: "DELETE" }).catch(() => {});
    setHistoryItems([]);
    refreshBackendData();
  }

  function handleMainScroll(e) {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    setScrollPct(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0);
  }

  if (showWelcome) {
    return (
      <GetStartedPage onGetStarted={handleGetStarted} darkMode={darkMode} />
    );
  }

  const shellStyle = darkMode
    ? {
        backgroundColor: "#0A0F25",
        color: "#F1F4FF",
        backgroundImage:
          "radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.16), transparent 45%), radial-gradient(ellipse at 100% 100%, rgba(244,114,182,.1), transparent 45%)",
      }
    : {
        backgroundColor: "#F6F7FC",
        color: "#101A3A",
        backgroundImage:
          "radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.1), transparent 45%), radial-gradient(ellipse at 100% 0%, rgba(14,165,233,.08), transparent 40%), radial-gradient(ellipse at 50% 120%, rgba(244,114,182,.08), transparent 50%)",
      };

  const headerStyle = darkMode
    ? { backgroundColor: "rgba(15,21,48,.82)", borderColor: "#232C52" }
    : { backgroundColor: "rgba(255,255,255,.82)", borderColor: "#E4E8F1" };

  const pageAccent = PAGE_ACCENTS[activePage] || PAGE_ACCENTS.overview;
  const PageIcon = PAGE_ICONS[activePage] || LayoutDashboard;
  const pageTitle = PAGE_TITLES[activePage] || "Overview";

  const status = loadingSummary
    ? { label: "Syncing", color: "#D97706", live: true }
    : summary
      ? { label: "Backend live", color: "#059669", live: false }
      : { label: "Offline mode", color: "#E11D48", live: false };

  return (
    <div
      style={shellStyle}
      className="app-shell h-screen w-full flex overflow-hidden"
    >
      <style>{APP_CSS}</style>

      <Sidebar
        activePage={activePage}
        onSelectPage={(pageId) => navigateToPage(pageId)}
        expanded={sidebarExpanded}
        onToggleExpanded={() => setSidebarExpanded((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        darkMode={darkMode}
        historyCount={historyItems.length}
      />

      <div className="flex-1 min-w-0 h-screen flex flex-col overflow-hidden">
        <header
          style={headerStyle}
          className="relative h-16 px-4 md:px-6 shrink-0 border-b backdrop-blur-md z-20 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation drawer"
              style={{
                backgroundColor: darkMode ? "#1B2348" : "#F1F3F9",
                color: pageAccent,
              }}
              className="p-2 rounded-xl md:hidden transition active:scale-95"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div
              key={activePage}
              className="app-header-in flex items-center gap-3 min-w-0"
            >
              <div className="min-w-0">
                <h1
                  style={{ color: darkMode ? "#F1F4FF" : "#101A3A" }}
                  className="text-sm sm:text-base font-extrabold tracking-tight truncate sm:mt-0.5"
                >
                  {pageTitle}
                </h1>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            style={{
              width: `${scrollPct}%`,
              background: `linear-gradient(90deg, ${pageAccent}, #0EA5E9, #EC4899)`,
              transition: "width .12s linear",
            }}
            className="absolute bottom-0 left-0 h-[2px]"
          />
        </header>

        <main
          ref={mainRef}
          onScroll={handleMainScroll}
          className="app-main flex-1 overflow-y-auto overflow-x-hidden"
        >
          <div
            key={activePage}
            className="app-page-in px-4 sm:px-6 md:px-8 py-5 max-w-7xl w-full mx-auto"
          >
            {activePage === "overview" && (
              <OverviewPage
                summary={summary}
                loading={loadingSummary}
                onNavigate={(pageId) => navigateToPage(pageId)}
                darkMode={darkMode}
              />
            )}

            {activePage === "assessment" && (
              <AssessmentPage
                apiBase={API_BASE}
                presets={presets}
                nClusters={nClusters}
                onCompleted={refreshBackendData}
                darkMode={darkMode}
              />
            )}

            {activePage === "batch" && (
              <BatchScoringPage
                apiBase={API_BASE}
                availableFeatures={availableFeatures}
                featureDescriptions={featureDescriptions}
                selectedFeatures={selectedFeatures}
                onToggleFeature={handleToggleFeature}
                nClusters={nClusters}
                onChangeClusters={setNClusters}
                dbscanEps={dbscanEps}
                onChangeEps={setDbscanEps}
                darkMode={darkMode}
                onCompleted={refreshBackendData}
              />
            )}

            {activePage === "history" && (
              <HistoryPage
                items={historyItems}
                onClear={handleClearHistory}
                darkMode={darkMode}
              />
            )}

            {activePage === "how-it-works" && (
              <HowItWorksPage darkMode={darkMode} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
