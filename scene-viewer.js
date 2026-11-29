const garden = document.querySelector('#spacefruit-garden');
const container = document.querySelector('#garden-scene');
const status = document.querySelector('#scene-status');
const reset = document.querySelector('#scene-reset');
const fullscreen = document.querySelector('#scene-fullscreen');
const playback = document.querySelector('#scene-playback');
function updatePlayback() {
  playback.textContent = garden.paused ? 'Play animation' : 'Pause animation';
}
playback.addEventListener('click', () => {
  if (garden.paused) garden.play();
  else garden.pause();
  updatePlayback();
});
garden.addEventListener('play', updatePlayback);
garden.addEventListener('pause', updatePlayback);
let initialized = false;
let loaded = false;
reset.disabled = true;
async function initializeGarden() {
  if (initialized) return;
  initialized = true;
  try {
    await import('./assets/vendor/model-viewer.min.js');
  } catch {
    status.textContent = 'The 3D view could not load. Please refresh to try again.';
    initialized = false;
  }
}
garden.addEventListener('load', () => {
  loaded = true;
  status.hidden = true;
  reset.disabled = false;
  playback.disabled = !garden.availableAnimations.length;
  if (!playback.disabled && !matchMedia('(prefers-reduced-motion: reduce)').matches) garden.play();
  updatePlayback();
});
garden.addEventListener('error', () => {
  loaded = false;
  playback.disabled = true;
  reset.disabled = true;
  status.hidden = false;
  status.textContent = 'The 3D view could not load. Please refresh to try again.';
});
reset.addEventListener('click', () => {
  if (!loaded) return;
  garden.cameraOrbit = '16deg 54deg 105%';
  garden.cameraTarget = '0m 0.4m 2.1m';
  garden.fieldOfView = '32deg';
  garden.jumpCameraToGoal();
});
if (!container.requestFullscreen) fullscreen.hidden = true;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await container.requestFullscreen();
  } catch {
    status.hidden = false;
    status.textContent = 'Fullscreen is unavailable in this browser. You can still rotate and zoom here.';
  }
});
document.addEventListener('fullscreenchange', () => {
  fullscreen.textContent = document.fullscreenElement === container ? 'Exit fullscreen' : 'Fullscreen';
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      initializeGarden();
      observer.disconnect();
    }
  }, {rootMargin:'400px'});
  observer.observe(container);
} else initializeGarden();
