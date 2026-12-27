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

const THEMES = {
  light: { fond: '#f7f8fd', bord: '#d9deee', encre: '#0b1020', gris: '#565d76', accent: '#2a3fe8', ambre: '#a85b00', vide: '#e5e9f6',
    carres: ['#e5e9f6', '#b9c3fb', '#7c8df7', '#2a3fe8', '#16218f'], visage: ['#111a6e', '#1f2fb4', '#2f44e6', '#5a6cf2', '#8896f7', '#b0bafa', '#cdd4fc'] },
  dark: { fond: '#080b16', bord: '#232839', encre: '#eef0f8', gris: '#a0a6ba', accent: '#93a1ff', ambre: '#ffb354', vide: '#11162a',
    carres: ['#11162a', '#1b2566', '#2736ad', '#4055f5', '#93a1ff'], visage: ['#18205a', '#212d8a', '#2b3cc4', '#4055f5', '#6d7ef9', '#a0acfc', '#dce1ff'] },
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
.p{animation:p 14s ease-out infinite both}.f{animation:f 14s ease-out infinite both}.t{transform-box:fill-box;transform-origin:0 0;animation:t 14s ease-in-out infinite both}.o{transform-box:fill-box;transform-origin:0 50%;animation:o 14s ease-in-out infinite both}
@keyframes p{0%{opacity:0}3%,88%{opacity:1}91%,100%{opacity:0}}
@keyframes f{0%{opacity:0;transform:translateX(-14px)}4%,88%{opacity:1;transform:none}91%,100%{opacity:0;transform:none}}
@keyframes t{0%{transform:scaleY(0)}14%,88%{transform:none;opacity:1}91%{transform:none;opacity:0}92%,100%{transform:scaleY(0);opacity:0}}
@keyframes o{0%{transform:scaleX(.1);opacity:0}4%,88%{transform:none;opacity:1}91%,100%{transform:none;opacity:0}}
@media(prefers-reduced-motion:reduce){.p,.f,.t,.o{animation:none}}`;
    fs.writeFileSync(new URL(`cards/${nom}-${theme}.svg`, ici), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}" width="${l}" height="${h}" role="img" aria-label="${ech(titre)}"><style>${css}</style><rect x="1" y="1" width="${l - 2}" height="${h - 2}" rx="16" fill="${t.fond}" stroke="${t.bord}" stroke-width="2"/>${corps}</svg>\n`);
  }
}

fs.mkdirSync(new URL('cards/', ici), { recursive: true });

await carte('header', 1280, 420, `${cfg.nom.join(' ')}, ${cfg.role}, ${cfg.lieu}`, (t) => {
  let s = '';
  // portrait : le fond reste vide, le visage se compose par diagonales
  const diag = {};
  portrait.forEach((r, y) => [...r].forEach((c, x) => {
    s += +c ? '' : carre(30 + x * 9, 30 + y * 9, 7.6, t.vide);
    if (+c) (diag[x + y] ??= []).push(carre(30 + x * 9, 30 + y * 9, 7.6, t.visage[c - 1]));
  }));
  for (const [k, v] of Object.entries(diag)) s += `<g class="p"${d(k * 0.018)}>${v.join('')}</g>`;
  // nom : un graphe de contributions au hasard, dans lequel les lettres s'allument
  const pas = 18, cols = 45, rangs = 17, x0 = 436, y0 = 32, allume = new Set();
  cfg.nom.forEach((mot, i) => [...mot].forEach((l, j) => LETTRES[l].split(' ').forEach((r, y) => [...r].forEach((b, x) => +b && allume.add(`${1 + j * 6 + x},${1 + i * 8 + y}`)))));
  const colonnes = {};
  for (let x = 0; x < cols; x++) for (let y = 0; y < rangs; y++) {
    const px = x0 + x * pas, py = y0 + y * pas, h = hasard();
    s += carre(px, py, 15, h > 0.93 ? t.carres[1] : t.carres[0]);
    if (allume.has(`${x},${y}`)) (colonnes[x] ??= []).push(carre(px, py, 15, t.accent));
  }
  for (const [x, v] of Object.entries(colonnes)) s += `<g class="p"${d(0.5 + x * 0.035)}>${v.join('')}</g>`;
  return s + texte(x0, 376, `${cfg.role}, ${cfg.lieu}`, 27, t.encre, ' font-weight="700"');
});

await carte('about', 1280, 340, `Journal : ${cfg.journal.map((j) => `${j.message}, ${j.date}`).join(' ; ')}`, (t) => {
  let s = texte(40, 54, '$ git log --graph', 22, t.gris);
  s += `<rect class="t" x="48" y="94" width="4" height="${(cfg.journal.length - 1) * 50}" rx="2" fill="${t.carres[3]}"/>`;
  cfg.journal.forEach((j, i) => {
    const y = 94 + i * 50, h = createHash('sha1').update(j.message).digest('hex').slice(0, 7);
    s += `<g class="f"${d(0.2 + i * 0.35)}>${carre(41, y - 9, 18, i ? t.accent : t.ambre)}${texte(84, y + 8, h, 22, t.ambre)}${texte(204, y + 8, j.message, 22, t.encre, i ? '' : ' font-weight="700"')}${texte(1240, y + 8, j.date, 20, t.gris, ' text-anchor="end"')}</g>`;
  });
  return s;
});

await carte('stack', 1280, 190, `Outils : ${cfg.outils.map((o) => o[0]).join(', ')}`, (t) => cfg.outils.map(([nom, ic], i) => {
  const x = 34 + i * 153, base = '<path d="M12 2C7 2 3 3.6 3 5.5v13C3 20.4 7 22 12 22s9-1.6 9-3.5v-13C21 3.6 17 2 12 2Zm0 2c4.400 0 7 1.200 7 1.500S16.400 7 12 7 5 5.800 5 5.500 7.600 4 12 4ZM5 8c1.700.700 4.200 1 7 1s5.300-.300 7-1v4c0 .300-2.600 1.500-7 1.500S5 12.300 5 12Zm0 6.500c1.700.700 4.200 1 7 1s5.300-.300 7-1v4c0 .300-2.600 1.500-7 1.500s-7-1.200-7-1.500Z"/>';
  return `<g class="o"${d(i * 0.13)}><rect x="${x}" y="28" width="141" height="134" rx="12" fill="${t.vide}"/><g transform="translate(${x + 46.5} 48) scale(2)" fill="${t.accent}">${ic ? `<path d="${icones[ic].path}"/>` : base}</g>${texte(x + 70.5, 138, nom, 17, t.encre, ' text-anchor="middle"')}</g>`;
}).join(''));

for (const p of cfg.projets) await carte(`projet-${p.id}`, 630, 214, `${p.nom} : ${p.texte}`, (t) => {
  let s = texte(32, 58, p.nom, 29, t.encre, ' font-weight="700"') + texte(32, 98, p.texte, 19.5, t.gris);
  s += `<g class="p"${d(0.3)}>${carre(32, 124, 15, t.ambre)}</g>` + texte(58, 138, p.langue, 18, t.encre);
  let x = 32;
  p.tags.forEach((g, i) => { const l = g.length * 9.7 + 28; s += `<g class="f"${d(0.5 + i * 0.2)}><rect x="${x}" y="160" width="${l}" height="32" rx="8" fill="${t.vide}"/>${texte(x + 14, 182, g, 16, t.accent)}</g>`; x += l + 10; });
  return s;
});

for (const l of cfg.liens) await carte(`lien-${l.id}`, 630, 88, l.texte, (t) => carre(34, 34, 20, t.ambre, ` class="p"${d(0.2)}`) + texte(74, 53, l.texte, 25, t.encre, ' font-weight="700"') + `<path d="M572 32l12 12-12 12" fill="none" stroke="${t.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);

await carte('footer', 1280, 140, 'git push origin main : tout est à jour', (t) => {
  let s = texte(40, 50, '$ git push origin main', 22, t.gris);
  for (let i = 0; i < 60; i++) s += carre(40 + i * 20, 68, 16, t.carres[0]) + carre(40 + i * 20, 68, 16, i === 59 ? t.ambre : t.carres[Math.min(4, 1 + Math.floor(i / 15))], ` class="p"${d(i * 0.035)}`);
  return s + `<g class="p"${d(2.3)}>${texte(40, 116, 'Everything up-to-date', 20, t.encre)}</g>`;
});

const image = (nom, alt, l) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${nom}-dark.svg"><img src="profile/cards/${nom}-light.svg" width="${l}" alt="${ech(alt)}"></picture>`;
const lien = (url, contenu) => `<a href="${url}">${contenu}</a>`;
fs.writeFileSync(new URL('../README.md', ici), `<!-- Fichier généré : modifie profile/config.json, puis lance npm run build. -->
${image('header', `${cfg.nom.join(' ')}, ${cfg.role}, ${cfg.lieu}`, '100%')}
${image('about', cfg.journal.map((j) => `${j.message} (${j.date})`).join('. '), '100%')}
${image('stack', `Outils : ${cfg.outils.map((o) => o[0]).join(', ')}`, '100%')}
<p align="center">
${cfg.projets.map((p) => lien(p.lien, image(`projet-${p.id}`, `${p.nom} : ${p.texte}`, '49%'))).join('\n')}
${cfg.liens.map((p) => lien(p.lien, image(`lien-${p.id}`, p.texte, '49%'))).join('\n')}
</p>
${image('footer', 'git push origin main, tout est à jour', '100%')}
`);
