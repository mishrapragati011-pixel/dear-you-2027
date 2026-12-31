/**
 * ============================================================================
 * DEAR YOU — A Little Universe of Wishes (New Year 2027)
 * Vanilla JS Interactive Engine
 * ============================================================================
 */

(() => {
  "use strict";

  const CONFIG = window.UNIVERSE_CONFIG || {
    senderName: "Your Friend",
    fromYear: "2026",
    toYear: "2027",
    customAudioSrc: "",
    welcomeSubtitle: "A little universe of wishes"
  };

  // Filter strictly to valid friend entries with a non-empty name
  const FRIENDS = Array.isArray(window.FRIENDS_DATA)
    ? window.FRIENDS_DATA.filter((item) => item && typeof item.name === "string" && item.name.trim().length > 0)
    : [];

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReducedMotion = () => reducedMotionQuery.matches;

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const dom = {
    loader: document.getElementById("loader"),
    veil: document.getElementById("transition-veil"),
    announcer: document.getElementById("sr-announcer"),
    canvas: document.getElementById("galaxy-canvas"),

    btnBack: document.getElementById("btn-back"),
    btnHome: document.getElementById("btn-home"),
    progressNav: document.getElementById("progress-nav"),
    progressDots: document.getElementById("progress-dots"),
    btnMusic: document.getElementById("btn-music"),
    musicLabel: document.getElementById("music-label"),
    customAudio: document.getElementById("custom-audio"),

    views: {
      welcome: document.getElementById("view-welcome"),
      friends: document.getElementById("view-friends"),
      letter: document.getElementById("view-letter"),
      wish: document.getElementById("view-wish"),
      gifts: document.getElementById("view-gifts"),
      memories: document.getElementById("view-memories"),
      finale: document.getElementById("view-finale")
    },

    welcomeEdition: document.getElementById("welcome-edition"),
    welcomeSubtitle: document.getElementById("welcome-subtitle"),
    btnEnter: document.getElementById("btn-enter"),

    friendsGrid: document.getElementById("friends-grid"),

    letterFriendName: document.getElementById("letter-friend-name"),
    letterYearBadge: document.getElementById("letter-year-badge"),
    envelopeWrapper: document.getElementById("envelope-wrapper"),
    envelopeTrigger: document.getElementById("envelope-trigger"),
    envelopePrompt: document.getElementById("envelope-prompt"),
    sealInitial: document.getElementById("seal-initial"),
    letterCard: document.getElementById("letter-card"),
    letterGreeting: document.getElementById("letter-greeting"),
    letterBody: document.getElementById("letter-body"),
    letterSignoff: document.getElementById("letter-signoff"),
    letterClosing: document.getElementById("letter-closing"),
    letterSignature: document.getElementById("letter-signature"),
    btnSkipTypewriter: document.getElementById("btn-skip-typewriter"),
    btnLetterContinue: document.getElementById("btn-letter-continue"),

    wishCard: document.getElementById("wish-card"),
    wishKicker: document.getElementById("wish-kicker"),
    wishStage: document.getElementById("wish-stage"),
    wishCategory: document.getElementById("wish-category"),
    wishWord: document.getElementById("wish-word"),
    wishText: document.getElementById("wish-text"),
    wishBlessing: document.getElementById("wish-blessing"),
    wishCounter: document.getElementById("wish-counter"),
    btnAnotherWish: document.getElementById("btn-another-wish"),
    anotherWishLabel: document.getElementById("another-wish-label"),
    btnWishBack: document.getElementById("btn-wish-back"),
    btnSparkle: document.getElementById("btn-sparkle"),
    btnWishContinue: document.getElementById("btn-wish-continue"),

    giftsGrid: document.getElementById("gifts-grid"),
    btnGiftsBack: document.getElementById("btn-gifts-back"),
    btnGiftsContinue: document.getElementById("btn-gifts-continue"),
    giftsContinueLabel: document.getElementById("gifts-continue-label"),

    giftModal: document.getElementById("gift-modal"),
    giftModalPanel: document.getElementById("gift-modal-panel"),
    giftModalClose: document.getElementById("gift-modal-close"),
    giftModalBack: document.getElementById("gift-modal-back"),
    giftModalTag: document.getElementById("gift-modal-tag"),
    giftModalTitle: document.getElementById("gift-modal-title"),
    giftModalMessage: document.getElementById("gift-modal-message"),
    giftModalPerks: document.getElementById("gift-modal-perks"),

    polaroidGrid: document.getElementById("polaroid-grid"),
    btnMemoriesContinue: document.getElementById("btn-memories-continue"),

    finaleLine1: document.getElementById("finale-line-1"),
    finaleLine2: document.getElementById("finale-line-2"),
    finaleHeadline: document.getElementById("finale-headline"),
    finaleDedication: document.getElementById("finale-dedication"),
    btnWishShower: document.getElementById("btn-wish-shower"),
    btnReplay: document.getElementById("btn-replay"),
    btnChangeFriend: document.getElementById("btn-change-friend"),

    lightbox: document.getElementById("lightbox"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxPrev: document.getElementById("lightbox-prev"),
    lightboxNext: document.getElementById("lightbox-next"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxDate: document.getElementById("lightbox-date")
  };

  // --------------------------------------------------------------------------
  // App State
  // --------------------------------------------------------------------------
  const state = {
    currentView: "welcome",
    selectedFriend: null,
    validMemories: [],
    lightboxIndex: 0,
    lastFocusedElement: null,
    envelopeOpened: false,
    typewriterTimer: null,
    typewriterDone: false,
    isTransitioning: false,
    showerTimers: [],
    wishSparkleInterval: null,
    wishDeck: [],
    wishIndex: -1,
    wishExhausted: false,
    openedGifts: new Set(),
    realityMessageCache: {}
  };

  const VIEW_LABELS = {
    friends: "Friends",
    letter: "Secret Letter",
    wish: "Wish Collection",
    gifts: "Three Virtual Gifts",
    memories: "Memories",
    finale: "Final Surprise"
  };

  // --------------------------------------------------------------------------
  // Utility Helpers
  // --------------------------------------------------------------------------
  function announce(message) {
    if (!dom.announcer) return;
    dom.announcer.textContent = "";
    requestAnimationFrame(() => {
      dom.announcer.textContent = message;
    });
  }

  function clearScheduledShowers() {
    state.showerTimers.forEach((id) => clearTimeout(id));
    state.showerTimers = [];
  }

  function getFlowSteps() {
    if (FRIENDS.length === 0 || !state.selectedFriend) {
      return ["friends", "wish", "gifts", "finale"];
    }
    const steps = ["friends", "letter", "wish", "gifts"];
    if (state.validMemories.length > 0) {
      steps.push("memories");
    }
    steps.push("finale");
    return steps;
  }

  function renderProgressDots(activeView) {
    if (activeView === "welcome") {
      dom.progressNav.classList.add("is-hidden");
      return;
    }

    const steps = getFlowSteps();
    const currentIndex = steps.indexOf(activeView);
    dom.progressDots.innerHTML = "";

    steps.forEach((step, idx) => {
      const li = document.createElement("li");
      li.className = "progress-dot";
      li.setAttribute("aria-label", VIEW_LABELS[step] || step);
      if (idx < currentIndex) li.classList.add("is-complete");
      if (idx === currentIndex) {
        li.classList.add("is-current");
        li.setAttribute("aria-current", "step");
      }
      dom.progressDots.appendChild(li);
    });

    dom.progressNav.classList.remove("is-hidden");
  }

  function updateHud(activeView) {
    const showControls = activeView !== "welcome";
    dom.btnBack.classList.toggle("is-hidden", !showControls);
    dom.btnHome.classList.toggle("is-hidden", !showControls);
    renderProgressDots(activeView);
  }

  function getStarIconSvg(symbol = "polaris") {
    const icons = {
      polaris: `
        <svg viewBox="0 0 48 48" width="34" height="34" fill="none" aria-hidden="true">
          <path d="M24 3 L28.2 19.8 L45 24 L28.2 28.2 L24 45 L19.8 28.2 L3 24 L19.8 19.8 Z" fill="currentColor"/>
          <circle cx="24" cy="24" r="3" fill="#fffaf0"/>
        </svg>`,
      comet: `
        <svg viewBox="0 0 48 48" width="34" height="34" fill="none" aria-hidden="true">
          <path d="M9 39 L28 20 M14 41 L27 29 M7 31 L20 20" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M33 7 L35.5 14.5 L43 17 L35.5 19.5 L33 27 L30.5 19.5 L23 17 L30.5 14.5 Z" fill="currentColor"/>
        </svg>`,
      crescent: `
        <svg viewBox="0 0 48 48" width="34" height="34" fill="none" aria-hidden="true">
          <path d="M30 8 A16 16 0 1 0 38 35 A12.5 12.5 0 1 1 30 8 Z" fill="currentColor"/>
          <path d="M34 11 L35.2 14.5 L38.5 15.7 L35.2 16.9 L34 20.5 L32.8 16.9 L29.5 15.7 L32.8 14.5 Z" fill="#fffaf0"/>
        </svg>`,
      nova: `
        <svg viewBox="0 0 48 48" width="34" height="34" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="6" fill="#fffaf0"/>
          <path d="M24 4 V13 M24 35 V44 M4 24 H13 M35 24 H44 M10 10 L16 16 M32 32 L38 38 M38 10 L32 16 M16 32 L10 38" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`,
      constellation: `
        <svg viewBox="0 0 48 48" width="34" height="34" fill="none" aria-hidden="true">
          <path d="M9 32 L19 18 L29 25 L39 12" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.6"/>
          <circle cx="9" cy="32" r="3" fill="currentColor"/>
          <circle cx="19" cy="18" r="4" fill="#fffaf0"/>
          <circle cx="29" cy="25" r="3" fill="currentColor"/>
          <circle cx="39" cy="12" r="3.6" fill="currentColor"/>
        </svg>`
    };
    return icons[symbol] || icons.polaris;
  }

  // --------------------------------------------------------------------------
  // Midnight Galaxy Canvas (Stars, Dust, Shooting Stars, Sparkles)
  // --------------------------------------------------------------------------
  const galaxy = (() => {
    const canvas = dom.canvas;
    const ctx = canvas.getContext("2d");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars = [];
    const motes = [];
    const shootingStars = [];
    const sparkles = [];

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let nextShootTime = 0;
    let lastTime = 0;

    const STAR_COLORS = ["#fff9ec", "#f8e2a6", "#dcd2ff", "#c4d7ff", "#f3d6e8"];

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    }

    function initStars() {
      stars.length = 0;
      motes.length = 0;

      const starCount = Math.min(220, Math.max(95, Math.floor((width * height) / 7600)));
      for (let i = 0; i < starCount; i++) {
        const depth = Math.random();
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.45 + depth * 1.65,
          depth,
          baseAlpha: 0.28 + Math.random() * 0.68,
          twinkleSpeed: 0.6 + Math.random() * 1.9,
          twinklePhase: Math.random() * Math.PI * 2,
          color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
        });
      }

      const moteCount = Math.min(34, Math.max(14, Math.floor(width / 46)));
      for (let i = 0; i < moteCount; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 8,
          vy: -4 - Math.random() * 9,
          alpha: 0.08 + Math.random() * 0.16,
          color: Math.random() > 0.45 ? "#f8e2a6" : "#c4b5fd"
        });
      }
    }

    function spawnShootingStar(options = {}) {
      const fromTop = Math.random() > 0.3;
      const startX = options.x ?? (fromTop ? Math.random() * width * 0.78 : -40);
      const startY = options.y ?? (fromTop ? -30 : Math.random() * height * 0.42);
      const angle = options.angle ?? (Math.PI / 5 + (Math.random() - 0.5) * 0.18);
      const speed = options.speed ?? (560 + Math.random() * 340);

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: options.len ?? (130 + Math.random() * 110),
        life: 0,
        maxLife: options.maxLife ?? (0.85 + Math.random() * 0.55),
        gold: options.gold ?? Math.random() > 0.35
      });
    }

    function launchMeteorShower(count = 7) {
      if (isReducedMotion()) return;
      for (let i = 0; i < count; i++) {
        const delay = i * 240 + Math.random() * 260;
        const id = setTimeout(() => {
          spawnShootingStar({
            x: Math.random() * width * 0.85,
            y: -25 - Math.random() * 40,
            len: 165 + Math.random() * 120,
            speed: 620 + Math.random() * 340,
            gold: i % 2 === 0
          });
        }, delay);
        state.showerTimers.push(id);
      }
    }

    function emitSparkles(x, y, count = 26) {
      if (isReducedMotion()) return;
      const palette = ["#fff6dc", "#f2d28b", "#d8c9ff", "#e8c477", "#ffffff"];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 42 + Math.random() * 195;
        sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          size: 1.8 + Math.random() * 3.6,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.85,
          color: palette[Math.floor(Math.random() * palette.length)],
          isStar: Math.random() > 0.4
        });
      }
    }

    function drawFourPointStar(x, y, r, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.6);
      ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r * 1.6, 0);
      ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r * 1.6);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r * 1.6, 0);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r * 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Smooth pointer parallax
      if (!isReducedMotion()) {
        pointer.x += (pointer.tx - pointer.x) * 0.04;
        pointer.y += (pointer.ty - pointer.y) * 0.04;
      }

      const timeSec = now * 0.001;

      // Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = s.x + (isReducedMotion() ? 0 : pointer.x * (s.depth * 24 - 12));
        const py = s.y + (isReducedMotion() ? 0 : pointer.y * (s.depth * 18 - 9));
        const twinkle = isReducedMotion()
          ? 1
          : 0.65 + 0.35 * Math.sin(timeSec * s.twinkleSpeed + s.twinklePhase);
        const alpha = s.baseAlpha * twinkle;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.75) {
          ctx.globalAlpha = alpha * 0.25;
          ctx.beginPath();
          ctx.arc(px, py, s.r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Floating dust motes
      if (!isReducedMotion()) {
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          ctx.globalAlpha = m.alpha;
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Periodic ambient shooting star
      if (!isReducedMotion() && now > nextShootTime) {
        spawnShootingStar();
        nextShootTime = now + (state.currentView === "finale" ? 1400 : 3800) + Math.random() * 2800;
      }

      // Update & draw shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const sh = shootingStars[i];
        sh.life += dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;

        const progress = sh.life / sh.maxLife;
        if (progress >= 1 || sh.x > width + 260 || sh.y > height + 260) {
          shootingStars.splice(i, 1);
          continue;
        }

        const fade = Math.sin(progress * Math.PI);
        const speedMag = Math.hypot(sh.vx, sh.vy) || 1;
        const tailX = sh.x - (sh.vx / speedMag) * sh.len;
        const tailY = sh.y - (sh.vy / speedMag) * sh.len;

        const grad = ctx.createLinearGradient(sh.x, sh.y, tailX, tailY);
        grad.addColorStop(0, sh.gold ? `rgba(255, 245, 212, ${fade})` : `rgba(235, 224, 255, ${fade})`);
        grad.addColorStop(0.35, sh.gold ? `rgba(232, 196, 119, ${fade * 0.65})` : `rgba(196, 181, 253, ${fade * 0.65})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.save();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = sh.gold ? 2.4 : 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        drawFourPointStar(sh.x, sh.y, 3.8, sh.gold ? "#fff7df" : "#efe8ff", fade);
        ctx.restore();
      }

      // Update & draw sparkle particles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 42 * dt;

        const alpha = Math.pow(1 - p.life / p.maxLife, 1.4);
        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.size, p.color, alpha);
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }

    function init() {
      resize();
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", (e) => {
        pointer.tx = (e.clientX / width - 0.5) * 2;
        pointer.ty = (e.clientY / height - 0.5) * 2;
      }, { passive: true });

      nextShootTime = performance.now() + 1800;
      lastTime = performance.now();
      requestAnimationFrame(tick);
    }

    return { init, spawnShootingStar, launchMeteorShower, emitSparkles };
  })();

  // --------------------------------------------------------------------------
  // Ambient Celestial Music Controller (No Autoplay)
  // Built-in Web Audio API music-box + pad synth (or optional custom MP3)
  // --------------------------------------------------------------------------
  const music = (() => {
    let isPlaying = false;
    let audioCtx = null;
    let masterGain = null;
    let padTimer = null;
    let chimeTimer = null;
    let chordIndex = 0;

    // Warm, nostalgic major-9 / lydian-inspired chord frequencies (Hz)
    const CHORDS = [
      [130.81, 196.00, 246.94, 293.66], // Cmaj9
      [110.00, 164.81, 196.00, 246.94], // Am9
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 392.00]  // G6
    ];
    const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5];

    const hasCustomAudio = Boolean(CONFIG.customAudioSrc && CONFIG.customAudioSrc.trim());
    if (hasCustomAudio) {
      dom.customAudio.src = CONFIG.customAudioSrc.trim();
      dom.customAudio.volume = 0.42;
    }

    function ensureContext() {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    }

    function playPadChord() {
      if (!isPlaying || !audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;
      const chord = CHORDS[chordIndex % CHORDS.length];
      chordIndex += 1;

      chord.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();

        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((i % 2 === 0 ? -4 : 4), now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(480, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.055, now + 1.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 6.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 6.6);
      });
    }

    function playChime() {
      if (!isPlaying || !audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;
      const freq = CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)];

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.048, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 3.4);
    }

    function startSynth() {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.55, now + 1.2);

      playPadChord();
      padTimer = setInterval(playPadChord, 5400);
      chimeTimer = setInterval(() => {
        if (Math.random() > 0.25) playChime();
      }, 2400);
    }

    function stopSynth() {
      clearInterval(padTimer);
      clearInterval(chimeTimer);
      padTimer = null;
      chimeTimer = null;

      if (audioCtx && masterGain) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.65);
      }
    }

    function updateUi() {
      dom.btnMusic.setAttribute("aria-pressed", String(isPlaying));
      dom.musicLabel.textContent = isPlaying ? "Music On" : "Music Off";
    }

    async function toggle() {
      isPlaying = !isPlaying;

      if (hasCustomAudio) {
        if (isPlaying) {
          try {
            await dom.customAudio.play();
          } catch {
            // Fallback silently to built-in ambient synth if custom file is missing
            startSynth();
          }
        } else {
          dom.customAudio.pause();
          stopSynth();
        }
      } else {
        if (isPlaying) {
          startSynth();
        } else {
          stopSynth();
        }
      }

      updateUi();
      announce(isPlaying ? "Ambient music turned on." : "Ambient music turned off.");
    }

    return { toggle };
  })();

  // --------------------------------------------------------------------------
  // View Transitions
  // --------------------------------------------------------------------------
  function switchView(targetView, options = {}) {
    if (state.isTransitioning || !dom.views[targetView]) return;
    if (state.currentView === targetView && !options.force) return;

    // Clean up view-specific timers
    if (state.currentView === "letter" && targetView !== "letter") {
      cancelTypewriter();
    }
    if (state.currentView === "finale" && targetView !== "finale") {
      clearScheduledShowers();
    }
    if (state.currentView === "wish" && targetView !== "wish") {
      clearInterval(state.wishSparkleInterval);
      state.wishSparkleInterval = null;
    }

    state.isTransitioning = true;
    const prevEl = dom.views[state.currentView];
    const nextEl = dom.views[targetView];

    if (!isReducedMotion()) {
      dom.veil.classList.add("is-active");
    }

    prevEl.classList.remove("is-active");

    const swapDelay = isReducedMotion() ? 40 : 320;
    setTimeout(() => {
      prevEl.hidden = true;
      nextEl.hidden = false;

      // Scroll cleanly to top for tall mobile screens
      window.scrollTo({ top: 0, behavior: "instant" });

      state.currentView = targetView;
      updateHud(targetView);

      // Force reflow so staggered CSS entrance animations always replay cleanly
      void nextEl.offsetWidth;
      nextEl.classList.add("is-active");

      onViewEntered(targetView);

      setTimeout(() => {
        dom.veil.classList.remove("is-active");
        state.isTransitioning = false;
      }, isReducedMotion() ? 20 : 120);
    }, swapDelay);
  }

  function onViewEntered(viewName) {
    if (viewName === "welcome") {
      announce("Welcome to Dear You, a little universe of wishes.");
      dom.btnEnter.focus({ preventScroll: true });
    } else if (viewName === "friends") {
      announce("Choose your star to open a personalised New Year 2027 gift.");
    } else if (viewName === "letter") {
      announce(`Sealed letter for ${state.selectedFriend?.name || "you"}. Activate the golden wax seal to open.`);
      if (!state.envelopeOpened) {
        dom.envelopeTrigger.focus({ preventScroll: true });
      }
    } else if (viewName === "wish") {
      announce("A Little Universe of Wishes. Click Another Wish, Please to explore more wishes.");
      const rect = dom.wishCard.getBoundingClientRect();
      galaxy.emitSparkles(rect.left + rect.width / 2, rect.top + 95, 26);
      if (!isReducedMotion()) {
        state.wishSparkleInterval = setInterval(() => {
          const r = dom.wishCard.getBoundingClientRect();
          const sx = r.left + r.width * (0.2 + Math.random() * 0.6);
          const sy = r.top + r.height * (0.1 + Math.random() * 0.25);
          galaxy.emitSparkles(sx, sy, 8);
        }, 3000);
      }
    } else if (viewName === "gifts") {
      announce("Three Little Gifts for You. Tap any gift box to open it.");
    } else if (viewName === "memories") {
      announce("Memories polaroid gallery.");
    } else if (viewName === "finale") {
      dom.btnChangeFriend.hidden = FRIENDS.length === 0;
      if (state.selectedFriend) {
        const sender = CONFIG.senderName && CONFIG.senderName.trim();
        dom.finaleDedication.textContent = sender
          ? `Dedicated to ${state.selectedFriend.name} — with gratitude, ${sender}`
          : `Dedicated to ${state.selectedFriend.name}`;
        dom.finaleDedication.hidden = false;
      } else {
        dom.finaleDedication.hidden = true;
      }

      announce("Happy New Year 2027!");
      galaxy.launchMeteorShower(9);
      const id = setTimeout(() => galaxy.launchMeteorShower(6), 2400);
      state.showerTimers.push(id);
    }
  }

  // --------------------------------------------------------------------------
  // Friend Selection (Original Friend Card Design)
  // --------------------------------------------------------------------------
  function renderFriendCards() {
    dom.friendsGrid.innerHTML = "";

    if (FRIENDS.length === 0) {
      const emptyCard = document.createElement("div");
      emptyCard.className = "friends-empty glass-panel";
      emptyCard.innerHTML = `
        <div class="friends-empty__star">${getStarIconSvg("polaris")}</div>
        <h3 class="friends-empty__title">Your stars are on their way</h3>
        <p class="friends-empty__text">
          Until your personal star cards are added, you can still explore the full 2027 wish collection and three virtual gifts below.
        </p>
        <button type="button" class="btn btn--primary" id="btn-empty-explore">
          <span>Explore Wishes &amp; Gifts ✨</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>
          </svg>
        </button>
      `;
      emptyCard.querySelector("#btn-empty-explore").addEventListener("click", () => {
        state.selectedFriend = null;
        state.validMemories = [];
        dom.polaroidGrid.innerHTML = "";
        initWishDeck(null);
        renderGifts(null);
        updateGiftsContinueLabel();
        switchView("wish");
      });
      dom.friendsGrid.appendChild(emptyCard);
      return;
    }

    FRIENDS.forEach((friend) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "friend-card";
      card.setAttribute("role", "listitem");
      card.style.setProperty("--card-accent", friend.accent || "#f2d28b");
      card.setAttribute("aria-label", `Open personalised New Year gift for ${friend.name}`);

      card.innerHTML = `
        <span class="friend-card__orb">${getStarIconSvg(friend.starSymbol)}</span>
        <span class="friend-card__name"></span>
        <span class="friend-card__label"></span>
        <span class="friend-card__cta">
          <span>Open letter</span>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>
          </svg>
        </span>
      `;

      card.querySelector(".friend-card__name").textContent = friend.name;
      card.querySelector(".friend-card__label").textContent = friend.starLabel || "Starlight";

      // Gentle desktop 3D tilt hover
      card.addEventListener("pointermove", (e) => {
        if (isReducedMotion() || e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-8px) perspective(700px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });

      card.addEventListener("click", (e) => {
        const rect = card.getBoundingClientRect();
        galaxy.emitSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 22);
        selectFriend(friend);
      });

      dom.friendsGrid.appendChild(card);
    });
  }

  function selectFriend(friend) {
    state.selectedFriend = friend;
    state.envelopeOpened = false;
    state.typewriterDone = false;

    // Reset letter view
    dom.letterFriendName.textContent = friend.name;
    dom.letterYearBadge.textContent = `${CONFIG.fromYear || "2026"} → ${CONFIG.toYear || "2027"}`;
    dom.sealInitial.textContent = (friend.initial || friend.name.trim().charAt(0) || "★").toUpperCase();

    dom.envelopeWrapper.hidden = false;
    dom.envelopeWrapper.classList.remove("is-dismissed");
    dom.envelopeTrigger.classList.remove("is-opening");
    dom.envelopeTrigger.disabled = false;
    dom.envelopePrompt.hidden = false;

    dom.letterCard.hidden = true;
    dom.letterGreeting.textContent = "";
    dom.letterBody.innerHTML = "";
    dom.letterSignoff.classList.remove("is-visible");
    dom.letterClosing.textContent = friend.letter?.closing || "With warmth,";
    dom.letterSignature.textContent = friend.letter?.signature || CONFIG.senderName || "Your Friend";
    dom.btnSkipTypewriter.hidden = false;
    dom.btnLetterContinue.hidden = true;

    // Prepare Wish Collection deck & Three Virtual Gifts
    initWishDeck(friend);
    renderGifts(friend);

    // Reset previous friend's memories immediately before async check
    state.validMemories = [];
    dom.polaroidGrid.innerHTML = "";
    updateGiftsContinueLabel();

    // Validate memories so empty or broken photos hide gracefully
    prepareMemories(friend).then(() => {
      if (state.selectedFriend !== friend) return;
      updateGiftsContinueLabel();
      renderProgressDots(state.currentView);
    });

    switchView("letter");
  }

  // --------------------------------------------------------------------------
  // Secret Letter (3D Envelope + Typewriter)
  // --------------------------------------------------------------------------
  function openEnvelope() {
    if (state.envelopeOpened || !state.selectedFriend) return;
    state.envelopeOpened = true;
    dom.envelopeTrigger.disabled = true;

    // Sparkle burst right off the golden wax seal
    const sealEl = dom.envelopeTrigger.querySelector(".wax-seal");
    if (sealEl) {
      const rect = sealEl.getBoundingClientRect();
      galaxy.emitSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
    }

    dom.envelopeTrigger.classList.add("is-opening");
    dom.envelopePrompt.hidden = true;

    const revealDelay = isReducedMotion() ? 100 : 1120;
    setTimeout(() => {
      dom.envelopeWrapper.classList.add("is-dismissed");
      setTimeout(() => {
        dom.envelopeWrapper.hidden = true;
        dom.letterCard.hidden = false;
        startTypewriter(state.selectedFriend);
      }, isReducedMotion() ? 40 : 420);
    }, revealDelay);
  }

  function cancelTypewriter() {
    if (state.typewriterTimer) {
      clearTimeout(state.typewriterTimer);
      state.typewriterTimer = null;
    }
    dom.letterGreeting.classList.remove("typewriter-cursor");
    dom.letterBody.querySelectorAll(".typewriter-cursor").forEach((el) => {
      el.classList.remove("typewriter-cursor");
    });
  }

  function finishLetterInstantly() {
    if (!state.selectedFriend) return;
    cancelTypewriter();

    const greeting = state.selectedFriend.letter?.greeting || `Dear ${state.selectedFriend.name},`;
    const paragraphs = state.selectedFriend.letter?.paragraphs || [];

    dom.letterGreeting.textContent = greeting;
    dom.letterBody.innerHTML = "";
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      dom.letterBody.appendChild(p);
    });

    dom.letterSignoff.classList.add("is-visible");
    dom.btnSkipTypewriter.hidden = true;
    dom.btnLetterContinue.hidden = false;
    state.typewriterDone = true;
    announce("Full letter displayed.");
  }

  function startTypewriter(friend) {
    cancelTypewriter();
    state.typewriterDone = false;

    if (isReducedMotion()) {
      finishLetterInstantly();
      return;
    }

    const greeting = friend.letter?.greeting || `Dear ${friend.name},`;
    const paragraphs = Array.isArray(friend.letter?.paragraphs) ? friend.letter.paragraphs : [];
    const segments = [{ el: dom.letterGreeting, text: greeting, pauseAfter: 360 }];

    dom.letterBody.innerHTML = "";
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      dom.letterBody.appendChild(p);
      segments.push({ el: p, text, pauseAfter: 380 });
    });

    let segIdx = 0;
    let charIdx = 0;

    function typeNext() {
      if (segIdx >= segments.length) {
        cancelTypewriter();
        dom.letterSignoff.classList.add("is-visible");
        dom.btnSkipTypewriter.hidden = true;
        dom.btnLetterContinue.hidden = false;
        state.typewriterDone = true;
        return;
      }

      const current = segments[segIdx];
      current.el.classList.add("typewriter-cursor");

      if (charIdx < current.text.length) {
        const ch = current.text.charAt(charIdx);
        current.el.textContent += ch;
        charIdx += 1;

        let delay = 22;
        if (ch === "." || ch === "!" || ch === "?") delay = 210;
        else if (ch === "," || ch === "—") delay = 105;
        state.typewriterTimer = setTimeout(typeNext, delay);
      } else {
        current.el.classList.remove("typewriter-cursor");
        segIdx += 1;
        charIdx = 0;
        state.typewriterTimer = setTimeout(typeNext, current.pauseAfter);
      }
    }

    typeNext();
  }

  // --------------------------------------------------------------------------
  // Wish Collection (One Wish at a Time — Non-Repeating Session Deck)
  // --------------------------------------------------------------------------
  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildWishDeck(friend) {
    const shared = Array.isArray(window.WISH_COLLECTION) ? window.WISH_COLLECTION : [];
    const custom = Array.isArray(friend?.extraWishes) ? friend.extraWishes : [];
    const seen = new Set();
    const deck = [];

    const addUnique = (entry, isFirst = false) => {
      if (!entry) return;
      const text = (entry.text || "").trim();
      if (!text) return;
      const key = text.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const item = {
        category: (entry.category || entry.theme || "New Year Wish").trim(),
        word: (entry.word || "").trim(),
        text,
        blessing: (entry.blessing || "").trim()
      };
      if (isFirst) deck.unshift(item);
      else deck.push(item);
    };

    // Put the friend's personal wish first if provided
    if (friend?.wish?.text) {
      addUnique(
        {
          category: `Just For ${friend.name}`,
          word: friend.wish.word || "",
          text: friend.wish.text,
          blessing: friend.wish.blessing || ""
        },
        true
      );
    }

    // Shuffle custom + shared wishes so every session feels fresh with zero duplicates
    const rest = shuffleArray([...custom, ...shared]);
    rest.forEach((entry) => addUnique(entry, false));

    return deck;
  }

  function renderCurrentWish(animate = false) {
    const item = state.wishDeck[state.wishIndex];
    if (!item) return;

    const applyContent = () => {
      dom.wishCategory.textContent = item.category;
      dom.wishWord.textContent = item.word;
      dom.wishWord.hidden = !item.word;
      dom.wishText.textContent = item.text;
      dom.wishBlessing.textContent = item.blessing;
      dom.wishBlessing.hidden = !item.blessing;

      if (item.isReminder) {
        dom.wishCounter.textContent = "All wishes explored";
        dom.anotherWishLabel.textContent = "Shuffle Wishes Again ↻";
      } else {
        const total = state.wishDeck.length;
        dom.wishCounter.textContent = `Wish ${state.wishIndex + 1} of ${total}`;
        dom.anotherWishLabel.textContent =
          state.wishIndex >= total - 1 ? "One Final Reminder ✨" : "Another Wish, Please ✨";
      }
      announce(`${item.category}: ${item.text}`);
    };

    if (animate && !isReducedMotion()) {
      dom.wishStage.classList.add("is-swapping");
      setTimeout(() => {
        applyContent();
        dom.wishStage.classList.remove("is-swapping");
      }, 240);
    } else {
      dom.wishStage.classList.remove("is-swapping");
      applyContent();
    }
  }

  function initWishDeck(friend) {
    state.wishDeck = buildWishDeck(friend);
    state.wishIndex = 0;
    state.wishExhausted = false;
    dom.wishKicker.textContent = friend
      ? `A ${CONFIG.toYear || "2027"} Collection for ${friend.name}`
      : `New Year ${CONFIG.toYear || "2027"} Collection`;
    renderCurrentWish(false);
  }

  function showNextWish(triggerEvent) {
    if (state.wishDeck.length === 0) return;

    const rect = dom.btnAnotherWish.getBoundingClientRect();
    galaxy.emitSparkles(
      triggerEvent?.clientX || rect.left + rect.width / 2,
      triggerEvent?.clientY || rect.top + rect.height / 2,
      20
    );

    if (state.wishExhausted) {
      // Restart with a fresh non-repeating shuffle
      initWishDeck(state.selectedFriend);
      return;
    }

    if (state.wishIndex < state.wishDeck.length - 1) {
      state.wishIndex += 1;
      renderCurrentWish(true);
    } else {
      // Show final reminder once all wishes in this session are seen
      state.wishExhausted = true;
      const reminder = window.WISH_REMINDER;
      if (reminder && reminder.text) {
        if (!isReducedMotion()) {
          dom.wishStage.classList.add("is-swapping");
          setTimeout(() => {
            dom.wishCategory.textContent = "Final Reminder ❤️";
            dom.wishWord.textContent = reminder.heading || "One little reminder before you go...";
            dom.wishWord.hidden = false;
            dom.wishText.textContent = reminder.text;
            dom.wishBlessing.hidden = true;
            dom.wishCounter.textContent = "All wishes explored";
            dom.anotherWishLabel.textContent = "Shuffle Wishes Again ↻";
            dom.wishStage.classList.remove("is-swapping");
          }, 240);
        } else {
          dom.wishCategory.textContent = "Final Reminder ❤️";
          dom.wishWord.textContent = reminder.heading || "One little reminder before you go...";
          dom.wishWord.hidden = false;
          dom.wishText.textContent = reminder.text;
          dom.wishBlessing.hidden = true;
          dom.wishCounter.textContent = "All wishes explored";
          dom.anotherWishLabel.textContent = "Shuffle Wishes Again ↻";
        }
      } else {
        initWishDeck(state.selectedFriend);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Three Virtual Gift Boxes + Accessible Reveal Modal
  // --------------------------------------------------------------------------
  function updateGiftsContinueLabel() {
    dom.giftsContinueLabel.textContent =
      state.validMemories.length > 0 ? "View Memories" : "Final Surprise";
  }

  function resolveGiftData(baseGift, friend) {
    const override = friend?.gifts?.[baseGift.id] || {};
    let message = override.message || baseGift.message || "";

    // Pick a fresh funny roast from messages pool when no single override exists
    if (!override.message && Array.isArray(baseGift.messages) && baseGift.messages.length > 0) {
      if (!state.realityMessageCache[baseGift.id]) {
        const pick = Math.floor(Math.random() * baseGift.messages.length);
        state.realityMessageCache[baseGift.id] = baseGift.messages[pick];
      }
      message = state.realityMessageCache[baseGift.id];
    }

    const perks = Array.isArray(override.perks)
      ? override.perks
      : Array.isArray(baseGift.perks)
        ? baseGift.perks
        : [];

    return {
      ...baseGift,
      title: override.title || baseGift.title,
      tag: override.tag || baseGift.tag,
      message,
      perks
    };
  }

  function renderGifts(friend) {
    dom.giftsGrid.innerHTML = "";
    state.openedGifts = new Set();
    state.realityMessageCache = {};

    const gifts = Array.isArray(window.VIRTUAL_GIFTS) ? window.VIRTUAL_GIFTS : [];
    gifts.forEach((baseGift) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "gift-card";
      card.setAttribute("role", "listitem");
      card.style.setProperty("--gift-accent", baseGift.accent || "#e8c477");
      card.setAttribute("aria-label", `Open ${baseGift.title}`);

      card.innerHTML = `
        <span class="gift-card__badge">Opened ✦</span>
        <span class="gift-box" aria-hidden="true">
          <span class="gift-box__bow"></span>
          <span class="gift-box__lid"></span>
          <span class="gift-box__body"></span>
        </span>
        <span class="gift-card__kicker"></span>
        <span class="gift-card__title"></span>
        <span class="gift-card__cta">Tap to unwrap</span>
      `;

      card.querySelector(".gift-card__kicker").textContent = baseGift.shortLabel || "Gift";
      card.querySelector(".gift-card__title").textContent = baseGift.title;

      card.addEventListener("click", () => openGift(baseGift, card, friend));
      dom.giftsGrid.appendChild(card);
    });
  }

  function openGift(baseGift, cardEl, friend) {
    const gift = resolveGiftData(baseGift, friend);
    const boxEl = cardEl.querySelector(".gift-box");

    // Animate box lid popping + sparkle burst
    const boxRect = boxEl.getBoundingClientRect();
    galaxy.emitSparkles(boxRect.left + boxRect.width / 2, boxRect.top + boxRect.height * 0.35, 32);

    boxEl.classList.add("is-popping");
    state.openedGifts.add(baseGift.id);

    setTimeout(() => {
      cardEl.classList.add("is-opened");
      cardEl.querySelector(".gift-card__cta").textContent = "Open again";
      boxEl.classList.remove("is-popping");

      state.lastFocusedElement = cardEl;
      dom.giftModalPanel.style.setProperty("--modal-accent", gift.accent || "#e8c477");
      dom.giftModalTag.textContent = gift.tag || "Virtual Gift";
      dom.giftModalTitle.textContent = gift.title;
      dom.giftModalMessage.textContent = gift.message;

      if (gift.perks.length > 0) {
        dom.giftModalPerks.innerHTML = "";
        gift.perks.forEach((perk) => {
          const li = document.createElement("li");
          li.textContent = perk;
          dom.giftModalPerks.appendChild(li);
        });
        dom.giftModalPerks.hidden = false;
      } else {
        dom.giftModalPerks.hidden = true;
      }

      dom.giftModal.hidden = false;
      document.body.style.overflow = "hidden";
      dom.giftModalClose.focus();
      announce(`Opened ${gift.title}`);
    }, isReducedMotion() ? 40 : 280);
  }

  function closeGiftModal() {
    if (dom.giftModal.hidden) return;
    dom.giftModal.hidden = true;
    document.body.style.overflow = "";
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Memory Section (Polaroid Gallery + Graceful Empty Hide + Lightbox)
  // --------------------------------------------------------------------------
  function testImageLoad(src) {
    return new Promise((resolve) => {
      if (!src || typeof src !== "string" || !src.trim()) {
        resolve(false);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }

  async function prepareMemories(friend) {
    const raw = Array.isArray(friend.memories) ? friend.memories : [];
    if (raw.length === 0) {
      state.validMemories = [];
      dom.polaroidGrid.innerHTML = "";
      return;
    }

    const checks = await Promise.all(raw.map((item) => testImageLoad(item?.src)));
    state.validMemories = raw.filter((_, idx) => checks[idx]);
    renderPolaroids();
  }

  function renderPolaroids() {
    dom.polaroidGrid.innerHTML = "";

    state.validMemories.forEach((memory, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "polaroid-card";
      btn.setAttribute("role", "listitem");
      btn.setAttribute("aria-label", `View memory photo: ${memory.caption || memory.alt || `Photo ${index + 1}`}`);

      btn.innerHTML = `
        <span class="polaroid-card__frame">
          <img class="polaroid-card__img" src="" alt="" loading="lazy">
        </span>
        <span class="polaroid-card__caption"></span>
        ${memory.date ? `<span class="polaroid-card__date"></span>` : ""}
      `;

      const img = btn.querySelector(".polaroid-card__img");
      img.src = memory.src;
      img.alt = memory.alt || memory.caption || "Shared memory photo";
      btn.querySelector(".polaroid-card__caption").textContent = memory.caption || "";
      const dateEl = btn.querySelector(".polaroid-card__date");
      if (dateEl) dateEl.textContent = memory.date;

      btn.addEventListener("click", () => openLightbox(index));
      dom.polaroidGrid.appendChild(btn);
    });
  }

  function openLightbox(index) {
    if (state.validMemories.length === 0) return;
    state.lastFocusedElement = document.activeElement;
    state.lightboxIndex = index;
    updateLightboxSlide();
    dom.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    dom.lightboxClose.focus();
  }

  function updateLightboxSlide() {
    const item = state.validMemories[state.lightboxIndex];
    if (!item) return;

    dom.lightboxImg.src = item.src;
    dom.lightboxImg.alt = item.alt || item.caption || "Shared memory photo";
    dom.lightboxCaption.textContent = item.caption || "";
    dom.lightboxDate.textContent = item.date || "";

    const multiple = state.validMemories.length > 1;
    dom.lightboxPrev.hidden = !multiple;
    dom.lightboxNext.hidden = !multiple;
  }

  function stepLightbox(delta) {
    if (state.validMemories.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + delta + state.validMemories.length) % state.validMemories.length;
    updateLightboxSlide();
  }

  function closeLightbox() {
    if (dom.lightbox.hidden) return;
    dom.lightbox.hidden = true;
    document.body.style.overflow = "";
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  // --------------------------------------------------------------------------
  // Navigation Handlers
  // --------------------------------------------------------------------------
  function goBack() {
    if (!dom.giftModal.hidden) {
      closeGiftModal();
      return;
    }
    if (!dom.lightbox.hidden) {
      closeLightbox();
      return;
    }

    const view = state.currentView;
    if (view === "friends") switchView("welcome");
    else if (view === "letter") switchView("friends");
    else if (view === "wish") switchView(state.selectedFriend ? "letter" : "friends");
    else if (view === "gifts") switchView("wish");
    else if (view === "memories") switchView("gifts");
    else if (view === "finale") {
      switchView(state.validMemories.length > 0 ? "memories" : "gifts");
    }
  }

  function replayExperience() {
    closeGiftModal();
    clearScheduledShowers();
    state.selectedFriend = null;
    state.validMemories = [];
    state.envelopeOpened = false;
    state.openedGifts = new Set();
    state.realityMessageCache = {};
    cancelTypewriter();
    switchView("welcome");
  }

  // --------------------------------------------------------------------------
  // Event Binding
  // --------------------------------------------------------------------------
  function bindEvents() {
    dom.btnMusic.addEventListener("click", () => music.toggle());
    dom.btnBack.addEventListener("click", goBack);
    dom.btnHome.addEventListener("click", () => switchView("welcome"));

    dom.btnEnter.addEventListener("click", (e) => {
      const rect = dom.btnEnter.getBoundingClientRect();
      galaxy.emitSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 24);
      switchView("friends");
    });

    dom.envelopeTrigger.addEventListener("click", openEnvelope);
    dom.btnSkipTypewriter.addEventListener("click", finishLetterInstantly);
    dom.btnLetterContinue.addEventListener("click", () => switchView("wish"));

    dom.btnAnotherWish.addEventListener("click", (e) => showNextWish(e));
    dom.btnWishBack.addEventListener("click", goBack);

    dom.btnSparkle.addEventListener("click", (e) => {
      const rect = dom.btnSparkle.getBoundingClientRect();
      galaxy.emitSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top, 38);
      galaxy.spawnShootingStar({ gold: true });
    });

    // Subtle tap-for-sparkles on the wish card surface
    dom.wishCard.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      galaxy.emitSparkles(e.clientX, e.clientY, 18);
    });

    dom.btnWishContinue.addEventListener("click", () => switchView("gifts"));

    dom.btnGiftsBack.addEventListener("click", () => switchView("wish"));
    dom.btnGiftsContinue.addEventListener("click", () => {
      switchView(state.validMemories.length > 0 ? "memories" : "finale");
    });

    dom.btnMemoriesContinue.addEventListener("click", () => switchView("finale"));

    // Virtual Gift Modal events
    dom.giftModalClose.addEventListener("click", closeGiftModal);
    dom.giftModalBack.addEventListener("click", closeGiftModal);
    dom.giftModal.addEventListener("click", (e) => {
      if (e.target.dataset.closeGift === "true") {
        closeGiftModal();
      }
    });

    dom.btnWishShower.addEventListener("click", (e) => {
      const rect = dom.btnWishShower.getBoundingClientRect();
      galaxy.emitSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top, 30);
      galaxy.launchMeteorShower(8);
    });

    dom.btnReplay.addEventListener("click", replayExperience);
    dom.btnChangeFriend.addEventListener("click", () => switchView("friends"));

    // Lightbox events
    dom.lightboxClose.addEventListener("click", closeLightbox);
    dom.lightboxPrev.addEventListener("click", () => stepLightbox(-1));
    dom.lightboxNext.addEventListener("click", () => stepLightbox(1));
    dom.lightbox.addEventListener("click", (e) => {
      if (e.target.dataset.closeLightbox === "true") {
        closeLightbox();
      }
    });

    // Global keyboard accessibility
    window.addEventListener("keydown", (e) => {
      if (!dom.giftModal.hidden) {
        if (e.key === "Escape") closeGiftModal();
        return;
      }
      if (!dom.lightbox.hidden) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") stepLightbox(-1);
        else if (e.key === "ArrowRight") stepLightbox(1);
        return;
      }

      if (e.key === "Escape" && state.currentView !== "welcome") {
        goBack();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Bootstrap & Loading Screen
  // --------------------------------------------------------------------------
  function init() {
    // Apply config strings
    if (CONFIG.welcomeSubtitle) {
      dom.welcomeSubtitle.textContent = CONFIG.welcomeSubtitle;
    }
    if (CONFIG.toYear) {
      dom.welcomeEdition.textContent = `New Year Edition • ${CONFIG.toYear}`;
    }

    galaxy.init();
    renderFriendCards();
    bindEvents();
    updateHud("welcome");

    // Dismiss loading screen smoothly once fonts are ready (or after a short cap)
    const minWait = new Promise((resolve) => setTimeout(resolve, isReducedMotion() ? 180 : 950));
    const fontsReady = document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1800))])
      : Promise.resolve();

    Promise.all([minWait, fontsReady]).then(() => {
      dom.loader.classList.add("is-done");
      setTimeout(() => {
        dom.loader.hidden = true;
      }, 900);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
