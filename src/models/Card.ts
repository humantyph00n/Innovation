
// import { CardColor, IconType, CardSet, DogmaEffectType } from '../types/enums';

// // Represents a single effect within a Dogma
// export interface DogmaEffect {
//   type: DogmaEffectType;            // Whether the dogma is non-demand, demand, or compel
//   text: string;                     // Text of the dogma
//   actions?: string[];               // List of action identifiers for the rules engine
//   conditions?: Record<string, any>; // Conditions for the effect
// }

// // Represents the complete Dogma of a card
// export interface Dogma {
//   iconType: IconType;     // The icon type that determines sharing/immunity
//   effects: DogmaEffect[]; // Effects of the dogma
// }

// // Represents a static trigger of a card
// export interface StaticTrigger {
//   triggerCond: string; // Conditions necessary for triggering
//   effects: string;     // Effect of meeting conditions
// }

// /**
//  * Represents a card in the Innovation game
//  * 
//  * The cSlots Map contains the card's slot positions as keys:
//  * - topLeft, topCenter, topRight, bottomLeft, bottomCenter, bottomRight
//  * 
//  * Values can be:
//  * - Icon names in square brackets: "[castle]", "[crown]", etc.
//  * - Integer values as strings: "1", "2", etc.
//  * - Echo effect descriptions as strings (dogmas)
//  * - null/undefined for empty slots
//  */
// export class Card {
//   public readonly cID: number;
//   public readonly cSet: CardSet;
//   public readonly cAge?: number;
//   public readonly cName: string;
//   public readonly cColor?: CardColor;
//   public readonly cSlots: Map<string, string>;
//   public readonly cDogma?: Dogma;
//   public readonly cTrigger?: StaticTrigger;

//   constructor(data: {
//     id: number;
//     set: CardSet;
//     age?: number;
//     name: string;
//     color?: CardColor;
//     slots: Map<string, string>;
//     dogma?: Dogma;
//     trigger?: StaticTrigger;
//   }) {
//     this.cID = data.id;
//     this.cSet = data.set;
//     this.cAge = data.age;
//     this.cName = data.name;
//     this.cColor = data.color;
//     this.cSlots = data.slots;
//     this.cDogma = data.dogma;
//     this.cTrigger = data.trigger;
//   }

//   // Create a Card instance from JSON data
//   public static fromJSON(json: any, cardSet: CardSet): Card {
//     // Convert slots object to Map if needed
//     let slotsMap: Map<string, string>;
//     if (json.slots instanceof Map) {
//       slotsMap = json.slots;
//     } else if (json.slots && typeof json.slots === 'object') {
//       slotsMap = new Map(Object.entries(json.slots));
//     } else {
//       slotsMap = new Map();
//     }

//     return new Card({
//       id: json.id,
//       set: cardSet,
//       name: json.name,
//       age: json.age,
//       color: json.color,
//       slots: slotsMap,
//       dogma: json.dogma
//     });
//   }

//   // Get the value of a specific slot
//   public getSlot(position: string): string | undefined {
//     return this.cSlots.get(position);
//   }

//   // Get all non-empty slots on this card
//   public getAllSlots(): Map<string, string> {
//     const nonEmptySlots = new Map<string, string>();
//     this.cSlots.forEach((value, key) => {
//       if (value !== null && value !== undefined && value !== '') {
//         nonEmptySlots.set(key, value);
//       }
//     });
//     return nonEmptySlots;
//   }

//   // Extract icon names from slot values (icons are in square brackets like "[castle]")
//   private extractIconFromSlot(slotValue: string): string | null {
//     // Match exactly: '[' + one or more lowercase letters + ']'
//     const match = slotValue?.match(/^\[([a-z]+)\]$/);
//     return match ? match[1] : null;
//   }

//   // Check if a slot value is a number
//   private isNumberSlot(slotValue: string): boolean {
//     return /^\d+$/.test(slotValue || '');
//   }

//   // Get all icon types present on this card
//   public getIconTypes(): IconType[] {
//     const types: IconType[] = [];
    
//     this.cSlots.forEach((value) => {
//       const iconName = this.extractIconFromSlot(value);
//       if (iconName) {
//         // Convert string icon name to IconType enum if it exists
//         const iconType = IconType[iconName.toUpperCase() as keyof typeof IconType];
//         if (iconType !== undefined) {
//           types.push(iconType);
//         }
//       }
//     });
    
//     return types;
//   }

//   // Get all numbers present on this card
//   public getNumbers(): number[] {
//     const numbers: number[] = [];
    
//     this.cSlots.forEach((value) => {
//       if (this.isNumberSlot(value)) {
//         numbers.push(parseInt(value, 10));
//       }
//     });
    
//     return numbers;
//   }

//   // Get all dogma effect descriptions from slots
//   public getDogmaEffectDescriptions(): string[] {
//     const descriptions: string[] = [];
    
//     this.cSlots.forEach((value) => {
//       // If it's not an icon and not a number, it's likely a dogma effect description
//       if (value && !this.extractIconFromSlot(value) && !this.isNumberSlot(value)) {
//         descriptions.push(value);
//       }
//     });
    
//     return descriptions;
//   }

//   // Count total icons on this card
//   public getTotalIconCount(): number {
//     return this.getIconTypes().length;
//   }

//   // Count icons of a specific type on this card
//   public countIconType(type: IconType): number {
//     return this.getIconTypes().filter(icon => icon === type).length;
//   }

//   // Check if this card has a specific icon type
//   public hasIconType(type: IconType): boolean {
//     return this.getIconTypes().includes(type);
//   }

//   // Check if this is an expansion card
//   public isExpansionCard(): boolean {
//     return this.cSet !== CardSet.BASE;
//   }

//   // Get a display string for the card
//   public toString(): string {
//     return `${this.cName} (Age ${this.cAge}, ${this.cColor})`;
//   }
  
//   // Get card age
//   public getAge(): number {
//     return this.cAge;
//   }

//   // Get card expansion
//   public getExpansion(): CardSet {
//       return this.cSet;
//   }
// }