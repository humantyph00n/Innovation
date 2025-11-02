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
  UP = 'up',
  ASLANT = 'aslant'
}

export enum CardSet {
  BASE = 'base',
  ECHOES = 'echoes',
  FIGURES = 'figures',
  CITIES = 'cities',
  ARTIFACTS = 'artifacts',
  UNSEEN = 'unseen'
}

export enum GameStatus {
  LOBBY = 'lobby',
  STARTED = 'started',
  ACTIVE = 'active',
  COMPLETED = 'completed'
}

export enum GameMode {
  FFA = 'ffa',  // Free for all
  TEAM = 'team'  // team mode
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
  ACHIEVE = 'achieve',
  DECREE = 'decree'
}

export enum DogmaEffectType {
  NON_DEMAND = 'non_demand',
  DEMAND = 'demand',
  COMPEL = 'compel'
}

export enum SpecialAchievement {
  MONUMENT = 'monument',
  EMPIRE = 'empire',
  WORLD = 'world',
  WONDER = 'wonder',
  UNIVERSE = 'universe'
}