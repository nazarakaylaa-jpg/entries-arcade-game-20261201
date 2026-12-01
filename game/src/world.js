// The world: game state machine, waves, scoring, combos, collisions and
// power-up timers. It owns every entity list and turns input into outcomes.
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  HUD_HEIGHT,
  PLAYER_START_LIVES,
  ORB_BASE_SCORE,
  COMBO_WINDOW,
  COMBO_MAX,
  DANGER_RADIUS,
  DANGER_BONUS_MULT,
  DASH_KILL_SCORE,
  WAVE_DURATION,
  INVULN_TIME,
  MAGNET_DURATION,
  SLOW_DURATION,
  PALETTE,
} from './config.js';
import { PlayerShip } from './player.js';
import { spawnWaveEnemies } from './enemies.js';
import { LumenOrb, PowerUp, POWERUP_TYPES, spawnOrbRow, maybeSpawnPowerUp } from './orbs.js';
import { ParticleField } from './particles.js';
import { distance } from './random.js';

export const GameState = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAMEOVER: 'gameover',
};

export class GameWorld {
  constructor(sound) {
    this.sound = sound;
    this.player = new PlayerShip();
    this.particles = new ParticleField();
    this.state = GameState.TITLE;
    this.enemies = [];
    this.orbs = [];
    this.powerUps = [];
    this.score = 0;
    this.bestScore = 0;
    this.lives = PLAYER_START_LIVES;
    this.wave = 1;
    this.waveTimer = WAVE_DURATION;
    this.combo = 0;
    this.comboTimer = 0;
    this.orbChain = 0;
    this.magnetTimer = 0;
    this.slowTimer = 0;
    this.shielded = false;
    this.bannerText = '';
    this.bannerTimer = 0;
    this.gameOverTimer = 0;
    this.finalScore = 0;
    this.orbSpawnTimer = 0;
    this.rng = Math.random;
    try {
      const saved = window.localStorage.getItem('lumen-drift-best');
      if (saved) this.bestScore = parseInt(saved, 10) || 0;
    } catch {
      this.bestScore = 0;
    }
  }

  startGame() {
    this.player.reset();
    this.enemies = [];
    this.orbs = [];
    this.powerUps = [];
    this.score = 0;
    this.lives = PLAYER_START_LIVES;
    this.wave = 1;
    this.waveTimer = WAVE_DURATION;
    this.combo = 0;
    this.comboTimer = 0;
    this.orbChain = 0;
    this.magnetTimer = 0;
    this.slowTimer = 0;
    this.shielded = false;
    this.orbSpawnTimer = 0;
    this.state = GameState.PLAYING;
    this.showBanner(`WAVE 1 — COLLECT THE LUMENS`);
    spawnWaveEnemies(1, this.rng, this.enemies);
    spawnOrbRow(6, this.rng, this.orbs);
  }

  showBanner(text) {
    this.bannerText = text;
    this.bannerTimer = 2.2;
  }

  get slowFactor() {
    return this.slowTimer > 0 ? 0.45 : 1;
  }

  get comboMultiplier() {
    return 1 + Math.min(this.combo, COMBO_MAX);
  }

  update(dt, input) {
    this.particles.update(dt);
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.state === GameState.TITLE || this.state === GameState.GAMEOVER) {
      // Idle drift behind the title / game-over screens.
      for (const enemy of this.enemies) enemy.update(dt, 1, this.player);
      for (const orb of this.orbs) orb.update(dt, 1, false, this.player);
      this.enemies = this.enemies.filter((e) => !e.offScreen);
      this.orbs = this.orbs.filter((o) => !o.offScreen);
      if (this.state === GameState.TITLE && this.enemies.length < 3 && Math.random() < 0.02) {
        spawnWaveEnemies(1, Math.random, this.enemies);
      }
      if (this.state === GameState.TITLE && this.orbs.length < 4 && Math.random() < 0.03) {
        spawnOrbRow(2, Math.random, this.orbs);
      }
      return;
    }
    if (this.state === GameState.PAUSED) return;

    // Timers.
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.magnetTimer > 0) this.magnetTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;

    // Wave clock: a wave ends, the next begins harder.
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      this.wave += 1;
      this.waveTimer = WAVE_DURATION;
      this.score += 250 * this.wave;
      this.showBanner(`WAVE ${this.wave} — FASTER! +${250 * this.wave}`);
      this.sound.playWaveClear();
      spawnWaveEnemies(this.wave, this.rng, this.enemies);
    }

    // A steady trickle of orbs so there is always something to chase.
    this.orbSpawnTimer -= dt;
    if (this.orbSpawnTimer <= 0) {
      this.orbSpawnTimer = 0.9;
      spawnOrbRow(1 + Math.floor(this.rng() * 2), this.rng, this.orbs);
    }

    this.player.update(dt, input, this.slowFactor);
    if (this.player.thrusting) {
      this.particles.thrust(this.player.x, this.player.y, this.player.angle);
    }

    const magnet = this.magnetTimer > 0;
    for (const enemy of this.enemies) enemy.update(dt, this.slowFactor, this.player);
    for (const orb of this.orbs) orb.update(dt, this.slowFactor, magnet, this.player);
    for (const powerUp of this.powerUps) powerUp.update(dt, this.slowFactor);
    this.enemies = this.enemies.filter((e) => !e.offScreen);
    this.orbs = this.orbs.filter((o) => !o.offScreen);
    this.powerUps = this.powerUps.filter((p) => !p.offScreen);

    this.checkOrbPickups();
    this.checkPowerUpPickups();
    this.checkEnemyCollisions();
    this.checkDashKills();
  }

  checkOrbPickups() {
    const player = this.player;
    for (let i = this.orbs.length - 1; i >= 0; i -= 1) {
      const orb = this.orbs[i];
      if (distance(player.x, player.y, orb.x, orb.y) > player.radius + orb.radius + 6) continue;
      this.orbs.splice(i, 1);
      this.combo += 1;
      this.comboTimer = COMBO_WINDOW;
      this.orbChain += 1;
      let gained = ORB_BASE_SCORE * this.comboMultiplier;
      let label = `+${gained}`;
      let nearEnemy = false;
      for (const enemy of this.enemies) {
        if (distance(orb.x, orb.y, enemy.x, enemy.y) < DANGER_RADIUS + enemy.radius) {
          nearEnemy = true;
          break;
        }
      }
      if (nearEnemy) {
        gained *= DANGER_BONUS_MULT;
        label = `+${gained} DANGER!`;
        this.sound.playDangerBonus();
      } else {
        this.sound.playPickup(this.combo);
      }
      this.score += gained;
      this.particles.burst(orb.x, orb.y, PALETTE.gold, 10, 160);
      this.particles.addScoreText(orb.x, orb.y - 14, label, nearEnemy ? PALETTE.magenta : PALETTE.gold);
      // Every 12th orb drops a power-up chance.
      if (this.orbChain % 12 === 0) maybeSpawnPowerUp(orb.x, orb.y, this.rng, this.powerUps);
    }
  }

  checkPowerUpPickups() {
    const player = this.player;
    for (let i = this.powerUps.length - 1; i >= 0; i -= 1) {
      const powerUp = this.powerUps[i];
      if (distance(player.x, player.y, powerUp.x, powerUp.y) > player.radius + powerUp.radius + 6) continue;
      this.powerUps.splice(i, 1);
      const info = POWERUP_TYPES[powerUp.type];
      if (powerUp.type === 'shield') this.shielded = true;
      if (powerUp.type === 'magnet') this.magnetTimer = MAGNET_DURATION;
      if (powerUp.type === 'slow') this.slowTimer = SLOW_DURATION;
      this.score += 150;
      this.showBanner(`${info.label} ACTIVE! +150`);
      this.sound.playPowerup();
      this.particles.burst(powerUp.x, powerUp.y, info.color, 16, 200);
    }
  }

  checkEnemyCollisions() {
    const player = this.player;
    if (player.invulnTimer > 0) return;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (distance(player.x, player.y, enemy.x, enemy.y) > player.radius + enemy.radius - 4) continue;
      this.enemies.splice(i, 1);
      this.particles.burst(enemy.x, enemy.y, PALETTE.red, 22, 260);
      this.particles.shake(9, 0.35);
      if (this.shielded) {
        this.shielded = false;
        this.showBanner('SHIELD ABSORBED THE HIT!');
        this.sound.playHit();
        player.invulnTimer = INVULN_TIME;
        continue;
      }
      this.loseLife(enemy);
      break;
    }
  }

  checkDashKills() {
    const player = this.player;
    if (player.dashTimer <= 0) return;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (distance(player.x, player.y, enemy.x, enemy.y) > player.radius + enemy.radius + 14) continue;
      this.enemies.splice(i, 1);
      const gained = DASH_KILL_SCORE * this.comboMultiplier;
      this.score += gained;
      this.particles.burst(enemy.x, enemy.y, PALETTE.cyan, 18, 240);
      this.particles.addScoreText(enemy.x, enemy.y - 12, `+${gained} SMASH!`, PALETTE.cyan);
      this.sound.playExplosion();
    }
  }

  loseLife(enemy) {
    this.lives -= 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.player.invulnTimer = INVULN_TIME;
    this.sound.playHit();
    this.particles.burst(this.player.x, this.player.y, PALETTE.cyan, 26, 300);
    if (this.lives <= 0) {
      this.endGame();
    } else {
      this.showBanner(`HULL BREACH! ${this.lives} ${this.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`);
    }
  }

  endGame() {
    this.finalScore = this.score;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        window.localStorage.setItem('lumen-drift-best', String(this.bestScore));
      } catch {
        // Storage may be unavailable; the best score still shows this run.
      }
    }
    this.state = GameState.GAMEOVER;
    this.gameOverTimer = 0;
    this.sound.playGameOver();
    this.particles.shake(12, 0.6);
    this.particles.burst(this.player.x, this.player.y, PALETTE.cyan, 40, 380);
  }

  togglePause() {
    if (this.state === GameState.PLAYING) this.state = GameState.PAUSED;
    else if (this.state === GameState.PAUSED) this.state = GameState.PLAYING;
  }
}
