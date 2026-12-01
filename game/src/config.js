// LUMEN DRIFT — tuning constants and palette. One place for every number
// a designer would reach for: speeds, spawn rates, scoring and colours.
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const HUD_HEIGHT = 84;

export const PLAYER_RADIUS = 16;
export const PLAYER_ACCEL = 2400;
export const PLAYER_MAX_SPEED = 460;
export const PLAYER_DRAG = 2.6;
export const PLAYER_START_LIVES = 3;
export const DASH_SPEED = 980;
export const DASH_TIME = 0.16;
export const DASH_COOLDOWN = 2.4;
export const DASH_KILL_SCORE = 100;
export const INVULN_TIME = 2.0;

export const ORB_RADIUS = 11;
export const ORB_BASE_SCORE = 50;
export const ORB_FALL_SPEED = 46;
export const COMBO_WINDOW = 3.0;
export const COMBO_MAX = 12;
export const DANGER_RADIUS = 110;
export const DANGER_BONUS_MULT = 2;

export const WAVE_DURATION = 26;
export const SHARD_BASE_COUNT = 5;
export const SEEKER_FIRST_WAVE = 2;
export const SPINNER_FIRST_WAVE = 3;

export const POWERUP_CHANCE = 0.16;
export const MAGNET_DURATION = 6;
export const SLOW_DURATION = 5;

export const PALETTE = {
  spaceTop: '#070716',
  spaceBottom: '#12082e',
  nebulaCyan: 'rgba(34, 230, 255, 0.10)',
  nebulaMagenta: 'rgba(255, 46, 136, 0.08)',
  nebulaGold: 'rgba(255, 210, 63, 0.07)',
  cyan: '#22e6ff',
  magenta: '#ff2e88',
  gold: '#ffd23f',
  green: '#39ff88',
  red: '#ff4d5e',
  white: '#f4f7ff',
  dim: '#8b93b8',
  panel: 'rgba(10, 14, 34, 0.82)',
  panelEdge: 'rgba(34, 230, 255, 0.45)',
};
