// src/Hooks/usePixiGame.js
import { useRef, useCallback } from 'react';
import * as PIXI from 'pixi.js';
import { GameRenderer } from '../Services/GameRenderer';

export function useGameRender(canvasRef) {
  const appRef = useRef(null);
  const gameRendererRef = useRef(null);

  const initializePixi = useCallback(() => {
    if (!canvasRef.current || appRef.current) return;

    // Create Pixi Application
    const app = new PIXI.Application({
      view: canvasRef.current,
      width: 1200,
      height: 800,
      backgroundColor: 0x1a1a2e,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    });

    appRef.current = app;

    // Initialize game renderer
    gameRendererRef.current = new GameRenderer(app);

    // Handle window resize
    const handleResize = () => {
      const container = canvasRef.current.parentElement;
      app.renderer.resize(container.clientWidth, container.clientHeight);
      gameRendererRef.current?.handleResize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [canvasRef]);

  const updateGameState = useCallback((gameData) => {
    if (gameRendererRef.current) {
      gameRendererRef.current.updateGameState(gameData);
    }
  }, []);

  const cleanup = useCallback(() => {
    if (appRef.current) {
      appRef.current.destroy(true, true);
      appRef.current = null;
    }
    gameRendererRef.current = null;
  }, []);

  return {
    initializePixi,
    updateGameState,
    cleanup,
    app: appRef.current,
    gameRenderer: gameRendererRef.current
  };
}