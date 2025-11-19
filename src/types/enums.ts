// Core enums for the Innovation game
// export enum GameStatus {
//   LOBBY,
//   STARTED,
//   ACTIVE,
//   COMPLETED
// }

// export enum GameMode {
//   FFA,  // Free for all
//   TEAM  // team mode
// }

export enum CardSet {
  BASE = 'base',
  ECHOES = 'echoes',
  FIGURES = 'figures',
  CITIES = 'cities',
  ARTIFACTS = 'artifacts',
  UNSEEN = 'unseen'
}

export enum PlayerStatus {
  ACTIVE,
  WAITING,
  RESIGNED
}

export enum EventTrigger {
  ONDRAW,
  ONMELD,
  WHENMELD,
  ONDOGMA,
  ONACHIEVE,
  ONTUCK,
  ONSCORE,
  ONRETURN,
  ONJUNK,
  ONFORESHADOW
}

export enum RulesScope {
  INTRINSIC,
  DOGMA
}

export enum CardColor {
  RED,
  BLUE,
  GREEN,
  YELLOW,
  PURPLE
}

export enum IconType {
  CASTLE = 'castle',
  CROWN = 'crown',
  LEAF = 'leaf',
  LIGHTBULB = 'lightbulb',
  FACTORY = 'factory',
  CLOCK = 'clock',
  UNSEEN = 'unseen'
}

export enum SplayDirection {
  NONE = 'none',
  LEFT = 'left',
  RIGHT = 'right',
  UP = 'up',
  ASLANT = 'aslant'
}

export enum ActionType {
  DRAW,
  MELD,
  DOGMA,
  ACHIEVE,
  DECREE
}

export enum DogmaEffectType {
  NON_DEMAND,
  DEMAND,
  COMPEL
}

export enum BaseSpecialAchievement {
  MONUMENT,
  EMPIRE,
  WORLD,
  WONDER,
  UNIVERSE
}

export enum EchosSpecialAchievement {
  SUPREMACY,
  DESTINY,
  WEALTH,
  HERITAGE,
  HISTORY
}

export enum Decrees {
  ADVANCEMENT,
  EXPANSION,
  RIVALRY,
  TRADE,
  WAR
}

export enum CitiesSpecialAchievement {
  TRADITION,
  REPUTE,
  FAME,
  GLORY,
  VICTORY
}

export enum UnseenSpecialAchievement {
  CONFIDENCE,
  ZEN,
  ANONYMITY,
  FOLKLORE,
  MYSTERY
}