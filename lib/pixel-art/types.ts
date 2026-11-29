export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
  className?: string;
}

/**
 * Parses an ASCII pixel grid into run-length merged SVG rects.
 * '.' or ' ' denotes transparent pixels.
 */
export function parsePixelGrid(
  rows: string[],
  palette: Record<string, string>,
  offsetX = 0,
  offsetY = 0,
  className?: string
): PixelRect[] {
  const rects: PixelRect[] = [];

  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const color = ch === "." || ch === " " ? undefined : palette[ch];
      if (!color) {
        x++;
        continue;
      }

      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }

      rects.push({
        x: offsetX + x,
        y: offsetY + y,
        w: run,
        h: 1,
        fill: color,
        ...(className ? { className } : {}),
      });
      x += run;
    }
  }

  return rects;
}

export function fillRect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  extra?: { opacity?: number; className?: string }
): PixelRect {
  return { x, y, w, h, fill, ...extra };
}
