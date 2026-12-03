let currentSceneIndex = 0;
let cluesFound = [];

const sceneEl = document.getElementById("scene");
const sceneTitleEl = document.getElementById("scene-title");
const clueCounterEl = document.getElementById("clue-counter");
const messageBox = document.getElementById("message-box");

loadProgress();
document.getElementById("start-btn").addEventListener("click", () => {
  document.getElementById("boot-screen").classList.add("hidden");
  document.getElementById("game-container").classList.remove("hidden");
  loadScene(currentSceneIndex);
});

document.getElementById("next-btn").addEventListener("click", nextScene);

function loadScene(index) {
  sceneEl.classList.add("fade-out");
  setTimeout(() => {
    const scene = scenes[index];
    sceneEl.innerHTML = "";
  sceneEl.style.backgroundImage = `url(${scene.background})`;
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
      updateCounter();
      checkEnd();
    } else {
      showMessage("Vous avez déjà repéré cette anomalie.");
    }
  } else {
    showMessage(hotspot.message);
  }
}

function showMessage(text) {
  messageBox.textContent = text;
  messageBox.classList.remove("hidden");
  setTimeout(() => messageBox.classList.add("hidden"), 3000);
}

function updateCounter() {
  const totalClues = scenes.flatMap(s => s.hotspots).filter(h => h.isClue).length;
  clueCounterEl.textContent = `Indices : ${cluesFound.length} / ${totalClues}`;
}

function checkEnd() {
  const totalClues = scenes.flatMap(s => s.hotspots).filter(h => h.isClue).length;
  if (cluesFound.length === totalClues) {
    setTimeout(() => {
      document.getElementById("game-container").classList.add("hidden");
      document.getElementById("end-screen").classList.remove("hidden");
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
    glitch.style.color = "#0f0";
    glitch.style.fontFamily = "monospace";
    glitch.style.display = "flex";
    glitch.style.alignItems = "center";
    glitch.style.justifyContent = "center";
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
