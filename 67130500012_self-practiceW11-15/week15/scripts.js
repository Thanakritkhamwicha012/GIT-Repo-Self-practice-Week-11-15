// ========== helpers ==========
function pad(num, len = 2) {
  return String(num).padStart(len, "0");
}

function formatDateTime(d) {
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
}

function formatStopwatch(ms) {
  if (ms < 0) ms = 0;
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milli = ms % 1000;
  return `${pad(minutes)}:${pad(seconds)}.${pad(milli, 3)}`;
}

// ========== 1) Timezone clock ==========
const TimezoneClock = (() => {
  let timerId = null;

  function renderOnce() {
    const select = document.getElementById("tzSelect");
    const output = document.getElementById("tzClock");
    if (!select || !output) return;

    const tz = select.value || "UTC";
    const now = new Date();

    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const parts = formatter.formatToParts(now).reduce((acc, p) => {
      acc[p.type] = p.value;
      return acc;
    }, {});

    const y = parts.year;
    const m = parts.month;
    const d = parts.day;
    const hh = parts.hour;
    const mm = parts.minute;
    const ss = parts.second;

    output.textContent = `${y}-${m}-${d} ${hh}:${mm}:${ss} (${tz})`;
  }

  function start() {
    if (timerId) return;
    renderOnce();
    timerId = setInterval(renderOnce, 1000);
  }

  function stop() {
    if (!timerId) return;
    clearInterval(timerId);
    timerId = null;
  }

  return { start, stop, renderOnce };
})();

// ========== 2) Stopwatch ==========
const Stopwatch = (() => {
  let startTime = 0;
  let elapsedBefore = 0;
  let intervalId = null;
  let running = false;

  function render(ms) {
    const el = document.getElementById("stopwatch");
    if (el) el.textContent = formatStopwatch(ms);
  }

  function tick() {
    const now = performance.now();
    const elapsed = elapsedBefore + (now - startTime);
    render(Math.floor(elapsed));
  }

  function start() {
    if (running) return;
    running = true;
    startTime = performance.now();
    intervalId = setInterval(tick, 25);
  }

  function stop() {
    if (!running) return;
    const now = performance.now();
    elapsedBefore += now - startTime;
    running = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    render(Math.floor(elapsedBefore));
  }

  function reset() {
    stop();
    elapsedBefore = 0;
    startTime = 0;
    const laps = document.getElementById("laps");
    if (laps) laps.innerHTML = "";
    render(0);
  }

  function lap() {
    const laps = document.getElementById("laps");
    if (!laps) return;
    const now = performance.now();
    const elapsed = elapsedBefore + (running ? now - startTime : 0);
    const li = document.createElement("li");
    const lapNumber = laps.children.length + 1;
    li.textContent = `Lap ${lapNumber} — ${formatStopwatch(Math.floor(elapsed))}`;
    laps.appendChild(li);
  }

  return { start, stop, reset, lap, render };
})();

// ========== 3) Theme toggle ==========
const ThemeManager = (() => {
  const THEMES = ["light", "dark", "ocean"];
  const STORAGE_KEY = "week15_theme";

  function apply(name) {
    document.body.classList.remove("theme-dark", "theme-ocean");
    if (name === "dark") document.body.classList.add("theme-dark");
    if (name === "ocean") document.body.classList.add("theme-ocean");

    const cur = document.getElementById("themeCurrent");
    if (cur) cur.textContent = name;

    try {
      localStorage.setItem(STORAGE_KEY, name);
    } catch (_) {}
  }

  function load() {
    let t = "light";
    try {
      t = localStorage.getItem(STORAGE_KEY) || "light";
    } catch (_) {}
    if (!THEMES.includes(t)) t = "light";
    apply(t);
  }

  function toggle() {
    let current = "light";
    try {
      current = localStorage.getItem(STORAGE_KEY) || "light";
    } catch (_) {}
    const idx = THEMES.indexOf(current);
    const next = THEMES[(idx + 1) % THEMES.length];
    apply(next);
  }

  return { apply, load, toggle };
})();

// ========== 4) Fetch posts ==========
const Posts = (() => {
  let loaded = false;
  let cache = [];

  async function load() {
    const status = document.getElementById("postsStatus");
    const list = document.getElementById("postList");
    if (!list) return;
    list.innerHTML = "";

    if (status) status.textContent = "กำลังโหลดโพสต์...";

    try {
      if (!loaded) {
        const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=10");
        if (!res.ok) throw new Error("HTTP " + res.status);
        cache = await res.json();
        loaded = true;
      }

      cache.forEach((p) => {
        const li = document.createElement("li");
        li.style.marginBottom = "8px";

        const title = document.createElement("div");
        title.textContent = p.title;
        title.style.fontWeight = "600";

        const btn = document.createElement("button");
        btn.textContent = "Details";

        const details = document.createElement("div");
        details.className = "mono";
        details.style.display = "none";
        details.style.marginTop = "4px";
        details.textContent = p.body;

        btn.addEventListener("click", () => {
          const isHidden = details.style.display === "none";
          details.style.display = isHidden ? "block" : "none";
          btn.textContent = isHidden ? "Hide" : "Details";
        });

        li.appendChild(title);
        li.appendChild(btn);
        li.appendChild(details);
        list.appendChild(li);
      });

      if (status) status.textContent = "";
    } catch (err) {
      console.error(err);
      if (status) status.textContent = "โหลดโพสต์ไม่สำเร็จ";
      list.innerHTML = "<li>เกิดข้อผิดพลาดในการโหลดโพสต์</li>";
    }
  }

  return { load };
})();

// ========== 5) Daily check-in ==========
const Checkin = (() => {
  function todayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    return `week15_checkin:${y}-${m}-${day}`;
  }

  function readTodayList() {
    const key = todayKey();
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function writeTodayList(list) {
    const key = todayKey();
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (_) {}
  }

  function refreshUI() {
    const ul = document.getElementById("todayList");
    const cnt = document.getElementById("todayCount");
    if (!ul || !cnt) return;

    const list = readTodayList();
    ul.innerHTML = "";
    list.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.name} — ${item.time}`;
      ul.appendChild(li);
    });
    cnt.textContent = String(list.length);
  }

  function save(name) {
    const trimmed = (name || "").trim();
    if (!trimmed) {
      return { ok: false, msg: "กรุณากรอกชื่อก่อนเช็คอิน" };
    }

    const list = readTodayList();
    if (list.some((x) => x.name === trimmed)) {
      return { ok: false, msg: "วันนี้คุณเช็คอินไปแล้ว (ชื่อซ้ำ)" };
    }

    const now = new Date();
    list.push({ name: trimmed, time: formatDateTime(now) });
    writeTodayList(list);
    refreshUI();
    return { ok: true };
  }

  return { refreshUI, save };
})();

// ========== init ==========
document.addEventListener("DOMContentLoaded", () => {
  // timezone
  const tzSelect = document.getElementById("tzSelect");
  if (tzSelect) {
    tzSelect.addEventListener("change", () => TimezoneClock.renderOnce());
  }
  TimezoneClock.start();

  // stopwatch
  Stopwatch.render(0);
  const swStartBtn = document.getElementById("swStart");
  const swStopBtn = document.getElementById("swStop");
  const swLapBtn = document.getElementById("swLap");
  const swResetBtn = document.getElementById("swReset");
  if (swStartBtn) swStartBtn.addEventListener("click", () => Stopwatch.start());
  if (swStopBtn) swStopBtn.addEventListener("click", () => Stopwatch.stop());
  if (swLapBtn) swLapBtn.addEventListener("click", () => Stopwatch.lap());
  if (swResetBtn) swResetBtn.addEventListener("click", () => Stopwatch.reset());

  // theme
  ThemeManager.load();
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) themeBtn.addEventListener("click", () => ThemeManager.toggle());

  // posts
  const loadPostsBtn = document.getElementById("loadPosts");
  if (loadPostsBtn) loadPostsBtn.addEventListener("click", () => Posts.load());

  // check-in
  Checkin.refreshUI();
  const checkinBtn = document.getElementById("btnCheckinNow");
  if (checkinBtn) {
    checkinBtn.addEventListener("click", () => {
      const input = document.getElementById("checkinName");
      const name = input ? input.value : "";
      const res = Checkin.save(name);
      if (!res.ok) {
        alert(res.msg);
      } else if (input) {
        input.value = "";
      }
    });
  }

  // expose for debugging
  window.week15 = { TimezoneClock, Stopwatch, ThemeManager, Posts, Checkin };
});
