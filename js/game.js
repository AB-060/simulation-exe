let currentSceneIndex = 0;
let cluesFound = [];
let startTime = null;
let timerInterval = null;
let hintsUsed = 0;

const sceneEl = document.getElementById("scene");
const sceneTitleEl = document.getElementById("scene-title");
const clueCounterEl = document.getElementById("clue-counter");
const messageBox = document.getElementById("message-box");
const timerEl = document.getElementById("timer");
const progressBar = document.getElementById("progress-bar");

loadProgress();

document.getElementById("start-btn").addEventListener("click", () => {
  document.getElementById("boot-screen").classList.add("hidden");
  document.getElementById("game-container").classList.remove("hidden");
  startTime = Date.now();
  timerInterval = setInterval(updateTimer, 1000);
  // Sécurité : si l'index de scène sauvegardé dépasse le nombre de scènes, on repart de zéro
  if (currentSceneIndex >= scenes.length) currentSceneIndex = 0;
  loadScene(currentSceneIndex);
  if (cluesFound.length > 0) {
    showMessage(`Reprise de partie : ${cluesFound.length} indice(s) déjà trouvé(s).`);
  }
});

document.getElementById("next-btn").addEventListener("click", nextScene);
document.getElementById("hint-btn").addEventListener("click", giveHint);

function loadScene(index) {
  sceneEl.classList.add("fade-out");
  setTimeout(() => {
    const scene = scenes[index];
    sceneEl.innerHTML = "";
    sceneEl.style.backgroundImage = `url(${scene.background})`;
    checkImageLoad(scene.background);
    sceneTitleEl.textContent = scene.title;

    scene.hotspots.forEach(hs => {
      const div = document.createElement("div");
      div.className = "hotspot";
      div.style.left = hs.x + "%";
      div.style.top = hs.y + "%";
      div.style.width = hs.width + "%";
      div.style.height = hs.height + "%";
      div.addEventListener("click", () => handleClick(hs));
      sceneEl.appendChild(div);
    });

    updateCounter();
    sceneEl.classList.remove("fade-out");
  }, 400);
}

function handleClick(hotspot) {
  if (hotspot.isClue) {
    if (!cluesFound.includes(hotspot.id)) {
      cluesFound.push(hotspot.id);
      saveProgress();
      showMessage("✅ ANOMALIE DÉTECTÉE : " + hotspot.message);
      playBlip(880, 0.12);
      updateCounter();
      checkEnd();
    } else {
      showMessage("Vous avez déjà repéré cette anomalie.");
    }
  } else {
    showMessage(hotspot.message);
    playBlip(220, 0.06);
  }
}

function giveHint() {
  const scene = scenes[currentSceneIndex];
  const remaining = scene.hotspots.filter(h => h.isClue && !cluesFound.includes(h.id));
  if (remaining.length === 0) {
    showMessage("Toutes les anomalies de cette scène sont déjà trouvées.");
    return;
  }
  hintsUsed++;
  const target = remaining[0];
  const zone = target.x < 50 ? "gauche" : "droite";
  const hauteur = target.y < 40 ? "haut" : target.y < 70 ? "milieu" : "bas";
  showMessage(`💡 INDICE : regardez du côté ${zone}, en ${hauteur} de l'écran.`);
}

function showMessage(text) {
  messageBox.textContent = text;
  messageBox.classList.remove("hidden");
  setTimeout(() => messageBox.classList.add("hidden"), 3000);
}

function updateCounter() {
  const totalClues = scenes.flatMap(s => s.hotspots).filter(h => h.isClue).length;
  clueCounterEl.textContent = `Indices : ${cluesFound.length} / ${totalClues}`;
  progressBar.style.width = `${(cluesFound.length / totalClues) * 100}%`;
}

function updateTimer() {
  if (!startTime) return;
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const min = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const sec = String(elapsed % 60).padStart(2, "0");
  timerEl.textContent = `⏱ ${min}:${sec}`;
}

function checkEnd() {
  const totalClues = scenes.flatMap(s => s.hotspots).filter(h => h.isClue).length;
  if (cluesFound.length === totalClues) {
    clearInterval(timerInterval);
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const min = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const sec = String(elapsed % 60).padStart(2, "0");
    setTimeout(() => {
      document.getElementById("game-container").classList.add("hidden");
      document.getElementById("end-screen").classList.remove("hidden");
      document.getElementById("final-time").textContent =
        `Simulation déstabilisée en ${min}:${sec}, avec ${hintsUsed} indice(s) utilisé(s).`;

      const best = saveBestScore(elapsed, hintsUsed);
      const bestMin = String(Math.floor(best.time / 60)).padStart(2, "0");
      const bestSec = String(best.time % 60).padStart(2, "0");
      const bestEl = document.getElementById("best-score");
      if (bestEl) {
        bestEl.textContent = `🏆 Meilleur score : ${bestMin}:${bestSec} — ${best.hints} indice(s)`;
      }
    }, 1500);
  }
}

function nextScene() {
  if (currentSceneIndex < scenes.length - 1) {
    currentSceneIndex++;
    saveProgress();
    loadScene(currentSceneIndex);
  } else {
    showMessage("Vous êtes déjà à la dernière scène.");
  }
}

// Easter egg : cliquer 5 fois sur le titre de la scène
let titleClicks = 0;
let titleTimer;
sceneTitleEl.addEventListener("click", () => {
  titleClicks++;
  clearTimeout(titleTimer);
  titleTimer = setTimeout(() => titleClicks = 0, 1500);

  if (titleClicks === 5) {
    const glitch = document.createElement("div");
    glitch.style.position = "fixed";
    glitch.style.top = 0;
    glitch.style.left = 0;
    glitch.style.width = "100%";
    glitch.style.height = "100%";
    glitch.style.background = "#000";
    glitch.style.color = "#39ff14";
    glitch.style.fontFamily = "'Press Start 2P', monospace";
    glitch.style.fontSize = "0.8rem";
    glitch.style.display = "flex";
    glitch.style.alignItems = "center";
    glitch.style.justifyContent = "center";
    glitch.style.textAlign = "center";
    glitch.style.padding = "20px";
    glitch.style.zIndex = "9999";
    glitch.textContent = "ERREUR_SIMULATION_0x4A... recalibrage en cours";
    document.body.appendChild(glitch);
    setTimeout(() => glitch.remove(), 2000);
    titleClicks = 0;
  }
});

// Sauvegarde de la progression
function saveProgress() {
  localStorage.setItem("simulationExe_cluesFound", JSON.stringify(cluesFound));
  localStorage.setItem("simulationExe_sceneIndex", currentSceneIndex);
}

function loadProgress() {
  const savedClues = localStorage.getItem("simulationExe_cluesFound");
  const savedScene = localStorage.getItem("simulationExe_sceneIndex");
  if (savedClues) cluesFound = JSON.parse(savedClues);
  if (savedScene) currentSceneIndex = parseInt(savedScene, 10);
}

// Recommencer une partie
document.getElementById("restart-btn")?.addEventListener("click", () => {
  localStorage.clear();
  location.reload();
});

// Système de meilleur score (temps + indices utilisés)
function saveBestScore(elapsedSeconds, hints) {
  const current = localStorage.getItem("simulationExe_bestScore");
  const newScore = { time: elapsedSeconds, hints: hints };
  if (!current) {
    localStorage.setItem("simulationExe_bestScore", JSON.stringify(newScore));
    return newScore;
  }
  const best = JSON.parse(current);
  const isBetter = (hints < best.hints) || (hints === best.hints && elapsedSeconds < best.time);
  if (isBetter) {
    localStorage.setItem("simulationExe_bestScore", JSON.stringify(newScore));
    return newScore;
  }
  return best;
}

function getBestScore() {
  const current = localStorage.getItem("simulationExe_bestScore");
  return current ? JSON.parse(current) : null;
}

// Ambiance sonore légère générée en Web Audio (pas de fichier externe)
let audioCtx = null;

function playBlip(freq = 440, duration = 0.08) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) { /* audio non disponible, on ignore silencieusement */ }
}

// Fallback si une image de scène ne charge pas
function checkImageLoad(src) {
  const img = new Image();
  img.onerror = () => {
    sceneEl.style.backgroundImage = "none";
    sceneEl.style.background = "linear-gradient(135deg, #1a1a2e, #16213e)";
  };
  img.src = src;
}

// Bouton de réinitialisation sur l'écran d'accueil (sans F12)
const resetBtn = document.getElementById("reset-btn");
const saveStatusEl = document.getElementById("save-status");

function updateSaveStatus() {
  const hasSave = localStorage.getItem("simulationExe_cluesFound");
  const best = getBestScore();
  if (hasSave) {
    const parsed = JSON.parse(hasSave);
    saveStatusEl.textContent = `💾 Partie en cours : ${parsed.length} indice(s) déjà trouvé(s)`;
  } else {
    saveStatusEl.textContent = "💾 Aucune partie sauvegardée";
  }
  if (best) {
    const bm = String(Math.floor(best.time / 60)).padStart(2, "0");
    const bs = String(best.time % 60).padStart(2, "0");
    saveStatusEl.textContent += ` — 🏆 Meilleur : ${bm}:${bs}`;
  }
}

let resetConfirmPending = false;
resetBtn.addEventListener("click", () => {
  if (!resetConfirmPending) {
    resetConfirmPending = true;
    resetBtn.textContent = "CONFIRMER LA RÉINITIALISATION ?";
    resetBtn.style.background = "#ff2975";
    setTimeout(() => {
      resetConfirmPending = false;
      resetBtn.textContent = "RÉINITIALISER LA PROGRESSION";
      resetBtn.style.background = "#333";
    }, 3000);
  } else {
    localStorage.clear();
    currentSceneIndex = 0;
    cluesFound = [];
    resetBtn.textContent = "RÉINITIALISER LA PROGRESSION";
    resetBtn.style.background = "#333";
    resetConfirmPending = false;
    updateSaveStatus();
    showMessage("Progression réinitialisée.");
  }
});

// Afficher l'état de la sauvegarde dès le chargement de la page
updateSaveStatus();

// Bouton de reset discret pendant la partie (même logique à double confirmation)
const ingameResetBtn = document.getElementById("ingame-reset-btn");
let ingameResetPending = false;
if (ingameResetBtn) {
  ingameResetBtn.addEventListener("click", () => {
    if (!ingameResetPending) {
      ingameResetPending = true;
      ingameResetBtn.textContent = "?";
      showMessage("Cliquez à nouveau pour confirmer le redémarrage.");
      setTimeout(() => {
        ingameResetPending = false;
        ingameResetBtn.textContent = "↺";
      }, 3000);
    } else {
      localStorage.clear();
      location.reload();
    }
  });
}

// Raccourci clavier pour réinitialiser rapidement (utile en test/démo)
document.addEventListener("keydown", (e) => {
  if (e.key === "r" && e.ctrlKey && e.shiftKey) {
    localStorage.clear();
    location.reload();
  }
});
