import { Card } from './Card';
import { CardColor, SplayDirection, IconType } from '../types/enums';

// Represents a stack of cards of a single color in a player's tableau
export class Stack {
  public readonly color: CardColor;
  public cards: Card[];
  private splayDirection: SplayDirection;

  constructor(color: CardColor) {
    this.color = color;
    this.cards = [];
    this.splayDirection = SplayDirection.NONE;
  }

  // Get all cards in the stack (bottom to top)
  public getCards(): Card[] {
    return [...this.cards];
  }

  /**
   * Get the top card of the stack
   */
  public getTopCard(): Card | null {
    return this.cards.length > 0 ? this.cards[this.cards.length - 1] : null;
  }

  /**
   * Get the bottom card of the stack
   */
  public getBottomCard(): Card | null {
    return this.cards.length > 0 ? this.cards[0] : null;
  }

  /**
   * Get the current splay direction
   */
  public getSplayDirection(): SplayDirection {
    // If there are 1 or fewer cards, the stack is not splayed
    if (this.cards.length <= 1) {
      return SplayDirection.NONE;
    }
    return this.splayDirection;
  }

  /**
   * Set the splay direction
   */
  public setSplayDirection(direction: SplayDirection): void {
    this.splayDirection = direction;
  }

  /**
   * Add a card to the top of the stack (meld)
   */
  public meld(card: Card): void {
    if (card.cColor !== this.color) {
      throw new Error(`Cannot meld ${card.cColor} card to ${this.color} stack`);
    }
    this.cards.push(card);
  }

  /**
   * Add a card to the bottom of the stack (tuck)
   */
  public tuck(card: Card): void {
    if (card.cColor !== this.color) {
      throw new Error(`Cannot tuck ${card.cColor} card to ${this.color} stack`);
    }
    this.cards.unshift(card);
  }

  /**
   * Remove and return the top card
   */
  public removeTopCard(): Card | null {
    const card = this.cards.pop() || null;
    // Reset splay if only 1 or 0 cards remain
    if (this.cards.length <= 1) {
      this.splayDirection = SplayDirection.NONE;
    }
    return card;
  }

  /**
   * Remove and return the bottom card
   */
  public removeBottomCard(): Card | null {
    const card = this.cards.shift() || null;
    // Reset splay if only 1 or 0 cards remain
    if (this.cards.length <= 1) {
      this.splayDirection = SplayDirection.NONE;
    }
    return card;
  }

  // Remove a specific card from the stack
  public removeCard(card: Card): void {
    const index = this.cards.findIndex(c => c.cID === card.cID);
    if (index === -1) return;
    
    this.cards.splice(index, 1);
    // Reset splay if only 1 or 0 cards remain
    if (this.cards.length <= 1) {
      this.splayDirection = SplayDirection.NONE;
    }
  }

  /**
   * Get the number of cards in the stack
   */
  public size(): number {
    return this.cards.length;
  }

  /**
   * Check if the stack is empty
   */
  public isEmpty(): boolean {
    return this.cards.length === 0;
  }

  /**
   * Get the highest age among cards in the stack
   */
  public getHighestAge(): number {
    if (this.cards.length === 0) return 0;
    return Math.max(...this.cards.map(c => c.cAge));
  }

  /**
   * Count visible icons of a specific type based on splay direction
   */
  // public countVisibleIcons(iconType: IconType): number {
  //   if (this.cards.length === 0) return 0;

  //   let count = 0;
  //   const topCard = this.getTopCard();
    
  //   // Top card icons are always fully visible
  //   if (topCard) {
  //     count += topCard.countIconType(iconType);
  //   }

  //   // If not splayed or only one card, return just the top card count
  //   if (this.cards.length === 1 || this.getSplayDirection() === SplayDirection.NONE) {
  //     return count;
  //   }

  //   // Count icons from covered cards based on splay direction
  //   // Process all cards except the top one
  //   for (let i = 0; i < this.cards.length - 1; i++) {
  //     const card = this.cards[i];
      
  //     switch (this.splayDirection) {
  //       case SplayDirection.LEFT:
  //         // Reveals bottom right icon only
  //         if (card.cSlots.bottomRight === iconType) count++;
  //         break;
          
  //       case SplayDirection.RIGHT:
  //         // Reveals top left and bottom left icons
  //         if (card.cSlots.topLeft === iconType) count++;
  //         if (card.cSlots.bottomLeft === iconType) count++;
  //         break;
          
  //       case SplayDirection.UP:
  //         // Reveals all bottom row icons
  //         if (card.cSlots.bottomLeft === iconType) count++;
  //         if (card.cSlots.bottomCenter === iconType) count++;
  //         if (card.cSlots.bottomRight === iconType) count++;
  //         break;
  //     }
  //   }

  //   return count;
  // }

  /**
   * Get all visible icons based on splay direction
   */
  // public getVisibleIcons(): Record<IconType, number> {
  //   const iconCounts: Record<IconType, number> = {
  //     [IconType.CASTLE]: 0,
  //     [IconType.CROWN]: 0,
  //     [IconType.LEAF]: 0,
  //     [IconType.LIGHTBULB]: 0,
  //     [IconType.FACTORY]: 0,
  //     [IconType.CLOCK]: 0,
  //     [IconType.UNSEEN]: 0
  //   };

  //   for (const iconType of Object.values(IconType)) {
  //     iconCounts[iconType] = this.countVisibleIcons(iconType);
  //   }

  //   return iconCounts;
  // }

  /**
   * Convert the stack to a JSON-serializable object
   */
  public toJSON(): Record<string, any> {
    return {
      color: this.color,
      cards: this.cards.map(c => c.cID),
      splay: this.getSplayDirection()
    };
  }

  /**
   * Create a Stack from JSON data
   */
  public static fromJSON(json: any, cardMap: Map<string, Card>): Stack {
    const stack = new Stack(json.color);
    
    // Reconstruct cards array
    for (const cardId of json.cards) {
      const card = cardMap.get(cardId);
      if (card) {
        stack.cards.push(card);
      }
    }
    
    // Set splay direction
    stack.splayDirection = json.splay || SplayDirection.NONE;
    
    return stack;
  }
}