// Signs in the real game and on the Play page: the same blocks, words, dyes and glow, and the same lines in chat
// after the button.
//
//   node tools/ingame/signtest.mjs 26.4.1 [1.21.5 …]
//
// Uses the headless test server that comes with 1.21.5 and newer, like gametest.mjs. It draws nothing, so how the
// letters look is not checked here: tests/play.test.js holds the colours and places read out of the game's own code.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { loadGame } from '../../core/index.js';
import { loadConversion } from '../../core/convert.js';
import { parseScript } from '../../core/script.js';
import { layout } from '../../core/layout.js';
import { oneCommand } from '../../core/onecommand.js';
import { structureFile } from '../../core/files.js';
import { functionPack } from '../../core/pack.js';
import { quote } from '../../core/snbt.js';
import { KINDS, DYES, commandsFor } from '../../core/screen.js';
import { World, stage, enter } from '../../core/sim/index.js';
import { signRows, signDye } from '../../core/sim/commands.js';
import { readNbt } from '../../core/sim/nbt.js';
import { jarFor } from './server.mjs';

const G = await loadGame(), T = await loadConversion(), SHAPE = { wrap: 24 };
const SCRIPT = `# Manual Try it
[sign] Press | me | {"text":"red","color":"red","bold":true}
[button] say One
[birch_sign] {"text":"Second","color":"#12ab99"} | sign
say Two
kill @e[name=Nobody]
[CCA] say You will not see this
say Three
`;
const PASTE = [1000, 100, 1000], PLACE = [1040, 100, 1000], ROW = [1000, 100, 1040], off = (o, p) => o.map((n, i) => n + p[i]).join(' ');

/** Commands that set up one sign each, for a given corner of the world. */
function signs(v, o) {
  const out = []; let n = 0; const at = () => off(o, [(n % 16) * 2, 0, 2 * Math.floor(n++ / 16)]);
  for (const glow of [false, true]) for (const color of Object.keys(DYES)) { const spot = at(); out.push({ what: `${color}${glow ? ' glowing' : ''}`, spot, run: commandsFor('sign', { ...KINDS.sign.make(), color, glow, at: spot }, v, G, T).commands }); }
  const own = (what, ...run) => { const spot = at(); out.push({ what, spot, run: run.map((c) => c.replace('@', spot)) }); }, four = 'messages:["one","two","three","four"]';
  own('not a dye', `setblock @ oak_sign{front_text:{color:gold,${four}}}`);
  own('dyed on the back', `setblock @ oak_sign[rotation=8]{front_text:{${four}},back_text:{color:lime,has_glowing_text:1b,${four}}}`);
  own('hanging', `setblock @ oak_hanging_sign{front_text:{color:"cyan",${four}}}`);
  own('dyed afterwards', `setblock @ oak_sign{front_text:{${four}}}`, 'data modify block @ front_text.color set value "pink"', 'data merge block @ {front_text:{has_glowing_text:1b}}');
  return out;
}

async function real(v, id, blocks) {
  const doc = parseScript(SCRIPT), p = layout(doc, v, SHAPE), parts = oneCommand(doc, v, SHAPE).parts, row = signs(v, ROW), work = path.resolve(process.env.BP_SERVERS || '.cache/servers', `signs-${id}`), pack = path.join(work, 'packs/signs'); fs.rmSync(work, { recursive: true, force: true });
  const LATER = 40 + parts.length * 40, button = blocks.find((b) => /button/.test(b.id)), fn = {};
  parts.forEach((x, k) => { fn[`part${k}`] = `setblock ${off(PASTE, [0, -1, 0])} stone\nsetblock ${PASTE.join(' ')} command_block{Command:${quote(x.text, v)}}\nsetblock ${off(PASTE, [0, -1, 0])} redstone_block`; });
  const states = (b, more = {}) => `${b.id}[${Object.entries({ ...b.st, ...more }).map((e) => e.join('=')).join(',')}]`, whole = (o, tag) => blocks.map((b, i) => `execute if block ${off(o, b.at)} ${states(b)} run say ${tag} ${i} ok`).join('\n');
  const read = (key, spot) => [`data remove storage signs:x d`, `data modify storage signs:x d.n set value "${key}"`, `data modify storage signs:x d.f set from block ${spot} front_text`, `data modify storage signs:x d.b set from block ${spot} back_text`, 'function signs:tell with storage signs:x d'].join('\n'), written = blocks.map((b, i) => [b, i]).filter(([b]) => /sign$/.test(b.id));
  const press = (o) => `say pressed\nsetblock ${off(o, button.at)} ${states(button, { powered: 'true' })}`;
  const files = functionPack(v, 'signs', {
    load: ['forceload add 980 980 1080 1080', ...parts.map((_, k) => `schedule function signs:part${k} ${20 + k * 40}t`), `schedule function signs:place ${LATER - 20}t`, `schedule function signs:look ${LATER}t`, `schedule function signs:press1 ${LATER + 10}t`, `schedule function signs:press2 ${LATER + 60}t`].join('\n'),
    ...fn, place: [`fill 990 99 980 1080 99 1050 stone`, `place template signs:build ${off(PLACE, [p.min.x, p.min.y, p.min.z])}`, ...row.flatMap((s) => s.run)].join('\n'), tell: '$say sign $(n) $(f) // $(b)',
    look: [whole(PASTE, 'pasted'), whole(PLACE, 'placed'), ...written.map(([b, i]) => read(`p${i}`, off(PASTE, b.at))), ...row.map((s, i) => read(`r${i}`, s.spot))].join('\n'), press1: press(PASTE), press2: press(PLACE),
  });
  files['data/signs/structure/build.nbt'] = await structureFile(doc, v, SHAPE);
  files['data/signs/test_instance/wait.json'] = JSON.stringify({ type: 'minecraft:function', environment: 'minecraft:default', function: 'minecraft:always_pass', structure: 'minecraft:empty', max_ticks: 1, setup_ticks: LATER + 120, required: true });
  for (const [n, x] of Object.entries(files)) { const to = path.join(pack, n); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, x); }
  const log = await new Promise((yes, no) => { let x = ''; const c = spawn(process.env.JAVA || 'java', ['-Xmx2G', '-DbundlerMainClass=net.minecraft.gametest.Main', '-jar', jarFor(id), '--packs', path.join(work, 'packs'), '--tests', 'signs:*', '--universe', path.join(work, 'world')], { cwd: work }); c.stdout.on('data', (d) => (x += d)); c.stderr.on('data', (d) => (x += d)); c.on('error', no); c.on('close', () => yes(x.split('\n'))); });
  fs.writeFileSync(path.join(work, 'log.txt'), log.join('\n')); return log;
}

async function run(id) {
  const v = G.timeline.get(id), w = enter(new World({ seed: 1 }), stage(SCRIPT, G, T, v, SHAPE)), bad = []; w.step(); w.step();
  const blocks = [...w.blocks.values()].filter((b) => b.id !== 'air').map((b) => ({ ...b, st: { ...b.st }, sign: /_sign$/.test(b.id) ? { rows: w.written(b), dye: w.dyed(b) } : null })), c = { self: w.players[0], pos: [0, 0, 0], rot: [0, 0], anchor: 'feet' };
  const row = signs(v, [0, 0, 40]).map((s) => { for (const x of s.run) w.exec(x, c); const b = w.blocks.get(s.spot.split(' ').join()); return { what: s.what, sign: b && { rows: w.written(b), dye: w.dyed(b) } }; });
  const log = await real(v, id, blocks), has = (s) => log.some((l) => l.endsWith(`] ${s}`) || l.endsWith(` ${s}`)), trouble = log.filter((l) => /Failed to load|Couldn't (load|parse)|Whilst parsing|Exception/.test(l)); bad.push(...trouble.slice(0, 4));
  for (const tag of ['pasted', 'placed']) blocks.forEach((b, i) => { if (!has(`${tag} ${i} ok`)) bad.push(`${tag}: the game has no ${b.id} ${JSON.stringify(b.st)} at ${b.at}`); });
  const told = new Map(log.map((l) => l.match(/ sign (\w+) (\{.*\}) \/\/ (\{.*\})\s*$/)).filter(Boolean).map((m) => [m[1], { front_text: readNbt(m[2], true), back_text: readNbt(m[3], true) }]));
  const same = (key, what, mine) => { const d = told.get(key); if (!d || !mine) return bad.push(`${what}: no sign ${d ? 'on the Play page' : 'in the game'}`); const [a, b] = [{ rows: signRows(d, v, w, c), dye: signDye(d, v) }, mine].map((x) => JSON.stringify(x).replace(/#[0-9A-F]{6}/gi, (h) => h.toLowerCase())); if (a !== b) bad.push(`${what}\n     game ${a}\n     play ${b}`); };
  blocks.forEach((b, i) => { if (b.sign) same(`p${i}`, `${b.id} of the build`, b.sign); }); row.forEach((s, i) => same(`r${i}`, s.what, s.sign));
  const before = w.players[0].chat.length; w.press(blocks.find((b) => /button/.test(b.id)).at); for (let i = 0; i < 40; i++) w.step();
  const mine = w.players[0].chat.slice(before).map((l) => l.runs.map((r) => r.t).join('').replace(/^\[.*?\] /, '')), game = log.join('\n').split(/ pressed\n/).slice(1).map((x) => [...x.matchAll(/\] (?:\[Not Secure\] )?\[[^\]]*\] (One|Two|Three|You will not see this)\s*$/gm)].map((m) => m[1]));
  for (const [i, x] of game.entries()) if (x.join() !== mine.join()) bad.push(`button ${i + 1}: the game said ${x.join() || 'nothing'}, the Play page ${mine.join() || 'nothing'}`); if (game.length !== 2) bad.push(`the button was pressed ${game.length} times`);
  console.log(`${bad.length ? 'FAIL' : ' ok '} ${id.padEnd(8)} ${blocks.length} blocks pasted and placed, ${told.size} signs, button: ${mine.join(', ')}${bad.map((b) => `\n   ${b}`).join('')}`); return bad.length;
}
const ids = process.argv.slice(2); if (!ids.length) { console.log('Which versions? For example: node tools/ingame/signtest.mjs 26.4.1'); process.exit(2); }
let failed = 0; for (let i = 0; i < ids.length; i += 4) for (const r of await Promise.all(ids.slice(i, i + 4).map((id) => run(id).catch((e) => { console.log(`FAIL ${id} ${e.stack.slice(0, 600)}`); return 1; })))) failed += r;
process.exit(failed ? 1 : 0);
