import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = new URL('./', import.meta.url);
const ranks = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
const load = (path) => readFile(new URL(path, root), 'utf8');
const generate = () => {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('generate.mjs', root))]);
  assert.equal(result.status, 0, result.stderr.toString());
};

test('complete original-art proof has correct ranks, suits, pips and opposing indices', async () => {
  generate();
  assert.equal((await readdir(new URL('faces/', root))).length, 36);
  for (const suit of suits) {
    for (const rank of ranks) {
      const svg = await load(`faces/${rank}-${suit}.svg`);
      assert.match(svg, new RegExp(`data-rank="${rank}" data-suit="${suit}"`));
      assert.equal((svg.match(/data-index="/g) ?? []).length, 2);
      assert.match(svg, /data-index="bottom" transform="translate\(100 140\) rotate\(180\)"/);
      assert.equal(
        (svg.match(/data-pip="body"/g) ?? []).length,
        /^\d/.test(rank) ? Number(rank) : rank === 'A' ? 1 : 0,
      );
      if (['J', 'Q', 'K'].includes(rank)) {
        assert.match(svg, new RegExp(`data-court="${rank}"`));
        assert.match(
          svg,
          /data-court-half="bottom" transform="translate\(100 140\) rotate\(180\)"/,
        );
      }
      // Shipping-art candidates must be font-independent and entirely local/static.
      assert.doesNotMatch(
        svg,
        /<(?:text|script|image|foreignObject)\b|(?:href|src)="(?:https?:|\/\/)|@import|font-family/,
      );
      assert.match(svg, /fill="#fffcf3"/);
      assert.match(
        svg,
        new RegExp(`data-ink="${['hearts', 'diamonds'].includes(suit) ? '#a12832' : '#191919'}"`),
      );
    }
  }
});

test('atlas and review sheets contain exactly one copy of every face at declared scales', async () => {
  generate();
  for (const file of ['faces-atlas.svg', 'faces-enlarged.svg', 'faces-actual.svg']) {
    const svg = await load(file);
    const cells = [...svg.matchAll(/data-face="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(cells.length, 36);
    assert.equal(new Set(cells).size, 36);
    for (const suit of suits)
      for (const rank of ranks) assert.ok(cells.includes(`${rank}-${suit}`));
  }
  assert.match(await load('faces-actual.svg'), /data-card-width="72" data-card-height="100.8"/);
  assert.match(await load('faces-enlarged.svg'), /data-card-width="140" data-card-height="196"/);
});

test('one opaque navy back uses centered rotational pairs; wood is deterministic original artwork', async () => {
  generate();
  const back = await load('back.svg');
  assert.match(back, /fill="#243b53"/);
  assert.match(back, /data-back-half="bottom" transform="translate\(100 140\) rotate\(180\)"/);
  assert.doesNotMatch(back, /data-(?:rank|suit|face)|opacity|<text/);
  const wood = await load('wood.svg');
  assert.match(wood, /#96623d/);
  assert.match(wood, /data-grain="original-deterministic"/);
  const files = [
    'back.svg',
    'wood.svg',
    'faces-atlas.svg',
    'faces-enlarged.svg',
    'faces-actual.svg',
    'surfaces-proof.svg',
    'faces/Q-hearts.svg',
  ];
  const before = await Promise.all(files.map(load));
  generate();
  assert.deepEqual(await Promise.all(files.map(load)), before);
});
