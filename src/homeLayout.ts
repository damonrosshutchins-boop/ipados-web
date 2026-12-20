import type { HomeItem } from './types';

/** Widget sizes in CSS pixels, matching the Home Screen grid. */
export const WIDGET_BOX = {
  small: { width: 242, height: 230 },
  medium: { width: 514, height: 230 },
} as const;

export interface HomeGridDims {
  cols: number;
  rows: number;
}

/** Grid size for the Home Screen page: 5x4 wide, 4x5 narrow, 6 rows when the screen is tall. */
export function homeGridDims(narrow: boolean, tall: boolean): HomeGridDims {
  return { cols: narrow ? 4 : 5, rows: tall ? 6 : narrow ? 5 : 4 };
}

function itemCells(item: HomeItem, cols: number): { w: number; h: number } {
  if (item.type === 'app') return { w: 1, h: 1 };
  if (item.size === 'medium') return { w: Math.min(4, cols), h: 2 };
  return { w: Math.min(2, cols), h: 2 };
}

/**
 * Dense row-major packing that matches CSS grid-auto-flow: row dense.
 * Returns the ids of the items that fit on the grid.
 */
export function packHomeItems(items: HomeItem[], cols: number, rows: number): Set<string> {
  const grid: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  const fit = new Set<string>();
  for (const item of items) {
    const { w, h } = itemCells(item, cols);
    let placed = false;
    for (let r = 0; r + h <= rows && !placed; r++) {
      for (let c = 0; c + w <= cols && !placed; c++) {
        let free = true;
        for (let rr = r; rr < r + h && free; rr++) {
          for (let cc = c; cc < c + w; cc++) {
            if (grid[rr][cc]) {
              free = false;
              break;
            }
          }
        }
        if (free) {
          for (let rr = r; rr < r + h; rr++) {
            for (let cc = c; cc < c + w; cc++) grid[rr][cc] = true;
          }
          fit.add(item.id);
          placed = true;
        }
      }
    }
  }
  return fit;
}
