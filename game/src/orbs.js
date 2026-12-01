// Lumens (the glowing orbs you collect) and power-ups. Orbs drift down in
// a gentle sway; grabbing one near an enemy pays a danger bonus. Power-ups
// are rare drops: shield, magnet and slow-time.
import { GAME_WIDTH, GAME_HEIGHT, HUD_HEIGHT, ORB_RADIUS, PALETTE } from './config.js';
import { rangeRandom } from './random.js';

export class LumenOrb {
  constructor(x, y, rng) {
    this.kind = 'orb';
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.radius = ORB_RADIUS;
    this.fall = 40 + rng() * 26;
    this.swayPhase = rng() * Math.PI * 2;
    this.swayAmp = 24 + rng() * 30;
    this.pulse = rng() * Math.PI * 2;
    this.value = 1;
  }

  update(dt, slowFactor, magnet, player) {
    this.pulse += dt * 5;
    this.swayPhase += dt * 1.6;
    this.y += this.fall * dt * slowFactor;
    this.x = this.baseX + Math.sin(this.swayPhase) * this.swayAmp;
    if (magnet) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 320) {
        this.x += (dx / dist) * 340 * dt;
        this.y += (dy / dist) * 340 * dt;
      }
    }
  }

  get offScreen() {
    return this.y > GAME_HEIGHT + 30;
  }

  draw(ctx) {
    const glow = 12 + Math.sin(this.pulse) * 5;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = glow;
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, this.radius + 4);
    grad.addColorStop(0, '#fff7d6');
    grad.addColorStop(0.45, PALETTE.gold);
    grad.addColorStop(1, 'rgba(255, 210, 63, 0.15)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff7d6';
    ctx.beginPath();
    ctx.arc(-2, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export const POWERUP_TYPES = {
  shield: { label: 'SHIELD', color: '#39ff88', seconds: 0 },
  magnet: { label: 'MAGNET', color: '#22e6ff', seconds: 6 },
  slow: { label: 'SLOW-TIME', color: '#c58cff', seconds: 5 },
};

export class PowerUp {
  constructor(x, y, type, rng) {
    this.kind = 'powerup';
    this.type = type;
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.fall = 55;
    this.pulse = rng() * Math.PI * 2;
  }

  update(dt, slowFactor) {
    this.pulse += dt * 4;
    this.y += this.fall * dt * slowFactor;
  }

  get offScreen() {
    return this.y > GAME_HEIGHT + 30;
  }

  draw(ctx) {
    const info = POWERUP_TYPES[this.type];
    const glow = 12 + Math.sin(this.pulse) * 5;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.shadowColor = info.color;
    ctx.shadowBlur = glow;
    ctx.fillStyle = '#0a0e22';
    ctx.strokeStyle = info.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = info.color;
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph = this.type === 'shield' ? 'S' : this.type === 'magnet' ? 'M' : 'T';
    ctx.fillText(glyph, 0, 1);
    ctx.restore();
  }
}

export function spawnOrbRow(count, rng, list) {
  for (let i = 0; i < count; i += 1) {
    list.push(
      new LumenOrb(rangeRandom(rng, 50, GAME_WIDTH - 50), rangeRandom(rng, -120, -20), rng),
    );
  }
}

export function maybeSpawnPowerUp(x, y, rng, list) {
  if (rng() > 0.16) return;
  const types = Object.keys(POWERUP_TYPES);
  const type = types[Math.floor(rng() * types.length)];
  list.push(new PowerUp(x, y, type, rng));
}
