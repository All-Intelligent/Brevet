/* Labo : six expériences à modéliser. On prévoit, on ne change qu'un réglage, on mesure, on conclut. Rien n'est noté et rien n'entre dans les progrès.
   Une expérience : { id, ch chapitre, t titre, s sous-titre, q question, o [bonne conclusion, autres], x réglage mesuré, z réglage fixe, y grandeur mesurée,
   f(x, z) calcul, vue(x, z, y) dessin 320 × 220, voir ce que montre le dessin, loi, brevet phrase modèle, lim limites du modèle }. */
const LABO = (() => {
  const N = '#2E4066', BL = '#2F6DB5', RG = '#C73E34', VE = '#3F8A58';
  const p = (d, f = 'none', s = N, w = 1.8, o = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const c = (x, y, r, f = 'none', s = N, w = 1.8, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" ${o}/>`;
  const r = (x, y, l, h, f = 'none', s = N, w = 1.8, k = 3, o = '') => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${k}" fill="${f}" stroke="${s}" stroke-width="${w}" ${o}/>`;
  const e = (x, y, a, b, f = 'none', s = N, w = 1.8) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const t = (x, y, s, z = 12, f = '#1A1D47', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" style="font-size:${z}px;font-weight:700;fill:${f}">${s}</text>`;
  const gr = (id, a, b, d = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${d}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const ra = (id, a, b) => `<radialGradient id="${id}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const defs = (...a) => `<defs>${a.join('')}</defs>`, fond = f => `<rect width="320" height="220" fill="${f}"/>`;
  const ecran = (x, y, l, s, h = 22) => r(x, y, l, h, '#1F3A36', '#12221F', 1.4, 3) + t(x + l / 2, y + h / 2 + 5, s, 14, '#B9F5CF');
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const table = (y = 184) => `<rect x="0" y="${y}" width="320" height="${220 - y}" fill="url(#lta)"/>` + p(`M0 ${y}H320`, 'none', '#A98556', 1.8), bois = gr('lta', '#F0DDBD', '#D9BC8E');

  /* ---------- Loi d'Ohm ---------- */
  const BAGUES = { 100: ['#7A4B2A', '#1E1E1E', '#7A4B2A'], 220: ['#CC3B30', '#CC3B30', '#7A4B2A'], 470: ['#F0C22E', '#7C4BA0', '#7A4B2A'] };
  const ohm = (U, R, I) => {
    const ang = -130 + U / 12 * 260, boite = (x, f, T) => r(x, 112, 92, 76, f, N, 2, 8) + r(x + 5, 117, 82, 66, 'none', '#ffffff55', 1.2, 5) + t(x + 46, 132, T, 10.5, '#fff');
    const flux = (d, s) => p(d, 'none', N, 5.4) + p(d, 'none', s, 3) + (I ? p(d, 'none', '#FFF4B8', 2.6, `stroke-dasharray="1 13" class="lab-flux" style="animation-duration:${Math.max(.18, Math.min(5, 14 / I)).toFixed(2)}s"`) : '');
    return defs(bois, gr('lge', '#5F7193', '#37466A'), gr('lam', '#C9574C', '#8F2F29'), gr('lvo', '#4E9A67', '#2C6641'), gr('lre', '#F3DDB3', '#D8B77C')) + fond('#FBFCFF') + table(176)
      + flux('M88 112V50H134', RG) + flux('M186 50H238V112', RG) + flux('M284 112V16H36V112', BL)
      + p('M122 50V86Q122 92 130 94L140 118M198 50V86Q198 92 190 94L180 118', 'none', N, 4) + p('M122 50V86Q122 92 130 94L140 118M198 50V86Q198 92 190 94L180 118', 'none', VE, 2.2)
      + p('M134 50H186', 'none', '#8F98AB', 4) + p('M136 40Q142 36 147 41H173Q178 36 184 40V60Q178 64 173 59H147Q142 64 136 60z', 'url(#lre)', '#8B6A3A', 1.8) + BAGUES[R].map((f, i) => r(149 + i * 7.5, 41, 4.4, 18, f, f, 0, 0)).join('') + r(175.5, 39.5, 4, 21, '#D4A72C', '#D4A72C', 0, 0) + t(160, 32, R + ' Ω', 12)
      + boite(16, 'url(#lge)', 'GÉNÉRATEUR') + ecran(24, 139, 46, nb(U) + ' V') + `<g transform="rotate(${ang} 89 152)">${c(89, 152, 11, '#E8ECF4')}${p('M89 152V143', 'none', RG, 2.6)}</g>` + t(36, 176, '−', 13, '#fff') + t(88, 178, '+', 13, '#fff')
      + boite(214, 'url(#lam)', 'AMPÈREMÈTRE') + ecran(221, 139, 78, nb(I) + ' mA') + t(260, 177, 'en série', 10, '#fff')
      + r(122, 116, 76, 66, 'url(#lvo)', N, 2, 8) + t(160, 130, 'VOLTMÈTRE', 9.5, '#fff') + ecran(131, 136, 58, nb(U) + ' V') + t(160, 174, 'en dérivation', 9.5, '#fff')
      + [[36, BL], [88, RG], [238, RG], [284, BL]].map(a => c(a[0], 112, 4.4, a[1], N, 1.4)).join('') + [140, 180].map(x => c(x, 117, 3.8, VE, N, 1.3)).join('');
  };

  /* ---------- Poids et masse ---------- */
  const ASTRES = { 9.8: ['Terre', '#BFE0F7', '#F2F9FE', '#A9CF8C', '#6E9A5B'], 3.7: ['Mars', '#E9B48C', '#F8DFC6', '#C9703F', '#8F4620'], 1.6: ['Lune', '#141A33', '#323C63', '#C4C8D2', '#8C93A5'] };
  const poids = (m, g, P) => {
    const [nom, a, b, s, sb] = ASTRES[g], nuit = g === 1.6, E = nuit ? '#fff' : '#1A1D47', al = P * .76, h = 12 + m * 4.6, l = 17 + m * 5, Y = 102 + al, poidsD = (x, y) => p(`M${x - 4} ${y}V${y - 5}H${x + 4}V${y}`, 'none', '#6B4A1E', 2.2) + r(x - l / 2, y, l, h, 'url(#lma)', '#6B4A1E', 1.8, 4) + t(x, y + h / 2 + 4, nb(m) + ' kg', m < 1.5 ? 7.5 : 10, '#3A2608');
    return defs(gr('lci', a, b), gr('lma', '#F3CF7A', '#C58F2C', 'x1="0" y1="0" x2="1" y2="1"'), gr('lso', s, sb), ra('lte', '#9ED0F2', '#3F7FC6')) + fond('url(#lci)')
      + (nuit ? [[20, 22], [58, 50], [96, 18], [206, 30], [244, 60], [300, 84], [30, 92], [222, 104], [300, 20]].map(q => c(q[0], q[1], 1.1, '#fff', '#fff', 0)).join('') + c(272, 36, 15, 'url(#lte)', '#2A5F9E', 1.2) + p('M264 30Q272 26 276 33Q271 40 266 38zM276 42Q282 40 282 45Q278 48 275 46z', '#8CBF73', 'none', 0) : g === 9.8 ? p('M222 40Q226 28 238 32Q246 22 256 32Q270 30 270 42z', '#fff', '#C9DCEB', 1.2) + p('M14 60Q18 50 28 53Q34 44 44 53Q54 52 54 62z', '#fff', '#C9DCEB', 1.2) : c(262, 38, 10, '#FFF3DC', '#F4C79B', 1.4) + p('M0 186L40 160L74 178L96 168L130 190zM214 190L252 158L284 172L320 152V190z', '#D58B5B', '#A85C33', 1.2))
      + p('M0 190Q80 182 160 187T320 186V220H0z', 'url(#lso)', sb, 1.6) + (nuit ? [[40, 204, 16], [150, 210, 12], [292, 206, 13]].map(q => e(q[0], q[1], q[2], q[2] * .3, '#A9AFBE', '#7B8296', 1.2)).join('') : '')
      + p('M70 190H130', 'none', N, 7) + p('M84 188V16H166', 'none', N, 5) + p('M84 188V16H166', 'none', '#9AA6BD', 2)
      + p('M162 16V26', 'none', N, 2) + r(151, 26, 22, 78, '#F8FBFE', N, 1.8, 4) + [0, 1, 2, 3, 4, 5].map(i => p(`M153 ${34 + i * 11.4}H${i % 1 ? 157 : 160}`, 'none', N, 1.1) + t(147, 37.5 + i * 11.4, i * 15, 8, E, 'end')).join('') + p(`M153 ${34 + al}H171`, 'none', RG, 2.6) + p(`M162 ${34 + al}V${Y + 2}`, 'none', '#7A89A6', 3) + p(Array.from({ length: 9 }, (_, i) => `${i ? 'L' : 'M'}${166 + (i % 2) * 4} ${(28 + i * (al + 5) / 8).toFixed(1)}`).join(''), 'none', '#7A89A6', 1.2) + t(147, 24, 'N', 9, E, 'end') + p(`M162 ${Y}V${Y + 6}`, 'none', N, 2.2) + poidsD(162, Y + 9)
      + r(222, 168, 84, 20, '#E8ECF4', N, 1.8, 4) + r(228, 162, 72, 7, '#C9D0DE', N, 1.6, 2) + ecran(240, 170, 48, nb(m) + ' kg', 16) + poidsD(264, 161 - h)
      + r(12, 104, 58, 42, '#fff', N, 1.6, 7) + t(41, 120, 'P =', 11) + t(41, 138, nb(P) + ' N', 14, RG) + r(12, 12, 58, 24, '#FFE14D', N, 1.6, 12) + t(41, 29, nom, 13);
  };

  /* ---------- Énergie cinétique ---------- */
  const AUTOS_L = { 800: ['#E2A93A', 78], 1200: ['#4F8FCB', 96], 2000: ['#5FA36F', 112] };
  const vitesse = (v, m, E) => {
    const [f, l] = AUTOS_L[m], x = 130 - l / 2, y = 158, cam = m === 2000, tour = v ? `class="lab-roue" style="animation-duration:${(9 / v).toFixed(2)}s"` : '', k = E / 900;
    const roue = X => c(X, y, 12, '#3A3F4D', '#1E222C', 2) + `<g ${tour}>${c(X, y, 6.5, '#D5DAE4', '#8C95A8', 1.2)}${p(`M${X - 6} ${y}H${X + 6}M${X} ${y - 6}V${y + 6}`, 'none', '#6E7890', 1.4)}</g>`;
    return defs(gr('lci', '#CFE6F7', '#FBFDFF'), gr('lca', mix(f, '#FFFFFF', .3), f), gr('lju', '#F08A4B', '#C73E34'), gr('lhe', '#C5DDA9', '#98C07F')) + fond('url(#lci)') + c(48, 36, 13, '#FFDF7A', '#E5B13B', 1.5)
      + p('M0 118Q50 86 104 112T214 104T330 110V170H-4z', '#CFE0BE', '#A5C08F', 1.3) + [[22, 128], [66, 124], [196, 126], [232, 130]].map(q => p(`M${q[0]} ${q[1] + 14}V${q[1]}`, 'none', '#7D5A3A', 3) + c(q[0], q[1] - 7, 11, '#8CBD73', '#55834A', 1.3)).join('') + p('M0 142H320V222H0z', 'url(#lhe)', 'none', 0)
      + p('M0 156H320V192H0z', '#8C94A3', '#5F6776', 1.6) + p('M-40 175H360', 'none', '#fff', 3, `stroke-dasharray="22 18" ${v ? `class="lab-route" style="animation-duration:${(6 / v).toFixed(2)}s"` : ''}`)
      + (v ? [0, 1, 2, 3].map(i => p(`M${x - 8 - v * 1.6 * (i % 2 ? .6 : 1)} ${112 + i * 11}H${x - 8}`, 'none', '#fff', 2.6, 'opacity=".9"')).join('') : '')
      + (cam ? p(`M${x} 156V94Q${x} 88 ${x + 6} 88H${x + l - 34}L${x + l - 12} 116Q${x + l} 120 ${x + l} 132V156z`, 'url(#lca)', N, 2) + p(`M${x + l - 40} 96H${x + l - 32}L${x + l - 18} 117H${x + l - 40}z`, '#E3F2FC', N, 1.5) + p(`M${x + l - 48} 90V154`, 'none', N, 1.2)
        : p(`M${x} 156V136Q${x} 126 ${x + 12} 124L${x + 24} 104Q${x + 27} 99 ${x + 34} 99H${x + l - 38}Q${x + l - 30} 99 ${x + l - 25} 106L${x + l - 14} 124Q${x + l} 126 ${x + l} 138V156z`, 'url(#lca)', N, 2) + p(`M${x + 23} 123L${x + 32} 106H${x + l / 2 - 3}V123zM${x + l / 2 + 2} 123V106H${x + l - 34}L${x + l - 22} 123z`, '#E3F2FC', N, 1.4))
      + c(x + l - 4, 138, 3.4, '#FFF1A8', '#B98417', 1.2) + p(`M${x + 1} 138H${x + 5}`, 'none', RG, 4) + roue(x + 22) + roue(x + l - 22)
      + r(272, 22, 26, 116, '#fff', N, 1.8, 6) + (E ? r(275, 135 - 110 * k, 20, 110 * k, 'url(#lju)', 'none', 0, 3) : '') + [0, 1, 2, 3].map(i => p(`M266 ${135 - i * 36.7}H272`, 'none', N, 1.2) + t(263, 139 - i * 36.7, i * 300, 9, '#1A1D47', 'end')).join('') + t(285, 16, 'kJ', 11)
      + r(86, 14, 120, 42, '#fff', N, 1.6, 8) + t(146, 32, nb(v) + ' m/s', 15) + t(146, 48, 'soit ' + nb(v * 3.6, 0) + ' km/h', 11, '#53577A');
  };

  /* ---------- Photosynthèse : élodée ---------- */
  const elodee = (L, co, y) => {
    const k = L / 100, n = Math.round(y / 4), feuille = (x, Y, s) => p(`M${x} ${Y}Q${x + 9 * s} ${Y - 9} ${x + 15 * s} ${Y - 3}Q${x + 8 * s} ${Y + 3} ${x} ${Y}z`, 'url(#lfe)', '#2F6B3E', 1);
    const tige = (x, a, b, d) => p(`M${x} ${a}Q${x + d} ${(a + b) / 2} ${x + d * .6} ${b}`, 'none', '#4B8A4C', 2.6) + Array.from({ length: 6 }, (_, i) => { const q = i / 5, Y = a + (b - a) * q, X = x + d * .6 * q + d * .8 * q * (1 - q); return feuille(X, Y, 1) + feuille(X, Y, -1); }).join('');
    return defs(bois, gr('lea', '#DDF1FB', '#A9D6EE'), gr('lfe', '#8ED07F', '#3F9150'), gr('lra', '#FFF3B0', '#FFF3B000', 'x1="0" y1="0" x2="1" y2="0"'), ra('lbu', '#fff', '#BFE3F7')) + fond(mix('#46506E', '#FAFCFF', .25 + .75 * k)) + table(190)
      + (L ? `<path d="M74 84L236 52V184L74 120z" fill="url(#lra)" opacity="${(.25 + .75 * k).toFixed(2)}"/>` : '')
      + p('M20 188H64', 'none', N, 6) + p('M42 188V120L50 104', 'none', '#7A89A6', 4.5) + p('M44 82L74 78V126L44 118Q34 100 44 82z', '#5F7193', N, 1.8) + e(74, 102, 7, 24, mix('#6B7288', '#FFE98A', k), N, 1.6)
      + r(124, 62, 112, 128, '#FFFFFF66', N, 2.2, 8) + r(126, 78, 108, 110, 'url(#lea)', 'none', 0, 6) + p('M126 78H234', 'none', '#5E9BC6', 1.6)
      + tige(168, 180, 138, -9) + tige(182, 182, 132, 2) + tige(194, 180, 140, 9)
      + p('M146 184L172 112V84H190V112L216 184', '#FFFFFF40', '#7A9BB5', 1.8) + p('M168 104V22Q168 10 181 10Q194 10 194 22V104', '#F4FAFE', N, 2) + `<path d="M169.500 ${20 + y * .55}H192.500V103H169.500z" fill="#BFE1F3"/>` + (y ? p(`M169.500 ${20 + y * .55}H192.500`, 'none', '#5E9BC6', 1.4) : '')
      + Array.from({ length: n }, (_, i) => `<circle class="lab-bulle" cx="${176 + (i * 7) % 11}" cy="${y ? 128 - (i * 17) % 70 : 0}" r="${1.8 + (i % 3) * .5}" fill="url(#lbu)" stroke="#4E8DB8" stroke-width=".9" style="animation-duration:${(1.5 + (i % 4) * .3).toFixed(1)}s;animation-delay:-${(i * .37 % 1.8).toFixed(2)}s"/>`).join('')
      + p('M194 30H226', 'none', N, 1.2) + t(229, 34, 'dioxygène', 11, '#1A1D47', 'start') + r(246, 94, 66, 44, '#fff', N, 1.6, 8) + t(279, 112, 'bulles', 10.5, '#53577A') + t(279, 130, nb(y, 0) + ' /min', 14, VE) + t(180, 207, co === 1 ? 'eau enrichie en CO₂' : 'eau pauvre en CO₂', 11);
  };

  /* ---------- Digestion : amylase ---------- */
  const ACT = [[0, .05], [10, .18], [20, .5], [30, .86], [37, 1], [40, .97], [50, .58], [60, .14], [70, .02], [80, 0]];
  const activite = T => { const i = Math.max(1, ACT.findIndex(a => a[0] >= T)), [a, b] = [ACT[i - 1], ACT[i]]; return a[1] + (b[1] - a[1]) * (T - a[0]) / (b[0] - a[0]); };
  const amylase = (T, enz, y) => {
    const iode = mix('#EDB63F', '#20264F', Math.min(1, y / 70)), tube = (x, a, b, f, niv) => p(`M${x - 11} ${a}V${b - 11}A11 11 0 0 0 ${x + 11} ${b - 11}V${a}`, '#FFFFFFAA', N, 2) + `<path d="M${x - 9.6} ${niv}H${x + 9.6}V${b - 11}A9.600 9.600 0 0 1 ${x - 9.6} ${b - 11}z" fill="${f}"/>` + p(`M${x - 14} ${a}H${x + 14}`, 'none', N, 2.4) + p(`M${x - 6} ${niv + 6}V${b - 14}`, 'none', '#fff', 2, 'opacity=".55"');
    const eau = T < 15 ? '#BFE3F7' : T > 55 ? '#F8D3C4' : '#CFE9F5';
    return defs(bois, gr('lpl', '#6B7C9E', '#3C4B70')) + fond('#FBFCFF') + table(192)
      + r(28, 164, 124, 28, 'url(#lpl)', N, 2, 6) + c(132, 178, 7, '#E8ECF4') + p(`M132 178L${(132 + 6 * Math.cos((T / 80 * 270 - 225) * Math.PI / 180)).toFixed(1)} ${(178 + 6 * Math.sin((T / 80 * 270 - 225) * Math.PI / 180)).toFixed(1)}`, 'none', RG, 2) + r(38, 173, 30, 10, T > 25 ? '#F0623F' : '#4A5878', '#22304F', 1.2, 2)
      + r(36, 72, 108, 92, '#FFFFFF88', N, 2.2, 7) + r(38, 90, 104, 72, eau, 'none', 0, 5) + p('M38 90H142', 'none', '#5E9BC6', 1.5) + (T > 65 ? [52, 74, 112, 130].map((x, i) => c(x, 150 - i * 9, 3, '#fff', '#E29A80', 1)).join('') + p('M60 66Q54 58 60 50M90 62Q84 54 90 46M120 66Q114 58 120 50', 'none', '#C5CBD8', 2.4) : '') + (T < 8 ? [[48, 84], [74, 88], [112, 83]].map(a => p(`M${a[0]} ${a[1]}L${a[0] + 14} ${a[1] - 4}L${a[0] + 17} ${a[1] + 9}L${a[0] + 3} ${a[1] + 13}z`, '#F2FAFE', '#8FBFDC', 1.3)).join('') : '')
      + tube(74, 44, 152, '#F4EFE0', 98) + r(122, 30, 10, 112, '#fff', N, 1.6, 5) + c(127, 146, 8, RG, N, 1.6) + r(124.5, 138 - T * 1.2, 5, 6 + T * 1.2, RG, 'none', 0, 2) + [0, 1, 2, 3, 4].map(i => p(`M132 ${138 - i * 24}H136`, 'none', N, 1.1) + t(139, 141 - i * 24, i * 20, 8, '#1A1D47', 'start')).join('') + t(74, 22, enz ? 'amidon' : 'amidon', 11) + t(74, 35, enz ? '+ amylase' : '+ eau (témoin)', 11, enz ? VE : '#53577A')
      + p('M164 108H196', 'none', N, 2.6) + p('M204 108L193 102V114z', N, N, 1) + t(183, 96, '10 min', 11)
      + tube(236, 60, 176, iode, 104) + p('M224 192H248L244 176H228z', '#C99D66', '#8B6A3A', 1.6) + p('M232 20H240V36L238 48H234L232 36z', '#F6E4B8', N, 1.5) + p('M232 20Q232 8 236 8T240 20', '#C9574C', N, 1.5) + `<path class="lab-goutte" d="M236 52Q231 60 236 62Q241 60 236 52z" fill="#B8641E"/>` + t(214, 34, 'eau iodée', 11, '#1A1D47', 'end')
      + r(260, 100, 56, 46, '#fff', N, 1.6, 8) + t(288, 117, 'amidon', 10.5, '#53577A') + t(288, 136, nb(y, 0) + ' %', 15, '#1A1D47');
  };

  /* ---------- Sélection naturelle ---------- */
  const PLACES = [[62, 40], [104, 30], [150, 44], [196, 32], [82, 72], [128, 78], [172, 72], [214, 66], [58, 104], [106, 110], [152, 106], [198, 102], [80, 140], [126, 144], [176, 138], [216, 134], [60, 174], [104, 178], [150, 176], [196, 172]], RANG = [7, 12, 2, 17, 9, 4, 14, 0, 19, 11, 6, 16, 1, 13, 8, 18, 3, 10, 15, 5];
  const papillon = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + p('M0 -3Q-16 -12 -19 0Q-16 9 -3 7L0 3L3 7Q16 9 19 0Q16 -12 0 -3z', s ? '#3B3840' : '#F3EFE4', s ? '#1C1A20' : '#8C8676', 1.3) + p('M-14 -4L-10 2M-9 -5L-6 3M14 -4L10 2M9 -5L6 3', 'none', s ? '#6A6571' : '#A59D88', 1.2) + p('M0 -5V8', 'none', s ? '#1C1A20' : '#6F6857', 3) + p('M-1 -6L-5 -11M1 -6L5 -11', 'none', s ? '#1C1A20' : '#6F6857', 1) + '</g>';
  const selection = (g, mil, y) => {
    const n = Math.round(y / 5), sombre = mil === 2;
    return defs(sombre ? gr('ltr', '#5A4A42', '#3D312C', 'x1="0" y1="0" x2="1" y2="0"') : gr('ltr', '#E9E4D6', '#CFC8B4', 'x1="0" y1="0" x2="1" y2="0"'), gr('lci', '#D8EAF6', '#EFF6E8')) + fond('url(#lci)') + [[12, 60], [306, 150], [300, 40]].map(a => c(a[0], a[1], 26, '#B9D6A2', '#8FB47A', 1.2)).join('') + p('M34 224Q44 120 32 -4H246Q236 110 248 224z', 'url(#ltr)', sombre ? '#241B18' : '#8F876F', 2)
      + (sombre ? p('M58 -4Q66 60 56 120T62 224M102 -4Q96 80 104 150T98 224M150 -4Q158 70 150 130T156 224M200 -4Q194 60 202 120T196 224', 'none', '#2A201C', 2.2) : p('M50 20H78M96 52H120M140 20H170M186 50H206M66 90H90M140 92H160M206 84H228M90 128H116M150 124H168M196 154H226M58 158H78M118 162H140M84 200H112M166 204H190', 'none', '#6F6857', 2.4) + [[70, 56, 9], [212, 20, 8], [184, 118, 9], [56, 124, 7], [140, 200, 8], [224, 190, 9], [116, 14, 6]].map(a => e(a[0], a[1], a[2], a[2] * .6, '#C7D6AE', '#9DB083', 1)).join(''))
      + PLACES.map((q, i) => papillon(q[0], q[1], RANG[i] < n, (i * 37) % 50 - 25)).join('')
      + p('M262 96Q270 80 286 84Q296 88 296 98L308 100L296 104Q292 118 274 116L256 124L262 110Q258 104 262 96z', '#7C9BC0', '#33496B', 1.8) + c(289, 94, 2, '#1A1D47', '#fff', .8) + p('M264 102Q274 98 282 106', 'none', '#33496B', 1.5) + p('M274 116L272 126M280 116L280 126', 'none', '#C77F2E', 2)
      + r(254, 16, 60, 40, '#fff', N, 1.6, 8) + t(284, 32, 'génération', 9.5, '#53577A') + t(284, 49, g, 15) + r(254, 164, 60, 40, '#fff', N, 1.6, 8) + t(284, 180, 'sombres', 10, '#53577A') + t(284, 197, nb(y, 0) + ' %', 15);
  };
  const freq = (g, mil) => { let q = mil === 2 ? .1 : .9; const [s, k] = mil === 2 ? [.6, .35] : [.35, .6]; for (let i = 0; i < g; i++) q = q * s / (q * s + (1 - q) * k); return q * 100; };

  return [
    { id: 'ohm', ch: 'circuits', t: 'La loi d’Ohm', s: 'Tension, intensité, résistance', q: 'Je double la tension aux bornes de la résistance. Que fait l’intensité ?', o: ['Elle double aussi', 'Elle est divisée par deux', 'Elle ne change pas'],
      x: { n: 'Tension', c: 'U', u: 'V', min: 0, max: 12, pas: 1, def: 3 }, z: { n: 'Résistance', l: [['100 Ω', 100], ['220 Ω', 220], ['470 Ω', 470]] }, y: { n: 'Intensité', c: 'I', u: 'mA', max: 120, pas: 30 }, f: (U, R) => U / R * 1000, vue: ohm,
      voir: 'Les points clairs montrent le courant : ils vont plus vite quand l’intensité augmente.', loi: '**U = R × I**, avec I en ampères. Les points sont alignés avec l’origine : l’intensité est **proportionnelle** à la tension. Plus R est grande, plus l’intensité est faible.', brevet: 'Le graphique est une droite qui passe par l’origine, donc l’intensité est proportionnelle à la tension : c’est la loi d’Ohm.', lim: 'Valeurs calculées avec la loi. En classe, les mesures ne tombent jamais aussi juste. Et 1 000 mA = 1 A : pense à convertir.' },
    { id: 'poids', ch: 'forces', t: 'Poids et masse', s: 'Sur la Terre, Mars et la Lune', q: 'J’emporte un objet de la Terre à la Lune. Qu’est-ce qui change ?', o: ['Son poids diminue, sa masse ne change pas', 'Sa masse diminue, son poids ne change pas', 'Sa masse et son poids diminuent'],
      x: { n: 'Masse', c: 'm', u: 'kg', min: .5, max: 5, pas: .5, def: 1 }, z: { n: 'Lieu', l: [['Terre', 9.8], ['Mars', 3.7], ['Lune', 1.6]] }, y: { n: 'Poids', c: 'P', u: 'N', max: 50, pas: 10 }, f: (m, g) => m * g, vue: poids,
      voir: 'Le dynamomètre mesure le poids, la balance affiche la masse.', loi: '**P = m × g**. La masse (kg) est la même partout. Le poids (N) dépend du lieu : g ≈ 9,8 N/kg sur Terre, 3,7 sur Mars, 1,6 sur la Lune.', brevet: 'Le poids est proportionnel à la masse, et le coefficient est g, l’intensité de la pesanteur du lieu.', lim: 'La balance est supposée réglée pour chaque lieu. Le ressort du dynamomètre est dessiné, pas mesuré.', multi: 1 },
    { id: 'cinetique', ch: 'energie', t: 'L’énergie cinétique', s: 'Vitesse, masse et danger', q: 'Une voiture roule deux fois plus vite. Que devient son énergie cinétique ?', o: ['Elle est multipliée par quatre', 'Elle est multipliée par deux', 'Elle ne change pas'],
      x: { n: 'Vitesse', c: 'v', u: 'm/s', min: 0, max: 30, pas: 5, def: 10 }, z: { n: 'Masse', l: [['800 kg', 800], ['1 200 kg', 1200], ['2 000 kg', 2000]] }, y: { n: 'Énergie cinétique', c: 'Ec', u: 'kJ', max: 900, pas: 300 }, f: (v, m) => m * v * v / 2000, vue: vitesse,
      voir: 'La jauge montre l’énergie cinétique du véhicule, en kilojoules.', loi: '**Ec = [[1|2]] × m × v²**. À cause du carré, une vitesse double donne une énergie quatre fois plus grande. Avec la masse, c’est proportionnel.', brevet: 'Les points ne sont pas alignés avec l’origine : l’énergie cinétique n’est pas proportionnelle à la vitesse.', lim: 'Valeurs calculées avec la formule. 1 kJ = 1 000 J. C’est cette énergie que les freins doivent dissiper : voilà pourquoi la distance de freinage augmente si vite.' },
    { id: 'photosynthese', ch: 'plantes', t: 'La plante et la lumière', s: 'Élodée et dioxygène', q: 'J’éclaire de plus en plus une plante dans l’eau. Que fait la quantité de dioxygène rejetée ?', o: ['Elle augmente, puis elle plafonne', 'Elle reste la même', 'Elle diminue'],
      x: { n: 'Éclairement', c: 'lumière', u: '%', min: 0, max: 100, pas: 10, def: 20 }, z: { n: 'CO₂ dans l’eau', l: [['Peu de CO₂', 0], ['Beaucoup de CO₂', 1]] }, y: { n: 'Bulles', c: 'bulles', u: 'par min', max: 60, pas: 15 }, f: (L, co) => Math.round((co ? 72 : 26) * L / (L + (co ? 30 : 18))), vue: elodee,
      voir: 'Les bulles de dioxygène montent dans le tube. Essaie aussi dans le noir complet.', loi: 'La **photosynthèse** a besoin de **lumière** et de **CO₂**. Sans lumière, la plante ne rejette plus de dioxygène. Avec beaucoup de lumière, c’est le CO₂ qui finit par manquer : la courbe plafonne.', brevet: 'Quand l’éclairement augmente, le nombre de bulles augmente. J’en déduis que la lumière est nécessaire à la photosynthèse.', lim: 'Modèle simplifié : les nombres sont inventés pour montrer l’allure d’une vraie courbe. Dans le noir, la plante respire et consomme même un peu de dioxygène.' },
    { id: 'amylase', ch: 'digestion', t: 'Une enzyme au travail', s: 'Amidon, amylase et température', q: 'À quelle température l’amylase, une enzyme de la salive, digère-t-elle le mieux l’amidon ?', o: ['Autour de 37 °C, comme dans le corps', 'Plus il fait chaud, mieux elle agit', 'La température ne change rien'],
      x: { n: 'Température', c: 'T', u: '°C', min: 0, max: 80, pas: 5, def: 20 }, z: { n: 'Dans le tube', l: [['Avec amylase', 1], ['Sans amylase (témoin)', 0]] }, y: { n: 'Amidon restant', c: 'amidon', u: '%', max: 100, pas: 25 }, f: (T, z) => z ? Math.round(100 * (1 - activite(T))) : 100, vue: amylase,
      voir: 'L’eau iodée devient bleu-noir s’il reste de l’amidon, et jaune-brun s’il n’y en a plus.', loi: 'Une **enzyme** accélère la digestion. L’amylase transforme l’amidon en sucres plus petits, surtout **autour de 37 °C**. Le froid la ralentit, une forte chaleur la détruit.', brevet: 'Dans le tube témoin, l’amidon reste. Avec l’amylase, il disparaît : c’est donc bien l’enzyme qui agit.', lim: 'Modèle simplifié : les pourcentages sont inventés pour montrer l’allure des résultats. Ne change qu’une chose à la fois, et garde toujours un témoin.' },
    { id: 'selection', ch: 'evolution', t: 'La sélection naturelle', s: 'Papillons clairs et sombres', q: 'Sur des troncs sombres, les papillons sombres deviennent plus nombreux. Pourquoi ?', o: ['Moins visibles, ils sont moins mangés et laissent plus de descendants', 'Chaque papillon fonce peu à peu pour se cacher', 'C’est toujours la couleur la plus foncée qui gagne'],
      x: { n: 'Génération', c: 'génération', u: '', min: 0, max: 10, pas: 1, def: 0 }, z: { n: 'Troncs', l: [['Troncs sombres', 2], ['Troncs clairs', 1]] }, y: { n: 'Papillons sombres', c: 'sombres', u: '%', max: 100, pas: 25 }, f: (g, m) => Math.round(freq(g, m)), vue: selection,
      voir: 'L’oiseau mange surtout les papillons qu’il voit. Change la couleur des troncs et compare.', loi: 'Les papillons **naissent** clairs ou sombres. Dans un milieu donné, les mieux cachés survivent davantage et laissent **plus de descendants** : leur caractère devient plus fréquent. C’est la **sélection naturelle**.', brevet: 'Aucun individu ne se transforme : c’est la proportion de chaque forme qui change au fil des générations.', lim: 'Modèle simplifié, inspiré de la phalène du bouleau. Les chances de survie sont inventées, et le hasard, réel dans la nature, n’est pas représenté ici.', multi: 1 }
  ];
})();

let L = null;
const expDe = id => LABO.find(x => x.id === id), ouvreLabo = id => { const E = expDe(id); return { id, x: E.x.def, z: 0, pts: [], prev: null, ordre: melange([0, 1, 2]), rep: null, msg: '' }; };
const labY = (E, x = L.x, z = L.z) => E.f(x, E.z.l[z][1]), uni = (v, u) => nb(v) + (u ? '\u00a0' + u : '');
const COUL = ['#2F50F0', '#C73E34', '#0A7A4B'], signe = (i, x, y) => i === 0 ? `<circle cx="${x}" cy="${y}" r="5.500" fill="${COUL[0]}" stroke="#fff" stroke-width="1.500"/>` : i === 1 ? `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${COUL[1]}" stroke="#fff" stroke-width="1.500"/>` : `<path d="M${x} ${y - 6.5}L${x + 6.5} ${y + 5}H${x - 6.5}z" fill="${COUL[2]}" stroke="#fff" stroke-width="1.500"/>`;
/* Graphique des mesures. La courbe du modèle n'apparaît qu'après la conclusion. */
function labGraphe(E) {
  const X = v => 46 + (v - 0) / E.x.max * 256, Y = v => 176 - v / E.y.max * 148, xs = Array.from({ length: 6 }, (_, i) => E.x.max * i / 5).map(v => Math.round(v * 10) / 10), series = [...new Set(L.pts.map(q => q.z))].sort();
  const courbe = z => { const n = E.id === 'selection' ? 10 : 60; let d = ''; for (let i = 0; i <= n; i++) { const v = E.x.min + (E.x.max - E.x.min) * i / n; d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(labY(E, v, z)).toFixed(1); } return d; };
  return `<svg class="labg" viewBox="0 0 320 214" role="img" aria-label="Graphique : ${esc(E.y.n)} selon ${esc(E.x.n.toLowerCase())}, ${pl(L.pts.length, 'mesure')}">${Array.from({ length: Math.round(E.y.max / E.y.pas) + 1 }, (_, i) => `<path d="M46 ${Y(i * E.y.pas)}H302" stroke="#D3DAF2" stroke-width="1"/><text x="40" y="${Y(i * E.y.pas) + 4}" text-anchor="end">${i * E.y.pas}</text>`).join('')}${xs.map(v => `<text x="${X(v)}" y="192" text-anchor="middle">${nb(v)}</text>`).join('')}<path d="M46 20V176H306" fill="none" stroke="#1A1D47" stroke-width="2"/><text x="46" y="12" text-anchor="start" class="ax">${E.y.n} (${E.y.u})</text><text x="304" y="209" text-anchor="end" class="ax">${E.x.n}${E.x.u ? ` (${E.x.u})` : ''}</text>${L.rep != null ? series.map(z => `<path d="${courbe(z)}" fill="none" stroke="${COUL[z]}" stroke-width="2.500" stroke-dasharray="6 5" opacity=".7"/>`).join('') : ''}${L.pts.map(q => signe(q.z, Math.round(X(q.x) * 10) / 10, Math.round(Y(q.y) * 10) / 10)).join('')}</svg>${series.length ? `<p class="labl">${series.map(z => `<span><svg width="16" height="16" aria-hidden="true">${signe(z, 8, 8)}</svg> ${E.z.l[z][0]}</span>`).join('')}</p>` : ''}`;
}
/* Assez de mesures : quatre valeurs différentes pour le même second réglage ; deux séries d'au moins deux points si la question compare. */
const labPret = E => { const n = E.z.l.map((_, z) => new Set(L.pts.filter(q => q.z === z).map(q => q.x)).size); return E.multi ? Math.max(...n) >= 3 && n.filter(k => k >= 2).length >= 2 : Math.max(...n) >= 4; };
const labScene = E => `<svg class="sch lab" viewBox="0 0 320 220" role="img" aria-label="${esc(E.t)} : ${esc(E.x.n)} ${uni(L.x, E.x.u)}, ${esc(E.z.l[L.z][0])}. ${esc(E.y.n)} : ${uni(labY(E), E.y.u)}.">${E.vue(L.x, E.z.l[L.z][1], labY(E))}</svg>`;
const labLu = E => `${E.y.n} : <b>${uni(labY(E), E.y.u)}</b>`;

V.labo = id => {
  const E = expDe(id);
  if (!E) return { c: 'violet', haut: barre('autrement', 'Le labo'), h: dit('Ici, tu manipules. Prévois, change un seul réglage, mesure, puis conclus : c’est la démarche du brevet.') + [['pc', 'Physique'], ['svt', 'SVT']].map(([m, n]) => `<h2 class="tit">${n}</h2><div class="tuiles">${LABO.filter(x => CH[x.ch].mat === m).map(x => tuile('labo/' + x.id, m, x.t, x.s)).join('')}</div>`).join('') + '<p class="info">Ce sont des modèles, pas de vraies mesures. Rien n’est noté.</p>' };
  if (L?.id !== id) L = ouvreLabo(id);
  const pret = labPret(E), choix = (act, sel) => `<div class="choix">${L.ordre.map(i => `<button data-act="${act}" data-i="${i}" aria-pressed="${sel === i}" class="${sel === i ? 'sel' : ''}"><span>${E.o[i]}</span></button>`).join('')}</div>`, fini = L.rep != null;
  const etape = (n, t, ok) => `<h2 class="labt"><i class="${ok ? 'ok' : ''}">${ok ? ic('check', 18, 4) : n}</i>${t}</h2>`;
  return { c: CH[E.ch].mat, haut: barre('labo', E.t), h: `<div class="etroit">
    <section class="card">${etape(1, 'Je prévois', L.prev != null)}<p>${E.q}</p>${L.prev == null ? choix('labprev') : `<p>Ta prévision : <b>${E.o[L.prev]}</b>.</p>`}</section>
    ${L.prev == null ? '<p class="info">Pas de piège : une prévision peut être fausse. L’expérience va te le dire.</p>' : `<section class="card">${etape(2, 'J’expérimente', pret)}<div id="labs">${labScene(E)}</div><p class="info">${E.voir}</p>
      <div class="labr"><label for="labx">${E.x.n} : <b id="labv">${uni(L.x, E.x.u)}</b></label><div class="row"><button class="jr" data-act="labpas" data-d="-1" aria-label="Diminuer">−</button><input type="range" id="labx" min="${E.x.min}" max="${E.x.max}" step="${E.x.pas}" value="${L.x}"><button class="jr" data-act="labpas" data-d="1" aria-label="Augmenter">+</button></div></div>
      <div role="group" aria-label="${E.z.n}"><p class="info">${E.z.n}</p><div class="row wrap">${E.z.l.map((o, i) => `<button class="jr" data-act="labz" data-i="${i}" aria-pressed="${L.z === i}">${o[0]}</button>`).join('')}</div></div>
      <p class="laby" id="laby" role="status">${labLu(E)}</p><button class="btn" data-act="labnote">Noter cette mesure</button>${L.msg ? `<p class="av labm" role="status">${L.msg}</p>` : ''}</section>
    <section class="card">${etape(3, 'Je regarde mes mesures', pret)}${L.pts.length ? labGraphe(E) + `<div class="labtab"><table><thead><tr><th>${E.z.n}</th><th>${E.x.n}${E.x.u ? ` (${E.x.u})` : ''}</th><th>${E.y.n} (${E.y.u})</th></tr></thead><tbody>${[...L.pts].sort((a, b) => a.z - b.z || a.x - b.x).map(q => `<tr><td>${E.z.l[q.z][0]}</td><td>${nb(q.x)}</td><td>${nb(q.y)}</td></tr>`).join('')}</tbody></table></div><button class="lienb" data-act="labvide">Effacer mes mesures</button>` : '<p class="info">Ton graphique se dessine ici, mesure après mesure.</p>'}</section>
    ${!pret ? `<p class="info">${E.multi ? `Pour conclure, il te faut au moins trois mesures dans un cas, et deux dans un autre.` : 'Pour conclure, il te faut au moins quatre mesures avec le même second réglage.'}</p>` : `<section class="card">${etape(4, 'Je conclus', fini)}<p>${E.q}</p>${fini ? '' : choix('labconc')}</section>${fini ? `<section class="cor ${L.rep === 0 ? 'ok' : 'ko'}" role="status"><h2>${L.rep === 0 ? 'Bonne conclusion !' : 'Regarde encore ton graphique.'}</h2><p>${L.rep === 0 ? (L.prev === 0 ? 'Ta prévision était juste, et tes mesures le confirment.' : 'Tu t’attendais à autre chose, et tes mesures t’ont fait changer d’avis. C’est exactement ça, la science.') : `La bonne conclusion : <b>${E.o[0]}</b>.`}</p></section><section class="card"><h2>Ce qu’il faut retenir</h2><p>${fmt(E.loi)}</p><p><b>À écrire au brevet :</b> « ${E.brevet} »</p><p class="info"><b>Limites du modèle.</b> ${E.lim}</p></section>${lien('fiche/' + E.ch, 'Relire la fiche du cours', 'gris')}<button class="lienb" data-act="labre">Recommencer l’expérience</button>` : ''}`}`}
    <button class="lienb" data-act="signaler" data-q="labo ${esc(E.t)}">Signaler une erreur</button></div>` };
};
const labMaj = () => { const E = expDe(L?.id); if (!E || !$('#labs')) return; $('#labs').innerHTML = labScene(E); $('#labv').textContent = uni(L.x, E.x.u); $('#laby').innerHTML = labLu(E); };
document.addEventListener('input', e => { if (e.target.id !== 'labx' || !L) return; L.x = +e.target.value; labMaj(); });
A.labpas = b => { const E = expDe(L.id); L.x = Math.min(E.x.max, Math.max(E.x.min, L.x + b.dataset.d * E.x.pas)); $('#labx').value = L.x; labMaj(); };
A.labprev = b => { L.prev = +b.dataset.i; rendu(true); $('#labs')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
A.labz = b => { L.z = +b.dataset.i; rendu(true); };
A.labnote = () => {
  const E = expDe(L.id), d = L.pts[L.pts.length - 1]; if (L.pts.some(q => q.x === L.x && q.z === L.z)) { L.msg = 'Tu as déjà cette mesure. Change un réglage.'; return rendu(true); }
  L.msg = d && d.x !== L.x && d.z !== L.z && !L.pts.some(q => q.z === L.z) ? `Attention : tu as changé deux réglages à la fois. Pour savoir lequel agit, n’en change qu’un.` : `Mesure notée : ${E.x.n.toLowerCase()} ${uni(L.x, E.x.u)}, ${E.y.n.toLowerCase()} ${uni(labY(E), E.y.u)}.`;
  L.pts.push({ x: L.x, z: L.z, y: labY(E) }); rendu(true);
};
A.labvide = () => { L.pts = []; L.rep = null; L.msg = ''; rendu(true); };
A.labconc = b => { L.rep = +b.dataset.i; rendu(true); $('.cor')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
A.labre = () => { L = ouvreLabo(L.id); rendu(); };
