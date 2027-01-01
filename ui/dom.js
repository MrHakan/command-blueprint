// Small helpers for building and wiring up elements.
import { glyph } from './icons.js';

export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !['list', 'form', 'type'].includes(k) && typeof v !== 'string') el[k] = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const clear = (el, ...kids) => { el.replaceChildren(...kids.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false)); return el; };
export const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export const store = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};

let box;
export function toast(message, { undo, action, link, tone = '' } = {}) {
  box ??= (document.querySelector('#ruler') || document.body).appendChild(h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }));
  const el = h('div', { class: `toast ${tone}` }, h('span', {}, message), action && h('button', { class: 'link', onclick: () => { action[1](); el.remove(); } }, action[0]), undo && tool(glyph('undo'), 'Undo', () => { undo(); el.remove(); }), link && h('a', { class: 'starlink', href: link[1], target: '_blank', rel: 'noopener', onclick: () => el.remove() }, glyph('star'), link[0]));
  clear(box, el);
  setTimeout(() => el.remove(), undo || action || link ? 8000 : 4000);
}

export function dialog(title, body, { wide = false } = {}) {
  const el = h('dialog', { class: `sheet${wide ? ' wide' : ''}`, 'aria-label': title },
    h('header', {}, h('h2', {}, title), tool(glyph('cross'), 'Close', () => el.close())), h('div', { class: 'sheet-body' }, body));
  el.addEventListener('close', () => el.remove());
  el.addEventListener('mousedown', (e) => { if (e.target === el) el.close(); });
  document.body.append(el);
  el.showModal();
  return el;
}

export function download(name, content, type = 'application/octet-stream') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export async function copy(text, button) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = document.body.appendChild(h('textarea', { style: { position: 'fixed', opacity: 0 } })); t.value = text; t.select();
    const done = document.execCommand('copy'); t.remove();
    if (!done) { toast('The browser blocked copying. Select the text and press Ctrl+C.', { tone: 'bad' }); return; }
  }
  if (button && !button.dataset.done) { const old = [...button.childNodes]; button.dataset.done = '1'; button.style.minWidth = `${button.offsetWidth}px`; button.replaceChildren(glyph('check')); setTimeout(() => { button.replaceChildren(...old); button.style.minWidth = ''; delete button.dataset.done; }, 1400); }
}
/** Give something a picture, and keep its name for whoever points at it or has the page read out. */
export const wear = (el, face, name) => { el.replaceChildren(...[face].flat()); el.dataset.tip = name; el.setAttribute('aria-label', name); return el; };
/** A picture with a meaning, where there is nothing to press. */
export const mean = (face, name, cls = '') => h('span', { class: `mean ${cls}`.trim(), role: 'img', 'data-tip': name, 'aria-label': name }, face);
/** A switch with a picture on it. */
export const flip = (face, name, on, onchange) => h('label', { class: 'flip', 'data-tip': name }, h('input', { type: 'checkbox', checked: !!on, 'aria-label': name, onchange: (e) => onchange(e.target.checked) }), face);
/** A button that is a picture. Its name shows up when it is pointed at. */
export const tool = (face, name, onclick, { class: cls = '', ...more } = {}) => h('button', { class: `ico ${cls}`.trim(), 'data-tip': name, 'aria-label': name, onclick, ...more }, face);

let tip, tipped, tipSoon;
function hideTip() { clearTimeout(tipSoon); tipped = null; tip?.remove(); }
function showTip(el) {
  if (!el.isConnected || !el.dataset.tip || el.getAttribute('aria-selected') === 'true') return; tip ??= h('div', { class: 'tip', 'aria-hidden': 'true' }); tip.textContent = el.dataset.tip; (el.closest('dialog') || document.body).append(tip);
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, t = tip.offsetHeight, below = r.bottom + 7 + t < innerHeight; tip.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2))}px`; tip.style.top = `${below ? r.bottom + 7 : r.top - t - 7}px`;
}
/** Names for pictures: quicker than the browser's own, and on a touch screen they show while a finger is down. */
export function startTips() {
  const on = (e, wait) => { const el = e.target.closest?.('[data-tip]'); if (el === tipped) return; hideTip(); if (el) { tipped = el; tipSoon = setTimeout(() => showTip(el), wait); } };
  addEventListener('pointerover', (e) => on(e, e.pointerType === 'touch' ? 0 : 120)); addEventListener('focusin', (e) => e.target.matches?.(':focus-visible') && on(e, 300)); addEventListener('focusout', hideTip); addEventListener('click', hideTip); addEventListener('scroll', hideTip, true); addEventListener('keydown', hideTip);
}
export const pickFile = (accept) => new Promise((res) => { const i = h('input', { type: 'file', accept, onchange: () => res(i.files[0]) }); i.click(); });

let pictures = new Set();
/** Names of the pictures that exist, so nothing asks for one that does not. */
export const setPictures = (list) => { pictures = new Set(list); };
const ICONS = { mob_effect: (id) => `assets/effects/${id}.png` };
/** The picture for an id, or nothing when there is none. */
export function icon(reg, id) {
  const b = String(id).replace(/^[!#]?(minecraft:)?/, '').replace(/[[{ ].*$/, '');
  const src = reg === 'item' || reg === 'block' ? `assets/minecraft-id/minecraft_${b}.png` : reg === 'entity_type' ? `assets/minecraft-id/minecraft_${b}_spawn_egg.png` : ICONS[reg]?.(b);
  if (!src || !b || !pictures.has(src.replace(/^.*\/|\.png$/g, ''))) return h('span', { class: 'pic' });
  return h('span', { class: 'pic' }, h('img', { src, alt: '', loading: 'lazy', width: '20', height: '20'}));
}
