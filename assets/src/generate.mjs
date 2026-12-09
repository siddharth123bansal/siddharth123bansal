// Generator for SID//OS profile SVGs. Output: <repo>/assets/*.svg
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Usage: node assets/src/generate.mjs   (writes the SVGs into assets/)
const OUT = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..");
const MONO = `ui-monospace,'JetBrains Mono','SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace`;

const C = {
  bg: "#0A0E14",
  panel: "#0E141D",
  line: "#1C2633",
  grid: "#ffffff",
  text: "#E6EDF3",
  muted: "#7D8A9A",
  dim: "#4A5566",
  cyan: "#22D3EE",
  amber: "#FBBF24",
  pink: "#F472B6",
  green: "#4ADE80",
  violet: "#A78BFA",
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (n) => Math.round(n * 100) / 100;

function frame({ w, h, title, desc, body, defs = "", style = "" }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<defs>
  <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
    <path d="M28 0H0V28" fill="none" stroke="${C.grid}" stroke-opacity=".035" stroke-width="1"/>
  </pattern>
  <clipPath id="card"><rect width="${w}" height="${h}" rx="18"/></clipPath>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="3" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  ${defs}
</defs>
<style>
  text{font-family:${MONO}}
  .blink{animation:blink 1.1s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
  ${style}
</style>
<g clip-path="url(#card)">
  <rect width="${w}" height="${h}" fill="${C.bg}"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  ${body}
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="17.5" fill="none" stroke="${C.line}"/>
</svg>
`;
}

// Window-style top bar shared by panels
function topbar(w, left, right, { y = 0, h = 44 } = {}) {
  return `<g>
  <rect y="${y}" width="${w}" height="${h}" fill="${C.panel}"/>
  <path d="M0 ${y + h}H${w}" stroke="${C.line}"/>
  <text x="28" y="${y + 27}" font-size="12.5" fill="${C.muted}">${left}</text>
  <text x="${w - 28}" y="${y + 27}" font-size="12" fill="${C.muted}" text-anchor="end">${right}</text>
</g>`;
}

const pulseDot = (cx, cy, color, r = 4) => `<g>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}">
  </circle>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="1.5">
    <animate attributeName="r" values="${r};${r * 3}" dur="2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values=".9;0" dur="2s" repeatCount="indefinite"/>
  </circle>
</g>`;

/* ───────────────────────────── HERO ───────────────────────────── */
function hero() {
  const W = 1000, H = 420;

  // typing timeline
  const phrases = [
    "designing systems that shouldn't work… but do",
    "distributed architectures · ERP · AI automation",
    "building infrastructure like a madman",
    "scaling beyond the expected",
    "code. chaos. architecture.",
  ];
  const FS = 17, CW = FS * 0.6, X0 = 72, SLOT = 4.4, TYPE = 1.6, ERASE = 0.45;
  const T = SLOT * phrases.length;
  const frames = []; // [t, width]
  phrases.forEach((p, i) => {
    const s = i * SLOT, n = [...p].length, wFull = n * CW;
    for (let k = 0; k <= n; k++) frames.push([s + (TYPE * k) / n, k * CW]);
    const eStart = s + SLOT - ERASE - 0.25;
    for (let k = 1; k <= 6; k++) frames.push([eStart + (ERASE * k) / 6, wFull * (1 - k / 6)]);
  });
  frames.sort((a, b) => a[0] - b[0]);
  if (frames[0][0] !== 0) frames.unshift([0, 0]);
  const kt = frames.map((f) => r1(f[0] / T).toFixed(4)).join(";");
  const wv = frames.map((f) => r1(f[1])).join(";");
  const xv = frames.map((f) => r1(X0 + f[1] + 2)).join(";");

  const phraseEls = phrases
    .map((p, i) => {
      const n = [...p].length;
      const a = (i * SLOT) / T, b = ((i + 1) * SLOT) / T;
      const vis = i === 0 ? `values="visible;hidden" keyTimes="0;${b.toFixed(4)}"` : `values="hidden;visible;hidden" keyTimes="0;${a.toFixed(4)};${Math.min(b, 1).toFixed(4)}"`;
      return `<text x="${X0}" y="336" font-size="${FS}" fill="${C.text}" textLength="${r1(n * CW)}" lengthAdjust="spacing" visibility="${i === 0 ? "visible" : "hidden"}">${esc(p)}<animate attributeName="visibility" ${vis} dur="${T}s" calcMode="discrete" repeatCount="indefinite"/></text>`;
    })
    .join("\n    ");

  // topology
  const cx = 800, cy = 205;
  const nodes = [
    { id: "ERP", x: 668, y: 112, c: C.amber },
    { id: "AI", x: 932, y: 112, c: C.pink },
    { id: "INFRA", x: 932, y: 300, c: C.green },
    { id: "MOBILE", x: 668, y: 300, c: C.violet },
    { id: "API", x: 800, y: 72, c: C.cyan },
    { id: "QUEUE", x: 800, y: 340, c: C.cyan },
  ];
  const edges = nodes
    .map((n, i) => {
      const mx = (cx + n.x) / 2, my = (cy + n.y) / 2;
      const dx = n.x - cx, dy = n.y - cy;
      const bend = 0.18 * (i % 2 ? 1 : -1);
      const qx = mx - dy * bend, qy = my + dx * bend;
      const d = `M${cx},${cy} Q${r1(qx)},${r1(qy)} ${n.x},${n.y}`;
      const dur = 2.2 + (i % 3) * 0.7;
      return `<path id="e${i}" d="${d}" fill="none" stroke="${C.line}" stroke-width="1.5"/>
    <path d="${d}" fill="none" stroke="${n.c}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 7" class="flow" style="animation-duration:${(dur * 0.6).toFixed(2)}s"/>
    <circle r="3.2" fill="${n.c}" filter="url(#glow)"><animateMotion dur="${dur}s" repeatCount="indefinite" ${i % 2 ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ""}><mpath href="#e${i}"/></animateMotion></circle>`;
    })
    .join("\n    ");
  const nodeEls = nodes
    .map((n) => {
      const w = n.id.length * 8.4 + 34;
      return `<g>
      <rect x="${r1(n.x - w / 2)}" y="${n.y - 15}" width="${r1(w)}" height="30" rx="8" fill="${C.panel}" stroke="${n.c}" stroke-opacity=".7"/>
      <circle cx="${r1(n.x - w / 2 + 13)}" cy="${n.y}" r="3" fill="${n.c}"/>
      <text x="${r1(n.x - w / 2 + 23)}" y="${n.y + 4.5}" font-size="12.5" font-weight="700" fill="${C.text}" letter-spacing="1">${n.id}</text>
    </g>`;
    })
    .join("\n    ");

  const hex = (r) => Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k - Math.PI / 2;
    return `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`;
  }).join(" ");

  const tick = "DISTRIBUTED ARCHITECTURES ◆ ERP ECOSYSTEMS ◆ AI AUTOMATION ◆ MICROSERVICES ◆ FINANCIAL SYSTEMS ◆ SCALING BEYOND THE EXPECTED ◆ CODE. CHAOS. ARCHITECTURE. ◆ ";
  const TL = 1500;
  const tickSpans = (t) => t.split("◆").map((s, i, a) => `${esc(s)}${i < a.length - 1 ? `<tspan fill="${C.cyan}">◆</tspan>` : ""}`).join("");

  const body = `
  <radialGradient id="g1" cx="${cx}" cy="${cy}" r="260" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${C.cyan}" stop-opacity=".16"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="g2" cx="120" cy="60" r="420" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${C.violet}" stop-opacity=".10"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/>
  </radialGradient>
  <rect width="${W}" height="${H}" fill="url(#g1)"/>
  <rect width="${W}" height="${H}" fill="url(#g2)"/>

  <!-- scanline sweep -->
  <rect class="scan" x="0" y="-60" width="${W}" height="60" fill="url(#scan)"/>

  ${topbar(W,
    `<tspan fill="${C.cyan}" font-weight="700">◆ SID//OS</tspan>  v26.12 — profile.service`,
    `<tspan fill="${C.green}" class="blink">●</tspan> <tspan fill="${C.green}">operational</tspan>  ·  node prod-01  ·  region in-north`)}

  <!-- identity -->
  <text x="48" y="98" font-size="15" fill="${C.cyan}">$ <tspan fill="${C.muted}">whoami</tspan></text>
  <text x="44" y="170" font-size="66" font-weight="800" fill="${C.text}" textLength="398" lengthAdjust="spacingAndGlyphs" class="glitch">SIDDHARTH</text>
  <text x="44" y="240" font-size="66" font-weight="800" fill="none" stroke="${C.cyan}" stroke-width="1.6" textLength="264" lengthAdjust="spacingAndGlyphs">BANSAL</text>
  <rect x="324" y="192" width="30" height="50" fill="${C.cyan}" class="blink"/>
  <text x="48" y="284" font-size="12.5" fill="${C.muted}" letter-spacing="2.6">SYSTEM ARCHITECT <tspan fill="${C.dim}">/</tspan> BACKEND ENGINEER <tspan fill="${C.dim}">/</tspan> AI BUILDER</text>

  <!-- typed tagline -->
  <defs><clipPath id="type"><rect x="${X0}" y="316" height="28" width="${r1([...phrases[0]].length * CW)}"><animate attributeName="width" values="${wv}" keyTimes="${kt}" dur="${T}s" calcMode="discrete" repeatCount="indefinite"/></rect></clipPath></defs>
  <text x="48" y="336" font-size="${FS}" fill="${C.cyan}" font-weight="700">›</text>
  <g clip-path="url(#type)">
    ${phraseEls}
  </g>
  <rect x="${r1(X0 + [...phrases[0]].length * CW + 2)}" y="321" width="10" height="20" fill="${C.cyan}" opacity=".85"><animate attributeName="x" values="${xv}" keyTimes="${kt}" dur="${T}s" calcMode="discrete" repeatCount="indefinite"/></rect>

  <!-- topology -->
  <g>
    <circle cx="${cx}" cy="${cy}" r="118" fill="none" stroke="${C.line}" stroke-dasharray="3 6">
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="60s" repeatCount="indefinite"/>
    </circle>
    ${edges}
    <circle cx="${cx}" cy="${cy}" r="52" fill="none" stroke="${C.cyan}" stroke-opacity=".5">
      <animate attributeName="r" values="46;92" dur="3s" repeatCount="indefinite"/>
      <animate attributeName="stroke-opacity" values=".55;0" dur="3s" repeatCount="indefinite"/>
    </circle>
    <polygon points="${hex(50)}" fill="${C.panel}" stroke="${C.cyan}" stroke-width="2"/>
    <polygon points="${hex(40)}" fill="none" stroke="${C.cyan}" stroke-opacity=".3"/>
    <text x="${cx}" y="${cy + 1}" font-size="20" font-weight="800" fill="${C.cyan}" text-anchor="middle" letter-spacing="2">SID</text>
    <text x="${cx}" y="${cy + 18}" font-size="9" fill="${C.muted}" text-anchor="middle" letter-spacing="2">CORE</text>
    ${nodeEls}
  </g>

  <!-- ticker -->
  <rect y="374" width="${W}" height="46" fill="${C.panel}"/>
  <path d="M0 374H${W}" stroke="${C.line}"/>
  <g class="tick">
    <text x="0" y="402" font-size="12" fill="${C.muted}" letter-spacing="3" textLength="${TL}" lengthAdjust="spacing">${tickSpans(tick)}</text>
    <text x="${TL}" y="402" font-size="12" fill="${C.muted}" letter-spacing="3" textLength="${TL}" lengthAdjust="spacing">${tickSpans(tick)}</text>
  </g>`;

  return frame({
    w: W, h: H,
    title: "SID//OS — Siddharth Bansal",
    desc: "Siddharth Bansal — System Architect, Backend Engineer, AI Builder. Designing systems that shouldn't work, but do.",
    defs: `<linearGradient id="scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".07"/></linearGradient>`,
    style: `
  .flow{animation:flow linear infinite}
  @keyframes flow{to{stroke-dashoffset:-18}}
  .tick{animation:tick 38s linear infinite}
  @keyframes tick{to{transform:translateX(-${TL}px)}}
  .scan{animation:scan 7s linear infinite}
  @keyframes scan{to{transform:translateY(${H + 60}px)}}
  .glitch{animation:glitch 6s steps(1) infinite}
  @keyframes glitch{0%,93%,100%{transform:none;fill:${C.text}}94%{transform:translate(3px,0);fill:${C.cyan}}95.5%{transform:translate(-2px,0);fill:${C.pink}}97%{transform:none;fill:${C.text}}}`,
    body,
  });
}

/* ─────────────────────────── METRO MAP ─────────────────────────── */
function metro() {
  const W = 1000, H = 620;
  const lines = [
    { key: "BE", name: "BACKEND LINE", c: C.cyan, d: "M100,300 H930", badge: [62, 300], dur: 11 },
    { key: "IN", name: "INFRA LINE", c: C.amber, d: "M90,150 H290 L440,300 L540,400 H930", badge: [52, 150], dur: 13 },
    { key: "AI", name: "AI LINE", c: C.pink, d: "M380,110 H712 Q740,110 740,138 V400", badge: [342, 110], dur: 10 },
    { key: "CL", name: "CLIENT LINE", c: C.green, d: "M190,215 V410 L280,500 H800", badge: [190, 182], dur: 12 },
    { key: "DB", name: "DATA SPUR", c: C.violet, d: "M620,300 V180", badge: [582, 180], dur: 5 },
  ];
  // [x, y, label, line color, label pos]  pos: t=top b=bottom l=left r=right rb=right-below rt=right-top
  const S = [
    // backend
    [100, 300, "Node.js", C.cyan, "t"], [275, 300, "Fastify", C.cyan, "t"], [360, 300, "Express", C.cyan, "b"],
    [530, 300, "GraphQL", C.cyan, "b"], [840, 300, "WebSockets", C.cyan, "t"], [930, 300, "Redis", C.cyan, "b", "end"],
    // infra
    [90, 150, "Linux", C.amber, "t", "end"], [170, 150, "Git", C.amber, "t"], [250, 150, "NGINX", C.amber, "t"],
    [600, 400, "AWS", C.amber, "b"], [670, 400, "Terraform", C.amber, "t"], [830, 400, "Ansible", C.amber, "t"],
    [930, 400, "CI/CD", C.amber, "b", "end"],
    // ai
    [380, 110, "OCR Pipelines", C.pink, "t", "end"], [470, 110, "PDF Intel", C.pink, "b"], [560, 110, "Doc Parsing", C.pink, "t"],
    [650, 110, "Reconciliation", C.pink, "b"], [740, 205, "AI Agents", C.pink, "r"],
    // client
    [190, 215, "JavaScript", C.green, "l", "end"], [190, 372, "React", C.green, "l"], [330, 500, "Next.js", C.green, "b"],
    [420, 500, "Vite", C.green, "b"], [510, 500, "Tailwind", C.green, "b"], [610, 500, "Kotlin", C.green, "b"],
    [700, 500, "Android", C.green, "b"], [800, 500, "Firebase", C.green, "b", "end"],
    // data
    [620, 240, "MongoDB", C.violet, "r"], [620, 180, "MySQL", C.violet, "r", "end"],
  ];
  const X = [
    [190, 300, "TypeScript", "rb"], [440, 300, "Docker", "rt"], [620, 300, "PostgreSQL", "b"],
    [740, 300, "Queues", "rb"], [740, 400, "Automation", "rb"],
  ];
  const lbl = (x, y, t, pos, o = 18, bold = false) => {
    const m = {
      t: [x, y - o + 4, "middle"], b: [x, y + o + 8, "middle"], l: [x - o + 2, y + 4, "end"], r: [x + o - 2, y + 4, "start"],
      rb: [x + 12, y + o + 8, "start"], rt: [x + 12, y - o + 4, "start"],
    }[pos];
    return `<text x="${m[0]}" y="${m[1]}" text-anchor="${m[2]}" font-size="11.5" fill="${bold ? C.text : "#C3CCD6"}"${bold ? ' font-weight="700"' : ""}>${esc(t)}</text>`;
  };

  const lineEls = lines.map((l, i) => `<path id="L${i}" d="${l.d}" fill="none" stroke="${l.c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`).join("\n  ");
  const glowEls = lines.map((l) => `<path d="${l.d}" fill="none" stroke="${l.c}" stroke-opacity=".18" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`).join("\n  ");
  const trains = lines.map((l, i) => `<g filter="url(#glow)"><rect x="-8" y="-3" width="16" height="6" rx="3" fill="#fff"/><animateMotion dur="${l.dur}s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"><mpath href="#L${i}"/></animateMotion></g>`).join("\n  ");
  const badges = lines.map((l) => `<g><rect x="${l.badge[0] - 16}" y="${l.badge[1] - 11}" width="32" height="22" rx="11" fill="${l.c}"/><text x="${l.badge[0]}" y="${l.badge[1] + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="${C.bg}">${l.key}</text></g>`).join("\n  ");

  const stationEls = S.map(([x, y, t, c, pos, end]) =>
    end
      ? `<circle cx="${x}" cy="${y}" r="7.5" fill="${C.bg}" stroke="${c}" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="2.5" fill="${c}"/>${lbl(x, y, t, pos, 20, true)}`
      : `<circle cx="${x}" cy="${y}" r="5" fill="${C.bg}" stroke="#fff" stroke-width="2.5"/>${lbl(x, y, t, pos)}`
  ).join("\n  ");
  const xEls = X.map(([x, y, t, pos]) =>
    `<circle cx="${x}" cy="${y}" r="11" fill="${C.bg}" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6.5" fill="#fff"/>${lbl(x, y, t, pos, 22, true)}`
  ).join("\n  ");

  const legend = lines.map((l, i) => {
    const x = 40 + i * 168;
    return `<path d="M${x},582 h26" stroke="${l.c}" stroke-width="6" stroke-linecap="round"/><text x="${x + 36}" y="586" font-size="11" fill="${C.muted}" letter-spacing="1.5">${l.name}</text>`;
  }).join("");
  const nStations = S.length + X.length;

  const body = `
  <text x="40" y="48" font-size="14" font-weight="800" fill="${C.text}" letter-spacing="4">STACK TRANSIT AUTHORITY</text>
  <text x="40" y="70" font-size="12" fill="${C.muted}">network map · ${lines.length} lines · ${nStations} stations · <tspan fill="${C.green}">all lines running</tspan></text>
  <text x="960" y="48" font-size="11" fill="${C.muted}" text-anchor="end" letter-spacing="2">ZONE 1 · PRODUCTION</text>
  <text x="960" y="70" font-size="11" fill="${C.dim}" text-anchor="end">mind the gap between dev and prod</text>
  ${glowEls}
  ${lineEls}
  ${trains}
  ${stationEls}
  ${xEls}
  ${badges}
  <path d="M0 552H${W}" stroke="${C.line}"/>
  ${legend}
  <circle cx="${W - 120}" cy="582" r="7" fill="${C.bg}" stroke="#fff" stroke-width="1.6"/><circle cx="${W - 120}" cy="582" r="4" fill="#fff"/>
  <text x="${W - 106}" y="586" font-size="11" fill="${C.muted}" letter-spacing="1.5">INTERCHANGE</text>`;

  return frame({
    w: W, h: H,
    title: "Stack Transit Map",
    desc: "Tech stack drawn as a metro map. Backend line: Node.js, TypeScript, Fastify, Express, Docker, GraphQL, PostgreSQL, Queues, WebSockets, Redis. Infra line: Linux, Git, NGINX, Docker, AWS, Terraform, Automation, Ansible, CI/CD. AI line: OCR Pipelines, PDF Intelligence, Document Parsing, Reconciliation, AI Agents, Queues, Automation. Client line: JavaScript, TypeScript, React, Next.js, Vite, Tailwind, Kotlin, Android, Firebase. Data spur: PostgreSQL, MongoDB, MySQL.",
    body,
  });
}

/* ─────────────────────────── STATUS PAGE ─────────────────────────── */
function status() {
  const W = 1000;
  const rows = [
    { name: "Enterprise ERP Ecosystem", sub: "erp.core · multi-tenant", up: "99.99", st: "OPERATIONAL", c: C.green, seed: 3 },
    { name: "AI Reconciliation Engine", sub: "recon.ai · ocr → match → ledger", up: "99.95", st: "TRAINING", c: C.pink, seed: 7 },
    { name: "Distributed Microservices", sub: "mesh · event-driven", up: "99.98", st: "SCALING ↑", c: C.cyan, seed: 11 },
    { name: "Scalable Financial Systems", sub: "ledger · zero-drift", up: "100.0", st: "OPERATIONAL", c: C.green, seed: 5 },
    { name: "Automation Infrastructure", sub: "pipelines · if it can be automated…", up: "99.97", st: "DEPLOYING", c: C.amber, seed: 13 },
  ];
  const TOP = 128, RH = 58, N = 60, BW = 5, BG = 2.4, BX = 360;
  const H = TOP + rows.length * RH + 70;
  let rand = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

  const rowEls = rows.map((r, i) => {
    const y = TOP + i * RH;
    const rnd = rand(r.seed * 7919);
    const bars = Array.from({ length: N }, (_, k) => {
      const v = rnd();
      const col = v > 0.975 ? C.amber : v > 0.965 && r.up !== "100.0" ? "#F87171" : r.c === C.green ? C.green : r.c;
      const last = k === N - 1;
      return `<rect x="${r1(BX + k * (BW + BG))}" y="${y + 6}" width="${BW}" height="26" rx="1.5" fill="${col}" fill-opacity="${last ? 1 : 0.78}"${last ? ' class="live"' : ""}/>`;
    }).join("");
    const chipW = r.st.length * 8.2 + 32;
    const chipX = W - 40 - chipW;
    const deploying = r.st === "DEPLOYING";
    return `<g>
    ${i ? `<path d="M40 ${y - 10}H${W - 40}" stroke="${C.line}"/>` : ""}
    <text x="40" y="${y + 17}" font-size="14.5" font-weight="700" fill="${C.text}">${esc(r.name)}</text>
    <text x="40" y="${y + 36}" font-size="11.5" fill="${C.dim}">${esc(r.sub)}  <tspan fill="${C.muted}">${r.up}%</tspan></text>
    ${bars}
    <rect x="${r1(chipX)}" y="${y + 6}" width="${r1(chipW)}" height="26" rx="13" fill="${r.c}" fill-opacity=".12" stroke="${r.c}" stroke-opacity=".6"/>
    ${deploying ? `<rect x="${r1(chipX)}" y="${y + 6}" width="${r1(chipW)}" height="26" rx="13" fill="url(#shimmer)" class="shimmer"/>` : ""}
    <circle cx="${r1(chipX + 14)}" cy="${y + 19}" r="3.5" fill="${r.c}"><animate attributeName="opacity" values="1;.3;1" dur="${1.6 + i * 0.25}s" repeatCount="indefinite"/></circle>
    <text x="${r1(chipX + 24)}" y="${y + 23}" font-size="11.5" font-weight="700" fill="${r.c}" letter-spacing="1">${esc(r.st)}</text>
  </g>`;
  }).join("\n  ");

  const fy = TOP + rows.length * RH;
  const body = `
  ${topbar(W, `<tspan fill="${C.text}">status</tspan>.siddharth.dev`, `refreshed continuously · <tspan fill="${C.text}">utc+05:30</tspan>`)}
  ${pulseDot(48, 86, C.green, 6)}
  <text x="70" y="93" font-size="22" font-weight="800" fill="${C.text}">All systems operational</text>
  <text x="${W - 40}" y="85" font-size="11.5" fill="${C.muted}" text-anchor="end">currently building</text>
  <text x="${W - 40}" y="102" font-size="11.5" fill="${C.dim}" text-anchor="end">${rows.length} services · 0 open incidents</text>
  ${rowEls}
  <path d="M40 ${fy - 4}H${W - 40}" stroke="${C.line}"/>
  <text x="${BX}" y="${fy + 18}" font-size="11" fill="${C.dim}">60 days ago</text>
  <text x="${r1(BX + N * (BW + BG) - BG)}" y="${fy + 18}" font-size="11" fill="${C.dim}" text-anchor="end">today</text>
  <text x="40" y="${fy + 18}" font-size="11" fill="${C.dim}">uptime</text>
  <text x="40" y="${fy + 46}" font-size="11.5" fill="${C.muted}"><tspan fill="${C.amber}">▲ last incident</tspan>  coffee supply exhausted at 03:12 — mitigated by shipping anyway · resolved in 4m</text>`;

  return frame({
    w: W, h: H,
    title: "Status — currently building",
    desc: "Status page of what Siddharth is building: Enterprise ERP Ecosystem, AI Reconciliation Engine, Distributed Microservices, Scalable Financial Systems, Automation Infrastructure. All systems operational.",
    defs: `<linearGradient id="shimmer" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    style: `
  .live{animation:live 1.4s ease-in-out infinite}
  @keyframes live{50%{fill-opacity:.25}}
  .shimmer{animation:shim 1.8s ease-in-out infinite}
  @keyframes shim{0%{opacity:0}50%{opacity:1}100%{opacity:0}}`,
    body,
  });
}

/* ─────────────────────────── GIT GRAPH ─────────────────────────── */
function gitlog() {
  const W = 1000, H = 330;
  const L0 = 70, L1 = 104, Y0 = 96, RH = 40;
  const rows = [
    { lane: 0, hash: "a1f9e2c", deco: ["HEAD → main", "tag: great-engineer"], msg: "merge: systems that survive scale, chaos, and time", hi: true },
    { lane: 1, hash: "7c3d0b1", deco: [], msg: "feat(systems): survive time" },
    { lane: 1, hash: "4e8a2f9", deco: [], msg: "feat(systems): survive chaos" },
    { lane: 1, hash: "2b6c1aa", deco: ["systems"], msg: "feat(systems): survive scale" },
    { lane: 0, hash: "9f2e7d4", deco: ["tag: good-developer"], msg: "init: write code" },
  ];
  const y = (i) => Y0 + i * RH;
  const n = rows.length;
  // reveal bottom → top
  const delay = (i) => (0.4 + (n - 1 - i) * 0.45).toFixed(2);
  const graph = `
    <path d="M${L0},${y(0)} V${y(n - 1)}" stroke="${C.cyan}" stroke-width="2.5"/>
    <path d="M${L0},${y(n - 1)} C${L0},${y(n - 1) - 22} ${L1},${y(n - 2) + 22} ${L1},${y(n - 2)} V${y(1)} C${L1},${y(1) - 22} ${L0},${y(0) + 22} ${L0},${y(0)}" fill="none" stroke="${C.pink}" stroke-width="2.5"/>`;
  const rowEls = rows.map((r, i) => {
    const x = r.lane ? L1 : L0, c = r.lane ? C.pink : C.cyan;
    const decos = r.deco.length
      ? `<tspan fill="${C.amber}">(</tspan>${r.deco.map((d) => d.startsWith("HEAD") ? `<tspan fill="${C.cyan}" font-weight="700">HEAD →&#160;</tspan><tspan fill="${C.green}" font-weight="700">main</tspan>` : d.startsWith("tag") ? `<tspan fill="${C.amber}" font-weight="700">${esc(d)}</tspan>` : `<tspan fill="${C.pink}" font-weight="700">${esc(d)}</tspan>`).join(`<tspan fill="${C.amber}">,&#160;</tspan>`)}<tspan fill="${C.amber}">)</tspan>&#160;`
      : "";
    return `<g class="row" style="animation-delay:${delay(i)}s">
    ${r.hi ? `<rect x="${L0 - 22}" y="${y(i) - 17}" width="${W - 2 * (L0 - 22)}" height="34" rx="8" fill="${C.cyan}" fill-opacity=".06" stroke="${C.cyan}" stroke-opacity=".25"/>` : ""}
    <circle cx="${x}" cy="${y(i)}" r="${r.hi ? 8 : 6}" fill="${C.bg}" stroke="${c}" stroke-width="3"/>
    ${r.hi ? `<circle cx="${x}" cy="${y(i)}" r="3" fill="${c}"/>` : ""}
    <text x="146" y="${y(i) + 5}" font-size="14" fill="${C.text}"><tspan fill="${C.amber}">${r.hash}</tspan>  ${decos}<tspan${r.hi ? ` font-weight="700"` : ""}>${esc(r.msg)}</tspan></text>
  </g>`;
  }).join("\n  ");

  const endY = y(n - 1) + 54;
  const body = `
  ${topbar(W, `<tspan fill="${C.cyan}">sid@prod-01</tspan>:<tspan fill="${C.violet}">~/career</tspan>$ git log --graph --oneline --decorate`, `branch: main · ${n} commits`)}
  <g class="graph">${graph}</g>
  ${rowEls}
  <path d="M40 ${endY - 22}H${W - 40}" stroke="${C.line}"/>
  <text x="48" y="${endY + 4}" font-size="13" fill="${C.muted}" class="row" style="animation-delay:${(0.4 + n * 0.45).toFixed(2)}s"><tspan fill="${C.dim}">#</tspan> a good developer writes code. a great engineer builds systems that survive scale, chaos, and time.<tspan fill="${C.cyan}" class="blink"> ▍</tspan></text>`;

  return frame({
    w: W, h: H,
    title: "Engineering philosophy",
    desc: "A git log graph: init — write code (good developer); feature branch 'systems' — survive scale, survive chaos, survive time; merged into main as great engineer. A good developer writes code. A great engineer builds systems that survive scale, chaos, and time.",
    style: `
  .row{animation:in .5s ease-out backwards}
  @keyframes in{from{opacity:0;transform:translateX(-8px)}}
  .graph{animation:in .8s ease-out .2s backwards}`,
    body,
  });
}

/* ─────────────────────────── FOOTER ─────────────────────────── */
function footer() {
  const W = 1000, H = 190;
  const lines = [
    ["booting future", "ok"],
    ["loading scalable systems", "ok"],
    ["initializing architecture", "ok"],
  ];
  const els = lines.map(([t, s], i) => {
    const d = 0.3 + i * 0.6, yy = 76 + i * 26;
    const dots = ".".repeat(34 - t.length);
    return `<text x="48" y="${yy}" font-size="14" fill="${C.muted}" class="ln" style="animation-delay:${d.toFixed(1)}s"><tspan fill="${C.cyan}">&gt;</tspan> ${t} <tspan fill="${C.dim}">${dots}</tspan> <tspan fill="${C.green}" font-weight="700">[ ${s.toUpperCase()} ]</tspan></text>`;
  }).join("\n  ");
  const fd = 0.3 + lines.length * 0.6;
  const body = `
  ${topbar(W, `<tspan fill="${C.cyan}">sid@prod-01</tspan>:~$ ./shutdown --graceful`, "session will resume on next visit")}
  ${els}
  <g class="ln" style="animation-delay:${fd.toFixed(1)}s">
    <text x="48" y="${76 + lines.length * 26 + 8}" font-size="18" font-weight="800" fill="${C.text}"><tspan fill="${C.cyan}">&gt;</tspan> status: <tspan fill="${C.cyan}" filter="url(#glow)">unstoppable</tspan><tspan fill="${C.cyan}" class="blink"> █</tspan></text>
  </g>
  <text x="${W - 48}" y="${H - 26}" font-size="11" fill="${C.dim}" text-anchor="end">connection to sid closed. see you in prod.</text>`;
  return frame({
    w: W, h: H,
    title: "status: unstoppable",
    desc: "booting future… ok. loading scalable systems… ok. initializing architecture… ok. status: unstoppable.",
    style: `
  .ln{animation:ln .35s steps(2) backwards}
  @keyframes ln{from{opacity:0}}`,
    body,
  });
}

/* ─────────────────────────── BUTTONS ─────────────────────────── */
function button(label, hint, color) {
  const W = 260, H = 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>text{font-family:${MONO}}.a{animation:a 2.4s ease-in-out infinite}@keyframes a{50%{transform:translate(3px,-3px)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="${C.bg}" stroke="${color}" stroke-opacity=".7" stroke-width="1.5"/>
<rect x="8" y="8" width="40" height="40" rx="8" fill="${color}" fill-opacity=".12"/>
<text x="28" y="34" font-size="15" font-weight="800" fill="${color}" text-anchor="middle">$</text>
<text x="62" y="26" font-size="13" font-weight="800" fill="${C.text}" letter-spacing="2.5">${esc(label)}</text>
<text x="62" y="43" font-size="11" fill="${C.muted}">${esc(hint)}</text>
<g class="a"><path d="M${W - 36},${H / 2 + 6} l12,-12 m-9,0 h9 v9" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>
</svg>
`;
}

const files = {
  "hero.svg": hero(),
  "stack-map.svg": metro(),
  "status.svg": status(),
  "philosophy.svg": gitlog(),
  "footer.svg": footer(),
  "btn-linkedin.svg": button("LINKEDIN", "ssh sid@linkedin", C.cyan),
  "btn-instagram.svg": button("INSTAGRAM", "ssh sid@instagram", C.pink),
};
for (const [f, s] of Object.entries(files)) {
  writeFileSync(join(OUT, f), s);
  console.log(f, s.length);
}
