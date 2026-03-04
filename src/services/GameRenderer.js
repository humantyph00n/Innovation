// src/Services/GameRenderer.js
import * as PIXI from 'pixi.js';
// import { CardManager } from './CardManager';
// import { AnimationManager } from './AnimationManager';

export class GameRenderer {
  constructor(app) {
    this.app = app;
    this.stage = app.stage;
    
    // Initialize managers
    // this.cardManager = new CardManager(this);
    // this.animationManager = new AnimationManager(this);
    
    // Create main containers
    this.setupContainers();
    
    // Load assets
    this.loadAssets();
  }

  setupContainers() {
    // Background layer
    this.backgroundContainer = new PIXI.Container();
    this.stage.addChild(this.backgroundContainer);

    // Game board layer
    this.boardContainer = new PIXI.Container();
    this.stage.addChild(this.boardContainer);

    // Cards layer
    this.cardsContainer = new PIXI.Container();
    this.stage.addChild(this.cardsContainer);

    // UI layer (for game elements that should be on top)
    this.uiContainer = new PIXI.Container();
    this.stage.addChild(this.uiContainer);

    // Effects layer (for animations, particles, etc.)
    this.effectsContainer = new PIXI.Container();
    this.stage.addChild(this.effectsContainer);
  }

  async loadAssets() {
    // Load card textures, backgrounds, etc.
    const loader = PIXI.Loader.shared;
    
    // Add assets to loader
    // loader.add('cardBack', '/assets/cards/card-back.png');
    // loader.add('gameBoard', '/assets/board/game-board.png');
    // Add more assets as needed
    
    return new Promise((resolve) => {
      loader.load(() => {
        this.createBackground();
        this.createGameBoard();
        resolve();
      });
    });
  }

  createBackground() {
    const bg = new PIXI.Graphics();
    bg.beginFill(0x0f0f23);
    bg.drawRect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.endFill();
    this.backgroundContainer.addChild(bg);
  }

  createGameBoard() {
    // Create the main game board
    const boardTexture = PIXI.Loader.shared.resources.gameBoard?.texture;
    if (boardTexture) {
      const board = new PIXI.Sprite(boardTexture);
      board.anchor.set(0.5);
      board.x = this.app.screen.width / 2;
      board.y = this.app.screen.height / 2;
      this.boardContainer.addChild(board);
    }

    // Create player areas
    this.createPlayerAreas();
  }

  createPlayerAreas() {
    // Based on gameData.gsPlayerNames.length, create areas for each player
    // This will be updated when updateGameState is called
  }

  updateGameState(gameData) {
    // Update the visual representation based on game state
    this.currentGameData = gameData;
    
    // Update player areas
    this.updatePlayerAreas(gameData);
    
    // Update cards
    this.cardManager.updateCards(gameData);
    
    // Update turn indicator
    this.updateTurnIndicator(gameData);
  }

  updatePlayerAreas(gameData) {
    // Clear existing player areas
    this.boardContainer.children
      .filter(child => child.name === 'playerArea')
      .forEach(child => this.boardContainer.removeChild(child));

    // Create new player areas based on current players
    gameData.gsPlayerNames.forEach((playerName, index) => {
      const playerArea = this.createPlayerArea(playerName, index, gameData.gsPlayerIDs[index]);
      playerArea.name = 'playerArea';
      this.boardContainer.addChild(playerArea);
    });
  }

  createPlayerArea(playerName, index, playerID) {
    const container = new PIXI.Container();
    
    // Position player areas around the board
    const angle = (index / this.currentGameData.gsPlayerNames.length) * Math.PI * 2;
    const radius = 300;
    container.x = this.app.screen.width / 2 + Math.cos(angle) * radius;
    container.y = this.app.screen.height / 2 + Math.sin(angle) * radius;

    // Player name label
    const nameText = new PIXI.Text(playerName, {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: 0xffffff
    });
    nameText.anchor.set(0.5);
    container.addChild(nameText);

    // Highlight if it's this player's turn
    if (this.currentGameData.gsDecidingPlayers.includes(playerID)) {
      const highlight = new PIXI.Graphics();
      highlight.beginFill(0xffff00, 0.3);
      highlight.drawCircle(0, 0, 50);
      highlight.endFill();
      container.addChildAt(highlight, 0);
    }

    return container;
  }

  updateTurnIndicator(gameData) {
    // Update visual indicators for whose turn it is
    // This could be highlighting player areas, showing arrows, etc.
  }

  handleResize(width, height) {
    // Handle canvas resize
    this.backgroundContainer.children[0]?.clear();
    this.createBackground();
    
    // Reposition elements based on new dimensions
    if (this.currentGameData) {
      this.updateGameState(this.currentGameData);
    }
  }

  // Method to handle user interactions
  handleCardClick(cardData) {
    // Handle card interactions
    this.animationManager.playCardSelectAnimation(cardData);
  }

  handlePlayerAreaClick(playerID) {
    // Handle player area interactions
  }
}