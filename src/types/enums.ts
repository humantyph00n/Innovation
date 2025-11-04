/**
 * Core enums for the Innovation game
 */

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

export enum CardSet {
  BASE = 'base',
  ECHOES = 'echoes',
  FIGURES = 'figures',
  CITIES = 'cities',
  ARTIFACTS = 'artifacts',
  UNSEEN = 'unseen'
}

export enum PlayerStatus {
  ACTIVE = 'active',
  WAITING = 'waiting',
  RESIGNED = 'resigned'
}

export enum EventTrigger {
  ONDRAW = 'onDraw',
  ONMELD = 'onMeld',
  WHENMELD = 'whenMeld',
  ONDOGMA = 'onDogma',
  ONACHIEVE = 'onAchieve',
  ONTUCK = 'onTuck',
  ONSCORE = 'onScore',
  ONRETURN = 'onReturn',
  ONJUNK = 'onJunk',
  ONFORESHADOW = 'onForeshadow'
}

export enum RulesScope {
  INTRINSIC = 'intrinsic',
  DOGMA = 'dogma'
}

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
  DRAW = 'draw',
  MELD = 'meld',
  DOGMA = 'dogma',
  ACHIEVE = 'achieve',
  DECREE = 'decree'
}

export enum DogmaEffectType {
  NON_DEMAND = 'nonDemand',
  DEMAND = 'demand',
  COMPEL = 'compel'
}

export enum BaseSpecialAchievement {
  MONUMENT = 'monument',
  EMPIRE = 'empire',
  WORLD = 'world',
  WONDER = 'wonder',
  UNIVERSE = 'universe'
}

export enum EchosSpecialAchievement {
  SUPREMACY = 'supremacy',
  DESTINY = 'destiny',
  WEALTH = 'wealth',
  HERITAGE = 'heritage',
  HISTORY = 'history'
}

export enum CitiesSpecialAchievement {
  TRADITION = 'tradition',
  REPUTE = 'repute',
  FAME = 'fame',
  GLORY = 'glory',
  VICTORY = 'victory'
}

export enum UnseenSpecialAchievement {
  CONFIDENCE = 'confidence',
  ZEN = 'zen',
  ANONYMITY = 'anonymity',
  FOLKLORE = 'folklore',
  MYSTERY = 'mystery'
}

export enum Decrees {
  ADVANCEMENT = 'advancement',
  EXPANSION = 'expansion',
  RIVALRY = 'rivalry',
  TRADE = 'trade',
  WAR = 'war'
}