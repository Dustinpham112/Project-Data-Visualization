// interactions.js - tooltip and the shared "selected road user" state used to link Q2 and Q3.
const tip = d3.select('#tooltip');
function place(x, y) {                           // keep the tooltip fully inside the visible screen
  const node = tip.node(), w = node.offsetWidth, h = node.offsetHeight;
  const right = window.scrollX + document.documentElement.clientWidth, bottom = window.scrollY + document.documentElement.clientHeight;
  if (y + h > bottom) y = Math.max(window.scrollY + 4, y - h - 24);
  tip.style('left', Math.max(window.scrollX + 4, Math.min(x, right - w - 8)) + 'px').style('top', y + 'px');
}
export function showTip(event, html) { tip.html(html).style('opacity', 1); place(event.pageX + 12, event.pageY + 12); }
export function showTipAt(el, html) {            // keyboard focus: place the tooltip beside the element
  const r = el.getBoundingClientRect();
  tip.html(html).style('opacity', 1); place(r.right + window.scrollX + 6, r.top + window.scrollY);
}
export function hideTip() { tip.style('opacity', 0); }

let selected = null; const listeners = [];
export function selectRoadUser(name) {           // clicking the selected bar again clears the selection
  selected = (name === null || selected === name) ? null : name;
  listeners.forEach(f => f(selected));
}
export function onChange(f) { listeners.push(f); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && selected) selectRoadUser(selected); });
