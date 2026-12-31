(() => {
  "use strict";

  const stage = document.getElementById("stage");
  const link = document.getElementById("hawkLink");
  const img = document.getElementById("hawkFace");

  const GLOW_COLORS = [
    "rgba(216, 180, 254, 0.85)", // lavender
    "rgba(56, 189, 248, 0.85)",  // cyan
    "rgba(250, 204, 21, 0.85)",  // gold
    "rgba(74, 222, 128, 0.85)",  // green
    "rgba(251, 113, 133, 0.85)", // coral
    "rgba(192, 132, 252, 0.9)",  // purple
  ];

  // Slow classic DVD screensaver speed (pixels per second)
  const SPEED = 115;

  let colorIndex = 0;
  let x = 0;
  let y = 0;
  let vx = SPEED;
  let vy = SPEED * 0.82;
  let initialized = false;

  function applyGlow() {
    img.style.setProperty("--glow", GLOW_COLORS[colorIndex]);
  }

  function nextGlow() {
    colorIndex = (colorIndex + 1) % GLOW_COLORS.length;
    applyGlow();
  }

  function getBounds() {
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const w = link.offsetWidth || 160;
    const h = link.offsetHeight || 190;
    return {
      maxX: Math.max(0, sw - w),
      maxY: Math.max(0, sh - h),
    };
  }

  function initPosition() {
    const { maxX, maxY } = getBounds();
    x = maxX * 0.5;
    y = maxY * 0.5;
    // Pick a gentle diagonal direction
    vx = (Math.random() < 0.5 ? 1 : -1) * SPEED;
    vy = (Math.random() < 0.5 ? 1 : -1) * SPEED * 0.82;
    applyGlow();
    link.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    initialized = true;
  }

  function clampToViewport() {
    const { maxX, maxY } = getBounds();
    x = Math.min(Math.max(0, x), maxX);
    y = Math.min(Math.max(0, y), maxY);
  }

  window.addEventListener("resize", clampToViewport);

  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (!initialized && link.offsetWidth > 0 && link.offsetHeight > 0) {
      initPosition();
    }

    if (initialized) {
      const { maxX, maxY } = getBounds();
      x += vx * dt;
      y += vy * dt;

      let hitX = false;
      let hitY = false;

      if (x <= 0) {
        x = 0;
        vx = Math.abs(vx);
        hitX = true;
      } else if (x >= maxX) {
        x = maxX;
        vx = -Math.abs(vx);
        hitX = true;
      }

      if (y <= 0) {
        y = 0;
        vy = Math.abs(vy);
        hitY = true;
      } else if (y >= maxY) {
        y = maxY;
        vy = -Math.abs(vy);
        hitY = true;
      }

      if (hitX || hitY) {
        nextGlow();
      }

      // Celebratory pop on a true corner hit!
      if (hitX && hitY) {
        link.classList.remove("corner-hit");
        void link.offsetWidth;
        link.classList.add("corner-hit");
      }

      link.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    requestAnimationFrame(tick);
  }

  if (img.complete) {
    initPosition();
  } else {
    img.addEventListener("load", () => {
      if (!initialized) initPosition();
    });
  }

  requestAnimationFrame(tick);
})();
