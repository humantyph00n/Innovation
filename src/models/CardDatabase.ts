import { promises as fs } from "fs";
import { Card } from "./Card";

export class CardDatabase {

    public cards: Card[] = [];
    
	/**
	 * Load cards from a JSON file. The file is expected to have a top-level
	 * { cards: [ ... ] } array (like `src/base.json`).
	 * Returns an array of Card instances.
	 */
	public static async loadFromFile(filePath: string): Promise<Card[]> {
		const raw = await fs.readFile(filePath, { encoding: "utf8" });
		let parsed: any;
		try {
			parsed = JSON.parse(raw);
		} catch (err) {
			throw new Error(`Failed to parse JSON from ${filePath}: ${err}`);
		}

		if (!parsed || !Array.isArray(parsed.cards)) {
			throw new Error(`Invalid card file format: expected top-level "cards" array in ${filePath}`);
		}

		// Map each JSON object to a Card instance using the Card.fromJSON helper
		return parsed.cards.map((c: any) => Card.fromJSON(c));
	}
}