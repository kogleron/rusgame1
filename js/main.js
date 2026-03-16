'use strict';

window.addEventListener('DOMContentLoaded', () => {
  // Telegram Mini App integration
  if (window.Telegram?.WebApp) {
    Telegram.WebApp.ready();
    Telegram.WebApp.expand();
  }

  const canvas = document.getElementById('gameCanvas');
  const touchControls = document.getElementById('touch-controls');
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  const game = new Game(canvas);
  game.start();

  // ── Canvas scaling ────────────────────────────────────────────────────────
  const GAME_W = 800;
  const GAME_H = 600;
  const TOUCH_ZONE_H = isTouchDevice ? 130 : 0;

  function fitCanvas() {
    const availW = window.innerWidth;
    const availH = window.innerHeight - TOUCH_ZONE_H;
    const scale = Math.min(availW / GAME_W, availH / GAME_H);
    const x = (window.innerWidth - GAME_W * scale) / 2;
    const y = (availH - GAME_H * scale) / 2;

    const container = document.getElementById('game-container');
    container.style.position = 'fixed';
    container.style.left = x + 'px';
    container.style.top = y + 'px';
    container.style.transformOrigin = '0 0';
    container.style.transform = `scale(${scale})`;
  }

  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  window.addEventListener('orientationchange', () => setTimeout(fitCanvas, 100));

  // ── Touch controls ────────────────────────────────────────────────────────
  if (!isTouchDevice) return;

  touchControls.classList.add('visible');

  // Bind each button to an input key via press/release
  touchControls.querySelectorAll('.touch-btn').forEach(btn => {
    const code = btn.dataset.code;

    // Held buttons (movement + fire)
    const isHeld = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code);

    const onStart = (e) => {
      e.preventDefault();
      btn.classList.add('pressed');
      game.input.press(code);
    };

    const onEnd = (e) => {
      e.preventDefault();
      btn.classList.remove('pressed');
      if (isHeld) {
        game.input.release(code);
      }
      // Tap-only keys (Enter, KeyX) fire on start and release instantly —
      // release is called via the !isHeld path: they stay pressed=true for
      // exactly one frame because press() sets _justPressed, then flush() clears it.
    };

    btn.addEventListener('touchstart', onStart, { passive: false });
    btn.addEventListener('touchend', onEnd, { passive: false });
    btn.addEventListener('touchcancel', onEnd, { passive: false });

    // Pointer events as fallback (mouse testing on desktop)
    btn.addEventListener('pointerdown', onStart);
    btn.addEventListener('pointerup', onEnd);
    btn.addEventListener('pointercancel', onEnd);
  });

  // Release held keys if finger slides off canvas/window
  window.addEventListener('touchend', () => {
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].forEach(code => {
      game.input.release(code);
    });
    touchControls.querySelectorAll('.touch-btn.pressed').forEach(b => b.classList.remove('pressed'));
  });
});
