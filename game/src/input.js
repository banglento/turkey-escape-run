// Gobble Dash — keyboard and mouse input. One edge-triggered queue so a
// tap never gets eaten between frames, and clicks double as jumps.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.pressed = new Set();   // keys held right now
    this.queue = [];            // edge-triggered actions: 'jump' | 'slide' | 'click' | 'pause' | 'mute' | 'restart'
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointer = this._onPointer.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('pointerdown', this._onPointer);
  }

  _onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    this.pressed.add(event.code);
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      this.queue.push('jump');
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      this.queue.push('slide');
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      this.queue.push('pause');
    } else if (event.code === 'KeyM') {
      this.queue.push('mute');
    } else if (event.code === 'KeyR' || event.code === 'Enter') {
      this.queue.push('restart');
    }
  }

  _onKeyUp(event) {
    this.pressed.delete(event.code);
  }

  _onPointer(event) {
    event.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * this.canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * this.canvas.height;
    this.queue.push({ type: 'click', x, y });
  }

  // Drain everything queued since the last frame.
  drain() {
    const out = this.queue;
    this.queue = [];
    return out;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointerdown', this._onPointer);
  }
}
