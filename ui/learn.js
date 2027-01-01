// The Learn page: lessons on the left, the open one on the right, always in the words of the chosen version.
import { h, clear, debounce, download, tool, mean } from './dom.js';
import { glyph, pic, PICS } from './icons.js';
import { LESSONS, GROUPS, lesson, variant } from './lessons.js';
import { rich, out, script, commands, copyButton } from './prose.js';
import { packBytes } from '../core/pack.js';

const WORDS = new Map(LESSONS.map((l) => [l.id, `${l.title} ${l.about} ${JSON.stringify(l.body)}`.toLowerCase()]));

export class Learn {
  /** @param on { version(id), open({ name, script }), add(script, name) } */
  constructor(root, { game, on }) {
    Object.assign(this, { game, on, id: LESSONS[0].id });
    this.search = h('input', { type: 'search', 'aria-label': 'Search the lessons', oninput: debounce(() => this.menu(), 60) });
    this.nav = h('nav', { class: 'lnav', 'aria-label': 'Lessons' }); this.page = h('article', { class: 'lesson', tabindex: '-1' });
    root.append(h('div', { class: 'lside' }, this.search, this.nav), h('div', { class: 'lpage' }, this.page)); this.scroller = this.page.parentElement;
  }
  setVersion(v) { this.v = v; if (this.shown) this.render(); }
  open(id) { const fresh = !this.shown || (id && id !== this.id); this.shown = true; if (lesson(id)) this.id = id; this.menu(); this.render(); if (fresh) this.scroller.scrollTop = 0; if (id && matchMedia('(max-width: 860px)').matches) this.page.scrollIntoView(); }   // on a phone the list is above the lesson
  close() { this.shown = false; }

  menu() {
    const q = this.search.value.trim().toLowerCase().split(/\s+/).filter(Boolean), hits = LESSONS.filter((l) => q.every((x) => WORDS.get(l.id).includes(x)));
    clear(this.nav, hits.length ? GROUPS.map((name, g) => { const mine = hits.filter((l) => l.group === g); return mine.length > 0 && [h('h3', {}, name), mine.map((l) => h('a', { href: `#learn/${l.id}`, 'aria-current': l.id === this.id ? 'page' : null }, pic(PICS.lessons[l.id]), l.title))]; }) : h('p', { class: 'hint' }, 'No lesson mentions that. ', h('a', { href: '#codex' }, 'Try the Codex')));
  }
  render() {
    const l = lesson(this.id), at = LESSONS.indexOf(l), near = (x, way) => (x ? h('a', { href: `#learn/${x.id}` }, way === 'left' && glyph(way), pic(PICS.lessons[x.id]), x.title, way === 'right' && glyph(way)) : h('span', {}));
    clear(this.page, h('header', {}, h('h2', {}, pic(PICS.lessons[l.id]), l.title), h('p', { class: 'lead' }, l.about)), l.body.map((b) => this.block(b, l)),
      h('p', { class: 'src' }, mean(glyph('book'), 'Read more'), l.source.map(([name, url], i) => [i > 0 && ', ', out(name, url)])),
      h('footer', {}, near(LESSONS[at - 1], 'left'), near(LESSONS[at + 1], 'right')));
  }
  block(b, l) {
    if (typeof b === 'string') return h('p', {}, rich(b));
    if (b.list) return h('ul', {}, b.list.map((x) => h('li', {}, rich(x)))); if (b.steps) return h('ol', {}, b.steps.map((x) => h('li', {}, rich(x))));
    if (b.note) return h('p', { class: 'note' }, rich(b.note));
    if (b.try) return h('p', { class: 'go' }, h('a', { href: `#tools/${b.try[1]}` }, b.try[0]));
    if (b.table) return h('div', { class: 'tablebox' }, h('table', {}, h('thead', {}, h('tr', {}, b.table[0].map((x) => h('th', {}, x)))), h('tbody', {}, b.table.slice(1).map((r) => h('tr', {}, r.map((x) => h('td', {}, rich(x))))))));
    return this.example(b, l);
  }
  /** Code for the chosen version, or the closest there is, with a way to get to the others. */
  example(b, l) {
    const T = this.game.timeline, list = b.code || b.files, { part, fits } = variant(list, this.v, T), last = part.to || T.latest.id, v = fits ? this.v : T.get(this.v.index < T.indexOf(part.from) ? part.from : last);
    const span = (x) => (x.to ? `${x.from} – ${x.to}` : `${x.from}+`), go = (x) => T.list[Math.max(T.indexOf(x.from), x.to ? T.indexOf(x.to) : T.list.length - 1)].id;
    const head = h('div', { class: 'exhead' }, list.length > 1 && h('b', {}, span(part)), list.filter((x) => x !== part).map((x) => h('button', { class: 'link', 'data-tip': `Switch to ${go(x)}`, onclick: () => this.on.version(go(x)) }, span(x))));
    const miss = !fits && h('p', { class: 'warnbar' }, glyph('cross'), this.v.id, h('button', { class: 'get', 'data-tip': `Switch to ${v.id}`, onclick: () => this.on.version(v.id) }, glyph('right'), v.id));
    if (b.code) return h('div', { class: 'example' }, head, miss, script(part.text, this.game, v), h('div', { class: 'row' }, tool(pic(PICS.views.script), 'Open in the editor', () => this.on.open({ name: l.title, script: part.text, version: v.id }), { class: 'primary' }), tool(glyph('plus'), 'Add to my script', () => this.on.add(part.text, l.title)), copyButton(part.text)));
    const files = part.make(v, 'my_pack');
    return h('div', { class: 'example' }, head, miss, Object.entries(files).filter(([n]) => n !== 'pack.mcmeta').map(([n, body]) => h('div', { class: 'file' }, h('h4', {}, n), n.endsWith('.mcfunction') ? commands(body, this.game, v) : h('pre', { class: 'scode learncode' }, body))), h('div', { class: 'row' }, h('button', { class: 'get', onclick: () => download(`${l.id}-${v.id}.zip`, packBytes(files), 'application/zip') }, glyph('download'), `${l.id}-${v.id}.zip`)));
  }
}
