import { CardDatabase } from './models/CardDatabase';
import { join } from 'path';

async function testCardLoad() {
    try {
        // Load the cards from base.json
        const cards = await CardDatabase.loadFromFile(join(__dirname, 'base.json'));
        
        // Print total count
        console.log(`Loaded ${cards.length} cards`);
        
        // Print details of the first card as an example
        if (cards.length > 0) {
            const firstCard = cards[0];
            console.log('\nFirst card details:');
            console.log('------------------');
            console.log(`Name: ${firstCard.name}`);
            console.log(`Age: ${firstCard.age}`);
            console.log(`Color: ${firstCard.color}`);
            console.log(`Icons:`, firstCard.icons);
            console.log(`Dogma Icon: ${firstCard.dogma.iconType}`);
            console.log(`Dogma Effects:`, firstCard.dogma.effects);
        }
    } catch (error) {
        console.error('Error loading cards:', error);
    }
}

// Run the test
testCardLoad().catch(console.error);