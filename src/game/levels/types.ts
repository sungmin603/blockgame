export type Challenge =
  | { type: "add-one"; target: number }
  | { type: "quantity-match"; target: number; choices: number[] }
  | { type: "sequence"; sequence: number[] }
  | { type: "five-and-more"; target: number }
  | { type: "make-ten"; pairs: number[][] }
  | { type: "festival"; meet: number };
export interface LevelDefinition {
  id: string;
  title: string;
  learningGoal: string;
  worldWidth: number;
  startValue: number;
  challenge: Challenge;
  collectibles: number[];
}
