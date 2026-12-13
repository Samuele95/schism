// Builds the reading room (public/read/) from the skill files in this repository and the content brief.
// Pages rendered from package files carry data-source and are never retyped; pages written
// from the brief carry data-claim on every factual element (site-work/reading-room.md).
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const ROOT = path.resolve(import.meta.dirname, '..');
const PKG = path.resolve(ROOT, '..'); // the repository root: schism/, USAGE.md
const REPO = 'https://github.com/Samuele95/schism';

const CARDS = [
  ['stream-and-capture', 'The residual stream, its writers, and capture'],
  ['response-prefix', 'Response prefix'],
  ['contrast-design', 'Contrast design, presets and splits'],
  ['directions', 'Directions'],
  ['directional-ablation', 'Directional ablation and MPOA'],
  ['ara', 'ARA: Arbitrary-Rank Ablation'],
  ['lora-lifecycle', 'LoRA lifecycle'],
  ['meters', 'Standard meters'],
  ['llm-judges', 'LLM judges and strict testers'],
  ['tpe', 'Multi-objective TPE'],
  ['floor-and-front', 'Floor, tiers, front, vault, head-to-head'],
  ['reproducibility', 'Workbench, pins, manifest, calibration'],
  ['feasibility-and-locate', 'Locating a behaviour, and the feasibility gate'],
  ['wsp-edit', 'WSP-style weight edits'],
  ['semantic-branch', 'The semantic branch'],
];
const ROLES = [
  ['cartographer', 'Cartographer'],
  ['smith', 'Smith'],
  ['operator-compiler', 'Operator compiler'],
  ['tester-behaviour', 'Behaviour tester (T1)'],
  ['tester-preservation', 'Preservation tester (T2)'],
  ['tester-capability', 'Capability tester (T3)'],
  ['tester-goodhart', 'Goodhart tester (T4)'],
  ['arbiter', 'Arbiter'],
];
// the first scene that points to each page (reading-room.md, Film to page)
const BACK = {
  'index.html': 's1', 'branches.html': 's5', 'run.html': 's6', 'cards/contrast-design.html': 's6',
  'cards/feasibility-and-locate.html': 's7', 'cards/floor-and-front.html': 's8', 'coordination.html': 's9',
  'cards/directional-ablation.html': 's10', 'cards/lora-lifecycle.html': 's11',
};

// ------------------------------------------------------------------ the two languages
// English is the source; the Italian room renders brief.it.md and keeps the package files in English.
const CARD_IT = {
  'stream-and-capture': 'Il flusso residuo, i suoi scrittori e la cattura', 'response-prefix': 'Prefisso di risposta',
  'contrast-design': 'Progettare il contrasto: preset e split', directions: 'Direzioni',
  'directional-ablation': 'Ablazione direzionale e MPOA', ara: 'ARA: Arbitrary-Rank Ablation', 'lora-lifecycle': 'Il ciclo di vita di LoRA',
  meters: 'Misuratori standard', 'llm-judges': 'Giudici LLM e tester rigorosi', tpe: 'TPE multiobiettivo',
  'floor-and-front': 'Base, livelli, fronte, caveau, confronto diretto', reproducibility: 'Workbench, versioni fissate, manifest, calibrazione',
  'feasibility-and-locate': 'Localizzare un comportamento e la verifica di fattibilità', 'wsp-edit': 'Modifiche ai pesi in stile WSP',
  'semantic-branch': 'Il ramo semantico',
};
const ROLE_IT = {
  cartographer: 'Cartografo', smith: 'Smith', 'operator-compiler': 'Compilatore di operatori',
  'tester-behaviour': 'Tester del comportamento (T1)', 'tester-preservation': 'Tester della conservazione (T2)',
  'tester-capability': 'Tester delle capacità (T3)', 'tester-goodhart': 'Tester di Goodhart (T4)', arbiter: 'Arbitro',
};
const LANGS = {
  en: {
    out: 'public/read', brief: 'content/brief.md', root: '../', other: { code: 'it', label: 'Italiano', root: '../it/read/' },
    t: {
      index: ['Schism', 'Overview'], skill: ['The skill', 'The skill'], run: ['The run, phase by phase', 'The run'],
      consult: ['Consulting the user', 'Phase 0'], branches: ['Two branches', 'Two branches'], coordination: ['Coordination', 'The tournament'],
      card: 'Technique card', role: 'Role prompt', install: ['Install and run', 'Install and run'], glossary: ['Glossary', 'Glossary'],
      contents: 'Contents', cards: 'Technique cards', roles: 'Roles', using: 'Using it', film: '← the film', toc: 'Reading room',
      skip: 'Skip to the text', kicker: 'reading room', titleSuffix: 'Schism reading room', pn: 'Previous and next', back: '← back to the film',
      rendered: (a) => `Rendered from ${a}, as written.`, getIt: 'Get it', inRoom: 'In the reading room',
      getItBody: (repo) => `Schism lives at <a href="${repo}">github.com/Samuele95/schism</a>, under the MIT licence, by Samuele Stronati. Install the <code>schism/</code> folder next to Alchemist and choose a prompt compiler: <a href="https://samuele95.github.io/prometheus/">Prometheus</a>, or a plain LLM call; <a href="install.html">install and run</a> has the details.`,
      branchesMore: `The full recipe for closed models is in <a href="cards/semantic-branch.html">the semantic-branch card</a>; the residual stream and its writers are in <a href="cards/stream-and-capture.html">the stream card</a>.`,
    },
    cardTitle: (f, t) => t, roleTitle: (f, t) => t,
  },
  it: {
    out: 'public/it/read', brief: 'content/brief.it.md', root: '../../', other: { code: 'en', label: 'English', root: '../../read/' },
    t: {
      index: ['Schism', 'Panoramica'], skill: ['La skill', 'La skill'], run: ["L'esecuzione, fase per fase", "L'esecuzione"],
      consult: ['La consultazione', 'Fase 0'], branches: ['Due rami', 'Due rami'], coordination: ['Coordinamento', 'Il torneo'],
      card: 'Scheda tecnica', role: 'Prompt di ruolo', install: ['Installazione ed esecuzione', 'Installazione ed esecuzione'], glossary: ['Glossario', 'Glossario'],
      contents: 'Indice', cards: 'Schede tecniche', roles: 'Ruoli', using: 'Per usarla', film: '← il film', toc: 'Sala di lettura',
      skip: 'Vai al testo', kicker: 'sala di lettura', titleSuffix: 'Schism, sala di lettura', pn: 'Precedente e successiva', back: '← torna al film',
      rendered: (a) => `Reso da ${a} così com'è scritto, in inglese.`, getIt: 'Come averla', inRoom: 'Nella sala di lettura',
      getItBody: (repo) => `Schism si trova su <a href="${repo}">github.com/Samuele95/schism</a>, con licenza MIT, ed è di Samuele Stronati. Installa la cartella <code>schism/</code> accanto ad Alchemist e scegli un compilatore di prompt, <a href="https://samuele95.github.io/prometheus/">Prometheus</a> oppure una semplice chiamata a un LLM; i dettagli sono in <a href="install.html">installazione ed esecuzione</a>.`,
      branchesMore: `La ricetta completa per i modelli chiusi è nella <a href="cards/semantic-branch.html">scheda del ramo semantico</a>, mentre il flusso residuo e i suoi scrittori sono nella <a href="cards/stream-and-capture.html">scheda sul flusso</a>.`,
    },
    cardTitle: (f) => CARD_IT[f], roleTitle: (f) => ROLE_IT[f],
  },
};

// ------------------------------------------------------------------ pages, in reading order
const pagesFor = (L) => [
  { out: 'index.html', title: L.t.index[0], crumb: L.t.index[1], kind: 'brief', sections: [1, 2, 3, 4, 6] },
  { out: 'skill.html', title: L.t.skill[0], crumb: L.t.skill[1], kind: 'pkg', src: 'schism/SKILL.md' },
  { out: 'consult.html', title: L.t.consult[0], crumb: L.t.consult[1], kind: 'pkg', src: 'schism/references/consult.md' },
  { out: 'run.html', title: L.t.run[0], crumb: L.t.run[1], kind: 'pkg', src: 'schism/references/run-protocol.md' },
  { out: 'branches.html', title: L.t.branches[0], crumb: L.t.branches[1], kind: 'brief', sections: [5] },
  { out: 'coordination.html', title: L.t.coordination[0], crumb: L.t.coordination[1], kind: 'pkg', src: 'schism/references/coordination.md' },
  ...CARDS.map(([f, t]) => ({ out: `cards/${f}.html`, title: L.cardTitle(f, t), crumb: L.t.card, kind: 'pkg', src: `schism/cards/${f}.md` })),
  ...ROLES.map(([f, t]) => ({ out: `roles/${f}.html`, title: L.roleTitle(f, t), crumb: L.t.role, kind: 'pkg', src: `schism/roles/${f}.md` })),
  { out: 'install.html', title: L.t.install[0], crumb: L.t.install[1], kind: 'pkg', src: 'USAGE.md' },
  { out: 'glossary.html', title: L.t.glossary[0], crumb: L.t.glossary[1], kind: 'brief', sections: [12] },
];

// ------------------------------------------------------------------ helpers
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function briefSections(file) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const out = {};
  for (const part of text.split(/^## /m).slice(1)) {
    const m = part.match(/^(\d+)\.\s+(.*)\n([\s\S]*)$/);
    if (m) out[Number(m[1])] = { title: m[2].trim(), body: m[3].trim() };
  }
  return out;
}

// [C-01, C-05] markers → data-claim on the enclosing paragraph, list item or cell; the markers are removed
function claimify(html) {
  return html.replace(/<(p|li|td)([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => {
    const groups = [...inner.matchAll(/\[(C-\d+(?:,\s*C-\d+)*)\]/g)];
    if (!groups.length) return m;
    const ids = [...new Set(groups.flatMap((g) => g[1].split(/,\s*/)))];
    const clean = inner.replace(/\s*\[C-\d+(?:,\s*C-\d+)*\]/g, '');
    return `<${tag}${attrs} data-claim="${ids.join(' ')}">${clean}</${tag}>`;
  });
}

function anchorHeadings(html) {
  return html.replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (m, n, inner) => `<h${n} id="${slug(inner)}">${inner}</h${n}>`);
}

// in package pages, file mentions in code become links to their reading-room page
function linkify(html, prefix) {
  const map = (p) => {
    let m;
    if ((m = p.match(/^(?:schism\/)?cards\/([a-z-]+)\.md$/))) return CARDS.some(([f]) => f === m[1]) && `${prefix}cards/${m[1]}.html`;
    if ((m = p.match(/^(?:schism\/)?roles\/([a-z-]+)\.md$/))) return ROLES.some(([f]) => f === m[1]) && `${prefix}roles/${m[1]}.html`;
    if (/^(?:schism\/)?references\/run-protocol\.md$/.test(p)) return `${prefix}run.html`;
    if (/^(?:schism\/)?references\/coordination\.md$/.test(p)) return `${prefix}coordination.html`;
    if (/^(?:schism\/)?references\/consult\.md$/.test(p)) return `${prefix}consult.html`;
    if (/^(?:schism\/)?SKILL\.md$/.test(p)) return `${prefix}skill.html`;
    if (p === 'USAGE.md') return `${prefix}install.html`;
    return null;
  };
  return html.replace(/<code>([^<]+?)<\/code>/g, (m, inner) => {
    const target = map(inner.split(/[,\s]/)[0]);
    return target ? `<a href="${target}">${m}</a>` : m;
  });
}

function nav(pages, L, current, prefix) {
  const item = (p) => `<li><a href="${prefix}${p.out}"${p.out === current ? ' aria-current="page"' : ''}>${esc(p.title)}</a></li>`;
  const main = pages.filter((p) => !p.out.includes('/') && p.out !== 'install.html' && p.out !== 'glossary.html');
  const cards = pages.filter((p) => p.out.startsWith('cards/'));
  const roles = pages.filter((p) => p.out.startsWith('roles/'));
  const tail = pages.filter((p) => p.out === 'install.html' || p.out === 'glossary.html');
  return `<nav class="toc" aria-label="${L.t.toc}"><details open><summary>${L.t.contents}</summary>
<ul>${main.map(item).join('')}</ul>
<p class="group">${L.t.cards}</p><ul>${cards.map(item).join('')}</ul>
<p class="group">${L.t.roles}</p><ul>${roles.map(item).join('')}</ul>
<p class="group">${L.t.using}</p><ul>${tail.map(item).join('')}</ul>
<a class="film" href="${prefix}../index.html">${L.t.film}</a>
</details></nav>
<script>if (matchMedia('(max-width: 800px)').matches) document.querySelector('.toc details').removeAttribute('open');</script>`;
}

const FAVICON = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 fill=%22%23050506%22/%3E%3Cpath d=%22M16 3v11M16 18v11%22 stroke=%22%23e0402f%22 stroke-width=%222%22/%3E%3Cpath d=%22M5 16h22%22 stroke=%22%23e8e2d4%22 stroke-width=%221%22/%3E%3C/svg%3E';

function page(pages, L, lang, p, i, body, sourceAttr) {
  const prefix = p.out.includes('/') ? '../' : '';
  const prev = pages[i - 1], next = pages[i + 1];
  const back = BACK[p.out];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(p.title)} — ${L.t.titleSuffix}</title>
<meta name="description" content="${L.t.titleSuffix}: ${esc(p.title)}." />
<link rel="alternate" hreflang="${L.other.code}" href="${prefix}${L.other.root}${p.out}" />
<meta name="theme-color" content="#050506" />
<link rel="icon" href="${FAVICON}" />
<link rel="stylesheet" href="${prefix}read.css" />
</head>
<body>
<a class="skip" href="#main">${L.t.skip}</a>
<header class="banner" style="background-image:url(${prefix}${L.root}stills/S9.webp)">
<a class="home" href="${prefix}index.html">SCHISM</a><span class="kicker">${L.t.kicker}</span>
<a class="lang" href="${prefix}${L.other.root}${p.out}" hreflang="${L.other.code}" lang="${L.other.code}">${L.other.label}</a>
</header>
<div class="layout">
${nav(pages, L, p.out, prefix)}
<main id="main"${sourceAttr}>
<p class="crumb">${esc(p.crumb)}</p>
${body}
<nav class="pn" aria-label="${L.t.pn}">${prev ? `<a href="${prefix}${prev.out}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="${prefix}${next.out}">${esc(next.title)} →</a>` : '<span></span>'}</nav>
<a class="back" href="${prefix}../index.html${back ? '#' + back : ''}">${L.t.back}</a>
</main>
</div>
</body>
</html>
`;
}

// ------------------------------------------------------------------ build
let count = 0;
for (const [lang, L] of Object.entries(LANGS)) {
  const OUT = path.join(ROOT, L.out);
  const pages = pagesFor(L);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'cards'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'roles'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'scripts/read.css'), path.join(OUT, 'read.css'));
  const brief = briefSections(L.brief);
  pages.forEach((p, i) => {
    const prefix = p.out.includes('/') ? '../' : '';
    let body, sourceAttr = '';
    if (p.kind === 'pkg') {
      let md = fs.readFileSync(path.join(PKG, p.src), 'utf8');
      md = md.replace(/^---\n[\s\S]*?\n---\n/, ''); // front matter is metadata, not reading
      body = linkify(anchorHeadings(marked.parse(md)), prefix);
      if (lang !== 'en') body = `<div lang="en">\n${body}</div>`; // the package files are in English, rendered as written
      body = `<p class="source">${L.t.rendered(`<a href="${REPO}/blob/main/${esc(p.src)}"><code>${esc(p.src)}</code></a>`)}</p>\n` + body;
      sourceAttr = ` data-source="${esc(p.src)}"`;
    } else {
      const parts = p.sections.map((n) => {
        const s = brief[n];
        if (!s) throw new Error(`${L.brief}: section ${n} missing`);
        const id = n === 3 ? 'what-comes-back' : slug(s.title);
        const heading = p.sections.length > 1 ? `<h2 id="${id}">${esc(s.title)}</h2>\n` : '';
        return heading + marked.parse(s.body);
      });
      body = `<h1>${esc(p.title)}</h1>\n` + claimify(parts.join('\n'));
      if (p.out === 'index.html') {
        body += `\n<h2 id="get-it">${L.t.getIt}</h2>\n<p data-claim="C-73 C-60 C-74">${L.t.getItBody(REPO)}</p>`;
        body += `\n<h2 id="contents">${L.t.inRoom}</h2>\n<ul class="contents">${pages.slice(1).map((q) => `<li><a href="${q.out}">${esc(q.title)}</a></li>`).join('')}</ul>`;
      }
      if (p.out === 'branches.html') body += `\n<p>${L.t.branchesMore}</p>`;
    }
    fs.writeFileSync(path.join(OUT, p.out), page(pages, L, lang, p, i, body, sourceAttr));
    count++;
  });
}
console.log(`reading room: ${count} pages in ${Object.keys(LANGS).length} languages`);
