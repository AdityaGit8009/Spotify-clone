const seek = document.querySelector("#seek");
const elapsed = document.querySelector("#elapsed");
const duration = document.querySelector("#duration");

function clockTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function seekTo(seconds) {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0 || !Number.isFinite(seconds)) return;
  audio.currentTime = Math.max(0, Math.min(seconds, audio.duration));
  syncTimeline();
}

function syncTimeline() {
  const available = Number.isFinite(audio.duration) && audio.duration > 0;
  seek.disabled = !available;
  seek.max = available ? String(audio.duration) : "0";
  seek.value = available ? String(audio.currentTime) : "0";
  elapsed.textContent = clockTime(available ? audio.currentTime : 0);
  duration.textContent = clockTime(audio.duration);
  seek.setAttribute("aria-valuetext", `${elapsed.textContent} of ${duration.textContent}`);
}

for (const event of ["loadedmetadata", "durationchange", "timeupdate", "emptied", "seeked"]) {
  audio.addEventListener(event, syncTimeline);
}
seek.addEventListener("input", () => seekTo(Number(seek.value)));
document.querySelector(".timeline").hidden = false;
syncTimeline();

const mute = document.querySelector("#mute");
const volume = document.querySelector("#volume");
let lastAudibleVolume = audio.volume || 1;

function syncVolume() {
  const silent = audio.muted || audio.volume === 0;
  if (audio.volume > 0) lastAudibleVolume = audio.volume;
  mute.textContent = silent ? "Unmute" : "Mute";
  volume.value = String(Math.round((audio.muted ? 0 : audio.volume) * 100));
  volume.setAttribute("aria-valuetext", `${volume.value}%`);
}

function toggleMute() {
  if (audio.muted || audio.volume === 0) {
    if (audio.volume === 0) audio.volume = lastAudibleVolume;
    audio.muted = false;
  } else {
    audio.muted = true;
  }
  syncVolume();
}

mute.addEventListener("click", toggleMute);
volume.addEventListener("input", () => {
  audio.muted = false;
  audio.volume = Number(volume.value) / 100;
  syncVolume();
});
audio.addEventListener("volumechange", syncVolume);
document.querySelector(".volume-controls").hidden = false;
syncVolume();

const enableShortcuts = document.querySelector("#enable-shortcuts");
const shortcutSettingKey = "music-library-shortcuts";
try {
  enableShortcuts.checked = localStorage.getItem(shortcutSettingKey) !== "off";
} catch {
  // The control still works during this visit when storage is unavailable.
}
enableShortcuts.addEventListener("change", () => {
  try {
    localStorage.setItem(shortcutSettingKey, enableShortcuts.checked ? "on" : "off");
  } catch {
    // Keep the current setting for this visit.
  }
});
document.addEventListener("keydown", event => {
  if (!enableShortcuts.checked) return;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target;
  if (!(target instanceof Element) || target.isContentEditable) return;
  if (target.closest("input, textarea, select, dialog, [role='textbox']")) return;
  if (event.key === " " && target.closest("button, a, summary")) return;

  switch (event.key.toLowerCase()) {
    case " ":
      if (!event.repeat) togglePlayback();
      break;
    case "m":
      if (!event.repeat) toggleMute();
      break;
    case "/":
      document.querySelector("#library-search").focus();
      break;
    case "arrowleft":
      seekTo(audio.currentTime - 5);
      break;
    case "arrowright":
      seekTo(audio.currentTime + 5);
      break;
    default:
      return;
  }
  event.preventDefault();
});

const dock = document.querySelector(".audio-player");
if ("ResizeObserver" in window) {
  const updateDockHeight = () => {
    const height = Math.ceil(dock.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--dock-height", `${height}px`);
  };
  new ResizeObserver(updateDockHeight).observe(dock);
  updateDockHeight();
}
