import type { Game } from "./core/game.ts";
import { LineClearAnimation } from "./ui/animations/line-clear.ts";
import { render } from "./ui/renderer.ts";

const MS_PER_SECOND = 1000;

export class GameLoop {
  static readonly #FPS = 30;

  static readonly #GRAVITY_INTERVAL_MS = 800;
  static readonly #FRAME_DURATION_MS = MS_PER_SECOND / GameLoop.#FPS;

  readonly #game: Game;

  #previousTime = 0;

  #gravityAccumulator = 0;
  #renderAccumulator = 0;

  #lineClearAnimation: LineClearAnimation | undefined;

  readonly #onShutdown: () => void;

  constructor(game: Game, onShutdown: () => void) {
    this.#game = game;

    this.#onShutdown = onShutdown;
  }

  #tick(): void {
    if (this.#game.hasQuit) {
      this.#onShutdown();

      return;
    }

    const now = performance.now();
    const dt = now - this.#previousTime;
    this.#previousTime = now;

    this.#renderAccumulator += dt;

    if (this.#game.isClearingLines) {
      this.#lineClearAnimation ??= new LineClearAnimation(this.#game.lineClearRows.toReversed());

      this.#lineClearAnimation.advance(dt);

      if (this.#lineClearAnimation.isComplete) {
        this.#game.completeLineClear();

        this.#lineClearAnimation = undefined;
      }
    } else {
      this.#gravityAccumulator += dt;

      while (this.#gravityAccumulator >= GameLoop.#GRAVITY_INTERVAL_MS) {
        if (!this.#game.isOver) {
          this.#game.moveDown();
        }

        this.#gravityAccumulator -= GameLoop.#GRAVITY_INTERVAL_MS;
      }
    }

    if (this.#renderAccumulator >= GameLoop.#FRAME_DURATION_MS) {
      render(this.#game, this.#lineClearAnimation);

      this.#renderAccumulator %= GameLoop.#FRAME_DURATION_MS;
    }

    setImmediate(() => {
      this.#tick();
    });
  }

  start(): void {
    if (this.#game.hasQuit) {
      return;
    }

    this.#previousTime = performance.now();

    this.#tick();
  }
}
