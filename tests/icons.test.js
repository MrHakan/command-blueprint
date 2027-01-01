// Pictures stand in for words on the page, so a missing one would leave a button that says nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PICS, GLYPHS } from '../ui/icons.js';
import { LESSONS } from '../ui/lessons.js';
import { EXAMPLES } from '../ui/examples.js';
import { TOOLS } from '../ui/links.js';
import { NODES } from '../core/graph.js';
import { KINDS } from '../core/screen.js';
import { loadGame } from '../core/index.js';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const same = (group, ids) => assert.deepEqual(Object.keys(PICS[group]).sort(), [...new Set(ids)].sort(), group);

test('every picture the page asks for by name is there', () => {
  for (const [group, list] of Object.entries(PICS)) for (const [k, id] of Object.entries(list)) assert.ok(fs.existsSync(new URL(`../assets/minecraft-id/minecraft_${id}.png`, import.meta.url)), `${group}.${k}: ${id}`);
});
test('everything in a list with pictures has one', async () => {
  const { timeline } = await loadGame();
  same('views', [...read('index.html').matchAll(/data-view-tab="(\w+)"/g)].map((m) => m[1]));
  same('eras', timeline.eras.map((e) => e.from)); same('lessons', LESSONS.map((l) => l.id)); same('tools', TOOLS.map((t) => t.id));
  same('examples', EXAMPLES.map((x) => x.name)); same('screen', Object.keys(KINDS)); same('cards', Object.keys(NODES));
  same('kinds', [...read('ui/codex.js').match(/const KINDS = (.*);/)[1].matchAll(/\['([\w/]+)', '/g)].map((m) => m[1]));
});
test('every drawing that is asked for exists', () => {
  const all = ['index.html', ...fs.readdirSync(new URL('../ui', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `ui/${f}`)].map(read).join('\n');
  for (const [, name] of all.matchAll(/(?:glyph\(|data-glyph=")'?(\w+)['"]/g)) assert.ok(GLYPHS.includes(name), name);
  for (const [, a, b] of all.matchAll(/glyph\([^()]*\? '(\w+)' : '(\w+)'\)/g)) for (const n of [a, b]) assert.ok(GLYPHS.includes(n), n);
});
