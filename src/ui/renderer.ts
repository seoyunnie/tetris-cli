import { stdout } from "node:process";

import type { Game, GameStats } from "../core/game.ts";
import { Matrix, type Position } from "../core/matrix.ts";
import type { Tetromino } from "../core/tetromino.ts";
import { ITetromino } from "../core/tetrominoes.ts";
import { wrap } from "../utils/number.ts";
import type { LineClearAnimation } from "./animations/line-clear.ts";

const MATRIX_BORDER_ORIGIN_X = 23;

function printLayout(): void {
  console.clear();

  const matrixRow = `<!${" .".repeat(Matrix.COLUMN_COUNT)}!>`;

  const layoutRows = [
    matrixRow,
    `${matrixRow}   Move Left:  Left Arrow`,
    `${matrixRow}   Move Right: Right Arrow`,
    `${matrixRow}   Rotate:     Up Arrow`,
    `${matrixRow}   Soft Drop:  Down Arrow`,
    `${matrixRow}   Hard Drop:  Space`,
    matrixRow,
    `${matrixRow}   Restart:    R`,
    `${matrixRow}   Quit:       Q`,
  ];

  while (layoutRows.length < Matrix.ROW_COUNT) {
    layoutRows.push(matrixRow);
  }

  layoutRows.push("<!====================!>", String.raw`  \/\/\/\/\/\/\/\/\/\/`);

  const indent = " ".repeat(MATRIX_BORDER_ORIGIN_X);

  stdout.write(`\n${layoutRows.map((r) => `${indent}${r}`).join("\n")}\n`);
}

const MAX_STAT_VALUE = 999;

const SCORE_PER_MARK = 1000;
const SCORE_MARK_SPRITE = " ¤";

const MAX_SCORE_MARK_ROWS = 11;
const MAX_SCORE_MARKS_PER_ROW = 5;
const MAX_SCORE_MARKS = MAX_SCORE_MARK_ROWS * MAX_SCORE_MARKS_PER_ROW;

function printStats({ fullLineCount: fullLineCnt, score }: Readonly<GameStats>): void {
  const cursorX = 0;
  let cursorY = 1;

  stdout.cursorTo(cursorX, cursorY++);
  stdout.write(`Full Lines: ${Math.min(fullLineCnt, MAX_STAT_VALUE)}`);

  const scoreMarkCnt = Math.min(Math.trunc(score / SCORE_PER_MARK), MAX_SCORE_MARKS);
  const scoreMarkRowCnt = Math.ceil(scoreMarkCnt / MAX_SCORE_MARKS_PER_ROW);

  const wrappedScore = wrap(score, MAX_STAT_VALUE + 1);
  const displayScore =
    scoreMarkCnt >= MAX_SCORE_MARKS && wrappedScore === MAX_STAT_VALUE ? MAX_STAT_VALUE : wrappedScore;

  stdout.cursorTo(cursorX, cursorY++);
  stdout.write(`Score:      ${displayScore}`);

  for (let row = 0; row < scoreMarkRowCnt; row++) {
    stdout.cursorTo(cursorX, cursorY + row);
    stdout.write(
      SCORE_MARK_SPRITE.repeat(Math.min(scoreMarkCnt - row * MAX_SCORE_MARKS_PER_ROW, MAX_SCORE_MARKS_PER_ROW)),
    );
  }
}

const MATRIX_ORIGIN_X = 25;
const MATRIX_ORIGIN_Y = 1;

const MINO_SPRITE = "[]";

function printMatrix(matrix: Readonly<Matrix>, animation?: Readonly<LineClearAnimation>): void {
  for (let y = 0; y < Matrix.ROW_COUNT; y++) {
    for (let x = 0; x < Matrix.COLUMN_COUNT; x++) {
      const pos: Position = { x, y };

      if (matrix.isCellEmpty(pos) || animation?.isCellVisible(pos) === false) {
        continue;
      }

      stdout.cursorTo(MATRIX_ORIGIN_X + x * MINO_SPRITE.length, MATRIX_ORIGIN_Y + y);
      stdout.write(MINO_SPRITE);
    }
  }
}

function printTetromino(tetromino: Readonly<Tetromino>, origX: number, origY: number): void {
  for (const { x, y } of tetromino.getMinoPositions()) {
    stdout.cursorTo(origX + x * MINO_SPRITE.length, origY + y);
    stdout.write(MINO_SPRITE);
  }
}

const TETROMINO_PREVIEW_OFFSET_X = -14;

const TETROMINO_PREVIEW_ORIGIN_X = MATRIX_BORDER_ORIGIN_X + TETROMINO_PREVIEW_OFFSET_X;
const TETROMINO_PREVIEW_ORIGIN_Y = 12;

export function render(game: Readonly<Game>, animation?: Readonly<LineClearAnimation>): void {
  printLayout();

  printStats(game.getStats());
  printMatrix(game.matrix, animation);

  if (game.isOver || animation) {
    printTetromino(
      game.currentTetromino,
      game.currentTetromino instanceof ITetromino
        ? TETROMINO_PREVIEW_ORIGIN_X - MINO_SPRITE.length
        : TETROMINO_PREVIEW_ORIGIN_X,
      TETROMINO_PREVIEW_ORIGIN_Y,
    );
  } else {
    printTetromino(game.currentTetromino, MATRIX_ORIGIN_X, MATRIX_ORIGIN_Y);

    printTetromino(
      game.nextTetromino,
      game.nextTetromino instanceof ITetromino
        ? TETROMINO_PREVIEW_ORIGIN_X - MINO_SPRITE.length
        : TETROMINO_PREVIEW_ORIGIN_X,
      TETROMINO_PREVIEW_ORIGIN_Y,
    );
  }
}
