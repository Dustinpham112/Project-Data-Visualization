// sparkline.js - tiny charts for the hero cards: a trend line with one highlighted point, and mini horizontal bars.
import { COLORS } from '../constants.js';

export function sparkLine(el, values, o) {                // values: numbers in time order; o.mark = index of the highlighted point
  const W = 150, H = 64, m = { t: 8, r: 8, b: 8, l: 4 };
  const lo = d3.min(values), hi = d3.max(values), pad = (hi - lo) * 0.2 || 1;
  const x = d3.scaleLinear([0, values.length - 1], [m.l, W - m.r]), y = d3.scaleLinear([lo - pad, hi + pad], [H - m.b, m.t]);
  const id = 'sg' + Math.random().toString(36).slice(2, 7);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', o.label);
  const grad = svg.append('defs').append('linearGradient').attr('id', id).attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
  grad.append('stop').attr('offset', '0%').attr('stop-color', '#fff').attr('stop-opacity', 0.35);
  grad.append('stop').attr('offset', '100%').attr('stop-color', '#fff').attr('stop-opacity', 0);
  svg.append('path').datum(values).attr('d', d3.area().x((d, i) => x(i)).y0(H - m.b).y1(d => y(d)).curve(d3.curveMonotoneX)).attr('fill', `url(#${id})`);
  svg.append('path').datum(values).attr('class', 'spark-line').attr('pathLength', 1)
    .attr('d', d3.line().x((d, i) => x(i)).y(d => y(d)).curve(d3.curveMonotoneX));
  const k = o.mark;
  svg.append('circle').attr('class', 'spark-dot').attr('cx', x(k)).attr('cy', y(values[k])).attr('r', 4.5);
}

export function sparkBars(el, items, o) {                 // items: [{ name, v }] largest first; the first bar is highlighted
  const W = 150, H = 64, gap = 4, bh = (H - gap * (items.length - 1)) / items.length, x = d3.scaleLinear([0, d3.max(items, d => d.v)], [0, W - 2]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', o.label);
  svg.selectAll('rect').data(items).join('rect').attr('x', 0).attr('y', (d, i) => i * (bh + gap)).attr('width', d => x(d.v)).attr('height', bh)
    .attr('rx', 3).attr('fill', (d, i) => (i === 0 ? COLORS.highlight : 'rgba(255,255,255,.6)'));
}
