// Enemies: tumbling shards, homing seeker mines and sweeping spinners.
// Each kind moves differently so the player reads the threat at a glance:
// red shards fall, magenta mines hunt, gold spinners sweep sideways.
import { GAME_WIDTH, GAME_HEIGHT, HUD_HEIGHT, PALETTE } from './config.js';
import { rangeRandom } from './random.js';

export class Shard {
  constructor(x, y, speed, radius, rng) {
    this.kind = 'shard';
    this.x = x;
    this.y = y;
    this.vx = rangeRandom(rng, -40, 40);
    this.vy = speed;
    this.radius = radius;
    this.rotation = rangeRandom(rng, 0, Math.PI * 2);
    this.spin = rangeRandom(rng, -2.4, 2.4);
    this.vertices = 5 + Math.floor(rng() * 3);
    this.jagged = [];
    for (let i = 0; i < this.vertices; i += 1) {
      this.jagged.push(rangeRandom(rng, 0.6, 1.15));
    }
  }

  update(dt, slowFactor) {
    this.x += this.vx * dt * slowFactor;
    this.y += this.vy * dt * slowFactor;
    this.rotation += this.spin * dt * slowFactor;
    if (this.x < -40) this.x = GAME_WIDTH + 30;
    if (this.x > GAME_WIDTH + 40) this.x = -30;
  }

  get offScreen() {
    return this.y > GAME_HEIGHT + 60;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.shadowColor = PALETTE.red;
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#3a0d16';
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < this.vertices; i += 1) {
      const angle = (i / this.vertices) * Math.PI * 2;
      const r = this.radius * this.jagged[i];
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export class SeekerMine {
  constructor(x, y, rng) {
    this.kind = 'seeker';
    this.x = x;
    this.y = y;
    this.radius = 15;
    this.speed = 78 + rng() * 40;
    this.pulse = rng() * Math.PI * 2;
    this.vx = 0;
    this.vy = 0;
  }

  update(dt, slowFactor, player) {
    if (!player) return;
    this.pulse += dt * 6;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    this.vx += (dx / dist) * this.speed * dt * 2.2;
    this.vy += (dy / dist) * this.speed * dt * 2.2;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.speed) {
      this.vx = (this.vx / speed) * this.speed;
      this.vy = (this.vy / speed) * this.speed;
    }
    this.x += this.vx * dt * slowFactor;
    this.y += this.vy * dt * slowFactor;
    this.x = Math.max(20, Math.min(GAME_WIDTH - 20, this.x));
    this.y = Math.max(HUD_HEIGHT + 10, Math.min(GAME_HEIGHT - 20, this.y));
  }

  get offScreen() {
    return false;
  }

  draw(ctx) {
    const glow = 10 + Math.sin(this.pulse) * 6;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.shadowColor = PALETTE.magenta;
    ctx.shadowBlur = glow;
    ctx.fillStyle = '#2b0718';
    ctx.strokeStyle = PALETTE.magenta;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.rotate(this.pulse * 0.4);
    ctx.strokeStyle = PALETTE.magenta;
    for (let i = 0; i < 4; i += 1) {
      const angle = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * this.radius, Math.sin(angle) * this.radius);
      ctx.lineTo(Math.cos(angle) * (this.radius + 7), Math.sin(angle) * (this.radius + 7));
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.magenta;
    ctx.beginPath();
    ctx.arc(0, 0, 4 + Math.sin(this.pulse) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class Spinner {
  constructor(x, y, speed, rng) {
    this.kind = 'spinner';
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.radius = 17;
    this.speed = speed;
    this.direction = rng() > 0.5 ? 1 : -1;
    this.rotation = 0;
    this.swayPhase = rng() * Math.PI * 2;
    this.swayAmp = 40 + rng() * 50;
  }

  update(dt, slowFactor) {
    this.rotation += dt * 3.2 * slowFactor;
    this.swayPhase += dt * 1.4;
    this.x += this.speed * this.direction * dt * slowFactor;
    this.y = this.baseY + Math.sin(this.swayPhase) * this.swayAmp;
    if (this.x < 30) this.direction = 1;
    if (this.x > GAME_WIDTH - 30) this.direction = -1;
  }

  get offScreen() {
    return false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = PALETTE.gold;
    ctx.fillStyle = '#2e2305';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.radius, -6);
      ctx.lineTo(this.radius + 6, 0);
      ctx.lineTo(this.radius, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Spawns enemies for a wave: shards always, seekers from wave 2, spinners
// from wave 3, counts and speeds rising with the wave number.
export function spawnWaveEnemies(wave, rng, list) {
  const shardCount = 5 + wave * 2;
  for (let i = 0; i < shardCount; i += 1) {
    list.push(
      new Shard(
        rangeRandom(rng, 40, GAME_WIDTH - 40),
        rangeRandom(rng, -260, -40),
        90 + wave * 14 + rng() * 60,
        16 + rng() * 18,
        rng,
      ),
    );
  }
  if (wave >= 2) {
    const seekers = Math.min(1 + Math.floor(wave / 2), 4);
    for (let i = 0; i < seekers; i += 1) {
      list.push(new SeekerMine(rangeRandom(rng, 60, GAME_WIDTH - 60), rangeRandom(rng, 120, 240), rng));
    }
  }
  if (wave >= 3) {
    const spinners = Math.min(wave - 2, 4);
    for (let i = 0; i < spinners; i += 1) {
      list.push(new Spinner(rangeRandom(rng, 80, GAME_WIDTH - 80), rangeRandom(rng, 160, 420), 90 + wave * 10, rng));
    }
  }
}
