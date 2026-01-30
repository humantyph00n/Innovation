// import { promises as fs } from "fs";
// import { CardSet } from "../types/enums";
// import { Card } from "./Card";

// class CardDatabase {
//     private static instance: CardDatabase;
//     private cards: Map<CardSet, Card[]> = new Map();

//     private constructor() {}

//     // Get the singleton instance of CardDatabase
//     public static getInstance(): CardDatabase {
//         if (!CardDatabase.instance) {
//             CardDatabase.instance = new CardDatabase();
//         }

//         return CardDatabase.instance;
//     }

//     // Load cards from a JSON file. The file is expected to have a top-level
//     // { cards: [ ... ] } array (like `src/base.json`).
//     // Stores the parsed data into the cards Map organized by cardSet.
//     public async loadFromFile(cardSet: CardSet, filePath: string) {
// 		// Open and read file
//         const raw = await fs.readFile(filePath, { encoding: "utf8" });

// 		// Attempt to parse the read file
//         let parsed: any;
//         try {
//             parsed = JSON.parse(raw);
//         } catch (error) {
//             throw new Error(`Failed to parse JSON from ${filePath}: ${error}`);
//         }

//         if (!parsed || !Array.isArray(parsed.cards)) {
//             throw new Error(`Invalid card file format: expected top-level "cards" array in ${filePath}`);
//         }

//         // Initialize the array for this cardSet if not already present
// 		if (!this.cards[cardSet])
// 			this.cards[cardSet] = [];

//         // Map each JSON object to a Card instance using the Card.fromJSON helper
//         // then store the cards in the Map with the cardSet as the key
//         this.cards.set(cardSet, parsed.cards.map((c: any) => Card.fromJSON(c, cardSet)));
//     }

//     // Get cards for a specific card set
//     public getCardsBySet(cardSet: CardSet): Card[] | undefined {
//         return this.cards.get(cardSet);
//     }

//     // // Get a specific card by its ID from any set
//     // public getCardById(cardId: number): Card | undefined {
//     //     const cardArrays = Array.from(this.cards.values());
//     //     for (const cards of cardArrays) {
//     //         const card = cards.find(c => c.cID === cardId);
//     //         if (card) {
//     //             return card;
//     //         }
//     //     }
//     //     return undefined;
//     // }

//     // // Get a specific card by its Name from any set
//     // public getCardByName(cardName: string): Card | undefined {
//     //     const cardArrays = Array.from(this.cards.values());
//     //     for (const cards of cardArrays) {
//     //         const card = cards.find(c => c.cName === cardName);
//     //         if (card) {
//     //             return card;
//     //         }
//     //     }
//     //     return undefined;
//     // }
// }

// const cardDatabase = CardDatabase.getInstance();
// export default cardDatabase;