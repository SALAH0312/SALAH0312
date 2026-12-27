// Dessine chaque carte en clair et en sombre dans profile/cards/, puis écrit README.md.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import * as icones from 'simple-icons';
import subsetFont from 'subset-font';

const ici = new URL('./', import.meta.url);
const cfg = JSON.parse(fs.readFileSync(new URL('config.json', ici)));
const portrait = fs.readFileSync(new URL('portrait.txt', ici), 'utf8').trim().split('\n');
const police = (g) => fs.readFileSync(createRequire(import.meta.url).resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${g}-normal.woff2`));
const P = { 400: police(400), 700: police(700) };

const fichier = new URL('data/github.json', ici);
const gh = fs.existsSync(fichier) ? JSON.parse(fs.readFileSync(fichier)) : null; // sans données, pas de cartes chiffrées

const THEMES = {
  light: { clair: true, fond: '#FBF3EC', bord: '#EAD3CC', encre: '#1E0B0C', gris: '#7A5E5A', accent: '#C40F16', vide: '#F1E2DD', blanc: '#5A0D12',
    carres: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'], visage: ['#6E070B', '#9A0B10', '#C40F16', '#E1141A', '#EC4F4B', '#F08A80', '#F5B0A7'] },
  dark: { clair: false, fond: '#0B0506', bord: '#2A1517', encre: '#FBF3EC', gris: '#A98F8B', accent: '#FF3B40', vide: '#1A0B0C', blanc: '#FBF3EC',
    carres: ['#1A0B0C', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'], visage: ['#3A090C', '#5F0D12', '#8A1016', '#B8141B', '#E1141A', '#FF4247', '#FF8083'] },
};
const LETTRES = { // 5 x 7
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111',
  D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '11111 00100 00100 00100 00100 00100 11111',
  J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10101 10011 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
};
const ech = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let graine = 11;
const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
const carre = (x, y, t, c, extra = '') => `<rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${(t / 5).toFixed(1)}" fill="${c}"${extra}/>`;
const texte = (x, y, s, taille, c, extra = '') => `<text x="${x}" y="${y}" font-size="${taille}" fill="${c}"${extra}>${ech(s)}</text>`;
const d = (s) => ` style="animation-delay:${s.toFixed(2)}s"`;

async function carte(nom, l, h, titre, dessine) {
  for (const [theme, t] of Object.entries(THEMES)) {
    graine = 11;
    const corps = dessine(t, theme);
    const lire = (gras) => [...corps.matchAll(/<text([^>]*)>([^<]*)/g)].filter((m) => m[1].includes('font-weight="700"') === gras).map((m) => m[2]).join('');
    let polices = '';
    for (const [g, s] of [[400, lire(false)], [700, lire(true)]]) if (s) {
      const b = await subsetFont(P[g], s.replace(/&amp;/g, '&'), { targetFormat: 'woff2' });
      polices += `@font-face{font-family:J;font-weight:${g};src:url(data:font/woff2;base64,${b.toString('base64')})}`;
    }
    // L'état de repos est la carte finie ; chaque boucle dure 14 s, dont environ 10 s lisibles.
    const css = `${polices}text{font-family:J,ui-monospace,monospace}
.p{animation:p 13s ease-out infinite both}.f{animation:f 13s ease-out infinite both}.t{transform-box:fill-box;transform-origin:0 0;animation:t 13s ease-in-out infinite both}.o{transform-box:fill-box;transform-origin:0 50%;animation:o 13s ease-in-out infinite both}
@keyframes p{0%{opacity:0}3%,88%{opacity:1}91%,100%{opacity:0}}
@keyframes f{0%{opacity:0;transform:translateX(-14px)}4%,88%{opacity:1;transform:none}91%,100%{opacity:0;transform:none}}
@keyframes t{0%{transform:scaleY(0)}14%,88%{transform:none;opacity:1}91%{transform:none;opacity:0}92%,100%{transform:scaleY(0);opacity:0}}
@keyframes o{0%{transform:scaleX(.1);opacity:0}4%,88%{transform:none;opacity:1}91%,100%{transform:none;opacity:0}}
.r{opacity:0;animation:r 13s linear infinite both}.s{opacity:0;animation:s 13s linear infinite both}.b{animation:b 13s cubic-bezier(.3,1.2,.5,1) infinite both}
@keyframes r{0%{opacity:0}2%,11%{opacity:1}14%,100%{opacity:0}}
@keyframes s{0%,20%{opacity:0}22%{opacity:.75}26%,100%{opacity:0}}
@keyframes b{0%{opacity:0;transform:translateY(-70px)}4%,88%{opacity:1;transform:none}91%,100%{opacity:0;transform:none}}
@media(prefers-reduced-motion:reduce){.p,.f,.t,.o,.r,.s,.b{animation:none}}`;
    fs.writeFileSync(new URL(`cards/${nom}-${theme}.svg`, ici), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}" width="${l}" height="${h}" role="img" aria-label="${ech(titre)}"><style>${css}</style><rect x="1" y="1" width="${l - 2}" height="${h - 2}" rx="16" fill="${t.fond}" stroke="${t.bord}" stroke-width="2"/>${corps}</svg>\n`);
  }
}

const G = ' font-weight="700"';
const entete = (t, nom, cmd, x = 32, y = 42) => carre(x, y - 13, 14, t.accent) + texte(x + 26, y, nom, 20, t.encre, G) + texte(x + 26 + nom.length * 12 + 16, y, cmd, 17, t.gris);
const lum = (h) => { const [r, g, b] = [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const teinte = (h, t) => (t.clair ? lum(h) > 0.72 : lum(h) < 0.2) ? t.encre : `#${h}`;
const base = 'M12 2C7 2 3 3.6 3 5.500v13C3 20.400 7 22 12 22s9-1.600 9-3.500v-13C21 3.600 17 2 12 2Zm0 2c4.400 0 7 1.200 7 1.500S16.400 7 12 7 5 5.800 5 5.500 7.600 4 12 4ZM5 8c1.700.700 4.200 1 7 1s5.300-.300 7-1v4c0 .300-2.600 1.500-7 1.500S5 12.300 5 12Zm0 6.500c1.700.700 4.200 1 7 1s5.300-.300 7-1v4c0 .300-2.600 1.500-7 1.500s-7-1.200-7-1.500Z';
const logo = (ic, x, y, e, t) => `<path transform="translate(${x} ${y}) scale(${e})" d="${ic ? icones[ic].path : base}" fill="${ic ? teinte(icones[ic].hex, t) : t.accent}"/>`;

fs.rmSync(new URL('cards/', ici), { recursive: true, force: true });
fs.mkdirSync(new URL('cards/', ici), { recursive: true });

await carte('header', 1280, 420, `${cfg.nomComplet}, ${cfg.role}, ${cfg.lieu}`, (t) => {
  let s = '';
  const grain = [...Array(10)].map(() => []);
  portrait.forEach((r, y) => [...r].forEach((c, x) => { if (+c) grain[Math.floor(hasard() * 10)].push(carre(36 + x * 9, 30 + y * 9, 7.8, t.visage[c - 1])); }));
  grain.forEach((v, k) => (s += `<g class="p"${d(k * 0.13)}>${v.join('')}</g>`));
  const pas = 27, cols = 30, rangs = 9, x0 = 436, y0 = 44, lettres = {}, eclat = {}, bruit = [[], [], [], []];
  for (let x = 0; x < cols; x++) for (let y = 0; y < rangs; y++) {
    if (hasard() < 0.62) bruit[Math.floor(hasard() * 4)].push(carre(x0 + x * pas, y0 + y * pas, 23, t.carres[1 + Math.floor(hasard() * 4)]));
  }
  bruit.forEach((v, k) => (s += `<g class="r" opacity="0"${d(k * 0.12)}>${v.join('')}</g>`));
  const debut = Math.floor((cols - (cfg.nom.length * 6 - 1)) / 2);
  [...cfg.nom].forEach((l, j) => LETTRES[l].split(' ').forEach((r, y) => [...r].forEach((b, x) => {
    if (!+b) return;
    const c = debut + j * 6 + x, a = [x0 + c * pas, y0 + (1 + y) * pas, 24.5];
    (lettres[c] ??= []).push(carre(...a, hasard() > 0.8 ? t.carres[4] : t.carres[3]));
    (eclat[c] ??= []).push(carre(...a, t.clair ? '#fff' : '#FFD9D6'));
  })));
  for (const [c, v] of Object.entries(lettres)) s += `<g class="p"${d(1.2 + c * 0.045)}>${v.join('')}</g><g class="s" opacity="0"${d(c * 0.035)}>${eclat[c].join('')}</g>`;
  return s + `<g class="f"${d(2.4)}>${texte(x0, 336, cfg.role, 25, t.encre, G)}${carre(x0, 360, 14, t.accent)}${texte(x0 + 26, 374, cfg.lieu, 19, t.gris)}</g>`;
});

const pasJ = 46;
await carte('about', 1280, 100 + cfg.journal.length * pasJ, `Journal : ${cfg.journal.map((j) => `${j.message}, ${j.date}`).join(' ; ')}`, (t) => {
  let s = entete(t, 'about', 'git log --graph') + `<rect class="t" x="50" y="92" width="4" height="${(cfg.journal.length - 1) * pasJ}" fill="${t.carres[3]}"/>`;
  cfg.journal.forEach((j, i) => {
    const y = 92 + i * pasJ, h = createHash('sha1').update(j.message).digest('hex').slice(0, 7), tete = '(HEAD -> main)';
    const noeud = i ? carre(43, y - 9, 18, t.carres[3]) : `<rect x="44.500" y="${y - 7.5}" width="15" height="15" rx="3" fill="${t.fond}" stroke="${t.accent}" stroke-width="3"/>`;
    s += `<g class="f"${d(0.2 + i * 0.32)}>${noeud}${texte(84, y + 7, h, 20, t.gris)}${i ? '' : texte(184, y + 7, tete, 20, t.accent, G)}${texte(i ? 184 : 368, y + 7, j.message, 20, t.encre, G)}${texte(1244, y + 7, j.date, 17, t.gris, ' text-anchor="end"')}</g>`;
  });
  return s;
});

await carte('stack', 1280, 342, `Outils : ${cfg.outils.map((o) => o[0]).join(', ')}`, (t) => entete(t, 'stack', `ls ~/stack | wc -l  ${cfg.outils.length}`) + cfg.outils.map(([nom, ic], i) => {
  const x = 32 + (i % 8) * 153.3, y = 68 + Math.floor(i / 8) * 128;
  return `<g class="o"${d(i * 0.11)}><rect x="${x}" y="${y}" width="143" height="118" rx="8" fill="${t.vide}"/>${logo(ic, x + 47.5, y + 20, 2, t)}${texte(x + 71.500, y + 98, nom, 16, t.encre, `${G} text-anchor="middle"`)}</g>`;
}).join(''));

if (gh) {
  const max = Math.log(1 + Math.max(10, ...Object.values(gh.stats)));
  await carte('stats', 630, 350, `Statistiques : ${Object.entries(gh.stats).map(([k, v]) => `${v} ${k}`).join(', ')}`, (t) => entete(t, 'stats', 'public') + Object.entries(gh.stats).map(([k, v], i) => {
    const x = 34 + i * 116, n = v ? Math.max(1, Math.round((13 * Math.log(1 + v)) / max)) : 0;
    let s = `<rect x="${x}" y="296" width="94" height="3" rx="1.500" fill="${t.carres[1]}"/>`;
    for (let b = 0; b < n; b++) s += `<g class="b"${d(0.2 + i * 0.15 + b * 0.09)}>${[0, 1, 2, 3].map((c) => carre(x + c * 24, 278 - b * 15, 22, t.carres[b === n - 1 ? 4 : 3]).replace(/height="22"/, 'height="13"')).join('')}</g>`;
    return s + `<g class="p"${d(0.5 + i * 0.15 + n * 0.09)}>${texte(x + 47, 268 - Math.max(0, n - 1) * 15, String(v), 20, t.encre, `${G} text-anchor="middle"`)}</g>` + texte(x + 47, 324, k, 17, t.gris, ' text-anchor="middle"');
  }).join(''));

  const tri = Object.entries(gh.langues).sort((a, b) => b[1] - a[1]), somme = tri.reduce((s, l) => s + l[1], 0) || 1;
  const parts = tri.slice(0, 5).map(([nom, n]) => ({ nom, pc: (100 * n) / somme }));
  if (tri.length > 5) parts.push({ nom: 'autres', pc: (100 * tri.slice(5).reduce((s, l) => s + l[1], 0)) / somme });
  parts.forEach((p) => (p.n = Math.floor(p.pc)));
  [...parts].sort((a, b) => b.pc % 1 - (a.pc % 1)).slice(0, 100 - parts.reduce((s, p) => s + p.n, 0)).forEach((p) => p.n++);
  await carte('languages', 630, 350, `Langages : ${parts.map((p) => `${p.nom} ${p.pc.toFixed(1)} %`).join(', ')}`, (t) => {
    const c = [t.carres[3], t.blanc, t.carres[2], t.carres[4], t.gris, t.carres[1]], cases = parts.flatMap((p, i) => Array(p.n).fill(c[i]));
    let s = entete(t, 'languages', '1 carré = 1 %');
    for (let i = 0; i < 100; i++) s += carre(34 + (i % 10) * 26, 68 + Math.floor(i / 10) * 26, 23, t.vide) + (cases[i] ? carre(34 + (i % 10) * 26, 68 + Math.floor(i / 10) * 26, 23, cases[i], ` class="p"${d(0.2 + i * 0.022)}`) : '');
    return s + parts.map((p, i) => `<g class="f"${d(0.5 + i * 0.25)}>${carre(322, 78 + i * 38, 14, c[i])}${texte(346, 91 + i * 38, p.nom.length > 16 ? `${p.nom.slice(0, 15)}…` : p.nom, 17, t.encre)}${texte(598, 91 + i * 38, `${p.pc.toFixed(1)} %`, 16, t.gris, ' text-anchor="end"')}</g>`).join('');
  });

  const jours = gh.semaines.flat(), series = [];
  jours.forEach((j) => { if (j.n) { const s = series.at(-1); s?.ouverte ? s.jours.push(j.date) : series.push({ ouverte: true, jours: [j.date] }); } else if (series.length) series.at(-1).ouverte = false; });
  const longue = series.reduce((a, b) => (b.jours.length > a.length ? b.jours : a), []);
  // aujourd'hui peut encore être vide : la série en cours s'arrête alors à hier
  const fin = jours.at(-1)?.n ? jours.at(-1) : jours.at(-2), courante = series.at(-1)?.jours.at(-1) === fin?.date ? series.at(-1).jours : [];
  const MOIS = ['jan', 'fév', 'mar', 'avr', 'mai', 'juin', 'juil', 'août', 'sep', 'oct', 'nov', 'déc'];
  const jm = (x) => `${+x.slice(8)} ${MOIS[+x.slice(5, 7) - 1]}`, periode = (l) => (l.length ? `${jm(l[0])} au ${jm(l.at(-1))}` : 'aucune'), pl = (n) => `${n} jour${n > 1 ? 's' : ''}`;
  await carte('streak', 1280, 250, `${gh.total} contributions en un an, plus longue série ${pl(longue.length)}, série en cours ${pl(courante.length)}`, (t) => {
    let s = entete(t, 'streak', 'un an de contributions'), avant = -9;
    gh.semaines.forEach((sem, x) => {
      const m = +sem[0].date.slice(5, 7) - 1;
      if ((!x || +gh.semaines[x - 1][0].date.slice(5, 7) - 1 !== m) && x - avant > 2) { s += texte(34 + x * 17.4, 82, MOIS[m], 14, t.gris); avant = x; }
      const plein = [];
      sem.forEach((j) => { const y = new Date(j.date).getUTCDay(), a = [34 + x * 17.4, 92 + y * 18, 15]; s += carre(...a, t.carres[0]); if (j.n) plein.push(carre(...a, t.carres[j.niveau])); const k = longue.indexOf(j.date); if (k >= 0 && longue.length > 1) plein.push(carre(...a, t.clair ? '#5A0D12' : '#FFC9C5', ` class="p"${d(2.4 + k * Math.min(0.12, 2 / longue.length))}`)); });
      if (plein.length) s += `<g class="p"${d(0.2 + x * 0.03)}>${plein.join('')}</g>`;
    });
    [[String(gh.total), 'contributions en un an'], [pl(courante.length), `en cours, ${periode(courante)}`], [pl(longue.length), `record, ${periode(longue)}`]].forEach(([a, b], i) => (s += `<g class="f"${d(1 + i * 0.4)}>${texte(984, 84 + i * 58, a, 24, i ? t.encre : t.accent, G)}${texte(984, 105 + i * 58, b, 14.5, t.gris)}</g>`));
    return s;
  });
}

await carte('projects', 1280, 66, 'Projets', (t) => entete(t, 'projects', 'gh repo list --pinned'));
for (const p of cfg.projets) await carte(`projet-${p.id}`, p.large ? 1280 : 630, 186, `${p.nom} : ${p.texte}`, (t) => {
  let s = `<path transform="translate(32 30) scale(1.500)" d="M2 2.500A2.500 2.500 0 0 1 4.500 0h8.750a.750.750 0 0 1 .750.750v12.500a.750.750 0 0 1-.750.750h-2.500v-1.500h1.750v-2h-8a1 1 0 0 0-.714 1.700.750.750 0 1 1-1.072 1.050A2.500 2.500 0 0 1 2 11.500Zm10.500-1h-8a1 1 0 0 0-1 1v6.708A2.500 2.500 0 0 1 4.500 9h8Z" fill="${t.gris}"/>`;
  s += texte(66, 50, p.nom, 23, t.accent, G) + texte(p.large ? 1248 : 598, 49, p.etat, 15, t.gris, ' text-anchor="end"') + `<g class="f"${d(0.3)}>${texte(32, 94, p.texte, 18.5, t.encre)}</g>`;
  let x = 58 + p.langue.length * 10.2 + 24;
  s += carre(32, 136, 14, t.accent, ` class="p"${d(0.6)}`) + texte(56, 149, p.langue, 17, t.encre, G);
  p.tags.forEach((g, i) => { s += `<g class="p"${d(0.8 + i * 0.2)}>${texte(x, 149, g, 15.5, t.gris)}</g>`; x += g.length * 9.3 + 22; });
  return s;
});

for (const l of cfg.liens) await carte(`lien-${l.id}`, 410, 84, l.texte, (t) => { const x = 205 - (l.texte.length * 13.2 + 44) / 2; return logo(l.icone, x, 28, 1.17, t).replace(/fill="[^"]*"\/>$/, `fill="${t.accent}"/>`) + texte(x + 44, 50, l.texte, 22, t.encre, G); });

await carte('footer', 1280, 150, 'git push origin main : Everything up-to-date', (t) => {
  let s = texte(34, 48, '$', 20, t.accent, G) + texte(58, 48, 'git push origin main', 20, t.encre, G);
  for (let i = 0; i < 61; i++) s += carre(34 + i * 19.9, 70, 17, t.carres[0]) + carre(34 + i * 19.9, 70, 17, t.carres[i > 57 ? 4 : 3], ` class="p"${d(0.2 + i * 0.035)}`);
  return s + `<g class="p"${d(2.5)}>${texte(34, 122, 'Everything up-to-date', 18, t.accent)}</g>`;
});

const image = (nom, alt, l) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${nom}-dark.svg"><img src="profile/cards/${nom}-light.svg" width="${l}" alt="${ech(alt)}"></picture>`;
const lien = (url, contenu) => `<a href="${ech(url)}">${contenu}</a>`;
const lignes = [
  image('header', `${cfg.nomComplet}, ${cfg.role}, ${cfg.lieu}`, '100%'),
  image('about', cfg.journal.map((j) => `${j.message} (${j.date})`).join('. '), '100%'),
  image('stack', `Outils : ${cfg.outils.map((o) => o[0]).join(', ')}`, '100%'),
  ...(gh ? [image('stats', `Statistiques : ${Object.entries(gh.stats).map(([k, v]) => `${v} ${k}`).join(', ')}`, '49%'), image('languages', 'Langages utilisés dans les dépôts publics', '49%'), image('streak', `${gh.total} contributions en un an`, '100%')] : []),
  image('projects', 'Projets', '100%'),
  ...cfg.projets.map((p) => lien(p.lien, image(`projet-${p.id}`, `${p.nom} : ${p.texte}`, p.large ? '100%' : '49%'))),
  ...cfg.liens.map((l) => lien(l.lien, image(`lien-${l.id}`, l.texte, '32%'))),
  image('footer', 'git push origin main, Everything up-to-date', '100%'),
];
fs.writeFileSync(new URL('../README.md', ici), `<!-- Fichier généré : modifie profile/config.json, les cartes se redessinent après le push. -->\n<p align="center">\n${lignes.join('\n')}\n</p>\n`);
