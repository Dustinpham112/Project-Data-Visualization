// ui.js - presentation helpers: section tags, active menu link, scroll progress, reveal on scroll and KPI count-up.
// AI use: Our team use AI for to take idea and some coding from AI which to fix our code
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAGS = { q1: 'Q1', q2: 'Q2', q3: 'Q3', q4: 'Q4', q5: 'Q5', q6: 'Q6', q7: 'Q7', direction: 'Priorities' };

export function initUI() {
  Object.entries(TAGS).forEach(([id, text]) => {                       // small question label before each heading
    const h = document.querySelector(`#${id} h2`);
    if (h && !h.querySelector('.qtag')) { const s = document.createElement('span'); s.className = 'qtag'; s.textContent = text; h.prepend(s); }
  });
  const bar = document.getElementById('progress'), root = document.documentElement;
  const onScroll = () => { const max = root.scrollHeight - root.clientHeight; if (bar && max > 0) bar.style.width = (root.scrollTop / max * 100) + '%'; };
  document.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('.links a')];           // highlight the menu link of the section in view
    const spy = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => { const on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }), { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('header#overview, section').forEach(s => spy.observe(s));
    if (!reduce) {                                                       // sections and charts fade in when they scroll into view
      const rv = new IntersectionObserver((entries, o) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: 0.05 });
      document.querySelectorAll('section, [id^="chart-"]').forEach(el => { el.classList.add('reveal'); rv.observe(el); });
    }
  }
  if (!reduce) document.querySelectorAll('.kpi strong').forEach(el => {  // count-up for numeric hero cards
    const text = el.textContent, v = +text.replace(/,/g, ''); if (!text || !isFinite(v)) return;
    const t0 = performance.now(), step = () => { const p = Math.min(1, (performance.now() - t0) / 900); el.textContent = p < 1 ? Math.round(v * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US') : text; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
