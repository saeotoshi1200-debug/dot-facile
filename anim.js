(function () {
  "use strict";
  /* S'arrête si la bibliothèque manque ou si la personne réduit les animations */
  if (!window.anime || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { animate, stagger, utils } = anime;
  const $ = s => document.querySelector(s);

  /* 1. Les éléments arrivent en cascade quand une section apparaît à l'écran */
  document.querySelectorAll("#planner .bloc").forEach(sec => {
    if (sec.classList.contains("cloture")) return;
    const cibles = sec.querySelectorAll(".bord > div, .ligne, .frise .onglet, .panneau, .cal, .resume");
    if (!cibles.length || !("IntersectionObserver" in window)) return;
    utils.set(cibles, { opacity: 0 });
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      animate(cibles, { opacity: [0, 1], y: [36, 0], delay: stagger(90), duration: 900, ease: "outExpo" });
    }, { threshold: 0.1 });
    io.observe(sec);
  });

  /* 2. Quand on change d'étape, les tâches glissent une par une */
  const pan = $("#panneau");
  if (pan) {
    new MutationObserver(() => {
      animate(pan.querySelectorAll("h3, .quand, .tache"), { opacity: [0, 1], x: [-24, 0], delay: stagger(70), duration: 600, ease: "outCubic" });
    }).observe(pan, { childList: true });
  }

  /* 3. Petites étincelles dorées quand on coche, plus grosses quand l'étape est finie */
  function eclat(x, y, n, taille) {
    const couleurs = ["var(--or)", "var(--lav)", "#fff"];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.style.cssText = "position:fixed;left:" + x + "px;top:" + y + "px;width:" + taille + "px;height:" + taille +
        "px;border-radius:50%;pointer-events:none;z-index:70;background:" + couleurs[i % 3];
      document.body.appendChild(s);
      animate(s, {
        x: utils.random(-120, 120), y: utils.random(-140, 40),
        opacity: [1, 0], scale: [1, 0.3],
        duration: utils.random(700, 1100), ease: "outCubic",
        onComplete: () => s.remove()
      });
    }
  }
  document.addEventListener("change", e => {
    const c = e.target;
    if (!c.matches || !c.matches(".tache input") || !c.checked) return;
    const r = c.getBoundingClientRect();
    eclat(r.left + 12, r.top + 12, 10, 7);
    const i = etat.onglet;
    if (PHASES[i].l.every((_, j) => etat.coches[i + "-" + j])) {
      const p = pan.getBoundingClientRect();
      setTimeout(() => eclat(p.left + p.width / 2, p.top + 60, 36, 9), 150);
    }
  });
})();