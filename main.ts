// makefun-x-reposts-02 entry (Node 22, standard library only): it hands POSTS.json
// from the repository root to /output/POSTS.json, where the gate reads it. The
// entry itself is the posts: quotes of make.fun's newest X posts from one public
// account, each carrying make.fun or @makefunai and the play code; POSTS.json
// names their addresses and the house reads their reposts, quotes and likes
// from X. Nothing this program writes about the posts is scored.
//
// POSTS.json here starts as the placeholder, so the gate refuses it as it
// stands. Replace it with your posts' addresses before you submit.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function dirFromEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value !== undefined && value !== '' ? value : fallback;
}

function main(): void {
  const botDir = dirFromEnv('MAKEFUN_BOT_DIR', '/bot');
  const outDir = dirFromEnv('MAKEFUN_OUTPUT_DIR', '/output');
  const source = join(botDir, 'POSTS.json');

  let raw: Buffer;
  try {
    raw = readFileSync(source);
  } catch (err) {
    console.error(`could not read ${source}: ${(err as Error).message}`);
    process.exit(1);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString('utf8'));
  } catch (err) {
    console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
    process.exit(1);
  }

  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0) {
    console.error('POSTS.json holds no posts list');
    process.exit(1);
  }

  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, 'POSTS.json');
  try {
    writeFileSync(dest, raw);
  } catch (err) {
    console.error(`could not write ${dest}: ${(err as Error).message}`);
    process.exit(1);
  }

  // Read the output back and make sure it is the same bytes we were given:
  // the grader runs this program twice and the two runs must agree.
  let written: Buffer;
  try {
    written = readFileSync(dest);
  } catch (err) {
    console.error(`could not read back ${dest}: ${(err as Error).message}`);
    process.exit(1);
  }
  if (!written.equals(raw)) {
    console.error('output does not match POSTS.json');
    process.exit(1);
  }

  console.log(`wrote ${dest} (${raw.length} bytes, ${posts.length} posts, copy verified)`);
}

main();
