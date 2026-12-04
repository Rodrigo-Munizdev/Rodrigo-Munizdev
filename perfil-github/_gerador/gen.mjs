// Gera as imagens SVG do README do perfil no design system do portfólio (00-muniz).
// Uso: node gen.mjs <pasta-de-saida>
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const require = createRequire("C:/Users/digoo/projetos/cdpema-antigo/package.json");
const { chromium } = require("playwright-core");

const IS = readFileSync(resolve(here, "instrument.woff2")).toString("base64");
const JB = readFileSync(resolve(here, "jetbrains.woff2")).toString("base64");

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const page = await browser.newPage();
await page.setContent("<html><body></body></html>");
await page.evaluate(async ({ IS, JB }) => {
  const a = new FontFace("IS", `url(data:font/woff2;base64,${IS})`, { weight: "400 700" });
  const b = new FontFace("JB", `url(data:font/woff2;base64,${JB})`, { weight: "100 800" });
  document.fonts.add(await a.load()); document.fonts.add(await b.load());
}, { IS, JB });

const files = await page.evaluate(({ IS, JB }) => {
  // ---------- tokens do portfólio ----------
  const T = { bg: "#0B0B0B", surface: "#121212", raise: "#1A1A1A", fg: "#EEEEEE", soft: "#C9C9C9", muted: "#9A9A9A",
    faint: "#6E6E6E", line: "rgba(238,238,238,.10)", strong: "#383838", acc: "#22D3EE" };
  const W = 880;
  const EASE = ".16 1 .3 1";
  const cv = document.createElement("canvas").getContext("2d");
  const measure = (txt, font, ls = 0) => { cv.font = font; cv.letterSpacing = ls + "px"; return cv.measureText(txt).width; };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const fonts = `@font-face{font-family:IS;src:url(data:font/woff2;base64,${IS}) format("woff2");font-weight:400 700}
@font-face{font-family:JB;src:url(data:font/woff2;base64,${JB}) format("woff2");font-weight:100 800}
.is{font-family:IS,"Instrument Sans",system-ui,sans-serif}.jb{font-family:JB,"JetBrains Mono",ui-monospace,monospace}`;
  const svg = (h, body, css = "", title = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img"${title ? ` aria-label="${esc(title)}"` : ""}>
<style>${fonts}${css}</style>
<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="18" fill="${T.bg}" stroke="${T.line}"/>
${body}
</svg>`;
  // rótulo em maiúsculas espaçadas, "cara de terminal"
  const label = (x, y, txt, color = T.muted, anchor = "start", size = 11.5) =>
    `<text class="jb" x="${x}" y="${y}" font-size="${size}" font-weight="500" letter-spacing="${size * .2}" fill="${color}" text-anchor="${anchor}">${esc(txt.toUpperCase())}</text>`;
  // título em duas cores: parte clara + parte cinza (padrão "Smart Workflow" do portfólio)
  const head = (x, y, a, b, size = 34) =>
    `<text class="is" x="${x}" y="${y}" font-size="${size}" font-weight="700" letter-spacing="${-size * .035}" fill="${T.fg}">${esc(a)}<tspan fill="${T.muted}">${esc(b)}</tspan></text>`;
  // "r." da assinatura (favicon do portfólio), desenhado num quadrado de 64
  const mark = (cx, cy, s) => `<g transform="translate(${cx - 32 * s} ${cy - 32 * s}) scale(${s})"><path d="M22 47V24M22 33c0-6 5-10 12-10" fill="none" stroke="${T.fg}" stroke-width="8"/><circle cx="42" cy="42.5" r="5" fill="${T.acc}"/></g>`;
  // cantos em "L" das molduras do bento
  const corners = (x, y, w, h, c = T.strong) => {
    const k = 10;
    return `<path d="M${x} ${y + k}V${y}H${x + k}M${x + w - k} ${y}H${x + w}V${y + k}M${x + w} ${y + h - k}V${y + h}H${x + w - k}M${x + k} ${y + h}H${x}V${y + h - k}" fill="none" stroke="${c}" stroke-width="1.2"/>`;
  };
  const files = {};

  // ================= 01 · ABERTURA =================
  {
    const H = 430;
    let size = 104, ls, wR, wM, pillW = 74, gap = 22;
    const F = (s) => `700 ${s}px IS`;
    for (;; size -= 2) {
      ls = -size * .05; wR = measure("RODRIGO", F(size), ls); wM = measure("MUNIZ", F(size), ls);
      if (wR + wM + pillW + gap * 2 <= W - 96) break;
    }
    const total = wR + wM + pillW + gap * 2, x0 = (W - total) / 2, base = 248, cap = size * .72;
    let parts = "", d = 0;
    const letters = (word, xs) => { let x = xs; for (let i = 0; i < word.length; i++) {
      const px = xs + (i ? measure(word.slice(0, i), F(size), ls) : 0);
      parts += `<text class="is l" style="animation-delay:${(d++ * .1).toFixed(2)}s" x="${px.toFixed(1)}" y="${base}" font-size="${size}" font-weight="700" fill="${T.fg}">${word[i]}</text>`;
    } };
    letters("RODRIGO", x0);
    const px = x0 + wR + gap, py = base - cap / 2 - 62;
    const pill = `<g class="l" style="animation-delay:.35s"><rect x="${px}" y="${py}" width="${pillW}" height="124" rx="${pillW / 2}" fill="url(#hatch)" stroke="${T.strong}"/>${mark(px + pillW / 2, py + 62, .62)}</g>`;
    d = 7; letters("MUNIZ", px + pillW + gap);
    const role = "Back-end developer · Java · Spring Boot · SQL · AWS".toUpperCase().split(" ");
    const rs = 13, rls = rs * .22, rFont = `500 ${rs}px JB`;
    const rW = measure(role.join(" "), rFont, rls);
    let rx = (W - rW) / 2, roleSvg = "";
    role.forEach((w, i) => {
      roleSvg += `<text class="jb l" style="animation-delay:${(1.25 + i * .15).toFixed(2)}s" x="${rx.toFixed(1)}" y="${base + 66}" font-size="${rs}" font-weight="500" letter-spacing="${rls}" fill="${w === "·" ? T.faint : T.fg}">${esc(w)}</text>`;
      rx += measure(w + " ", rFont, rls);
    });
    const body = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="${T.raise}"/><line x1="0" y1="0" x2="0" y2="9" stroke="#262626" stroke-width="2"/></pattern></defs>
<text class="jb" x="40" y="52" font-size="15" font-weight="500" fill="${T.fg}">rodrigo<tspan fill="${T.acc}">.</tspan>muniz</text>
${label(W - 40, 51, "Software Engineering · Unoeste", T.muted, "end")}
${parts}${pill}${roleSvg}
${label(40, H - 38, "Ipatinga, MG · Brazil", T.faint)}
${label(W - 40, H - 38, "PT · EN", T.faint, "end")}`;
    const css = `.l{opacity:0;animation:in .5s cubic-bezier(${EASE.replace(/ /g, ",")}) forwards}
@keyframes in{from{opacity:0;filter:blur(10px);transform:translateY(-20px)}to{opacity:1;filter:blur(0);transform:none}}
@media (prefers-reduced-motion:reduce){.l{animation:none;opacity:1}}`;
    files["hero.svg"] = svg(H, body, css, "Rodrigo Muniz, back-end developer: Java, Spring Boot, SQL, AWS");
  }

  // ================= botão LinkedIn (pílula ciano) =================
  {
    const h = 52, txt = "LinkedIn", f = "600 17px IS", tw = measure(txt, f), w = Math.ceil(tw + 18 + 12 + 52);
    files["btn-linkedin.svg"] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="LinkedIn">
<style>${fonts}</style><rect width="${w}" height="${h}" rx="${h / 2}" fill="${T.acc}"/>
<g transform="translate(26 17)" fill="none" stroke="${T.bg}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x=".5" y=".5" width="17" height="17" rx="3.5"/><path d="M5 8v5.5M5 5.2v.1M8.6 13.5V8m0 2.6c0-1.5 1-2.6 2.4-2.6s2.2 1 2.2 2.6v2.9"/></g>
<text class="is" x="${26 + 18 + 12}" y="${h / 2 + 6}" font-size="17" font-weight="600" fill="${T.bg}">${txt}</text></svg>`;
  }

  // ================= 02 · O INVISÍVEL =================
  {
    const H = 360, nodes = ["Browser", "Controller", "Service", "Repository", "Database"];
    const nw = 128, nh = 50, y = 150, gapX = (W - 80 - nw * 5) / 4;
    const xs = nodes.map((_, i) => 40 + i * (nw + gapX));
    const cx = xs.map((x) => x + 20);
    const CYC = 12;
    // pacote: segura em cada estação e viaja com a curva do portfólio (começa rápido, pousa devagar)
    const stops = [[0, 0], [1.2, 0], [1.8, 1], [3.0, 1], [3.6, 2], [4.8, 2], [5.4, 3], [6.6, 3], [7.2, 4], [8.4, 4], [9.6, 0], [12, 0]];
    const kt = stops.map((s) => (s[0] / CYC).toFixed(4)).join(";"), kv = stops.map((s) => cx[s[1]].toFixed(1)).join(";");
    const ks = stops.slice(1).map(() => EASE).join(";");
    const holds = [[[0, 1.2], [9.6, 12]], [[1.8, 3.0]], [[3.6, 4.8]], [[5.4, 6.6]], [[7.2, 8.4]]];
    const lit = (ranges, on, off) => { // animação discreta: "on" dentro dos intervalos
      const t = [0], v = [off]; ranges.forEach(([a, b]) => { t.push(a / CYC, b / CYC); v.push(on, off); });
      const pairs = t.map((k, i) => [k, v[i]]).sort((p, q) => p[0] - q[0]);
      const uniq = []; pairs.forEach((p) => { if (uniq.length && Math.abs(uniq[uniq.length - 1][0] - p[0]) < 1e-6) uniq[uniq.length - 1] = p; else uniq.push(p); });
      return { kt: uniq.map((p) => p[0].toFixed(4)).join(";"), v: uniq.map((p) => p[1]).join(";") };
    };
    let st = "";
    nodes.forEach((n, i) => {
      const a = lit(holds[i], T.acc, T.strong), b = lit(holds[i], T.acc, T.faint);
      st += `<rect x="${xs[i]}" y="${y}" width="${nw}" height="${nh}" rx="${nh / 2}" fill="${T.surface}" stroke="${T.strong}"><animate attributeName="stroke" calcMode="discrete" dur="${CYC}s" repeatCount="indefinite" keyTimes="${a.kt}" values="${a.v}"/></rect>
<circle cx="${xs[i] + 20}" cy="${y + nh / 2}" r="3.5" fill="${T.faint}"><animate attributeName="fill" calcMode="discrete" dur="${CYC}s" repeatCount="indefinite" keyTimes="${b.kt}" values="${b.v}"/></circle>
<text class="jb" x="${xs[i] + 32}" y="${y + nh / 2 + 4.5}" font-size="13" font-weight="500" fill="${T.fg}">${n}</text>`;
    });
    const steps = [
      ["Request", "It all starts with a click.", "The browser sends an HTTP request. This is where the part no one sees gets to work.", [0, 1.8]],
      ["Controller", "The front door.", "The Controller receives the request, validates the data and decides where it goes.", [1.8, 3.6]],
      ["Service", "The business rules.", "The Service holds the decisions: calculations, validations and what the system should do.", [3.6, 5.4]],
      ["Repository", "Talking to the data.", "The Repository turns the request into SQL and talks to the database, never mixing rules and queries.", [5.4, 7.2]],
      ["Database", "Where the information lives.", "The database stores, finds and returns exactly what was asked for.", [7.2, 8.4]],
      ["Response", "200 OK.", "The response travels back in milliseconds. No one sees it, and everything works.", [8.4, 12]],
    ];
    let cap = "";
    steps.forEach(([k, t, dsc, r], i) => {
      const o = lit([r], "1", "0");
      cap += `<g opacity="${i ? 0 : 1}"><animate attributeName="opacity" calcMode="discrete" dur="${CYC}s" repeatCount="indefinite" keyTimes="${o.kt}" values="${o.v}"/>
${label(40, 262, `→ ${k}`, T.acc)}
<text class="is" x="40" y="294" font-size="19" font-weight="600" fill="${T.fg}">${esc(t)}<tspan fill="${T.muted}" font-weight="400" font-size="16"> ${esc(dsc)}</tspan></text></g>`;
    });
    // trilha de progresso embaixo
    const rail = `<line x1="40" y1="324" x2="${W - 40}" y2="324" stroke="${T.strong}" stroke-width="2"/>
<line x1="40" y1="324" x2="40" y2="324" stroke="${T.acc}" stroke-width="2"><animate attributeName="x2" dur="${CYC}s" repeatCount="indefinite" values="40;${W - 40};${W - 40}" keyTimes="0;${(9.6 / CYC).toFixed(4)};1"/></line>`;
    const body = `${label(40, 52, "02 · The invisible", T.acc)}
${head(40, 98, "What happens ", "after the click.")}
<line x1="${cx[0]}" y1="${y + nh / 2}" x2="${cx[4]}" y2="${y + nh / 2}" stroke="${T.strong}" stroke-dasharray="2 6" stroke-linecap="round"/>
${st}
<circle cy="${y + nh / 2}" r="7" fill="${T.acc}" opacity=".18"><animate attributeName="cx" dur="${CYC}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" values="${kv}" keySplines="${ks}"/></circle>
<circle cy="${y + nh / 2}" r="4" fill="${T.acc}"><animate attributeName="cx" dur="${CYC}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" values="${kv}" keySplines="${ks}"/></circle>
${cap}${rail}`;
    files["invisible.svg"] = svg(H, body, "", "A request travels from the browser through Controller, Service and Repository to the database, and returns as 200 OK");
  }

  // ================= 03 · PROJETOS =================
  {
    const H = 410;
    const card = (x, y, w, h, inner, dashed = false, rot = 0) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${dashed ? "none" : T.surface}" stroke="${dashed ? T.strong : T.line}" ${dashed ? 'stroke-dasharray="5 6"' : ""}/>${inner}</g>`;
    const wrap = (txt, font, max) => { const words = txt.split(" "), lines = []; let cur = "";
      words.forEach((w) => { const t = cur ? cur + " " + w : w; if (measure(t, font) > max && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur); return lines; };
    const cx0 = 40, cy0 = 140, cw = 500, ch = 232;
    const desc = wrap("A stock trading web app in Python and Flask, with authentication, a relational SQLite model, real-time portfolio queries and an external quote API.", "400 15.5px IS", cw - 56);
    let tags = "", tx = cx0 + 28;
    ["Python", "Flask", "SQLite", "REST API"].forEach((t) => { const w = measure(t.toUpperCase(), "500 10.5px JB", 1.6) + 22;
      tags += `<rect x="${tx}" y="${cy0 + ch - 50}" width="${w}" height="26" rx="13" fill="none" stroke="${T.strong}"/><text class="jb" x="${tx + 11}" y="${cy0 + ch - 33}" font-size="10.5" font-weight="500" letter-spacing="1.6" fill="${T.soft}">${t.toUpperCase()}</text>`; tx += w + 8; });
    const inner = `${label(cx0 + 28, cy0 + 36, "01 · CS50 · Harvard", T.acc)}
<text class="is" x="${cx0 + 28}" y="${cy0 + 72}" font-size="26" font-weight="700" letter-spacing="-.8" fill="${T.fg}">Finance</text>
${desc.map((l, i) => `<text class="is" x="${cx0 + 28}" y="${cy0 + 102 + i * 22}" font-size="15.5" fill="${T.muted}">${esc(l)}</text>`).join("")}
${tags}`;
    const nx = 570, nw = 270;
    const next = `${label(nx + 26, cy0 + 36, "02 · Your project", T.muted)}
<text class="is" x="${nx + 26}" y="${cy0 + 72}" font-size="22" font-weight="700" letter-spacing="-.6" fill="${T.fg}">Next case</text>
<text class="is" x="${nx + 26}" y="${cy0 + 100}" font-size="15.5" fill="${T.muted}">Have a problem to solve?</text>
<text class="is" x="${nx + 26}" y="${cy0 + 122}" font-size="15.5" fill="${T.muted}">Let's talk on LinkedIn.</text>
<text class="jb" x="${nx + 26}" y="${cy0 + ch - 30}" font-size="13" font-weight="500" fill="${T.acc}">→</text>`;
    const body = `${label(40, 52, "03 · Projects", T.acc)}
${head(40, 98, "Problem, what I did, ", "result.")}
${card(cx0, cy0, cw, ch, inner, false, -1.2)}
${card(nx, cy0 + 8, nw, ch - 16, next, true, 1.5)}`;
    files["projects.svg"] = svg(H, body, "", "Projects: Finance, a stock trading web app built for CS50 at Harvard with Python, Flask and SQLite");
  }

  // ================= 04 · HABILIDADES (diagrama vivo) =================
  {
    const H = 430, L = ["Java", "Spring Boot", "SQL", "REST APIs"], R = ["Unit tests", "AWS", "Git & GitHub", "Claude Code"];
    const ccx = W / 2, ccy = 285, cr = 66, ph = 38, rowGap = 50, y0 = ccy - rowGap * 1.5;
    const pf = "500 13px JB", pw = (t) => measure(t, pf) + 50;
    const busL = ccx - 150, busR = ccx + 150;
    const CYC = 8;
    let g = "", lines = "", dots = "";
    const all = [...L.map((t, i) => ({ t, i, side: -1 })), ...R.map((t, i) => ({ t, i, side: 1 }))];
    all.forEach((n, k) => {
      const w = pw(n.t), y = y0 + n.i * rowGap;
      const x = n.side < 0 ? busL - 34 - w : busR + 34;
      const edgeX = n.side < 0 ? x + w : x;
      const bus = n.side < 0 ? busL : busR;
      const path = `M${edgeX} ${y}H${bus}V${ccy}H${n.side < 0 ? ccx - cr : ccx + cr}`;
      lines += `<path d="${path}" fill="none" stroke="${T.strong}" stroke-width="1.2"/>`;
      const a = k / CYC, b = (k + 1) / CYC;
      const kt = [0, a, b, 1].map((v) => v.toFixed(4));
      const on = (v1, v0) => (k === 0 ? `${v1};${v0};${v0}` : `${v0};${v1};${v0};${v0}`);
      const ktS = (k === 0 ? [0, b, 1] : [0, a, b, 1]).map((v) => v.toFixed(4)).join(";");
      g += `<rect x="${x}" y="${y - ph / 2}" width="${w}" height="${ph}" rx="${ph / 2}" fill="${T.surface}" stroke="${T.strong}"><animate attributeName="stroke" calcMode="discrete" dur="${CYC}s" repeatCount="indefinite" keyTimes="${ktS}" values="${on(T.acc, T.strong)}"/></rect>
<circle cx="${x + 19}" cy="${y}" r="3" fill="${T.faint}"><animate attributeName="fill" calcMode="discrete" dur="${CYC}s" repeatCount="indefinite" keyTimes="${ktS}" values="${on(T.acc, T.faint)}"/></circle>
<text class="jb" x="${x + 31}" y="${y + 4.5}" font-size="13" font-weight="500" fill="${T.fg}">${esc(n.t)}</text>`;
      // ponto de dados viajando do nó até o centro, só na vez dele
      dots += `<circle r="3.5" fill="${T.acc}" opacity="0"><animateMotion dur="${CYC}s" repeatCount="indefinite" path="${path}" calcMode="linear" keyTimes="0;${kt[1]};${(a + .8 / CYC).toFixed(4)};1" keyPoints="0;0;1;1"/><animate attributeName="opacity" calcMode="discrete" dur="${CYC}s" repeatCount="indefinite" keyTimes="${ktS}" values="${on("1", "0")}"/></circle>`;
    });
    const body = `<defs><pattern id="hatch2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="${T.raise}"/><line x1="0" y1="0" x2="0" y2="9" stroke="#262626" stroke-width="2"/></pattern></defs>
${label(40, 52, "04 · Skills", T.acc)}
${head(40, 98, "Clean code ", "behind every screen.")}
<text class="is" x="40" y="134" font-size="15.5" fill="${T.muted}">Back-end with Java and Spring Boot, in well-separated layers, with tests and version control from the first</text>
<text class="is" x="40" y="156" font-size="15.5" fill="${T.muted}">commit. Experience in industrial environments brings a practical eye: automate what repeats.</text>
${lines}${g}
<circle cx="${ccx}" cy="${ccy}" r="${cr}" fill="url(#hatch2)" stroke="${T.strong}"/>
<circle cx="${ccx}" cy="${ccy}" r="${cr + 8}" fill="none" stroke="${T.acc}" stroke-opacity=".0"><animate attributeName="stroke-opacity" values=".35;0" dur="1s" repeatCount="indefinite"/><animate attributeName="r" values="${cr};${cr + 14}" dur="1s" repeatCount="indefinite"/></circle>
${mark(ccx, ccy, 1.15)}
${dots}`;
    files["skills.svg"] = svg(H, body, "", "Skills: Java, Spring Boot, SQL, REST APIs, unit tests, AWS, Git and GitHub, Claude Code");
  }

  // ================= bento: como eu trabalho, certificações, formação, idiomas =================
  {
    const pad = 28;
    const row = (x, y, w, left, right, num) => `${num ? `<text class="jb" x="${x}" y="${y}" font-size="12" font-weight="500" fill="${T.faint}">${num}</text>` : ""}
<text class="is" x="${x + (num ? 36 : 0)}" y="${y}" font-size="15.5" fill="${T.fg}">${left}</text>
${right ? `<text class="jb" x="${x + w}" y="${y}" font-size="11.5" font-weight="500" letter-spacing="1.6" fill="${T.muted}" text-anchor="end">${esc(right.toUpperCase())}</text>` : ""}
<line x1="${x}" y1="${y + 15}" x2="${x + w}" y2="${y + 15}" stroke="${T.line}"/>`;
    const frame = (x, y, w, h, title, inner) => `${corners(x - 6, y - 6, w + 12, h + 12)}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${T.surface}" stroke="${T.line}"/>${label(x + pad, y + 38, title, T.muted)}${inner}`;
    const steps = [["Understand the problem.", "What needs to change, for whom, and how to know it worked."],
      ["Model.", "Separate responsibilities and design the data before the first line of code."],
      ["Build with tests.", "Every rule is born with the test that proves it works."],
      ["Ship and document.", "A clear change history and instructions for whoever comes next."]];
    const fx = 40, fw = W - 80;
    let s = "";
    steps.forEach(([t, d], i) => { s += row(fx + pad, 40 + 80 + i * 40, fw - pad * 2, `<tspan font-weight="600">${esc(t)}</tspan> <tspan fill="${T.muted}">${esc(d)}</tspan>`, null, String(i + 1).padStart(2, "0")); });
    const certs = [["CS50x: Introduction to Computer Science", "Harvard"], ["Java Foundations", "Oracle"], ["AWS Cloud Practitioner Essentials", "AWS"],
      ["Cloud Computing", "Google"], ["Gemini Enterprise Agent Ready", "Google Developer"], ["Claude Code 101", "Anthropic"]];
    const y2 = 40 + 230 + 30;
    let c = "";
    certs.forEach(([n, e], i) => { c += row(fx + pad, y2 + 80 + i * 40, fw - pad * 2, esc(n), e); });
    const y3 = y2 + 315 + 30, half = (fw - 24) / 2;
    const edu = row(fx + pad, y3 + 80, half - pad * 2, "Software Engineering", "Unoeste") + row(fx + pad, y3 + 120, half - pad * 2, "Logistics Technician", "Univitória TEC");
    const lx = fx + half + 24;
    const lang = row(lx + pad, y3 + 80, half - pad * 2, "Portuguese", "Native") + row(lx + pad, y3 + 120, half - pad * 2, "English", "Intermediate");
    const H = y3 + 150 + 40;
    const body = `${frame(fx, 40, fw, 230, "How I work", s)}
${frame(fx, y2, fw, 315, "Certifications", c)}
${frame(fx, y3, half, 150, "Education", edu)}
${frame(lx, y3, half, 150, "Languages", lang)}`;
    files["about.svg"] = svg(H, body, "", "How I work, certifications, education and languages");
  }

  // ================= rodapé: MUNIZ em pontos (halftone) =================
  {
    const H = 330, top = 120;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
    let size = 300; x.font = `700 ${size}px IS`; x.letterSpacing = `${-size * .04}px`;
    while (x.measureText("MUNIZ").width > W - 20) { size -= 4; x.font = `700 ${size}px IS`; x.letterSpacing = `${-size * .04}px`; }
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "alphabetic";
    x.fillText("MUNIZ", W / 2, H + size * .14); // cortado pela borda de baixo
    const img = x.getImageData(0, 0, W, H).data, step = 6.5;
    let dots = "";
    for (let yy = top; yy < H - 2; yy += step) for (let xx = 6; xx < W - 4; xx += step) {
      let sum = 0, n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const px = Math.round(xx + dx), py = Math.round(yy + dy); if (py < H && px < W) { sum += img[(py * W + px) * 4]; n++; } }
      const v = sum / n / 255; if (v > .12) dots += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${(1.05 + v * 1.25).toFixed(2)}"/>`;
    }
    const body = `<defs><clipPath id="clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="17"/></clipPath>
<linearGradient id="wave" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#5A5A5A"/><stop offset=".5" stop-color="${T.acc}"/><stop offset="1" stop-color="#5A5A5A"/>
<animateTransform attributeName="gradientTransform" type="translate" values="-300 0;${W + 300} 0" dur="5s" repeatCount="indefinite"/></linearGradient></defs>
<text class="jb" x="40" y="54" font-size="15" font-weight="500" fill="${T.fg}">rodrigo<tspan fill="${T.acc}">.</tspan>muniz</text>
<text class="is" x="40" y="82" font-size="15" fill="${T.muted}">Back-end developer. Java, Spring Boot, SQL and AWS, from Ipatinga, MG.</text>
${label(W - 40, 54, "© 2026 Rodrigo Muniz", T.muted, "end")}
<g clip-path="url(#clip)"><g fill="url(#wave)">${dots}</g></g>`;
    files["footer.svg"] = svg(H, body, "", "MUNIZ, written in halftone dots");
  }
  return files;
}, { IS, JB });

for (const [name, content] of Object.entries(files)) {
  writeFileSync(resolve(out, name), content);
  console.log(name, (content.length / 1024).toFixed(0) + " KB");
}
await browser.close();
