#!/usr/bin/env node

import process from "node:process";

import { consola } from "consola";

import { Game } from "./core/game.ts";
import { GameLoop } from "./game-loop.ts";
import { createKeypressHandler } from "./ui/input.ts";
import { printStatsSummary } from "./ui/summary.ts";
import { setupTerminal, teardownTerminal } from "./ui/terminal.ts";

const game = new Game();

const keypressHandler = createKeypressHandler(game);

let isShuttingDown = false;

function shutdown(isErr = false): void {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  if (!game.hasQuit) {
    game.quit();
  }

  teardownTerminal(keypressHandler);

  if (!isErr) {
    printStatsSummary(game.getStats());
  }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

process.on("uncaughtException", (err) => {
  shutdown(true);

  consola.error("Uncaught exception:", err);

  process.exit(1);
});

setupTerminal(keypressHandler);

new GameLoop(game, shutdown).start();
