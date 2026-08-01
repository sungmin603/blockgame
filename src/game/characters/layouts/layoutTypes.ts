export type Cell = { x: number; y: number };
export type NumberBlockLayout =
  | { type: "vertical"; columns: 1; rows: number }
  | { type: "grid"; columns: number; rows: number }
  | { type: "custom"; cells: Cell[] };
export const layoutCells = (l: NumberBlockLayout): Cell[] =>
  l.type === "custom"
    ? l.cells
    : Array.from({ length: l.columns * l.rows }, (_, i) => ({
        x: i % l.columns,
        y: Math.floor(i / l.columns),
      }));
