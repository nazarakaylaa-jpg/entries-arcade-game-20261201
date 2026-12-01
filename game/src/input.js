// Keyboard + mouse input. Tracks held keys, edge-triggered presses, and the
// pointer position in game coordinates. The ship answers in the same frame
// a key goes down: presses are queued and consumed by the game loop.
export class InputHandler {
  constructor(canvas) {
    this.keysDown = new Set();
    this.pressedQueue = [];
    this.mouseX = 640;
    this.mouseY = 400;
    this.mouseActive = false;
    this.mouseDown = false;
    this.canvas = canvas;
    this.onFirstGesture = null;
    this.gestureSeen = false;
    this.attachListeners(canvas);
  }

  attachListeners(canvas) {
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        this.keysDown.add(event.key.toLowerCase());
        this.pressedQueue.push(event.key.toLowerCase());
      }
      this.noteGesture();
    });
    window.addEventListener('keyup', (event) => {
      this.keysDown.delete(event.key.toLowerCase());
    });
    window.addEventListener('blur', () => this.keysDown.clear());
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * 800;
      this.mouseActive = true;
      this.noteGesture();
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * 800;
      this.mouseActive = true;
      this.mouseDown = true;
      this.pressedQueue.push('click');
      this.noteGesture();
    });
    canvas.addEventListener('pointerup', () => {
      this.mouseDown = false;
    });
  }

  noteGesture() {
    if (!this.gestureSeen) {
      this.gestureSeen = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  isDown(key) {
    return this.keysDown.has(key);
  }

  // Returns true once per physical press; the game loop drains these.
  wasPressed(key) {
    const index = this.pressedQueue.indexOf(key);
    if (index === -1) return false;
    this.pressedQueue.splice(index, 1);
    return true;
  }

  // Steering vector from WASD / arrow keys, normalised.
  steeringVector() {
    let x = 0;
    let y = 0;
    if (this.isDown('a') || this.isDown('arrowleft')) x -= 1;
    if (this.isDown('d') || this.isDown('arrowright')) x += 1;
    if (this.isDown('w') || this.isDown('arrowup')) y -= 1;
    if (this.isDown('s') || this.isDown('arrowdown')) y += 1;
    if (x !== 0 && y !== 0) {
      const len = Math.hypot(x, y);
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  clearPresses() {
    this.pressedQueue.length = 0;
  }
}
