/* ============================================================================
   Thasnim & Nadharshah — Parisian Porcelain Lace Wedding Invitation
   - Embossed French lace double-door opening (cameo clasp slides with left door)
   - Background music playback (assets/Halcyon.mp3) from start with loop
   - Left-swipe flowy paged card deck (8 pages matching reference video sequence)
   - Pair of very small realistic butterflies flying & coming close on click
   - Tiny crystalline dew drops & champagne micro-pearls drifting downward
   - Live IST countdown to Sunday, 17th January 2027, 11:00 AM
   - Inline RSVP form with stepper, localStorage, WhatsApp (+91 79943 48170) & .ics
   ============================================================================ */

(() => {
  "use strict";

  const WEDDING = {
    bride: "Thasnim",
    groom: "Nadharshah",
    // Sunday, 17th January 2027 at 11:00 AM IST (Asia/Kolkata, +05:30)
    dateISO: "2027-01-17T11:00:00+05:30",
    endISO: "2027-01-17T14:30:00+05:30",
    venueName: "Bahadur Convention Center",
    venueAddress: "Kara - Kothaparambu Road, Kara, Kodungallur, Thrissur, Kerala 680671",
    mapsUrl: "https://maps.app.goo.gl/vEfXzn72yj57bKBm7",
    whatsappNumber: "917994348170",
    storageKey: "tn_wedding_rsvp_2027",
  };

  // DOM References
  const body = document.body;
  const inviteShell = document.getElementById("inviteShell");
  const doorStage = document.getElementById("doorStage");
  const openInviteBtn = document.getElementById("openInviteBtn");
  const coverHint = document.getElementById("coverHint");
  const inviteDeck = document.getElementById("inviteDeck");
  const deckViewport = document.getElementById("deckViewport");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const bgMusic = document.getElementById("bgMusic");
  const replayDoorBtn = document.getElementById("replayDoorBtn");

  // Layers
  const dewdropsLayer = document.getElementById("dewdropsLayer");
  const motesLayer = document.getElementById("motesLayer");
  const butterfliesLayer = document.getElementById("butterfliesLayer");
  const burstCanvas = document.getElementById("burstCanvas");
  const heroButterfliesLayer = document.getElementById("heroButterfliesLayer");
  const brideNameEl = document.getElementById("brideName");
  const groomNameEl = document.getElementById("groomName");
  const heroDateTextEl = document.getElementById("heroDateText");
  const tapSparkleLayer = document.getElementById("tapSparkleLayer");

  // Deck Navigation
  const pages = Array.from(document.querySelectorAll(".card-page"));
  const navDots = Array.from(document.querySelectorAll(".nav-dot"));
  const swipeHintBtn = document.getElementById("swipeHintBtn");
  const chevUp = swipeHintBtn ? swipeHintBtn.querySelector(".swipe-chev-up") : null;
  const chevDown = swipeHintBtn ? swipeHintBtn.querySelector(".swipe-chev-down") : null;

  // Countdown refs
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const cdReached = document.getElementById("cdReached");

  // Schedule moving rose bud refs
  const schedTimeline = document.getElementById("schedTimeline");
  const schedRose = document.getElementById("schedRose");
  const schedRows = schedTimeline ? Array.from(schedTimeline.querySelectorAll(".sched-row")) : [];

  // Inline RSVP refs
  const rsvpForm = document.getElementById("rsvpForm");
  const rsvpFormWrap = document.getElementById("rsvpFormWrap");
  const rsvpSuccessWrap = document.getElementById("rsvpSuccessWrap");
  const guestCountField = document.getElementById("guestCountField");
  const guestCountInput = document.getElementById("guestCount");
  const guestCountDisplay = document.getElementById("guestCountDisplay");
  const guestMinusBtn = document.getElementById("guestMinusBtn");
  const guestPlusBtn = document.getElementById("guestPlusBtn");
  const formError = document.getElementById("formError");
  const successSummary = document.getElementById("successSummary");
  const whatsappShareBtn = document.getElementById("whatsappShareBtn");
  const editRsvpBtn = document.getElementById("editRsvpBtn");
  const downloadIcsBtn = document.getElementById("downloadIcsBtn");

  /* -------------------------------------------------------------------------
     1. Background Music (assets/Halcyon.mp3) — Plays from Start & Loops
     ------------------------------------------------------------------------- */
  const TARGET_VOLUME = 0.85;
  let isMusicPlaying = false;
  let hasStartedMusic = false;
  let userMuted = false;

  if (bgMusic) {
    bgMusic.loop = true;
    bgMusic.volume = TARGET_VOLUME;
    bgMusic.addEventListener("play", () => {
      isMusicPlaying = true;
      updateAudioButton();
    });
    bgMusic.addEventListener("pause", () => {
      isMusicPlaying = false;
      updateAudioButton();
    });
  }

  function updateAudioButton() {
    if (!audioToggleBtn) return;
    audioToggleBtn.setAttribute("aria-pressed", String(isMusicPlaying));
    audioToggleBtn.setAttribute(
      "aria-label",
      isMusicPlaying ? "Pause background music" : "Play background music"
    );
  }

  function startMusic({ fromGesture = false, restart = false } = {}) {
    if (!bgMusic) return;
    if (userMuted && !fromGesture) return;

    if (restart || (!hasStartedMusic && bgMusic.paused)) {
      try {
        bgMusic.currentTime = 0;
      } catch {
        // Ignore if metadata is not loaded yet; browser starts at 0 by default
      }
    }

    if (!bgMusic.paused && !restart) return;

    bgMusic.volume = TARGET_VOLUME;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          hasStartedMusic = true;
          isMusicPlaying = true;
          updateAudioButton();
          removeAutoplayUnlockListeners();
        })
        .catch(() => {
          isMusicPlaying = false;
          updateAudioButton();
        });
    } else {
      hasStartedMusic = true;
      isMusicPlaying = !bgMusic.paused;
      updateAudioButton();
      removeAutoplayUnlockListeners();
    }
  }

  function pauseMusic(byUser = false) {
    if (byUser) userMuted = true;
    if (!bgMusic) return;
    bgMusic.pause();
    isMusicPlaying = false;
    updateAudioButton();
  }

  function handleFirstGesture(e) {
    if (userMuted || isMusicPlaying) {
      removeAutoplayUnlockListeners();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("#audioToggleBtn")) {
      return;
    }
    startMusic({ fromGesture: true });
  }

  function removeAutoplayUnlockListeners() {
    document.removeEventListener("pointerdown", handleFirstGesture, true);
    document.removeEventListener("keydown", handleFirstGesture, true);
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener("click", () => {
      if (isMusicPlaying || (bgMusic && !bgMusic.paused)) {
        pauseMusic(true);
      } else {
        userMuted = false;
        startMusic({ fromGesture: true });
      }
    });
  }

  // Attempt to start playing immediately from the beginning; fall back to first interaction if blocked
  document.addEventListener("pointerdown", handleFirstGesture, true);
  document.addEventListener("keydown", handleFirstGesture, true);
  updateAudioButton();
  startMusic({ restart: true });

  /* -------------------------------------------------------------------------
     2. Pair of Very Small Realistic Butterflies Flying & Coming Close
     ------------------------------------------------------------------------- */
  function createRealisticButterflyEl(variant, sizePx, flapSec) {
    const el = document.createElement("div");
    el.className = "butterfly-actor";
    el.style.setProperty("--bf-size", `${sizePx}px`);
    el.style.setProperty("--flap-dur", `${flapSec}s`);

    const gradId = `bfWing_${variant}_${Math.random().toString(36).slice(2, 7)}`;
    // Harmonized champagne-ivory & warm rose-bronze wings
    const c1 = variant === 0 ? "#fffaf3" : "#fbf0e8";
    const c2 = variant === 0 ? "#e4c4a6" : "#d7b09d";
    const c3 = variant === 0 ? "#9e7459" : "#875c4a";
    const edge = variant === 0 ? "#5a3f30" : "#4d3328";

    el.innerHTML = `
      <svg class="butterfly-svg" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <radialGradient id="${gradId}" cx="45%" cy="42%" r="65%">
            <stop offset="0%" stop-color="${c1}" stop-opacity="0.96" />
            <stop offset="56%" stop-color="${c2}" stop-opacity="0.92" />
            <stop offset="88%" stop-color="${c3}" stop-opacity="0.94" />
            <stop offset="100%" stop-color="${edge}" stop-opacity="0.95" />
          </radialGradient>
        </defs>
        <g class="bf-wing-left">
          <path d="M49 46 C36 22, 10 12, 8 30 C6 45, 22 52, 46 53 Z" fill="url(#${gradId})" stroke="${edge}" stroke-width="1.2" />
          <path d="M48 54 C28 52, 14 62, 18 76 C22 87, 38 82, 48 64 Z" fill="url(#${gradId})" stroke="${edge}" stroke-width="1.1" />
          <path d="M47 47 C34 34, 21 26, 13 27 M46 49 C32 42, 20 39, 12 40 M47 56 C33 62, 25 69, 21 75" stroke="${edge}" stroke-width="0.9" stroke-opacity="0.52" fill="none" />
          <circle cx="15" cy="28" r="1.8" fill="#fffaf3" opacity="0.82" />
          <circle cx="21" cy="23" r="1.3" fill="#fffaf3" opacity="0.72" />
          <circle cx="24" cy="74" r="1.4" fill="#fffaf3" opacity="0.72" />
        </g>
        <g class="bf-wing-right">
          <path d="M51 46 C64 22, 90 12, 92 30 C94 45, 78 52, 54 53 Z" fill="url(#${gradId})" stroke="${edge}" stroke-width="1.2" />
          <path d="M52 54 C72 52, 86 62, 82 76 C78 87, 62 82, 52 64 Z" fill="url(#${gradId})" stroke="${edge}" stroke-width="1.1" />
          <path d="M53 47 C66 34, 79 26, 87 27 M54 49 C68 42, 80 39, 88 40 M53 56 C67 62, 75 69, 79 75" stroke="${edge}" stroke-width="0.9" stroke-opacity="0.52" fill="none" />
          <circle cx="85" cy="28" r="1.8" fill="#fffaf3" opacity="0.82" />
          <circle cx="79" cy="23" r="1.3" fill="#fffaf3" opacity="0.72" />
          <circle cx="76" cy="74" r="1.4" fill="#fffaf3" opacity="0.72" />
        </g>
        <ellipse cx="50" cy="54" rx="2.6" ry="15" fill="${edge}" />
        <circle cx="50" cy="39" r="2.7" fill="${edge}" />
        <path d="M48.5 37 C44 29, 39 24, 36 22 M51.5 37 C56 29, 61 24, 64 22" stroke="${edge}" stroke-width="1.1" stroke-linecap="round" fill="none" />
        <circle cx="36" cy="22" r="1.1" fill="${edge}" />
        <circle cx="64" cy="22" r="1.1" fill="${edge}" />
      </svg>
    `;
    return el;
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    return {
      x: uu * u * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + tt * t * p3.x,
      y: uu * u * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + tt * t * p3.y,
    };
  }

  let lastButterflySpawn = 0;

  function pickExitPoint(zone, w, h) {
    const pad = 28;
    const rand = (min, max) => min + Math.random() * (max - min);
    switch (zone) {
      case "top-left":
        return { x: rand(-pad, w * 0.28), y: -36 };
      case "top-right":
        return { x: rand(w * 0.72, w + pad), y: -36 };
      case "mid-left":
        return { x: -36, y: rand(h * 0.14, h * 0.56) };
      case "mid-right":
        return { x: w + 36, y: rand(h * 0.14, h * 0.56) };
      case "low-left":
        return { x: -36, y: rand(h * 0.62, h * 0.92) };
      case "low-right":
        return { x: w + 36, y: rand(h * 0.62, h * 0.92) };
      case "top-center-l":
        return { x: rand(w * 0.16, w * 0.44), y: -36 };
      case "top-center-r":
      default:
        return { x: rand(w * 0.56, w * 0.84), y: -36 };
    }
  }

  function pickDistinctExits(w, h) {
    const leftZones = ["top-left", "mid-left", "low-left", "top-center-l"];
    const rightZones = ["top-right", "mid-right", "low-right", "top-center-r"];
    const z1 = leftZones[Math.floor(Math.random() * leftZones.length)];
    const z2 = rightZones[Math.floor(Math.random() * rightZones.length)];
    // Randomly swap so both butterflies vary which side they scatter toward
    const swap = Math.random() < 0.5;
    return [
      pickExitPoint(swap ? z2 : z1, w, h),
      pickExitPoint(swap ? z1 : z2, w, h),
    ];
  }

  function spawnButterflyPair(origin, options = {}) {
    if (!butterfliesLayer || !inviteShell) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nowMs = performance.now();
    const minCooldown = options.cooldownMs || 0;
    if (minCooldown > 0 && nowMs - lastButterflySpawn < minCooldown) return;
    lastButterflySpawn = nowMs;

    const shellRect = inviteShell.getBoundingClientRect();
    const w = shellRect.width;
    const h = shellRect.height;

    let meetX = w * (0.4 + Math.random() * 0.2);
    let meetY = h * (0.38 + Math.random() * 0.18);
    let isPointTarget = false;

    if (origin && typeof origin.getBoundingClientRect === "function") {
      const br = origin.getBoundingClientRect();
      const ox = Math.max(40, Math.min(w - 40, br.left + br.width / 2 - shellRect.left));
      const oy = Math.max(80, Math.min(h - 40, br.top + br.height / 2 - shellRect.top));
      meetX = ox + (Math.random() - 0.5) * 32;
      meetY = Math.max(h * 0.24, Math.min(h * 0.62, oy - h * 0.24));
    } else if (origin && typeof origin.clientX === "number" && typeof origin.clientY === "number") {
      isPointTarget = true;
      const offsetY = origin.isTouch ? -36 : 0;
      meetX = Math.max(36, Math.min(w - 36, origin.clientX - shellRect.left));
      meetY = Math.max(48, Math.min(h - 48, origin.clientY - shellRect.top + offsetY));
    }

    const jitter = (Math.random() - 0.5) * 48;

    const bfLeft = createRealisticButterflyEl(0, 25, 0.14);
    const bfRight = createRealisticButterflyEl(1, 23, 0.16);
    const lwLeft = bfLeft.querySelector(".bf-wing-left");
    const rwLeft = bfLeft.querySelector(".bf-wing-right");
    const lwRight = bfRight.querySelector(".bf-wing-left");
    const rwRight = bfRight.querySelector(".bf-wing-right");
    butterfliesLayer.appendChild(bfLeft);
    butterfliesLayer.appendChild(bfRight);

    // Approach from two distinct outer edges toward the touch/scroll spot
    const [startA, startB] = pickDistinctExits(w, h);
    const [exitA, exitB] = pickDistinctExits(w, h);

    const lApproach = [
      startA,
      {
        x: (startA.x + meetX) * 0.5 + (startA.x < w * 0.5 ? -36 : 36),
        y: Math.max(20, Math.min(h - 20, (startA.y + meetY) * 0.5 + jitter)),
      },
      { x: meetX - 38 + jitter * 0.35, y: meetY + (Math.random() - 0.5) * 58 },
      { x: meetX - 10, y: meetY },
    ];
    const rApproach = [
      startB,
      {
        x: (startB.x + meetX) * 0.5 + (startB.x < w * 0.5 ? -36 : 36),
        y: Math.max(20, Math.min(h - 20, (startB.y + meetY) * 0.5 - jitter)),
      },
      { x: meetX + 38 - jitter * 0.35, y: meetY + (Math.random() - 0.5) * 58 },
      { x: meetX + 10, y: meetY + 2 },
    ];

    // Depart in wide sweeping arcs toward different parts of the screen
    const lDepart = [
      { x: meetX - 10, y: meetY },
      {
        x: Math.max(16, Math.min(w - 16, meetX + (exitA.x - meetX) * 0.35 + (Math.random() - 0.5) * 90)),
        y: Math.max(24, Math.min(h - 24, meetY + (exitA.y - meetY) * 0.3 + (Math.random() - 0.5) * 90)),
      },
      {
        x: meetX + (exitA.x - meetX) * 0.72 + (Math.random() - 0.5) * 70,
        y: meetY + (exitA.y - meetY) * 0.72 + (Math.random() - 0.5) * 70,
      },
      exitA,
    ];
    const rDepart = [
      { x: meetX + 10, y: meetY + 2 },
      {
        x: Math.max(16, Math.min(w - 16, meetX + (exitB.x - meetX) * 0.35 + (Math.random() - 0.5) * 90)),
        y: Math.max(24, Math.min(h - 24, meetY + (exitB.y - meetY) * 0.3 + (Math.random() - 0.5) * 90)),
      },
      {
        x: meetX + (exitB.x - meetX) * 0.72 + (Math.random() - 0.5) * 70,
        y: meetY + (exitB.y - meetY) * 0.72 + (Math.random() - 0.5) * 70,
      },
      exitB,
    ];

    const duration = isPointTarget ? 4000 : 4300;
    const startTime = performance.now();
    let lastTrail = 0;

    function dropTrail(x, y) {
      const dot = document.createElement("span");
      dot.className = "bf-trail-dot";
      dot.style.left = `${x.toFixed(1)}px`;
      dot.style.top = `${y.toFixed(1)}px`;
      butterfliesLayer.appendChild(dot);
      window.setTimeout(() => dot.remove(), 920);
    }

    function applyWingAngle(lw, rw, phase, glideFactor) {
      // Smooth natural flap alternating with brief soaring glide
      const raw = Math.sin(phase);
      const scaleX = 0.22 + (0.78 * (raw * 0.5 + 0.5)) * (0.68 + 0.32 * glideFactor);
      const tilt = raw * 7;
      lw.style.transform = `scaleX(${scaleX.toFixed(3)}) rotate(${(-tilt).toFixed(1)}deg)`;
      rw.style.transform = `scaleX(${scaleX.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`;
    }

    function positionButterfly(el, x, y, prevX, prevY, prevAngle, opacity, scale, bob) {
      const dx = x - prevX;
      const dy = y - prevY;
      let angle = prevAngle;
      if (dx * dx + dy * dy > 0.08) {
        const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        const delta = ((targetAngle - prevAngle + 540) % 360) - 180;
        angle = prevAngle + delta * 0.22;
      }
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + bob).toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      return angle;
    }

    let prevL = lApproach[0];
    let prevR = rApproach[0];
    let angleL = (Math.atan2(meetY - prevL.y, meetX - prevL.x) * 180) / Math.PI + 90;
    let angleR = (Math.atan2(meetY - prevR.y, meetX - prevR.x) * 180) / Math.PI + 90;
    let wingPhaseL = 0;
    let wingPhaseR = 1.1;
    let lastNow = startTime;

    function step(now) {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const p = Math.min(1, (now - startTime) / duration);
      let posL;
      let posR;
      let opacity = 1;
      let scale = 1;
      let wingSpeed = 24;
      let glideFactor = 1;

      if (p < 0.36) {
        // Phase 1: Flutter in from outer edges right to the touch/scroll point
        const t = p / 0.36;
        const ease = 1 - Math.pow(1 - t, 2.05);
        posL = cubicBezier(lApproach[0], lApproach[1], lApproach[2], lApproach[3], ease);
        posR = cubicBezier(rApproach[0], rApproach[1], rApproach[2], rApproach[3], ease);
        posL.x += Math.sin(t * Math.PI * 4.2) * 8;
        posL.y += Math.cos(t * Math.PI * 4.8) * 5;
        posR.x += Math.cos(t * Math.PI * 3.9) * 8;
        posR.y += Math.sin(t * Math.PI * 4.6) * 5;
        opacity = Math.min(1, t * 4.2);
        scale = 0.84 + ease * 0.22;
        wingSpeed = t > 0.55 && t < 0.72 ? 10 : 28;
        glideFactor = t > 0.55 && t < 0.72 ? 0.55 : 1;
      } else if (p < 0.6) {
        // Phase 2: Playful swirl coming close together right at the touch/scroll spot
        const t = (p - 0.36) / 0.24;
        const fig = t * Math.PI * 2.2;
        const proximity = 14 - Math.sin(t * Math.PI) * 9.5;
        const swayX = Math.sin(fig * 0.5) * 14;
        const liftY = -t * 10;
        posL = {
          x: meetX + swayX - proximity + Math.sin(fig) * 5,
          y: meetY + liftY + Math.sin(fig * 2) * 7,
        };
        posR = {
          x: meetX + swayX + proximity - Math.sin(fig) * 5,
          y: meetY + liftY + Math.sin(fig * 2 + Math.PI) * 7,
        };
        scale = 1.06 + Math.sin(t * Math.PI) * 0.1;
        wingSpeed = 30 + Math.sin(t * Math.PI * 3) * 8;
        if (now - lastTrail > 120) {
          dropTrail((posL.x + posR.x) / 2, (posL.y + posR.y) / 2);
          lastTrail = now;
        }
      } else {
        // Phase 3: Scatter & glide out to different parts of the screen
        const t = (p - 0.6) / 0.4;
        const ease = t * t * (3 - 2 * t);
        posL = cubicBezier(lDepart[0], lDepart[1], lDepart[2], lDepart[3], ease);
        posR = cubicBezier(rDepart[0], rDepart[1], rDepart[2], rDepart[3], ease);
        posL.x += Math.sin(t * Math.PI * 3.8) * 7;
        posL.y += Math.cos(t * Math.PI * 3.4) * 5;
        posR.x -= Math.cos(t * Math.PI * 3.6) * 7;
        posR.y += Math.sin(t * Math.PI * 3.2) * 5;
        opacity = Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.45) / 0.55), 1.4));
        scale = 1.06 - t * 0.22;
        wingSpeed = 24;
      }

      wingPhaseL += dt * wingSpeed;
      wingPhaseR += dt * (wingSpeed * 0.94);

      const bobL = Math.sin(wingPhaseL) * 2.2;
      const bobR = Math.sin(wingPhaseR) * 2.2;

      applyWingAngle(lwLeft, rwLeft, wingPhaseL, glideFactor);
      applyWingAngle(lwRight, rwRight, wingPhaseR, glideFactor);

      angleL = positionButterfly(bfLeft, posL.x, posL.y, prevL.x, prevL.y, angleL, opacity, scale, bobL);
      angleR = positionButterfly(bfRight, posR.x, posR.y, prevR.x, prevR.y, angleR, opacity, scale, bobR);

      prevL = posL;
      prevR = posR;

      if (p < 1) {
        window.requestAnimationFrame(step);
      } else {
        bfLeft.remove();
        bfRight.remove();
      }
    }

    window.requestAnimationFrame(step);
  }

  /* -------------------------------------------------------------------------
     2b. Envelope Opening Burst — 150 Colorful Butterflies (Cover Tap Only)
     ------------------------------------------------------------------------- */
  const BURST_PALETTES = [
    ["#fff5f8", "#f6a6c1", "#d45d87", "#7d2d4a"], // blush rose pink
    ["#fff6f0", "#fab898", "#df744f", "#7d3621"], // coral peach
    ["#fffcf0", "#f7d97e", "#cf9d2d", "#6e5010"], // warm gold
    ["#f6f3ff", "#c5b0f5", "#8668c9", "#463278"], // soft lavender
    ["#f0f9ff", "#96d2f7", "#4892c9", "#205075"], // sky blue
    ["#f2f5ff", "#a9b8f5", "#6176c9", "#303d75"], // periwinkle
    ["#f0fbf6", "#9be0c1", "#4ca882", "#225c44"], // mint sage
    ["#fdf2f4", "#e3a7b4", "#b5697b", "#66323f"], // dusty rose
    ["#fbf2ff", "#e0acf2", "#a960c4", "#592b6b"], // lilac
    ["#fffdf0", "#f5e393", "#c9ad40", "#69581a"], // butter yellow
    ["#f0fcfc", "#8de0e0", "#3da3a3", "#1b5454"], // turquoise aqua
    ["#fff5ed", "#f5be8f", "#cc8145", "#6b3e1b"], // soft apricot
    ["#fef2f7", "#ec9cc2", "#c44d87", "#6e2147"], // berry rose
    ["#fffaf3", "#e8c8a9", "#b0845f", "#5e412c"], // champagne ivory
  ];

  let burstRafId = null;
  let burstSpriteCache = null;

  function clearEnvelopeBurst() {
    if (burstRafId !== null) {
      window.cancelAnimationFrame(burstRafId);
      burstRafId = null;
    }
    if (burstCanvas) {
      const ctx = burstCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    }
  }

  // Pre-render each colorful natural butterfly half-wing & body once on offscreen canvases
  // so 150 flapping butterflies animate at locked 60–120 FPS with zero GPU/DOM stall.
  function createWingSprite(palette, sideSign) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 112;
    const ctx = c.getContext("2d");
    const [c1, c2, c3, edge] = palette;

    // Left wing (sideSign < 0): map viewBox x=60 -> sprite x=62
    // Right wing (sideSign > 0): mirror horizontally so viewBox x=60 -> sprite x=2
    if (sideSign < 0) {
      ctx.translate(2, 0);
    } else {
      ctx.translate(64, 0);
      ctx.scale(-1, 1);
      ctx.translate(2, 0);
    }

    const grad = ctx.createRadialGradient(38, 42, 4, 34, 48, 56);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.46, c2);
    grad.addColorStop(0.84, c3);
    grad.addColorStop(1, edge);

    // Forewing
    ctx.beginPath();
    ctx.moveTo(58, 50);
    ctx.bezierCurveTo(50, 32, 34, 15, 16, 14);
    ctx.bezierCurveTo(6, 13, 3, 22, 6, 32);
    ctx.bezierCurveTo(8, 40, 14, 48, 26, 54);
    ctx.bezierCurveTo(36, 59, 49, 58, 57, 56);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Hindwing
    ctx.beginPath();
    ctx.moveTo(57, 58);
    ctx.bezierCurveTo(42, 57, 24, 62, 18, 73);
    ctx.bezierCurveTo(14, 81, 18, 90, 26, 93);
    ctx.bezierCurveTo(33, 95, 41, 91, 47, 84);
    ctx.bezierCurveTo(52, 78, 56, 70, 57, 62);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Delicate wing veins
    ctx.strokeStyle = edge;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.05;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(56, 51); ctx.bezierCurveTo(44, 37, 29, 24, 12, 20);
    ctx.moveTo(55, 53); ctx.bezierCurveTo(40, 44, 24, 38, 9, 36);
    ctx.moveTo(54, 55); ctx.bezierCurveTo(41, 51, 29, 49, 17, 48);
    ctx.moveTo(55, 60); ctx.bezierCurveTo(42, 65, 30, 71, 20, 77);
    ctx.moveTo(54, 63); ctx.bezierCurveTo(45, 73, 36, 82, 29, 90);
    ctx.stroke();

    // Pearl marginal spots
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#fffdf9";
    for (const [sx, sy, sr] of [[14, 21, 2.3], [11, 29, 1.7], [14, 39, 1.5], [22, 84, 1.9], [29, 89, 1.5]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return c;
  }

  function createBodySprite(palette) {
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 112;
    const ctx = c.getContext("2d");
    const edge = palette[3];
    ctx.translate(24 - 60, 0);

    ctx.fillStyle = edge;
    // Abdomen
    ctx.beginPath();
    ctx.ellipse(60, 69, 2.4, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Thorax
    ctx.beginPath();
    ctx.ellipse(60, 52, 3.5, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(60, 43, 3.0, 0, Math.PI * 2);
    ctx.fill();
    // Antennae
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.25;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(58.4, 40.6); ctx.bezierCurveTo(53, 31, 47, 23, 42, 19);
    ctx.moveTo(61.6, 40.6); ctx.bezierCurveTo(67, 31, 73, 23, 78, 19);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(41.4, 18.6, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(78.6, 18.6, 1.5, 0, Math.PI * 2); ctx.fill();
    return c;
  }

  function getBurstSprites() {
    if (burstSpriteCache) return burstSpriteCache;
    burstSpriteCache = BURST_PALETTES.map((palette) => ({
      left: createWingSprite(palette, -1),
      right: createWingSprite(palette, 1),
      body: createBodySprite(palette),
    }));
    return burstSpriteCache;
  }

  function buildNaturalButterflyMarkup(palette, gradId, detailed = false) {
    const [c1, c2, c3, edge] = palette;
    const veinOpacity = detailed ? "0.55" : "0.36";
    const sheenOpacity = detailed ? "0.34" : "0.22";
    return `
      <svg class="butterfly-svg" viewBox="0 0 120 112" aria-hidden="true">
        <defs>
          <radialGradient id="${gradId}" cx="44%" cy="40%" r="66%">
            <stop offset="0%" stop-color="${c1}" stop-opacity="0.96" />
            <stop offset="46%" stop-color="${c2}" stop-opacity="0.93" />
            <stop offset="82%" stop-color="${c3}" stop-opacity="0.94" />
            <stop offset="100%" stop-color="${edge}" stop-opacity="0.96" />
          </radialGradient>
        </defs>
        ${detailed ? `<ellipse cx="62" cy="61" rx="34" ry="22" fill="rgba(68,46,32,0.12)" />` : ""}
        <g class="bf-wing-left">
          <path d="M58 50 C50 32, 34 15, 16 14 C6 13, 3 22, 6 32 C8 40, 14 48, 26 54 C36 59, 49 58, 57 56 Z"
                fill="url(#${gradId})" stroke="${edge}" stroke-width="1.25" stroke-linejoin="round" />
          <path d="M57 58 C42 57, 24 62, 18 73 C14 81, 18 90, 26 93 C33 95, 41 91, 47 84 C52 78, 56 70, 57 62 Z"
                fill="url(#${gradId})" stroke="${edge}" stroke-width="1.15" stroke-linejoin="round" />
          <path d="M47 46 C36 33, 25 24, 15 20" stroke="${c1}" stroke-width="3.2" stroke-linecap="round" opacity="${sheenOpacity}" fill="none" />
          <path d="M56 51 C44 37, 29 24, 12 20 M55 53 C40 44, 24 38, 9 36 M54 55 C41 51, 29 49, 17 48 M55 60 C42 65, 30 71, 20 77 M54 63 C45 73, 36 82, 29 90"
                stroke="${edge}" stroke-width="0.95" stroke-opacity="${veinOpacity}" stroke-linecap="round" fill="none" />
          <circle cx="14" cy="21" r="2.2" fill="#fffdf9" opacity="0.88" />
          <circle cx="11" cy="29" r="1.6" fill="#fffdf9" opacity="0.8" />
          <circle cx="14" cy="39" r="1.4" fill="#fffdf9" opacity="0.72" />
          <circle cx="22" cy="84" r="1.8" fill="#fffdf9" opacity="0.78" />
          <circle cx="29" cy="89" r="1.4" fill="#fffdf9" opacity="0.72" />
          ${detailed ? `<path d="M52 49 C40 38, 28 31, 19 29" stroke="#fffdf9" stroke-width="1.1" stroke-linecap="round" opacity="0.38" fill="none" />
          <circle cx="22" cy="18" r="1.2" fill="#fffdf9" opacity="0.78" />
          <circle cx="38" cy="76" r="2.1" fill="${c1}" opacity="0.45" />` : ""}
        </g>
        <g class="bf-wing-right">
          <path d="M62 50 C70 32, 86 15, 104 14 C114 13, 117 22, 114 32 C112 40, 106 48, 94 54 C84 59, 71 58, 63 56 Z"
                fill="url(#${gradId})" stroke="${edge}" stroke-width="1.25" stroke-linejoin="round" />
          <path d="M63 58 C78 57, 96 62, 102 73 C106 81, 102 90, 94 93 C87 95, 79 91, 73 84 C68 78, 64 70, 63 62 Z"
                fill="url(#${gradId})" stroke="${edge}" stroke-width="1.15" stroke-linejoin="round" />
          <path d="M73 46 C84 33, 95 24, 105 20" stroke="${c1}" stroke-width="3.2" stroke-linecap="round" opacity="${sheenOpacity}" fill="none" />
          <path d="M64 51 C76 37, 91 24, 108 20 M65 53 C80 44, 96 38, 111 36 M66 55 C79 51, 91 49, 103 48 M65 60 C78 65, 90 71, 100 77 M66 63 C75 73, 84 82, 91 90"
                stroke="${edge}" stroke-width="0.95" stroke-opacity="${veinOpacity}" stroke-linecap="round" fill="none" />
          <circle cx="106" cy="21" r="2.2" fill="#fffdf9" opacity="0.88" />
          <circle cx="109" cy="29" r="1.6" fill="#fffdf9" opacity="0.8" />
          <circle cx="106" cy="39" r="1.4" fill="#fffdf9" opacity="0.72" />
          <circle cx="98" cy="84" r="1.8" fill="#fffdf9" opacity="0.78" />
          <circle cx="91" cy="89" r="1.4" fill="#fffdf9" opacity="0.72" />
          ${detailed ? `<path d="M68 49 C80 38, 92 31, 101 29" stroke="#fffdf9" stroke-width="1.1" stroke-linecap="round" opacity="0.38" fill="none" />
          <circle cx="98" cy="18" r="1.2" fill="#fffdf9" opacity="0.78" />
          <circle cx="82" cy="76" r="2.1" fill="${c1}" opacity="0.45" />` : ""}
        </g>
        <!-- Realistic tapered thorax, segmented abdomen, eyes & clubbed antennae -->
        <ellipse cx="60" cy="69" rx="2.3" ry="13.5" fill="${edge}" />
        <ellipse cx="60" cy="52" rx="3.4" ry="7.2" fill="${edge}" />
        <line x1="58.2" y1="65" x2="61.8" y2="65" stroke="${c2}" stroke-width="0.55" opacity="0.36" />
        <line x1="58.3" y1="70" x2="61.7" y2="70" stroke="${c2}" stroke-width="0.55" opacity="0.36" />
        <line x1="58.6" y1="75" x2="61.4" y2="75" stroke="${c2}" stroke-width="0.55" opacity="0.36" />
        <circle cx="60" cy="43" r="2.9" fill="${edge}" />
        <circle cx="57.6" cy="42.4" r="1" fill="#1e1510" />
        <circle cx="62.4" cy="42.4" r="1" fill="#1e1510" />
        <path d="M58.4 40.6 C53 31, 47 23, 42 19 M61.6 40.6 C67 31, 73 23, 78 19"
              stroke="${edge}" stroke-width="1.05" stroke-linecap="round" fill="none" />
        <ellipse cx="41.4" cy="18.6" rx="1.6" ry="1.05" transform="rotate(-38 41.4 18.6)" fill="${edge}" />
        <ellipse cx="78.6" cy="18.6" rx="1.6" ry="1.05" transform="rotate(38 78.6 18.6)" fill="${edge}" />
      </svg>
    `;
  }

  function spawnEnvelopeButterflyBurst(originEl, count = 150) {
    if (!burstCanvas || !inviteShell) return false;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

    clearEnvelopeBurst();

    const shellRect = inviteShell.getBoundingClientRect();
    const w = Math.max(1, shellRect.width);
    const h = Math.max(1, shellRect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    burstCanvas.width = Math.round(w * dpr);
    burstCanvas.height = Math.round(h * dpr);
    const ctx = burstCanvas.getContext("2d");
    if (!ctx) return false;

    const sprites = getBurstSprites();

    let originX = w * 0.5;
    let originY = h * 0.49;
    if (originEl && typeof originEl.getBoundingClientRect === "function") {
      const br = originEl.getBoundingClientRect();
      originX = Math.max(30, Math.min(w - 30, br.left + br.width / 2 - shellRect.left));
      originY = Math.max(40, Math.min(h - 40, br.top + br.height / 2 - shellRect.top));
    }

    const actors = [];
    for (let i = 0; i < count; i += 1) {
      const sprite = sprites[i % sprites.length];
      const size = 18 + Math.random() * 13; // slightly larger varied butterflies (18–31px)

      // Divide evenly to fly out & disappear across all 4 sides (top, right, bottom, left)
      const side = i % 4;
      const spread = 0.06 + Math.random() * 0.88;
      const off = 52;
      let endX;
      let endY;
      if (side === 0) {
        endX = w * spread;
        endY = -off;
      } else if (side === 1) {
        endX = w + off;
        endY = h * spread;
      } else if (side === 2) {
        endX = w * spread;
        endY = h + off;
      } else {
        endX = -off;
        endY = h * spread;
      }

      const dxAll = endX - originX;
      const dyAll = endY - originY;
      const dist = Math.hypot(dxAll, dyAll) || 1;
      const perpX = -dyAll / dist;
      const perpY = dxAll / dist;
      const curve1 = (Math.random() - 0.5) * 140;
      const curve2 = (Math.random() - 0.5) * 160;
      const baseAngle = Math.atan2(dyAll, dxAll);

      const p0 = {
        x: originX + (Math.random() - 0.5) * 34,
        y: originY + (Math.random() - 0.5) * 34,
      };
      const p1 = {
        x: originX + dxAll * 0.32 + perpX * curve1,
        y: originY + dyAll * 0.32 + perpY * curve1,
      };
      const p2 = {
        x: originX + dxAll * 0.72 + perpX * curve2,
        y: originY + dyAll * 0.72 + perpY * curve2,
      };
      const p3 = { x: endX, y: endY };

      actors.push({
        sprite,
        size,
        p0,
        p1,
        p2,
        p3,
        delay: Math.random() * 680,
        duration: 3400 + Math.random() * 1800,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 16 + Math.random() * 8,
        wobbleFreq: 2.6 + Math.random() * 2.6,
        wobbleAmp: 5 + Math.random() * 9,
        prevX: p0.x,
        prevY: p0.y,
        angle: baseAngle + Math.PI * 0.5,
      });
    }

    const startTime = performance.now();
    let lastNow = startTime;

    function tick(now) {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      let activeCount = 0;

      for (let i = 0; i < actors.length; i += 1) {
        const a = actors[i];
        const elapsed = now - startTime - a.delay;
        if (elapsed < 0) {
          activeCount += 1;
          continue;
        }
        const t = Math.min(1, elapsed / a.duration);
        if (t >= 1) continue;
        activeCount += 1;

        const ease = 1 - Math.pow(1 - t, 1.45);
        const pos = cubicBezier(a.p0, a.p1, a.p2, a.p3, ease);
        pos.x += Math.sin(t * Math.PI * a.wobbleFreq) * a.wobbleAmp;
        pos.y += Math.cos(t * Math.PI * (a.wobbleFreq * 0.9)) * (a.wobbleAmp * 0.7);

        const dx = pos.x - a.prevX;
        const dy = pos.y - a.prevY;
        if (dx * dx + dy * dy > 0.08) {
          const targetAngle = Math.atan2(dy, dx) + Math.PI * 0.5;
          let delta = targetAngle - a.angle;
          while (delta > Math.PI) delta -= Math.PI * 2;
          while (delta < -Math.PI) delta += Math.PI * 2;
          a.angle += delta * 0.25;
        }

        a.wingPhase += dt * a.wingSpeed;
        const raw = Math.sin(a.wingPhase);
        const wingScale = 0.2 + 0.8 * (raw * 0.5 + 0.5);

        const fadeIn = Math.min(1, t * 7);
        const fadeOut = t > 0.68 ? Math.max(0, 1 - Math.pow((t - 0.68) / 0.32, 1.35)) : 1;
        const unit = (a.size / 112) * (0.68 + ease * 0.44);

        ctx.save();
        ctx.globalAlpha = fadeIn * fadeOut;
        ctx.translate(pos.x, pos.y + raw * 1.6);
        ctx.rotate(a.angle);
        ctx.scale(unit, unit);

        // Left wing flapping
        ctx.save();
        ctx.scale(wingScale, 1);
        ctx.drawImage(a.sprite.left, -62, -55);
        ctx.restore();

        // Right wing flapping
        ctx.save();
        ctx.scale(wingScale, 1);
        ctx.drawImage(a.sprite.right, -2, -55);
        ctx.restore();

        // Body on top
        ctx.drawImage(a.sprite.body, -24, -55);
        ctx.restore();

        a.prevX = pos.x;
        a.prevY = pos.y;
      }

      if (activeCount > 0) {
        burstRafId = window.requestAnimationFrame(tick);
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        burstRafId = null;
      }
    }

    burstRafId = window.requestAnimationFrame(tick);
    return true;
  }

  /* -------------------------------------------------------------------------
     2c. Page 1 Realistic Butterflies:
         - 1 perches gracefully on top of Bride's name (Thasnim)
         - 1 perches gracefully on top of Groom's name (Nadharshah)
         - 1 orbits gracefully around the date (Wedding Day · 17.01.27)
     ------------------------------------------------------------------------- */
  const HERO_BF_PALETTES = {
    // Natural ivory-pearl & blush-rose butterfly for the bride's name
    bride: ["#fffdf9", "#f0d3c9", "#bd8a7d", "#5c3c34"],
    // Natural amber-champagne monarch-inspired butterfly for the groom's name
    groom: ["#fff8ec", "#e2b278", "#9f663a", "#4a2f1d"],
    // Natural airy slate-sky & pearl butterfly orbiting the wedding date
    date: ["#f7fcff", "#b3d1e6", "#648cad", "#2f475c"],
  };

  let heroBfRafId = null;
  let heroBfStartTimer = null;
  let heroBfTargets = null;

  function createHeroButterflyEl(palette, sizePx, role) {
    const el = document.createElement("div");
    el.className = `butterfly-actor hero-bf hero-bf-${role}`;
    el.style.setProperty("--bf-size", `${sizePx}px`);
    el.style.opacity = "0";
    const gradId = `bfHero_${role}_${Math.random().toString(36).slice(2, 6)}`;
    el.innerHTML = buildNaturalButterflyMarkup(palette, gradId, true);
    return el;
  }

  function measureHeroTargets() {
    if (!heroButterfliesLayer || !brideNameEl || !groomNameEl || !heroDateTextEl) return null;
    const lr = heroButterfliesLayer.getBoundingClientRect();
    if (lr.width < 10 || lr.height < 10) return null;

    const br = brideNameEl.getBoundingClientRect();
    const gr = groomNameEl.getBoundingClientRect();
    const dr = heroDateTextEl.getBoundingClientRect();

    return {
      w: lr.width,
      h: lr.height,
      bride: {
        x: br.left - lr.left + br.width * 0.80,
        y: br.top - lr.top + 4,
      },
      groom: {
        x: gr.left - lr.left + gr.width * 0.17,
        y: gr.top - lr.top + 4,
      },
      date: {
        cx: dr.left - lr.left + dr.width * 0.5,
        cy: dr.top - lr.top + dr.height * 0.5,
        rx: Math.min(Math.max(dr.width * 0.58, 92), lr.width * 0.42),
        ry: Math.max(24, dr.height * 1.48),
      },
    };
  }

  function stopHeroButterflies() {
    if (heroBfStartTimer !== null) {
      window.clearTimeout(heroBfStartTimer);
      heroBfStartTimer = null;
    }
    if (heroBfRafId !== null) {
      window.cancelAnimationFrame(heroBfRafId);
      heroBfRafId = null;
    }
    heroBfTargets = null;
    if (heroButterfliesLayer) {
      heroButterfliesLayer.innerHTML = "";
    }
  }

  function startHeroButterflies(delayMs = 850) {
    stopHeroButterflies();
    if (!heroButterfliesLayer || !brideNameEl || !groomNameEl || !heroDateTextEl) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    heroBfStartTimer = window.setTimeout(() => {
      heroBfStartTimer = null;
      if (currentPage !== 0 || !body.classList.contains("opened")) return;

      const t = measureHeroTargets();
      if (!t) return;
      heroBfTargets = t;

      const brideSize = Math.max(24, Math.min(31, t.w * 0.072));
      const groomSize = Math.max(23, Math.min(29, t.w * 0.068));
      const dateSize = Math.max(20, Math.min(26, t.w * 0.058));

      const brideEl = createHeroButterflyEl(HERO_BF_PALETTES.bride, brideSize, "bride");
      const groomEl = createHeroButterflyEl(HERO_BF_PALETTES.groom, groomSize, "groom");
      const dateEl = createHeroButterflyEl(HERO_BF_PALETTES.date, dateSize, "date");

      heroButterfliesLayer.appendChild(brideEl);
      heroButterfliesLayer.appendChild(groomEl);
      heroButterfliesLayer.appendChild(dateEl);

      const bLw = brideEl.querySelector(".bf-wing-left");
      const bRw = brideEl.querySelector(".bf-wing-right");
      const gLw = groomEl.querySelector(".bf-wing-left");
      const gRw = groomEl.querySelector(".bf-wing-right");
      const dLw = dateEl.querySelector(".bf-wing-left");
      const dRw = dateEl.querySelector(".bf-wing-right");

      const startTime = performance.now();
      let lastNow = startTime;

      const brideStart = { x: t.w + 32, y: Math.max(40, t.bride.y - 68) };
      const groomStart = { x: -32, y: Math.max(80, t.groom.y - 42) };
      const dateStart = { x: t.w + 28, y: Math.min(t.h - 40, t.date.cy + 58) };

      const state = {
        bride: { prevX: brideStart.x, prevY: brideStart.y, angle: -90, phase: 0.2, perched: false },
        groom: { prevX: groomStart.x, prevY: groomStart.y, angle: 90, phase: 1.8, perched: false },
        date: { prevX: dateStart.x, prevY: dateStart.y, angle: -70, phase: 0.9 },
      };

      function applyPerchOrFlight(el, lw, rw, x, y, st, wingScaleX, wingTilt, opacity, scale, fixedAngle = null) {
        if (fixedAngle === null) {
          const dx = x - st.prevX;
          const dy = y - st.prevY;
          if (dx * dx + dy * dy > 0.04) {
            const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
            const delta = ((targetAngle - st.angle + 540) % 360) - 180;
            st.angle += delta * 0.2;
          }
        } else {
          const delta = ((fixedAngle - st.angle + 540) % 360) - 180;
          st.angle += delta * 0.08;
        }
        lw.style.transform = `scaleX(${wingScaleX.toFixed(3)}) rotate(${(-wingTilt).toFixed(1)}deg)`;
        rw.style.transform = `scaleX(${wingScaleX.toFixed(3)}) rotate(${wingTilt.toFixed(1)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${st.angle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        st.prevX = x;
        st.prevY = y;
      }

      function frame(now) {
        if (currentPage !== 0 || !body.classList.contains("opened")) {
          stopHeroButterflies();
          return;
        }
        const dt = Math.min(0.05, (now - lastNow) / 1000);
        lastNow = now;
        const elapsed = (now - startTime) / 1000;
        const tg = heroBfTargets || t;

        // 1) BRIDE butterfly: flies gracefully onto top of bride's name & breathes wings
        const bDur = 2.35;
        if (elapsed < bDur) {
          const p = elapsed / bDur;
          const ease = 1 - Math.pow(1 - p, 2.4);
          const cp1 = { x: tg.w * 0.72, y: Math.max(24, tg.bride.y - 102) };
          const cp2 = { x: tg.bride.x + 48, y: tg.bride.y - 54 };
          const pos = cubicBezier(brideStart, cp1, cp2, tg.bride, ease);
          pos.y += Math.sin(p * Math.PI * 4) * (1 - ease) * 9;
          const flapSpeed = p > 0.78 ? 16 + (1 - p) * 24 : 26;
          state.bride.phase += dt * flapSpeed;
          const raw = Math.sin(state.bride.phase);
          const ws = 0.24 + 0.76 * (raw * 0.5 + 0.5);
          applyPerchOrFlight(brideEl, bLw, bRw, pos.x, pos.y + raw * 1.4, state.bride, ws, raw * 6, Math.min(1, p * 4.5), 0.96 + ease * 0.04, null);
        } else {
          // Perched gently on top of bride's name with natural slow breathing wing motion
          const perchT = elapsed - bDur;
          const breath = 0.5 + 0.5 * Math.sin(perchT * 1.75 - Math.PI * 0.5);
          // Occasional soft double-flutter while perched
          const pulse = Math.pow(Math.max(0, Math.sin(perchT * 0.52)), 14) * Math.sin(perchT * 15) * 0.24;
          const ws = Math.max(0.28, Math.min(1, 0.36 + breath * 0.58 + pulse));
          const subtleY = Math.sin(perchT * 1.4) * 0.8;
          if (!state.bride.perched) {
            state.bride.perched = true;
            brideEl.classList.add("is-perched");
          }
          applyPerchOrFlight(brideEl, bLw, bRw, tg.bride.x, tg.bride.y + subtleY, state.bride, ws, (breath - 0.5) * 5, 1, 1, -22);
        }

        // 2) GROOM butterfly: flies gracefully onto top of groom's name & breathes wings
        const gDelay = 0.35;
        const gDur = 2.45;
        if (elapsed < gDelay) {
          groomEl.style.opacity = "0";
        } else if (elapsed < gDelay + gDur) {
          const p = (elapsed - gDelay) / gDur;
          const ease = 1 - Math.pow(1 - p, 2.4);
          const cp1 = { x: tg.w * 0.24, y: Math.max(40, tg.groom.y - 98) };
          const cp2 = { x: tg.groom.x - 42, y: tg.groom.y - 48 };
          const pos = cubicBezier(groomStart, cp1, cp2, tg.groom, ease);
          pos.y += Math.cos(p * Math.PI * 4.2) * (1 - ease) * 9;
          const flapSpeed = p > 0.78 ? 15 + (1 - p) * 24 : 25;
          state.groom.phase += dt * flapSpeed;
          const raw = Math.sin(state.groom.phase);
          const ws = 0.24 + 0.76 * (raw * 0.5 + 0.5);
          applyPerchOrFlight(groomEl, gLw, gRw, pos.x, pos.y + raw * 1.4, state.groom, ws, raw * 6, Math.min(1, p * 4.5), 0.96 + ease * 0.04, null);
        } else {
          const perchT = elapsed - (gDelay + gDur);
          const breath = 0.5 + 0.5 * Math.sin(perchT * 1.52 + 0.9);
          const pulse = Math.pow(Math.max(0, Math.sin(perchT * 0.44 + 1.4)), 14) * Math.sin(perchT * 14) * 0.24;
          const ws = Math.max(0.28, Math.min(1, 0.34 + breath * 0.6 + pulse));
          const subtleY = Math.cos(perchT * 1.25) * 0.8;
          if (!state.groom.perched) {
            state.groom.perched = true;
            groomEl.classList.add("is-perched");
          }
          applyPerchOrFlight(groomEl, gLw, gRw, tg.groom.x, tg.groom.y + subtleY, state.groom, ws, (breath - 0.5) * 5, 1, 1, 20);
        }

        // 3) DATE butterfly: gracefully enters & orbits continuously around the wedding date
        const dDelay = 0.55;
        const dEnterDur = 1.65;
        if (elapsed < dDelay) {
          dateEl.style.opacity = "0";
        } else {
          const dT = elapsed - dDelay;
          const orbitSpeed = 0.92;
          const theta = dT * orbitSpeed;
          const orbitX = tg.date.cx + Math.cos(theta) * tg.date.rx;
          const orbitY = tg.date.cy + Math.sin(theta) * tg.date.ry + Math.sin(theta * 2) * 6;
          let x = orbitX;
          let y = orbitY;
          let opacity = 1;

          if (dT < dEnterDur) {
            const p = dT / dEnterDur;
            const ease = 1 - Math.pow(1 - p, 2.1);
            x = dateStart.x + (orbitX - dateStart.x) * ease;
            y = dateStart.y + (orbitY - dateStart.y) * ease - Math.sin(p * Math.PI) * 26;
            opacity = Math.min(1, p * 3.8);
          }

          // Natural flap alternating with brief airy glide
          const glide = Math.sin(dT * 1.7) > 0.72 ? 0.5 : 1;
          state.date.phase += dt * (25 * glide + 5);
          const raw = Math.sin(state.date.phase);
          const ws = 0.24 + 0.76 * (raw * 0.5 + 0.5) * (0.7 + 0.3 * glide);
          applyPerchOrFlight(dateEl, dLw, dRw, x, y + raw * 1.6, state.date, ws, raw * 6.5, opacity, 0.98, null);
        }

        heroBfRafId = window.requestAnimationFrame(frame);
      }

      heroBfRafId = window.requestAnimationFrame(frame);
    }, delayMs);
  }

  let heroResizeTimer = null;
  function refreshHeroTargets() {
    if (currentPage !== 0 || !body.classList.contains("opened")) return;
    if (heroResizeTimer) window.clearTimeout(heroResizeTimer);
    heroResizeTimer = window.setTimeout(() => {
      const updated = measureHeroTargets();
      if (updated) heroBfTargets = updated;
    }, 120);
  }
  window.addEventListener("resize", refreshHeroTargets);
  window.addEventListener("orientationchange", refreshHeroTargets);

  /* -------------------------------------------------------------------------
     3. Realistic Dew Drops: Teardrops, Rolling Glass Beads & Sunlit Mist
     ------------------------------------------------------------------------- */
  function spawnDewDrops() {
    if (!dewdropsLayer) return;

    // 10 refractive crystal falling teardrops
    for (let i = 0; i < 10; i += 1) {
      const isSoft = i % 3 === 0;
      const el = document.createElement("span");
      el.className = `dew-drop${isSoft ? " is-soft" : ""}`;
      const size = isSoft ? 5.2 + Math.random() * 2.2 : 6.8 + Math.random() * 3.8;
      el.style.setProperty("--size", `${size.toFixed(1)}px`);
      el.style.setProperty("--x", `${5 + Math.random() * 90}%`);
      el.style.setProperty("--dur", `${(isSoft ? 12.5 : 8.2) + Math.random() * 5.2}s`);
      el.style.setProperty("--delay", `${-(Math.random() * 14).toFixed(2)}s`);
      el.style.setProperty("--op", isSoft ? "0.56" : "0.9");
      el.style.setProperty("--sway1", `${(Math.random() - 0.5) * 28}px`);
      el.style.setProperty("--sway2", `${(Math.random() - 0.5) * 32}px`);
      el.style.setProperty("--sway3", `${(Math.random() - 0.5) * 26}px`);
      el.style.setProperty("--sway4", `${(Math.random() - 0.5) * 18}px`);
      dewdropsLayer.appendChild(el);
    }

    // 8 condensing glass-surface dew beads that glint, then roll downward
    for (let i = 0; i < 8; i += 1) {
      const el = document.createElement("span");
      el.className = `dew-bead${i % 3 === 1 ? " is-soft" : ""}`;
      el.style.setProperty("--size", `${(5.5 + Math.random() * 4.5).toFixed(1)}px`);
      el.style.setProperty("--x", `${8 + Math.random() * 84}%`);
      el.style.setProperty("--y", `${8 + Math.random() * 26}%`);
      el.style.setProperty("--dur", `${7.5 + Math.random() * 5.5}s`);
      el.style.setProperty("--delay", `${-(Math.random() * 12).toFixed(2)}s`);
      el.style.setProperty("--bx1", `${(Math.random() - 0.5) * 14}px`);
      el.style.setProperty("--bx2", `${(Math.random() - 0.5) * 16}px`);
      el.style.setProperty("--bx3", `${(Math.random() - 0.5) * 12}px`);
      dewdropsLayer.appendChild(el);
    }

    // 10 subtle sunlit dew-mist sparkle specks drifting diagonally
    for (let i = 0; i < 10; i += 1) {
      const el = document.createElement("span");
      el.className = "dew-mist";
      el.style.setProperty("--size", `${(2.2 + Math.random() * 2.4).toFixed(1)}px`);
      el.style.setProperty("--x", `${4 + Math.random() * 88}%`);
      el.style.setProperty("--dur", `${10 + Math.random() * 7}s`);
      el.style.setProperty("--delay", `${-(Math.random() * 14).toFixed(2)}s`);
      el.style.setProperty("--mx", `${18 + Math.random() * 34}px`);
      dewdropsLayer.appendChild(el);
    }
  }

  function spawnMotes() {
    if (!motesLayer) return;
    for (let i = 0; i < 14; i += 1) {
      const mote = document.createElement("span");
      mote.className = "soft-mote";
      const size = 2 + Math.random() * 3.2;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${8 + Math.random() * 84}%`;
      mote.style.top = `${10 + Math.random() * 80}%`;
      mote.style.animationDuration = `${6 + Math.random() * 5}s`;
      mote.style.animationDelay = `${-(Math.random() * 6)}s`;
      mote.style.setProperty("--mx", `${(Math.random() - 0.5) * 28}px`);
      mote.style.setProperty("--my", `${-16 - Math.random() * 30}px`);
      motesLayer.appendChild(mote);
    }
  }

  function spawnTapSparkles(clientX, clientY) {
    if (!tapSparkleLayer || !inviteShell) return;
    const rect = inviteShell.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let i = 0; i < 6; i += 1) {
      const spark = document.createElement("span");
      spark.className = "tap-spark";
      const size = 2.5 + Math.random() * 3.8;
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.6;
      const dist = 16 + Math.random() * 26;
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      tapSparkleLayer.appendChild(spark);
      window.setTimeout(() => spark.remove(), 820);
    }
  }

  function spawnDewCelebrationBurst() {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.44;
    for (let i = 0; i < 20; i += 1) {
      const el = document.createElement("span");
      el.className = "confetti-dew";
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.setProperty("--dsize", `${5 + Math.random() * 5}px`);
      const angle = -Math.PI + Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 165;
      el.style.setProperty("--cx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--cy", `${Math.sin(angle) * dist + 110}px`);
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 1950);
    }
  }

  inviteShell.addEventListener("pointerdown", (e) => {
    if (!body.classList.contains("opened")) return;
    if (e.target.closest("button, a, input, select, textarea")) return;
    spawnTapSparkles(e.clientX, e.clientY);
  });

  spawnDewDrops();
  spawnMotes();

  /* -------------------------------------------------------------------------
     4. Double-Door Cover Open & Replay Choreography
     ------------------------------------------------------------------------- */
  let hasOpened = false;
  let openTimers = [];

  function clearOpenTimers() {
    openTimers.forEach((t) => window.clearTimeout(t));
    openTimers = [];
  }

  function openInvitation() {
    if (hasOpened) return;
    hasOpened = true;
    clearOpenTimers();

    startMusic();
    doorStage.classList.add("is-opening");

    openTimers.push(window.setTimeout(() => {
      body.classList.add("opened");
      body.classList.remove("locked");
      inviteDeck.removeAttribute("aria-hidden");
      // Reveal the 150 colorful butterflies immediately from the center as the next page appears
      spawnEnvelopeButterflyBurst(null, 150);
      // Launch the 2 perched name butterflies + 1 orbiting date butterfly on Page 1
      startHeroButterflies(1050);
    }, 240));

    openTimers.push(window.setTimeout(() => {
      doorStage.classList.add("is-hidden");
      doorStage.setAttribute("aria-hidden", "true");
    }, 1380));

    openTimers.push(window.setTimeout(() => {
      doorStage.classList.add("is-gone");
    }, 1780));
  }

  function replayCover() {
    clearOpenTimers();
    clearEnvelopeBurst();
    stopHeroButterflies();
    hasOpened = false;
    spawnButterflyPair(replayDoorBtn);

    goToPage(0, false);
    resetRsvpForm();

    doorStage.removeAttribute("aria-hidden");
    doorStage.classList.remove("is-gone", "is-hidden", "is-opening");
    body.classList.remove("opened");
    body.classList.add("locked");
    inviteDeck.setAttribute("aria-hidden", "true");
    void doorStage.offsetWidth;
  }

  openInviteBtn.addEventListener("click", () => openInvitation(openInviteBtn));
  coverHint.addEventListener("click", () => openInvitation(coverHint));
  replayDoorBtn.addEventListener("click", replayCover);

  /* -------------------------------------------------------------------------
     5. Left-Swipe Flowy Paged Deck Controller + Schedule Moving Rose Bud
     ------------------------------------------------------------------------- */
  let currentPage = 0;
  let isTransitioning = false;
  const totalPages = pages.length;

  let roseTimer = null;
  let roseIdx = 0;

  function moveScheduleRoseTo(idx) {
    if (!schedTimeline || !schedRose || !schedRows.length) return;
    const row = schedRows[idx % schedRows.length];
    const targetY = Math.max(0, row.offsetTop + (row.offsetHeight - schedRose.offsetHeight) / 2);
    const angle = idx * 18 - 12;
    schedRose.style.transform = `translate(-50%, ${targetY.toFixed(1)}px) rotate(${angle}deg)`;
    schedRows.forEach((r, i) => r.classList.toggle("is-visited", i === idx));
  }

  function startScheduleRose() {
    stopScheduleRose();
    if (!schedRows.length) return;
    roseIdx = 0;
    // Defer slightly so page layout is painted cleanly
    window.setTimeout(() => moveScheduleRoseTo(roseIdx), 120);
    roseTimer = window.setInterval(() => {
      roseIdx = (roseIdx + 1) % schedRows.length;
      moveScheduleRoseTo(roseIdx);
    }, 1850);
  }

  function stopScheduleRose() {
    if (roseTimer) {
      window.clearInterval(roseTimer);
      roseTimer = null;
    }
  }

  function updateNavUI() {
    navDots.forEach((dot, idx) => {
      const active = idx === currentPage;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
    if (swipeHintBtn) {
      if (currentPage === totalPages - 1) {
        swipeHintBtn.setAttribute("aria-label", "Scroll or swipe down to go back");
        if (chevUp) chevUp.hidden = true;
        if (chevDown) chevDown.hidden = false;
      } else {
        swipeHintBtn.setAttribute("aria-label", "Scroll or swipe up for next page");
        if (chevUp) chevUp.hidden = false;
        if (chevDown) chevDown.hidden = true;
      }
    }
    if (currentPage === 0 && body.classList.contains("opened")) {
      startHeroButterflies(580);
    } else if (currentPage !== 0) {
      stopHeroButterflies();
    }
    if (currentPage === 4) {
      startScheduleRose();
    } else {
      stopScheduleRose();
    }
  }

  function goToPage(targetIdx, animate = true, triggerEl = null) {
    if (targetIdx < 0 || targetIdx >= totalPages) return;
    if (targetIdx === currentPage) return;
    if (animate && isTransitioning) return;

    const outgoing = pages[currentPage];
    const incoming = pages[targetIdx];
    const forward = targetIdx > currentPage;

    if (!animate) {
      pages.forEach((p, idx) => {
        p.classList.remove("is-active", "is-exit-up", "is-exit-down", "prep-top", "prep-bottom");
        if (idx === targetIdx) p.classList.add("is-active");
      });
      currentPage = targetIdx;
      updateNavUI();
      return;
    }

    isTransitioning = true;
    if (triggerEl) spawnButterflyPair(triggerEl);

    incoming.scrollTop = 0;
    incoming.classList.remove("is-active", "is-exit-up", "is-exit-down", "prep-top", "prep-bottom");
    incoming.classList.add(forward ? "prep-bottom" : "prep-top");

    void incoming.offsetWidth;

    outgoing.classList.remove("is-active");
    outgoing.classList.add(forward ? "is-exit-up" : "is-exit-down");

    incoming.classList.remove("prep-bottom", "prep-top");
    incoming.classList.add("is-active");

    currentPage = targetIdx;
    updateNavUI();

    window.setTimeout(() => {
      outgoing.classList.remove("is-exit-up", "is-exit-down");
      isTransitioning = false;
    }, 860);
  }

  if (swipeHintBtn) {
    swipeHintBtn.addEventListener("click", () => {
      if (currentPage === totalPages - 1) {
        goToPage(currentPage - 1, true, swipeHintBtn);
      } else {
        goToPage(currentPage + 1, true, swipeHintBtn);
      }
    });
  }

  navDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.target);
      goToPage(idx, true, dot);
    });
  });

  // Keyboard navigation (vertical Up/Down)
  document.addEventListener("keydown", (e) => {
    if (!body.classList.contains("opened")) return;
    if (e.target.closest("input, textarea, select")) return;
    if ((e.key === "ArrowDown" || e.key === "PageDown") && currentPage < totalPages - 1) {
      goToPage(currentPage + 1, true, swipeHintBtn);
    } else if ((e.key === "ArrowUp" || e.key === "PageUp") && currentPage > 0) {
      goToPage(currentPage - 1, true, swipeHintBtn);
    }
  });

  // Mouse wheel / trackpad vertical scroll navigation
  let wheelLock = false;
  deckViewport.addEventListener("wheel", (e) => {
    if (!body.classList.contains("opened")) return;
    if (e.target.closest("textarea")) return;
    if (Math.abs(e.deltaY) >= 12) {
      spawnButterflyPair({ clientX: e.clientX, clientY: e.clientY }, { cooldownMs: 1200 });
    }
    if (wheelLock || isTransitioning) return;
    const activePage = pages[currentPage];
    if (activePage) {
      const canScrollDown = activePage.scrollHeight - activePage.clientHeight - activePage.scrollTop > 4;
      const canScrollUp = activePage.scrollTop > 4;
      if (e.deltaY > 0 && canScrollDown) return;
      if (e.deltaY < 0 && canScrollUp) return;
    }
    if (Math.abs(e.deltaY) < 26) return;

    wheelLock = true;
    window.setTimeout(() => { wheelLock = false; }, 720);

    if (e.deltaY > 0 && currentPage < totalPages - 1) {
      goToPage(currentPage + 1, true);
    } else if (e.deltaY < 0 && currentPage > 0) {
      goToPage(currentPage - 1, true);
    }
  }, { passive: true });

  // Touch vertical swipe up/down
  let touchStartX = 0;
  let touchStartY = 0;
  let trackingSwipe = false;

  deckViewport.addEventListener("touchstart", (e) => {
    if (!body.classList.contains("opened") || e.touches.length !== 1) return;
    if (e.target.closest("input, textarea, button, a")) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    trackingSwipe = true;
    spawnButterflyPair(
      { clientX: touchStartX, clientY: touchStartY, isTouch: true },
      { cooldownMs: 850 }
    );
  }, { passive: true });

  deckViewport.addEventListener("touchend", (e) => {
    if (!trackingSwipe || e.changedTouches.length !== 1) return;
    trackingSwipe = false;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dy) > 44 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      if (dy < 0 && currentPage < totalPages - 1) {
        goToPage(currentPage + 1, true);
      } else if (dy > 0 && currentPage > 0) {
        goToPage(currentPage - 1, true);
      }
    }
  }, { passive: true });

  updateNavUI();

  /* -------------------------------------------------------------------------
     6. Live Countdown Timer to 17 January 2027, 11:00 AM IST
     ------------------------------------------------------------------------- */
  const targetMs = new Date(WEDDING.dateISO).getTime();

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function tickCountdown() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMinutes.textContent = "00";
      cdSeconds.textContent = "00";
      cdReached.hidden = false;
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    const nextSec = pad(seconds);
    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(minutes);
    if (cdSeconds.textContent !== nextSec) {
      cdSeconds.textContent = nextSec;
      cdSeconds.classList.remove("tick-pop");
      void cdSeconds.offsetWidth;
      cdSeconds.classList.add("tick-pop");
    }
  }

  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  /* -------------------------------------------------------------------------
     7. Inline RSVP Form (Exact Reference Stepper + WhatsApp +91 79943 48170)
     ------------------------------------------------------------------------- */
  let guestCount = 2;

  function setGuestCount(val) {
    guestCount = Math.max(1, Math.min(15, val));
    const display = guestCount >= 10 ? "10+" : String(guestCount);
    guestCountDisplay.textContent = display;
    guestCountInput.value = display;
  }

  guestMinusBtn.addEventListener("click", () => setGuestCount(guestCount - 1));
  guestPlusBtn.addEventListener("click", () => setGuestCount(guestCount + 1));

  function loadSavedRsvp() {
    try {
      const raw = window.localStorage.getItem(WEDDING.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveRsvp(data) {
    try {
      window.localStorage.setItem(WEDDING.storageKey, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  function renderSuccess(data) {
    const name = data.name || "Dear Guest";
    if (data.attendance === "yes") {
      const plural = data.guests === "1" ? "guest" : "guests";
      successSummary.textContent = `We are overjoyed to welcome you, ${name} (${data.guests} ${plural}), to celebrate the Nikah of ${WEDDING.bride} & ${WEDDING.groom} on Sunday, 17th January 2027 at 11:00 AM.`;
    } else {
      successSummary.textContent = `Thank you for letting us know, ${name}. You will be warmly missed on our special day — please keep ${WEDDING.bride} & ${WEDDING.groom} in your prayers.`;
    }

    const msg =
      data.attendance === "yes"
        ? `Assalamu Alaikum! I (${name}) joyfully confirm my attendance for the Nikah of ${WEDDING.bride} & ${WEDDING.groom} on 17th January 2027 at 11:00 AM at ${WEDDING.venueName}, Kodungallur. Guests: ${data.guests}.${data.wishes ? " Wishes: " + data.wishes : ""}`
        : `Assalamu Alaikum! Sending warmest wishes and duas to ${WEDDING.bride} & ${WEDDING.groom} from ${name}. Unfortunately I will not be able to attend on 17th January 2027.${data.wishes ? " " + data.wishes : ""}`;

    whatsappShareBtn.href = `https://wa.me/${WEDDING.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    rsvpFormWrap.hidden = true;
    rsvpSuccessWrap.hidden = false;
  }

  function resetRsvpForm() {
    rsvpForm.reset();
    const yesRadio = rsvpForm.querySelector('input[name="attendance"][value="yes"]');
    if (yesRadio) yesRadio.checked = true;
    setGuestCount(2);
    guestCountField.hidden = false;
    formError.hidden = true;
    rsvpFormWrap.hidden = false;
    rsvpSuccessWrap.hidden = true;
  }

  // Always refresh RSVP to default blank form on every page load
  resetRsvpForm();

  rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      guestCountField.hidden = radio.value === "no" && radio.checked;
    });
  });

  editRsvpBtn.addEventListener("click", () => {
    spawnButterflyPair(editRsvpBtn);
    rsvpSuccessWrap.hidden = true;
    rsvpFormWrap.hidden = false;
  });

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || "yes";
    const guests = guestCountInput.value;
    const wishes = document.getElementById("guestWishes").value.trim();

    if (!name) {
      formError.textContent = "Please enter your name to confirm your response.";
      formError.hidden = false;
      document.getElementById("guestName").focus();
      return;
    }

    formError.hidden = true;
    const submitBtn = rsvpForm.querySelector('button[type="submit"]');
    spawnButterflyPair(submitBtn);
    const data = { name, attendance, guests, wishes, savedAt: new Date().toISOString() };
    saveRsvp(data);
    renderSuccess(data);
    if (attendance === "yes") {
      spawnDewCelebrationBurst();
    }
  });

  /* -------------------------------------------------------------------------
     8. Download .ICS Calendar Event (Save the Date)
     ------------------------------------------------------------------------- */
  function toIcsUtc(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }

  downloadIcsBtn.addEventListener("click", () => {
    spawnButterflyPair(downloadIcsBtn);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Thasnim & Nadharshah//Wedding Invitation//EN",
      "BEGIN:VEVENT",
      "UID:thasnim-nadharshah-20270117@invitation",
      `DTSTAMP:${toIcsUtc(new Date().toISOString())}`,
      `DTSTART:${toIcsUtc(WEDDING.dateISO)}`,
      `DTEND:${toIcsUtc(WEDDING.endISO)}`,
      `SUMMARY:Nikah Ceremony — ${WEDDING.bride} & ${WEDDING.groom}`,
      `LOCATION:${WEDDING.venueName}, ${WEDDING.venueAddress}`,
      `DESCRIPTION:We warmly invite you to celebrate the Nikah Ceremony of ${WEDDING.bride} and ${WEDDING.groom}. Google Maps: ${WEDDING.mapsUrl}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Thasnim-and-Nadharshah-Wedding.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
