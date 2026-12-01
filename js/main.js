// main.js - start-up: loads data, prepares each question's data and draws the charts.
// AI use: Our team use AI for to take idea and some coding from AI which to fix our code
import { COLORS, COLS, AGE_ORDER, REMOTE_ORDER } from './constants.js';
import { loadAll } from './dataLoader.js';
import { selectRoadUser, onChange } from './interactions.js';
import { lineChart } from './charts/lineChart.js';
import { barChart } from './charts/barChart.js';
import { groupedBar } from './charts/groupedBar.js';
import { indexLine } from './charts/indexLine.js';
import { divergingBar } from './charts/divergingBar.js';
import { heatmap } from './charts/heatmap.js';
import { sparkLine, sparkBars } from './charts/sparkline.js';
import { initUI } from './ui.js';

const D = await loadAll();
const n = d3.format(','), f1 = d3.format('.1f');
const sgn = p => (p >= 0 ? '+' : '\u2212') + Math.abs(p).toFixed(0) + '%';
const fresh = sel => d3.select(sel).selectAll('*').remove();          // clear a chart before redrawing it
const say = (id, text) => d3.select(id).text(id.startsWith('#ins-') ? text.charAt(0).toUpperCase() + text.slice(1) : text);

// ---- Period filter: the years used by Q2, Q3, Q5, Q6 and Q7 (Q1, Q4 and the priorities always use all years)
D.year.sort((a, b) => a[COLS.year] - b[COLS.year]);
const yMin = D.year[0][COLS.year], yMax = D.year[D.year.length - 1][COLS.year];
const RANGES = { all: [yMin, yMax], early: [yMin, yMin + 4], late: [yMin + 5, yMax] };
let range = RANGES.all, sel = null, q2chart = null, topNames = new Set(), otherName = null;
const inRange = d => d[COLS.year] >= range[0] && d[COLS.year] <= range[1];
const periodLabel = () => `${range[0]}\u2013${range[1]}`;

// Growth of each road user between two years (used by Q6 and by the priorities section)
function growth(rows, a, b) {
  const by = d3.group(rows, d => d[COLS.ro]);
  const c = (ro, yr) => d3.sum(by.get(ro) || [], d => (d[COLS.year] === yr ? d[COLS.hosp] : 0));
  const change = [...by.keys()].filter(ro => ro !== 'Other or unknown' && c(ro, a) >= 200)
    .map(ro => ({ name: ro, a: c(ro, a), b: c(ro, b), pct: (c(ro, b) / c(ro, a) - 1) * 100 })).sort((x, y) => y.pct - x.pct);
  return { c, change };
}

// ---- Q1: yearly trend (all years) with an insight calculated from the data
lineChart('#chart-q1', D.year);
{
  const peak = d3.greatest(D.year, d => d[COLS.hosp]), first = D.year[0], last = D.year[D.year.length - 1];
  const drops = D.year.slice(1).map((d, i) => ({ yr: d[COLS.year], p: (d[COLS.hosp] / D.year[i][COLS.hosp] - 1) * 100 }));
  const worst = d3.least(drops, d => d.p);
  say('#ins-q1', `hospitalisations went from ${n(first[COLS.hosp])} in ${first[COLS.year]} to ${n(last[COLS.hosp])} in ${last[COLS.year]} (${sgn((last[COLS.hosp] / first[COLS.hosp] - 1) * 100)}), peaking at ${n(peak[COLS.hosp])} in ${peak[COLS.year]}. The biggest one-year fall was in ${worst.yr} (${sgn(worst.p)}). Series breaks in 2012 and 2017 limit comparisons.`);
}

// ---- Q3: age and sex for the road user selected in Q2
const inGroup = (ro, s) => !s || (s === otherName ? !topNames.has(ro) : ro === s);
function drawQ3() {
  const rows = D.ageSex.filter(d => inRange(d) && inGroup(d[COLS.ro], sel) && AGE_ORDER.includes(d[COLS.age]) && ['Female', 'Male'].includes(d[COLS.sex]));
  const agg = d3.rollups(rows, v => d3.sum(v, d => d[COLS.hosp]), d => d[COLS.age], d => d[COLS.sex]).flatMap(([age, a]) => a.map(([sex, v]) => ({ age, sex, v })));
  groupedBar('#chart-q3', agg);
  say('#q3-sub', `${sel ? `Selected road user: ${sel}` : 'All road users'} \u2022 ${periodLabel()}`);
  const tot = d3.sum(agg, d => d.v), byAge = d3.rollups(agg, v => d3.sum(v, d => d.v), d => d.age).sort((a, b) => b[1] - a[1]);
  if (tot) say('#ins-q3', `for ${sel || 'all road users'}, ages ${byAge[0][0]} have the most cases (${(byAge[0][1] / tot * 100).toFixed(0)}%) and men account for ${(d3.sum(agg.filter(d => d.sex === 'Male'), d => d.v) / tot * 100).toFixed(0)}% of cases with a recorded sex. Counts, not rates.`);
}
onChange(s => {                                                      // runs when a road user is selected or cleared
  sel = s; if (q2chart) q2chart.highlight(s); drawQ3();
  say('#q2-status', s ? `Showing: ${s}.` : 'Showing all road users.'); d3.select('#q2-clear').property('hidden', !s);
  say('#sr-status', s ? `Age and sex chart updated for ${s}.` : 'Age and sex chart reset to all road users.');
});
d3.select('#q2-clear').on('click', () => selectRoadUser(null));

// ---- Everything that depends on the period
function render() {
  const roadUser = D.roadUser.filter(inRange), ageRows = D.ageSex.filter(d => inRange(d) && AGE_ORDER.includes(d[COLS.age]));
  // Q2
  fresh('#chart-q2');
  const totals = d3.rollups(roadUser, v => d3.sum(v, d => d[COLS.hosp]), d => d[COLS.ro]).sort((a, b) => b[1] - a[1]);
  topNames = new Set(totals.slice(0, 5).map(d => d[0]));
  const q2 = totals.slice(0, 5).map(([name, v]) => ({ name, v }));
  otherName = totals.length > 5 ? `Other (${totals.length - 5} groups)` : null;
  if (otherName) q2.push({ name: otherName, v: d3.sum(totals.slice(5), d => d[1]) });
  q2chart = barChart('#chart-q2', q2, { label: 'name', value: 'v', horizontal: true, selectable: true, onSelect: selectRoadUser,
    title: `Hospitalisations by road user, ${periodLabel()}`, valueTitle: `Hospitalisations (${periodLabel()})` });
  q2chart.highlight(sel);
  const all = d3.sum(totals, d => d[1]);
  say('#ins-q2', `in ${periodLabel()}, ${totals[0][0]} accounts for ${(totals[0][1] / all * 100).toFixed(0)}% of hospitalisations and the three largest groups for ${(d3.sum(totals.slice(0, 3), d => d[1]) / all * 100).toFixed(0)}%. These are counts, not risk per distance travelled.`);
  drawQ3();
  // Q5
  fresh('#chart-q5');
  D.fn.sort((a, b) => a[COLS.year] - b[COLS.year] || (a[COLS.half] < b[COLS.half] ? -1 : 1));
  const fn = D.fn.filter(inRange).map(d => ({ ...d, label: `${d[COLS.year]} ${String(d[COLS.half]).slice(0, 3)}` }));
  barChart('#chart-q5', fn, { label: 'label', value: COLS.share, title: `First Nations share of hospitalisations by half-year, ${periodLabel()}`,
    valueTitle: 'Share (%)', width: 800, height: 320, showValues: false, format: v => v.toFixed(1) + '%',
    tickFormat: d => (d.endsWith('Jan') ? d.slice(0, 4) : ''), color: d => (d.label === '2014 Jul' ? COLORS.suppressed : COLORS.q5) });
  // Q6
  fresh('#chart-q6a'); fresh('#chart-q6b');
  const g = growth(roadUser, range[0], range[1]), top5 = totals.slice(0, 5).map(d => d[0]), ROAD_COLORS = ['#0072B2', '#D55E00', '#009E73', '#56B4E9', '#CC79A7'];
  const focusRo = d3.greatest(top5, ro => g.c(ro, range[1]) / g.c(ro, range[0]));
  indexLine('#chart-q6a', top5.map((ro, i) => ({ name: ro, color: ROAD_COLORS[i], values: d3.range(range[0], range[1] + 1).map(year => ({ year, v: g.c(ro, year) })) })),
    { focus: focusRo, title: `Index of hospitalisations by road user, ${range[0]} = 100` });
  divergingBar('#chart-q6b', g.change, { yearA: range[0], yearB: range[1], title: `Percentage change in hospitalisations by road user, ${range[0]} to ${range[1]}` });
  const hi = g.change[0], lo = g.change[g.change.length - 1];
  say('#ins-q6', `between ${range[0]} and ${range[1]}, hospitalisations changed most for ${hi.name} (${sgn(hi.pct)}) and least for ${lo.name} (${sgn(lo.pct)}). Counts, not risk, and only two years are compared, so series breaks and 2020 can affect the result.`);
  // Q7
  fresh('#chart-q7');
  const groupOf = ro => (topNames.has(ro) ? ro : otherName), q7rows = q2.map(d => d.name);
  const cells = q7rows.flatMap(row => {
    const rs = ageRows.filter(d => groupOf(d[COLS.ro]) === row), tot = d3.sum(rs, d => d[COLS.hosp]);
    return AGE_ORDER.map(col => { const v = d3.sum(rs, d => (d[COLS.age] === col ? d[COLS.hosp] : 0)); return { row, col, v, pct: v / tot * 100 }; });
  });
  heatmap('#chart-q7', cells, q7rows, AGE_ORDER, { title: `Share of each road user's hospitalisations by age group, ${periodLabel()}` });
  const older = q7rows.map(row => ({ row, p: d3.sum(cells.filter(c => c.row === row && ['65-74', '75+'].includes(c.col)), c => c.pct) })).sort((a, b) => b.p - a.p);
  say('#ins-q7', `${older[0].row} has the oldest age profile (${older[0].p.toFixed(0)}% of cases aged 65 or over) and ${older[older.length - 1].row} the youngest (${older[older.length - 1].p.toFixed(0)}%). Shares within each road user, not counts.`);
}

// ---- Q4 (all years), hero cards and the priorities section: calculated once from all years
const rem = REMOTE_ORDER.map(r => D.remote.find(d => d[COLS.rem] === r)).filter(Boolean);
barChart('#chart-q4a', rem, { label: COLS.rem, value: COLS.hosp, title: 'Hospitalisations by remoteness', valueTitle: 'Hospitalisations' });
barChart('#chart-q4b', rem, { label: COLS.rem, value: COLS.bed, title: 'Average bed days per hospitalisation by remoteness',
  valueTitle: 'Average bed days', color: () => COLORS.q4b, format: d3.format('.2f'), axisFormat: d3.format('.0f') });

const fullTotals = d3.rollups(D.roadUser, v => d3.sum(v, d => d[COLS.hosp]), d => d[COLS.ro]).sort((a, b) => b[1] - a[1]);
const latest = D.year[D.year.length - 1], peak = d3.greatest(D.year, d => d[COLS.hosp]);
const yrs = D.year.map(d => d[COLS.hosp]), pc = (a, b) => (a / b - 1) * 100;
const top5 = fullTotals.slice(0, 5), allCases = d3.sum(fullTotals, d => d[1]);
const arrow = d => (d >= 0 ? '\u25B2' : '\u25BC');
const sinceFirst = pc(latest[COLS.hosp], D.year[0][COLS.hosp]), vsPeak = pc(latest[COLS.hosp], peak[COLS.hosp]);
const kpis = [                                                      // hero cards: value, label, trend badge and a small chart
  { value: n(latest[COLS.hosp]), label: `hospitalised in ${latest[COLS.year]}`, badge: `${arrow(sinceFirst)} ${Math.abs(sinceFirst).toFixed(0)}% since ${D.year[0][COLS.year]}`,
    draw: el => sparkLine(el, yrs, { mark: yrs.length - 1, label: `Yearly hospitalisations, ${yMin} to ${yMax}: from ${n(yrs[0])} to ${n(yrs[yrs.length - 1])}` }) },
  { value: n(peak[COLS.hosp]), label: `peak year (${peak[COLS.year]})`, badge: `${arrow(vsPeak)} ${Math.abs(vsPeak).toFixed(1)}% vs the peak in ${latest[COLS.year]}`,
    draw: el => sparkLine(el, yrs, { mark: yrs.indexOf(peak[COLS.hosp]), label: `Yearly hospitalisations; the peak is ${n(peak[COLS.hosp])} in ${peak[COLS.year]}` }) },
  { value: fullTotals[0][0], label: `largest road-user group (${n(fullTotals[0][1])} cases)`, badge: `${(fullTotals[0][1] / allCases * 100).toFixed(0)}% of all hospitalisations`,
    draw: el => sparkBars(el, top5.map(([name, v]) => ({ name, v })), { label: `Top five road users: ${top5.map(([nm, v]) => `${nm} ${(v / allCases * 100).toFixed(0)}%`).join(', ')}` }) }];
kpis.forEach(k => {
  const card = d3.select('#kpis').append('div').attr('class', 'kpi'), tx = card.append('div').attr('class', 'kpi-text');
  tx.append('strong').text(k.value); tx.append('span').text(k.label); tx.append('div').attr('class', 'badge').text(k.badge);
  k.draw(card.append('div').attr('class', 'kpi-spark').node());
});

const fullG = growth(D.roadUser, yMin, yMax), cyc = fullG.change.find(d => d.name === 'Pedal cyclist'), ped = fullG.change.find(d => d.name === 'Pedestrian');
const allAge = D.ageSex.filter(d => AGE_ORDER.includes(d[COLS.age])), moto = allAge.filter(d => d[COLS.ro] === 'Motorcyclist');
const maleAdult = rs => d3.sum(rs, d => (d[COLS.sex] === 'Male' && ['17-25', '26-39', '40-64'].includes(d[COLS.age]) ? d[COLS.hosp] : 0)) / d3.sum(rs, d => d[COLS.hosp]);
const bedOf = r => (D.remote.find(d => d[COLS.rem] === r) || {})[COLS.bed];
const fnAll = D.fn.map(d => ({ ...d, label: `${d[COLS.year]} ${String(d[COLS.half]).slice(0, 3)}` }));
const fnText = d => `${d[COLS.share].toFixed(1)}% (${d[COLS.half]} ${d[COLS.year]})`, fnPeak = d3.greatest(fnAll, d => d[COLS.share]);
if (cyc) say('#d-cyc', `${n(cyc.a)} to ${n(cyc.b)} (${sgn(cyc.pct)})`);
if (ped) say('#d-ped', `${n(ped.a)} to ${n(ped.b)} (${sgn(ped.pct)})`);
say('#d-moto', `${(maleAdult(moto) * 100).toFixed(0)}%`); say('#d-moto-all', `${(maleAdult(allAge) * 100).toFixed(0)}%`);
say('#d-bed', `${f1(bedOf('Regional'))} days`); say('#d-bed-cmp', `Major Cities ${f1(bedOf('Major Cities'))} days; Remote ${f1(bedOf('Remote'))} days`);
say('#d-fn', `${fnText(fnAll[0])} to ${fnText(fnAll[fnAll.length - 1])}`); say('#d-fn-peak', fnText(fnPeak));
const HI = COLORS.highlight, BASE = COLORS.base, hl = name => d => (d.label === name ? HI : BASE);
if (cyc && ped) barChart('#chart-d1', [{ label: 'Pedestrian', v: ped.b / ped.a * 100 }, { label: 'Pedal cyclist', v: cyc.b / cyc.a * 100 }],
  { label: 'label', value: 'v', title: 'Index of hospitalisations in the last year, first year = 100', valueTitle: `Index, ${yMax} (${yMin} = 100)`, format: d3.format('.0f'), axisFormat: d3.format('.0f'), color: hl('Pedal cyclist') });
barChart('#chart-d2', [{ label: 'All road users', v: maleAdult(allAge) * 100 }, { label: 'Motorcyclist', v: maleAdult(moto) * 100 }],
  { label: 'label', value: 'v', title: 'Share of cases that are men aged 17 to 64', valueTitle: 'Share of cases (%)', format: v => v.toFixed(0) + '%', axisFormat: d => d + '%', color: hl('Motorcyclist') });
barChart('#chart-d3', ['Major Cities', 'Remote', 'Regional'].map(r => ({ label: r, v: bedOf(r) })),
  { label: 'label', value: 'v', title: 'Average bed days by remoteness', valueTitle: 'Average bed days', format: d3.format('.1f'), axisFormat: d3.format('.0f'), color: hl('Regional') });
barChart('#chart-d4', [[fnAll[0], 'First half-year'], [fnPeak, 'Peak'], [fnAll[fnAll.length - 1], 'Latest half-year']].map(([d, k]) => ({ label: `${k}: ${d[COLS.half]} ${d[COLS.year]}`, v: d[COLS.share] })),
  { label: 'label', value: 'v', title: 'First Nations share at the start, peak and end', valueTitle: 'Share (%)', format: v => v.toFixed(1) + '%', axisFormat: d => d + '%',
    tickFormat: d => d.split(':')[0], color: d => (d.label.startsWith('Peak') ? HI : BASE) });

// ---- Controls: period filter and "Reset exploration"
function setRange(key) {
  range = RANGES[key]; if (sel) selectRoadUser(null);                // a selected road user may not exist in the new period
  render(); say('#range-status', key === 'all' ? 'Showing all years. The trend chart, remoteness charts and \u201cWhere should action start?\u201d always use all years.'
    : `Showing ${periodLabel()} in the road user, age and sex, First Nations, growth and age-profile charts. The trend chart, remoteness charts and \u201cWhere should action start?\u201d still use all years.`);
}
document.querySelectorAll('input[name=range]').forEach(r => r.addEventListener('change', () => setRange(r.value)));
d3.select('#reset-all').on('click', () => {
  document.querySelector('input[name=range][value=all]').checked = true; setRange('all');
  say('#sr-status', 'Exploration reset: all years and all road users.');
});
render();
initUI();                                                            // menu highlight, scroll progress, reveal and count-up
