/* Animations du labo : les défenses immunitaires. Chaque film est une fonction de l'avancement v, de 0 à 100 : on peut donc le lire, l'arrêter ou le parcourir au curseur.
   { id, ch, t titre, s sous-titre, pas [[début, nom court, légende]], vue(v), q, o [bonne réponse, autres], ex explication, lim limites }. */
const ANIMS = (() => {
  const CO = '#6F8DB8', CF = '#E1EAF5', NU = '#8FA8CF', NB = '#5D7BA8', VB = '#3F8A62', VF = '#7CC49C', N = '#2E4066';
  const p = (d, f = 'none', s = N, w = 1.8, o = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const c = (x, y, r, f = 'none', s = N, w = 1.8, o = '') => `<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${Math.max(0, r).toFixed(1)}" fill="${f}" stroke="${s}" stroke-width="${w}" ${o}/>`;
  const g = (x, y, a, s, d, op = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})" opacity="${Math.max(0, Math.min(1, op)).toFixed(2)}">${d}</g>`;
  const k = (v, a, b) => { const x = Math.max(0, Math.min(1, (v - a) / (b - a))); return x * x * (3 - 2 * x); }, m = (a, b, x) => a + (b - a) * x;
  const fond = (v, suite = '') => '<defs><radialGradient id="fce" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#F7FAFE"/><stop offset="1" stop-color="#CBD9EC"/></radialGradient><radialGradient id="fba" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#B5E3C8"/><stop offset="1" stop-color="#5FAE84"/></radialGradient><radialGradient id="fno" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#B3C6E4"/><stop offset="1" stop-color="#7C97C4"/></radialGradient><radialGradient id="fco" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#FFF6EE"/><stop offset="1" stop-color="#F6CDB4"/></radialGradient><radialGradient id="flt" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#F4ECFB"/><stop offset="1" stop-color="#CDB4E4"/></radialGradient></defs><rect width="320" height="220" fill="#FFFCF8"/>'
    + [[18, 24], [300, 30], [290, 200], [30, 204], [160, 12], [250, 18], [70, 212], [210, 210]].map((q, i) => c(q[0] + 3 * Math.sin(v / 9 + i), q[1] + 3 * Math.cos(v / 11 + i * 2), 2 + i % 3, '#FBE3DA', '#F2CDBF', .8)).join('') + suite;
  /* Bactérie : bâtonnet vert, cils et points, comme dans l'illustration de la fiche */
  const cils = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * Math.PI, x = Math.cos(a) * 21, y = Math.sin(a) * 10; return `M${x.toFixed(1)} ${y.toFixed(1)}L${(x * 1.24 + 1.5 * Math.sin(i * 3)).toFixed(1)} ${(y * 1.6).toFixed(1)}`; }).join('');
  const bacterie = p(cils, 'none', VB, 1.5) + `<rect x="-21" y="-10" width="42" height="20" rx="10" fill="url(#fba)" stroke="${VB}" stroke-width="2"/>` + [[-11, 2], [-3, -3], [5, 3], [12, -2], [0, 5]].map(a => c(a[0], a[1], 1.4, VB, VB, 0)).join('') + p('M-12 -6H4', 'none', '#fff', 2, 'opacity=".7"');
  const demi = s => p(s < 0 ? 'M-2 -10H-11A10 10 0 0 0 -11 10H-1L-4 5L1 1L-4 -3z' : 'M2 -10H11A10 10 0 0 1 11 10H3L6 5L1 0L6 -4z', 'url(#fba)', VB, 1.8) + c(s * 11, 2, 1.4, VB, VB, 0);

  /* ---------- Phagocytose ---------- */
  const phago = v => {
    const ad = k(v, 0, 22), ing = k(v, 26, 42), fer = k(v, 38, 50), dig = k(v, 56, 74), rej = k(v, 78, 90), X0 = 124, Y0 = 112, R = 68;
    const bx = m(m(292, 219, ad), 158, k(v, 30, 50)), by = m(m(58, 110, ad), 112, ing) + (v < 22 ? 4 * Math.sin(v / 3) : 0), ba = m(m(70, 90, ad), 8, k(v, 26, 44));
    const P = []; for (let i = 0; i < 96; i++) { const a = i / 96 * 2 * Math.PI, d = a > Math.PI ? a - 2 * Math.PI : a; let q = R + 2.6 * Math.sin(6 * a + v / 9) + 1.6 * Math.sin(9 * a - v / 13);
      const bras = ing * (1 - k(v, 46, 54)), e = m(.5, .1, fer); q += 44 * bras * Math.exp(-(((Math.abs(d) - e) / .25) ** 2)) - 30 * bras * (1 - fer) * Math.exp(-((d / .24) ** 2));
      const so = rej * (1 - k(v, 94, 100)); q -= 24 * so * Math.exp(-((d / .3) ** 2)); q += 7 * so * Math.exp(-(((Math.abs(d) - .52) / .16) ** 2)); P.push([X0 + q * Math.cos(a), Y0 + q * Math.sin(a) * .98]); }
    const cell = 'M' + P.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L') + 'z', vac = k(v, 46, 54), vx = m(158, 188, k(v, 74, 84)), ouv = rej;
    const noyau = p('M84 66C98 52 124 58 118 76C112 88 96 88 97 104C98 120 120 120 120 140C118 158 88 156 80 140C72 124 84 118 78 104C72 90 74 76 84 66z', 'url(#fno)', NB, 1.8) + p('M90 70Q98 62 108 66', 'none', '#fff', 2.4, 'opacity=".6"');
    const lyso = [[128, 62, 0], [150, 158, 1], [114, 162, 2]].map(([x, y, i]) => { const q = k(v, 54 + i * 3, 62 + i * 3); return q < 1 ? c(m(x, 158, q), m(y, 112, q), 7 - 2 * q, '#FFD98E', '#C78A2C', 1.6) + c(m(x, 158, q) - 1.5, m(y, 112, q) - 1, 1.8, '#E8953F', '#E8953F', 0) : ''; }).join('');
    const frag = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, q = k(v, 62, 76), s = k(v, 82 + i * .6, 98), x = vx + Math.cos(a) * (6 + 15 * q * ((i % 4) / 4 + .4)), y = 112 + Math.sin(a) * (4 + 13 * q * ((i % 3) / 3 + .4)); return q > 0 ? g(m(x, 222 + (i * 41) % 79, s), m(y, 68 + (i * 53) % 92, s), i * 40 + v * 2, .9, `<rect x="-5" y="-2.400" width="${6 + i % 3 * 2}" height="4.800" rx="2.400" fill="${i % 4 === 3 ? '#FFD98E' : VF}" stroke="${i % 4 === 3 ? '#C78A2C' : VB}" stroke-width="1.200"/>`, q) : ''; }).join('');
    return fond(v) + p(cell, 'url(#fce)', CO, 2.4) + [[146, 70, 4], [104, 168, 3], [66, 108, 3], [150, 156, 3]].map(a => c(a[0], a[1], a[2], '#A9BEDD', CO, 1)).join('') + noyau
      + (vac ? c(vx, 112, 28 * vac * (1 - .2 * ouv), dig > .05 ? '#FBE3C4' : '#F4FAFF', '#9A8BC0', 1.8, `opacity="${(1 - k(v, 84, 92)).toFixed(2)}"`) : '') + lyso
      + (v < 62 ? g(bx, by, ba, 1, bacterie) : v < 76 ? g(bx - 7 * dig, 112 - 3 * dig, 8 - 24 * dig, 1 - .25 * dig, demi(-1), 1 - k(v, 69, 76)) + g(bx + 7 * dig, 112 + 4 * dig, 8 + 26 * dig, 1 - .25 * dig, demi(1), 1 - k(v, 69, 76)) : '') + frag
      + (v > 14 && v < 30 ? [-9, 0, 9].map(d => p(`M${X0 + R + 2} ${112 + d}H${X0 + R + 10}`, 'none', '#D97B2B', 2.6, `opacity="${(k(v, 14, 20) * (1 - k(v, 25, 30))).toFixed(2)}"`)).join('') : '');
  };

  /* ---------- Anticorps ---------- */
  const Y = (f = '#E08A2E') => p('M0 9V0L-6 -8M0 0L6 -8', 'none', '#8A4F12', 4.4) + p('M0 9V0L-6 -8M0 0L6 -8', 'none', f, 2.6);
  const lympho = (r, rec = 1) => (rec ? [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a}) translate(0 ${-r - 5}) scale(.72)">${Y()}</g>`).join('') : '') + c(0, 0, r, 'url(#fce)', CO, 2) + c(0, 1, r * .68, 'url(#fno)', NB, 1.6) + p(`M${-r * .4} ${-r * .45}Q0 ${-r * .75} ${r * .35} ${-r * .5}`, 'none', '#fff', 2, 'opacity=".55"');
  const ant = bacterie + [-14, -4, 6, 15].map(x => p(`M${x - 3} -14L${x} -10L${x + 3} -14z`, '#D9534A', '#8E2A2A', 1)).join('') + [-9, 2, 12].map(x => p(`M${x - 3} 14L${x} 10L${x + 3} 14z`, '#D9534A', '#8E2A2A', 1)).join('');
  const CL = [[62, 62], [112, 50], [58, 112], [106, 104], [64, 164], [116, 158]];
  const anticorps = v => {
    const a1 = k(v, 0, 20), mul = k(v, 27, 46), pro = k(v, 52, 74), neu = k(v, 76, 94), B = [[232, 62, 20], [270, 112, 95], [226, 158, 150]];
    const A = B.map(([x, y, a], i) => { const q = i ? 0 : a1 * (1 - k(v, 25, 34)), X = m(m(i ? x : 292, 156, q), x, k(v, 25, 34)) * (q || v > 25 ? 1 : 1), dr = (1 - neu) * 4; return [(i ? x : X) + dr * Math.sin(v / 6 + i * 2), m(i ? y : m(40, 110, a1), y, i ? 1 : k(v, 25, 34)) + dr * Math.cos(v / 7 + i), a + (i ? 0 : -20 + 20 * k(v, 25, 34)), i]; });
    const grp = A.map(([x, y, a, i]) => [m(x, 238 + (i - 1) * 16, neu * .75), m(y, 110 + (i - 1) * 36, neu * .8), a * (1 - neu * .7)]);
    const cells = CL.map(([x, y], i) => { const s = i ? k(v, 27 + i * 2, 38 + i * 2) : 1; return s > 0 ? g(m(100, x, mul), m(110, y, mul), 0, m(30, 20, mul) / 30 * (i ? s : 1), lympho(30, 1)) : ''; }).join('');
    const ys = Array.from({ length: 21 }, (_, i) => { const q = k(v, 50 + (i % 7) * 2.4, 72 + (i % 7) * 2.4); if (!q) return ''; const [sx, sy] = CL[i % 6], j = i % 3, [bx, by, ba] = grp[j], s = Math.floor(i / 3), an = (s * 51 + 20) * Math.PI / 180, fx = bx + Math.cos(an) * 27, fy = by + Math.sin(an) * 22; const wx = 150 + (i * 29) % 130, wy = 28 + (i * 47) % 164, n = k(v, 74 + i * .4, 88 + i * .4); return g(m(m(sx, wx, q), fx, n), m(m(sy, wy, q), fy, n), m(i * 50 + v * 2, an * 180 / Math.PI - 90, n), .8, Y(), k(v, 50, 56)); }).join('');
    return fond(v) + cells + grp.map(([x, y, a]) => g(x, y, a, .92, ant)).join('') + ys + (neu ? c(238, 110, 74, 'none', '#D97B2B', 2, `stroke-dasharray="6 6" opacity="${(neu * .6).toFixed(2)}"`) : '');
  };

  /* ---------- Lymphocytes T ---------- */
  const virus = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})">${p('M0 -8V-12', 'none', '#8E2A2A', 1.6)}${c(0, -13, 1.8, '#D9534A', '#8E2A2A', .8)}</g>`).join('') + c(0, 0, 8, '#F2A39A', '#8E2A2A', 1.6) + p('M-3 -3Q3 -1 -2 2T3 4', 'none', '#8E2A2A', 1.4);
  const lyt = v => {
    const en = k(v, 0, 16), mu = k(v, 12, 24), pr = k(v, 30, 46), co = k(v, 52, 68), tu = k(v, 76, 94), X = 206, Yc = 112, R = 62, P = [];
    for (let i = 0; i < 90; i++) { const a = i / 90 * 2 * Math.PI, q = R + 1.8 * Math.sin(7 * a + v / 8) + tu * (7 * Math.sin(11 * a + 1) - 8); P.push([X + q * Math.cos(a), Yc + q * Math.sin(a)]); }
    const cell = 'M' + P.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L') + 'z', op = 1 - .85 * k(v, 84, 98), lx = m(-40, X - R - 29, co) + (co < 1 ? 0 : Math.sin(v / 3));
    const vir = [[190, 76], [236, 86], [246, 132], [212, 156], [172, 142]].map((q, i) => i && !mu ? '' : g(m(m(310, q[0], i ? 1 : en), q[0], 1) * 1 + (i ? 0 : m(310 - q[0], 0, en)), i ? q[1] : m(28, q[1], en), v * 2 + i * 40, i ? .85 * k(v, 12 + i * 2, 20 + i * 2) : .85, virus, i ? 1 : 1)).join('');
    const marq = [150, 180, 210, 100, 255, 300, 30].map((d, i) => { const a = d * Math.PI / 180, q = k(v, 30 + i, 40 + i); return q ? g(X + Math.cos(a) * (R + 3), Yc + Math.sin(a) * (R + 3), d + 90, q, p('M-4 3H4L0 -7z', '#D9534A', '#8E2A2A', 1.3)) : ''; }).join('');
    const debris = tu ? Array.from({ length: 14 }, (_, i) => { const a = i * .449 * 2, q = k(v, 82, 100); return c(X + Math.cos(a) * (40 + 44 * q * (.5 + (i % 3) / 3)), Yc + Math.sin(a) * (36 + 44 * q * (.5 + (i % 4) / 4)), 5 - (i % 3), '#F9DCCB', '#C98F73', 1.2, `opacity="${k(v, 80, 88).toFixed(2)}"`); }).join('') : '';
    const grains = co === 1 ? [-12, -4, 4, 12].map((d, i) => { const q = (v / 9 + i * .23) % 1; return v > 69 && v < 86 ? c(m(lx + 26, X - R + 16, q), Yc + d, 2.6, '#8E6BBF', '#5B3C8C', 1) : ''; }).join('') : '';
    return fond(v) + `<g opacity="${op.toFixed(2)}">` + p(cell, 'url(#fco)', '#C98F73', 2.4) + c(X + 4, Yc + 2, 23 - 7 * tu, '#F0B79A', '#B87455', 1.8) + p(`M${X - 8} ${Yc - 8}Q${X + 2} ${Yc - 16} ${X + 12} ${Yc - 9}`, 'none', '#fff', 2, 'opacity=".6"') + marq + '</g>' + (en < 1 ? vir : `<g opacity="${(1 - k(v, 82, 94)).toFixed(2)}">${vir}</g>`) + debris + grains
      + g(lx, Yc, 0, 1, [-36, -14, 14, 36].map(d => `<g transform="rotate(${d + 90}) translate(0 -29)">${p('M-4 5V-3M4 5V-3', 'none', '#5B3C8C', 2.6)}</g>`).join('') + c(0, 0, 27, 'url(#flt)', '#7A55A8', 2.2) + c(-2, 1, 17, '#A987CF', '#7A55A8', 1.6) + p('M-12 -13Q-2 -20 9 -14', 'none', '#fff', 2.2, 'opacity=".6"'));
  };

  return [
    { id: 'phagocytose', ch: 'immunite', t: 'La phagocytose', s: 'Un globule blanc digère une bactérie', vue: phago, pas: [[0, 'Adhésion', 'Le **phagocyte**, un globule blanc, reconnaît la bactérie. Elle se colle à sa membrane.'], [25, 'Ingestion', 'Sa membrane se déforme et entoure la bactérie, qui se retrouve enfermée dans une petite poche.'], [53, 'Digestion', 'Des sacs remplis d’enzymes, en jaune, se vident dans la poche. La bactérie est découpée en morceaux.'], [77, 'Rejet', 'Les débris sont rejetés hors de la cellule. La bactérie est détruite.']],
      q: 'Quand la phagocytose commence-t-elle ?', o: ['Très vite, dès l’entrée du microbe', 'Après plusieurs jours', 'Seulement après un vaccin'], ex: 'C’est la **réaction rapide**. Elle vise tous les microbes de la même façon. Quand elle ne suffit pas, les **lymphocytes** prennent le relais : c’est la réaction lente.', lim: 'Dans la réalité, un phagocyte est bien plus grand qu’une bactérie, et il en digère beaucoup.' },
    { id: 'anticorps', ch: 'immunite', t: 'Les anticorps', s: 'Les lymphocytes B entrent en action', vue: anticorps, pas: [[0, 'Reconnaître', 'Un **lymphocyte B** reconnaît un **antigène**, en rouge, à la surface de la bactérie.'], [26, 'Se multiplier', 'Il se multiplie. Cela prend plusieurs jours : c’est la réaction lente.'], [50, 'Produire', 'Les cellules obtenues libèrent des **anticorps**, en forme de Y.'], [75, 'Neutraliser', 'Les anticorps se fixent sur les antigènes et regroupent les bactéries. Les phagocytes les digèrent ensuite plus facilement.']],
      q: 'Un anticorps contre la grippe agit-il contre le tétanos ?', o: ['Non, il correspond à un seul antigène', 'Oui, il agit contre tous les microbes', 'Oui, si on en produit beaucoup'], ex: 'La réaction est **spécifique** : chaque anticorps correspond à un antigène. Après l’infection ou un vaccin, des **cellules mémoire** restent et réagissent plus vite la fois suivante.', lim: 'Dans la réalité, les anticorps sont minuscules à côté des cellules, et il y en a des milliards.' },
    { id: 'lymphocytes-t', ch: 'immunite', t: 'Les lymphocytes T', s: 'Détruire une cellule infectée par un virus', vue: lyt, pas: [[0, 'Infection', 'Un **virus** entre dans une cellule et s’y multiplie.'], [28, 'Signal', 'La cellule infectée montre des **antigènes** du virus, en rouge, à sa surface.'], [50, 'Contact', 'Un **lymphocyte T** reconnaît ces antigènes et se colle à la cellule.'], [70, 'Destruction', 'Il libère des substances qui détruisent la cellule infectée. Le virus ne peut plus s’y multiplier.']],
      q: 'Que détruit un lymphocyte T ?', o: ['Une cellule infectée', 'Une bactérie libre dans le sang', 'Un anticorps'], ex: 'Les **lymphocytes T** détruisent les cellules infectées, par contact. Les **lymphocytes B**, eux, produisent des anticorps. Les deux font partie de la réaction lente, spécifique.', lim: 'Un virus est en réalité très petit : ici, il est beaucoup grossi.' }
  ];
})();

const filmDe = () => ANIMS.find(x => x.id === L?.id), filmEtape = M => { let n = 0; M.pas.forEach((q, i) => { if (L.t >= q[0]) n = i; }); return n; };
const filmFin = (M, n) => (M.pas[n + 1]?.[0] ?? 100.01) - .01, filmBouton = M => L.joue ? 'Pause' : L.t >= 99.9 ? 'Revoir depuis le début' : L.t === 0 ? 'Lancer l’animation' : L.t >= filmFin(M, filmEtape(M)) - .05 ? 'Étape suivante' : 'Continuer';
const filmTexte = (M, n) => `<b>${n + 1}. ${M.pas[n][1]}</b><br>${fmt(M.pas[n][2])}`;
function vueFilm(M) {
  if (L?.id !== M.id) L = { id: M.id, t: 0, joue: 0, rep: null, ordre: melange([0, 1, 2]) }; const n = filmEtape(M);
  return { c: CH[M.ch].mat, haut: barre('labo', M.t), h: `<div class="etroit"><section class="card"><div id="labs"><svg class="sch lab" viewBox="0 0 320 220" role="img" aria-label="Animation : ${esc(M.t)}">${M.vue(L.t)}</svg></div>
    <p class="filmt" id="filmt" aria-live="polite">${filmTexte(M, n)}</p><button class="btn" id="filmb" data-act="filmjoue">${filmBouton(M)}</button>
    <input type="range" id="labt" min="0" max="100" step="0.5" value="${L.t}" aria-label="Avancement de l’animation"><div class="pasfilm" role="group" aria-label="Étapes">${M.pas.map((q, i) => `<button class="jr" data-act="filmpas" data-i="${i}" aria-pressed="${i === n}">${i + 1}. ${q[1]}</button>`).join('')}</div><p class="info">${M.lim}</p></section>
    <section class="card"><h2>As-tu compris ?</h2><p>${M.q}</p>${L.rep == null ? `<div class="choix">${L.ordre.map(i => `<button data-act="filmrep" data-i="${i}"><span>${M.o[i]}</span></button>`).join('')}</div>` : ''}</section>
    ${L.rep == null ? '' : `<section class="cor ${L.rep === 0 ? 'ok' : 'ko'}" role="status"><h2>${L.rep === 0 ? 'Bien vu !' : 'Pas cette fois.'}</h2><p>${L.rep === 0 ? '' : `La réponse : <b>${M.o[0]}</b>. `}${fmt(M.ex)}</p></section>${ANIMS[ANIMS.indexOf(M) + 1] ? lien('labo/' + ANIMS[ANIMS.indexOf(M) + 1].id, 'Voir la suite : ' + ANIMS[ANIMS.indexOf(M) + 1].t.toLowerCase()) : ''}${lien('fiche/' + M.ch, 'Relire la fiche du cours', 'gris')}`}
    <button class="lienb" data-act="signaler" data-q="animation ${esc(M.t)}">Signaler une erreur</button></div>` };
}
/* Seul ce qui change est redessiné : le dessin, la légende, le bouton et le curseur. */
function filmMaj() {
  const M = filmDe(), s = $('#labs svg'); if (!M || !s || !$('#filmt')) return; const n = filmEtape(M); s.innerHTML = M.vue(L.t); $('#filmb').textContent = filmBouton(M); if (+$('#labt').value !== L.t) $('#labt').value = L.t;
  if (L.vu !== n) { L.vu = n; $('#filmt').innerHTML = filmTexte(M, n); document.querySelectorAll('[data-act=filmpas]').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); }
}
/* Une étape dure environ 4,5 secondes, puis l'animation s'arrête : on a le temps de lire la légende. */
function filmAvance(M, fin, der) { requestAnimationFrame(h => { if (!L?.joue || filmDe() !== M || !$('#filmt')) { if (L) L.joue = 0; return; } L.t = Math.min(fin, L.t + Math.min(100, h - der) * .0056); if (L.t >= fin) { L.joue = 0; if (fin > 99.9) L.t = 100; } filmMaj(); if (L.joue) filmAvance(M, fin, h); }); }
A.filmjoue = () => { const M = filmDe(); if (L.joue) { L.joue = 0; return filmMaj(); } if (L.t >= 99.9) L.t = 0; let n = filmEtape(M); if (L.t >= filmFin(M, n) - .05 && M.pas[n + 1]) { n++; L.t = M.pas[n][0]; } L.joue = 1; filmMaj(); filmAvance(M, filmFin(M, n), performance.now()); };
A.filmpas = b => { const M = filmDe(); L.joue = 0; L.t = M.pas[+b.dataset.i][0]; filmMaj(); };
A.filmrep = b => { L.rep = +b.dataset.i; L.joue = 0; rendu(true); $('.cor')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
