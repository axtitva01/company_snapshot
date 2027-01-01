'use strict';
const UNITS = { rupees: 1, lakhs: 1e5, crores: 1e7 };
const fy = y => `${y}-${String(y + 1).slice(2)}`;
const money = v => !Number.isFinite(v) ? 'Not available' : (v < 0 ? '−' : '') + '₹' +
  (Math.abs(v) < 1e5 ? Math.abs(v).toLocaleString('en-IN') : Math.abs(v) >= 1e7 ? (Math.abs(v) / 1e7).toFixed(2) + ' crore' : (Math.abs(v) / 1e5).toFixed(1) + ' lakh');

function parseDate(s) {
  let m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s), slash = false;
  if (!m) {
    const d = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s);
    if (!d) return null;
    m = [s, d[3], d[2], d[1]]; slash = true;
  }
  const iso = `${m[1]}-${m[2]}-${m[3]}`, t = new Date(iso);
  return !isNaN(t) && t.toISOString().startsWith(iso) ? { iso, slash } : null;
}

function clean(text) {
  if (!text.trim()) throw Error('Paste the file contents or choose a file first.');
  if (new Blob([text]).size > 1048576) throw Error('This file is larger than 1 MB. Try a smaller one.');
  let data;
  try { data = JSON.parse(text.trim()); }
  catch (e) { throw Error('We could not read this file. Check that it is complete and in JSON format.'); }
  if (!data || typeof data.company !== 'string' || !data.company.trim()) throw Error('The company name is missing from this file.');
  if (!Array.isArray(data.filings)) throw Error('No list of filings was found in this file.');
  if (data.filings.length > 5000) throw Error('This file has more than 5,000 filings.');

  const issues = [], list = [], seen = new Map();
  const issue = (what, fix) => issues.push({ what, fix });
  data.filings.forEach((raw, i) => {
    const name = raw && raw.id ? String(raw.id) : `Record ${i + 1}`;
    if (!raw || typeof raw.form !== 'string') return issue(`${name} does not say what kind of filing it is.`, 'Left out.');
    const date = parseDate(raw.filed);
    if (!date) return issue(`${name} has a missing or invalid filing date.`, 'Left out.');
    const f = { ...raw, id: name, filed: date.iso };
    for (const k of ['id', 'form', 'name', 'lender', 'note', 'directors', 'shares', 'shareholders']) {
      const t = v => typeof v === 'string' ? (v.length > 120 ? v.slice(0, 117) + '…' : v) : Number.isFinite(v) ? v : undefined;
      f[k] = Array.isArray(f[k]) ? f[k].slice(0, 20).map(t).filter(x => x !== undefined) : t(f[k]);
    }
    if (date.slash) issue(`${name} writes its date as ${raw.filed}.`, `Read as day/month/year: ${date.iso}.`);
    const y = /^(\d{4})-(\d\d)$/.exec(raw.financial_year);
    f.year = y ? +y[1] : null;
    if (f.form === 'Accounts') {
      if (f.year == null || f.year < 1900 || f.year > 2200) return issue(`${name} (accounts) does not state a valid financial year.`, 'Left out.');
      for (const k of ['revenue', 'profit']) {
        const ok = Number.isFinite(raw[k]) && Object.hasOwn(UNITS, raw.unit);
        f[k] = ok ? Math.round(raw[k] * UNITS[raw.unit]) : null;
        if (!ok) issue(`${name} has a missing or unclear ${k} figure or unit.`, 'Shown as not available, not as zero.');
      }
      delete f.unit;
    }
    const key = JSON.stringify(Object.keys(f).sort().map(k => [k, f[k]]));
    const old = seen.get(name) || [];
    if (old.includes(key)) return issue(`${name} appears more than once.`, 'Counted only once.');
    if (old.length) issue(`${name} is used for records with different details.`, 'Both kept. Please confirm which is correct.');
    seen.set(name, [...old, key]);
    list.push(f);
  });
  if (!list.length) throw Error('No readable filings found. ' + (issues[0]?.what || 'The list is empty.'));
  list.sort((a, b) => a.filed.localeCompare(b.filed));

  const years = new Map();
  for (const f of list.filter(f => f.form === 'Accounts'))
    years.set(f.year, [...(years.get(f.year) || []), f]);
  for (const [y, all] of years) {
    const revised = all.filter(f => /revised/i.test(f.note || ''));
    const pick = revised.at(-1) || (all.length === 1 ? all[0] : null);
    years.set(y, pick ? { ...pick } : { id: all.map(f => f.id).join(', '), revenue: null, profit: null, filed: all.at(-1).filed });
    if (all.length > 1) issue(`${fy(y)} has ${all.length} sets of accounts (${all.map(f => `${f.id}: revenue ${money(f.revenue)}, profit ${money(f.profit)}`).join('; ')}).`,
      pick ? `Showing the revised figures (${pick.id}). Ask what changed.` : 'None is marked revised, so no figure is shown.');
  }

  const order = [...years.keys()].sort((a, b) => a - b);
  const original = order.map(y => years.get(y).revenue);
  order.forEach((y, i) => {
    const a = years.get(y), v = original[i];
    const near = [original[i - 1], original[i + 1]].filter(n => n > 0);
    if (!(v > 0) || !near.length) return;
    for (const factor of [100, 0.01]) {
      if (!near.every(n => { const r = n / (v * factor); return r > 0.4 && r < 2.5; })) continue;
      issue(`${a.id} (${fy(y)}) says revenue of ${money(v)}, which is about 100 times off from nearby years.`,
        `Likely a lakh/crore mix-up. Shown as ${money(v * factor)}, marked *. Please check the filed accounts.`);
      if (near.length < 2) { issues.at(-1).fix = 'Only one year to compare with, so not changed. Check the unit.'; continue; }
      a.revenue = v * factor;
      if (a.profit != null) a.profit *= factor;
      a.assumed = true;
    }
  });

  const repaid = list.filter(f => f.form === 'Loan repaid');
  for (const r of repaid) {
    const taken = list.find(f => f.form === 'Loan registered' && f.lender === r.lender && f.amount_inr === r.amount_inr);
    if (r.lender && Number.isFinite(r.amount_inr) && taken && taken.filed > r.filed) issue(`${r.id}: a ${money(r.amount_inr)} loan shows as repaid (${r.filed}) before it was registered (${taken.filed}).`,
      'Do not treat the loan as closed until the lender or MCA records confirm it.');
  }
  const byId = [...list].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  const odd = byId.slice(1).filter((f, i) => f.filed < byId[i].filed).map(f => f.id);
  if (odd.length) issue(`Filing reference numbers are not in date order (${odd.slice(0, 10).join(', ')}).`, 'Sorted by date. Worth checking if a date looks wrong.');

  if (order.length) {
    const returns = new Set(list.filter(f => f.form === 'Annual return').map(f => f.year));
    const today = new Date().toISOString().slice(0, 10);
    const noAccounts = [], noReturns = [];
    for (let y = order[0]; y <= 2200 && (y <= order.at(-1) || `${y + 1}-12-31` < today); y++) {
      if (!years.has(y)) noAccounts.push(fy(y));
      if (returns.size && !returns.has(y)) noReturns.push(fy(y));
    }
    if (noAccounts.length) issue(`No accounts for ${noAccounts.join(', ')}.`, 'Left blank, not estimated. Check MCA records.');
    if (noReturns.length) issue(`No annual return for ${noReturns.join(', ')}.`, 'Ask the company or check MCA records.');
    for (const y of order) if (years.get(y).filed > `${y + 1}-12-31`)
      issue(`${fy(y)} accounts were filed on ${years.get(y).filed}, later than usual.`, 'Check whether the due date was extended.');
  }
  const start = list.find(f => f.form === 'Incorporation');
  if (start && +start.filed.slice(5, 7) > 4) issue('The first financial year is shorter than 12 months (assuming April to March).', 'Compare its growth with caution.');
  const holders = [...new Set(list.filter(f => f.form === 'Annual return').map(f => f.shareholders).filter(Number.isFinite))];
  if (holders.length > 1) issue(`Shareholder count changes (${holders.join(' → ')}).`, 'Check the share records to see when and why.');
  return { company: data.company.length > 120 ? data.company.slice(0, 117) + '…' : data.company, note: data.note, list, years, order, issues };
}

function el(tag, text, parent, cls) {
  const e = document.createElement(tag);
  if (text != null) e.textContent = text;
  if (cls) e.className = cls;
  parent.append(e);
  return e;
}

function describe(f) {
  switch (f.form) {
    case 'Incorporation': return `The company was set up. Directors: ${[].concat(f.directors || 'not listed').join(', ')}.`;
    case 'Share allotment': return `Issued new shares (number: ${Number.isFinite(f.shares) ? f.shares.toLocaleString('en-IN') : 'not listed'}). Amount raised: ${money(f.raised_inr)}.`;
    case 'Loan registered':
    case 'Loan repaid': return `${f.form}. Lender: ${f.lender || 'not listed'}. Amount: ${money(f.amount_inr)}.`;
    case 'Director joined':
    case 'Director left': return `${f.form}: ${f.name || 'name not listed'}.`;
    case 'Annual return': return `Annual return filed, showing ${f.shareholders ?? 'an unknown number of'} shareholders.`;
    case 'Accounts': return null;
    default: return `${f.form} filed.`;
  }
}

function render(d) {
  const root = document.createDocumentFragment();
  const { years, order, list } = d;
  const star = a => a.assumed ? '*' : '';
  const top = el('section', null, root);
  el('h1', d.company, top);
  if (d.note) el('p', String(d.note), top, 'soft');
  const last = order.at(-1), a = years.get(last);
  if (a) {
    el('p', `Latest accounts: FY ${fy(last)}. Revenue: ${money(a.revenue)}. ${a.profit < 0 ? 'Loss' : 'Profit'}: ${money(a.profit == null ? null : Math.abs(a.profit))}.`, top);
    const stats = el('div', null, top, 'stats'), p = years.get(last - 1);
    const stat = (label, value, sub) => { const s = el('div', label, stats); el('b', value, s); el('span', sub, s, 'soft'); };
    const change = k => {
      const now = a[k], was = p?.[k];
      if (now == null || was == null) return 'No earlier figure to compare';
      const when = fy(last - 1) + star(p);
      if (was > 0 && now >= 0) return `${now >= was ? 'Up' : 'Down'} ${Math.abs((now / was - 1) * 100).toFixed(0)}% on ${when}`;
      const say = x => x < 0 ? `loss of ${money(-x)}` : `profit of ${money(x)}`;
      return `${say(now)[0].toUpperCase() + say(now).slice(1)}, against a ${say(was)} in ${when}`;
    };
    stat('Revenue', money(a.revenue) + star(a), change('revenue'));
    stat(a.profit < 0 ? 'Loss' : 'Profit', money(a.profit == null ? null : Math.abs(a.profit)) + star(a), change('profit'));
    stat('Profit margin', a.revenue > 0 && a.profit != null ? (a.profit / a.revenue * 100).toFixed(1) + '%' : 'Not available', a.profit < 0 ? 'Loss on each ₹100 of revenue' : 'Profit earned on each ₹100 of revenue');
  } else el('p', 'This file has no accounts, so there is no revenue or profit to show.', top);

  const all = [...order, ...list.map(f => f.year ?? +f.filed.slice(0, 4) - (+f.filed.slice(5, 7) < 4))];
  const span = [...new Set(all)].sort((x, y) => x - y);
  const chartYears = [];
  for (let y = order[0]; y <= last; y++) chartYears.push(y);
  for (const [key, title] of [['revenue', 'Revenue over time'], ['profit', 'Profit and loss over time']]) {
    if (!a) break;
    const s = el('section', null, root);
    el('h2', title, s);
    const max = order.reduce((m, y) => Math.max(m, Math.abs(years.get(y)[key] || 0)), 1);
    for (const y of chartYears) {
      const v = years.get(y), n = v ? v[key] : null;
      const row = el('div', null, s, 'row');
      el('span', fy(y), row);
      const track = el('span', null, row);
      if (n != null) el('div', null, track, n < 0 ? 'bar loss' : 'bar').style.width = Math.abs(n) / max * 100 + '%';
      el('span', n == null ? 'No figure' : money(n) + star(v), row);
    }
    if (key === 'profit') el('p', 'Red bars are losses. * marks a figure we corrected for a likely unit mistake.', s, 'soft');
  }

  const story = el('section', null, root);
  el('h2', 'What happened each year', story);
  el('p', 'Financial years run April to March. Events appear in the year they were filed.', story, 'soft');
  for (const y of span) {
    el('h3', fy(y), story);
    const v = years.get(y), ul = el('ul', null, story);
    if (v) el('li', `Revenue ${money(v.revenue)}${star(v)}, ${v.profit < 0 ? 'loss' : 'profit'} ${money(v.profit == null ? null : Math.abs(v.profit))}${star(v)}.`, ul);
    else el('li', 'No accounts in this file.', ul);
    for (const f of list) {
      const fyear = f.year ?? +f.filed.slice(0, 4) - (+f.filed.slice(5, 7) < 4);
      const text = fyear === y && describe(f);
      if (text) el('li', text, ul);
    }
  }

  const probs = el('section', null, root);
  el('h2', `Check before you rely on this (${d.issues.length})`, probs);
  const ul = el('ul', null, probs);
  for (const i of d.issues.slice(0, 200)) {
    const li = el('li', null, ul);
    el('strong', i.what, li); el('div', i.fix, li);
  }
  if (d.issues.length > 200) el('p', 'Only the first 200 are shown.', probs);
  if (!d.issues.length) el('p', 'These checks found no problems. That does not prove the data is correct.', probs);
  document.getElementById('report').replaceChildren(root);
}

const $ = id => document.getElementById(id);
function load(text) {
  try {
    render(clean(text));
    $('msg').textContent = ''; $('previous').hidden = true;
    return true;
  } catch (e) {
    $('msg').textContent = e.message;
    $('previous').textContent = 'We could not read the new file, so you are still seeing the previous company. Details are at the bottom.';
    $('previous').hidden = false;
    return false;
  }
}
const sample = () => load(JSON.stringify(window.SAMPLE));
$('go').onclick = () => { if (load($('box').value)) scrollTo(0, 0); };
$('reset').onclick = () => { $('box').value = ''; $('file').value = ''; sample(); scrollTo(0, 0); };
$('file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  if (f.size > 1048576) { $('msg').textContent = 'This file is over the 1 MB limit. The company shown has not changed.'; return; }
  if (load(await f.text())) scrollTo(0, 0);
  e.target.value = '';
};
sample();
