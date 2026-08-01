import type { NumberBlockLayout } from "./layoutTypes";
export const resolveLayout = (v: number): NumberBlockLayout => {
  const widths = [1, 1, 1, 2, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 4, 2, 3, 2, 4];
  const w = widths[v - 1];
  return {
    type: "custom",
    cells: Array.from({ length: v }, (_, i) => ({
      x:
        (i % w) +
        (v > 10 && [11, 13, 17, 19].includes(v) && i >= 10 ? w + 1 : 0),
      y: Math.floor((i % 10) / w),
    })),
  };
};
