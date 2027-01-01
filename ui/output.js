// Everything the build can leave the page as.
import { h, clear, copy, download, toast, tool, mean, flip } from './dom.js';
import { glyph, pic, PICS } from './icons.js';
import { oneCommand, LIMIT } from '../core/onecommand.js';
import { stepList, functionFiles, packZip, structureFile, schematicFile } from '../core/files.js';

const TABS = [['one', 'One command', () => pic(PICS.rest.one)], ['steps', 'Step by step', () => glyph('list')], ['pack', 'Data pack', () => pic(PICS.rest.pack)], ['files', 'Structure and schematic files', () => pic(PICS.rest.files)]];
const fileName = (s) => (s || 'build').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'build';

export class Output {
  constructor(root, { game, onOption, onTake = () => {} }) {
    Object.assign(this, { game, onOption, onTake, tab: 'one', part: 0 });
    this.tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Export' }, TABS.map(([id, name, face]) => h('button', { role: 'tab', 'aria-label': name, 'data-tip': name, id: `tab-${id}`, 'aria-controls': 'out', 'data-tab': id, onclick: () => { this.tab = id; this.render(); } }, face())));
    this.body = h('div', { class: 'outbox', id: 'out', role: 'tabpanel' });
    root.append(this.tabs, this.body);
  }
  update(ctx) { this.ctx = ctx; this.render(); }
  /** The longest part, for the title block. */
  length() { return this.result?.length || 0; }

  compute(ctx) { this.result = ctx.doc.sections.length ? oneCommand(ctx.doc, ctx.v, ctx.opt) : null; return this.result; }

  render() {
    const { ctx } = this;
    if (!ctx) return;
    [...this.tabs.children].forEach((b) => { const on = b.dataset.tab === this.tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    this.body.setAttribute('aria-labelledby', `tab-${this.tab}`);
    if (!ctx.doc.sections.length) { clear(this.body, h('div', { class: 'blank' }, pic(PICS.rest.one))); return; }
    const errors = ctx.errors ? h('p', { class: 'warnbar' }, glyph('cross'), `${ctx.errors} ${ctx.errors === 1 ? 'line' : 'lines'} will fail in ${ctx.v.id}`) : null;
    clear(this.body, errors, this[this.tab]());
  }
  notes(list) { return list.length ? h('ul', { class: 'notes' }, list.map((n) => h('li', {}, n))) : null; }
  toggle(key, face, name, extra) { return flip(face, name, this.ctx.opt[key], (on) => this.onOption(key, on ? extra ?? true : null)); }
  /** The button that takes it away, and the only filled one on the page. */
  take(text, name) { return tool(glyph('copy'), name, (e) => { copy(text, e.currentTarget); this.onTake(); }, { class: 'primary take' }); }
  fetch(file, go) { return h('button', { class: 'get', onclick: go }, glyph('download'), file); }

  one() {
    const { v, opt } = this.ctx, r = this.result, go = (id) => () => { this.tab = id; this.render(); };
    if (r.problems.length && !r.parts.length) return [h('p', { class: 'hint' }, r.problems[0]), h('div', { class: 'row' }, tool(glyph('list'), 'Show the steps', go('steps')), tool(pic(PICS.rest.files), 'Get the schematic', go('files')))];
    this.part = Math.min(this.part, r.parts.length - 1);
    const p = r.parts[this.part], many = r.parts.length > 1, pct = Math.min(100, (p.text.length / LIMIT) * 100), then = () => glyph('right');
    const eggs = this.game.reg.list('item', v.index).filter((x) => /spawn_egg$/.test(x));
    return [
      many && h('div', { class: 'parts', role: 'group', 'aria-label': 'Parts' }, r.parts.map((_, i) => h('button', { 'aria-label': `Part ${i + 1}`, 'aria-pressed': String(i === this.part), onclick: () => { this.part = i; this.render(); } }, String(i + 1)))),
      h('textarea', { class: 'result', readonly: true, rows: '5', spellcheck: 'false', 'aria-label': 'One command', value: p.text, onfocus: (e) => e.target.select() }),
      // copy it, put it here, do this: the whole instruction in pictures
      h('div', { class: 'row how' }, this.take(p.text, many ? `Copy part ${this.part + 1}` : 'Copy the command'), then(),
        opt.egg ? [mean(h('i', { class: 'cb chat' }), 'Run it in chat to get the egg'), then(), mean(pic(v.states ? opt.egg : PICS.rest.egg), 'Use the egg'), mean(pic(PICS.rest.ground), 'On open ground')]
          : [tool(pic(PICS.rest.one), 'Paste it into an impulse command block on open ground. Press to copy the /give for one', (e) => copy(v.brigadier ? '/give @s command_block' : '/give @p command_block', e.currentTarget)), then(), mean(pic(PICS.rest.power), 'Power it')],
        h('div', { class: 'meter', 'data-tip': `A command block holds ${LIMIT.toLocaleString('en')} characters` }, h('i', { style: { width: `${pct}%` } })), h('span', { class: 'count' }, p.text.length.toLocaleString('en'))),
      h('div', { class: 'opts' }, this.toggle('quiet', glyph('mute'), 'Hide command messages in chat'), v.chains && this.toggle('egg', pic(PICS.rest.egg), 'As a spawn egg', v.states ? 'bat_spawn_egg' : 'spawn_egg'), opt.egg && v.chains && v.states && h('select', { 'aria-label': 'Which egg', onchange: (e) => this.onOption('egg', e.target.value) }, eggs.map((x) => h('option', { value: x, selected: x === opt.egg }, x.replace(/_spawn_egg$/, '').replace(/_/g, ' ')))), this.toggle('credit', glyph('heart'), 'Thank MrHakan in chat')),
      this.notes([...r.problems, ...r.notes]),
    ];
  }

  steps() {
    const { doc, v, opt, name } = this.ctx, { lines, manual, plan } = stepList(doc, v, opt), text = lines.map((l) => l.command).join('\n');
    return [
      manual && h('p', { class: 'hint' }, `${v.id} cannot place blocks by command. Put them down as drawn and type one command into each.`),
      h('div', { class: 'row' }, this.take(text, 'Copy all'), v.functions && this.fetch('.mcfunction', () => { download(`${fileName(name)}.mcfunction`, `${text}\n`, 'text/plain'); this.onTake(); })),
      h('ol', { class: 'steps' }, lines.map((l) => h('li', {}, h('button', { onclick: (e) => { copy(l.command); const b = e.currentTarget; b.classList.add('done'); } }, manual ? h('span', { class: 'pos' }, `${l.at.x}, ${l.at.y}, ${l.at.z}`) : null, h('code', {}, l.command))))),
      this.notes(plan.notes),
    ];
  }

  pack() {
    const { doc, v, name } = this.ctx;
    if (!v.functions) return h('p', { class: 'hint' }, 'Data packs need 1.12 or newer.');
    const { files, notes, name: zipName } = functionFiles(doc, v, { name: name || 'build' });
    return [
      h('div', { class: 'row' }, this.fetch(zipName, () => { download(zipName, packZip(files), 'application/zip'); this.onTake(); })),
      h('div', { class: 'files' }, Object.entries(files).map(([f, t]) => h('details', {}, h('summary', {}, f), h('pre', {}, t)))),
      this.notes(notes),
    ];
  }

  files() {
    const { doc, v, opt, name } = this.ctx, base = fileName(name), ext = v.schematic === 'sponge' ? 'schem' : 'schematic';
    const save = async (make, file) => { try { download(file, await make()); this.onTake(); } catch (e) { toast(`Could not write the file: ${e.message}`, { tone: 'bad' }); } };
    return [
      v.structureFile && h('div', { class: 'row' }, mean(pic(PICS.rest.files), "For the game's own structure blocks"), this.fetch(`${base}.nbt`, () => save(() => structureFile(doc, v, opt), `${base}.nbt`)), glyph('right'), h('code', { 'data-tip': "The folder inside the world's own" }, v.since('26.1') ? 'generated/minecraft/structure' : v.brigadier ? 'generated/minecraft/structures' : 'structures')),
      h('div', { class: 'row' }, mean(pic(PICS.rest.edit), v.schematic === 'sponge' ? 'For WorldEdit and other building mods' : 'For MCEdit and older WorldEdit'), this.fetch(`${base}.${ext}`, () => save(() => schematicFile(doc, v, opt), `${base}.${ext}`))),
      v.method === 'fill-clock' || v.method === 'relay' ? h('p', { class: 'hint' }, 'Loops need a start here: after pasting, place a redstone block above the first helper block.') : null];
  }
}
