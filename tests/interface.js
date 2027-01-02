/* Teste l'application dans un vrai navigateur, comme une élève sur téléphone. Lancer : node tests/interface.js
   Il faut Chrome et le module playwright-core (npm install --no-save playwright-core). CHROME et PLAYWRIGHT permettent de donner d'autres chemins. */
const fs = require('fs'), path = require('path'), http = require('http'), R = path.join(__dirname, '..');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const serveur = http.createServer((q, r) => {
  let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(R) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let n = 0, ko = 0, titre = ''; const ok = (c, t) => { n++; if (!c) { ko++; console.log('  ERREUR', titre, ':', t); } };
(async () => {
  await new Promise(r => serveur.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${serveur.address().port}/`;
  const nav = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ouvrir = async (o = {}, init) => {
    const c = await nav.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block', ...o }), p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => ok(0, 'erreur JavaScript : ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { sessionStorage.ouv = 1; }); if (init) await p.addInitScript(init.f, init.a); await p.goto(URL0); return p;
  };
  const tout = p => p.evaluate(() => { S.pref.tuto = 1; S.pref.ron = 0; Object.keys(CH).forEach(k => { S.seen[k] = 1; }); MATS.forEach(m => { S.diag[m] = { d: jour(), t: 1, p: .5, n: 10 }; }); save(); });
  const aller = async (p, h, ms = 15) => { await p.evaluate(h => { location.hash = '#/' + h; }, h); await p.waitForTimeout(ms); };
  const partie = async (t, f) => { titre = t; const a = n, b = ko, d = Date.now(); try { await f(); } catch (e) { ok(0, String(e.message).split('\n')[0]); } console.log(ko === b ? 'ok    ' : 'ERREUR', t, `(${n - a} vérifications, ${Math.round((Date.now() - d) / 1000)} s)`); };

  await partie('QCM et exercices de tous les chapitres', async () => {
    const p = await ouvrir(); await tout(p);
    const r = await p.evaluate(async () => {
      const pb = [], q = s => document.querySelector(s), att = ms => new Promise(r => setTimeout(r, ms)), lire = t => { if (/\bundefined\b|\bNaN\b|\[object/.test(q('#app').textContent)) pb.push('texte illisible ' + t); }; let nb = 0;
      for (const id in CONTENU) {
        PAUSES.series.length = 0; Q = null; location.hash = '#/qcm/' + id; await att(25);
        for (let k = 0; Q && !Q.termine && k < 20; k++) {
          if (Q.it.type === 'multi') { nb++; const B = () => document.querySelectorAll('.choix button'), bons = Q.it.choix.map((c, i) => c[1] ? i : -1).filter(i => i >= 0), faux = Q.it.choix.findIndex(c => !c[1]), t = k % 3; if (B().length !== 5 || !q('.plusieurs')) pb.push('cinq cases ' + Q.it.id); (t ? t === 1 ? bons : bons.slice(1) : [faux]).forEach(i => B()[i].click()); if (Q.rep) pb.push('comptée sans validation ' + Q.it.id); q('[data-act=valmulti]').click(); if (t === 1 ? Q.rep.s !== 1 || !q('.cor.ok') : Q.rep.s >= .75 || !q('.cor.ko') || !q('.rappel')) pb.push('note des cases ' + Q.it.id + ' ' + Q.rep.s); if (document.querySelectorAll('.choix small').length !== 5) pb.push('chaque choix est expliqué ' + Q.it.id); lire(Q.it.id); q('[data-act=suite]').click(); continue; }
          nb++; const b = document.querySelectorAll('.choix button'), juste = k % 3 > 0; if (b.length !== 4 || new Set(Q.it.choix).size !== 4) { pb.push('quatre choix différents ' + Q.it.id); break; }
          b[Q.it.choix.findIndex(x => (x === Q.it.bon) === juste)].click(); if (q('.cor') || Q.rep) pb.push('réponse comptée sans validation ' + Q.it.id); q('[data-act=valider]').click(); if (!juste && !q('.rappel [data-act=fiche]')) pb.push('rappel absent ' + Q.it.id); if (!q('.cor.' + (juste ? 'ok' : 'ko'))) pb.push('correction absente ' + Q.it.id); lire(Q.it.id); q('[data-act=suite]').click();
        }
        if (!Q?.termine) pb.push('pas de bilan ' + id); lire('bilan ' + id); if (![...document.querySelectorAll('a')].some(a => a.textContent === 'Faire une autre série')) pb.push('autre série absente ' + id);
        PAUSES.exos = {}; X = null; location.hash = '#/exos/' + id; await att(25);
        for (let i = 0; i < CONTENU[id].exos.length; i++) {
          nb++; const e = CONTENU[id].exos[i]; if (X?.i !== i) { pb.push('exercice sauté ' + id + ' ' + i); break; }
          if (e[2]) { q('#rep').value = e[2][0]; q('form .btn').click(); if (!X.r?.s) pb.push('bonne réponse refusée ' + id + ' ' + i); }
          else { q('#txt').value = 'Ma réponse'; q('[data-act=voir]').click(); document.querySelectorAll('.grille button').forEach(b => b.click()); q('[data-act=grok]')?.click(); }
          lire('exercice ' + id + ' ' + i); const s = q('[data-act=exosuite]'); if (!s) { pb.push('pas de suite ' + id + ' ' + i); break; } s.click();
        }
        if (!/terminés/.test(q('#app').textContent)) pb.push('fin des exercices ' + id);
      }
      return { pb, nb };
    });
    n += r.nb; r.pb.forEach(x => ok(0, x)); await p.context().close();
  });

  await partie('Séries sans répétition', async () => {
    const p = await ouvrir(); await tout(p);
    const r = await p.evaluate(() => Object.keys(CONTENU).map(id => { const vus = [], N = CONTENU[id].qcm.length; S.log = []; while (vus.length < N) { const f = fileAdapt([id], 8); for (let q; vus.length < N && (q = f());) { vus.push(q.id); S.log.push({ d: 1, c: id, i: +q.id.split(':')[1], k: q.k, s: 1, src: 'qcm', n: 1 }); } } return [id, new Set(vus).size, N, inedites(id)]; }));
    r.forEach(([id, a, b, c]) => ok(a === b && c === 0, `${id} : ${a} questions différentes sur ${b}`)); await p.context().close();
  });

  await partie('Brevets blancs de bout en bout', async () => {
    const p = await ouvrir(); await tout(p);
    for (const k of await p.evaluate(() => BREVETS.flatMap(b => b.epreuves.map(e => b.id + '/' + e.id)))) {
      await aller(p, 'epreuve/' + k, 60);
      const t = await p.evaluate(async k => {
        const q = s => document.querySelector(s); q('[data-act=exstart]').click(); let g = 0;
        while (q('[data-act=part][data-d="1"]') && g++ < 9) { document.querySelectorAll('[data-rep]').forEach(x => { x.value = '12'; x.dispatchEvent(new Event('input', { bubbles: true })); }); q('[data-act=part][data-d="1"]').click(); }
        q('[data-act=exfin]').click(); await new Promise(r => setTimeout(r, 50)); if (S.exam[k].etat === 'cours') q('dialog button.btn:not(.gris)')?.click();
        return [S.exam[k].etat, /undefined|NaN/.test(q('#app').textContent)];
      }, k); ok(t[0] !== 'cours' && !t[1], k + ' ' + t);
    }
    await p.context().close();
  });

  await partie('Mini-jeu « Schéma muet »', async () => {
    const p = await ouvrir(); await tout(p); await aller(p, 'jeu/schema', 60);
    const r = await p.evaluate(async () => {
      const pb = [], q = s => document.querySelector(s), att = ms => new Promise(r => setTimeout(r, ms)); let nb = 0;
      for (const [f] of THEMES_S) { if (!MUETS.some(x => !f || x.f.includes(f))) pb.push('thème vide ' + f); q(`[data-act=jeusf][data-f="${f}"]`).click(); if (J.f !== f || (f && !MUETS.find(x => x.i === J.sn).f.includes(f))) pb.push('filtre ' + f); nb++; }
      for (const x of MUETS) for (const juste of [true, false]) {
        nb++; const s = SCHEMAS[x.i]; J = { ...muet(''), sn: x.i, t: s[2], c: melange([...s[4].map(p => p[2]), ...s[5]]), p: s[4].map(() => null), a: 0 }; PAUSES.jeu.schema = J; rendu(true);
        const voulu = s[4].map(p => p[2]); if (!juste) voulu[0] = s[5][0];
        for (const v of voulu) { if (q('[data-act=jeusv]')) pb.push('vérifier trop tôt ' + s[2]); q(`[data-act=jeusm][data-i="${J.c.indexOf(v)}"]`).click(); }
        if (!q('[data-act=jeusv]')) { pb.push('pas de bouton vérifier ' + s[2]); continue; }
        q('.ordre [data-i="1"]').click(); if (J.p[1] !== null || J.a !== 1) pb.push('enlever une légende ' + s[2]); q(`[data-act=jeusm][data-i="${J.c.indexOf(voulu[1])}"]`).click();
        q('[data-act=jeusv]').click(); if (!!J.gagne !== juste || document.querySelectorAll('.sch .num.ko').length !== (juste ? 0 : 1)) pb.push('correction ' + s[2] + ' ' + juste); if (/undefined|NaN|null/.test(q('#app').textContent)) pb.push('texte ' + s[2]);
      }
      if (S.log.length) pb.push('le jeu ne doit rien noter'); q('[data-act=jeunv]').click(); q('[data-act=jeusm]').click(); garderPauses(); return { pb, nb, t: J.t, p: J.p.filter(Boolean).length };
    });
    n += r.nb; r.pb.forEach(x => ok(0, x)); await p.reload(); await aller(p, 'autrement', 60); await aller(p, 'jeu/schema', 60);
    ok(await p.evaluate(t => J.t === t && J.p.filter(Boolean).length === 1, r.t), 'partie reprise après fermeture'); await p.context().close();
  });

  await partie('Le labo', async () => {
    const p = await ouvrir(); await tout(p);
    const r = await p.evaluate(async () => {
      const pb = [], q = s => document.querySelector(s), att = ms => new Promise(r => setTimeout(r, ms)); let nb = 0;
      for (const E of LABO) for (const bon of [true, false]) {
        nb++; location.hash = '#/labo'; await att(25); L = null; location.hash = '#/labo/' + E.id; await att(40); q('[data-act=labprev][data-i="1"]').click(); if (q('[data-act=labconc]')) pb.push('conclure trop tôt ' + E.id);
        for (let z = 0; z < E.z.l.length; z++) { q(`[data-act=labz][data-i="${z}"]`).click(); for (let x = E.x.min; x <= E.x.max; x += E.x.pas) { const s = q('#labx'); s.value = x; s.dispatchEvent(new Event('input', { bubbles: true })); const y = E.f(x, E.z.l[z][1]); nb++; if (L.x !== x || !(y >= 0 && y <= E.y.max)) pb.push(`mesure ${E.id} ${x} ${y}`); if (/NaN|undefined|Infinity/.test(q('#labs').innerHTML)) pb.push('dessin ' + E.id + ' ' + x); q('[data-act=labnote]').click(); } }
        const t = E.z.l.length * (Math.round((E.x.max - E.x.min) / E.x.pas) + 1); if (L.pts.length !== t || document.querySelectorAll('.labtab tbody tr').length !== t) pb.push('tableau ' + E.id); if (document.querySelectorAll('.labg > circle, .labg > rect, .labg > path[stroke="#fff"]').length !== t) pb.push('points du graphique ' + E.id); if (+q('#labx').value !== L.x) pb.push('curseur ' + E.id); q('[data-act=labnote]').click(); if (L.pts.length !== t) pb.push('mesure en double ' + E.id);
        q(`[data-act=labconc][data-i="${bon ? 0 : 2}"]`).click(); if (!q('.cor.' + (bon ? 'ok' : 'ko'))) pb.push('conclusion ' + E.id); if (/undefined|NaN/.test(q('#app').textContent)) pb.push('texte ' + E.id);
      }
      for (const M of ANIMS) {
        nb++; location.hash = '#/labo'; await att(25); L = null; location.hash = '#/labo/' + M.id; await att(40);
        for (let v = 0; v <= 100; v += 2) { const s = q('#labt'); s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); nb++; if (/NaN|undefined|Infinity/.test(q('#labs').innerHTML)) pb.push('film ' + M.id + ' ' + v); if (q('#filmt').textContent.length < 20) pb.push('légende ' + M.id + ' ' + v); }
        document.querySelectorAll('[data-act=filmpas]')[1].click(); if (Math.round(L.t) !== M.pas[1][0]) pb.push('étape ' + M.id); q('[data-act=filmjoue]').click(); await att(250); if (!(L.t > M.pas[1][0])) pb.push('lecture ' + M.id); q('[data-act=filmjoue]').click(); const t0 = L.t; await att(80); if (L.t !== t0) pb.push('pause ' + M.id);
        q('[data-act=filmrep][data-i="0"]').click(); if (!q('.cor.ok') || /undefined|NaN/.test(q('#app').textContent)) pb.push('question ' + M.id);
      }
      for (let k = 0; k < 40; k++) {
        nb++; location.hash = '#/labo'; await att(8); L = null; location.hash = '#/labo/seisme'; await att(12); if (q('[data-act=sisver]')) pb.push('séisme : vérifier trop tôt');
        for (let i = 0; i < 3; i++) { q(`[data-act=sissta][data-i="${i}"]`).click(); const s = q('#labd'), d = sisDist(i), e = Math.round(d / 8); if (d < 40 || e * 8 > 320 || Math.abs(e * 8 - d) > 4.01) pb.push('séisme : distance ' + d); s.value = e * 8 + (k % 2 && i === 2 ? 48 : 0); s.dispatchEvent(new Event('input', { bubbles: true })); q('[data-act=sisok]').click(); }
        q('[data-act=sisver]').click(); if (!!L.fini === !!(k % 2)) pb.push('séisme : vérification ' + k); if (/NaN|undefined/.test(q('#app').innerHTML)) pb.push('séisme : texte');
      }
      if (S.log.length) pb.push('le labo ne doit rien noter'); return { pb, nb };
    });
    n += r.nb; r.pb.slice(0, 12).forEach(x => ok(0, x)); await p.context().close();
  });

  for (const w of [320, 360, 1280]) await partie(`Toutes les pages à ${w} pixels de large`, async () => {
    const p = await ouvrir({ viewport: { width: w, height: 740 } }); await tout(p);
    const H = await p.evaluate(court => [...TABS.map(t => t[0]), 'evaluer', 'oral', 'aide', 'semaine', 'revisions', 'jeux', 'schemas', 'labo', ...[...LABO, ...ANIMS].map(x => 'labo/' + x.id), 'labo/seisme', ...Object.keys(MATIERES).flatMap(m => ['matiere/' + m, 'progres/' + m, 'resume/' + m, 'videos/' + m]), ...METHODES.map(m => 'methode/' + m.id), ...Object.keys(CH).filter((_, i) => !court || i % 4 === 0).flatMap(i => ['ch/' + i, 'fiche/' + i]), 'qcm/zzz', 'inconnu', '%E0%A4%A'], w !== 360);
    for (const h of H) { await aller(p, h, 12); const t = await p.evaluate(() => ({ trop: document.documentElement.scrollWidth - innerWidth, x: /undefined|NaN|\[object/.test(document.querySelector('#app').textContent), v: document.querySelector('main')?.children.length })); ok(t.trop <= 0 && !t.x && t.v, h + ' ' + JSON.stringify(t)); }
    ok(await p.locator('#nav a:visible').count() === await p.evaluate(() => TABS.length), 'tous les onglets sont visibles'); await p.context().close();
  });

  await partie('Baghera : sieste, réveil, ronron, félicitations', async () => {
    const p = await ouvrir(); await tout(p); await aller(p, 'matieres', 300); const film = () => p.evaluate(() => document.querySelector('#app .bag')?.film?.n || null);
    await p.evaluate(() => { vuActif = Date.now() - 31000; }); await p.waitForTimeout(1600); ok(await film() === 'endort', 'elle s’endort après 30 secondes');
    await p.mouse.move(100, 400); await p.mouse.move(110, 410); await p.waitForTimeout(200); ok(await film() === 'reveil', 'elle se réveille'); await p.waitForTimeout(3600); ok(await film() === null, 'elle retrouve sa tenue');
    await p.locator('#app .bag').first().click({ force: true }); await p.waitForTimeout(300); ok(await film() === 'ronron', 'elle ronronne');
    for (const f of await p.evaluate(() => Object.keys(FILMS))) ok(fs.existsSync(path.join(R, `img/anim-${f}.webp`)), 'film ' + f);
    await aller(p, 'flash/5', 200); await p.evaluate(() => { vuActif = Date.now() - 31000; }); await p.waitForTimeout(1500); ok(!await p.evaluate(() => endormie), 'pas de sieste pendant un chronomètre'); await p.context().close();
  });

  await partie('Résultats et progrès conservés', async () => {
    /* sauvegarde.json : les réponses d'une élève fictive, enregistrées par une ancienne version. Rien ne doit disparaître. */
    const txt = fs.readFileSync(path.join(__dirname, 'sauvegarde.json'), 'utf8'), avant = JSON.parse(txt);
    const p = await ouvrir({}, { f: v => { if (!sessionStorage.mis) { sessionStorage.mis = 1; localStorage.setItem('brevet-v1', v); } }, a: txt });
    for (let i = 0; i < 2; i++) {
      const S1 = await p.evaluate(() => JSON.parse(JSON.stringify(S)));
      for (const k of ['seen', 'log', 'err', 'niv', 'et', 'notes', 'diag', 'tour', 'oral']) ok(JSON.stringify(S1[k]) === JSON.stringify(avant[k]), k + ' est identique');
      for (const k in avant.exam) ok(S1.exam[k]?.etat === avant.exam[k].etat, 'épreuve ' + k); ok(S1.log.length === avant.log.length && avant.log.length > 0, 'nombre de réponses');
      ok(await p.evaluate(() => Object.keys(S.err).every(itemId) && S.log.every(l => CONTENU[l.c])), 'chaque réponse retrouve sa question'); await p.evaluate(() => save()); await p.reload();
    }
    await p.context().close();
    for (const v of ['{', 'null', '[]', '{"seen":5}', '{"log":{"a":1},"exam":null,"plan":"x"}']) { const q = await ouvrir({}, { f: v => localStorage.setItem('brevet-v1', v), a: v }); ok(await q.locator('main').count() === 1 && await q.evaluate(() => Array.isArray(S.log)), 'sauvegarde abîmée ' + v); await q.context().close(); }
  });

  await partie('Valider, rappel du cours et révisions', async () => {
    const p = await ouvrir(); await tout(p); await aller(p, 'qcm/pythagore', 150); const ch = p.locator('.choix button');
    ok(await p.locator('[data-act=valider]').isDisabled(), 'rien à valider au départ'); const faux = await p.evaluate(() => Q.it.choix.findIndex(x => x !== Q.it.bon)), bon = await p.evaluate(() => Q.it.choix.indexOf(Q.it.bon));
    await ch.nth(bon).click(); await ch.nth(faux).click(); ok(await p.evaluate(() => S.log.length === 0 && !Q.rep), 'changer d’avis ne compte pas'); await p.click('[data-act=valider]'); ok(await p.evaluate(i => S.log.length === 1 && Q.rep.i === i, faux), 'le dernier choix compte une seule fois');
    await p.click('.rappel [data-act=fiche]'); ok(await p.locator('dialog.vfiche[open]').count() === 1, 'la fiche s’ouvre après la réponse'); await p.click('dialog.vfiche > .btn'); await p.waitForTimeout(60); ok(!await p.locator('dialog').evaluateAll(l => l.some(d => d.open)) && await p.evaluate(() => Q.i === 1 && !!Q.rep) && await p.locator('[data-act=suite]').count() === 1, 'retour à la même question');
    const e = await p.evaluate(() => Object.keys(S.rev.pythagore || {})); ok(e.length === 1, 'rappel enregistré'); await p.evaluate(() => { const it = Q.it; garderRappel(it); garderRappel(it); }); ok(await p.evaluate(() => Object.keys(S.rev.pythagore).length === 1 && Object.values(S.rev.pythagore)[0].n === 3), 'pas de doublon');
    await aller(p, 'revisions', 100); ok(await p.locator('.rap').count() === 1, 'page Mes révisions'); await p.click('[data-act=rapok]'); await p.waitForTimeout(60); ok(await p.evaluate(() => rappelsARevoir()) === 0, '« Je sais »');
    await p.evaluate(() => { S.rev = {}; S.err = { 'thales:1': { d: jour(), n: 0 } }; completerRappels(); }); ok(await p.evaluate(() => Object.values(S.rev.thales)[0].q[0]) === 1, 'une ancienne erreur a son rappel');
    ok(await p.evaluate(() => { const N = nettoyer(JSON.parse(JSON.stringify(S))); return JSON.stringify(N.rev) === JSON.stringify(S.rev) && JSON.stringify(reunir(S, N).rev) === JSON.stringify(S.rev); }), 'révisions transférées sans doublon');
    await p.evaluate(() => { PAUSES.series = []; Q = null; }); await aller(p, 'evaluation/maths', 150); await p.evaluate(() => { while (Q.it.type !== 'qcm') suivante(); /* la première question peut avoir plusieurs bonnes réponses */ Q.voc = null; rendu(true); const b = document.querySelectorAll('.choix button'); b[Q.it.choix.findIndex(x => x !== Q.it.bon)].click(); document.querySelector('[data-act=valider]').click(); }); ok(await p.locator('.rappel').count() === 0, 'pas de fiche pendant une évaluation');
    await aller(p, 'flash/5', 150); await p.evaluate(() => { while (Q.it.type !== 'qcm') { suivante(); } rendu(true); document.querySelectorAll('.choix button')[Q.it.choix.findIndex(x => x !== Q.it.bon)].click(); document.querySelector('[data-act=valider]').click(); }); const f0 = await p.evaluate(() => Q.fin - Date.now()); await p.click('.rappel [data-act=fiche]'); await p.waitForTimeout(1200); await p.keyboard.press('Escape'); await p.waitForTimeout(100); const f1 = await p.evaluate(() => Q.fin - Date.now()); ok(f0 - f1 < 900, 'le chronomètre attend pendant la fiche ' + (f0 - f1));
    await p.context().close();
  });

  await partie('Tout coché au départ, pas encore vu en classe', async () => {
    const p = await ouvrir(), tot = await p.evaluate(() => Object.keys(CH).length), vusN = () => p.evaluate(() => Object.keys(S.seen).length);
    const dlg = async x => { await p.click('.nonvu'); await p.click(`dialog.choixnv [data-x="${x}"]`); await p.waitForTimeout(60); }, neuf = () => p.evaluate(() => { S = VIDE(); S.ver = 2; S.pref.tuto = 1; Q = X = null; viderPauses(); toutCocher(); save(); });
    ok(await vusN() === tot, 'tout est coché pour une nouvelle élève'); ok(/Décoche/.test(await p.textContent('.hero')), 'consigne de départ'); await p.reload(); ok(await vusN() === tot, 'toujours coché après rechargement');
    await p.evaluate(() => { Object.keys(CH).forEach(c => cocher(c, false)); save(); }); await p.reload(); ok(await vusN() === 0, 'tout décocher est respecté');
    await neuf(); await aller(p, 'evaluation/maths', 120); const c0 = await p.evaluate(() => [Q.it.id, Q.it.ch, Q.i]);
    await dlg(''); ok(await p.evaluate(a => Q.it.id === a[0] && !!S.seen[a[1]], c0), 'annuler ne change rien');
    await dlg('une'); ok(await p.evaluate(a => Q.it.id !== a[0] && Q.it.ch === a[1] && Q.i === a[2] && !!S.seen[a[1]] && !S.log.length, c0), 'une autre question du même chapitre, sans rien compter');
    await dlg('tout'); ok(await p.evaluate(a => !S.seen[a[1]] && !!S.non[a[1]] && Q.it.ch !== a[1] && CH[Q.it.ch].mat === 'maths' && !S.log.length && !Object.keys(S.err).length, c0), 'chapitre retiré, question remplacée');
    /* chaque type de série, jouée jusqu'au bout en retirant deux chapitres */
    const r = await p.evaluate(async () => {
      const pb = [], att = ms => new Promise(r => setTimeout(r, ms));
      for (const h of ['evaluation/maths', 'evaluation/emc', 'qcm/thales', 'qcm/climat', 'automatismes/court', 'mission', 'erreurs', 'flash/5']) for (let t = 0; t < 6; t++) {
        S = VIDE(); S.ver = 2; S.pref.tuto = 1; toutCocher(); Q = null; PAUSES.series = []; if (h === 'erreurs') ['thales', 'climat', 'regimes'].forEach(c => [0, 1, 2].forEach(i => { S.err[c + ':' + i] = { d: jour(), n: 0 }; }));
        location.hash = '#/matieres'; await att(8); if (h === 'mission') A.mission(); else location.hash = '#/' + h; await att(12); const total = Q.total, retires = [], ids = [];
        for (let k = 0; Q && !Q.termine && k < 30; k++) {
          if (k === 1 || k === 3) { const c = Q.it.ch; retires.push(c); document.querySelector('.nonvu').click(); document.querySelector('dialog.choixnv [data-x=tout]').click(); await att(2); if (Q.termine) break; }
          if (retires.includes(Q.it.ch)) pb.push(h + ' : question d’un chapitre retiré'); if (!S.seen[Q.it.ch]) pb.push(h + ' : chapitre non coché'); if (Q.it.id) ids.push(Q.it.id); repondre(1, { i: 0, v: '1', sel: [] }); suivante(); rendu(true);
        }
        if (total && (Q.res.length !== total || Q.i - 1 !== total)) pb.push(h + ' : ' + Q.res.length + ' réponses sur ' + total); if (new Set(ids).size !== ids.length) pb.push(h + ' : question répétée');
        rendu(true); if (/undefined|NaN/.test(document.querySelector('#app').textContent)) pb.push(h + ' : bilan illisible');
      } return pb;
    }); [...new Set(r)].forEach(x => ok(0, x)); ok(!r.length, 'séries jouées jusqu’au bout');
    /* pause, puis chapitre décoché à la main */
    await neuf(); await aller(p, 'evaluation/svt', 120); const c1 = await p.evaluate(() => { repondre(1, { i: 0, sel: [] }); suivante(); return Q.it.ch; }); await aller(p, 'matieres', 60); await p.evaluate(c => { PAUSES.series[0].le = Date.now() - 1000; cocher(c, false); save(); }, c1); await p.reload(); await p.click('[data-act=serie]'); await p.waitForTimeout(80); ok(await p.evaluate(c => Q.it.ch !== c && Q.i === 2, c1), 'série reprise sans le chapitre décoché');
    /* un seul chapitre coché : la série s'arrête proprement */
    await neuf(); await p.evaluate(() => { Object.keys(CH).forEach(c => c !== 'thales' && cocher(c, false)); save(); }); await aller(p, 'matieres', 30); await aller(p, 'qcm/thales', 100); await dlg('tout'); ok(await p.evaluate(() => Q.termine === true && !S.log.length) && !/undefined|NaN/.test(await p.textContent('#app')), 'plus aucun chapitre : bilan vide');
    /* chronomètre arrêté pendant la fenêtre */
    await neuf(); await aller(p, 'flash/5', 100); const f0 = await p.evaluate(() => Q.fin - Date.now()); await p.click('.nonvu'); await p.waitForTimeout(1200); await p.click('dialog.choixnv [data-x=""]'); await p.waitForTimeout(60); ok(Math.abs(await p.evaluate(() => Q.fin - Date.now()) - f0) < 600, 'le chronomètre attend');
    /* séance, exercices, calendrier et erreurs */
    await neuf(); await p.evaluate(() => { Q = null; faireplan(); }); await aller(p, 'seance/30', 120); const s0 = await p.evaluate(() => S.seance.chs[0]); await aller(p, 'qcm/' + s0, 120); await dlg('tout'); ok(await p.evaluate(c => S.seance.chs.length === 1 && S.seance.chs[0] !== c && !S.plan.items.some(x => x.t === 'ch' && x.id === c), s0), 'séance et calendrier sans le chapitre');
    await neuf(); await aller(p, 'exos/pythagore', 120); await dlg('une'); ok(await p.evaluate(() => X.id === 'pythagore' && X.i === 1 && !S.log.length), 'exercice changé'); await dlg('tout'); ok(await p.evaluate(() => X.id !== 'pythagore' && CH[X.id].mat === 'maths' && !S.seen.pythagore), 'exercices d’un autre chapitre');
    ok(await p.evaluate(() => { S.err = { 'pythagore:1': { d: jour(), n: 0 } }; const a = erreursDues().length; cocher('pythagore', true); return a === 0 && erreursDues().length === 1; }), 'les erreurs d’un chapitre retiré attendent qu’il soit recoché');
    /* transfert */
    ok(await p.evaluate(() => { const d = f => { const x = S; S = VIDE(); toutCocher(); f?.(); const y = nettoyer(JSON.parse(JSON.stringify(S))); S = x; return y; }, A1 = d(), B1 = d(() => cocher('thales', false)), V = nettoyer({ seen: { thales: 1.7e12 }, log: [] }); const a = reunir(A1, B1), b = reunir(B1, A1), c = reunir(A1, V); return !a.seen.thales && !b.seen.thales && !!a.seen.climat && Object.keys(c.seen).join() === 'thales' && vierge(A1) && !vierge(B1); }), 'le choix de l’élève l’emporte au transfert');
    await p.context().close();
  });

  await partie('Plusieurs bonnes réponses', async () => {
    const p = await ouvrir(); await tout(p); const pose = (c, h = 'qcm') => p.evaluate(([c]) => { PAUSES.series = []; S.err = {}; S.rev = {}; const i = CONTENU[c].qcm.findIndex(q => q.multi), it = item(c, i); lancer({ titre: 'Essai', src: 'qcm', total: 1, next: fileListe([it]), ret: 'reviser' }); return it.choix.map(c => c[1]); }, [c]);
    /* chaque question est jouée une fois : tout cocher ne suffit pas, tout juste donne 100 % */
    const r = await p.evaluate(() => { const pb = []; let nb = 0; for (const c in CONTENU) CONTENU[c].qcm.forEach((q, i) => { if (!q.multi) return; nb++; for (const tous of [1, 0]) { const it = item(c, i); Q = null; PAUSES.series = []; lancer({ titre: 'Essai', src: 'qcm', total: 1, next: fileListe([it]), ret: 'reviser' }); it.choix.forEach((x, j) => { if (tous || x[1]) document.querySelectorAll('.choix button')[j].click(); }); document.querySelector('[data-act=valmulti]').click(); if (tous ? Q.rep.s >= .5 : Q.rep.s !== 1) pb.push(it.id + ' ' + Q.rep.s); if (/undefined|NaN|\[\[|\|/.test(document.querySelector('#app').textContent)) pb.push('texte ' + it.id); if (document.documentElement.scrollWidth > innerWidth) pb.push('débordement ' + it.id); } }); return { pb, nb }; });
    n += r.nb; r.pb.forEach(x => ok(0, x)); ok(r.nb >= 180, r.nb + ' questions');
    const v = await pose('climat'), b = p.locator('.choix button'); ok(await p.locator('[data-act=valmulti]').isDisabled(), 'rien à valider'); await b.nth(0).click(); await b.nth(0).click(); ok(await p.locator('[data-act=valmulti]').isDisabled(), 'on peut décocher');
    await b.nth(v.indexOf(true)).click(); await p.click('[data-act=valmulti]'); ok(await p.evaluate(() => Object.keys(S.err).length === 1 && Object.keys(S.rev.climat).length === 1), 'réponse incomplète gardée dans Mes erreurs et Mes révisions');
    await pose('climat'); await p.evaluate(() => entendu(['réponses A et C'])); ok(await p.locator('.choix [aria-checked=true]').count() === 2 && await p.evaluate(() => !Q.rep), 'deux lettres dites, à valider'); ok(await p.evaluate(() => /Plusieurs réponses.*Réponse E/.test(texteQuestion())), 'lecture des cinq choix');
    await p.context().close();
  });

  await partie('Tutoriel', async () => {
    const js = fs.readdirSync(path.join(R, 'js')).filter(f => f !== 'aides.js').map(f => fs.readFileSync(path.join(R, 'js', f), 'utf8')).join('\n');
    const p = await ouvrir({ viewport: { width: 320, height: 640 } }), n = await p.evaluate(() => TUTO.length);
    const { onglets, texte } = await p.evaluate(() => ({ onglets: TABS.map(t => t[1]), texte: TUTO.map(t => t[2]).join(' ') }));
    for (const o of onglets) ok(texte.includes(o), 'onglet absent du tutoriel : ' + o);
    for (const [, l] of texte.matchAll(/« (.+?) »/g)) ok(js.includes(l), 'le tutoriel cite un bouton disparu : ' + l);
    await aller(p, 'tuto', 200); await p.evaluate(() => { vuActif = Date.now() - 31000; }); await p.waitForTimeout(1300); ok(await p.locator('.tuto .bag.dessin image[href*="baghera-tete"]').count() === 1 && !await p.locator('.tuto .film').count(), 'le tutoriel garde le dessin de Baghera'); for (let i = 1; i < n; i++) { ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'débordement étape ' + i); await p.click('main a.btn'); await p.waitForTimeout(80); }
    await p.click('[data-act=tutofin]'); await p.waitForTimeout(100); ok(await p.evaluate(() => S.pref.tuto) === 2 && !await p.locator('[href="#/tuto"]').count(), 'tutoriel terminé, plus d’invitation');
    await p.evaluate(() => { S.pref.tuto = 1; rendu(); }); ok(await p.locator('.tutom').count() === 1, 'nouvelle version proposée à qui a vu l’ancienne'); await p.click('.tutom button'); ok(await p.locator('.tutom').count() === 0, 'refus gardé'); await p.context().close();
  });

  await partie('Garder l’écran allumé', async () => {
    const p = await ouvrir({}, { f: () => { window.verrous = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { verrous++; const e = new EventTarget(); e.release = async () => { verrous--; e.dispatchEvent(new Event('release')); }; return e; } } }); } }); await tout(p); await aller(p, 'reglages', 100);
    const nb = () => p.evaluate(async () => { await veillerEcran(); return verrous; }), touche = () => p.evaluate(() => document.querySelector('[data-act=recran]').click());
    ok(await nb() === 0, 'éteint au départ'); await touche(); await p.waitForTimeout(100); ok(await nb() === 1 && await nb() === 1, 'un seul verrou après activation'); ok(await p.locator('[data-act=recran][aria-checked=true]').count() === 1, 'interrupteur allumé');
    await p.evaluate(() => { vuActif = Date.now() - 700000; }); ok(await nb() === 0, 'rendu après 10 minutes sans activité'); await p.evaluate(() => { vuActif = Date.now(); }); ok(await nb() === 1, 'repris au retour');
    await touche(); await p.waitForTimeout(100); ok(await nb() === 0, 'rendu quand on désactive'); await p.context().close();
  });

  await partie('Progrès sur un autre appareil', async () => {
    /* faux serveur familial, avec les mêmes règles que le vrai (dépôt Piano, dossier serveur) : code propre à l'appli, versions, conflits */
    const C = {}, envois = [], ADMIN = 'clé du grenier 42'; let refus = 0, CODE = '';
    const faux = async r => {
      const q = r.request(), u = new URL(q.url()), n = u.pathname.split('/')[3], rep = (s, x) => r.fulfill({ status: s, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(x) });
      const jeton = decodeURIComponent((q.headers().authorization || '').slice(7));
      if (n === 'code') { if (jeton !== ADMIN) return rep(401, { erreur: 'admin' }); CODE = JSON.parse(q.postData()).code; return rep(200, {}); }
      if (!CODE) return rep(404, { erreur: 'appli-sans-code' });
      if (jeton !== CODE) return rep(401, { erreur: 'code' });
      if (!n) return rep(200, { carnets: Object.keys(C).map(k => ({ n: +k, v: C[k].v, t: C[k].t, r: C[k].r })) });
      if (q.method() === 'GET') return C[n] ? rep(200, C[n]) : rep(404, { erreur: 'absent' });
      if (q.method() === 'DELETE') { delete C[n]; return rep(200, {}); }
      const base = +u.searchParams.get('base'); if ((C[n]?.v || 0) !== base) { refus++; return rep(409, { erreur: 'conflit', v: C[n]?.v || 0 }); }
      C[n] = { v: base + 1, t: Date.now(), r: +u.searchParams.get('r'), doc: q.postData() }; envois.push(q.postData()); return rep(200, { v: base + 1 });
    };
    const appareil = async (permis = 1) => { const p = await ouvrir(); await p.route('https://piano.all-intelligent.workers.dev/**', faux); await tout(p); await aller(p, 'reglages', 80); if (permis) await p.evaluate(() => SY.autorise(true)); return p; };
    const sync = async p => { await p.evaluate(() => SY.sync(true)); await p.waitForTimeout(60); }, lire = (p, f, x) => p.evaluate(f, x), entre = async (p, n) => { await p.evaluate(() => { document.querySelector('#srvcode').closest('details').open = true; }); await p.fill('#srvcode', CODE); await p.click('[data-act=srventre]'); await p.waitForTimeout(150); if (n !== undefined) { await p.click(n ? `[data-act=srvprend][data-n="${n}"]` : '[data-act=srvprend]:not([data-n])'); await p.waitForTimeout(150); } };
    const rep = (p, id, s, d = 0) => p.evaluate(([id, s, d]) => { const it = itemId(id); noter(it, s, 'qcm'); S.log.at(-1).d += d; save(); }, [id, s, d]);
    /* par défaut, rien ne part : ni sans code, ni avec un code déjà enregistré par une version précédente */
    { const Z1 = await appareil(0); let appels = 0; Z1.on('request', q => { if (/workers\.dev/.test(q.url())) appels++; }); const ouvre = () => Z1.evaluate(() => { document.querySelector('[data-act=srvok]').closest('details').open = true; });
      ok(await lire(Z1, () => !SY.permis) && await Z1.locator('#srvcode').count() === 0 && await Z1.locator('[data-act=srvok][aria-checked=false]').count() === 1, 'synchronisation désactivée par défaut');
      await Z1.evaluate(() => localStorage.setItem(CLE + '-serveur', JSON.stringify({ code: 'x', n: 1, v: 1, h: '', p: 1 }))); await Z1.reload(); await Z1.waitForTimeout(1900); await aller(Z1, 'reglages', 80); await Z1.evaluate(() => { dispatchEvent(new Event('online')); return SY.sync(true); }); ok(!appels && await lire(Z1, () => !!SY.F && !SY.actif), 'appareil déjà relié : rien ne part sans accord');
      await ouvre(); await Z1.click('[data-act=srvok]'); await Z1.waitForTimeout(200); ok(appels > 0 && await lire(Z1, () => SY.permis), 'accord donné dans les réglages'); await Z1.evaluate(() => { SY.sort(); }); ok(await lire(Z1, () => !SY.permis && !SY.F), 'déconnecter désactive la synchronisation'); await Z1.context().close(); }
    const A1 = await appareil(), k = await lire(A1, () => BREVETS.flatMap(b => b.epreuves.map(e => b.id + '/' + e.id)).slice(0, 2));
    await A1.evaluate(k => { S.notes.maths = { v: 11.5, d: jour(), h: [] }; S.oral.p1 = 'Textesecret oral'; S.oral.plan = 1; S.rep.push({ q: 'Signalementsecret', m: 'x', d: jour() }); S.exam[k[0]] = { etat: 'fini', rest: 0, part: 0, aide: 0, pause: 0, rep: { '0-0': 'Textesecret écrit' }, pts: { '0-0': 1 }, fin: 1000 }; S.exam[k[1]] = { etat: 'cours', rest: 500, part: 0, aide: 0, pause: 1, rep: { '0-0': 'Textesecret en cours' }, pts: {} }; save(); }, k);
    await rep(A1, 'relatifs:0', 0); await rep(A1, 'relatifs:1', 1);
    await A1.evaluate(() => { document.querySelector('#srvcode').closest('details').open = true; }); await A1.fill('#srvcode', 'faux'); await A1.click('[data-act=srventre]'); await A1.waitForTimeout(120); ok(/pas encore de code/.test(await A1.innerText('#app')) && await A1.inputValue('#srvcode') === 'faux' && !envois.length, 'mauvais code refusé, saisie gardée');
    /* un parent crée le code de l'appli ; le code administrateur n'est pas gardé ; le code du piano, présent sur le même appareil, n'est jamais utilisé */
    await A1.evaluate(() => { localStorage['piano-famille'] = JSON.stringify({ code: 'code-du-piano-99' }); }); await A1.click('[data-act=srvparent]'); const neuf = await A1.inputValue('#srvneuf'); await A1.fill('#srvadm', 'faux'); await A1.click('[data-act=srvcree]'); await A1.waitForTimeout(120); ok(/administrateur/.test(await A1.innerText('#app')) && !CODE && await A1.inputValue('#srvneuf') === neuf && /^[a-z]+(-[a-z]+){3}-\d\d$/.test(neuf), 'mauvais code administrateur'); await A1.fill('#srvadm', ADMIN); await A1.click('[data-act=srvcree]'); await A1.waitForTimeout(200); ok(CODE === neuf && (await A1.innerText('#app')).includes(neuf) && await A1.evaluate(a => !JSON.stringify({ ...localStorage }).includes(a), ADMIN), 'code créé et affiché');
    ok(envois.length === 1 && C[1].r === 2 && /Élève 1/.test(await A1.innerText('#app')), 'premier envoi'); ok(!/secret|11\.5/i.test(envois.join()) && !/"(notes|oral|pref|rep":\[)/.test(envois.join()), 'ni moyennes, ni textes, ni signalements dans l’envoi');
    /* second appareil, vierge : il reçoit tout, sans toucher à ses réglages ; l'épreuve finie s'ouvre sans les textes */
    const B1 = await appareil(); await B1.evaluate(() => { S.pref.heure = '18:15'; save(); }); await entre(B1, 1); const b = await lire(B1, k => ({ log: S.log.length, err: Object.keys(S.err), ex: S.exam[k[0]]?.etat, en: S.exam[k[1]], h: S.pref.heure, n: Object.keys(S.notes).length }), k); ok(b.log === 2 && b.err.join() === 'relatifs:0' && b.ex === 'fini' && !b.en && b.h === '18:15' && !b.n, 'second appareil : ' + JSON.stringify(b));
    await aller(B1, 'epreuve/' + k[0], 80); ok(!/undefined|NaN/.test(await B1.innerText('#app')), 'épreuve reçue lisible'); await aller(B1, 'reglages', 60);
    /* erreur corrigée, rappel remis à revoir, case décochée : ce qui se défait ne revient pas */
    await B1.evaluate(() => { S.err['relatifs:0'] = { d: jour(), n: 2 }; }); await rep(B1, 'relatifs:0', 1, 5); await sync(B1); await sync(A1); ok(await lire(A1, () => !S.err['relatifs:0'] && S.log.length === 3), 'erreur corrigée ailleurs');
    await A1.evaluate(() => { const c = Object.keys(S.rev)[0], x = Object.values(S.rev[c] ||= {})[0]; x.ok = 1; save(); }); await sync(A1); await sync(B1); ok(await lire(B1, () => Object.values(Object.values(S.rev)[0])[0].ok === 1), 'rappel su ailleurs'); await B1.evaluate(() => { delete Object.values(Object.values(S.rev)[0])[0].ok; save(); }); await sync(B1); await sync(A1); await sync(B1); ok(await lire(A1, () => !Object.values(Object.values(S.rev)[0])[0].ok), 'rappel remis à revoir');
    ok(await lire(A1, k => S.exam[k[0]].rep['0-0'] === 'Textesecret écrit' && S.exam[k[1]].rep['0-0'] === 'Textesecret en cours' && S.notes.maths.v === 11.5 && S.oral.p1 === 'Textesecret oral', k), 'textes et moyennes intacts sur le premier appareil');
    /* les deux avancent chacun de leur côté : rien ne se perd, puis plus rien ne part */
    for (let t = 0; t < 6; t++) { for (const [p, d] of [[A1, 10], [B1, 20]]) for (let j = 0; j < 4; j++) await rep(p, ['relatifs', 'racine', 'climat'][(t + j) % 3] + ':' + (j * 2 + t) % 9, (t * 7 + j * 3 + d) % 4 > 1 ? 1 : 0, d * (t + 1) * 97 + j); if (t % 2) await A1.evaluate(c => { etape(c, 'f'); }, 'climat'); await sync(A1); await sync(B1); await sync(A1); await sync(B1); }
    const x = await lire(A1, () => texteStable(extraitSrv(S))), y = await lire(B1, () => texteStable(extraitSrv(S))); ok(x === y && await lire(A1, () => S.log.length) === 3 + 48, 'deux appareils identiques'); const avant = envois.length; for (const p of [A1, B1, A1, B1]) await sync(p); ok(envois.length === avant, 'aucun envoi inutile');
    /* en même temps : le refus du serveur n'efface rien */
    await rep(A1, 'racine:1', 1, 9000); await rep(B1, 'racine:2', 1, 9500); await Promise.all([A1.evaluate(() => SY.sync()), B1.evaluate(() => SY.sync())]); await sync(A1); await sync(B1); await sync(A1); ok(await lire(A1, () => S.log.length) === 53 && await lire(B1, () => S.log.length) === 53, 'envois simultanés');
    /* pendant une série : l'envoi part, l'écran ne bouge pas */
    await rep(B1, 'climat:3', 1, 9900); await sync(B1); await aller(A1, 'qcm/relatifs', 80); await rep(A1, 'climat:4', 1, 9950); const ecran = await A1.innerText('#app'); await sync(A1); ok(JSON.parse(C[1].doc).log.length === 55 && await lire(A1, () => S.log.length) === 54 && await A1.innerText('#app') === ecran, 'série non dérangée'); await aller(A1, 'reglages', 60); await sync(A1); ok(await lire(A1, () => S.log.length) === 55, 'nouveautés prises ensuite');
    /* un autre élève de la famille a son propre carnet ; des données hostiles sont écartées */
    const D1 = await appareil(); await entre(D1, 0); ok(C[2] && await lire(D1, () => S.log.length) === 0, 'deuxième élève séparé'); C[2].v++; C[2].doc = JSON.stringify({ log: [{ d: 5, c: '<img src=x onerror=alert(1)>', s: 1 }, { d: 6, c: 'relatifs', k: 'ca', s: 1, src: '<b>', n: 1 }], err: { '<i>:1': { d: 'x' } }, seen: [], rev: { relatifs: { p: { d: 1, n: 1, q: 'x' } } }, plan: 7 }); await sync(D1); ok(await lire(D1, () => S.log.length === 1 && !Object.keys(S.err).length), 'données relues'); for (const h of ['progres', 'erreurs', 'revisions', 'reglages']) await aller(D1, h, 40);
    /* effacer ici ne revient pas du serveur ; effacer du serveur ne vide pas les appareils */
    await D1.evaluate(() => { O.raz = 1; A.raz(); }); await D1.waitForTimeout(100); ok(await lire(D1, () => !SY.F && !S.log.length) && C[2], 'effacement local, appareil déconnecté');
    await A1.evaluate(() => { SY.E.efface = true; return SY.efface(); }); ok(!C[1] && await lire(A1, () => !SY.F && S.log.length === 55), 'effacé du serveur'); await sync(B1); ok(await lire(B1, () => !SY.F && S.log.length === 54) && !C[1], 'l’autre appareil se déconnecte sans rien perdre ni renvoyer');
    /* une connexion d'avant, faite avec le code du piano, est oubliée sans rien perdre */
    await B1.evaluate(() => { localStorage[CLE + '-serveur'] = JSON.stringify({ code: 'x', n: 1, v: 3, h: 'z' }); }); await B1.reload(); await B1.waitForTimeout(200); ok(await lire(B1, () => !SY.F && !localStorage[CLE + '-serveur'] && S.log.length === 54), 'ancien code oublié');
    for (const p of [A1, B1, D1]) await p.context().close();
  });

  await partie('Hors connexion', async () => {
    const p = await ouvrir({ serviceWorkers: 'allow' }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500); await p.context().setOffline(true); await p.reload(); await p.waitForTimeout(500);
    ok(await p.locator('main').count() === 1, 'l’application s’ouvre sans internet');
    const images = fs.readdirSync(path.join(R, 'img')).map(f => 'img/' + f);
    const manque = await p.evaluate(async l => { const r = await Promise.all([...document.scripts].map(x => x.src).concat(l).map(async u => [u, await fetch(u).then(r => r.ok).catch(() => false)])); return r.filter(x => !x[1]).map(x => x[0]); }, images); ok(!manque.length, 'fichiers absents : ' + manque);
    await p.context().close();
  });

  await nav.close(); serveur.close(); console.log(`${n} vérifications, ${ko} erreur${ko > 1 ? 's' : ''}`); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
