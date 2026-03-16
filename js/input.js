'use strict';

class InputManager {
  constructor() {
    this.keys = new Map();
    this._justPressed = new Map();

    window.addEventListener('keydown', (e) => {
      if (!this.keys.get(e.code)) {
        this._justPressed.set(e.code, true);
      }
      this.keys.set(e.code, true);
      // Prevent page scrolling on arrow keys and space
      if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.code, false);
    });
  }

  isDown(code) {
    return this.keys.get(code) === true;
  }

  isJustPressed(code) {
    return this._justPressed.get(code) === true;
  }

  // Call at end of each frame to clear just-pressed state
  flush() {
    this._justPressed.clear();
  }

  isLeft() {
    return this.isDown('ArrowLeft') || this.isDown('KeyA');
  }

  isRight() {
    return this.isDown('ArrowRight') || this.isDown('KeyD');
  }

  isShoot() {
    return this.isDown('Space');
  }

  isPause() {
    return this.isJustPressed('KeyP') || this.isJustPressed('Escape');
  }

  isBomb() {
    return this.isJustPressed('KeyX');
  }

  isEnter() {
    return this.isJustPressed('Enter');
  }

  // Touch / virtual button support
  press(code) {
    if (!this.keys.get(code)) {
      this._justPressed.set(code, true);
    }
    this.keys.set(code, true);
  }

  release(code) {
    this.keys.set(code, false);
  }
}
