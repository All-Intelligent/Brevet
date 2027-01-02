/* Progrès sur un autre appareil, par un serveur (dépôt Piano, dossier « serveur »). Désactivé par défaut : rien ne part tant qu'on ne l'a pas autorisé dans les réglages, puis entré un code.
   Cette appli a son propre code et ses propres données : rien de commun avec les comptes de l'appli Piano ni avec les autres applis.
   Le serveur garde un carnet numéroté par élève, avec les scores et la progression. L'appli lit, réunit, puis n'écrit que si quelque chose a changé ;
   si un autre appareil est passé entre-temps, le serveur refuse et on recommence. Partie commune à CM2 et Brevet, jusqu'à la ligne « Propre à cette appli ». */
function relieur(o) { /* o : appli, cle, fusion(carnet ou null, qui) → texte, pose(carnet, qui), reponses(), occupe(), peint(nouveautés).
   qui : 'ici' si seul cet appareil a changé depuis la dernière fois, 'la' si c'est seulement le serveur, 'deux' si les deux ont changé. */
  const SRV = 'https://piano.all-intelligent.workers.dev';
  const json = s => { try { const x = JSON.parse(s); return x && typeof x === 'object' && !Array.isArray(x) ? x : null; } catch { return null; } }, entier = x => Number.isInteger(x) && x >= 0 ? x : 0;
  const lu = k => { try { return json(localStorage.getItem(k)); } catch { return null; } };
  const hache = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  /* F : {code, n : numéro du carnet, v : version connue ici, h : empreinte de ce qui est déjà envoyé, quand} */
  let F = lu(o.cle), encours = false, attente = null, timer = 0; if (F && !(typeof F.code === 'string' && F.code && entier(F.n))) F = null;
  /* Rien ne part et rien n'arrive tant que « Autoriser la synchronisation » n'est pas activé dans les réglages. Par défaut, c'est désactivé, même si l'appareil a déjà un code. */
  const CLEOK = o.cle + '-ok'; let permis = false; try { permis = localStorage.getItem(CLEOK) === '1'; } catch { /* stockage bloqué */ }
  const notePermis = x => { permis = x; try { if (x) localStorage.setItem(CLEOK, '1'); else localStorage.removeItem(CLEOK); } catch { /* stockage bloqué */ } };
  /* p : code propre à cette appli. Avant, c'était le code familial du piano : on l'oublie ici. */
  const ancien = F && !F.p;
  const E = { mot: '', choix: null, efface: false, voir: false, montre: false, parent: '' };
  const garde = () => { try { if (F) localStorage.setItem(o.cle, JSON.stringify(F)); else localStorage.removeItem(o.cle); } catch { /* stockage bloqué */ } };
  if (ancien) { F = null; garde(); E.mot = 'Cette appli a maintenant son propre code. Demande-le à un parent. Tes progrès sont toujours ici.'; }
  const MOTS = { autorisation: 'Ce n’est pas le bon code d’autorisation. Demandez-le au créateur de l’appli.', 'creation-fermee': 'Le créateur de l’appli n’a pas encore ouvert cette fonction.', plein: 'Il n’y a plus de place pour une nouvelle famille. Demandez au créateur de l’appli.', 'code-court': 'Ce code est trop court ou trop répétitif : 12 caractères ou plus.', 'code-simple': 'Choisis un autre code : celui-ci sert déjà ailleurs.', code: 'Ce code n’est pas le bon.', 'trop-essais': 'Trop d’essais. Réessaie dans une heure.', 'trop-gros': 'Il y a trop de progrès pour le serveur.', adresse: 'Le serveur n’est pas encore à jour. Réessaie plus tard.' };
  async function api(m, p, corps, code = F?.code) {
    if (!permis && m !== 'DELETE') throw { code: 'arret', mot: 'La synchronisation est désactivée.' }; /* effacer du serveur reste possible */
    let r; try { r = await fetch(SRV + '/carnets/' + o.appli + p, { method: m, body: corps, headers: { authorization: 'Bearer ' + encodeURIComponent(code || '') } }); } catch { throw { code: 'reseau', mot: navigator.onLine ? 'Le serveur ne répond pas.' : 'Pas d’Internet pour l’instant.' }; }
    const x = await r.json().catch(() => ({})); if (r.ok || r.status === 409) return x.erreur === 'conflit' ? { ...x, conflit: true } : x;
    throw { code: x.erreur, mot: MOTS[x.erreur] || 'Le serveur a un souci. Réessaie plus tard.' };
  }
  async function sync(dit) {
    if (!F || !permis || encours) return; encours = true; const moi = F; let vu = false; clearTimeout(timer); if (dit) { E.mot = 'Synchronisation…'; o.peint(); }
    try {
      for (let k = 0; ; k++) {
        if (k > 4) throw { mot: 'Un autre appareil écrit en même temps. Réessaie.' };
        const c = (await api('GET', '')).carnets.find(x => x.n === moi.n); if (F !== moi) return;
        if (!c && moi.v) { F = null; garde(); E.mot = 'Ces progrès ont été effacés du serveur. Ils restent sur cet appareil, qui est maintenant déconnecté.'; break; }
        if (c && c.v === moi.v && hache(o.fusion(null)) === moi.h) break;
        let d = null; if (c) { try { d = await api('GET', '/' + moi.n); } catch (e) { if (e.code === 'absent') continue; throw e; } if (F !== moi) return; }
        /* d'ici à l'envoi, aucune attente : rien de ce qui se joue ne peut se perdre */
        const D = d && json(d.doc) || null, neuf = !!d && d.v !== moi.v, qui = !neuf ? 'ici' : moi.h && hache(o.fusion(null)) === moi.h ? 'la' : 'deux', pris = neuf && o.occupe(), t = qui === 'la' ? d.doc : o.fusion(D, qui); if (neuf && !pris && D) { o.pose(D, qui); vu = true; } const h = hache(o.fusion(null));
        let v = d?.v; if (!d || t !== d.doc) { const x = await api('PUT', `/${moi.n}?base=${d ? d.v : 0}&r=${o.reponses()}`, t); if (F !== moi) return; if (x.conflit) continue; v = x.v; }
        /* pendant un exercice, on envoie sans toucher à l'écran : les nouveautés seront prises juste après */
        if (!pris) { moi.v = v; moi.h = h; } break;
      }
      if (F) { F.quand = Date.now(); garde(); E.mot = ''; }
    } catch (e) { if (!e.mot) console.warn('synchronisation', e); if (permis && F === moi && (dit || e.code === 'code')) E.mot = (e.mot || 'La synchronisation a échoué.') + (e.code === 'code' ? ' Déconnecte cet appareil, puis entre le nouveau code.' : ''); }
    finally { encours = false; o.peint(vu); }
  }
  /* Connexion : on vérifie le code, puis l'élève dit quels progrès sont les siens. Deux élèves ne sont jamais mélangés sans qu'on l'ait choisi. */
  async function entre(code) {
    if (!permis) return;
    code = String(code || '').trim(); if (!code) { E.mot = 'Écris d’abord le code.'; return o.peint(); } if (encours) return; encours = true; E.mot = 'Connexion…'; o.peint();
    try { const L = (await api('GET', '', undefined, code)).carnets; E.mot = ''; E.voir = false; if (L.length) E.choix = { code, L }; else { F = { code, n: 1, v: 0, h: '', p: 1 }; garde(); } } catch (e) { E.mot = e.mot || 'La connexion a échoué.'; }
    encours = false; o.peint(); if (F) return sync(true);
  }
  /* Un parent crée le code de sa famille avec le code d'autorisation donné par le créateur de l'appli, jamais gardé ici. */
  const NOMS = 'lune tigre velours marimba citron nuage plume cerise phare sable violon renard moulin galet orange bateau sapin menthe jardin cactus flocon tambour hibou cascade biscuit safran lagune papillon corail noisette pivoine cabane dauphin myrtille boussole girafe olive vanille castor tulipe rivage amande loutre harpe dune brioche koala valse satin colline panda mandarine crayon tortue ruche falaise cannelle lavande gazelle prune banjo lotus chalet'.split(' ');
  const propose = () => { const M = [], R = crypto.getRandomValues(new Uint32Array(40)); for (let i = 0; M.length < 4; i++) { const m = NOMS[R[i] % NOMS.length]; if (!M.includes(m)) M.push(m); } return M.join('-') + '-' + (10 + R[39] % 90); };
  async function cree(admin, code) {
    admin = String(admin || '').trim(); code = String(code || '').trim(); if (!admin || !code) { E.mot = 'Il faut le code d’autorisation et le nouveau code.'; return o.peint(); } if (encours) return; encours = true; E.mot = 'Enregistrement…'; o.peint(); let ok = false;
    try { await api('PUT', '/code', JSON.stringify({ code }), admin); ok = true; E.parent = ''; } catch (e) { E.mot = e.mot || 'L’enregistrement a échoué.'; }
    encours = false; if (ok) { await entre(code); if (F) E.montre = true; } o.peint();
  }
  const libre = () => [1, 2, 3, 4, 5, 6].find(n => !E.choix.L.some(c => c.n === n));
  function prend(n) { if (!E.choix) return; const k = n ? +n : libre(); if (!k) return; F = { code: E.choix.code, n: k, v: 0, h: '', p: 1 }; E.choix = null; garde(); return sync(true); }
  function sort(mot = 'Cet appareil est déconnecté. Tes progrès restent ici.') { if (F) notePermis(false); F = null; E.choix = null; E.efface = E.montre = false; E.parent = ''; E.mot = mot; garde(); o.peint(); }
  async function efface() { if (!F) return; if (!E.efface) { E.efface = true; return o.peint(); } E.efface = false; try { await api('DELETE', '/' + F.n); sort('Tes progrès sont effacés du serveur. Ils restent sur cet appareil.'); } catch (e) { E.mot = e.mot || 'L’effacement a échoué.'; o.peint(); } }
  function autorise(x) { notePermis(!!x); E.mot = ''; E.choix = null; E.efface = E.voir = E.montre = false; E.parent = ''; o.peint(); if (x && F) return sync(true); }
  const date = t => new Date(t).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  /* Envoi sans bouton : peu après une réponse, quand on quitte l'appli, quand on y revient. */
  const change = () => F && hache(o.fusion(null)) !== F.h;
  setInterval(() => { if (F && !document.hidden && navigator.onLine !== false && !encours && (change() || Date.now() - (F.quand || 0) > 6e5) && !(o.occupe() && !change())) sync(); }, 3e4);
  document.addEventListener('visibilitychange', () => { if (F && (document.hidden ? change() : Date.now() - (F.quand || 0) > 6e4)) sync(); });
  addEventListener('online', () => sync()); setTimeout(() => sync(), 1500);
  return { E, sync, entre, prend, sort, efface, date, libre, get F() { return F; }, cree, propose, autorise, get permis() { return permis; }, get actif() { return !!F && permis; } };
}
/* Réunit deux carnets clé par clé : mieux(a, b) dit si b doit remplacer a. Les clés sont triées, pour que deux appareils d'accord écrivent le même texte. */
const reunitCles = (a, b, mieux) => { const r = { ...a }; for (const [k, v] of Object.entries(b || {})) if (!Object.hasOwn(r, k) || mieux(r[k], v)) r[k] = v; return r; };
const texteStable = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(c => [c, v[c]])) : v);

/* ---------- Propre à cette appli ---------- */
/* Ce qui part : réponses (date, chapitre, score), niveaux, erreurs et rappels à revoir, évaluations, épreuves blanches finies (points seulement), calendrier de révision.
   Ce qui ne part jamais : moyennes du bulletin, textes rédigés, notes de l'oral, signalements, réglages. Une épreuve en cours reste sur son appareil. */
const extraitSrv = D => {
  const N = nettoyer(JSON.parse(JSON.stringify(D))), r = {}; for (const k of ['seen', 'non', 'err', 'niv', 'et', 'diag', 'plan', 'tour', 'rev']) r[k] = N[k];
  for (const c in r.rev) for (const k in r.rev[c]) r.rev[c][k].q.sort((a, b) => a - b); for (const c in r.et) r.et[c] = _f(r.et[c], (k, v) => v);
  r.log = N.log.map(x => [x.d, texteStable(x), x]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map(x => x[2]);
  r.exam = Object.fromEntries(Object.entries(N.exam).filter(([, e]) => e.etat === 'fini').map(([k, e]) => [k, { ...e, rep: {}, pause: 0 }])); return r;
};
const commence = e => e && e.etat !== 'fini' && (e.etat === 'corr' || Object.values(e.rep || {}).some(t => t.trim()) || Object.keys(e.pts || {}).length > 0);
function unirSrv(D, qui) {
  const B = nettoyer(D), garde = { pref: S.pref, oral: S.oral, notes: S.notes, rep: S.rep, seance: S.seance };
  if (qui === 'la') { /* rien n'a changé ici : on prend le serveur, en gardant les textes et l'épreuve en cours de cet appareil */
    const exam = { ...S.exam }; for (const k in B.exam) if (!commence(exam[k]) && !(exam[k]?.etat === 'fini' && (exam[k].fin || 0) === (B.exam[k].fin || 0))) exam[k] = B.exam[k];
    return { ...S, ...Object.fromEntries(['seen', 'non', 'log', 'err', 'niv', 'et', 'diag', 'plan', 'tour', 'rev'].map(k => [k, B[k]])), exam, ...garde };
  }
  const R = { ...reunir(S, B, Object.fromEntries(conflits(S, B).filter(k => commence(S.exam[k])).map(k => [k, 'a']))), ...garde };
  /* deux appareils ont avancé chacun de leur côté : pour chaque question, la dernière réponse décide si l'erreur reste à revoir */
  const der = X => X.log.reduce((m, l) => { if (l.c && l.i != null) { const k = l.c + ':' + l.i; if (!(m[k] > l.d)) m[k] = l.d; } return m; }, {}), da = der(S), db = der(B), derc = X => X.log.reduce((m, l) => { if (!(m[l.c] > l.d)) m[l.c] = l.d; return m; }, {}), ca = derc(S), cb = derc(B);
  R.err = {}; for (const k of new Set([...Object.keys(S.err), ...Object.keys(B.err)])) { const a = S.err[k], b = B.err[k], ta = da[k] || 0, tb = db[k] || 0, x = ta > tb ? a : tb > ta ? b : !a ? b : !b ? a : b.d > a.d || b.d === a.d && b.n > a.n ? b : a; if (x) R.err[k] = x; }
  for (const c in B.niv) { const a = S.niv[c], b = B.niv[c]; if (a && b && ca[c] === cb[c]) R.niv[c] = b.l > a.l || b.l === a.l && b.s > a.s ? b : a; }
  for (const c in B.rev) for (const k in B.rev[c]) { const a = S.rev[c]?.[k], b = B.rev[c][k]; if (a && a.d === b.d && (a.ok || b.ok)) R.rev[c][k] = { ...R.rev[c][k], ok: 1 }; }
  for (const c in B.et) for (const k in B.et[c]) if (B.et[c][k]) R.et[c][k] = 1;
  return R;
}
const SY = relieur({
  appli: 'brevet', cle: CLE + '-serveur',
  fusion(D, qui) { const x = extraitSrv(D && qui === 'deux' ? unirSrv(D, qui) : S); if (D) { const E0 = extraitSrv(D).exam; for (const k in E0) if (!x.exam[k]) x.exam[k] = E0[k]; } return texteStable(x); },
  pose(D, qui) { S = unirSrv(D, qui); S.ver = 2; save(); },
  reponses: () => S.log.length,
  occupe: () => !!((Q?.it && !Q.termine) || X || Z || F || (E && st()?.etat === 'cours' && !st().pause) || document.body.classList.contains('seul') || document.querySelector('dialog[open]') || document.activeElement?.matches('textarea,select,input')),
  peint(vu) { const r = location.hash.replace(/^#\/?/, '').split('/')[0]; if (r === 'reglages' || vu && ['matieres', 'reviser', 'autrement', 'brevet', 'progres', 'calendrier', 'revisions'].includes(r) && !document.activeElement?.matches('textarea,select,input')) redSrv(); }
});
const redSrv = () => { const V9 = [...document.querySelectorAll('#srv input, details input[id^=srv]')].map(x => [x.id, x.value]); rendu(true); for (const [i, v] of V9) { const x = document.getElementById(i); if (x && v) x.value = v; } };
let saisiSrv = '';
const carteOuverte = () => {
  const L = SY.F, e = SY.E, mot = `<p class="info" role="status">${esc(e.mot)}</p>`, code = '« Mes progrès sur un autre appareil »';
  return `<section class="card" id="srv"><h2>Mes progrès sur un autre appareil</h2>${L ? `<p>Élève ${L.n}. ${L.quand ? 'Dernière synchronisation : ' + SY.date(L.quand) + '.' : ''}</p>${mot}<div class="pile"><button class="btn" data-act="srvsync">Synchroniser</button><button class="lienb" data-act="srvmontre">${e.montre ? 'Masquer le code' : 'Afficher le code'}</button>${e.montre ? `<p><b>${esc(L.code)}</b></p>` : ''}<button class="lienb" data-act="srvsort">Déconnecter cet appareil</button><button class="lienb" data-act="srveff">${e.efface ? 'Confirmer : effacer mes progrès du serveur' : 'Effacer mes progrès du serveur'}</button></div><p class="info">Tes moyennes, tes textes rédigés et tes notes d’oral restent ici.</p>`
    : e.choix ? `<p>Quels progrès sont les tiens ?</p><div class="pile">${e.choix.L.map(c => `<button class="btn gris" data-act="srvprend" data-n="${+c.n}">Élève ${+c.n} : ${pl(+c.r || 0, 'réponse')}, ${jourMs(c.t)}</button>`).join('')}${SY.libre() ? '<button class="btn gris" data-act="srvprend">Aucun, je commence les miens</button>' : ''}</div><p class="info">Les réponses données ici s’ajouteront à celles que tu choisis. On ne peut pas les séparer ensuite.</p><button class="lienb" data-act="srvsort">Annuler</button>`
    : e.parent ? `<p>Parents : cette fonction est à demander au créateur de l’appli. S’il l’autorise, il vous donne un code d’autorisation.</p><label for="srvadm">Code d’autorisation</label><input type="password" id="srvadm" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false"><label for="srvneuf">Votre nouveau code pour l’appli Brevet</label><input type="text" id="srvneuf" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(e.parent)}">${mot}<div class="pile"><button class="lienb" data-act="srvautre">Autre proposition</button><button class="btn" data-act="srvcree">Enregistrer ce code</button><button class="lienb" data-act="srvparent">Annuler</button></div><p class="info">Notez votre nouveau code : il sera demandé sur l’autre appareil. Il ouvre un espace réservé à votre famille, dans cette appli seulement. Le code d’autorisation n’est pas gardé ici.</p>`
    : `<p>Avec le code de ta famille, tes réponses et ta progression te suivent sur un autre appareil. Tes moyennes, tes textes rédigés et tes notes d’oral restent ici.</p><label for="srvcode">Code de ta famille pour l’appli Brevet</label><input type="${e.voir ? 'text' : 'password'}" id="srvcode" maxlength="100" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(saisiSrv)}">${mot}<div class="pile"><button class="lienb" data-act="srvvoir" aria-pressed="${e.voir}">${e.voir ? 'Masquer le code' : 'Afficher le code'}</button><button class="btn" data-act="srventre">Se connecter</button><button class="lienb" data-act="srvparent">Parents : créer notre code</button></div>`}</section>`;
};
/* La carte ne montre le code et la connexion qu'une fois la synchronisation autorisée. */
const carteSrv = () => {
  const b = inter('srvok', SY.permis, 'Autoriser la synchronisation', SY.permis ? 'Activé sur cet appareil' : 'Désactivé'), e = SY.E; if (SY.permis) return carteOuverte().replace('</h2>', '</h2>' + b);
  return `<section class="card" id="srv"><h2>Mes progrès sur un autre appareil</h2>${b}<p>${SY.F ? 'Plus rien ne part. Tes progrès déjà envoyés sont encore sur le serveur.' : 'Tes progrès restent seulement sur cet appareil. Cette fonction est à demander au créateur de l’appli, qui donne un code d’autorisation.'}</p><p class="info" role="status">${esc(e.mot)}</p>${SY.F ? `<button class="lienb" data-act="srveff">${e.efface ? 'Confirmer : effacer mes progrès du serveur' : 'Effacer mes progrès du serveur'}</button>` : ''}</section>`;
};
Object.assign(A, {
  srvok() { SY.autorise(!SY.permis); $('[data-act=srvok]')?.focus(); },
  srvsync: () => SY.sync(true), srventre: async () => { saisiSrv = $('#srvcode').value; await SY.entre(saisiSrv); if (SY.F || SY.E.choix) saisiSrv = ''; }, srvparent() { SY.E.parent = SY.E.parent ? '' : SY.propose(); SY.E.mot = ''; redSrv(); }, srvautre() { $('#srvneuf').value = SY.propose(); }, srvcree: () => SY.cree($('#srvadm').value, $('#srvneuf').value), srvmontre() { SY.E.montre = !SY.E.montre; redSrv(); }, srvprend: b => SY.prend(b.dataset.n), srvsort: () => SY.sort(SY.F ? undefined : ''), srveff: () => SY.efface(),
  srvvoir() { saisiSrv = $('#srvcode').value; SY.E.voir = !SY.E.voir; rendu(true); $('#srvcode').focus(); }
});
/* Tout effacer ou tout remplacer ici ne doit ni revenir du serveur, ni l'effacer : l'appareil se déconnecte d'abord. */
for (const [k, pret] of [['raz', () => O.raz], ['remplacer', () => O.rmp]]) { const f = A[k]; A[k] = b => { if (pret() && SY.F) SY.sort(); return f(b); }; }
