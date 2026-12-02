/* Shared behaviour for every screen: states, pager, badges, chips, toast, formatting. */
window.Admin = (function () {
  const $ = (id) => document.getElementById(id);
  const mode = new URLSearchParams(location.search).get('state') || '';
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const slug = (s) => norm(s).replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  const fmtDate = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // One status vocabulary (DESIGN.md): text label plus one of five tones.
  const TONES = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'info',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral'
  };
  const badge = (s) => '<span class="badge tone-' + (TONES[s] || 'neutral') + ' b-' + slug(s) + '">' + esc(s) + '</span>';

  function skeletonRows(cols, n) {
    let h = '';
    for (let i = 0; i < (n || 6); i++) h += '<tr>' + '<td><span class="skel"></span></td>'.repeat(cols) + '</tr>';
    return h;
  }
  // Calls o.render(firstUse) once data is "loaded". ?state=loading holds the skeleton, ?state=error shows the error.
  function load(o) {
    o.tbody.innerHTML = skeletonRows(o.cols); o.tbody.setAttribute('aria-busy', 'true');
    o.empty.hidden = true; o.error.hidden = true; o.pager.hidden = true;
    if (mode === 'loading') return;
    setTimeout(() => {
      o.tbody.removeAttribute('aria-busy');
      if (mode === 'error') {
        o.tbody.innerHTML = '';
        o.error.innerHTML = '<span role="alert">' + esc(o.errorText) + '</span><button type="button" class="btn secondary" id="retry">Thử lại</button>';
        o.error.hidden = false;
        o.error.querySelector('#retry').addEventListener('click', () => { location.search = ''; });
        return;
      }
      o.render(mode === 'empty');
    }, 400);
  }
  function empty(el, o) {
    el.innerHTML = '<h2>' + esc(o.firstUse ? o.firstTitle : o.noneTitle) + '</h2><p>' + esc(o.firstUse ? o.firstText : 'Thử đổi từ khóa hoặc bộ lọc.') + '</p>' +
      (o.firstUse ? (o.action ? '<button type="button" class="btn">' + esc(o.action) + '</button>' : '') : '<button type="button" class="btn secondary" id="clear-empty">Xóa bộ lọc</button>');
    const b = el.querySelector('#clear-empty'); if (b) b.addEventListener('click', o.clear);
    const p = el.querySelector('button.btn:not(.secondary)'); if (p && o.onAction) p.addEventListener('click', o.onAction);
    el.hidden = false;
  }
  // The app's one pager: range and total left, rows per page and Previous / Next right.
  function pager(el, o) {
    const pages = Math.max(1, Math.ceil(o.total / o.size));
    const from = o.total ? (o.page - 1) * o.size + 1 : 0, to = Math.min(o.page * o.size, o.total);
    el.innerHTML = '<span id="range" role="status">' + from + '–' + to + ' / ' + o.total + ' ' + o.noun + '</span><div class="ctl"><label for="size">Số dòng mỗi trang</label><select id="size">' +
      [10, 20, 50].map((n) => '<option' + (n === o.size ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
      '<button type="button" class="btn secondary" id="prev"' + (o.page <= 1 ? ' disabled' : '') + '>Trước</button><button type="button" class="btn secondary" id="next"' + (o.page >= pages || !o.total ? ' disabled' : '') + '>Sau</button></div>';
    el.hidden = !o.total;
    el.querySelector('#size').addEventListener('change', (e) => o.onSize(+e.target.value));
    el.querySelector('#prev').addEventListener('click', () => o.onPage(o.page - 1));
    el.querySelector('#next').addEventListener('click', () => o.onPage(o.page + 1));
  }
  // Status tabs with counts. items: [[value, label, count]]
  function tabs(el, items, active, onPick) {
    el.innerHTML = items.map((t) => '<button type="button" aria-pressed="' + (t[0] === active) + '" data-s="' + esc(t[0]) + '">' + esc(t[1]) + '<span class="n">' + t[2] + '</span></button>').join('');
    el.onclick = (e) => { const b = e.target.closest('button'); if (b) onPick(b.dataset.s); };
  }
  // Applied filters as removable chips followed by Clear all. items: [{label, remove}]
  function chips(el, items, clearAll) {
    el.hidden = !items.length;
    el.innerHTML = items.map((c, i) => '<span class="chip">' + esc(c.label) + '<button type="button" data-i="' + i + '" aria-label="Bỏ lọc ' + esc(c.label) + '">×</button></span>').join('') + (items.length ? '<button type="button" class="link-btn" id="clear-all">Xóa tất cả</button>' : '');
    el.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'clear-all') clearAll(); else items[+b.dataset.i].remove();
    };
  }
  let tt;
  function toast(msg) {
    let t = $('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 4000);
  }
  return { $, mode, norm, slug, fmtDate, esc, badge, load, empty, pager, tabs, chips, toast, TONES };
})();
