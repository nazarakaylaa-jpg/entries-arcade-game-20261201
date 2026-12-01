// The salvage ship: thrust movement with inertia, mouse steering, and a
// dash that bursts forward, briefly invulnerable, and smashes enemies it
// crosses. Drawn as a neon dart with an engine flame and a trail.
import {
  PLAYER_RADIUS,
  PLAYER_ACCEL,
  PLAYER_MAX_SPEED,
  PLAYER_DRAG,
  DASH_SPEED,
  DASH_TIME,
  DASH_COOLDOWN,
  PALETTE,
} from './config.js';
import { clamp } from './random.js';

export class PlayerShip {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 640;
    this.y = 560;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2;
    this.radius = PLAYER_RADIUS;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invulnTimer = 0;
    this.thrusting = false;
    this.trail = [];
  }

  update(dt, input, slowFactor) {
    const steer = input.steeringVector();
    this.thrusting = steer.x !== 0 || steer.y !== 0;
    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
    } else {
      this.vx += steer.x * PLAYER_ACCEL * dt;
      this.vy += steer.y * PLAYER_ACCEL * dt;
      // Mouse steering: ease toward the pointer when it moved recently
      // and no keys are steering.
      if (!this.thrusting && input.mouseActive) {
        const dx = input.mouseX - this.x;
        const dy = input.mouseY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 24) {
          this.vx += (dx / dist) * PLAYER_ACCEL * 0.7 * dt;
          this.vy += (dy / dist) * PLAYER_ACCEL * 0.7 * dt;
        }
      }
    }
    const drag = Math.exp(-PLAYER_DRAG * dt);
    this.vx *= drag;
    this.vy *= drag;
    const speed = Math.hypot(this.vx, this.vy);
    const cap = this.dashTimer > 0 ? DASH_SPEED : PLAYER_MAX_SPEED;
    if (speed > cap) {
      this.vx = (this.vx / speed) * cap;
      this.vy = (this.vy / speed) * cap;
    }
    this.x += this.vx * dt * slowFactor;
    this.y += this.vy * dt * slowFactor;
    this.x = clamp(this.x, 28, 1252);
    this.y = clamp(this.y, 104, 772);
    if (Math.abs(this.vx) > 12 || Math.abs(this.vy) > 12) {
      this.angle = Math.atan2(this.vy, this.vx);
    }
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    this.trail.push({ x: this.x, y: this.y, life: 0.28 });
    if (this.trail.length > 22) this.trail.shift();
    for (const point of this.trail) point.life -= dt;
    this.trail = this.trail.filter((point) => point.life > 0);
  }

  tryDash() {
    if (this.dashCooldown > 0 || this.dashTimer > 0) return false;
    const speed = Math.hypot(this.vx, this.vy);
    const dirX = speed > 40 ? this.vx / speed : Math.cos(this.angle);
    const dirY = speed > 40 ? this.vy / speed : Math.sin(this.angle);
    this.vx = dirX * DASH_SPEED;
    this.vy = dirY * DASH_SPEED;
    this.dashTimer = DASH_TIME;
    this.dashCooldown = DASH_COOLDOWN;
    this.invulnTimer = Math.max(this.invulnTimer, DASH_TIME + 0.1);
    return true;
  }

  get dashReady() {
    return this.dashCooldown <= 0;
  }

  draw(ctx) {
    // Trail ribbon.
    for (let i = 0; i < this.trail.length; i += 1) {
      const point = this.trail[i];
      const alpha = (point.life / 0.28) * 0.5;
      ctx.beginPath();
      ctx.fillStyle = `rgba(34, 230, 255, ${alpha})`;
      ctx.arc(point.x, point.y, 3 + (1 - point.life / 0.28) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    const blink = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0;
    ctx.globalAlpha = blink ? 0.35 : 1;
    ctx.shadowColor = PALETTE.cyan;
    ctx.shadowBlur = 18;
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, -13);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-14, 13);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#062a33';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    // Engine flame while thrusting.
    if (this.thrusting) {
      const flicker = 10 + Math.random() * 10;
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(-14, -5);
      ctx.lineTo(-14 - flicker, 0);
      ctx.lineTo(-14, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Dash cooldown ring.
    if (this.dashCooldown > 0) {
      const frac = 1 - this.dashCooldown / DASH_COOLDOWN;
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 210, 63, 0.7)';
      ctx.lineWidth = 3;
      ctx.arc(this.x, this.y, 26, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.stroke();
    }
  }
}
