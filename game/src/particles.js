// Particles, floating score text, screen shake and the parallax starfield.
// Everything cosmetic lives here so the game logic never touches drawing.
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from './config.js';
import { rangeRandom } from './random.js';

export class ParticleField {
  constructor() {
    this.particles = [];
    this.texts = [];
    this.shakeTime = 0;
    this.shakePower = 0;
    this.stars = [];
    for (let layer = 0; layer < 3; layer += 1) {
      for (let i = 0; i < 42; i += 1) {
        this.stars.push({
          x: Math.random() * GAME_WIDTH,
          y: Math.random() * GAME_HEIGHT,
          size: 0.6 + layer * 0.7,
          speed: 12 + layer * 22,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
  }

  thrust(x, y, angle) {
    this.particles.push({
      x: x - Math.cos(angle) * 16,
      y: y - Math.sin(angle) * 16,
      vx: -Math.cos(angle) * 90 + rangeRandom(Math.random, -24, 24),
      vy: -Math.sin(angle) * 90 + rangeRandom(Math.random, -24, 24),
      life: 0.3,
      maxLife: 0.3,
      size: 2.5,
      color: PALETTE.gold,
    });
  }

  addScoreText(x, y, text, color) {
    this.texts.push({ x, y, text, color: color || PALETTE.white, life: 1.1 });
  }

  shake(power, time) {
    this.shakePower = Math.max(this.shakePower, power);
    this.shakeTime = Math.max(this.shakeTime, time);
  }

  update(dt) {
    for (const star of this.stars) {
      star.y += star.speed * dt;
      star.twinkle += dt * 3;
      if (star.y > GAME_HEIGHT + 4) {
        star.y = -4;
        star.x = Math.random() * GAME_WIDTH;
      }
    }
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) {
      t.y -= 42 * dt;
      t.life -= dt;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) this.shakePower = 0;
    }
  }

  shakeOffset() {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() * 2 - 1) * this.shakePower,
      y: (Math.random() * 2 - 1) * this.shakePower,
    };
  }

  drawBackground(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    grad.addColorStop(0, PALETTE.spaceTop);
    grad.addColorStop(1, PALETTE.spaceBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // Nebula blobs with a soft radial falloff, never a hard edge.
    this.drawNebula(ctx, 240, 220, 300, 'rgba(34, 230, 255, 0.10)');
    this.drawNebula(ctx, 1020, 560, 340, 'rgba(255, 46, 136, 0.08)');
    this.drawNebula(ctx, 900, 150, 230, 'rgba(255, 210, 63, 0.07)');
    for (const star of this.stars) {
      const alpha = 0.35 + Math.sin(star.twinkle) * 0.25;
      ctx.fillStyle = `rgba(244, 247, 255, ${alpha})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  }

  drawNebula(ctx, x, y, radius, color) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawForeground(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(t.life, 1);
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
