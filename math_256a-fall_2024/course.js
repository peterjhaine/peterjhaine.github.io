// Keep the whole schedule readable if scripts are disabled.
(() => {
  const input = document.getElementById('lecture-search');
  if (!input) return;
  const clear = document.getElementById('clear-search');
  const count = document.getElementById('lecture-count');
  const empty = document.getElementById('empty-search');
  const toolbar = document.querySelector('.lecture-toolbar');
  const breaks = [...document.querySelectorAll('[data-break]')];
  const fold = str => str.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const lectures = [...document.querySelectorAll('[data-lecture]')].map(row => {
    const date = row.querySelector('time').dateTime;
    const [yr, m, d] = date.split('-');
    const pretty = new Date(yr, m-1, +d).toLocaleDateString('en-US',{month:'long', day:'numeric', weekday:'long'});
    const shortDate = Number(m)+'/'+Number(d);
    const text = [...row.cells].map(cell => [...cell.childNodes].map(child => child.textContent).join(' ')).join(' ');
    const authors = {CH:'Clausen Hesselholt', GW:'Görtz Wedhorn', V:'Vakil', R:'Riehl', STK:'Stacks Project', KS:'Kashiwara Schapira', Hes:'Hesselholt', Elm:'Elmanto', B:'Bourbaki', E:'Eisenbud'};
    const tags = [...row.querySelectorAll('.lecture-reading a')].map(a => authors[a.hash.slice(1)] || a.textContent);
    // The GW citations are plain text. Keep both authors in the search index.
    if (text.includes('GW, ')) tags.push(authors.GW);
    const video = row.querySelector('.lecture-recording') ? 'video recording' : '';
    const number = row.querySelector('th').textContent;
    const format = row.querySelector('.lecture-title')?.title || '';
    const optional = row.querySelector('.reading-heading') || text.includes('for those interested') ? 'extra material' : '';
    return {row, number, date, index:fold([text, optional, format, date, pretty, shortDate, m+'/'+d, m+'-'+d+'-'+yr, tags.join(' '), video].join(' '))};
  });
  // Compare a complete date with <time datetime>, never with reading or lecture numbers.
  const months = 'january february march april may june july august september october november december'.split(' ');
  function dateFilter(q) {
    const named = q.match(/^([a-z]{3,})\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?$/);
    const numeric = q.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?$/);
    const iso = q.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    let year, month, day;
    if (named) {
      month = months.findIndex(name => name.startsWith(named[1])) + 1;
      if (!month) return null;
      [, , day, year] = named;
    } else if (numeric) {
      [, month, day, year] = numeric;
    } else if (iso) {
      [, year, month, day] = iso;
    } else return null;
    const suffix = '-' + String(month).padStart(2, '0') + '-' + day.padStart(2, '0');
    return date => year ? date === year + suffix : date.endsWith(suffix);
  }
  function update() {
    const q = fold(input.value);
    const terms = q.split(/\s+/).filter(Boolean);
    const number = q.match(/^(?:(?:lecture|class)\s*)?#?(\d{1,2})$/);
    const matchesDate = dateFilter(q);
    let found = 0;
    for (const it of lectures) {
      const show = number ? +number[1] === +it.number
        : matchesDate ? matchesDate(it.date)
        : terms.every(term => it.index.includes(term));
      it.row.hidden = !show;
      if (show) found++;
    }
    for (const row of breaks) row.hidden = Boolean(q);
    empty.hidden = found !== 0;
    clear.hidden = !input.value;
    count.textContent = (q ? found + ' of ' : '') + lectures.length + ' lectures';
  }
  function reset() { input.value=''; update(); input.focus(); }
  input.addEventListener('input',update);
  clear.addEventListener('click',reset);
  input.addEventListener('keydown',e=>{ if (e.key==='Escape') {e.preventDefault();reset();} });
  document.addEventListener('keydown', e=>{
    if (e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement!==input) {
      e.preventDefault();input.focus();
    }
  });
  function showTarget() {
    const target=document.getElementById(location.hash.slice(1));
    if (!target || !target.hidden || !target.matches('[data-lecture]')) return;
    input.value=''; update(); target.scrollIntoView();
  }
  toolbar.hidden=false;
  window.addEventListener('pageshow',()=>{update();showTarget();});
  window.addEventListener('hashchange',showTarget);
  update();
})();
