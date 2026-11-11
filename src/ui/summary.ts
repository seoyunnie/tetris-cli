import { styleText } from "node:util";

import { consola } from "consola";

import type { GameStats } from "../core/game.ts";

type StatDisplay = [label: string, val: string, color: Parameters<typeof styleText>[0]];

export function printStatsSummary({ fullLineCount: fullLineCnt, score }: GameStats): void {
  const statDisplays = [
    ["Score:", score.toLocaleString(), "greenBright"],
    ["Full Lines:", fullLineCnt.toLocaleString(), "cyanBright"],
  ] satisfies StatDisplay[];

  let maxLabelWidth = 0;
  let maxValWidth = 0;

  for (const [label, val] of statDisplays) {
    maxLabelWidth = Math.max(maxLabelWidth, label.length);
    maxValWidth = Math.max(maxValWidth, val.length);
  }

  consola.box(
    styleText(
      "bold",
      statDisplays.map(([l, v, c]) => `${l.padEnd(maxLabelWidth)} ${styleText(c, v.padStart(maxValWidth))}`).join("\n"),
    ),
  );
}
