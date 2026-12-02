/* Shared helpers: ?state= switch, diacritic-insensitive search, toasts, skeleton rows, URL state. */
const $ = (id) => document.getElementById(id);
const PARAMS = new URLSearchParams(location.search);
const STATE = PARAMS.get('state');
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = new Intl.NumberFormat('vi-VN');
const nf1 = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function toast(msg) {
  let box = $('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.remove(), 5000);
}
function setUrl(obj) {
  const u = new URLSearchParams();
  for (const k in obj) if (obj[k]) u.set(k, obj[k]);
  if (STATE) u.set('state', STATE);
  const s = u.toString();
  try { history.replaceState(null, '', s ? '?' + s : location.pathname); } catch (e) {}
}
function skeletonRows(cols, n) {
  let h = '';
  for (let i = 0; i < n; i++) { h += '<tr aria-hidden="true">'; for (let c = 0; c < cols; c++) h += '<td><span class="sk animate-pulse" style="width:' + (50 + ((i + c) * 13) % 40) + '%"></span></td>'; h += '</tr>'; }
  return h;
}
/* mode: 'loading' | 'error' | 'empty' | 'data'. Returns the initial mode and calls ready() when data may show. */
function bootState(onMode) {
  if (STATE === 'loading') return onMode('loading');
  if (STATE === 'error') return onMode('error');
  if (STATE === 'empty') return onMode('empty');
  onMode('loading');
  setTimeout(() => onMode('data'), 400);
}
function retry() { location.href = location.pathname; }
