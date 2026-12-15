(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const joli = s => new Date(s + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

  /* Nombre de jours avant la dot pour chaque tâche (plan complet de 90 jours) */
  const OFFSETS = [[90, 90, 80, 75], [70, 60, 50, 45], [30, 28, 21, 21], [7, 5, 3, 2]];

  const st = document.createElement("style");
  st.textContent = `
.actions{margin-bottom:26px}
.suiv{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;background:var(--panel);border-left:4px solid var(--or);padding:16px 20px;margin:16px 0;border-radius:0 14px 14px 0}
.rangee{display:flex;flex-wrap:wrap;gap:10px}
.btn2{min-height:48px;padding:0 22px;border-radius:999px;background:transparent;border:1.5px solid var(--lav);color:#fff;font:inherit;font-size:.8rem;letter-spacing:.14em;font-weight:600;cursor:pointer;transition:background .2s,transform .2s}
.btn2:hover{background:rgba(255,255,255,.14);transform:translateY(-2px)}
.btn2:active{transform:scale(.97)}`;
  document.head.appendChild(st);

  function message(t) {
    const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t;
    document.body.appendChild(d); setTimeout(() => d.remove(), 7000);
  }

  /* Calcule le planning automatique, adapté au temps restant */
  function plan() {
    const base = etat.date ? new Date(etat.date + "T00:00:00") : null;
    const auj = new Date(); auj.setHours(0, 0, 0, 0);
    let f = 1;
    if (base) f = Math.min(1, Math.max(Math.round((base - auj) / 86400000) - 1, 1) / 90);
    const out = [];
    PHASES.forEach((p, i) => p.l.forEach((t, j) => {
      let date = "";
      if (base) {
        const d = new Date(base);
        d.setDate(d.getDate() - Math.max(1, Math.round(OFFSETS[i][j] * f)));
        if (d < auj) d.setTime(auj.getTime());
        date = iso(d);
      }
      out.push({ titre: t, groupe: p.t, date, heure: "09:00", fait: !!etat.coches[i + "-" + j] });
    }));
    return out;
  }

  function generer() {
    if (!etat.date) {
      message("Choisissez d'abord la date de la dot, en haut de la page.");
      $("#date").scrollIntoView({ behavior: "smooth", block: "center" }); $("#date").focus(); return;
    }
    if (!window.dotPlanningAjouter) { message("Il manque la petite ligne à ajouter dans extras.js (étape 1)."); return; }
    let existants = []; try { existants = JSON.parse(localStorage.getItem("dotPlanning") || "[]"); } catch (e) {}
    const cles = new Set(existants.map(x => x.groupe + "|" + x.titre));
    const nouveaux = plan().filter(x => !cles.has(x.groupe + "|" + x.titre))
      .map((x, k) => ({ id: Date.now() + k, titre: x.titre, groupe: x.groupe, date: x.date, heure: x.heure, fait: x.fait }));
    if (!nouveaux.length) { message("Votre planning automatique est déjà en place."); return; }
    window.dotPlanningAjouter(nouveaux);
    message(nouveaux.length + " tâches ajoutées à « Mon planning », avec leurs dates. Activez les rappels pour être prévenu.");
    setTimeout(() => { const t = $("#tp"); if (t) t.scrollIntoView({ behavior: "smooth" }); }, 900);
  }

  function whatsapp() {
    const lignes = []; let g = "";
    plan().forEach(x => {
      if (x.groupe !== g) { g = x.groupe; lignes.push("\n" + g); }
      lignes.push("- " + x.titre + (x.date ? " (" + joli(x.date) + ")" : ""));
    });
    const txt = "Planning de la dot : " + titreCouple() + (etat.date ? "\nDate de la dot : " + joli(etat.date) : "") + lignes.join("\n") + "\n\nCréé avec Dot facile";
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
  }

  function cocher(v) {
    const i = etat.onglet;
    PHASES[i].l.forEach((_, j) => { etat.coches[i + "-" + j] = v; });
    sauver(); progres(); onglets(); panneau(); banniere();
    message(v ? "Étape terminée !" : "Étape remise à zéro.");
  }

  function suivante() {
    for (let i = 0; i < PHASES.length; i++) for (let j = 0; j < PHASES[i].l.length; j++)
      if (!etat.coches[i + "-" + j]) return { i, t: PHASES[i].l[j] };
    return null;
  }
  function banniere() {
    const s = suivante(), el = $("#suiv"); if (!el) return;
    if (!s) { el.innerHTML = "<span><b>Bravo !</b> Toutes les tâches sont cochées. Votre dot est prête.</span>"; return; }
    el.innerHTML = "<span><b>Prochaine tâche :</b> " + esc(s.t) + " <small>(" + esc(PHASES[s.i].c) + ")</small></span><button class=\"btn2\" type=\"button\" id=\"a-go\">Y ALLER</button>";
    $("#a-go").addEventListener("click", () => {
      etat.onglet = s.i; sauver(); onglets(); panneau();
      $("#panneau").scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  const zone = $(".etapes");
  if (!zone) return;
  const bar = document.createElement("div");
  bar.className = "actions";
  bar.innerHTML = '<p class="aide" style="margin-bottom:0">Pressé(e) ? Le plan automatique répartit toutes les tâches avant la date de votre dot et s\'adapte au temps qu\'il vous reste.</p>' +
    '<div class="suiv" id="suiv"></div>' +
    '<div class="rangee"><button class="btn" type="button" id="a-auto">PLAN AUTOMATIQUE</button>' +
    '<button class="btn2" type="button" id="a-tout">TOUT COCHER (ÉTAPE OUVERTE)</button>' +
    '<button class="btn2" type="button" id="a-rien">TOUT DÉCOCHER</button>' +
    '<button class="btn2" type="button" id="a-wa">ENVOYER SUR WHATSAPP</button></div>';
  zone.parentNode.insertBefore(bar, zone);
  $("#a-auto").addEventListener("click", generer);
  $("#a-tout").addEventListener("click", () => cocher(true));
  $("#a-rien").addEventListener("click", () => cocher(false));
  $("#a-wa").addEventListener("click", whatsapp);
  document.addEventListener("change", e => { if (e.target.matches && e.target.matches(".tache input")) banniere(); });
  banniere();
})();