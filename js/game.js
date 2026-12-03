let currentSceneIndex = 0;
let cluesFound = [];

const sceneEl = document.getElementById("scene");
const sceneTitleEl = document.getElementById("scene-title");
const clueCounterEl = document.getElementById("clue-counter");
const messageBox = document.getElementById("message-box");

document.getElementById("start-btn").addEventListener("click", () => {
  document.getElementById("boot-screen").classList.add("hidden");
  document.getElementById("game-container").classList.remove("hidden");
  loadScene(currentSceneIndex);
});

document.getElementById("next-btn").addEventListener("click", nextScene);

function loadScene(index) {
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
}

function handleClick(hotspot) {
  if (hotspot.isClue) {
    if (!cluesFound.includes(hotspot.id)) {
      cluesFound.push(hotspot.id);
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
    loadScene(currentSceneIndex);
  } else {
    showMessage("Vous êtes déjà à la dernière scène.");
  }
}
