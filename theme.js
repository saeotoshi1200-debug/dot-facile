(function () {
  "use strict";
  const $ = s => document.querySelector(s);

  const THEMES = {
    indigo:   { nom: "Indigo et or",  nuit: "#12204a", deep: "#1d2f57", navy: "#294477", panel: "#243a6b", lav: "#b9acd8", or: "#f4b41a", snow: "#e8e7ee" },
    bordeaux: { nom: "Bordeaux",      nuit: "#2a0a16", deep: "#3d1223", navy: "#55192f", panel: "#4a1629", lav: "#e8b4c0", or: "#f0c36a", snow: "#f3e6e9" },
    emeraude: { nom: "Émeraude",      nuit: "#06261f", deep: "#0b3a2f", navy: "#11503f", panel: "#0f4537", lav: "#a9dcc3", or: "#f4c542", snow: "#e6f2ec" },
    prune:    { nom: "Prune",         nuit: "#1f1236", deep: "#2c1a4d", navy: "#3d2766", panel: "#36225c", lav: "#d0b6f0", or: "#ffb84d", snow: "#eee8f7" },
    cuivre:   { nom: "Cuivre",        nuit: "#2b140c", deep: "#3f2013", navy: "#593019", panel: "#4d2a17", lav: "#f0c9a4", or: "#ffcb47", snow: "#f5ece4" }
  };

  /* ---------- Styles : boutons, fonds, thèmes ---------- */
  const css = document.createElement("style");
  css.textContent = `
#shade{background:linear-gradient(90deg,color-mix(in srgb,var(--nuit) 80%,transparent) 0%,color-mix(in srgb,var(--nuit) 30%,transparent) 55%,color-mix(in srgb,var(--nuit) 5%,transparent) 100%),linear-gradient(180deg,color-mix(in srgb,var(--nuit) 55%,transparent) 0%,transparent 25%,transparent 70%,color-mix(in srgb,var(--nuit) 60%,transparent) 100%)}
.layer{background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--or) 55%,transparent) 0 7px,transparent 8px),radial-gradient(circle at 50% 50%,transparent 0 16px,color-mix(in srgb,var(--lav) 45%,transparent) 17px 20px,transparent 21px),linear-gradient(135deg,var(--navy),var(--deep));background-size:80px 80px,80px 80px,100% 100%}
#intro{background:radial-gradient(circle at 50% 38%,var(--panel) 0%,var(--nuit) 65%)}

.btn{position:relative;overflow:hidden;border-radius:999px;padding:0 28px;color:#1b1a2e;background:linear-gradient(135deg,color-mix(in srgb,var(--or) 65%,#fff),var(--or));box-shadow:0 10px 26px -10px color-mix(in srgb,var(--or) 80%,transparent);transition:transform .25s,box-shadow .25s}
.btn::before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.6) 50%,transparent 70%);transform:translateX(-130%);transition:transform .7s;pointer-events:none}
.btn:hover{transform:translateY(-2px);box-shadow:0 16px 30px -10px color-mix(in srgb,var(--or) 85%,transparent)}
.btn:hover::before{transform:translateX(130%)}
.btn:active{transform:scale(.97)}
.go{border-radius:999px;background:rgba(255,255,255,.08);backdrop-filter:blur(6px);transition:background .25s,color .25s,transform .25s}
.go:hover{background:var(--or);color:#1b1a2e;border-color:var(--or);transform:translateY(-2px)}
.go::after{content:"→";margin-left:10px;transition:transform .25s}
.go:hover::after{transform:translateX(4px)}
.passer,.sug button,.sup,.cal-t button{border-radius:999px;transition:background .2s}
.passer:hover,.sug button:hover,.sup:hover,.cal-t button:hover{background:rgba(255,255,255,.14)}
.tache{transition:background .2s}.tache:hover{background:rgba(255,255,255,.05)}
.cg button{border-radius:10px}.cg button:hover{background:rgba(255,255,255,.12)}
.panneau,.cal,.resume{border-radius:14px}

#planner{overflow-x:clip}
.bloc{position:relative}
.bloc[data-fond]::before{content:attr(data-fond);position:absolute;left:-1%;top:-.45em;font-family:var(--serif);font-style:italic;font-size:clamp(5rem,17vw,12.5rem);line-height:1;color:transparent;-webkit-text-stroke:1px color-mix(in srgb,var(--lav) 30%,transparent);pointer-events:none;z-index:-1;white-space:nowrap}
.cloture{text-align:center;padding:60px 0 20px}
.cloture blockquote{font-family:var(--serif);font-style:italic;font-size:clamp(1.8rem,4.5vw,3rem);line-height:1.25;max-width:22ch;margin:0 auto 16px}
.cloture .aide{margin:0 auto}

#th-b{position:fixed;left:18px;bottom:18px;z-index:50}
#th-p{position:fixed;left:18px;bottom:82px;z-index:50;display:none;flex-direction:column;gap:4px;padding:12px;background:var(--nuit);border:1px solid var(--lav);border-radius:14px;width:min(260px,calc(100vw - 36px))}
#th-p.ouv{display:flex}
#th-p p{font-family:var(--serif);font-size:1.15rem;margin-bottom:6px}
.sw{display:flex;align-items:center;gap:12px;min-height:48px;padding:6px 8px;background:none;border:1px solid transparent;border-radius:12px;color:#fff;font:inherit;cursor:pointer;text-align:left}
.sw i{width:32px;height:32px;border-radius:50%;border:2px solid #fff;flex:none}
.sw[aria-pressed="true"]{border-color:var(--or);background:rgba(255,255,255,.08)}`;
  document.head.appendChild(css);

  /* ---------- Choix du thème ---------- */
  function appliquer(k) {
    const t = THEMES[k] || THEMES.indigo, r = document.documentElement;
    ["nuit", "deep", "navy", "panel", "lav", "or", "snow"].forEach(v => r.style.setProperty("--" + v, t[v]));
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.nuit;
    document.querySelectorAll(".sw").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
    try { localStorage.setItem("dotTheme", k); } catch (e) {}
  }
  const b = document.createElement("button");
  b.id = "th-b"; b.className = "btn"; b.type = "button"; b.textContent = "COULEURS"; b.setAttribute("aria-expanded", "false");
  const p = document.createElement("div");
  p.id = "th-p"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Choix des couleurs");
  p.innerHTML = "<p>Choisissez vos couleurs</p>" + Object.keys(THEMES).map(k =>
    '<button type="button" class="sw" data-k="' + k + '" aria-pressed="false"><i style="background:linear-gradient(135deg,' + THEMES[k].deep + " 50%," + THEMES[k].or + ' 50%)"></i><span>' + THEMES[k].nom + "</span></button>").join("");
  document.body.append(b, p);
  b.addEventListener("click", () => { const o = p.classList.toggle("ouv"); b.setAttribute("aria-expanded", o); });
  p.addEventListener("click", e => { const s = e.target.closest(".sw"); if (s) appliquer(s.dataset.k); });
  let k = "indigo"; try { k = localStorage.getItem("dotTheme") || "indigo"; } catch (e) {}
  appliquer(k);

  /* ---------- Écritures en fond et textes ---------- */
  [["#t1", "Histoire"], ["#t2", "Chemin"], ["#t3", "Budget"], ["#tp", "Planning"]].forEach(([s, mot]) => {
    const h = $(s); const bloc = h && h.closest(".bloc"); if (bloc) bloc.dataset.fond = mot;
  });
  const t1 = $("#t1");
  if (t1 && t1.nextElementSibling && !t1.nextElementSibling.classList.contains("aide")) {
    t1.insertAdjacentHTML("afterend", '<p class="aide">Votre dot est le premier grand chapitre de votre vie à deux. Entrez vos prénoms et la date : tout le reste s\'organise autour de vous.</p>');
  }
  const wrap = $("#planner .wrap");
  if (wrap) {
    const fin = document.createElement("section");
    fin.className = "bloc cloture rv vu"; fin.dataset.fond = "Ensemble";
    fin.innerHTML = "<blockquote>« Ce n'est pas seulement une dot : c'est la première page de votre vie à deux. »</blockquote><p class=\"aide\">Prenez votre temps, avancez étape par étape, et profitez de chaque moment avec vos familles.</p>";
    wrap.appendChild(fin);
  }
})();