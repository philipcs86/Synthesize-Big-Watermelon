
import { FruitType } from './types';

export const GAME_WIDTH = 400;
export const GAME_HEIGHT = 600;
export const SPAWNER_Y = 50;
export const DANGER_LINE_Y = 120;
export const WALL_THICKNESS = 60;

export const FRUIT_HIERARCHY: FruitType[] = [
  { level: 0, name: 'Grape', radius: 15, color: '#632C9E', score: 1, emoji: '🍇' },
  { level: 1, name: 'Cherry', radius: 22, color: '#E02528', score: 2, emoji: '🍒' },
  { level: 2, name: 'Orange', radius: 30, color: '#FFA200', score: 4, emoji: '🍊' },
  { level: 3, name: 'Lemon', radius: 38, color: '#F7E81C', score: 6, emoji: '🍋' },
  { level: 4, name: 'Kiwi', radius: 45, color: '#7BBF2E', score: 8, emoji: '🥝' },
  { level: 5, name: 'Tomato', radius: 55, color: '#F02F2F', score: 10, emoji: '🍅' },
  { level: 6, name: 'Peach', radius: 65, color: '#F8A8A8', score: 12, emoji: '🍑' },
  { level: 7, name: 'Pineapple', radius: 75, color: '#FCE300', score: 14, emoji: '🍍' },
  { level: 8, name: 'Coconut', radius: 85, color: '#6D4C41', score: 16, emoji: '🥥' },
  { level: 9, name: 'Half Melon', radius: 95, color: '#9CCC65', score: 18, emoji: '🍈' },
  { level: 10, name: 'Watermelon', radius: 110, color: '#2E7D32', score: 20, emoji: '🍉' },
];

export const MAX_SPAWN_LEVEL = 4; // Spawner generates up to Kiwi
