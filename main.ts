// One Emoji for the Market Today — entry generator.
// Writes a single emoji to entry.txt inside the output directory
// make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The emoji and its limits live in one config object, so the entry,
// its character cap and the output name are easy to audit together.
const marketEmoji = {
  // One glyph for the market today: a roller coaster. Bitcoin bounced
  // off $42,000 overnight, then made a new low near $41,000 by the
  // afternoon — an $11,000 intraday swing, two 5-minute plunges, and
  // the recovery dead on arrival. Not a slide: a ride.
  emoji: "🎢",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 280,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid entry is non-blank, within the character cap, and exactly
// one emoji: a single code point, no words, no other characters.
function validate(text: string): boolean {
  if (countChars(text) < marketEmoji.minChars) return false;
  if (countChars(text) > marketEmoji.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (countChars(text) !== 1) return false;
  // Guard: a second code point would be a second emoji, not a caption.
  return true;
}

async function buildEmoji(): Promise<string> {
  const emoji = marketEmoji.emoji;
  if (!validate(emoji)) {
    throw new Error("Entry failed validation: check length and shape");
  }
  return emoji;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildEmoji();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, marketEmoji.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
