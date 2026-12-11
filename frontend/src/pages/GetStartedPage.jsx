import { useEffect, useLayoutEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  BarChart3,
  Users,
  Layers,
} from "lucide-react";

const PALETTE = {
  light: ["#6C4FE0", "#2F6FD6", "#0E8F7E", "#C2557A"],
  dark: ["#B8A9FF", "#7FB0FF", "#6EE7B7", "#F9A8D4"],
};

/* Live K-Means style animation.
   Points orbit their centroid, centroids drift, points travel between clusters
   and change colour, the mouse pushes points away and a click scatters them. */
function ClusterField({ darkMode }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const themeRef = useRef(darkMode);
  const redrawRef = useRef(null);

  useEffect(() => {
    themeRef.current = darkMode;
    redrawRef.current?.();
  }, [darkMode]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const K = 4;
    const anchors = [
      [0.14, 0.27],
      [0.86, 0.25],
      [0.16, 0.8],
      [0.84, 0.78],
    ];
    const POINTER_RADIUS = 120;
    const LINK_DISTANCE = 84;
    const BURST_RADIUS = 320;

    let width = 0;
    let height = 0;
    let spread = 90;
    let raf = 0;
    let last = 0;
    let reassignTimer = 0;
    let centroids = [];
    let points = [];
    let ripples = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const rand = (min, max) => min + Math.random() * (max - min);

    const updateCentroids = (now) => {
      const drift = Math.min(width, height) * 0.05;
      centroids.forEach((c, i) => {
        c.x = anchors[i][0] * width + Math.cos(c.phase + now * c.speed) * drift;
        c.y =
          anchors[i][1] * height +
          Math.sin(c.phase * 1.3 + now * c.speed * 1.2) * drift;
      });
    };

    const build = () => {
      spread = Math.max(56, Math.min(135, Math.min(width, height) * 0.12));
      centroids = anchors.map(() => ({
        x: 0,
        y: 0,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.0003, 0.0005),
      }));
      updateCentroids(performance.now());

      const count = Math.round(
        Math.min(230, Math.max(90, (width * height) / 8500)),
      );
      points = [];
      for (let i = 0; i < count; i += 1) {
        const home = i % K;
        const radius = Math.max(8, spread * Math.sqrt(Math.random()));
        points.push({
          home,
          target: home,
          c: home,
          ax: centroids[home].x,
          ay: centroids[home].y,
          a: radius,
          b: radius * rand(0.6, 1),
          theta: rand(0, Math.PI * 2),
          omega: rand(0.0002, 0.0006) * (Math.random() < 0.5 ? -1 : 1),
          size: rand(1.7, 3.3),
          ox: 0,
          oy: 0,
          ix: 0,
          iy: 0,
          x: 0,
          y: 0,
        });
      }
    };

    const step = (dt, now) => {
      updateCentroids(now);

      if (!reduce) {
        reassignTimer += dt;
        if (reassignTimer > 900) {
          reassignTimer = 0;
          const p = points[(Math.random() * points.length) | 0];
          if (p.target === p.home) {
            let next;
            do {
              next = (Math.random() * K) | 0;
            } while (next === p.home);
            p.target = next;
          } else {
            p.target = p.home;
          }
        }
      }

      const follow = 1 - Math.exp(-dt / 1100);
      const push = 1 - Math.exp(-dt / 140);
      const decay = Math.exp(-dt / 650);

      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        const t = centroids[p.target];
        p.ax += (t.x - p.ax) * follow;
        p.ay += (t.y - p.ay) * follow;
        p.theta += p.omega * dt;
        p.ix *= decay;
        p.iy *= decay;

        const x = p.ax + Math.cos(p.theta) * p.a;
        const y = p.ay + Math.sin(p.theta) * p.b;

        let tx = 0;
        let ty = 0;
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < POINTER_RADIUS * POINTER_RADIUS && d2 > 0.01) {
            const d = Math.sqrt(d2);
            let f = 1 - d / POINTER_RADIUS;
            f = f * f * 52;
            tx = (dx / d) * f;
            ty = (dy / d) * f;
          }
        }
        p.ox += (tx - p.ox) * push;
        p.oy += (ty - p.oy) * push;
        p.x = x + p.ox + p.ix;
        p.y = y + p.oy + p.iy;

        let best = 0;
        let bestDist = Infinity;
        for (let k = 0; k < K; k += 1) {
          const dx = p.x - centroids[k].x;
          const dy = p.y - centroids[k].y;
          const dd = dx * dx + dy * dy;
          if (dd < bestDist) {
            bestDist = dd;
            best = k;
          }
        }
        p.c = best;
      }
    };

    const draw = (now) => {
      if (!width || !height) return;
      const dark = themeRef.current;
      const colors = dark ? PALETTE.dark : PALETTE.light;

      ctx.clearRect(0, 0, width, height);

      /* dashed boundary around each cluster */
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 7]);
      for (let k = 0; k < K; k += 1) {
        ctx.globalAlpha = dark ? 0.34 : 0.28;
        ctx.strokeStyle = colors[k];
        ctx.beginPath();
        ctx.arc(centroids[k].x, centroids[k].y, spread * 1.18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      /* links between close points of the same cluster */
      const buckets = [[], [], [], []];
      for (let i = 0; i < points.length; i += 1) {
        buckets[points[i].c].push(points[i]);
      }
      const near = LINK_DISTANCE * 0.55;
      for (let k = 0; k < K; k += 1) {
        const group = buckets[k];
        const strong = new Path2D();
        const faint = new Path2D();
        for (let i = 0; i < group.length; i += 1) {
          for (let j = i + 1; j < group.length; j += 1) {
            const dx = group[i].x - group[j].x;
            const dy = group[i].y - group[j].y;
            const d2 = dx * dx + dy * dy;
            if (d2 < LINK_DISTANCE * LINK_DISTANCE) {
              const target = d2 < near * near ? strong : faint;
              target.moveTo(group[i].x, group[i].y);
              target.lineTo(group[j].x, group[j].y);
            }
          }
        }
        ctx.strokeStyle = colors[k];
        ctx.globalAlpha = dark ? 0.4 : 0.32;
        ctx.stroke(strong);
        ctx.globalAlpha = dark ? 0.18 : 0.14;
        ctx.stroke(faint);
      }

      /* points */
      ctx.globalAlpha = dark ? 0.95 : 0.82;
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        ctx.fillStyle = colors[p.c];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      /* centroid markers */
      ctx.lineWidth = 1.7;
      for (let k = 0; k < K; k += 1) {
        const c = centroids[k];
        const pulse = 1 + 0.14 * Math.sin(now / 650 + k * 1.7);
        ctx.strokeStyle = colors[k];
        ctx.globalAlpha = dark ? 0.95 : 0.88;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 10 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(c.x - 5, c.y);
        ctx.lineTo(c.x + 5, c.y);
        ctx.moveTo(c.x, c.y - 5);
        ctx.lineTo(c.x, c.y + 5);
        ctx.stroke();
      }

      /* click ripples */
      ripples = ripples.filter((r) => now - r.t < 900);
      ctx.lineWidth = 2;
      for (let i = 0; i < ripples.length; i += 1) {
        const r = ripples[i];
        const age = (now - r.t) / 900;
        ctx.strokeStyle = colors[r.k];
        ctx.globalAlpha = (1 - age) * 0.6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, age * BURST_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    redrawRef.current = () => draw(performance.now());

    const resize = () => {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (reduce) {
        step(16, performance.now());
        draw(performance.now());
      }
    };

    const frame = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      step(dt, now);
      draw(now);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduce || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const host = wrap.parentElement;
    const onMove = (event) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (event) => {
      if (reduce || event.target.closest?.("button")) return;
      const rect = wrap.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      ripples.push({ x, y, t: performance.now(), k: (Math.random() * K) | 0 });
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        const dx = p.x - x;
        const dy = p.y - y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < BURST_RADIUS) {
          const f = 1 - d / BURST_RADIUS;
          const force = f * f * 150 * (0.6 + Math.random() * 0.8);
          p.ix += (dx / d) * force;
          p.iy += (dy / d) * force;
        }
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();
    start();

    document.addEventListener("visibilitychange", onVisibility);
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerleave", onLeave);
    host?.addEventListener("pointerdown", onDown);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
      host?.removeEventListener("pointerdown", onDown);
      redrawRef.current = null;
    };
  }, []);

  return (
    <div ref={wrapRef} className="gs-field" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

const FEATURES = [
  {
    icon: Users,
    color: "var(--c1)",
    soft: "var(--c1-soft)",
    title: "Instant PKL Assessment",
    text: "Score single customers immediately using saved model pipelines without re-uploading raw datasets.",
  },
  {
    icon: Layers,
    color: "var(--c2)",
    soft: "var(--c2-soft)",
    title: "Multi-Algorithm Scoring",
    text: "Guided column selection, strict CSV validation, and side-by-side K-Means, DBSCAN, and Agglomerative runs.",
  },
  {
    icon: BarChart3,
    color: "var(--c3)",
    soft: "var(--c3-soft)",
    title: "Model-Specific Analytics",
    text: "Inspect cluster distributions, PCA projections, elbow curves, and per-customer cluster assignments.",
  },
];

const setSpot = (event, xVar, yVar) => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(xVar, `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty(yVar, `${event.clientY - rect.top}px`);
};

export default function GetStartedPage({ onGetStarted, darkMode }) {
  const rootRef = useRef(null);
  const fitRef = useRef(null);
  const tiltRef = useRef(null);

  /* Fit everything into the visible height: no page scrolling, ever. */
  useLayoutEffect(() => {
    const root = rootRef.current;
    const fit = fitRef.current;
    if (!root || !fit) return undefined;

    const apply = () => {
      const absTop = root.getBoundingClientRect().top + window.scrollY;
      const height = Math.max(320, window.innerHeight - absTop);
      root.style.height = `${height}px`;

      const cs = getComputedStyle(root);
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const availH = height - padY;
      const availW = root.clientWidth - padX;
      const naturalH = fit.offsetHeight || 1;
      const naturalW = fit.offsetWidth || 1;
      const scale = Math.max(
        0.5,
        Math.min(1, availH / naturalH, availW / naturalW),
      );
      fit.style.transform = `scale(${scale})`;
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(fit);
    window.addEventListener("resize", apply);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, []);

  /* Gentle 3D tilt that follows the cursor. */
  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    if (!root || !tilt) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const move = (event) => {
      const rect = root.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      tilt.style.transform = `rotateY(${nx * 2.6}deg) rotateX(${-ny * 2}deg)`;
    };
    const leave = () => {
      tilt.style.transform = "";
    };

    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  const magnetMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    event.currentTarget.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
  };
  const magnetLeave = (event) => {
    event.currentTarget.style.transform = "";
  };

  return (
    <div
      ref={rootRef}
      className={`gs ${darkMode ? "is-dark dark" : ""}`}
      style={{ colorScheme: darkMode ? "dark" : "light" }}
    >
      <style>{`
        .gs {
          --bg: #F4F4FA;
          --glass: rgba(255,255,255,0.52);
          --glass-line: rgba(255,255,255,0.85);
          --tile: rgba(255,255,255,0.60);
          --line: rgba(15,15,26,0.09);
          --ink: #0F0F1A;
          --ink-2: #3F3F52;
          --ink-3: #62627A;
          --accent: #5B47D6;
          --accent-soft: rgba(91,71,214,0.12);
          --btn-ink: #FFFFFF;
          --dot: rgba(15,15,26,0.16);
          --aur: 0.26;
          --shadow: 0 1px 2px rgba(15,15,26,0.04), 0 40px 80px -40px rgba(40,30,120,0.34);
          --c1: #6C4FE0; --c1-soft: rgba(108,79,224,0.13);
          --c2: #2F6FD6; --c2-soft: rgba(47,111,214,0.13);
          --c3: #0E8F7E; --c3-soft: rgba(14,143,126,0.14);
        }
        .gs.is-dark {
          --bg: #062B38;
          --glass: rgba(10,54,70,0.46);
          --glass-line: rgba(255,255,255,0.14);
          --tile: rgba(255,255,255,0.06);
          --line: rgba(255,255,255,0.14);
          --ink: #FFFFFF;
          --ink-2: #DDEFF4;
          --ink-3: #A9CBD6;
          --accent: #B8A9FF;
          --accent-soft: rgba(184,169,255,0.18);
          --btn-ink: #0F0F1A;
          --dot: rgba(221,239,244,0.16);
          --aur: 0.22;
          --shadow: 0 40px 80px -40px rgba(0,0,0,0.65);
          --c1: #B8A9FF; --c1-soft: rgba(184,169,255,0.18);
          --c2: #7FB0FF; --c2-soft: rgba(127,176,255,0.18);
          --c3: #6EE7B7; --c3-soft: rgba(110,231,183,0.18);
        }

        .gs, .gs *, .gs *::before, .gs *::after { box-sizing: border-box; }
        .gs {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          height: 100svh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(10px, 2.4vh, 28px) clamp(12px, 3vw, 32px);
          background: var(--bg);
          color: var(--ink);
        }
        .gs h1, .gs h2, .gs p { margin: 0; }
        .gs button { font: inherit; cursor: pointer; }
        .gs :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

        .gs::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          background-image: radial-gradient(var(--dot) 1px, transparent 1px);
          background-size: 26px 26px;
          -webkit-mask-image: radial-gradient(ellipse at center, transparent 16%, #000 78%);
          mask-image: radial-gradient(ellipse at center, transparent 16%, #000 78%);
        }

        /* colourful drifting light behind everything */
        .gs-aurora { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
        .gs-aurora i { position: absolute; display: block; border-radius: 50%; filter: blur(90px); opacity: var(--aur); will-change: transform; }
        .gs-aurora i:nth-child(1) { width: 46vmax; height: 46vmax; left: -14vmax; top: -18vmax; background: var(--c1); animation: gs-float-a 24s ease-in-out infinite; }
        .gs-aurora i:nth-child(2) { width: 42vmax; height: 42vmax; right: -14vmax; bottom: -18vmax; background: var(--c2); animation: gs-float-b 28s ease-in-out infinite; }
        .gs-aurora i:nth-child(3) { width: 30vmax; height: 30vmax; left: 40%; top: 58%; background: var(--c3); opacity: calc(var(--aur) * 0.8); animation: gs-float-a 32s ease-in-out infinite reverse; }
        @keyframes gs-float-a { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(5vmax,4vmax,0); } }
        @keyframes gs-float-b { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(-5vmax,-3vmax,0); } }

        .gs-field { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
        .gs-field canvas { display: block; width: 100%; height: 100%; }

        .gs-legend {
          position: absolute;
          z-index: 1;
          left: 28px;
          bottom: 18px;
          display: none;
          align-items: center;
          gap: 10px;
          font-size: 12px;
          font-weight: 500;
          color: var(--ink-3);
        }
        .gs-legend i { width: 7px; height: 7px; border-radius: 50%; display: block; }
        @media (min-width: 900px) and (min-height: 640px) { .gs-legend { display: flex; } }

        /* fit + tilt wrappers */
        .gs-fit { position: relative; z-index: 1; width: 100%; max-width: 1120px; flex: none; transform-origin: center center; perspective: 1400px; }
        .gs-tilt { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }

        .gs-card {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: clamp(18px, 3vh, 32px);
          align-items: center;
          padding: clamp(20px, 4.4vh, 52px) clamp(20px, 4vw, 52px);
          border-radius: 30px;
          border: 1px solid var(--glass-line);
          background: var(--glass);
          box-shadow: var(--shadow);
          -webkit-backdrop-filter: blur(18px) saturate(1.5);
          backdrop-filter: blur(18px) saturate(1.5);
        }
        .gs-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.3s;
          background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), var(--accent-soft), transparent 70%);
        }
        .gs-card:hover::before { opacity: 1; }
        @media (min-width: 900px) {
          .gs-card { grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: clamp(28px, 4vw, 56px); }
        }

        @keyframes gs-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes gs-flow { to { background-position: 200% center; } }
        @keyframes gs-pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.7); opacity: 0.35; } }
        .gs-fit { animation: gs-rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .gs-copy > * { animation: gs-rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .gs-copy > *:nth-child(1) { animation-delay: 0.08s; }
        .gs-copy > *:nth-child(2) { animation-delay: 0.16s; }
        .gs-copy > *:nth-child(3) { animation-delay: 0.24s; }
        .gs-copy > *:nth-child(4) { animation-delay: 0.32s; }
        .gs-tile { animation: gs-rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .gs-tiles > *:nth-child(1) { animation-delay: 0.2s; }
        .gs-tiles > *:nth-child(2) { animation-delay: 0.3s; }
        .gs-tiles > *:nth-child(3) { animation-delay: 0.4s; }

        .gs-copy { position: relative; min-width: 0; }
        .gs-badge { display: inline-flex; align-items: center; gap: 9px; padding: 7px 14px; border-radius: 99px; border: 1px solid var(--line); background: var(--accent-soft); color: var(--accent); font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
        .gs-live { position: relative; width: 7px; height: 7px; border-radius: 50%; background: var(--c3); display: block; }
        .gs-live::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--c3); animation: gs-pulse 1.8s ease-in-out infinite; }
        .gs-copy .gs-title { margin-top: clamp(14px, 2.6vh, 24px); font-size: clamp(28px, min(4.7vw, 7.4vh), 54px); line-height: 1.07; font-weight: 700; letter-spacing: -0.03em; text-wrap: balance; }
        .gs-accent { background: linear-gradient(90deg, var(--c1), var(--c2), var(--c3), var(--c1)); background-size: 200% auto; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: var(--c1); animation: gs-flow 7s linear infinite; }
        .gs-copy .gs-lead { margin-top: clamp(12px, 2.2vh, 20px); max-width: 600px; font-size: clamp(14px, 2.1vh, 17px); line-height: 1.65; color: var(--ink-2); }

        .gs-copy .gs-cta { margin-top: clamp(18px, 3.4vh, 32px); display: flex; flex-wrap: wrap; align-items: center; gap: 14px 18px; }
        .gs-primary { height: 52px; padding: 0 28px; display: inline-flex; align-items: center; gap: 10px; border: 0; border-radius: 15px; background: linear-gradient(120deg, var(--c1), var(--c2)); color: var(--btn-ink); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 rgba(255,255,255,0.3), 0 16px 28px -16px rgba(30,20,120,0.65); transition: transform 0.18s ease-out, filter 0.2s; }
        .gs-primary:hover { filter: brightness(1.08); }
        .gs-primary:active { filter: brightness(0.96); }
        .gs-primary svg { transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
        .gs-primary:hover svg { transform: translateX(5px); }
        .gs-algos { display: flex; flex-wrap: wrap; gap: 8px; }
        .gs-algos span { padding: 6px 12px; border-radius: 99px; border: 1px solid var(--line); background: var(--tile); font-size: 12px; font-weight: 500; color: var(--ink-2); transition: transform 0.2s, border-color 0.2s; }
        .gs-algos span:hover { transform: translateY(-2px); border-color: var(--accent); }

        .gs-tiles { display: grid; gap: clamp(10px, 1.8vh, 14px); min-width: 0; }
        .gs-tile { position: relative; overflow: hidden; display: flex; align-items: flex-start; gap: 16px; padding: clamp(14px, 2.4vh, 20px) 20px; border-radius: 20px; border: 1px solid var(--line); background: var(--tile); transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s, background 0.25s; }
        .gs-tile::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.25s; background: radial-gradient(220px circle at var(--px, 50%) var(--py, 50%), var(--cs), transparent 70%); }
        .gs-tile::after { content: ""; position: absolute; left: 0; top: 18%; bottom: 18%; width: 3px; border-radius: 0 3px 3px 0; background: var(--c); transform: scaleY(0); transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .gs-tile:hover { transform: translateX(-4px); border-color: var(--c); }
        .gs-tile:hover::before { opacity: 1; }
        .gs-tile:hover::after { transform: scaleY(1); }
        .gs-tile-icon { position: relative; flex: none; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 14px; transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .gs-tile:hover .gs-tile-icon { transform: scale(1.1) rotate(-6deg); }
        .gs-tile-body { position: relative; min-width: 0; flex: 1; }
        .gs-tile h2 { font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
        .gs-tile p { margin-top: 6px; font-size: 12.5px; line-height: 1.6; color: var(--ink-2); }
        .gs-tile-arrow { position: relative; flex: none; margin-top: 2px; color: var(--c); opacity: 0; transform: translate(-6px, 6px); transition: opacity 0.25s, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .gs-tile:hover .gs-tile-arrow { opacity: 1; transform: translate(0, 0); }

        /* small screens: keep it in one view */
        @media (max-width: 899px) {
          .gs-card { border-radius: 24px; }
          .gs-tile p { display: none; }
          .gs-tile { align-items: center; padding: 12px 16px; }
          .gs-tile-arrow { margin-top: 0; }
        }
        @media (max-width: 899px) and (max-height: 700px) {
          .gs-algos { display: none; }
        }
        @media (max-height: 640px) {
          .gs-algos { display: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .gs, .gs *, .gs *::before, .gs *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div className="gs-aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <ClusterField darkMode={!!darkMode} />

      <div className="gs-legend" aria-hidden="true">
        <i style={{ background: "var(--c1)" }} />
        <i style={{ background: "var(--c2)" }} />
        <i style={{ background: "var(--c3)" }} />
        <span>
          Live clustering preview · move your mouse or click to scatter
        </span>
      </div>

      <div ref={fitRef} className="gs-fit">
        <div ref={tiltRef} className="gs-tilt">
          <main
            className="gs-card"
            onPointerMove={(event) => setSpot(event, "--mx", "--my")}
          >
            <section className="gs-copy">
              <div className="gs-badge">
                <span className="gs-live" aria-hidden="true" />
                <Sparkles size={14} />
                Customer Segmentation & Analytics Platform
              </div>

              <h1 className="gs-title">
                Turn Customer Behavior Into{" "}
                <span className="gs-accent">Actionable Segments</span>
              </h1>

              <p className="gs-lead">
                Customer segmentation groups customers with shared demographic
                and spending patterns so teams can tailor retention, pricing,
                and campaigns. This platform pairs pre-trained pipeline models
                for instant individual checks with multi-algorithm batch
                clustering and full visual diagnostics.
              </p>

              <div className="gs-cta">
                <button
                  type="button"
                  onClick={onGetStarted}
                  onPointerMove={magnetMove}
                  onPointerLeave={magnetLeave}
                  className="gs-primary"
                >
                  Get Started
                  <ArrowRight size={18} />
                </button>
                <div className="gs-algos" aria-label="Supported algorithms">
                  <span>K-Means</span>
                  <span>DBSCAN</span>
                  <span>Agglomerative</span>
                </div>
              </div>
            </section>

            <section className="gs-tiles">
              {FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="gs-tile"
                    style={{ "--c": item.color, "--cs": item.soft }}
                    onPointerMove={(event) => setSpot(event, "--px", "--py")}
                  >
                    <span
                      className="gs-tile-icon"
                      style={{ background: item.soft, color: item.color }}
                    >
                      <Icon size={20} />
                    </span>
                    <div className="gs-tile-body">
                      <h2>{item.title}</h2>
                      <p>{item.text}</p>
                    </div>
                    <ArrowUpRight className="gs-tile-arrow" size={17} />
                  </div>
                );
              })}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
