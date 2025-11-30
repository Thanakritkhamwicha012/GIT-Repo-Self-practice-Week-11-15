// helper แปลงเลขเป็น 2 หลักเสมอ
function pad2(n) {
  return n.toString().padStart(2, "0");
}

// helper แปลงจำนวนวินาทีให้เป็นรูปแบบ HH:MM:SS
function toHms(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

// ==========================
// 1) นาฬิกา Real-time
// ==========================
let clockIntervalId = null;

function renderClockNow() {
  const el = document.getElementById("clock");
  if (!el) return;

  const now = new Date();
  const h = pad2(now.getHours());
  const m = pad2(now.getMinutes());
  const s = pad2(now.getSeconds());
  el.textContent = `${h}:${m}:${s}`;
}

function startLiveClock() {
  if (clockIntervalId) return;
  renderClockNow();
  clockIntervalId = setInterval(renderClockNow, 1000);
}

function stopLiveClock() {
  if (!clockIntervalId) return;
  clearInterval(clockIntervalId);
  clockIntervalId = null;
}

// ==========================
// 2) Timer นับขึ้น
// ==========================
let countUpIntervalId = null;
let elapsedSeconds = 0;

function tickStopwatch() {
  const display = document.getElementById("timer");
  if (!display) return;
  elapsedSeconds += 1;
  display.textContent = toHms(elapsedSeconds);
}

function startStopwatch() {
  if (countUpIntervalId) return;
  countUpIntervalId = setInterval(tickStopwatch, 1000);
}

function stopStopwatch() {
  if (!countUpIntervalId) return;
  clearInterval(countUpIntervalId);
  countUpIntervalId = null;
}

// ==========================
// 3) เปลี่ยนสีพื้นหลัง
// ==========================
let bgIntervalId = null;

function randomColorHex() {
  return "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
}

function updateBackgroundColor() {
  const label = document.getElementById("bg-current");
  const color = randomColorHex();
  document.body.style.backgroundColor = color;
  if (label) {
    label.textContent = "สีปัจจุบัน: " + color;
  }
}

function startBackgroundLoop() {
  if (bgIntervalId) return;
  updateBackgroundColor();
  bgIntervalId = setInterval(updateBackgroundColor, 1000);
}

function stopBackgroundLoop() {
  if (!bgIntervalId) return;
  clearInterval(bgIntervalId);
  bgIntervalId = null;
}

// ==========================
// 4) Countdown Timer
// ==========================
let countdownIntervalId = null;
let countdownRemaining = 0;

function renderCountdown() {
  const display = document.getElementById("countdown-display");
  if (!display) return;

  countdownRemaining -= 1;

  if (countdownRemaining <= 0) {
    clearInterval(countdownIntervalId);
    countdownIntervalId = null;
    display.textContent = "Time's up!";
  } else {
    display.textContent = `${countdownRemaining} วินาที (${toHms(countdownRemaining)})`;
  }
}

function beginCountdown(seconds) {
  const display = document.getElementById("countdown-display");
  if (!display) return;

  if (!Number.isInteger(seconds) || seconds <= 0) {
    alert("กรุณากรอกจำนวนวินาทีเป็นเลขจำนวนเต็มบวก");
    return;
  }

  if (countdownIntervalId) {
    clearInterval(countdownIntervalId);
    countdownIntervalId = null;
  }

  countdownRemaining = seconds;
  display.textContent = `${countdownRemaining} วินาที (${toHms(countdownRemaining)})`;
  countdownIntervalId = setInterval(renderCountdown, 1000);
}

function stopCountdownTimer() {
  if (!countdownIntervalId) return;
  clearInterval(countdownIntervalId);
  countdownIntervalId = null;
}

// ==========================
// 5) Check-in Log
// ==========================
function buildCheckInText() {
  const now = new Date();
  const date = now.toLocaleDateString("th-TH");
  const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  return `${date} ${time} — Checked in`;
}

function appendCheckIn() {
  const list = document.getElementById("checkin-list");
  if (!list) return;

  const li = document.createElement("li");
  li.textContent = buildCheckInText();
  list.appendChild(li);
}

// ==========================
// init ทั้งหมดตอน DOM โหลดเสร็จ
// ==========================
function initWeek14() {
  // clock auto start
  startLiveClock();

  // count up
  const timerStart = document.getElementById("timer-start");
  const timerStop = document.getElementById("timer-stop");
  if (timerStart) timerStart.addEventListener("click", startStopwatch);
  if (timerStop) timerStop.addEventListener("click", stopStopwatch);

  // background color
  const bgStart = document.getElementById("bg-start");
  const bgStop = document.getElementById("bg-stop");
  if (bgStart) bgStart.addEventListener("click", startBackgroundLoop);
  if (bgStop) bgStop.addEventListener("click", stopBackgroundLoop);

  // countdown
  const countdownBtn = document.getElementById("countdown-start");
  const countdownInput = document.getElementById("countdown-input");
  if (countdownBtn && countdownInput) {
    countdownBtn.addEventListener("click", () => {
      const sec = parseInt(countdownInput.value, 10);
      beginCountdown(sec);
    });
  }

  // check-in
  const checkinBtn = document.getElementById("checkin-btn");
  if (checkinBtn) checkinBtn.addEventListener("click", appendCheckIn);
}

document.addEventListener("DOMContentLoaded", initWeek14);

// เผื่ออยากทดสอบจาก console
window.week14App = {
  startLiveClock,
  stopLiveClock,
  startStopwatch,
  stopStopwatch,
  startBackgroundLoop,
  stopBackgroundLoop,
  beginCountdown,
  stopCountdownTimer,
  appendCheckIn,
};
