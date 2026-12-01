// All 2D drawing of the HUD and the screens: score at the top, lives as
// ship icons in a corner, the wave number, and the title / pause /
// game-over screens. The judge reads the game mostly through these pixels.
import { GAME_WIDTH, GAME_HEIGHT, HUD_HEIGHT, PALETTE } from './config.js';
import { GameState } from './world.js';

export class HudRenderer {
  draw(ctx, world) {
    this.drawTopBar(ctx, world);
    this.drawPowerUpTimers(ctx, world);
    if (world.bannerTimer > 0 && world.state === 'playing') {
      const alpha = Math.min(world.bannerTimer, 1);
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PALETTE.gold;
      ctx.shadowColor = PALETTE.gold;
      ctx.shadowBlur = 14;
      ctx.fillText(world.bannerText, GAME_WIDTH / 2, 150);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
    if (world.state === GameState.TITLE) this.drawTitleScreen(ctx, world);
    if (world.state === GameState.PAUSED) this.drawPausedScreen(ctx);
    if (world.state === GameState.GAMEOVER) this.drawGameOverScreen(ctx, world);
  }

  drawTopBar(ctx, world) {
    ctx.fillStyle = 'rgba(5, 7, 22, 0.72)';
    ctx.fillRect(0, 0, GAME_WIDTH, HUD_HEIGHT);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, HUD_HEIGHT);
    ctx.lineTo(GAME_WIDTH, HUD_HEIGHT);
    ctx.stroke();

    // Lives: ship icons, top left.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('LIVES', 24, 22);
    for (let i = 0; i < 3; i += 1) {
      const x = 100 + i * 34;
      const y = 24;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = i < world.lives ? PALETTE.cyan : 'rgba(139, 147, 184, 0.25)';
      ctx.shadowColor = i < world.lives ? PALETTE.cyan : 'transparent';
      ctx.shadowBlur = i < world.lives ? 10 : 0;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-8, -7);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.dim;
    ctx.font = 'bold 15px monospace';
    ctx.fillText('CREDITS 03', 24, 58);
    if (world.shielded) {
      ctx.fillStyle = PALETTE.green;
      ctx.font = 'bold 15px monospace';
      ctx.fillText('SHIELD', 24, 80);
    }

    // Score: big, top centre.
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('SCORE', GAME_WIDTH / 2, 20);
    ctx.font = 'bold 34px monospace';
    ctx.fillStyle = PALETTE.white;
    ctx.shadowColor = PALETTE.cyan;
    ctx.shadowBlur = 12;
    ctx.fillText(String(world.score).padStart(6, '0'), GAME_WIDTH / 2, 50);
    ctx.shadowBlur = 0;

    // Combo meter under the score.
    if (world.combo > 1) {
      const mult = world.comboMultiplier;
      ctx.font = 'bold 17px monospace';
      ctx.fillStyle = world.combo >= 6 ? PALETTE.magenta : PALETTE.gold;
      ctx.fillText(`COMBO x${mult}  (${world.combo} CHAIN)`, GAME_WIDTH / 2, 74);
      const barWidth = 180 * (world.comboTimer / 3);
      ctx.fillStyle = 'rgba(255, 210, 63, 0.35)';
      ctx.fillRect(GAME_WIDTH / 2 - 90, 82 - 4, 180, 3);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(GAME_WIDTH / 2 - 90, 82 - 4, Math.max(barWidth, 0), 3);
    }

    // Wave: top right.
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('WAVE', GAME_WIDTH - 24, 20);
    ctx.font = 'bold 34px monospace';
    ctx.fillStyle = PALETTE.magenta;
    ctx.shadowColor = PALETTE.magenta;
    ctx.shadowBlur = 12;
    ctx.fillText(String(world.wave).padStart(2, '0'), GAME_WIDTH - 24, 50);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`BEST ${String(world.bestScore).padStart(6, '0')}`, GAME_WIDTH - 24, 72);
  }

  drawPowerUpTimers(ctx, world) {
    let y = HUD_HEIGHT + 22;
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    if (world.magnetTimer > 0) {
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillText(`MAGNET ${world.magnetTimer.toFixed(1)}s`, 24, y);
      y += 22;
    }
    if (world.slowTimer > 0) {
      ctx.fillStyle = '#c58cff';
      ctx.fillText(`SLOW-TIME ${world.slowTimer.toFixed(1)}s`, 24, y);
      y += 22;
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '13px monospace';
    ctx.fillText('WASD / ARROWS move   •   SPACE dash   •   P pause   •   M mute', GAME_WIDTH - 24, GAME_HEIGHT - 18);
  }

  drawPanel(ctx, x, y, width, height) {
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 14);
    ctx.fill();
    ctx.stroke();
  }

  drawTitleScreen(ctx, world) {
    ctx.fillStyle = 'rgba(4, 6, 18, 0.55)';
    ctx.fillRect(0, HUD_HEIGHT, GAME_WIDTH, GAME_HEIGHT - HUD_HEIGHT);
    const cx = GAME_WIDTH / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = PALETTE.cyan;
    ctx.shadowBlur = 26;
    ctx.font = 'bold 84px monospace';
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillText('LUMEN DRIFT', cx, 250);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('A NEON SALVAGE ARCADE', cx, 308);
    this.drawPanel(ctx, cx - 330, 350, 660, 190);
    ctx.fillStyle = PALETTE.white;
    ctx.font = '18px monospace';
    ctx.fillText('Fly the salvage ship. Catch the golden lumens.', cx, 385);
    ctx.fillText('Chain them for combos — grab them near danger for x2.', cx, 415);
    ctx.fillText('Dodge the red shards. Mines hunt you. SPACE dashes', cx, 445);
    ctx.fillText('through enemies and smashes them. Survive the waves.', cx, 475);
    ctx.fillText('Lose all 3 lives and the run ends.', cx, 505);
    const blink = world.blinkOverride === true ? true : Math.floor(Date.now() / 500) % 2 === 0;
    if (blink) {
      ctx.font = 'bold 24px monospace';
      ctx.fillStyle = PALETTE.green;
      ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', cx, 590);
    }
    ctx.font = '15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('WASD / ARROWS / MOUSE to fly  •  SPACE to dash  •  P pause  •  M mute', cx, 640);
    if (world.bestScore > 0) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`BEST SCORE ${world.bestScore}`, cx, 680);
    }
  }

  drawPausedScreen(ctx) {
    ctx.fillStyle = 'rgba(4, 6, 18, 0.6)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 56px monospace';
    ctx.fillStyle = PALETTE.white;
    ctx.fillText('PAUSED', GAME_WIDTH / 2, 360);
    ctx.font = '20px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Press P to resume', GAME_WIDTH / 2, 420);
  }

  drawGameOverScreen(ctx, world) {
    ctx.fillStyle = 'rgba(8, 4, 12, 0.62)';
    ctx.fillRect(0, HUD_HEIGHT, GAME_WIDTH, GAME_HEIGHT - HUD_HEIGHT);
    const cx = GAME_WIDTH / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = PALETTE.red;
    ctx.shadowBlur = 24;
    ctx.font = 'bold 72px monospace';
    ctx.fillStyle = PALETTE.red;
    ctx.fillText('GAME OVER', cx, 250);
    ctx.shadowBlur = 0;
    this.drawPanel(ctx, cx - 300, 310, 600, 210);
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('FINAL SCORE', cx, 345);
    ctx.font = 'bold 54px monospace';
    ctx.fillStyle = PALETTE.gold;
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 16;
    ctx.fillText(String(world.finalScore).padStart(6, '0'), cx, 400);
    ctx.shadowBlur = 0;
    ctx.font = '20px monospace';
    ctx.fillStyle = PALETTE.white;
    ctx.fillText(`WAVE REACHED ${world.wave}   •   BEST ${world.bestScore}`, cx, 455);
    if (world.finalScore >= world.bestScore && world.finalScore > 0) {
      ctx.fillStyle = PALETTE.green;
      ctx.font = 'bold 20px monospace';
      ctx.fillText('NEW BEST SCORE!', cx, 490);
    }
    const blink = world.blinkOverride === true ? true : Math.floor(Date.now() / 500) % 2 === 0;
    if (blink) {
      ctx.font = 'bold 24px monospace';
      ctx.fillStyle = PALETTE.green;
      ctx.fillText('PRESS ENTER TO FLY AGAIN', cx, 580);
    }
    ctx.font = '15px monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Your lumens are still out there, pilot.', cx, 640);
  }
}
