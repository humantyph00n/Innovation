/**
 * Core enums for the Innovation game
 */

export enum CardColor {
  RED = 'red',
  BLUE = 'blue',
  GREEN = 'green',
  YELLOW = 'yellow',
  PURPLE = 'purple'
}

export enum IconType {
  CASTLE = 'castle',
  CROWN = 'crown',
  LEAF = 'leaf',
  LIGHTBULB = 'lightbulb',
  FACTORY = 'factory',
  CLOCK = 'clock'
}

export enum SplayDirection {
  NONE = 'none',
  LEFT = 'left',
  RIGHT = 'right',
  UP = 'up'
}

export enum CardSet {
  BASE = 'base',
  ECHOES = 'echoes',
  CITIES = 'cities',
  ARTIFACTS = 'artifacts',
  FIGURES = 'figures'
}

export enum GameStatus {
  LOBBY = 'lobby',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed'
}

export enum GameMode {
  FFA = 'ffa',  // Free for all
  TEAM = 'team'  // 2v2 team mode
}

export enum PlayerStatus {
  ACTIVE = 'active',
  WAITING = 'waiting',
  RESIGNED = 'resigned'
}

export enum ActionType {
  DRAW = 'draw',
  MELD = 'meld',
  DOGMA = 'dogma',
  ACHIEVE = 'achieve'
}

export enum DogmaEffectType {
  DEMAND = 'demand',
  NON_DEMAND = 'non_demand'
}

export enum SpecialAchievement {
  MONUMENT = 'monument',
  EMPIRE = 'empire',
  WORLD = 'world',
  WONDER = 'wonder',
  UNIVERSE = 'universe'
}