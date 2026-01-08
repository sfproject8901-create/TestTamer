/* =======================
   GLOBAL ELEMENTS
======================= */
const scene = document.getElementById("scene");
const stressBar = document.getElementById("stressBar");
const clarityBar = document.getElementById("clarityBar");

/* =======================
   GAME STATE
======================= */
let stress = 50;
let clarity = 15;

/* =======================
   AUDIO (Web Audio API)
======================= */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration = 0.2) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.value = freq;
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
  osc.stop(audioCtx.currentTime + duration);
}

/* =======================
   METERS
======================= */
function updateMeters() {
  stress = Math.max(0, Math.min(100, stress));
  clarity = Math.max(0, Math.min(100, clarity));
  stressBar.style.width = stress + "%";
  clarityBar.style.width = clarity + "%";
}

/* =======================
   SCENE 1 — SETUP
======================= */
function scene1() {
  updateMeters();
  scene.innerHTML = `
    <p><strong>This is a scenario.</strong></p>
    <p>Imagine tomorrow is the exam.</p>
    <p>You studied — but your body doesn’t feel calm.</p>
    <button onclick="scene2()">Begin</button>
  `;
}

/* =======================
   SCENE 2 — AWARENESS
======================= */
let noticed = new Set();

function scene2() {
  noticed.clear();
  scene.innerHTML = `
    <p><strong>Let’s slow down and notice.</strong></p>
    <p>What do you notice right now?</p>

    <div id="feedback" style="min-height:24px;"></div>

    <button onclick="notice('body')">Tightness in my chest</button>
    <button onclick="notice('body')">Thoughts feel fast or jumbled</button>
    <button onclick="notice('body')">My stomach feels uneasy</button>
    <button onclick="notice('body')">I’m trying to avoid thinking about the test</button>

    <button onclick="notice('thought')">I’m definitely going to fail</button>
    <button onclick="notice('thought')">This test is unfair</button>
    <button onclick="notice('thought')">I’m bad at school</button>

    <button style="margin-top:15px;" onclick="scene3()">Continue</button>
  `;
}

function notice(type) {
  playTone(500);

  const feedback = document.getElementById("feedback");

  if (type === "body") {
    if (!noticed.has(type)) {
      clarity += 5;
      noticed.add(type);
    }
    feedback.innerText = "Noticing sensations without judging is the first step.";
  } else {
    feedback.innerText = "That sounds like a thought. We’ll work with those next.";
  }

  updateMeters();
}

/* =======================
   SCENE 3 — ABCDE
======================= */
function scene3() {
  scene.innerHTML = `
    <p>A thought pops up. Which feels closest?</p>
    <button onclick="belief()">I’m going to fail</button>
    <button onclick="belief()">If I mess up, everything’s ruined</button>
    <button onclick="belief()">I don’t know enough</button>
  `;
}

function belief() {
  stress += 10;
  updateMeters();
  scene.innerHTML = `
    <p>When you believe this, what happens?</p>
    <button onclick="dispute()">Panic</button>
    <button onclick="dispute()">Avoid studying</button>
    <button onclick="dispute()">Trouble sleeping</button>
  `;
}

function dispute() {
  scene.innerHTML = `
    <p>Let’s challenge the thought.</p>
    <button onclick="evidence(true)">I’ve passed tests before</button>
    <button onclick="evidence(true)">One test doesn’t define my future</button>
    <button onclick="evidence(true)">Feeling anxious doesn’t mean unprepared</button>
    <button onclick="evidence(false)">I’ll just ignore it</button>
  `;
}

function evidence(correct) {
  playTone(correct ? 800 : 200);
  if (correct) {
    stress -= 10;
    clarity += 10;
  }
  updateMeters();
  scene.innerHTML = `
    <p>Choose a balanced thought:</p>
    <button onclick="scene4()">I can try my best even if I’m nervous</button>
    <button onclick="scene4()">I don’t need to be perfect</button>
    <button onclick="scene4()">This feeling will pass</button>
  `;
}

/* =======================
   SCENE 4 — BREATHING (60s)
======================= */
function scene4() {
  scene.innerHTML = `
    <p><strong>Let your body catch up.</strong></p>
    <div id="breathingCircle"></div>
    <p id="breathText">Inhale</p>
  `;

  const circle = document.getElementById("breathingCircle");
  const text = document.getElementById("breathText");

  let inhale = true;
  let cycles = 0;

  const interval = setInterval(() => {
    circle.style.transform = inhale ? "scale(1.4)" : "scale(1)";
    text.innerText = inhale ? "Inhale" : "Slow exhale";
    playTone(inhale ? 500 : 300, 0.1);

    if (!inhale) stress -= 3;

    inhale = !inhale;
    updateMeters();
    cycles++;

    if (cycles >= 12) { // ~60 seconds
      clearInterval(interval);
      scene5();
    }
  }, 5000);
}

/* =======================
   SCENE 5 — ATTENTION BIAS (UNSTUCK VERSION)
======================= */

let safeClicks = 0;
const REQUIRED_SAFE_CLICKS = 3;

function scene5() {
  safeClicks = 0;

  scene.innerHTML = `
    <p><strong>Even when you’re calmer, anxiety pulls attention toward danger.</strong></p>
    <p>Practice choosing where your attention goes.</p>

    <p id="abmFeedback">Tap the helpful items.</p>
    <p id="abmProgress">Helpful choices: 0 / ${REQUIRED_SAFE_CLICKS}</p>

    <div class="grid">
      <div class="icon safe">📘 Notebook</div>
      <div class="icon threat">❌ FAIL</div>
      <div class="icon safe">📅 Calendar</div>
      <div class="icon threat">⏰ Clock</div>
      <div class="icon safe">✅ Checkmark</div>
      <div class="icon threat">✏️ Broken Pencil</div>
    </div>
  `;

  // Attach listeners SAFELY
  document.querySelectorAll(".safe").forEach(el => {
    el.addEventListener("click", () => focus(el));
  });

  document.querySelectorAll(".threat").forEach(el => {
    el.addEventListener("click", () => threat(el));
  });
}

function focus(el) {
  if (el.dataset.clicked) return;

  el.dataset.clicked = "true";
  el.style.opacity = "0.4";

  safeClicks++;
  clarity += 4;
  stress -= 2;

  playTone(800);
  updateMeters();

  document.getElementById("abmFeedback").innerText =
    "Good — you redirected your attention.";
  document.getElementById("abmProgress").innerText =
    `Helpful choices: ${safeClicks} / ${REQUIRED_SAFE_CLICKS}`;

  if (safeClicks >= REQUIRED_SAFE_CLICKS) {
    document.getElementById("abmFeedback").innerText =
      "Nice work. You chose where your attention went.";

    // AUTO-ADVANCE so it can NEVER trap you
    setTimeout(scene6, 1500);
  }
}

function threat(el) {
  el.style.opacity = "0.3";
  playTone(200);

  document.getElementById("abmFeedback").innerText =
    "That’s what anxiety wants you to notice — gently redirect.";
}

/* =======================
   SCENE 6 — EXPOSURE LITE
======================= */
function scene6() {
  scene.innerHTML = `
    <p>The exam paper appears. Anxiety rises again.</p>
    <button onclick="cope()">Use breathing</button>
    <button onclick="cope()">Reframe the thought</button>
    <button onclick="scene6()">Avoid looking</button>
  `;
}

function cope() {
  stress -= 5;
  clarity += 5;
  updateMeters();
  scene7();
}

/* =======================
   SCENE 7 — REFLECTION
======================= */
function scene7() {
  scene.innerHTML = `
    <h2>Before vs After</h2>
    <p>You noticed your thoughts.</p>
    <p>You changed how you responded.</p>
    <p><strong>That’s a skill you can use again.</strong></p>
    <button>Use this before your next test</button>
  `;
}

/* =======================
   START GAME
======================= */
scene1();
