/* « Pas encore vu en classe » : depuis une question ou un exercice, l'élève écarte la question, ou retire tout le chapitre pour l'instant.
   Rien n'est compté. Les questions du chapitre retiré sont remplacées par d'autres, prises dans les chapitres cochés. */
const boutonNonVu = id => S.seen[id] ? `<button type="button" class="nonvu" data-act="nonvu" data-id="${id}">Pas encore vu en classe</button>` : '';

/* Question à écarter de la série : chapitre retiré en route, ou question déjà donnée en remplacement. */
const aEcarter = (q, it) => (!!q.sauf?.includes(it.ch) && !S.seen[it.ch]) || (!!it.id && !!q.rempl?.includes(it.id));
/* Remplacement : même matière d'abord (même compétence pendant une évaluation), jamais posé dans la série, le chapitre le moins servi, puis le niveau le plus proche. */
function remplacer(q, it, memeChapitre) {
  const m = CH[it.ch].mat, pris = new Set([...q.res.map(r => r.it.id), ...(q.suite || []).map(x => x.id), ...(q.rempl || []), ...(q.passees || []), it.id]), ok = c => !(q.sauf || []).includes(c) || S.seen[c];
  const meme = vusOK(m).map(c => c.id).filter(ok), listes = [...(memeChapitre ? [[it.ch]] : []), meme, ...(q.src === 'diag' && q.route?.startsWith('evaluation') ? [] : [vusOK().map(c => c.id).filter(ok)])];
  if (it.type === 'num') for (const l of listes) { const a = melange(AUTOS.filter(a => l.includes(a[0]) && AUTOS.indexOf(a) !== it.g))[0]; if (a) return auto(a); }
  const fois = {}, deja = {}; q.res.forEach(r => { fois[r.it.ch] = (fois[r.it.ch] || 0) + 1; }); S.log.forEach(l => { if (l.i != null) deja[l.c + ':' + l.i] = (deja[l.c + ':' + l.i] || 0) + 1; });
  for (const l of listes) {
    let P = l.flatMap(items).filter(p => !pris.has(p.id)); if (!P.length) continue; if (q.src === 'diag' && P.some(p => p.k === it.k)) P = P.filter(p => p.k === it.k);
    const note = p => (fois[p.ch] || 0) * 1000 + (deja[p.id] || 0) * 10 + Math.abs(p.n - niveau(p.ch)), x = melange(P).sort((a, b) => note(a) - note(b))[0]; (q.rempl ||= []).push(x.id); return x;
  }
  return null;
}
/* Question suivante d'une série, en tenant compte des chapitres retirés. */
function piocherSuite(q) { for (let k = 0; k < 300; k++) { const it = q.next(); if (!it) return null; if (!aEcarter(q, it)) return it; const r = remplacer(q, it); if (r) return r; } return null; }

/* Retirer un chapitre : il est décoché, sort du calendrier et de la séance en cours. Ses réponses restent gardées. */
function retirerChapitre(id) {
  cocher(id, false); majPlan(); delete PAUSES.exos[id]; const s = S.seance;
  if (s?.chs.includes(id)) { const x = [...priorite(CH[id].mat), ...priorite()].find(c => !s.chs.includes(c.id)); if (x) delete S.et[x.id]; s.chs = s.chs.flatMap(c => c !== id ? [c] : x ? [x.id] : []); if (!s.chs.length) S.seance = null; }
  save();
}
/* Série mise en pause : les chapitres décochés depuis sont remplacés à la reprise, sauf si la série porte sur ce chapitre. */
function verifierReprise(q) {
  const propre = String(q.route || '').split('/')[1], l = Object.keys(S.non).filter(c => S.non[c] > (q.le || 0) && c !== propre); if (l.length) q.sauf = [...new Set([...(q.sauf || []), ...l])];
  if (q.it && !q.rep && aEcarter(q, q.it)) { q.it = remplacer(q, q.it) || piocherSuite(q); q.voc = null; if (!q.it) { q.termine = true; q.i--; } }
}
function changerQuestion(retirer) {
  const it = Q.it, id = it.ch; (Q.passees ||= []).push(it.id); Q.voc = null;
  if (retirer) {
    (Q.sauf ||= []).push(id); retirerChapitre(id);
    if (Q.src === 'qcm') Object.assign(Q, { titre: 'QCM ' + MATIERES[CH[id].mat].de, route: '', onEnd: null, ret: suiteSeance() || 'reviser', apres: suiteSeance() || 'reviser', apresT: S.seance ? 'Reprendre ma séance' : 'Continuer' });
  }
  const r = remplacer(Q, it, !retirer); if (r) Q.it = r; else { Q.i--; suivante(); }
  rendu(); toast((retirer ? `« ${CH[id].nom} » est retiré pour l’instant. ` : '') + (Q.termine ? 'Il n’y a plus d’autre question à te proposer ici.' : 'Voici une autre question.'), 5000);
}
function changerExercice(retirer) {
  const id = X.id; if (!retirer) { X.i++; X.r = null; X.v = X.br = ''; return rendu(); }
  X = null; const seance = !!S.seance?.chs.includes(id); retirerChapitre(id); const x = priorite(CH[id].mat)[0] || priorite()[0];
  toast(`« ${CH[id].nom} » est retiré pour l’instant.` + (!seance && x ? ` Voici des exercices sur « ${x.nom} ».` : ''), 5000); aller(seance && S.seance ? 'seance' : x ? 'exos/' + x.id : 'matieres', true);
}
A.nonvu = e => {
  if ($('dialog.relire')) return; const id = e.dataset.id, serie = location.hash === '#/quiz', w = document.createElement('dialog'); if (serie ? !Q?.it || Q.rep : !X || X.r) return;
  w.className = 'relire choixnv'; w.setAttribute('aria-labelledby', 'nvt'); const quoi = serie ? 'cette question' : 'cet exercice';
  w.innerHTML = `<div><h2 id="nvt">Pas encore vu en classe ?</h2><p>Retirer tout le chapitre <b>« ${CH[id].nom} »</b> pour l’instant ?</p><p class="info">Je te poserai des questions sur tes autres chapitres. Quand tu l’auras vu, coche-le dans Matières. Tes réponses sont gardées.</p><button class="btn" data-x="tout">Oui, retirer le chapitre</button><button class="btn gris" data-x="une">Non, changer seulement ${quoi}</button><button class="lienb" data-x="">Annuler</button></div>`;
  w.addEventListener('click', x => { const b = x.target.closest('[data-x]'); if (!b && x.target !== w) return; w.close(); const v = b?.dataset.x; if (!v) return; degeler(); if (serie) changerQuestion(v === 'tout'); else changerExercice(v === 'tout'); });
  w.addEventListener('close', () => { degeler(); w.remove(); });
  if (serie && Q.fin) gelee = Date.now(); document.body.append(w); w.showModal();
};
