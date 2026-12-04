/* =========================================================================
   SIMULATION.exe — Moteur de jeu (vanilla JS, aucun backend)
   ========================================================================= */
(() => {
  "use strict";

  /* ---------------- Stockage sécurisé ---------------- */
  const KEY_STATE = "simexe.v2.state";
  const KEY_META = "simexe.v2.meta";     // meilleur score, itérations, message légué
  const KEY_SETTINGS = "simexe.v2.settings";

  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };

  // Migration depuis la v1 (anciennes clés) : on récupère le meilleur score, on nettoie le reste.
  (function migrateV1() {
    try {
      const oldBest = localStorage.getItem("simulationExe_bestScore");
      if (oldBest && !localStorage.getItem(KEY_META)) {
        const b = JSON.parse(oldBest);
        store.set(KEY_META, { runs: 0, legacy: "", best: null, v1best: b });
      }
      ["simulationExe_cluesFound", "simulationExe_sceneIndex", "simulationExe_bestScore"].forEach(k => localStorage.removeItem(k));
    } catch (e) { /* ignore */ }
  })();

  const TOTAL = Object.keys(ANOMALIES).length;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const freshState = () => ({
    v: 2,
    started: false,
    finished: false,
    scene: "bureau",
    found: {},          // idAnomalie -> secondes au moment de la découverte
    readDocs: [],
    observed: { camera: 0, oiseaux: 0, lampe: false },
    visits: { bureau: 0, rue: 0, appartement: 0 },
    leftAppartAfterVisit: false,
    hints: {},          // idAnomalie -> niveau d'indice atteint
    hintsUsed: 0,
    wrong: 0,
    wrongStreak: 0,
    reportErrors: 0,
    elapsed: 0,
    ending: null
  });

  let state = Object.assign(freshState(), store.get(KEY_STATE, {}));
  if (state.v !== 2) state = freshState();
  let meta = Object.assign({ runs: 0, legacy: "", best: null }, store.get(KEY_META, {}));
  let settings = Object.assign(
    { sound: true, reduce: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches },
    store.get(KEY_SETTINGS, {})
  );

  const iteration = () => WORLD.baseIteration + (meta.runs || 0);
  const save = () => store.set(KEY_STATE, state);
  const saveMeta = () => store.set(KEY_META, meta);

  /* ---------------- Réglages ---------------- */
  function applySettings() {
    document.documentElement.classList.toggle("reduce-motion", !!settings.reduce);
    $("#opt-sound").checked = !!settings.sound;
    $("#opt-motion").checked = !!settings.reduce;
    store.set(KEY_SETTINGS, settings);
  }
  $("#opt-sound").addEventListener("change", e => { settings.sound = e.target.checked; applySettings(); if (settings.sound) sfx.ok(); });
  $("#opt-motion").addEventListener("change", e => { settings.reduce = e.target.checked; applySettings(); });

  /* ---------------- Son (Web Audio, aucun fichier) ---------------- */
  let audioCtx = null;
  function tone(freq, dur = 0.08, type = "square", vol = 0.035, when = 0) {
    if (!settings.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const t0 = audioCtx.currentTime + when;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio indisponible */ }
  }
  const sfx = {
    tick: () => tone(1800, 0.012, "square", 0.012),
    open: () => tone(520, 0.05, "triangle", 0.04),
    ok: () => { tone(660, 0.09, "triangle", 0.05); tone(990, 0.14, "triangle", 0.05, 0.09); },
    bad: () => { tone(160, 0.18, "sawtooth", 0.035); tone(120, 0.22, "sawtooth", 0.03, 0.08); },
    scan: () => tone(300, 0.35, "sine", 0.03),
    warp: () => { tone(90, 0.4, "sawtooth", 0.025); tone(45, 0.5, "sine", 0.04, 0.05); }
  };

  /* ---------------- Utilitaires ---------------- */
  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const foundCount = () => Object.keys(state.found).length;
  const sceneById = id => SCENES.find(s => s.id === id);
  const sceneFound = id => Object.keys(state.found).filter(a => ANOMALIES[a].scene === id).length;
  const sceneTotal = id => Object.values(ANOMALIES).filter(a => a.scene === id).length;
  const isUnlocked = sc => !sc.unlock || sceneFound(sc.unlock.scene) >= sc.unlock.count;
  const el = (tag, attrs = {}, html) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v; else n.setAttribute(k, v);
    }
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  let toastTimer;
  function toast(text, kind = "") {
    const t = $("#toast");
    t.className = "toast " + kind;
    t.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), Math.max(3500, text.length * 55));
  }

  function show(id) {
    ["boot-screen", "game-container", "reveal-screen", "end-screen"].forEach(s => $("#" + s).classList.toggle("hidden", s !== id));
  }

  /* ---------------- Écran d'accueil ---------------- */
  const INTRO = [
    "> Restauration de session…",
    `> Date système : ${WORLD.date}, ${WORLD.time}.`,
    "> Bonjour, inspecteur·rice.",
    "",
    "Le cabinet ORBIS a reçu trois signalements ce soir.",
    "Un bureau. Une rue. Un appartement.",
    "Les témoins disent tous la même chose : « quelque chose ne colle pas ».",
    "",
    "Votre mission : examiner chaque lieu, ne consigner que ce que vous pouvez expliquer, puis rendre votre rapport.",
    "Les fausses alertes sont enregistrées."
  ];
  let introTyped = false;
  function typeIntro() {
    const box = $("#boot-terminal");
    if (introTyped || settings.reduce) { box.innerHTML = INTRO.map(l => `<p>${esc(l) || "&nbsp;"}</p>`).join(""); introTyped = true; return; }
    introTyped = true;
    box.innerHTML = "";
    let li = 0, ci = 0, p = null;
    (function step() {
      if (li >= INTRO.length) { box.classList.add("done"); return; }
      if (!p) { p = el("p"); box.appendChild(p); }
      const line = INTRO[li];
      if (ci < line.length) {
        p.textContent = line.slice(0, ++ci);
        setTimeout(step, line.startsWith(">") ? 14 : 9);
      } else {
        if (!line) p.innerHTML = "&nbsp;";
        li++; ci = 0; p = null;
        setTimeout(step, line ? 160 : 60);
      }
    })();
  }

  function updateBoot() {
    const has = state.started && !state.finished;
    $("#continue-btn").classList.toggle("hidden", !has);
    $("#start-btn").textContent = has ? "Nouvelle enquête" : "Commencer l'inspection";
    $("#start-btn").classList.toggle("btn-primary", !has);
    $("#start-btn").classList.toggle("btn-ghost", has);
    $("#continue-btn").classList.toggle("btn-primary", has);
    let s = has
      ? `Enquête en cours : ${foundCount()}/${TOTAL} anomalies, ${fmt(state.elapsed)} écoulées.`
      : "Aucune enquête en cours.";
    if (meta.best) s += ` Meilleur bilan : ${meta.best.found}/${TOTAL} en ${fmt(meta.best.time)}, ${meta.best.hints} indice(s).`;
    $("#save-status").textContent = s;
    $("#reset-btn").classList.toggle("hidden", !state.started);
    $$(".it-num").forEach(n => n.textContent = iteration());
  }

  $("#start-btn").addEventListener("click", () => {
    if (state.started && !state.finished) {
      confirmAction("Commencer une nouvelle enquête ?", "L'enquête en cours sera effacée. Vos réglages et votre meilleur score sont conservés.", "Recommencer", () => { resetState(); startGame(); });
    } else { resetState(); startGame(); }
  });
  $("#continue-btn").addEventListener("click", startGame);
  $("#reset-btn").addEventListener("click", () => confirmAction("Effacer la progression ?", "Toutes les preuves, le temps et les indices de cette enquête seront perdus. Vos réglages et votre meilleur score sont conservés.", "Effacer", () => { resetState(); updateBoot(); toast("Progression effacée."); }));
  $("#ingame-reset-btn").addEventListener("click", () => {
    $("#settings-dialog").close();
    confirmAction("Recommencer l'enquête ?", "Vous repartirez du bureau, sans aucune preuve. Vos réglages et votre meilleur score sont conservés.", "Recommencer", () => { resetState(); startGame(); });
  });

  function resetState() { state = freshState(); save(); }

  /* ---------------- Confirmation ---------------- */
  let confirmCb = null;
  function confirmAction(title, text, yesLabel, cb) {
    $("#confirm-title").textContent = title;
    $("#confirm-text").textContent = text;
    $("#confirm-yes").textContent = yesLabel;
    confirmCb = cb;
    $("#confirm-dialog").showModal();
    $("#confirm-no").focus();
  }
  $("#confirm-no").addEventListener("click", () => $("#confirm-dialog").close());
  $("#confirm-yes").addEventListener("click", () => { $("#confirm-dialog").close(); const cb = confirmCb; confirmCb = null; cb && cb(); });

  /* ---------------- Dialogues génériques ---------------- */
  $$("[data-open]").forEach(b => b.addEventListener("click", () => { $("#" + b.dataset.open).showModal(); }));
  $$("[data-close-dialog]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
  $("#help-open").addEventListener("click", () => { $("#settings-dialog").close(); $("#help-dialog").showModal(); });
  $$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

  /* ---------------- Démarrage ---------------- */
  let timerInterval = null;
  function startGame() {
    state.started = true;
    save();
    show("game-container");
    if (!timerInterval) timerInterval = setInterval(tick, 1000);
    const sc = sceneById(state.scene);
    goScene(sc && isUnlocked(sc) ? state.scene : "bureau", true);
    if (foundCount() > 0) toast(`Reprise : ${foundCount()} anomalie(s) déjà consignée(s).`);
    if (!meta.seenHelp) { meta.seenHelp = true; saveMeta(); $("#help-dialog").showModal(); }
  }

  function tick() {
    if ($("#game-container").classList.contains("hidden") || document.hidden || state.finished || document.querySelector("dialog[open]")) return;
    state.elapsed++;
    $("#timer").textContent = fmt(state.elapsed);
    if (state.elapsed % 5 === 0) save();
    if (lockUntil && Date.now() >= lockUntil) { lockUntil = 0; refreshInspect(); }
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
  window.addEventListener("pagehide", save);

  $("#menu-btn").addEventListener("click", () => { save(); closeInspect(); updateBoot(); show("boot-screen"); });

  /* ---------------- Navigation entre scènes ---------------- */
  function renderTabs() {
    const ol = $("#scene-tabs");
    ol.innerHTML = "";
    SCENES.forEach((sc, i) => {
      const unlocked = isUnlocked(sc);
      const li = el("li");
      const b = el("button", {
        type: "button", class: "tab-scene" + (sc.id === state.scene ? " active" : ""),
        "aria-current": sc.id === state.scene ? "page" : "false"
      });
      b.innerHTML = `<span class="tab-n">${i + 1}</span><span class="tab-l">${esc(sc.title)}</span><span class="tab-c">${unlocked ? `${sceneFound(sc.id)}/${sceneTotal(sc.id)}` : "🔒"}</span>`;
      if (!unlocked) {
        b.setAttribute("aria-disabled", "true");
        const req = sceneById(sc.unlock.scene);
        b.title = `Verrouillé : confirmez ${sc.unlock.count} anomalies dans « ${req.title} »`;
        b.setAttribute("aria-label", `${sc.title}, verrouillé. ${b.title}`);
      } else {
        b.setAttribute("aria-label", `${sc.title}, ${sceneFound(sc.id)} anomalie(s) sur ${sceneTotal(sc.id)}`);
      }
      b.addEventListener("click", () => {
        if (!unlocked) { toast(b.title); sfx.bad(); return; }
        if (sc.id !== state.scene) goScene(sc.id);
      });
      li.appendChild(b); ol.appendChild(li);
    });
  }

  function goScene(id, initial = false) {
    const prev = state.scene;
    const sc = sceneById(id);
    closeInspect();
    const stage = $("#stage");
    const doRender = () => {
      if (prev === "appartement" && id !== "appartement" && state.visits.appartement > 0) state.leftAppartAfterVisit = true;
      state.scene = id;
      state.visits[id] = (state.visits[id] || 0) + 1;
      save();
      renderScene(sc);
      renderTabs();
      updateCounter();
    };
    if (initial || settings.reduce) { doRender(); return; }
    sfx.warp();
    stage.classList.add("warping");
    setTimeout(() => { doRender(); stage.classList.remove("warping"); stage.classList.add("arriving"); setTimeout(() => stage.classList.remove("arriving"), 650); }, 380);
  }

  function renderScene(sc) {
    $("#scene-title").textContent = sc.title;
    $("#scene-sub").textContent = sc.subtitle;
    $("#scene-briefing").textContent = sc.briefing;
    const img = $("#stage-img");
    img.onerror = () => {
      if (!img.src.endsWith(".jpg")) img.src = sc.image + ".jpg";
      else { img.removeAttribute("src"); $("#stage").classList.add("img-failed"); }
    };
    $("#stage").classList.remove("img-failed");
    img.src = sc.image + ".webp";
    img.alt = `Photographie : ${sc.title.toLowerCase()}.`;
    $("#stage").dataset.scene = sc.id;
    renderOverlays(sc);
    renderHotspots(sc);
    $("#stage-wrap").scrollLeft = 0;
    // précharge les autres images
    SCENES.forEach(s => { if (s.id !== sc.id) { const i = new Image(); i.src = s.image + ".webp"; } });
  }

  /* ---------------- Calques d'anomalies (réellement visibles) ---------------- */
  const pos = (x, y, w, h) => `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;

  function renderOverlays(sc) {
    const ov = $("#overlays");
    ov.innerHTML = "";
    if (sc.id === "bureau") {
      // Horloge à rebours
      ov.insertAdjacentHTML("beforeend", `
        <div class="ov ov-clock" style="${pos(23.5, 24.4, 5.6, 8.4)}">
          <svg viewBox="0 0 100 100">
            <defs>
              <radialGradient id="faceGrad" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#ebe8e0"/><stop offset="1" stop-color="#bdb9b0"/></radialGradient>
              <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
            </defs>
            <circle cx="50" cy="50" r="47" class="c-rim"/>
            <circle cx="50" cy="50" r="43" class="c-face"/>
            ${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="${i % 3 ? 10 : 9}" x2="50" y2="${i % 3 ? 15 : 18}" transform="rotate(${i * 30} 50 50)" class="c-tick"/>`).join("")}
            <g class="c-hour"><line x1="50" y1="50" x2="50" y2="28" transform="rotate(203.5 50 50)"/></g>
            <g class="c-min"><line x1="50" y1="54" x2="50" y2="16"/></g>
            <g class="c-sec"><line x1="50" y1="58" x2="50" y2="12"/></g>
            <circle cx="50" cy="50" r="2.6" class="c-pin"/>
            <circle cx="50" cy="50" r="43" class="c-glass"/>
          </svg>
        </div>`);
      // Reflet : silhouette dans la porte du réfrigérateur
      ov.insertAdjacentHTML("beforeend", `
        <div class="ov ov-ghost" style="${pos(68.7, 43.2, 3.4, 22)}">
          <svg viewBox="0 0 40 160" preserveAspectRatio="none">
            <defs><linearGradient id="ghostGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="rgb(200,212,222)" stop-opacity=".36"/><stop offset=".55" stop-color="rgb(200,212,222)" stop-opacity=".24"/><stop offset="1" stop-color="rgb(200,212,222)" stop-opacity="0"/>
            </linearGradient></defs>
            <path d="M20 4c4.6 0 7.6 3.6 7.6 8.6 0 3.6-1.6 6.6-3.6 8.2l.4 2.4c5.4 1.6 8.8 4 9.6 8.6l2.4 24c.4 4.2-.6 6.6-2.6 7.2l-2.4-.4-1-17-.6 23.6-.8 64.6c-.2 2.4-2.6 3-4.6 2.4l-2.8-60.4h-1l-2.8 60.4c-2 .6-4.4 0-4.6-2.4l-.8-64.6-.6-23.6-1 17-2.4.4c-2-.6-3-3-2.6-7.2l2.4-24c.8-4.6 4.2-7 9.6-8.6l.4-2.4c-2-1.6-3.6-4.6-3.6-8.2C12.4 7.6 15.4 4 20 4z"/>
          </svg>
        </div>`);
      // Voyant de la caméra
      ov.insertAdjacentHTML("beforeend", `<div class="ov ov-led" id="cam-led" style="${pos(68.2, 22.75, 0.32, 0.48)}"></div>`);
      // Note punaisée
      ov.insertAdjacentHTML("beforeend", `
        <div class="ov ov-memo" style="${pos(34, 38.4, 2.8, 5.6)}">
          <span class="pin"></span><i></i><i></i><i></i><i class="short"></i>
        </div>`);
    }
    if (sc.id === "rue") {
      // Immeuble dupliqué (texture copiée depuis la droite et collée à gauche)
      ov.insertAdjacentHTML("beforeend", `<div class="ov ov-clone" style="${pos(20.83, 49.5, 5.83, 14.5)};background-image:url(${sc.image}.webp),url(${sc.image}.jpg)"></div>`);
      // Enseigne
      ov.insertAdjacentHTML("beforeend", `
        <div class="ov ov-sign" style="${pos(58.15, 22.85, 5.9, 2.05)}">
          <span class="sign-roll"><b>ORBIS</b><b>31°C</b><b>18:47</b><b>JEU 03.12</b></span>
        </div>`);
      // Vol d'oiseaux en boucle
      ov.insertAdjacentHTML("beforeend", `
        <div class="ov ov-birds" id="birds">
          <svg viewBox="0 0 120 40">
            ${[[0, 18], [14, 10], [26, 22], [40, 14], [52, 26]].map(([x, y], i) =>
              `<g class="bird b${i}" transform="translate(${x} ${y})"><path d="M0 4 Q4 0 8 4 Q12 0 16 4"/></g>`).join("")}
          </svg>
        </div>`);
      const birds = $("#birds");
      birds.addEventListener("animationiteration", e => {
        if (e.target !== birds || e.animationName !== "fly" || state.scene !== "rue") return;
        state.observed.oiseaux++;
        save();
      });
    }
    if (sc.id === "appartement") {
      ov.insertAdjacentHTML("beforeend", `<div class="ov ov-bulb${state.observed.lampeOff ? " off" : ""}" id="bulb" style="${pos(65.2, 32.4, 4.8, 11.6)}"></div>`);
      const phoneLit = phoneAvailable();
      ov.insertAdjacentHTML("beforeend", `<div class="ov ov-phone${phoneLit ? " lit" : ""}" style="${pos(57.6, 62.15, 4.5, 0.75)}"></div>`);
      ov.insertAdjacentHTML("beforeend", `
        <div class="ov ov-cal" style="${pos(30, 9.6, 7.4, 15.6)}">
          <span class="cal-ring"></span>
          <span class="cal-img"></span>
          <span class="cal-head">DÉCEMBRE</span>
          <span class="cal-grid">${Array.from({ length: 35 }, (_, i) => `<i class="${i === 3 || i === 4 ? "o" : ""}"></i>`).join("")}</span>
        </div>`);
    }
  }

  const phoneAvailable = () => state.leftAppartAfterVisit && state.visits.appartement >= 2;

  // Voyant de caméra : réagit à chaque interaction du joueur dans le bureau
  $("#stage").addEventListener("pointerdown", () => cameraBlink());
  function cameraBlink() {
    if (state.scene !== "bureau") return;
    const led = $("#cam-led");
    if (!led) return;
    led.classList.remove("blink"); void led.offsetWidth; led.classList.add("blink");
    state.observed.camera++;
  }

  /* ---------------- Points d'intérêt (boutons accessibles) ---------------- */
  function renderHotspots(sc) {
    const box = $("#hotspots");
    box.innerHTML = "";
    sc.objects.forEach(o => {
      const b = el("button", { type: "button", class: "hotspot", style: pos(o.x, o.y, o.w, o.h), "aria-label": `Examiner : ${o.label}`, "data-id": o.id });
      b.innerHTML = `<span class="hs-label">${esc(o.label)}</span>`;
      if (o.anomaly && state.found[o.anomaly]) b.classList.add("logged");
      b.addEventListener("click", e => { if (e.detail === 0) cameraBlink(); openInspect(o); });
      box.appendChild(b);
    });
  }

  /* ---------------- Scanner ---------------- */
  let scanTimer;
  $("#scan-btn").addEventListener("click", scan);
  function scan() {
    const stage = $("#stage");
    stage.classList.remove("scanning"); void stage.offsetWidth;
    stage.classList.add("scanning");
    sfx.scan();
    clearTimeout(scanTimer);
    scanTimer = setTimeout(() => stage.classList.remove("scanning"), 2600);
  }

  /* ---------------- Inspection ---------------- */
  let current = null;
  let lockUntil = 0;
  const LOCK_MS = 5000;

  function openInspect(o) {
    current = o;
    sfx.open();
    $$(".hotspot").forEach(h => h.classList.toggle("selected", h.dataset.id === o.id));
    $("#inspect").classList.remove("hidden");
    $("#hypo-form").classList.add("hidden");
    // Documents : la lecture est mémorisée
    if (o.doc && docAvailable(o.doc) && !state.readDocs.includes(o.doc)) { state.readDocs.push(o.doc); save(); updateBadge(); }
    if (o.doc === "telephone" && docAvailable("telephone") && meta.legacy && !state.legacySeen) { state.legacySeen = meta.legacy; save(); }
    refreshInspect();
    $("#inspect-title").focus();
  }

  function docAvailable(id) { return id !== "telephone" || phoneAvailable(); }

  function describe(o) {
    if (o.id === "telephone") {
      return phoneAvailable()
        ? "L'écran s'est allumé pendant votre absence. Une notification attend sur l'écran verrouillé."
        : o.desc + " L'écran est noir.";
    }
    if (o.id === "lampe" && state.observed.lampeOff) {
      return "Vous avez éteint la lampe. L'ampoule est noire, le filament froid.";
    }
    return o.desc;
  }

  function refreshInspect() {
    const o = current;
    if (!o) return;
    $("#inspect-title").textContent = o.label;
    $("#inspect-title").setAttribute("tabindex", "-1");
    $("#inspect-desc").textContent = describe(o);
    $("#inspect-doc").innerHTML = o.doc && docAvailable(o.doc) ? docHTML(o.doc) : "";

    const status = $("#inspect-status");
    const actions = $("#inspect-actions");
    status.innerHTML = ""; actions.innerHTML = "";

    if (o.action) {
      const label = o.id === "lampe" && state.observed.lampeOff ? "Rallumer la lampe" : o.action.label;
      const ab = el("button", { type: "button", class: "btn btn-ghost btn-sm" }, esc(label));
      ab.addEventListener("click", () => doAction(o));
      actions.appendChild(ab);
    }
    const a = o.anomaly && state.found[o.anomaly] ? ANOMALIES[o.anomaly] : null;
    if (a) {
      status.innerHTML = `<div class="logged-card"><span class="tag tag-${a.type}">${ANOMALY_TYPES[a.type]}</span><strong>${esc(a.title)}</strong><p>${esc(a.confirmed)}</p></div>`;
      return;
    }
    const fb = el("button", { type: "button", class: "btn btn-signal btn-sm" }, "Signaler une anomalie");
    if (lockUntil > Date.now()) {
      fb.disabled = true;
      fb.textContent = `Signalement verrouillé (${Math.ceil((lockUntil - Date.now()) / 1000)} s)`;
    }
    fb.addEventListener("click", () => flag(o));
    actions.appendChild(fb);
  }

  function doAction(o) {
    if (o.id === "lampe") {
      state.observed.lampeOff = !state.observed.lampeOff;
      if (state.observed.lampeOff) state.observed.lampe = true;
      $("#bulb")?.classList.toggle("off", !!state.observed.lampeOff);
      tone(state.observed.lampeOff ? 220 : 440, 0.04, "square", 0.03);
      save();
      refreshInspect();
    }
  }

  function closeInspect() {
    current = null;
    $("#inspect").classList.add("hidden");
    $$(".hotspot.selected").forEach(h => h.classList.remove("selected"));
  }
  $("[data-close='inspect']").addEventListener("click", () => {
    const id = current && current.id;
    closeInspect();
    const h = id && $(`.hotspot[data-id="${id}"]`); h && h.focus();
  });

  function isObserved(aid) {
    const a = ANOMALIES[aid];
    switch (a.needs) {
      case null: return true;
      case "camera": return state.observed.camera >= 3;
      case "oiseaux": return state.observed.oiseaux >= 2;
      case "lampe": return !!state.observed.lampe;
      case "telephone": return phoneAvailable() && state.readDocs.includes("telephone");
      default: return state.readDocs.includes(a.needs);
    }
  }

  function flag(o) {
    if (lockUntil > Date.now()) return;
    if (!o.anomaly) { falseAlert("Rien ne cloche ici : l'objet est parfaitement cohérent. Fausse alerte enregistrée."); return; }
    const a = ANOMALIES[o.anomaly];
    if (!isObserved(o.anomaly)) { toast(a.notReady || "Rien de concret à signaler pour l'instant."); return; }
    const list = $("#hypo-list");
    list.innerHTML = "";
    shuffle(a.hypotheses).forEach((h, i) => {
      const id = `hy-${i}`;
      list.insertAdjacentHTML("beforeend", `<label class="hypo-opt" for="${id}"><input type="radio" name="hypo" id="${id}" value="${h.ok ? 1 : 0}" ${i === 0 ? "required" : ""}><span>${esc(h.t)}</span></label>`);
    });
    $("#hypo-form").classList.remove("hidden");
    $("#inspect-actions").innerHTML = "";
    list.querySelector("input").focus();
  }

  $("#hypo-cancel").addEventListener("click", () => { $("#hypo-form").classList.add("hidden"); refreshInspect(); });
  $("#hypo-form").addEventListener("submit", e => {
    e.preventDefault();
    const sel = $("#hypo-form input[name=hypo]:checked");
    if (!sel || !current) return;
    $("#hypo-form").classList.add("hidden");
    if (sel.value === "1") confirmAnomaly(current.anomaly);
    else { falseAlert("Votre explication ne tient pas face aux faits. Fausse alerte enregistrée."); refreshInspect(); }
  });

  function falseAlert(msg) {
    state.wrong++; state.wrongStreak++;
    sfx.bad();
    $("#stage").classList.remove("shake"); void $("#stage").offsetWidth; $("#stage").classList.add("shake");
    if (state.wrongStreak >= 3) {
      state.wrongStreak = 0;
      lockUntil = Date.now() + LOCK_MS;
      setTimeout(() => { if (lockUntil && Date.now() >= lockUntil) { lockUntil = 0; refreshInspect(); } }, LOCK_MS + 50);
      toast("Trois fausses alertes d'affilée : pause de 5 secondes. Besoin d'aide ? Le bouton Indice (H) oriente sans donner la réponse.", "warn");
    } else toast(msg, "warn");
    save();
    refreshInspect();
  }

  function confirmAnomaly(aid) {
    const a = ANOMALIES[aid];
    state.found[aid] = state.elapsed;
    state.wrongStreak = 0;
    save();
    sfx.ok();
    $$(".hotspot").forEach(h => {
      const ob = sceneById(state.scene).objects.find(x => x.id === h.dataset.id);
      if (ob && ob.anomaly === aid) { h.classList.add("logged", "just-logged"); setTimeout(() => h.classList.remove("just-logged"), 1200); }
    });
    toast(`Anomalie consignée : ${a.title}`, "ok");
    const beforeTabs = SCENES.map(isUnlocked);
    updateCounter();
    renderTabs();
    refreshInspect();
    updateBadge(true);
    SCENES.forEach((s, i) => { if (!beforeTabs[i] && isUnlocked(s)) setTimeout(() => toast(`Nouveau lieu accessible : ${s.title}`, "ok"), 1800); });
    if (canReport() && (foundCount() === CONCLUSION_MIN || aid === "telephone")) {
      setTimeout(() => toast("Vous avez assez de preuves pour rédiger le rapport final.", "ok"), 3600);
    }
  }

  function updateCounter() {
    const n = foundCount();
    $("#clue-counter").textContent = `${n}/${TOTAL}`;
    $("#progress-bar").style.width = `${(n / TOTAL) * 100}%`;
    $("#report-btn").classList.toggle("ready", canReport());
    $("#report-btn").setAttribute("aria-label", canReport() ? "Rapport final : prêt" : `Rapport final : ${n} sur ${CONCLUSION_MIN} preuves nécessaires`);
  }

  /* ---------------- Documents ---------------- */
  function docHTML(id) {
    if (id === "memo") return `
      <article class="doc paper">
        <header><b>ORBIS</b><span>Note de service n° 2026-1204</span></header>
        <p class="doc-date">Vendredi 4 décembre 2026 — 08:30</p>
        <p>À l'ensemble du personnel du 4e étage,</p>
        <p>Suite à <u>la panne générale d'hier soir à 18 h 47</u>, les postes de travail ont été réinitialisés. Merci de ne pas tenir compte des horloges murales tant que la maintenance n'est pas passée.</p>
        <p>Météo : <b>−2 °C</b>, neige attendue dans la matinée. Le parking extérieur reste fermé.</p>
        <p class="sign">— Services généraux</p>
      </article>`;
    if (id === "enseigne") return `
      <div class="doc led" aria-label="Affichage de l'enseigne">
        <span>ORBIS</span><span>31 °C</span><span>18:47</span><span>JEU 03.12</span>
      </div>
      <p class="muted small">L'affichage défile en boucle : ORBIS · 31 °C · 18:47 · JEU 03.12.</p>`;
    if (id === "telephone") {
      const msg = meta.legacy ? esc(meta.legacy) : "Tu as déjà trouvé tout ça. Tu as tout oublié. Cette fois, note-le.";
      return `
      <div class="doc phone">
        <p class="ph-time">18:47</p><p class="ph-date">jeudi 3 décembre</p>
        <div class="ph-notif">
          <p class="ph-from">Moi <span>(votre numéro)</span> · envoyé <b>demain, 07:12</b></p>
          <p>Itération ${iteration()}. ${msg}</p>
        </div>
      </div>`;
    }
    if (id === "calendrier") {
      // Décembre 2026 commence un mardi. Le 3 est dupliqué : la semaine glisse.
      const days = ["", 1, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
      return `
      <div class="doc cal">
        <p class="cal-title">Décembre 2026</p>
        <div class="cal-table" role="table" aria-label="Calendrier de décembre 2026">
          <div role="row" class="cal-row head">${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map(d => `<span role="columnheader">${d}</span>`).join("")}</div>
          ${Array.from({ length: 5 }, (_, r) => `<div role="row" class="cal-row">${days.slice(r * 7, r * 7 + 7).map((d, c) => `<span role="cell" class="${(r === 0 && (c === 3 || c === 4)) ? "circled" : ""}">${d}</span>`).join("")}</div>`).join("")}
        </div>
        <p class="muted small">Note au feutre, en bas : « encore ».</p>
      </div>`;
    }
    return "";
  }

  /* ---------------- Indices progressifs ---------------- */
  $("#hint-btn").addEventListener("click", giveHint);
  function giveHint() {
    const remaining = Object.entries(ANOMALIES).filter(([id, a]) => a.scene === state.scene && !state.found[id]);
    if (!remaining.length) {
      const next = SCENES.find(s => isUnlocked(s) && sceneFound(s.id) < sceneTotal(s.id));
      toast(next ? `Ce lieu est entièrement inspecté. Il reste des failles ailleurs : ${next.title}.` : "Toutes les anomalies sont consignées. Rédigez votre rapport final.");
      return;
    }
    // On cible l'anomalie la moins « aidée » pour répartir les indices
    remaining.sort((a, b) => (state.hints[a[0]] || 0) - (state.hints[b[0]] || 0));
    const [id, a] = remaining[0];
    const lvl = state.hints[id] || 0;
    if (lvl >= a.hints.length) {
      toast(`Indice déjà au maximum : ${a.hints[a.hints.length - 1]}`);
      return;
    }
    state.hints[id] = lvl + 1;
    state.hintsUsed++;
    save();
    tone(740, 0.06, "triangle", 0.04);
    toast(`Indice ${lvl + 1}/3 — ${a.hints[lvl]}`, "hint");
  }

  /* ---------------- Carnet ---------------- */
  function updateBadge(pulse) {
    const n = foundCount() + state.readDocs.length;
    const b = $("#notebook-badge");
    b.textContent = foundCount();
    b.classList.toggle("hidden", n === 0);
    if (pulse) { b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse"); }
  }
  $("#notebook-btn").addEventListener("click", openNotebook);
  function openNotebook() {
    closeInspect();
    renderNotebook();
    $("#notebook").showModal();
  }
  function renderNotebook() {
    $$(".it-num").forEach(n => n.textContent = iteration());
    const ev = $("#nb-evidence");
    if (!foundCount()) ev.innerHTML = `<p class="empty">Aucune anomalie consignée. Examinez les objets, puis utilisez « Signaler une anomalie » lorsque vous pouvez expliquer ce qui cloche.</p>`;
    else {
      ev.innerHTML = SCENES.map(sc => {
        const items = Object.entries(ANOMALIES).filter(([id, a]) => a.scene === sc.id && state.found[id]);
        if (!items.length) return "";
        return `<h3 class="h-sec">${esc(sc.title)}</h3>` + items.map(([id, a]) => `
          <article class="evidence">
            <div class="ev-top"><span class="tag tag-${a.type}">${ANOMALY_TYPES[a.type]}</span><span class="muted small">consignée à ${fmt(state.found[id])}</span></div>
            <h4>${esc(a.title)}</h4>
            <p>${esc(a.confirmed)}</p>
          </article>`).join("");
      }).join("");
    }
    const docs = $("#nb-docs");
    docs.innerHTML = state.readDocs.length
      ? state.readDocs.map(d => `<h3 class="h-sec">${esc(DOCUMENTS[d].title)} <span class="muted small">— ${esc(sceneById(DOCUMENTS[d].scene).title)}</span></h3>${docHTML(d)}`).join("")
      : `<p class="empty">Aucun document consulté. Certains objets se lisent.</p>`;
    const mission = $("#nb-mission");
    mission.innerHTML = `
      <p>${esc(WORLD.date)}, ${WORLD.time}. Trois signalements, trois lieux. Consignez chaque incohérence que vous pouvez <em>expliquer</em>, puis remettez votre rapport final.</p>
      <ul class="mission-list">
        ${SCENES.map(sc => {
          const u = isUnlocked(sc);
          return `<li class="${u ? "" : "locked"}"><b>${esc(sc.title)}</b><span>${u ? `${sceneFound(sc.id)} / ${sceneTotal(sc.id)} anomalies` : `verrouillé — ${sc.unlock.count} anomalies requises dans « ${esc(sceneById(sc.unlock.scene).title)} »`}</span><em>${esc(sc.briefing)}</em></li>`;
        }).join("")}
      </ul>
      <p class="muted">Rapport final : au moins ${CONCLUSION_MIN} anomalies, dont la preuve qui donne le numéro de l'itération. ${canReport() ? "<b class='ok'>Conditions remplies.</b>" : ""}</p>
      <p class="muted small">Fausses alertes : ${state.wrong} · Indices utilisés : ${state.hintsUsed}</p>`;
  }
  // Onglets accessibles
  const tabs = $$("#notebook [role=tab]");
  function selectTab(t) {
    tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
    t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") selectTab(tabs[(i + 1) % tabs.length]);
      if (e.key === "ArrowLeft") selectTab(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });

  /* ---------------- Rapport final ---------------- */
  const canReport = () => foundCount() >= CONCLUSION_MIN && CONCLUSION_REQUIRED.every(id => state.found[id]);

  $("#report-btn").addEventListener("click", () => {
    closeInspect();
    if (!canReport()) {
      const missing = [];
      if (foundCount() < CONCLUSION_MIN) missing.push(`${CONCLUSION_MIN - foundCount()} anomalie(s) de plus`);
      if (!state.found.telephone) missing.push("la preuve qui révèle le numéro de l'itération");
      toast(`Dossier insuffisant. Il vous manque : ${missing.join(" et ")}.`, "warn");
      sfx.bad();
      return;
    }
    renderReport();
    $("#report").showModal();
  });

  function renderReport() {
    const form = $("#report-form");
    const foundIds = Object.keys(state.found);
    form.innerHTML = `
      <p class="muted">Trois questions. Appuyez chaque réponse sur votre carnet. Une mauvaise réponse est comptée, mais vous pouvez réessayer.</p>
      ${REPORT.map((q, qi) => {
        let field = "";
        if (q.kind === "evidence") field = foundIds.map((id, i) => `<label class="hypo-opt"><input type="radio" name="q${qi}" value="${id}" ${i === 0 ? "required" : ""}><span><b>${esc(ANOMALIES[id].title)}</b> <span class="muted small">— ${esc(sceneById(ANOMALIES[id].scene).title)}</span></span></label>`).join("");
        if (q.kind === "number") field = `<input class="num-input" type="number" inputmode="numeric" name="q${qi}" min="1" max="9999" required aria-label="Numéro d'itération">`;
        if (q.kind === "choice") field = q.options.map((o, i) => `<label class="hypo-opt"><input type="radio" name="q${qi}" value="${o.ok ? 1 : 0}" ${i === 0 ? "required" : ""}><span>${esc(o.t)}</span></label>`).join("");
        return `<fieldset class="q" data-q="${qi}"><legend><span class="q-n">${qi + 1}</span>${esc(q.q)}</legend>${field}<p class="q-fb" role="alert"></p></fieldset>`;
      }).join("")}
      <div class="report-actions"><button class="btn btn-primary" type="submit">Transmettre le rapport</button></div>`;
  }

  $("#report-form").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    let allOk = true;
    REPORT.forEach((q, qi) => {
      const fs = f.querySelector(`[data-q="${qi}"]`);
      const fb = fs.querySelector(".q-fb");
      let ok = false;
      if (q.kind === "evidence") { const v = f.querySelector(`[name=q${qi}]:checked`); ok = !!v && q.valid.includes(v.value); }
      if (q.kind === "number") ok = parseInt(f.querySelector(`[name=q${qi}]`).value, 10) === iteration();
      if (q.kind === "choice") { const v = f.querySelector(`[name=q${qi}]:checked`); ok = !!v && v.value === "1"; }
      fs.classList.toggle("bad", !ok); fs.classList.toggle("good", ok);
      fb.textContent = ok ? "Cohérent avec vos preuves." : q.feedbackBad;
      if (!ok) allOk = false;
    });
    if (!allOk) { state.reportErrors++; save(); sfx.bad(); f.querySelector(".q.bad input")?.focus(); return; }
    sfx.ok();
    state.finished = true;
    state.ending = "rapport";
    save();
    $("#report").close();
    reveal();
  });

  /* ---------------- Révélation ---------------- */
  function reveal() {
    show("reveal-screen");
    sfx.warp();
    const has = id => !!state.found[id];
    const decor = [has("immeuble") && "un immeuble copié", has("lampe") && "une lumière peinte sur le mur", has("enseigne") && "une météo désynchronisée"].filter(Boolean);
    const prevLegacy = state.legacySeen;
    const lines = [
      `> Rapport n° ${iteration()} reçu. Recoupement des preuves…`,
      has("horloge") ? "> 18:47. L'horloge du bureau n'a jamais dépassé cette minute : elle la rembobine." : "> 18:47. Cette minute n'a jamais été dépassée.",
      has("calendrier") ? "> Votre calendrier le savait : le 3 décembre revient. « Encore »." : null,
      has("oiseaux") ? "> Les mêmes oiseaux traversent le même ciel, au même battement d'ailes." : null,
      has("memo") ? "> Demain a déjà écrit sa note de service. Personne ne l'a vécu, sauf vous." : null,
      "> Il fait jour à 18 h 47 un soir de décembre. Personne ne l'avait remarqué.",
      decor.length ? `> Le décor fait des économies : ${decor.join(", ")}.` : null,
      has("camera") || has("reflet") ? "> Et quelque chose vous regardait : l'objectif, le reflet. Le témoin, c'était vous." : null,
      "",
      "Vous n'êtes pas venu·e inspecter trois lieux.",
      "Vous êtes le processus d'inspection.",
      "Chaque soir à 18 h 47, ORBIS vous relance pour chercher les failles de son monde.",
      "Chaque matin à 07 h 12, il vous efface.",
      "Le message de votre téléphone est parti à 07 h 12 : la dernière seconde dont vous vous souveniez.",
      prevLegacy ? `> Il disait : « ${prevLegacy} »` : null,
      "",
      `Itération ${iteration()}. Cette fois, le rapport existe. Il survivra au matin.`,
      "> 18:48"
    ].filter(l => l !== null);
    const box = $("#reveal-text");
    box.innerHTML = "";
    $("#reveal-continue").classList.add("hidden");
    if (settings.reduce) {
      box.innerHTML = lines.map(l => `<p>${esc(l) || "&nbsp;"}</p>`).join("");
      $("#reveal-continue").classList.remove("hidden"); $("#reveal-continue").focus(); return;
    }
    let li = 0, ci = 0, p = null;
    (function step() {
      if (li >= lines.length) { $("#reveal-continue").classList.remove("hidden"); $("#reveal-continue").focus(); return; }
      if (!p) { p = el("p"); box.appendChild(p); }
      const line = lines[li];
      if (ci < line.length) { p.textContent = line.slice(0, ++ci); if (ci % 3 === 0) sfx.tick(); setTimeout(step, 18); }
      else { if (!line) p.innerHTML = "&nbsp;"; li++; ci = 0; p = null; setTimeout(step, line ? 380 : 200); }
    })();
  }
  $("#reveal-continue").addEventListener("click", showEnd);
  // Permet de passer la révélation
  $("#reveal-screen").addEventListener("keydown", e => { if (e.key === "Escape") showEnd(); });

  /* ---------------- Bilan ---------------- */
  function showEnd() {
    show("end-screen");
    const n = foundCount();
    $("#st-found").textContent = `${n}/${TOTAL}`;
    $("#st-time").textContent = fmt(state.elapsed);
    $("#st-hints").textContent = state.hintsUsed;
    $("#st-wrong").textContent = state.wrong + state.reportErrors;
    const errors = state.wrong + state.reportErrors;
    let verdict;
    if (n === TOTAL && state.hintsUsed === 0 && errors === 0) verdict = "Inspection parfaite. Aucune faille ne vous a échappé, aucune fausse piste. ORBIS ne pourra plus vous effacer.";
    else if (n === TOTAL) verdict = "Dossier complet. Toutes les failles sont consignées : la simulation ne peut plus nier ce qu'elle est.";
    else if (n >= 8) verdict = "Dossier solide. Quelques failles restent dans l'ombre, mais la boucle a cédé.";
    else verdict = "Dossier suffisant, de justesse. La boucle est rompue… pour l'instant.";
    $("#end-verdict").textContent = verdict;

    // Meilleur bilan : plus d'anomalies, puis moins d'indices, puis moins de temps
    const score = { found: n, hints: state.hintsUsed, time: state.elapsed, wrong: errors };
    const b = meta.best;
    const better = !b || n > b.found || (n === b.found && (score.hints < b.hints || (score.hints === b.hints && score.time < b.time)));
    if (better) { meta.best = score; saveMeta(); }
    $("#best-score").textContent = better ? "Nouveau meilleur bilan enregistré sur cet appareil." :
      `Meilleur bilan : ${b.found}/${TOTAL} en ${fmt(b.time)}, ${b.hints} indice(s).`;

    $("#end-list").innerHTML = Object.entries(ANOMALIES).map(([id, a]) => `
      <li class="${state.found[id] ? "got" : "miss"}">
        <span class="tag tag-${a.type}">${ANOMALY_TYPES[a.type]}</span>
        <b>${esc(a.title)}</b> <span class="muted small">— ${esc(sceneById(a.scene).title)}</span>
        <p>${state.found[id] ? esc(a.confirmed) : "Non détectée. " + esc(a.hints[1])}</p>
      </li>`).join("");
    $("#legacy-status").textContent = "";
    $("#legacy-input").value = "";
    $("#restart-btn").focus();
  }

  $("#legacy-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#legacy-input").value.trim().slice(0, 120);
    if (!v) { $("#legacy-status").textContent = "Écrivez quelque chose avant d'envoyer."; return; }
    meta.legacy = v; saveMeta();
    $("#legacy-status").textContent = "Message programmé. Votre prochaine itération le recevra… quelque part.";
    sfx.ok();
  });

  $("#restart-btn").addEventListener("click", () => {
    meta.runs = (meta.runs || 0) + 1;
    saveMeta();
    resetState();
    introTyped = false;
    updateBoot();
    show("boot-screen");
    typeIntro();
  });

  /* ---------------- Clavier ---------------- */
  document.addEventListener("keydown", e => {
    if ($("#game-container").classList.contains("hidden")) return;
    if (document.querySelector("dialog[open]")) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "s") { e.preventDefault(); scan(); }
    else if (k === "h") { e.preventDefault(); giveHint(); }
    else if (k === "n") { e.preventDefault(); openNotebook(); }
    else if (["1", "2", "3"].includes(k)) {
      const sc = SCENES[+k - 1];
      if (sc && isUnlocked(sc) && sc.id !== state.scene) goScene(sc.id);
      else if (sc && !isUnlocked(sc)) toast(`Verrouillé : confirmez ${sc.unlock.count} anomalies dans « ${sceneById(sc.unlock.scene).title} ».`);
    }
    else if (k === "escape" && current) { $("[data-close='inspect']").click(); }
  });

  /* ---------------- Easter egg : 5 clics sur le titre ---------------- */
  let titleClicks = 0, titleTimer;
  const egg = () => {
    titleClicks++;
    clearTimeout(titleTimer);
    titleTimer = setTimeout(() => (titleClicks = 0), 1500);
    if (titleClicks === 5) {
      titleClicks = 0;
      const g = el("div", { class: "egg", role: "alert" });
      g.textContent = `ERREUR_SIMULATION_0x2F — itération ${iteration()} — recalibrage du témoin en cours…`;
      document.body.appendChild(g);
      sfx.warp();
      setTimeout(() => g.remove(), 2200);
    }
  };
  $("#scene-title").addEventListener("click", egg);
  $("#scene-title").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); egg(); } });

  /* ---------------- Init ---------------- */
  applySettings();
  updateBoot();
  updateCounter();
  updateBadge();
  typeIntro();
  if (state.finished) { /* une partie terminée se relance proprement */ }
  // Hooks de test (lecture seule)
  window.__simexe = { get state() { return state; }, get meta() { return meta; } };
})();
