const holes = document.querySelectorAll(".hole");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const soundBtn = document.getElementById("sound-btn");
const difficultySelect = document.getElementById("difficulty");

const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const finalMsg = document.getElementById("final-message");
const finalScore = document.getElementById("final-score");
const highScoreEl = document.getElementById("high-score");

const startSound = document.getElementById("sound-start");
const hitSound = document.getElementById("sound-hit");
const gameOverSound = document.getElementById("sound-gameover");

const faceImages = [
  "images/face1.jpeg",
  "images/face2.jpeg",
  "images/face3.jpeg",
  "images/face4.jpeg",
  "images/face5.jpeg",
  "images/face6.jpeg"
];
const dangerImage = "images/danger.jpeg";

let soundEnabled = true;
function playSound(sound) {
  if (!soundEnabled) return;
  const s = sound.cloneNode();
  s.play().catch(() => {});
}

soundBtn.onclick = () => {
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? "🔊 Sound On" : "🔇 Sound Off";
};

let highScore = localStorage.getItem("facebomb_highscore") || 0;
highScoreEl.textContent = highScore;

let score = 0, time = 30, running = false;
let timerInt, popTO, lastHole = null;

let minPop, maxPop, minShow, maxShow;

function setDifficulty(lvl) {
  if (lvl === "easy") {
    minPop=900; maxPop=1300; minShow=900; maxShow=1400;
  } else if (lvl === "hard") {
    minPop=250; maxPop=450; minShow=250; maxShow=450;
  } else {
    minPop=500; maxPop=900; minShow=600; maxShow=1000;
  }
}

function randomHole() {
  let h;
  do {
    h = holes[Math.floor(Math.random() * holes.length)];
  } while (h === lastHole);
  lastHole = h;
  return h;
}

/* MORE FREQUENT DANGER */
function shouldShowDanger() {
  const lvl = difficultySelect.value;
  if (lvl === "hard") return Math.random() < 0.45;
  if (lvl === "easy") return Math.random() < 0.25;
  return Math.random() < 0.35; // medium
}

function pop() {
  if (!running) return;

  const hole = randomHole();
  const img = hole.querySelector("img");

  img.src = shouldShowDanger()
    ? dangerImage
    : faceImages[Math.floor(Math.random() * faceImages.length)];

  hole.classList.add("active");

  const showTime = Math.random() * (maxShow - minShow) + minShow;

  setTimeout(() => {
    hole.classList.remove("active");
    popTO = setTimeout(pop, Math.random() * (maxPop - minPop) + minPop);
  }, showTime);
}

holes.forEach(hole => {
  const img = hole.querySelector("img");

  const hit = () => {
    if (!running || !hole.classList.contains("active")) return;

    if (img.src.includes("danger.jpeg")) {
      playSound(gameOverSound);
      stopGame(true);
      return;
    }

    playSound(hitSound);
    score++;
    scoreEl.textContent = score;
    hole.classList.remove("active");
  };

  img.addEventListener("click", hit);
  img.addEventListener("touchstart", hit);
});

function startGame() {
  stopGame(false);
  setDifficulty(difficultySelect.value);
  playSound(startSound);

  score = 0;
  time = 30;
  running = true;

  scoreEl.textContent = score;
  timerEl.textContent = time;
  finalMsg.style.display = "none";

  pop();

  timerInt = setInterval(() => {
    time--;
    timerEl.textContent = time;
    if (time <= 0) stopGame(true);
  }, 1000);
}

function stopGame(show) {
  running = false;
  clearInterval(timerInt);
  clearTimeout(popTO);
  holes.forEach(h => h.classList.remove("active"));

  if (show) {
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("facebomb_highscore", highScore);
      highScoreEl.textContent = highScore;
    }
    finalScore.innerHTML = `${score}<br><small>🏆 High Score: ${highScore}</small>`;
    finalMsg.style.display = "block";
  }
}

startBtn.onclick = startGame;
stopBtn.onclick = () => stopGame(true);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js");
  });
}