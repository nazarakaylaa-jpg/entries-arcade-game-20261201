// Deterministic screenshot scenes. ?shot=title | play | storm | end builds
// a fixed, lively frame from the game's own code so the screenshots show
// the game at its best: score on top, lives in a corner, wave number, and
// a game over with the final score. Seeded, so a shot is repeatable.
import { GAME_WIDTH, GAME_HEIGHT } from './config.js';
import { mulberry32, rangeRandom } from './random.js';
import { GameState } from './world.js';
import { Shard, SeekerMine, Spinner } from './enemies.js';
import { LumenOrb, PowerUp } from './orbs.js';

function scatterOrbs(world, rng, count, minY, maxY) {
  for (let i = 0; i < count; i += 1) {
    const orb = new LumenOrb(rangeRandom(rng, 70, GAME_WIDTH - 70), rangeRandom(rng, minY, maxY), rng);
    orb.fall = 0;
    world.orbs.push(orb);
  }
}

function scatterShards(world, rng, count, minY, maxY) {
  for (let i = 0; i < count; i += 1) {
    const shard = new Shard(
      rangeRandom(rng, 60, GAME_WIDTH - 60),
      rangeRandom(rng, minY, maxY),
      0,
      18 + rng() * 16,
      rng,
    );
    shard.vy = 0;
    shard.vx = 0;
    world.enemies.push(shard);
  }
}

function placePlayerMidDash(world, x, y, angle) {
  world.player.x = x;
  world.player.y = y;
  world.player.angle = angle;
  world.player.vx = Math.cos(angle) * 700;
  world.player.vy = Math.sin(angle) * 700;
  world.player.dashTimer = 0.12;
  world.player.dashCooldown = 1.2;
  for (let i = 0; i < 18; i += 1) {
    world.player.trail.push({
      x: x - Math.cos(angle) * i * 12,
      y: y - Math.sin(angle) * i * 12,
      life: 0.28 - i * 0.012,
    });
  }
}

export function applyScreenshotScene(world, shot, seed) {
  const rng = mulberry32(seed);
  if (shot === 'title') {
    world.state = GameState.TITLE;
    world.blinkOverride = true;
    scatterOrbs(world, rng, 5, 180, 500);
    scatterShards(world, rng, 4, 160, 420);
    world.bestScore = 18720;
    return;
  }
  if (shot === 'play') {
    world.startGame();
    world.score = 12450;
    world.bestScore = 18720;
    world.wave = 4;
    world.waveTimer = 18;
    world.lives = 3;
    world.combo = 7;
    world.comboTimer = 2.4;
    world.player.invulnTimer = 5;
    world.orbs = [];
    world.enemies = [];
    scatterOrbs(world, rng, 9, 180, 560);
    // Shards in fixed spots, clear of the ship's dash path (640,520 -> ~830,420).
    const shardSpots = [
      [180, 220, 24], [240, 480, 30], [480, 300, 20],
      [1080, 260, 28], [1120, 480, 22], [950, 640, 26], [300, 650, 20],
    ];
    for (const [sx, sy, sr] of shardSpots) {
      const shard = new Shard(sx, sy, 0, sr, rng);
      shard.vy = 0;
      shard.vx = 0;
      world.enemies.push(shard);
    }
    world.enemies.push(new SeekerMine(980, 300, rng));
    world.enemies.push(new Spinner(420, 320, 120, rng));
    placePlayerMidDash(world, 640, 520, -0.5);
    world.particles.burst(700, 470, '#ffd23f', 14, 180);
    world.particles.addScoreText(700, 440, '+400 DANGER!', '#ff2e88');
    world.showBanner('WAVE 4 — FASTER! +1000');
    world.bannerTimer = 2.2;
    return;
  }
  if (shot === 'storm') {
    world.startGame();
    world.score = 31280;
    world.bestScore = 31280;
    world.wave = 7;
    world.waveTimer = 9;
    world.lives = 2;
    world.combo = 10;
    world.comboTimer = 2.8;
    world.player.invulnTimer = 5;
    world.shielded = true;
    world.magnetTimer = 4.2;
    world.slowTimer = 3.1;
    world.orbs = [];
    world.enemies = [];
    scatterOrbs(world, rng, 12, 150, 600);
    scatterShards(world, rng, 9, 130, 520);
    world.enemies.push(new SeekerMine(300, 260, rng));
    world.enemies.push(new SeekerMine(1020, 420, rng));
    world.enemies.push(new Spinner(560, 240, 150, rng));
    world.enemies.push(new Spinner(820, 480, 150, rng));
    world.powerUps.push(new PowerUp(880, 300, 'magnet', rng));
    placePlayerMidDash(world, 560, 560, -1.1);
    world.particles.burst(620, 500, '#22e6ff', 18, 220);
    world.particles.addScoreText(620, 470, '+1300 SMASH!', '#22e6ff');
    world.showBanner('WAVE 7 — STORM SURGE!');
    world.bannerTimer = 2.2;
    return;
  }
  if (shot === 'end') {
    world.startGame();
    world.blinkOverride = true;
    world.score = 18720;
    world.wave = 6;
    world.lives = 0;
    world.finalScore = 18720;
    world.bestScore = 18720;
    world.enemies = [];
    world.orbs = [];
    scatterOrbs(world, rng, 4, 180, 420);
    scatterShards(world, rng, 3, 160, 400);
    world.player.x = 640;
    world.player.y = 560;
    world.particles.burst(640, 560, '#22e6ff', 30, 320);
    world.state = GameState.GAMEOVER;
  }
}
