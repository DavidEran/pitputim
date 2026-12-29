/** How much of a card has been rubbed clean: a grid of cells, each cleared once the finger passes over it. */
export class ScratchGrid {
  private readonly cleared: Uint8Array
  private count = 0

  constructor(
    private readonly cols: number,
    private readonly rows: number,
  ) {
    this.cleared = new Uint8Array(cols * rows)
  }

  /** Rubs along a line. Points and radius are fractions of the card's width and height. */
  rub(x0: number, y0: number, x1: number, y1: number, radiusX: number, radiusY: number): void {
    const steps = Math.max(1, Math.ceil(Math.hypot((x1 - x0) / radiusX, (y1 - y0) / radiusY) * 2))
    for (let s = 0; s <= steps; s++) {
      const x = x0 + ((x1 - x0) * s) / steps
      const y = y0 + ((y1 - y0) * s) / steps
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const i = r * this.cols + c
          if (this.cleared[i]) continue
          const dx = ((c + 0.5) / this.cols - x) / radiusX
          const dy = ((r + 0.5) / this.rows - y) / radiusY
          if (dx * dx + dy * dy <= 1) {
            this.cleared[i] = 1
            this.count++
          }
        }
      }
    }
  }

  get share(): number {
    return this.count / this.cleared.length
  }
}
