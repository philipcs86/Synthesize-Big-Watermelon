
import React, { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';
import { FRUIT_HIERARCHY, GAME_WIDTH, GAME_HEIGHT, SPAWNER_Y, DANGER_LINE_Y, WALL_THICKNESS, MAX_SPAWN_LEVEL } from '../constants';
import { FruitType } from '../types';
import GameOverModal from './GameOverModal';

const { Engine, Render, Runner, Bodies, Composite, Events, World } = Matter;

const SuikaGame: React.FC = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [nextFruit, setNextFruit] = useState<FruitType>(FRUIT_HIERARCHY[0]);
  const [currentFruitX, setCurrentFruitX] = useState(GAME_WIDTH / 2);
  const [canDrop, setCanDrop] = useState(true);
  
  // Track heights for game over condition
  const fruitBodiesRef = useRef<Matter.Body[]>([]);
  const gameOverTimerRef = useRef<number | null>(null);

  const getRandomSpawnFruit = () => {
    const level = Math.floor(Math.random() * (MAX_SPAWN_LEVEL + 1));
    return FRUIT_HIERARCHY[level];
  };

  const initPhysics = useCallback(() => {
    if (!sceneRef.current) return;

    const engine = Engine.create({
      gravity: { y: 1, scale: 0.001 }
    });
    engineRef.current = engine;

    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        wireframes: false,
        background: '#fdf6e3',
        pixelRatio: window.devicePixelRatio
      }
    });

    // Walls
    const ground = Bodies.rectangle(GAME_WIDTH / 2, GAME_HEIGHT + WALL_THICKNESS / 2, GAME_WIDTH, WALL_THICKNESS, { 
      isStatic: true,
      render: { fillStyle: '#8b5e3c' } 
    });
    const leftWall = Bodies.rectangle(-WALL_THICKNESS / 2, GAME_HEIGHT / 2, WALL_THICKNESS, GAME_HEIGHT, { 
      isStatic: true,
      render: { fillStyle: '#8b5e3c' } 
    });
    const rightWall = Bodies.rectangle(GAME_WIDTH + WALL_THICKNESS / 2, GAME_HEIGHT / 2, WALL_THICKNESS, GAME_HEIGHT, { 
      isStatic: true,
      render: { fillStyle: '#8b5e3c' } 
    });

    Composite.add(engine.world, [ground, leftWall, rightWall]);

    // Custom rendering for emojis
    Events.on(render, 'afterRender', () => {
      const context = render.context;
      context.font = '30px serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      // Draw danger line
      context.beginPath();
      context.setLineDash([5, 5]);
      context.moveTo(0, DANGER_LINE_Y);
      context.lineTo(GAME_WIDTH, DANGER_LINE_Y);
      context.strokeStyle = 'rgba(255, 0, 0, 0.5)';
      context.stroke();
      context.setLineDash([]);

      // Draw fruits emojis
      fruitBodiesRef.current.forEach((body) => {
        const fruit = (body as any).plugin.fruit as FruitType;
        if (fruit) {
          const size = fruit.radius * 1.5;
          context.save();
          context.translate(body.position.x, body.position.y);
          context.rotate(body.angle);
          context.font = `${size}px serif`;
          context.fillText(fruit.emoji, 0, 0);
          context.restore();
        }
      });
    });

    // Collision handling
    Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;
        const fruitA = (bodyA as any).plugin.fruit as FruitType | undefined;
        const fruitB = (bodyB as any).plugin.fruit as FruitType | undefined;

        if (fruitA && fruitB && fruitA.level === fruitB.level && fruitA.level < FRUIT_HIERARCHY.length - 1) {
          const nextLevel = fruitA.level + 1;
          const nextFruitType = FRUIT_HIERARCHY[nextLevel];
          
          const midX = (bodyA.position.x + bodyB.position.x) / 2;
          const midY = (bodyA.position.y + bodyB.position.y) / 2;

          // Remove old fruits
          Composite.remove(engine.world, [bodyA, bodyB]);
          fruitBodiesRef.current = fruitBodiesRef.current.filter(b => b !== bodyA && b !== bodyB);

          // Add new fruit
          const newBody = createFruitBody(midX, midY, nextFruitType);
          Composite.add(engine.world, newBody);
          fruitBodiesRef.current.push(newBody);

          setScore(prev => prev + nextFruitType.score);
        }
      });
    });

    // Check for game over
    Events.on(engine, 'afterUpdate', () => {
      let isViolating = false;
      fruitBodiesRef.current.forEach(body => {
        // Only check if it's been settled for a bit or isn't moving upwards
        if (body.position.y < DANGER_LINE_Y && body.velocity.y < 0.1 && body.isStatic === false) {
          isViolating = true;
        }
      });

      if (isViolating) {
        if (!gameOverTimerRef.current) {
          gameOverTimerRef.current = window.setTimeout(() => {
            setGameOver(true);
            if (runnerRef.current) Runner.stop(runnerRef.current);
          }, 2000);
        }
      } else {
        if (gameOverTimerRef.current) {
          clearTimeout(gameOverTimerRef.current);
          gameOverTimerRef.current = null;
        }
      }
    });

    const runner = Runner.create();
    Runner.run(runner, engine);
    Render.run(render);
    runnerRef.current = runner;

    return () => {
      Render.stop(render);
      Runner.stop(runner);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, []);

  useEffect(() => {
    const cleanup = initPhysics();
    setNextFruit(getRandomSpawnFruit());
    return cleanup;
  }, [initPhysics]);

  const createFruitBody = (x: number, y: number, fruit: FruitType) => {
    const body = Bodies.circle(x, y, fruit.radius, {
      restitution: 0.4,
      friction: 0.5,
      density: 0.001 * (fruit.level + 1),
      render: {
        fillStyle: fruit.color
      },
      plugin: { fruit }
    });
    return body;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (gameOver) return;
    const rect = sceneRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      setCurrentFruitX(Math.max(nextFruit.radius, Math.min(GAME_WIDTH - nextFruit.radius, x)));
    }
  };

  const handleDrop = () => {
    if (gameOver || !canDrop || !engineRef.current) return;

    const newBody = createFruitBody(currentFruitX, SPAWNER_Y, nextFruit);
    Composite.add(engineRef.current.world, newBody);
    fruitBodiesRef.current.push(newBody);

    setCanDrop(false);
    setNextFruit(getRandomSpawnFruit());

    setTimeout(() => {
      setCanDrop(true);
    }, 600);
  };

  const restartGame = () => {
    window.location.reload();
  };

  const reviveGame = () => {
    if (!engineRef.current) return;
    
    // Clear top 40% of fruits
    const threshold = GAME_HEIGHT * 0.4;
    const bodiesToRemove = fruitBodiesRef.current.filter(b => b.position.y < threshold);
    Composite.remove(engineRef.current.world, bodiesToRemove);
    fruitBodiesRef.current = fruitBodiesRef.current.filter(b => b.position.y >= threshold);

    setGameOver(false);
    if (runnerRef.current && engineRef.current) {
      Runner.run(runnerRef.current, engineRef.current);
    }
  };

  return (
    <div 
      className="relative cursor-none select-none touch-none"
      onPointerMove={handlePointerMove}
      onPointerDown={handleDrop}
    >
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-white/80 backdrop-blur px-4 py-2 rounded-full border-2 border-orange-200 shadow-sm">
          <span className="text-orange-600 font-bold text-xl">Score: {score}</span>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-10 flex flex-col items-center">
        <div className="bg-white/80 backdrop-blur p-2 rounded-xl border-2 border-orange-200 shadow-sm flex flex-col items-center">
          <span className="text-orange-400 text-xs font-bold uppercase mb-1">Next</span>
          <div className="w-12 h-12 flex items-center justify-center text-3xl">
            {nextFruit.emoji}
          </div>
        </div>
      </div>

      {/* Spawner Indicator */}
      {!gameOver && canDrop && (
        <div 
          className="absolute pointer-events-none transition-all duration-75 flex flex-col items-center"
          style={{ 
            left: currentFruitX - 25, 
            top: SPAWNER_Y - 30,
            width: 50
          }}
        >
           <div className="text-3xl opacity-60 scale-110 mb-2">{nextFruit.emoji}</div>
           <div className="w-0.5 h-64 bg-orange-300 opacity-20"></div>
        </div>
      )}

      <div ref={sceneRef} className="rounded-2xl" />

      {gameOver && (
        <GameOverModal 
          score={score} 
          onRestart={restartGame} 
          onRevive={reviveGame} 
        />
      )}
    </div>
  );
};

export default SuikaGame;
