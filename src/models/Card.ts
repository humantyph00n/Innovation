import { CardColor, IconType, CardSet, DogmaEffectType } from '../types/enums';

/**
 * Represents the icon positions on a card
 */
export interface CardIcons {
  topLeft?: IconType;      // Row 1 left - visible when splayed right
  topCenter?: IconType;  // Row 1 center - visible when top card
  topRight?: IconType;   // Row 1 right - visible when splayed left or top card
  bottomLeft?: IconType;    // Row 2 left - visible when splayed right or up
  bottomCenter?: IconType;  // Row 2 center - visible when splayed up
  bottomRight?: IconType;   // Row 2 right - visible when splayed left or up
}

/**
 * Represents a single effect within a Dogma
 */
export interface DogmaEffect {
  type: DogmaEffectType;
  text: string;
  actions?: string[];           // List of action identifiers for the rules engine
  conditions?: Record<string, any>;  // Conditions for the effect
}

/**
 * Represents the complete Dogma of a card
 */
export interface Dogma {
  iconType: IconType;  // The icon type that triggers sharing/immunity
  effects: DogmaEffect[];
}

/**
 * Represents a card in the Innovation game
 */
export class Card {
  public readonly id: string;
  public readonly set: CardSet;
  public readonly name: string;
  public readonly age: number;
  public readonly color: CardColor;
  public readonly icons: CardIcons;
  public readonly dogma: Dogma;

  constructor(data: {
    id: string;
    set: CardSet;
    name: string;
    age: number;
    color: CardColor;
    icons: CardIcons;
    dogma: Dogma;
  }) {
    this.id = data.id;
    this.set = data.set;
    this.name = data.name;
    this.age = data.age;
    this.color = data.color;
    this.icons = data.icons;
    this.dogma = data.dogma;
  }

  /**
   * Get all icon types present on this card
   */
  public getIconTypes(): IconType[] {
    const types: IconType[] = [];
    if (this.icons.topLeft) types.push(this.icons.topLeft);
    if (this.icons.topCenter) types.push(this.icons.topCenter);
    if (this.icons.topRight) types.push(this.icons.topRight);
    if (this.icons.bottomLeft) types.push(this.icons.bottomLeft);
    if (this.icons.bottomCenter) types.push(this.icons.bottomCenter);
    if (this.icons.bottomRight) types.push(this.icons.bottomRight);
    return types;
  }

  /**
   * Count total icons on this card
   */
  public getTotalIconCount(): number {
    return this.getIconTypes().length;
  }

  /**
   * Count icons of a specific type on this card
   */
  public countIconType(type: IconType): number {
    return this.getIconTypes().filter(icon => icon === type).length;
  }

  /**
   * Check if this card has a specific icon type
   */
  public hasIconType(type: IconType): boolean {
    return this.getIconTypes().includes(type);
  }

  /**
   * Check if this is an expansion card
   */
  public isExpansionCard(): boolean {
    return this.set !== CardSet.BASE;
  }

  /**
   * Get a display string for the card
   */
  public toString(): string {
    return `${this.name} (Age ${this.age}, ${this.color})`;
  }

  /**
   * Create a Card instance from JSON data
   */
  public static fromJSON(json: any): Card {
    return new Card({
      id: json.id,
      set: json.set,
      name: json.name,
      age: json.age,
      color: json.color,
      icons: json.icons,
      dogma: json.dogma
    });
  }

  /**
   * Convert the card to a JSON-serializable object
   */
  public toJSON(): Record<string, any> {
    return {
      id: this.id,
      set: this.set,
      name: this.name,
      age: this.age,
      color: this.color,
      icons: this.icons,
      dogma: this.dogma
    };
  }
}