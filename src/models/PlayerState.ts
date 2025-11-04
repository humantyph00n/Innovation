import { Card } from './Card';
import { Stack } from './Stack';
import { CardColor, IconType, PlayerStatus } from '../types/enums';

/**
 * Represents a player state in a game of Innovation
 */
export class PlayerState {
  public readonly userId: number;
  public readonly username: string;
  public position: number;
  public status: PlayerStatus;
  
  private hand: Card[];
  private stacks: Stack[];
  private scorePile: Card[];
  private achievements: Card[];

  private forecast: Card[];
  private decree: Card;
  private onDisplay: Card;
  private inShowcase: Card[];
  private safe: Card;

  constructor(data: {
    userId: number;
    username: string;
    position: number;
    status: PlayerStatus;
    hand: Card[];
    stacks: Stack[];
    scorePile: Card[];
    achievements: Card[];
    forecast: Card[];
    decree: Card;
    onDisplay: Card;
    inShowcase: Card[];
    safe: Card;
  }) {
    this.userId = data.userId;
    this.username = data.username;
    this.position = data.position;
    this.status = data.status || PlayerStatus.WAITING;
    
    this.hand = [];
    this.stacks = [];  // Start with empty array, stacks are created as needed
    this.scorePile = [];
    this.achievements = [];
    this.forecast = [];
    this.decree;
    this.onDisplay;
    this.inShowcase = [];
    this.safe;
  }

  public GetID(): number {
    return this.userId;
  }

  /**
   * Get cards in hand
   */
  public getHand(): Card[] {
    return [...this.hand];
  }

  /**
   * Add a card to hand
   */
  public addToHand(card: Card): void {
    this.hand.push(card);
  }

  /**
   * Remove a card from hand
   */
  public removeFromHand(cardId: string): Card | null {
    const index = this.hand.findIndex(c => c.id === cardId);
    if (index === -1) return null;
    
    const [card] = this.hand.splice(index, 1);
    return card;
  }

  /**
   * Check if player has a card with specific icon in hand
   */
  public hasIconInHand(iconType: IconType): boolean {
    return this.hand.some(card => card.hasIconType(iconType));
  }

  /**
   * Get a specific color stack (returns null if not found)
   */
  public getStack(color: CardColor): Stack | null {
    return this.stacks.find(stack => stack.color === color) || null;
  }

  /**
   * Get or create a stack for a specific color
   */
  private getOrCreateStack(color: CardColor): Stack {
    let stack = this.getStack(color);
    if (!stack) {
      stack = new Stack(color);
      this.stacks.push(stack);
    }
    return stack;
  }

  /**
   * Get all stacks
   */
  public getStacks(): Stack[] {
    return [...this.stacks];
  }

  /**
   * Check if player has a stack of a specific color
   */
  public hasStack(color: CardColor): boolean {
    return this.stacks.some(stack => stack.color === color);
  }

  /**
   * Get the highest age among all top cards
   */
  public getHighestTopCardAge(): number {
    let maxAge = 0;
    for (const stack of this.stacks) {
      const topCard = stack.getTopCard();
      if (topCard && topCard.age > maxAge) {
        maxAge = topCard.age;
      }
    }
    return maxAge;
  }

  /**
   * Get score pile
   */
  public getScorePile(): Card[] {
    return [...this.scorePile];
  }

  /**
   * Add a card to score pile
   */
  public addToScorePile(card: Card): void {
    this.scorePile.push(card);
  }

  /**
   * Remove a card from score pile
   */
  public removeFromScorePile(cardId: string): Card | null {
    const index = this.scorePile.findIndex(c => c.id === cardId);
    if (index === -1) return null;
    
    const [card] = this.scorePile.splice(index, 1);
    return card;
  }

  /**
   * Get total score (sum of ages in score pile)
   */
  public getTotalScore(): number {
    return this.scorePile.reduce((sum, card) => sum + card.age, 0);
  }

  /**
   * Get score by age
   */
  public getScoreByAge(age: number): number {
    return this.scorePile.filter(card => card.age === age).length;
  }

  /**
   * Get all achievement cards (regular and special)
   */
  public getAchievements(): Card[] {
    return [...this.achievements];
  }

  /**
   * Add an achievement card
   */
  public addAchievement(achievement: Card): void {
    if (!this.achievements.find(a => a.id === achievement.id)) {
      this.achievements.push(achievement);
      // Sort by age for regular achievements
      this.achievements.sort((a, b) => a.age - b.age);
    }
  }

  /**
   * Check if player has a specific achievement
   */
  public hasAchievement(achievementId: string): boolean {
    return this.achievements.some(a => a.id === achievementId);
  }

  /**
   * Get total achievement count
   */
  public getAchievementCount(): number {
    return this.achievements.length;
  }

  /**
   * Count total visible icons of a specific type
   */
  public countVisibleIcons(iconType: IconType): number {
    let count = 0;
    for (const stack of this.stacks) {
      count += stack.countVisibleIcons(iconType);
    }
    return count;
  }

  /**
   * Get all visible icon counts
   */
  public getVisibleIconCounts(): Record<IconType, number> {
    const counts: Record<IconType, number> = {
      [IconType.CASTLE]: 0,
      [IconType.CROWN]: 0,
      [IconType.LEAF]: 0,
      [IconType.LIGHTBULB]: 0,
      [IconType.FACTORY]: 0,
      [IconType.CLOCK]: 0,
      [IconType.UNSEEN]: 0
    };

    for (const iconType of Object.values(IconType)) {
      counts[iconType] = this.countVisibleIcons(iconType);
    }

    return counts;
  }

  /**
   * Check if player has all 6 icon types with at least 3 of each (Empire achievement)
   */
  public hasEmpire(): boolean {
    const counts = this.getVisibleIconCounts();
    return Object.values(counts).every(count => count >= 3);
  }

  /**
   * Check if player has 12+ clock icons (World achievement)
   */
  public hasWorld(): boolean {
    return this.countVisibleIcons(IconType.CLOCK) >= 12;
  }

  /**
   * Check if all 5 colors are splayed up or right (Wonder achievement)
   */
  public hasWonder(): boolean {
    // Must have all 5 colors
    if (this.stacks.length !== 5) return false;
    
    for (const stack of this.stacks) {
      const splay = stack.getSplayDirection();
      if (splay !== 'up' && splay !== 'right') {
        return false;
      }
    }
    return true;
  }

  /**
   * Check if all 5 top cards are age 8+ (Universe achievement)
   */
  public hasUniverse(): boolean {
    // Must have all 5 colors
    if (this.stacks.length !== 5) return false;
    
    for (const stack of this.stacks) {
      const topCard = stack.getTopCard();
      if (!topCard || topCard.age < 8) {
        return false;
      }
    }
    return true;
  }

  /**
   * Meld a card to the appropriate stack
   */
  public meld(card: Card): void {
    const stack = this.getOrCreateStack(card.color);
    stack.meld(card);
  }

  /**
   * Tuck a card to the appropriate stack
   */
  public tuck(card: Card): void {
    const stack = this.getOrCreateStack(card.color);
    stack.tuck(card);
  }

  /**
   * Remove an empty stack
   */
  public removeEmptyStacks(): void {
    this.stacks = this.stacks.filter(stack => !stack.isEmpty());
  }

  /**
   * Convert to JSON-serializable object
   */
  public toJSON(): Record<string, any> {
    return {
      userId: this.userId,
      username: this.username,
      position: this.position,
      status: this.status,
      hand: this.hand.map(c => c.id),
      stacks: this.stacks.map(stack => stack.toJSON()),
      scorePile: this.scorePile.map(c => c.id),
      achievements: this.achievements.map(c => c.id),
      forecast: this.forecast.map(c => c.id),
      decree: this.decree,
      onDisplay: this.onDisplay,
      inShowcase: this.inShowcase.map(c => c.id),
      safe: this.safe
    };
  }

  /**
   * Create a Player from JSON data
   */
  public static fromJSON(json: any, cardMap: Map<string, Card>): PlayerState {
    const player = new PlayerState({
      userId: json.userId,
      username: json.username,
      position: json.position,
      status: json.status,
      hand: json.hand,
      stacks: json.stacks,
      scorePile: json.scorePile,
      achievements: json.achievements,
      forecast: json.forecast,
      decree: json.decree,
      onDisplay: json.onDisplay,
      inShowcase: json.inShowcase,
      safe: json.safe
    });

    // Reconstruct hand
    player.hand = json.hand.map((cardId: string) => cardMap.get(cardId)).filter(Boolean);

    // Reconstruct stacks
    player.stacks = json.stacks.map((stackData: any) => Stack.fromJSON(stackData, cardMap));

    // Reconstruct score pile
    player.scorePile = json.scorePile.map((cardId: string) => cardMap.get(cardId)).filter(Boolean);

    // Reconstruct achievements
    player.achievements = json.achievements.map((cardId: string) => cardMap.get(cardId)).filter(Boolean);

    return player;
  }
}