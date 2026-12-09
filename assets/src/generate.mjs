// Generates the profile's drawing sheets (light + dark) into assets/.
// Usage: node assets/src/generate.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..");

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
const SERIF = `Georgia,'Iowan Old Style','Times New Roman',Times,serif`;
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;

const THEMES = {
  light: { bg: "#FFFFFF", ink: "#1F2328", muted: "#59636E", faint: "#8C959F", line: "#D1D9E0", wash: "#F6F8FA", accent: "#C4450C" },
  dark: { bg: "#0D1117", ink: "#E6EDF3", muted: "#9198A1", faint: "#6E7681", line: "#30363D", wash: "#151B23", accent: "#F0883E" },
};

const SHEETS_TOTAL = 3;
const REV = "2026.12";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Drawing frame: border, margin zone references, title block. */
function sheet(t, { w, h, no, title, desc, body, style = "" }) {
  const M = 14; // margin between outer and inner border
  const SH = 46; // title block height
  const cols = 6, rows = Math.max(2, Math.round(h / 200));
  const zx = (w - 2 * M) / cols, zy = (h - 2 * M) / rows;
  let zones = "";
  for (let i = 0; i < cols; i++) {
    const x = M + zx * (i + 0.5);
    zones += `<text x="${x}" y="10" class="z">${i + 1}</text><text x="${x}" y="${h - 4}" class="z">${i + 1}</text>`;
    if (i) zones += `<path d="M${M + zx * i} 0v${M}M${M + zx * i} ${h - M}v${M}"/>`;
  }
  for (let j = 0; j < rows; j++) {
    const y = M + zy * (j + 0.5) + 3;
    const L = String.fromCharCode(65 + j);
    zones += `<text x="7" y="${y}" class="z">${L}</text><text x="${w - 7}" y="${y}" class="z">${L}</text>`;
    if (j) zones += `<path d="M0 ${M + zy * j}h${M}M${w - M} ${M + zy * j}h${M}"/>`;
  }

  const cells = [
    ["Drawn by", "Siddharth Bansal", 220],
    ["Title", title, 250],
    ["Discipline", "Systems architecture", 250],
    ["Sheet", `${String(no).padStart(2, "0")} of ${String(SHEETS_TOTAL).padStart(2, "0")}`, 120],
    ["Rev", REV, null],
  ];
  let cx = M, block = "";
  const top = h - M - SH;
  cells.forEach(([k, v, cw], i) => {
    if (i) block += `<path d="M${cx} ${top}V${h - M}" stroke="${t.line}"/>`;
    block += `<text x="${cx + 14}" y="${top + 18}" class="k">${esc(k.toUpperCase())}</text><text x="${cx + 14}" y="${top + 36}" class="v">${esc(v)}</text>`;
    cx += cw ?? 0;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)} — Siddharth Bansal</title>
<desc id="d">${esc(desc)}</desc>
<style>
  text{font-family:${SANS};fill:${t.ink}}
  .mono{font-family:${MONO}}
  .serif{font-family:${SERIF}}
  .z{font-family:${MONO};font-size:8px;fill:${t.faint};text-anchor:middle}
  .k{font-family:${MONO};font-size:9px;letter-spacing:1px;fill:${t.faint}}
  .v{font-size:12.5px;fill:${t.ink}}
  .label{font-family:${MONO};font-size:11px;letter-spacing:1.6px;fill:${t.accent}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
  ${style}
</style>
<rect width="${w}" height="${h}" fill="${t.bg}"/>
<g stroke="${t.line}" fill="none">${zones}</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${t.line}"/>
<rect x="${M}" y="${M}" width="${w - 2 * M}" height="${h - 2 * M}" fill="none" stroke="${t.faint}" stroke-opacity=".7"/>
<path d="M${M} ${top}H${w - M}" stroke="${t.faint}" stroke-opacity=".7"/>
${block}
${body}
</svg>
`;
}

/* ─────────────── Sheet 01 · Overview ─────────────── */
function overview(t) {
  const W = 1000, H = 460;
  const box = (x, y, w, label, hl = false) =>
    `<rect x="${x}" y="${y}" width="${w}" height="36" fill="${t.bg}" stroke="${hl ? t.accent : t.ink}" stroke-width="1.25"/>
    <text x="${x + w / 2}" y="${y + 22}" class="mono" font-size="11.5" text-anchor="middle">${esc(label)}</text>`;
  const ink = `stroke="${t.muted}" stroke-width="1" fill="none" marker-end="url(#ah)"`;
  const acc = `stroke="${t.accent}" stroke-width="1.5" fill="none" marker-end="url(#aha)"`;

  // path traced by the travelling request dot
  const dotPath = "M780,96 V182 H900 V310";

  const body = `
  <defs>
    <marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${t.muted}"/></marker>
    <marker id="aha" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${t.accent}"/></marker>
    <path id="req" d="${dotPath}"/>
  </defs>

  <text x="56" y="72" class="label">SHEET 01 — OVERVIEW</text>
  <text x="54" y="138" font-size="52" font-weight="700" letter-spacing="-1.5">Siddharth Bansal</text>
  <text x="56" y="180" font-size="18" fill="${t.ink}">System architect and backend engineer.</text>
  <text x="56" y="207" font-size="17" style="fill:${t.muted}">I design ERP platforms, financial systems</text>
  <text x="56" y="232" font-size="17" style="fill:${t.muted}">and the automation that keeps them running.</text>

  <path d="M56 268H520" stroke="${t.line}"/>
  <text x="56" y="296" class="k">DISCIPLINES</text>
  <text x="56" y="317" font-size="14.5">Backend · Infrastructure · AI automation · Android</text>
  <text x="56" y="350" class="k">WORKING PRINCIPLE</text>
  <text x="56" y="372" font-size="15" class="serif" font-style="italic">“If it can be automated, it should be.”</text>

  <path d="M580 52V382" stroke="${t.line}" stroke-dasharray="2 4"/>

  <!-- Fig. 1 -->
  <g>
    ${box(700, 60, 160, "web + android")}
    ${box(700, 128, 160, "api gateway", true)}
    ${box(610, 200, 100, "erp")}
    ${box(730, 200, 100, "ledger")}
    ${box(850, 200, 100, "recon engine", true)}
    ${box(850, 310, 100, "ocr workers", true)}

    <path d="M670,310 v28 a50,7 0 0 0 100,0 v-28" fill="${t.bg}" stroke="${t.ink}" stroke-width="1.25"/>
    <ellipse cx="720" cy="310" rx="50" ry="7" fill="${t.bg}" stroke="${t.ink}" stroke-width="1.25"/>
    <text x="720" y="336" class="mono" font-size="11.5" text-anchor="middle">postgres</text>

    <path d="M780,182 H660 V198 M780,182 V198" ${ink}/>
    <path d="M660,236 V276 M780,236 V276" ${ink}/>
    <path d="M720,278 V301" ${ink}/>
    <path d="M610,278 H950" stroke="${t.ink}" stroke-width="2"/>
    <text x="612" y="270" class="mono" font-size="10" style="fill:${t.muted}">event bus</text>

    <path d="M780,96 V126" ${acc}/>
    <path d="M780,164 V182 H900 V198" ${acc}/>
    <path d="M900,236 V308" ${acc}/>

    <circle r="4" fill="${t.accent}">
      <animateMotion dur="7s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear"><mpath href="#req"/></animateMotion>
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.05;.66;.72;1" dur="7s" repeatCount="indefinite"/>
    </circle>
  </g>
  <text x="950" y="376" font-size="13" class="serif" font-style="italic" text-anchor="end" style="fill:${t.muted}">Fig. 1 — The shape of the systems I build.</text>`;

  return sheet(t, {
    w: W, h: H, no: 1, title: "Overview",
    desc: "Siddharth Bansal — system architect and backend engineer. Designs ERP platforms, financial systems and the automation that keeps them running. Disciplines: backend, infrastructure, AI automation, Android. Working principle: if it can be automated, it should be. Figure: clients, API gateway, ERP, ledger and reconciliation-engine services on an event bus, with Postgres and OCR workers.",
    body,
  });
}

/* ─────────────── Sheet 02 · Capabilities ─────────────── */
function capabilities(t) {
  const W = 1000, H = 600;
  const layers = [
    ["L1", "Client", ["React", "Next.js", "Vite", "Tailwind CSS", "Kotlin", "Android"]],
    ["L2", "Interface", ["REST", "GraphQL", "Apollo Server", "WebSockets"]],
    ["L3", "Services", ["Node.js", "TypeScript", "Fastify", "Express", "Java"]],
    ["L4", "Data", ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase"]],
    ["L5", "Platform", ["AWS", "Docker", "Linux", "NGINX", "Terraform", "Ansible", "CI/CD"]],
  ];
  const cross = ["OCR pipelines", "Document parsing", "PDF intelligence", "AI agents", "Reconciliation", "Workflows"];
  const Y0 = 160, RH = 58, GAP = 10, X0 = 40, X1 = 770, CX0 = 790, CX1 = 960;
  const pill = (x, y, s, w) => {
    const pw = w ?? s.length * 7.2 + 22;
    return [`<rect x="${x}" y="${y}" width="${pw}" height="28" rx="14" fill="${t.bg}" stroke="${t.line}"/><text x="${x + pw / 2}" y="${y + 18.5}" class="mono" font-size="12" text-anchor="middle">${esc(s)}</text>`, pw];
  };

  const rows = layers.map(([id, name, items], i) => {
    const y = Y0 + i * (RH + GAP);
    let x = 212, pills = "";
    for (const s of items) { const [el, pw] = pill(x, y + 15, s); pills += el; x += pw + 8; }
    return `<rect x="${X0}" y="${y}" width="${X1 - X0}" height="${RH}" fill="${t.wash}" stroke="${t.line}"/>
    <text x="${X0 + 18}" y="${y + 34}" class="mono" font-size="11" style="fill:${t.accent}">${id}</text>
    <text x="${X0 + 50}" y="${y + 34.5}" font-size="15" font-weight="600">${name}</text>
    <path d="M196 ${y + 12}V${y + RH - 12}" stroke="${t.line}"/>
    ${pills}
    <path d="M${X1} ${y + RH / 2}H${CX0}" stroke="${t.accent}" stroke-dasharray="3 3"/>`;
  }).join("\n  ");

  const yEnd = Y0 + layers.length * (RH + GAP) - GAP;
  const crossEls = cross.map((s, i) => pill(CX0 + 16, Y0 + 62 + i * 44, s, CX1 - CX0 - 32)[0]).join("\n  ");

  const body = `
  <text x="56" y="68" class="label">SHEET 02 — CAPABILITIES</text>
  <text x="54" y="106" font-size="26" font-weight="700" letter-spacing="-.5">A reference architecture of my stack</text>
  <text x="56" y="134" font-size="15" style="fill:${t.muted}">The tools I work with, arranged by the layer of the system they serve.</text>
  ${rows}
  <rect x="${CX0}" y="${Y0}" width="${CX1 - CX0}" height="${yEnd - Y0}" fill="none" stroke="${t.accent}" stroke-width="1.25"/>
  <text x="${CX0 + 16}" y="${Y0 + 24}" class="mono" font-size="10" letter-spacing="1.2" style="fill:${t.accent}">CROSS-CUTTING</text>
  <text x="${CX0 + 16}" y="${Y0 + 45}" font-size="15" font-weight="600">AI &amp; automation</text>
  ${crossEls}`;

  return sheet(t, {
    w: W, h: H, no: 2, title: "Capabilities",
    desc: `Reference architecture of the stack. ${layers.map(([, n, it]) => `${n}: ${it.join(", ")}.`).join(" ")} Cross-cutting AI & automation: ${cross.join(", ")}.`,
    body,
  });
}

/* ─────────────── Sheet 03 · Principles ─────────────── */
function principles(t) {
  const W = 1000, H = 420;
  const items = ["Scale", "Performance", "System design", "Clean architecture", "Automation"];
  const cw = (W - 80) / items.length;
  const cols = items.map((s, i) => {
    const x = 40 + i * cw;
    return `${i ? `<path d="M${x} 272V332" stroke="${t.line}"/>` : ""}
    <text x="${x + (i ? 20 : 16)}" y="290" class="mono" font-size="11" style="fill:${t.accent}">${String(i + 1).padStart(2, "0")}</text>
    <text x="${x + (i ? 20 : 16)}" y="318" font-size="16" font-weight="600">${esc(s)}</text>`;
  }).join("");

  const body = `
  <text x="56" y="68" class="label">SHEET 03 — PRINCIPLES</text>
  <text x="48" y="150" class="serif" font-size="88" style="fill:${t.accent}" opacity=".9">“</text>
  <text x="100" y="126" class="serif" font-size="29" style="fill:${t.muted}">A good developer writes code.</text>
  <text x="100" y="170" class="serif" font-size="29">A great engineer builds systems that survive</text>
  <text x="100" y="214" class="serif" font-size="29"><tspan style="fill:${t.accent}" font-style="italic">scale</tspan>, <tspan style="fill:${t.accent}" font-style="italic">chaos</tspan>, and <tspan style="fill:${t.accent}" font-style="italic">time</tspan>.</text>
  <path d="M40 248H960" stroke="${t.line}"/>
  ${cols}`;

  return sheet(t, {
    w: W, h: H, no: 3, title: "Principles",
    desc: "A good developer writes code. A great engineer builds systems that survive scale, chaos, and time. Obsessions: scale, performance, system design, clean architecture, automation.",
    body,
  });
}

mkdirSync(OUT, { recursive: true });
for (const [name, fn] of Object.entries({ "sheet-01-overview": overview, "sheet-02-capabilities": capabilities, "sheet-03-principles": principles })) {
  for (const [mode, t] of Object.entries(THEMES)) {
    const f = `${name}-${mode}.svg`;
    writeFileSync(join(OUT, f), fn(t));
    console.log(f);
  }
}
