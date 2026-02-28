const terminal = document.getElementById("terminal");
const cursor = document.getElementById("cursor");
const overlay = document.getElementById("overlay");

let displayBuffer = "";
let audioCtx;
let masterGain;
let humGain;
let humOsc;

const TIMING = {
  regularCharMs: 68,
  slowCharMs: 132,
  lineBreakPauseMs: 380,
  longSilenceMs: 10500, // Section 8 required long silence >= 10s
  spaceCursorOnlyMs: 6200, // Section 6 required 5+ seconds cursor only
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function render() {
  terminal.innerHTML = displayBuffer;
}

function appendRaw(text) {
  displayBuffer += text;
  render();
}

function appendLineBreak(count = 1) {
  appendRaw("\n".repeat(count));
}

function setupAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.12;
  masterGain.connect(audioCtx.destination);

  humOsc = audioCtx.createOscillator();
  const humSub = audioCtx.createOscillator();
  humGain = audioCtx.createGain();
  humGain.gain.value = 0;

  humOsc.type = "sine";
  humOsc.frequency.value = 49;
  humSub.type = "triangle";
  humSub.frequency.value = 24.5;

  humOsc.connect(humGain);
  humSub.connect(humGain);
  humGain.connect(masterGain);

  humOsc.start();
  humSub.start();

  humGain.gain.setTargetAtTime(0.35, audioCtx.currentTime, 4.5);
}

function stopHumForSilence() {
  if (!audioCtx || !humGain) return;
  humGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.7);
}

function restoreHumAfterSilence() {
  if (!audioCtx || !humGain) return;
  humGain.gain.setTargetAtTime(0.2, audioCtx.currentTime, 2.5);
}

function keyClick() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "square";
  osc.frequency.value = 780 + Math.random() * 200;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.03, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(now);
  osc.stop(now + 0.05);
}

async function typeLine(line, opts = {}) {
  const {
    charMs = TIMING.regularCharMs,
    isWhite = false,
    trailingBreaks = 1,
    skipAudio = false,
  } = opts;

  appendRaw(isWhite ? '<span class="white">' : "<span>");

  for (const ch of line) {
    appendRaw(ch);
    if (!skipAudio && ch.trim()) keyClick();
    await wait(charMs + Math.random() * (charMs * 0.35));
  }

  appendRaw("</span>");
  appendLineBreak(trailingBreaks);
  await wait(TIMING.lineBreakPauseMs);
}

async function sectionBoot() {
  await typeLine("$ booting_future…", { charMs: 34 });
  await typeLine("$ loading models…", { charMs: 34 });
  await typeLine("$ optimizing human_behavior…", { charMs: 36 });
  await wait(48000);
}

async function sectionAI() {
  appendLineBreak();
  await typeLine("prediction_accuracy: 94.2%", { charMs: 62 });
  await typeLine("recommended_action: ACCEPT", { charMs: 62 });
  await typeLine("friction_removed: TRUE", { charMs: 62 });
  await wait(52000);
}

async function sectionZarathustra() {
  appendLineBreak();
  await typeLine("you avoided falling", { charMs: 96, isWhite: true });
  await typeLine("but did you learn to fly?", { charMs: 96, isWhite: true });
  await wait(12000);
}

async function sectionSatoshi() {
  appendLineBreak();
  await typeLine("if there is no exit", { charMs: 100, isWhite: true });
  await typeLine("it is not freedom", { charMs: 100, isWhite: true });
  await typeLine("it is infrastructure control", { charMs: 100, isWhite: true });
  await wait(56000);
}

async function sectionHuman() {
  appendLineBreak();
  await typeLine("$ life --mode=survival", { charMs: 70 });
  await typeLine("efficiency: increased", { charMs: 72 });
  await typeLine("uncertainty: minimized", { charMs: 72 });
  await typeLine("risk: reduced", { charMs: 72 });
  await wait(70000);
}

async function sectionSpace() {
  appendLineBreak(2);
  await wait(TIMING.spaceCursorOnlyMs);
}

async function sectionTime() {
  await typeLine("simulating 20 years…", { charMs: 86 });
  await typeLine("decision_match_rate: 99.1%", { charMs: 82 });
  await typeLine("manual_override: rare", { charMs: 82 });
  await typeLine("pause_duration: shrinking", { charMs: 82 });
  await wait(78000);
}

async function sectionSilence() {
  appendLineBreak(2);
  stopHumForSilence(); // mandatory complete silence section
  await wait(TIMING.longSilenceMs);

  await typeLine("can you sit here", { charMs: TIMING.slowCharMs, skipAudio: true, isWhite: true });
  await typeLine("without reaching", { charMs: TIMING.slowCharMs, skipAudio: true, isWhite: true });
  await typeLine("for optimization?", { charMs: TIMING.slowCharMs, skipAudio: true, isWhite: true });
  await wait(42000);
}

async function finalPrompt() {
  appendLineBreak(2);
  restoreHumAfterSilence();
  await typeLine("choose:", { charMs: 90, isWhite: true });
  await typeLine("[A] accept", { charMs: 90 });
  await typeLine("[E] edit", { charMs: 90 });
}

async function alternateEnding() {
  appendLineBreak();
  await typeLine("friction restored", { charMs: TIMING.slowCharMs, isWhite: true });
  await typeLine("unpredictability enabled", { charMs: TIMING.slowCharMs, isWhite: true });
  await typeLine("pause expanding…", { charMs: TIMING.slowCharMs, isWhite: true });
}

function fadeToBlackForever() {
  overlay.classList.remove("hidden");
  requestAnimationFrame(() => overlay.classList.add("visible"));
  cursor.style.display = "none";
}

function bindEndingInput() {
  const onKey = (event) => {
    const key = event.key.toLowerCase();
    if (key === "a") {
      document.removeEventListener("keydown", onKey);
      fadeToBlackForever();
    } else if (key === "e") {
      document.removeEventListener("keydown", onKey);
      void alternateEnding();
    }
  };
  document.addEventListener("keydown", onKey);
}

async function runFilm() {
  // Autoplay policy note: audio context starts after first user gesture in strict browsers.
  // Visual sequence still auto-runs on load; audio initializes immediately where allowed.
  setupAudio();

  await sectionBoot();
  await sectionAI();
  await sectionZarathustra();
  await sectionSatoshi();
  await sectionHuman();
  await sectionSpace();
  await sectionTime();
  await sectionSilence();
  await finalPrompt();

  bindEndingInput();
}

window.addEventListener("load", runFilm);
window.addEventListener(
  "click",
  async () => {
    if (audioCtx?.state === "suspended") {
      await audioCtx.resume();
    }
  },
  { once: true }
);
