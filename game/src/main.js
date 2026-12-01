// Bootstrap and the game loop: fixed logical resolution 1280x800, scaled to
// the window, capped delta so a tab switch never teleports the ship.
import { GAME_WIDTH, GAME_HEIGHT } from './config.js';
import { InputHandler } from './input.js';
import { SoundEngine } from './audio.js';
import { GameWorld, GameState } from './world.js';
import { HudRenderer } from './render.js';
import { applyScreenshotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / GAME_WIDTH, window.innerHeight / GAME_HEIGHT);
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
  canvas.style.width = `${Math.floor(GAME_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(GAME_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const input = new InputHandler(canvas);
const sound = new SoundEngine();
const world = new GameWorld(sound);
const hud = new HudRenderer();

input.onFirstGesture = () => sound.ensureContext();

// Screenshot scenes (?shot=...) set up a fixed, lively frame for the maker.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  applyScreenshotScene(world, shotName, parseInt(params.get('seed') || '7', 10));
  world.state = world.state === GameState.GAMEOVER ? GameState.GAMEOVER : world.state;
}

let lastTime = performance.now();

function handleKeys() {
  if (input.wasPressed('enter') || input.wasPressed('click')) {
    if (world.state === GameState.TITLE || world.state === GameState.GAMEOVER) {
      sound.ensureContext();
      world.startGame();
      input.clearPresses();
      return;
    }
  }
  if (input.wasPressed(' ')) {
    if (world.state === GameState.PLAYING && world.player.tryDash()) {
      sound.playDash();
    }
  }
  if (input.wasPressed('p')) world.togglePause();
  if (input.wasPressed('m')) {
    sound.ensureContext();
    sound.setMuted(!sound.muted);
  }
  if (input.wasPressed('r') && world.state === GameState.GAMEOVER) {
    world.startGame();
  }
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  try {
    handleKeys();
    world.update(dt, input);
    const shake = world.particles.shakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);
    world.particles.drawBackground(ctx);
    for (const orb of world.orbs) orb.draw(ctx);
    for (const powerUp of world.powerUps) powerUp.draw(ctx);
    for (const enemy of world.enemies) enemy.draw(ctx);
    if (world.state === GameState.PLAYING || world.state === GameState.PAUSED) world.player.draw(ctx);
    world.particles.drawForeground(ctx);
    ctx.restore();
    hud.draw(ctx, world);
  } catch (err) {
    // Never let one bad frame kill the loop: log it and keep playing.
    console.error(err);
  }
  if (statusLine) {
    statusLine.textContent =
      `Lumen Drift. Score ${world.score}. Wave ${world.wave}. Lives ${world.lives}. ` +
      `${world.state === GameState.GAMEOVER ? `Game over. Final score ${world.finalScore}.` : ''}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
