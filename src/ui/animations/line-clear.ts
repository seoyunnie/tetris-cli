import { Matrix, type Position } from "../../core/matrix.ts";

export class LineClearAnimation {
  static readonly #INTERVAL_MS = 30;

  readonly #rows: readonly number[];
  #clearedCellCount = 0;

  #accumulator = 0;

  constructor(rows: readonly number[]) {
    this.#rows = rows;
  }

  get isComplete(): boolean {
    return this.#clearedCellCount >= this.#rows.length * Matrix.COLUMN_COUNT;
  }

  isCellVisible({ x: col, y: row }: Readonly<Position>): boolean {
    const rowIdx = this.#rows.indexOf(row);

    if (rowIdx === -1) {
      return true;
    }

    const cellIdx = rowIdx * Matrix.COLUMN_COUNT + col;

    return cellIdx >= this.#clearedCellCount;
  }

  advance(dt: number): void {
    this.#accumulator += dt;

    while (this.#accumulator >= LineClearAnimation.#INTERVAL_MS && !this.isComplete) {
      this.#clearedCellCount++;

      this.#accumulator -= LineClearAnimation.#INTERVAL_MS;
    }
  }
}
