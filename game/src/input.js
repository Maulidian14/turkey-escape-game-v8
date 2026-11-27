// Keyboard and mouse input: one object the game polls each frame, plus
// edge-triggered "just pressed" flags so a tap of Space starts, jumps or
// restarts exactly once. Arrow keys and WASD both work; P pauses; M mutes.

export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.down = false;
    this.jumpPressed = false;
    this.actionPressed = false; // Space / Enter / click: start, restart, confirm
    this.pausePressed = false;
    this.mutePressed = false;
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    this._keys = new Set();

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      if (e.repeat) return;
      this._keys.add(e.key);
      this._refreshHeld();
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.jumpPressed = true;
      if (e.key === ' ' || e.key === 'Enter') this.actionPressed = true;
      if (e.key === 'p' || e.key === 'P') this.pausePressed = true;
      if (e.key === 'm' || e.key === 'M') this.mutePressed = true;
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.key);
      this._refreshHeld();
    });
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.clicked = true;
      this.actionPressed = true;
    });
    window.addEventListener('blur', () => {
      this._keys.clear();
      this._refreshHeld();
    });
  }

  _refreshHeld() {
    const k = this._keys;
    this.left = k.has('ArrowLeft') || k.has('a') || k.has('A');
    this.right = k.has('ArrowRight') || k.has('d') || k.has('D');
    this.down = k.has('ArrowDown') || k.has('s') || k.has('S');
  }

  // Called at the end of each frame: edge flags live for one frame only.
  endFrame() {
    this.jumpPressed = false;
    this.actionPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.clicked = false;
  }
}
