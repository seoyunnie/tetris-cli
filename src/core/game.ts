import { popRandom } from "../utils/array.ts";
import { Matrix } from "./matrix.ts";
import type { Tetromino } from "./tetromino.ts";
import { getNewInstances } from "./tetrominoes.ts";

// oxlint-disable-next-line eslint/no-magic-numbers
const LINE_CLEAR_POINTS = [0, 100, 200, 500, 800] as const;
const MOVE_DOWN_POINTS = 1;
const HARD_DROP_POINTS = 2;

const MAX_LINE_CLEAR_COUNT = LINE_CLEAR_POINTS.length - 1;

export interface GameStats {
  fullLineCount: number;
  score: number;
}

export class Game {
  readonly matrix = new Matrix();

  #currentTetromino: Tetromino;
  #nextTetromino: Tetromino;
  #remainingTetrominoes: Tetromino[];

  #lineClearRows: number[] | undefined;

  #fullLineCount = 0;
  #score = 0;

  #isOver = false;
  #hasQuit = false;

  constructor() {
    this.#remainingTetrominoes = getNewInstances();
    this.#currentTetromino = this.#getRandomTetromino();
    this.#nextTetromino = this.#getRandomTetromino();
  }

  getStats(): GameStats {
    return { fullLineCount: this.#fullLineCount, score: this.#score };
  }

  get currentTetromino(): Tetromino {
    return this.#currentTetromino;
  }

  get nextTetromino(): Tetromino {
    return this.#nextTetromino;
  }

  get lineClearRows(): readonly number[] {
    return this.#lineClearRows ?? [];
  }

  get isClearingLines(): boolean {
    return this.#lineClearRows !== undefined;
  }

  get isOver(): boolean {
    return this.#isOver;
  }

  get hasQuit(): boolean {
    return this.#hasQuit;
  }

  #updateScore(clearedLineCnt: number, moveDownPoints: number): void {
    const clearedLinePoints = LINE_CLEAR_POINTS[Math.min(clearedLineCnt, MAX_LINE_CLEAR_COUNT)]!;

    this.#score += clearedLinePoints + moveDownPoints;
  }

  #getRandomTetromino(): Tetromino {
    if (this.#remainingTetrominoes.length === 0) {
      this.#remainingTetrominoes = getNewInstances();
    }

    return popRandom(this.#remainingTetrominoes)!;
  }

  #isInsideGrid(): boolean {
    return this.#currentTetromino.getMinoPositions().every((p) => this.matrix.isInside(p));
  }

  #canPlaceTetromino(): boolean {
    return this.#currentTetromino.getMinoPositions().every((p) => this.matrix.isCellEmpty(p));
  }

  #lockTetromino(): void {
    for (const pos of this.#currentTetromino.getMinoPositions()) {
      this.matrix.fillCell(pos);
    }

    this.#lineClearRows = this.matrix.getFullRows();

    if (this.#lineClearRows.length === 0) {
      this.#lineClearRows = undefined;
    }

    this.#currentTetromino = this.#nextTetromino;
    this.#nextTetromino = this.#getRandomTetromino();

    if (!this.#canPlaceTetromino()) {
      this.#isOver = true;
    }
  }

  completeLineClear(): void {
    if (this.#lineClearRows === undefined) {
      return;
    }

    const clearedLineCnt = this.#lineClearRows.length;

    this.matrix.deleteRows(this.#lineClearRows);

    this.#lineClearRows = undefined;

    this.#fullLineCount += clearedLineCnt;
    this.#updateScore(clearedLineCnt, 0);
  }

  moveLeft(): void {
    if (this.isClearingLines) {
      return;
    }

    this.#currentTetromino.moveLeft();

    if (!this.#isInsideGrid() || !this.#canPlaceTetromino()) {
      this.#currentTetromino.moveRight();
    }
  }

  moveRight(): void {
    if (this.isClearingLines) {
      return;
    }

    this.#currentTetromino.moveRight();

    if (!this.#isInsideGrid() || !this.#canPlaceTetromino()) {
      this.#currentTetromino.moveLeft();
    }
  }

  moveDown(awardScore = false): void {
    if (this.isClearingLines) {
      return;
    }

    this.#currentTetromino.moveDown();

    if (!this.#isInsideGrid() || !this.#canPlaceTetromino()) {
      this.#currentTetromino.moveUp();

      this.#lockTetromino();

      return;
    }

    if (awardScore) {
      this.#updateScore(0, MOVE_DOWN_POINTS);
    }
  }

  hardDrop(): void {
    if (this.isClearingLines) {
      return;
    }

    while (true) {
      this.#currentTetromino.moveDown();

      if (!this.#isInsideGrid() || !this.#canPlaceTetromino()) {
        this.#currentTetromino.moveUp();

        this.#lockTetromino();

        break;
      }

      this.#updateScore(0, HARD_DROP_POINTS);
    }
  }

  rotate(): void {
    if (this.isClearingLines) {
      return;
    }

    this.#currentTetromino.rotate();

    if (!this.#isInsideGrid() || !this.#canPlaceTetromino()) {
      this.#currentTetromino.undoRotate();
    }
  }

  reset(): void {
    this.matrix.reset();

    this.#fullLineCount = 0;
    this.#score = 0;

    this.#lineClearRows = undefined;

    this.#remainingTetrominoes = getNewInstances();
    this.#currentTetromino = this.#getRandomTetromino();
    this.#nextTetromino = this.#getRandomTetromino();

    this.#isOver = false;
  }

  quit(): void {
    this.#hasQuit = true;
  }
}
