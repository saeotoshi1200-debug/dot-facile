(function () {
  "use strict";
  const cle = "dotPlanning", $ = s => document.querySelector(s);
  let items = [];
  try { items = JSON.parse(localStorage.getItem(cle) || "[]"); } catch (e) {}
  const sauve = () => { try { localStorage.setItem(cle, JSON.stringify(items)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

  /* ---------- Styles ---------- */
  const st = document.createElement("style");
  st.textContent = `
.fp{display:grid;grid-template-columns:2fr 1.2fr 1fr 1fr auto;gap:10px;margin-bottom:26px}
.fp input{font:inherit;min-height:48px;padding:0 12px;border:0;background:var(--snow);color:#1f2f5c;width:100%}
.agenda{display:grid;grid-template-columns:340px 1fr;gap:36px}
.cal{background:var(--panel);padding:18px;border-top:3px solid var(--or)}
.cal-t{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-family:var(--serif);font-size:1.3rem;text-transform:capitalize}
.cal-t button{background:none;border:1px solid rgba(255,255,255,.4);color:#fff;min-width:44px;min-height:44px;cursor:pointer;font-size:1.1rem}
.cg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
.cg b{font-size:.75rem;color:var(--lav);font-weight:600}
.cg button{position:relative;min-height:40px;background:none;border:1px solid transparent;color:#fff;font:inherit;cursor:pointer}
.cg button.auj{border-color:var(--lav)}
.cg button.sel{background:var(--or);color:#1f2f5c}
.cg button.pt::after{content:"";position:absolute;left:50%;bottom:4px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:var(--or)}
.cg button.sel.pt::after{background:#1f2f5c}
.grp h3{font-family:var(--serif);font-weight:400;font-size:1.4rem;margin:18px 0 4px;color:var(--lav)}
.it{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(255,255,255,.15)}
.it input{width:24px;height:24px;accent-color:var(--or);flex:none;margin-top:2px}
.it div{flex:1}
.it small{display:block;color:var(--snow)}
.it.f span{text-decoration:line-through;opacity:.6}
.sup{background:none;border:1px solid rgba(255,255,255,.4);color:#fff;min-width:44px;min-height:44px;cursor:pointer}
.toast{position:fixed;left:50%;top:80px;transform:translateX(-50%);z-index:60;background:var(--or);color:#1f2f5c;padding:14px 20px;font-weight:600;max-width:90vw}
#aide-b{position:fixed;right:18px;bottom:18px;z-index:50}
#aide-p{position:fixed;right:18px;bottom:82px;z-index:50;width:min(380px,calc(100vw - 36px));max-height:70vh;display:none;flex-direction:column;background:var(--nuit);border:1px solid var(--lav)}
#aide-p.ouv{display:flex}
.ch{padding:14px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:10px;min-height:200px}
.m{padding:10px 14px;max-width:88%;line-height:1.45}
.m.bot{background:var(--panel)}
.m.moi{background:var(--lav);color:#1f2f5c;align-self:flex-end}
.sug{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
.sug button{background:none;border:1px solid var(--lav);color:#fff;font:inherit;font-size:.82rem;padding:8px 12px;min-height:40px;cursor:pointer}
.sa{display:flex;border-top:1px solid rgba(255,255,255,.2)}
.sa input{flex:1;min-height:48px;padding:0 12px;border:0;background:var(--snow);color:#1f2f5c;font:inherit}
@media (max-width:800px){.fp{grid-template-columns:1fr 1fr}.fp input:first-child,.fp button{grid-column:1/-1}.agenda{grid-template-columns:1fr}}`;
  document.head.appendChild(st);

  /* ---------- Section « Mon planning » ---------- */
  const sec = document.createElement("section");
  sec.className = "bloc rv vu";
  sec.setAttribute("aria-labelledby", "tp");
  sec.innerHTML = `
<p class="sur">Votre organisation</p>
<h2 id="tp">Mon <em>planning</em></h2>
<p class="aide">Créez vos propres étapes : écrivez une tâche, donnez-lui un nom d'étape, une date et une heure. Cliquez sur un jour du calendrier pour remplir la date.</p>
<form class="fp" id="fp">
  <input id="ft" required maxlength="80" placeholder="Tâche ou événement" aria-label="Tâche ou événement">
  <input id="fg" maxlength="30" list="gl" placeholder="Votre étape (ex. Tenues)" aria-label="Nom de l'étape">
  <input id="fd" type="date" aria-label="Date">
  <input id="fh" type="time" aria-label="Heure">
  <button class="btn" type="submit">AJOUTER</button>
</form>
<datalist id="gl"></datalist>
<div class="agenda"><div class="cal" id="cal"></div><div id="liste"></div></div>
<p style="margin-top:26px"><button class="btn" type="button" id="notif">ACTIVER LES RAPPELS</button></p>
<p class="petit" id="ne" style="margin-top:10px"></p>`;
  $("#planner .wrap").appendChild(sec);

  /* ---------- Calendrier ---------- */
  let mois = new Date(); mois.setDate(1);
  let sel = "";
  function cal() {
    const y = mois.getFullYear(), m = mois.getMonth();
    const premier = (new Date(y, m, 1).getDay() + 6) % 7, nb = new Date(y, m + 1, 0).getDate();
    const dates = new Set(items.map(i => i.date).filter(Boolean)), auj = iso(new Date());
    let h = '<div class="cal-t"><button type="button" data-d="-1" aria-label="Mois précédent">‹</button><span>' +
      mois.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) +
      '</span><button type="button" data-d="1" aria-label="Mois suivant">›</button></div><div class="cg">';
    h += ["L", "M", "M", "J", "V", "S", "D"].map(j => "<b>" + j + "</b>").join("");
    for (let k = 0; k < premier; k++) h += "<span></span>";
    for (let d = 1; d <= nb; d++) {
      const di = iso(new Date(y, m, d));
      h += '<button type="button" data-j="' + di + '" class="' + (di === auj ? "auj " : "") + (di === sel ? "sel " : "") + (dates.has(di) ? "pt" : "") + '" aria-label="' + d + '">' + d + "</button>";
    }
    $("#cal").innerHTML = h + "</div>";
  }
  $("#cal").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d) { mois.setMonth(mois.getMonth() + Number(b.dataset.d)); cal(); }
    else if (b.dataset.j) { sel = b.dataset.j; $("#fd").value = sel; cal(); }
  });

  /* ---------- Liste groupée par étape ---------- */
  function liste() {
    const g = {};
    items.slice().sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : 1)
      .forEach(i => { const k = i.groupe || "Général"; (g[k] = g[k] || []).push(i); });
    $("#liste").innerHTML = Object.keys(g).map(k => '<div class="grp"><h3>' + esc(k) + "</h3>" +
      g[k].map(i => '<div class="it' + (i.fait ? " f" : "") + '"><input type="checkbox" data-c="' + i.id + '" ' + (i.fait ? "checked" : "") +
        ' aria-label="Fait"><div><span>' + esc(i.titre) + "</span>" +
        (i.date ? "<small>" + new Date(i.date + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + (i.heure ? " à " + i.heure : "") + "</small>" : "") +
        '</div><button class="sup" type="button" data-s="' + i.id + '" aria-label="Supprimer">✕</button></div>').join("") + "</div>").join("") ||
      '<p class="aide">Aucune tâche pour l\'instant. Ajoutez la première ci-dessus.</p>';
    $("#gl").innerHTML = Object.keys(g).map(k => '<option value="' + esc(k) + '">').join("");
  }
  $("#liste").addEventListener("change", e => {
    const c = e.target.dataset.c; if (!c) return;
    const it = items.find(i => String(i.id) === c); if (it) { it.fait = e.target.checked; sauve(); liste(); }
  });
  $("#liste").addEventListener("click", e => {
    const b = e.target.closest("[data-s]"); if (!b) return;
    items = items.filter(i => String(i.id) !== b.dataset.s); sauve(); cal(); liste();
  });
  $("#fp").addEventListener("submit", e => {
    e.preventDefault();
    const titre = $("#ft").value.trim(); if (!titre) return;
    items.push({ id: Date.now(), titre, groupe: $("#fg").value.trim(), date: $("#fd").value, heure: $("#fh").value, fait: false });
    sauve(); $("#ft").value = ""; cal(); liste(); verifier();
  });

  /* ---------- Rappels ---------- */
  function toast(t) {
    const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t;
    document.body.appendChild(d); setTimeout(() => d.remove(), 9000);
  }
  function notifier(t) {
    toast(t);
    if ("Notification" in window && Notification.permission === "granted") {
      if (navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification("Dot facile", { body: t, icon: "icon-192.png" })).catch(() => {});
      else new Notification("Dot facile", { body: t });
    }
  }
  function verifier() {
    const now = Date.now(); let change = false;
    items.forEach(it => {
      if (it.fait || !it.date) return;
      const due = new Date(it.date + "T" + (it.heure || "09:00")).getTime();
      if (!it.r1 && now >= due - 86400000 && now < due) { notifier("Demain : " + it.titre); it.r1 = 1; change = true; }
      if (!it.r0 && now >= due && now < due + 86400000) { notifier("C'est maintenant : " + it.titre); it.r0 = 1; change = true; }
    });
    if (change) sauve();
  }
  function etatNotif() {
    const p = "Notification" in window ? Notification.permission : "non";
    $("#ne").textContent = p === "granted" ? "Rappels activés. Ils s'affichent quand l'application est ouverte."
      : p === "denied" ? "Rappels bloqués : autorisez les notifications dans les réglages du navigateur."
      : p === "default" ? "Les rappels ne sont pas encore activés." : "Ce navigateur ne gère pas les notifications.";
  }
  $("#notif").addEventListener("click", () => { if ("Notification" in window) Notification.requestPermission().then(etatNotif); else etatNotif(); });
  setInterval(verifier, 60000);
  document.addEventListener("visibilitychange", verifier);
  setTimeout(verifier, 3000);
  cal(); liste(); etatNotif();
    window.dotPlanningAjouter = function (n) { items = items.concat(n); sauve(); cal(); liste(); verifier(); };

  /* ---------- Assistant (réponses préparées) ---------- */
  const n = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const KB = [
    { m: ["bonjour", "salut", "bonsoir", "coucou"], r: "Bonjour ! Posez-moi une question sur l'organisation de votre dot ou sur le fonctionnement du site." },
    { m: ["commencer", "debut", "par ou", "utiliser", "comment ca marche"], r: "Commencez par entrer vos prénoms et la date de la dot en haut du planificateur, puis cochez les tâches de chaque étape. Dans « Mon planning », ajoutez vos propres tâches et dates." },
    { m: ["budget", "argent", "cout", "prix", "depense"], r: "Listez chaque poste dans « Votre budget », puis fixez un budget maximum : le site vous dit ce qu'il reste. Gardez environ 10 % de marge pour les imprévus." },
    { m: ["liste", "belle-famille", "belle famille", "articles", "exigence"], r: "La liste vient de la famille de la mariée. Demandez-la par écrit ou en photo, achetez en priorité ce qui prend du temps, et cochez les articles dans l'étape « La demande ». Les usages varient selon les familles : confirmez avec vos aînés." },
    { m: ["enveloppe", "pagne", "somme"], r: "Le montant de l'enveloppe et le choix des pagnes dépendent des coutumes de chaque famille. Demandez conseil aux aînés avant de fixer les chiffres, puis notez-les dans le budget." },
    { m: ["parle", "parole", "porte-parole", "porte parole", "representant", "delegation"], r: "Chaque famille choisit une personne respectée qui parle en son nom. Mettez-vous d'accord tôt et donnez-lui la liste des points à aborder." },
    { m: ["invite", "invites", "combien de personnes", "nombre de personnes"], r: "Faites d'abord une liste réaliste des proches, puis ajoutez les autres selon le budget. Prévoyez des places et de la nourriture pour un peu plus que le nombre confirmé." },
    { m: ["traiteur", "nourriture", "repas", "cuisine", "boisson", "manger"], r: "Réservez le traiteur ou les cuisinières environ un mois avant. Donnez un nombre d'invités et prévoyez un petit surplus de plats et de boissons." },
    { m: ["tenue", "tenues", "couturier", "couture", "habit", "vetement"], r: "Commandez les tenues au moins 6 à 8 semaines avant, pour laisser le temps aux essayages et aux retouches." },
    { m: ["sono", "bache", "baches", "chaise", "chaises", "lieu", "salle", "decoration"], r: "Réservez la sono, les bâches et les chaises au moins un mois avant, et visitez le lieu avant de payer. Cochez l'étape « La logistique » au fur et à mesure." },
    { m: ["stress", "peur", "angoisse", "fatigue", "inquiet", "inquiete", "preoccupe"], r: "C'est normal d'être stressé(e) pour un si grand moment. Avancez une petite tâche à la fois, partagez-les avec vos proches, et regardez votre avancement monter à chaque case cochée." },
    { m: ["dispute", "desaccord", "conflit", "pas d'accord"], r: "En cas de désaccord, parlez-en calmement avec les aînés des deux familles et demandez à une personne neutre et respectée d'aider. Le plus important est l'union des deux familles." },
    { m: ["rappel", "notification", "alerte", "notifier"], r: "Dans « Mon planning », ajoutez une tâche avec une date, puis cliquez sur « Activer les rappels ». Vous serez prévenu la veille et au moment prévu, quand l'application est ouverte." },
    { m: ["installer", "application", "telecharger", "ecran d'accueil"], r: "Android (Chrome) : menu ⋮ puis « Installer l'application ». iPhone (Safari) : Partager puis « Sur l'écran d'accueil ». Ordinateur : icône d'installation dans la barre d'adresse." },
    { m: ["sauvegarde", "perdu", "perdre", "effacer", "donnees"], r: "Vos données sont gardées sur cet appareil seulement. Si vous changez de téléphone ou effacez les données du navigateur, elles disparaissent. Une sauvegarde en ligne arrivera plus tard." },
    { m: ["planning", "calendrier", "agenda", "etape perso", "personnalis"], r: "« Mon planning » vous laisse créer vos propres étapes : écrivez la tâche, donnez-lui un nom d'étape, une date et une heure. Cliquez sur un jour du calendrier pour remplir la date." },
    { m: ["avis", "notes", "carte", "etoile"], r: "Les avis et la carte des lieux arrivent bientôt. En attendant, notez vos lieux préférés dans « Mon planning »." }
  ];
  function repondre(t) {
    const q = n(t); let best = null, sc = 0;
    KB.forEach(e => { const s = e.m.filter(k => q.includes(n(k))).length; if (s > sc) { sc = s; best = e; } });
    return best ? best.r : "Je n'ai pas bien compris. Essayez un mot-clé : budget, liste, invités, tenues, traiteur, rappels… Pour une question propre à votre famille, parlez-en aux aînés.";
  }
  const b = document.createElement("button");
  b.id = "aide-b"; b.className = "btn"; b.type = "button"; b.textContent = "BESOIN D'AIDE ?"; b.setAttribute("aria-expanded", "false");
  const p = document.createElement("div");
  p.id = "aide-p"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Assistant");
  p.innerHTML = '<div class="ch" id="ch" aria-live="polite"></div><div class="sug" id="sug"></div><form class="sa" id="sf"><input id="sq" placeholder="Votre question…" aria-label="Votre question" autocomplete="off"><button class="btn" type="submit">OK</button></form>';
  document.body.append(b, p);
  function dire(t, c) { const d = document.createElement("div"); d.className = "m " + c; d.textContent = t; $("#ch").appendChild(d); $("#ch").scrollTop = 1e5; }
  function demander(t) { dire(t, "moi"); setTimeout(() => dire(repondre(t), "bot"), 350); }
  ["Budget", "Liste de la belle-famille", "Tenues", "Rappels", "Installer l'application"].forEach(s => {
    const x = document.createElement("button"); x.type = "button"; x.textContent = s; x.addEventListener("click", () => demander(s)); $("#sug").appendChild(x);
  });
  let ouvert = false;
  b.addEventListener("click", () => {
    ouvert = !ouvert; p.classList.toggle("ouv", ouvert); b.setAttribute("aria-expanded", ouvert);
    if (ouvert && !$("#ch").children.length) dire("Bonjour ! Je suis l'assistant du site. Mes réponses sont préparées à l'avance, je ne suis pas une IA en direct. Choisissez un sujet ou posez une question simple.", "bot");
  });
  $("#sf").addEventListener("submit", e => { e.preventDefault(); const v = $("#sq").value.trim(); if (v) { demander(v); $("#sq").value = ""; } });
})();