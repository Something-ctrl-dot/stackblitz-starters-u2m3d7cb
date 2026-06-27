/* script.js — Spotify Clone Player Logic */

// ====== WEB AUDIO VISUALIZER ======
let audioCtx, analyser, dataArray, oscillator, gainNode;
let visualizerCanvas, visualizerCtx;
let animationId;
let fakeProgressInterval = null;

function initAudioContext() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.8;
  analyser.connect(audioCtx.destination);
  dataArray = new Uint8Array(analyser.frequencyBinCount);
  visualizerCanvas = document.getElementById('audioVisualizer');
  if (visualizerCanvas) {
    visualizerCtx = visualizerCanvas.getContext('2d');
  }
}

function startFakeAudio() {
  if (!audioCtx) initAudioContext();
  if (oscillator) { try { oscillator.stop(); oscillator.disconnect(); } catch(e){} oscillator = null; }
  gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.0001; // near-silent, just drives analyser
  oscillator = audioCtx.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.value = 220;
  oscillator.connect(gainNode);
  gainNode.connect(analyser);
  oscillator.start();
}

function stopFakeAudio() {
  if (oscillator) {
    try { oscillator.stop(); oscillator.disconnect(); } catch(e){}
    oscillator = null;
  }
}

function drawVisualizer() {
  if (!visualizerCtx || !visualizerCanvas) return;
  animationId = requestAnimationFrame(drawVisualizer);
  // Animated bars independent of real audio data
  const canvas = visualizerCanvas;
  const ctx = visualizerCtx;
  const w = canvas.width;
  const h = canvas.height;
  const barCount = 16;
  const now = Date.now();
  ctx.clearRect(0, 0, w, h);
  const barW = (w / barCount) * 0.65;
  const gap = (w / barCount) * 0.35;
  for (let i = 0; i < barCount; i++) {
    const t = now / 400 + i * 0.5;
    const barH = Math.max(3, (Math.sin(t) * 0.5 + 0.5) * h * 0.85 + Math.random() * h * 0.1);
    const x = i * (barW + gap);
    const y = h - barH;
    const intensity = barH / h;
    const r = Math.floor(29 + (200 - 29) * intensity);
    const g = Math.floor(185 + (255 - 185) * (1 - intensity));
    const b = Math.floor(84 * (1 - intensity));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, barW, barH, 2) : ctx.rect(x, y, barW, barH);
    ctx.fill();
  }
}

function stopVisualizer() {
  if (animationId) { cancelAnimationFrame(animationId); animationId = null; }
  if (visualizerCtx && visualizerCanvas) {
    visualizerCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
  }
  if (visualizerCanvas) visualizerCanvas.classList.remove('active');
}

function startVisualizer() {
  if (!visualizerCanvas) visualizerCanvas = document.getElementById('audioVisualizer');
  if (!visualizerCtx && visualizerCanvas) visualizerCtx = visualizerCanvas.getContext('2d');
  stopVisualizer();
  if (visualizerCanvas) visualizerCanvas.classList.add('active');
  drawVisualizer();
}

// ====== TRACK LIBRARY ======
const TRACKS = [
  { title: 'Hollow Frequencies', artist: 'Nova Drift', key: 'blindingLights', duration: 225,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231a0a2e%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%232d1a4e%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%22100%22%20r%3D%228%22%20fill%3D%22%23f0abfc%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%22100%22%20r%3D%2232%22%20fill%3D%22none%22%20stroke%3D%22%23a855f7%22%20stroke-width%3D%221.5%22%20opacity%3D%220.5%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%22100%22%20r%3D%2250%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221%22%20opacity%3D%220.35%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Saffron Rain', artist: 'Cipher Bloom', key: 'sajnaVe', duration: 198,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23064e3b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23065f46%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2290%22%20r%3D%227%22%20fill%3D%22%2334d399%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Embers at Dusk', artist: 'Amber Static', key: 'kesariya', duration: 214,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%237c1d00%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23c2410c%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2295%22%20r%3D%2210%22%20fill%3D%22%23fed7aa%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Veldt Pulse', artist: 'Lunar Shore', key: 'punjabi', duration: 237,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%237e22ce%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2255%22%20r%3D%2218%22%20fill%3D%22%23e879f9%22%20opacity%3D%220.8%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Glass Ceiling', artist: 'Prism Code', key: 'rap', duration: 203,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230c1445%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231d3a8a%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Crect%20x%3D%2290%22%20y%3D%2270%22%20width%3D%2220%22%20height%3D%22110%22%20rx%3D%223%22%20fill%3D%22%2360a5fa%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Neon Garden', artist: 'Veil', key: 'chill', duration: 189,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23047857%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Cpath%20d%3D%22M0%20120%20Q50%2090%20100%20110%20Q150%20130%20200%20100%22%20fill%3D%22none%22%20stroke%3D%22%2334d399%22%20stroke-width%3D%222.5%22%20opacity%3D%220.8%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Static Bloom', artist: 'Zara Static', key: 'daily2', duration: 211,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23451a03%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23b45309%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Cellipse%20cx%3D%2280%22%20cy%3D%2280%22%20rx%3D%2270%22%20ry%3D%2250%22%20fill%3D%22%23f59e0b%22%20opacity%3D%220.25%22%20transform%3D%22rotate(-20%2080%2080)%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'The 91 Sessions', artist: 'Lux Noir', key: 'rapHindi', duration: 242,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23312e81%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ctext%20x%3D%2230%22%20y%3D%22140%22%20font-family%3D%22Arial%20Black%2CArial%22%20font-size%3D%2248%22%20fill%3D%22white%22%20font-weight%3D%22900%22%20opacity%3D%220.9%22%3E91%3C%2Ftext%3E%3C%2Fsvg%3E' },
  { title: 'Stellar Drift', artist: 'Nova Drift', key: 'bollywood', duration: 196,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%234a044e%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2386198f%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Cpath%20d%3D%22M100%2030%20L108%2060%20L140%2060%20L115%2078%20L124%20108%20L100%2090%20L76%20108%20L85%2078%20L60%2060%20L92%2060Z%22%20fill%3D%22%23f0abfc%22%20opacity%3D%220.8%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Mirror Signal', artist: 'Echo Vault', key: 'mirrorBrain', duration: 221,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230c4a6e%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23164e63%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%22100%22%20r%3D%226%22%20fill%3D%22%2322d3ee%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Dusk Revenge', artist: 'Ember Falls', key: 'duskRevenge', duration: 208,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23450a0a%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%237f1d1d%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Cpolygon%20points%3D%22100%2C20%20120%2C90%20190%2C80%20135%2C130%20155%2C200%20100%2C160%2045%2C200%2065%2C130%2010%2C80%2080%2C90%22%20fill%3D%22%23dc2626%22%20opacity%3D%220.7%22%2F%3E%3C%2Fsvg%3E' },
  { title: 'Daily Mix 1', artist: 'Nova Drift, Cipher Bloom', key: 'daily1', duration: 231,
    art: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22200%22%20height%3D%22200%22%20viewBox%3D%220%200%20200%20200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2316a34a%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22url(%23g)%22%2F%3E%3Ctext%20x%3D%2220%22%20y%3D%22150%22%20font-family%3D%22Arial%20Black%22%20font-size%3D%2262%22%20fill%3D%22white%22%20font-weight%3D%22900%22%20opacity%3D%220.85%22%3E01%3C%2Ftext%3E%3C%2Fsvg%3E' },
];

// ====== STATE ======
const state = {
  playing: false,
  liked: false,
  shuffle: false,
  repeat: false,
  volume: 80,
  currentTime: 0,
  duration: 225,
  trackIndex: 0,
  track: null
};

// ====== HELPERS ======
function $(id) { return document.getElementById(id); }
function formatTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

// ====== PLAY A TRACK ======
function playTrack(title, artist, art, key) {
  const idx = TRACKS.findIndex(t => t.key === key);
  state.trackIndex = idx >= 0 ? idx : 0;
  const track = TRACKS[state.trackIndex];
  state.track = { title: title || track.title, artist: artist || track.artist, art: art || track.art, key };
  state.duration = track.duration || 225;
  state.currentTime = 0;
  state.playing = true;
  updateAllPlayerUI();
  startFakeProgress();
  startFakeAudio();
  startVisualizer();
}

// ====== FAKE PROGRESS ======
function startFakeProgress() {
  stopFakeProgress();
  fakeProgressInterval = setInterval(() => {
    if (!state.playing) return;
    state.currentTime += 0.25;
    if (state.currentTime >= state.duration) {
      if (state.repeat === 'track') {
        state.currentTime = 0;
      } else {
        nextTrack();
        return;
      }
    }
    updateProgress();
  }, 250);
}

function stopFakeProgress() {
  if (fakeProgressInterval) { clearInterval(fakeProgressInterval); fakeProgressInterval = null; }
}

function updateProgress() {
  const pct = state.duration > 0 ? (state.currentTime / state.duration) * 100 : 0;
  const ct = formatTime(state.currentTime);
  const dur = formatTime(state.duration);
  if ($('mpProgFill'))      $('mpProgFill').style.width = pct + '%';
  if ($('mpCurrentTime'))   $('mpCurrentTime').textContent = ct;
  if ($('mpDuration'))      $('mpDuration').textContent = dur;
  if ($('fspProgressFill')) $('fspProgressFill').style.width = pct + '%';
  if ($('fspProgressDot'))  $('fspProgressDot').style.left = pct + '%';
  if ($('fspCurrentTime'))  $('fspCurrentTime').textContent = ct;
  if ($('fspDuration'))     $('fspDuration').textContent = dur;
}

function seekMp(e) {
  const bar = $('mpProgBar');
  if (!bar) return;
  const rect = bar.getBoundingClientRect();
  state.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * state.duration;
  updateProgress();
}

function seekFsp(e) {
  const bar = $('fspProgressBar');
  if (!bar) return;
  const rect = bar.getBoundingClientRect();
  state.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * state.duration;
  updateProgress();
}

// ====== UPDATE ALL UI ======
function updateAllPlayerUI() {
  if (!state.track) return;
  const { title, artist, art } = state.track;
  if ($('mpTitle'))   $('mpTitle').textContent   = title;
  if ($('mpArtist'))  $('mpArtist').textContent  = artist;
  if ($('mpArt'))     $('mpArt').src             = art;
  if ($('fspTitle'))  $('fspTitle').textContent  = title;
  if ($('fspArtist')) $('fspArtist').textContent = artist;
  if ($('fspArtImg')) $('fspArtImg').src         = art;
  updatePlayPauseUI();
  updateLikeUI();
  updateShuffleUI();
  updateRepeatUI();
  updateProgress();
}

// ====== PLAY / PAUSE ======
function togglePlay() {
  // First interaction — kick off from the default track
  if (!audioCtx) {
    const t = TRACKS[state.trackIndex];
    playTrack(t.title, t.artist, t.art, t.key);
    return;
  }
  state.playing = !state.playing;
  if (state.playing) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    startFakeAudio();
    startVisualizer();
  } else {
    stopFakeAudio();
    stopVisualizer();
  }
  updatePlayPauseUI();
}

function updatePlayPauseUI() {
  const icon = state.playing ? 'fas fa-pause' : 'fas fa-play';
  if ($('mpPlayIcon'))  $('mpPlayIcon').className  = icon;
  if ($('fspPlayIcon')) $('fspPlayIcon').className = icon;
}

// ====== LIKE ======
function toggleLike() {
  state.liked = !state.liked;
  updateLikeUI();
}
function updateLikeUI() {
  const cls = state.liked ? 'fas fa-heart' : 'far fa-heart';
  if ($('mpLikeIcon')) $('mpLikeIcon').className = cls;
  const mpBtn = $('mpLike');
  if (mpBtn) mpBtn.classList.toggle('liked', state.liked);
  const fspBtn = $('fspHeart');
  if (fspBtn) {
    const i = fspBtn.querySelector('i');
    if (i) i.className = cls;
    fspBtn.classList.toggle('liked', state.liked);
  }
}

// ====== SHUFFLE ======
function toggleShuffle() {
  state.shuffle = !state.shuffle;
  updateShuffleUI();
}
function updateShuffleUI() {
  ['mpShuffle','fspShuffle'].forEach(id => {
    const el = $(id);
    if (el) el.classList.toggle('active', state.shuffle);
  });
}

// ====== REPEAT ======
function toggleRepeat() {
  if (!state.repeat) state.repeat = 'context';
  else if (state.repeat === 'context') state.repeat = 'track';
  else state.repeat = false;
  updateRepeatUI();
}
function updateRepeatUI() {
  ['mpRepeat','fspRepeat'].forEach(id => {
    const el = $(id);
    if (!el) return;
    const i = el.querySelector('i');
    el.classList.toggle('active', !!state.repeat);
    if (i) i.className = state.repeat === 'track' ? 'fas fa-redo-alt' : 'fas fa-redo';
  });
}

// ====== PREV / NEXT ======
function nextTrack() {
  if (state.shuffle) state.trackIndex = Math.floor(Math.random() * TRACKS.length);
  else state.trackIndex = (state.trackIndex + 1) % TRACKS.length;
  const t = TRACKS[state.trackIndex];
  state.track = t;
  state.duration = t.duration || 225;
  state.currentTime = 0;
  state.playing = true;
  updateAllPlayerUI();
  startFakeProgress();
  if (audioCtx) { startFakeAudio(); startVisualizer(); }
}

function prevTrack() {
  if (state.currentTime > 3) { state.currentTime = 0; updateProgress(); return; }
  state.trackIndex = (state.trackIndex - 1 + TRACKS.length) % TRACKS.length;
  const t = TRACKS[state.trackIndex];
  state.track = t;
  state.duration = t.duration || 225;
  state.currentTime = 0;
  state.playing = true;
  updateAllPlayerUI();
  startFakeProgress();
  if (audioCtx) { startFakeAudio(); startVisualizer(); }
}

// ====== VOLUME ======
function setVolume(val) {
  state.volume = parseInt(val);
  const icon = $('volIcon');
  if (!icon) return;
  if (state.volume === 0) icon.className = 'fas fa-volume-mute';
  else if (state.volume < 50) icon.className = 'fas fa-volume-down';
  else icon.className = 'fas fa-volume-up';
}

// ====== FULL SCREEN ======
function openFullScreen() {
  const fsp = $('fullScreenPlayer');
  if (fsp) { fsp.classList.remove('hidden'); updateAllPlayerUI(); }
}
function closeFullScreen() {
  const fsp = $('fullScreenPlayer');
  if (fsp) fsp.classList.add('hidden');
}

// ====== KEYBOARD ======
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeFullScreen();
  if (e.key === ' ' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    togglePlay();
  }
});

// ====== INIT ======
document.addEventListener('DOMContentLoaded', () => {
  if ($('volSlider')) $('volSlider').value = state.volume;
  state.track = TRACKS[0];
  state.duration = TRACKS[0].duration;
  updateAllPlayerUI();
  updateProgress();
});