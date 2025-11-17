
/**
 * Test script for GameState and CardDatabase integration
 * This script creates a GameState instance and tests loading cards from the database
 */

const { GameState } = require('./src/models/GameState');
const { GameConfig } = require('./src/models/GameConfig');
const { CardDatabase } = require('./src/models/CardDatabase');
const { CardSet } = require('./src/types/enums');
const path = require('path');

console.log('=== GameState and CardDatabase Test Script ===\n');

// Test 1: Create GameState with valid configuration
console.log('Test 1: Creating GameState with valid configuration...');
try {
    // Create a valid GameConfig
    const gameConfig1 = new GameConfig({
        players: [1, 2], // Two player IDs
        expansions: [], // No expansions, just base game
        teams: false,
        parley: false
    });
    
    // Create GameState with valid data
    const gameState1 = new GameState({
        instanceID: 1001,
        gameConfig: gameConfig1
    });
    
    console.log('✓ GameState created successfully');
    console.log(`  - Instance ID: ${gameState1.gsInstanceID || 'N/A (private)'}`);
    console.log(`  - Player count: ${gameState1.getPlayerCount()}`);
    console.log(`  - Has CardDatabase: ${gameState1.gsCardDB ? 'Yes' : 'N/A (private)'}\n`);
} catch (error) {
    console.error('✗ Failed to create GameState:', error.message, '\n');
}

// Test 2: Create GameState with server reference and expansions
console.log('Test 2: Creating GameState with server and expansions...');
try {
    // Mock server object
    const mockServer = { 
        type: 'mock-express-server',
        port: 3000,
        sendToPlayer: (playerId, message) => {
            console.log(`    [Mock] Sending to player ${playerId}: ${message}`);
        }
    };
    
    // Create GameConfig with expansions
    const gameConfig2 = new GameConfig({
        players: [1, 2, 3], // Three players
        expansions: [CardSet.ECHOES], // Include ECHOES expansion
        teams: true,
        parley: false
    });
    
    // Create GameState with server
    const gameState2 = new GameState({
        server: mockServer,
        instanceID: 1002,
        gameConfig: gameConfig2
    });
    
    console.log('✓ GameState created successfully with server and expansions');
    console.log(`  - Instance ID: ${gameState2.gsInstanceID || 'N/A (private)'}`);
    console.log(`  - Player count: ${gameState2.getPlayerCount()}`);
    console.log(`  - Teams enabled: ${gameConfig2.GetTeams()}`);
    console.log(`  - Expansions: ${gameConfig2.GetExpansions().join(', ') || 'None'}\n`);
} catch (error) {
    console.error('✗ Failed to create GameState with server:', error.message, '\n');
}

// Test 3 & 4: Load CardDatabase and test getting cards
console.log('Test 3: Loading CardDatabase...');
async function runAsyncTests() {
    try {
        const dbPath = path.join(__dirname, 'src', 'base.json');
        console.log(`  - Loading from: ${dbPath}`);
        
        const cardDb = CardDatabase.getInstance();
        await cardDb.loadFromFile(CardSet.BASE, dbPath);
        
        console.log('✓ CardDatabase loaded successfully\n');
        
        // Test 4: Get cards by set
        console.log('Test 4: Getting cards by set (BASE)...');
        const baseCards = cardDb.getCardsBySet(CardSet.BASE);
        
        if (baseCards && baseCards.length > 0) {
            console.log(`✓ Retrieved ${baseCards.length} cards from BASE set`);
            
            // Count cards by age
            let cardsByAge = {};
            
            baseCards.forEach(card => {
                const age = card.cAge;
                if (!cardsByAge[age]) {
                    cardsByAge[age] = 0;
                }
                cardsByAge[age]++;
            });
            
            console.log('  - Cards by age:');
            Object.keys(cardsByAge).sort((a, b) => a - b).forEach(age => {
                console.log(`    Age ${age}: ${cardsByAge[age]} cards`);
            });
            console.log();
            
            // Test 5: Test GameState with loaded cards
            console.log('Test 5: Creating GameState with loaded CardDatabase...');
            const gameConfig = new GameConfig({
                players: [1, 2],
                expansions: [],
                teams: false,
                parley: false
            });
            
            const gameState = new GameState({
                instanceID: 2001,
                gameConfig: gameConfig
            });

            gameState.SetupGame();
            
            console.log('✓ GameState created with loaded CardDatabase');
            console.log(`  - Ages map size: ${gameState.getAges().get(CardSet.BASE).size || 0}`);
            console.log(`  - Player 1 hand size: ${gameState.getPlayerHand(0).length}`);
            console.log(`  - Player 2 hand size: ${gameState.getPlayerHand(1).length}`);
            console.log(`  - Player 1 score: ${gameState.getPlayerTotalScore(0)}`);
            console.log(`  - Player 2 score: ${gameState.getPlayerTotalScore(1)}`);
            
        } else {
            console.log('✗ No cards found in BASE set\n');
        }
    } catch (error) {
        console.error('✗ Failed during async tests:', error.message, '\n');
    }
}

// Run the async tests
runAsyncTests();