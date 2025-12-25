
export interface FruitType {
  level: number;
  name: string;
  radius: number;
  color: string;
  score: number;
  emoji: string;
}

export interface GameState {
  score: number;
  gameOver: boolean;
  nextFruit: FruitType;
}
