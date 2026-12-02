/* ChamCong Pro shared script: app shell, status badges, dates, toast, confirm dialog and the one list component
   (status tabs, filter bar, chips, table, pager and the empty / loading / error states reached through ?state=). */
(function () {
  'use strict';

  const ICONS = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>'
  };
  const icon = (n) => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const fmtDate = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '–');
  const nf = new Intl.NumberFormat('vi-VN');
  const nf1 = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  /* One status vocabulary for the whole app (DESIGN.md). */
  const TONES = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'info'
  };
  const badge = (s) => '<span class="badge tone-' + (TONES[s] || 'neutral') + '">' + esc(s) + '</span>';

  /* ---------- shell ---------- */
  const NAV = [
    ['employees.html', 'Nhân viên', 'users'], ['timesheets.html', 'Bảng chấm công', 'clock'],
    ['leave-requests.html', 'Đơn nghỉ phép', 'calendar'], ['reports.html', 'Báo cáo', 'chart'], ['settings.html', 'Cài đặt', 'sliders']
  ];
  const here = location.pathname.split('/').pop() || 'employees.html';
  const aside = document.createElement('aside');
  aside.className = 'sidebar';
  aside.innerHTML = '<div class="logo">' + icon('clock') + '<span>ChấmCông Pro</span></div><nav aria-label="Điều hướng chính">' +
    NAV.map((n) => '<a href="' + n[0] + '" aria-label="' + n[1] + '" title="' + n[1] + '"' + (n[0] === here ? ' aria-current="page"' : '') + '>' + icon(n[2]) + '<span>' + n[1] + '</span></a>').join('') + '</nav>';
  document.body.insertBefore(aside, document.body.firstChild);
  const toasts = document.createElement('div');
  toasts.className = 'toasts';
  toasts.setAttribute('role', 'status');
  toasts.setAttribute('aria-live', 'polite');
  document.body.appendChild(toasts);

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    toasts.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  }

  /* Confirmation: names the record and the consequence, focus starts on Cancel. Resolves null, true or the reason. */
  function confirmDialog(o) {
    return new Promise((resolve) => {
      const d = document.createElement('dialog');
      d.setAttribute('aria-labelledby', 'dlg-title');
      d.innerHTML = '<form method="dialog"><h2 id="dlg-title">' + esc(o.title) + '</h2><p>' + esc(o.message) + '</p>' +
        (o.reasonLabel ? '<label for="dlg-reason" style="font-weight:500;display:block;margin-bottom:4px">' + esc(o.reasonLabel) + ' *</label><textarea id="dlg-reason" rows="3" aria-describedby="dlg-err"></textarea><p class="err" id="dlg-err" role="alert" style="color:#b91c1c;margin:4px 0 0"></p>' : '') +
        '<div class="actions"><button type="button" class="btn" id="dlg-cancel">' + esc(o.cancelLabel || 'Hủy') + '</button><button type="submit" class="btn ' + (o.danger ? 'danger' : 'primary') + '">' + esc(o.confirmLabel) + '</button></div></form>';
      document.body.appendChild(d);
      let result = null;
      const form = d.querySelector('form');
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (o.reasonLabel) {
          const r = d.querySelector('#dlg-reason');
          if (!r.value.trim()) { r.setAttribute('aria-invalid', 'true'); d.querySelector('#dlg-err').textContent = 'Nhập lý do.'; r.focus(); return; }
          result = r.value.trim();
        } else result = true;
        d.close();
      });
      d.querySelector('#dlg-cancel').addEventListener('click', () => d.close());
      d.addEventListener('close', () => { d.remove(); resolve(result); });
      d.showModal();
      d.querySelector('#dlg-cancel').focus();
    });
  }

  const stateBlock = (id, title, text, btn) => '<div class="state" id="' + id + '"' + (id === 'error' ? ' role="alert"' : '') + '><h2>' + esc(title) + '</h2><p>' + esc(text) + '</p>' + (btn || '') + '</div>';
  const stateParam = () => new URLSearchParams(location.search).get('state') || '';

  /* ---------- the list component ---------- */
  function createList(o) {
    const root = o.el;
    const sizes = o.sizes || [10, 20, 50];
    const params = new URLSearchParams(location.search);
    let mode = params.get('state') || '';   // '', empty, error, loading
    let phase = mode === 'loading' ? 'loading' : mode === 'error' ? 'error' : mode === 'empty' ? 'empty' : 'loading';
    const S = { q: '', tab: '', f: {}, draft: {}, page: 1, size: o.size || sizes[0] };
    const filters = o.filters || [];
    const inline = filters.filter((f) => !f.panel), panelF = filters.filter((f) => f.panel);
    const cols = o.columns;
    let data = o.data.slice();
    if (o.sort) data.sort(o.sort);

    root.innerHTML =
      (o.tabs ? '<div class="tabs" id="tabs" role="group" aria-label="' + esc(o.tabs.label) + '"></div>' : '') +
      '<div class="controls"><div class="filter-bar"><div class="search">' + icon('search') + '<input type="search" id="q" placeholder="' + esc(o.searchPlaceholder) + '" aria-label="' + esc(o.searchPlaceholder.replace('…', '')) + '"></div>' +
      inline.map((f) => '<select id="f-' + f.id + '" aria-label="' + esc(f.label) + '"><option value="">' + esc(f.all) + '</option>' + f.options.map((v) => '<option>' + esc(v) + '</option>').join('') + '</select>').join('') +
      (panelF.length ? '<button type="button" class="btn" id="more-toggle" aria-expanded="false" aria-controls="panel">' + icon('filter') + '<span>Bộ lọc khác</span><span id="more-n"></span></button>' : '') + '</div>' +
      (panelF.length ? '<div class="filter-panel" id="panel" hidden>' + panelF.map((f) => f.type === 'range'
        ? '<label>' + esc(f.label) + ' từ<input type="date" id="p-' + f.id + '-from" min="' + f.min + '" max="' + f.max + '"></label><label>đến<input type="date" id="p-' + f.id + '-to" min="' + f.min + '" max="' + f.max + '"></label>'
        : '<label>' + esc(f.label) + '<select id="p-' + f.id + '"><option value="">' + esc(f.all) + '</option>' + f.options.map((v) => '<option>' + esc(v) + '</option>').join('') + '</select></label>').join('') +
        '<button type="button" class="btn primary" id="apply">Áp dụng</button><button type="button" class="btn" id="reset-panel">Đặt lại</button></div>' : '') +
      '<div class="chips" id="chips" hidden></div></div>' +
      '<p class="summary" id="summary" role="status"></p><div id="region"></div><div class="pager" id="pager"></div>';

    const $ = (id) => root.querySelector('#' + id);
    const region = $('region'), pager = $('pager'), controls = root.querySelector('.controls');

    const skeleton = () => '<div class="table-wrap" aria-busy="true"><table><thead><tr>' + cols.map((c) => '<th class="' + (c.num ? 'num' : '') + '">' + esc(c.label) + '</th>').join('') + '</tr></thead><tbody>' +
      Array.from({ length: 8 }, () => '<tr>' + cols.map(() => '<td><span class="skel"></span></td>').join('') + '</tr>').join('') + '</tbody></table></div>';

    function matches(r, skipTab) {
      if (S.q && !norm(o.searchText(r)).includes(norm(S.q))) return false;
      for (const f of filters) {
        const v = S.f[f.id];
        if (!v) continue;
        if (f.type === 'range') { if ((v.from && r[f.field] < v.from) || (v.to && r[f.field] > v.to)) return false; }
        else if (r[f.field] !== v) return false;
      }
      return skipTab || !S.tab || r[o.tabs.field] === S.tab;
    }
    const chipList = () => {
      const c = [];
      if (S.q) c.push({ k: 'q', t: 'Tìm kiếm: ' + S.q });
      for (const f of filters) {
        const v = S.f[f.id];
        if (!v) continue;
        if (f.type === 'range') c.push({ k: f.id, t: f.label + ': ' + (v.from ? fmtDate(v.from) : '…') + ' – ' + (v.to ? fmtDate(v.to) : '…') });
        else c.push({ k: f.id, t: f.label + ': ' + v });
      }
      return c;
    };

    function drawTabs() {
      if (!o.tabs) return;
      const base = data.filter((r) => matches(r, true));
      const items = [['', o.tabs.all]].concat(o.tabs.values.map((v) => [v, v]));
      $('tabs').innerHTML = items.map(([v, l]) => '<button type="button" data-tab="' + esc(v) + '" aria-pressed="' + (S.tab === v) + '">' + esc(l) + '<span class="count">' + (v ? base.filter((r) => r[o.tabs.field] === v).length : base.length) + '</span></button>').join('');
    }
    function drawChips() {
      const c = chipList(), el = $('chips');
      el.hidden = !c.length;
      el.innerHTML = c.map((x) => '<span class="chip">' + esc(x.t) + '<button type="button" data-chip="' + x.k + '" aria-label="Xóa bộ lọc ' + esc(x.t) + '">' + icon('x') + '</button></span>').join('') + (c.length ? '<button type="button" class="btn link" id="clear-all">Xóa tất cả</button>' : '');
      const n = panelF.filter((f) => S.f[f.id]).length;
      if ($('more-n')) $('more-n').textContent = n ? '(' + n + ')' : '';
    }

    function draw() {
      const showControls = phase === 'ready';
      controls.hidden = !showControls;
      if ($('tabs')) $('tabs').hidden = !showControls;
      pager.hidden = true;
      if (phase === 'loading') { region.innerHTML = skeleton(); $('summary').textContent = 'Đang tải…'; return; }
      if (phase === 'error') {
        $('summary').textContent = '';
        region.innerHTML = stateBlock('error', 'Không tải được ' + o.noun, 'Đã xảy ra lỗi khi tải dữ liệu. Thử lại sau ít phút.', '<button type="button" class="btn primary" id="retry">Thử lại</button>');
        $('retry').addEventListener('click', retry);
        return;
      }
      if (phase === 'empty') {
        $('summary').textContent = '';
        region.innerHTML = stateBlock('first-use', 'Chưa có ' + o.noun, o.emptyText, o.emptyAction ? '<a class="btn primary" href="' + (o.emptyAction.href || '#') + '">' + icon('plus') + esc(o.emptyAction.label) + '</a>' : '');
        return;
      }
      drawTabs(); drawChips();
      const all = data.filter((r) => matches(r)), pages = Math.max(1, Math.ceil(all.length / S.size));
      if (S.page > pages) S.page = pages;
      const rows = all.slice((S.page - 1) * S.size, S.page * S.size);
      $('summary').textContent = o.summary ? o.summary(all) : nf.format(all.length) + ' ' + o.noun;
      if (!all.length) {
        region.innerHTML = '<div id="empty">' + stateBlock('no-results', 'Không có ' + o.noun + ' khớp bộ lọc', 'Thử đổi từ khóa hoặc bỏ bớt bộ lọc.', '<button type="button" class="btn" id="clear-filters">Xóa bộ lọc</button>') + '</div>';
        return;
      }
      region.innerHTML = '<div class="table-wrap"><table aria-label="' + esc(o.tableLabel) + '" data-total-rows="' + data.length + '"><thead><tr>' +
        cols.map((c) => '<th class="' + (c.num ? 'num' : '') + '">' + esc(c.label) + '</th>').join('') + '</tr></thead><tbody id="rows">' +
        rows.map((r) => '<tr data-id="' + esc(o.idOf(r)) + '">' + cols.map((c) => '<td class="' + [c.num ? 'num' : '', c.trunc ? 'trunc' : '', c.act ? 'act' : ''].join(' ').trim() + '"' + (c.trunc ? ' title="' + esc(c.text(r)) + '"' : '') + '>' + (c.html ? c.html(r) : esc(c.text(r))) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      const from = (S.page - 1) * S.size + 1, to = Math.min(S.page * S.size, all.length);
      pager.hidden = false;
      pager.innerHTML = '<span class="range">' + from + '–' + to + ' trên ' + nf.format(all.length) + '</span><div class="right"><label>Số dòng mỗi trang<select id="size">' +
        sizes.map((n) => '<option' + (n === S.size ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><span class="range">Trang ' + S.page + '/' + pages + '</span>' +
        '<button type="button" class="btn" id="prev"' + (S.page <= 1 ? ' disabled' : '') + '>Trước</button><button type="button" class="btn" id="next"' + (S.page >= pages ? ' disabled' : '') + '>Sau</button></div>';
    }

    function load() {
      phase = 'loading'; draw();
      setTimeout(() => { phase = data.length ? 'ready' : 'empty'; draw(); }, 450);
    }
    function retry() {
      const u = new URL(location.href); u.searchParams.delete('state'); history.replaceState(null, '', u);
      mode = ''; load();
    }
    function resetFilters() {
      S.q = ''; S.f = {}; S.page = 1;
      $('q').value = '';
      inline.forEach((f) => { $('f-' + f.id).value = ''; });
      syncPanel();
    }
    function syncPanel() {
      panelF.forEach((f) => {
        const v = S.f[f.id];
        if (f.type === 'range') { $('p-' + f.id + '-from').value = (v && v.from) || ''; $('p-' + f.id + '-to').value = (v && v.to) || ''; }
        else $('p-' + f.id).value = v || '';
      });
    }

    // events
    let timer;
    $('q').addEventListener('input', (e) => { clearTimeout(timer); timer = setTimeout(() => { S.q = e.target.value.trim(); S.page = 1; draw(); }, 200); });
    $('q').addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(timer); S.q = e.target.value.trim(); S.page = 1; draw(); } });
    inline.forEach((f) => $('f-' + f.id).addEventListener('change', (e) => { S.f[f.id] = e.target.value; S.page = 1; draw(); }));
    if (panelF.length) {
      $('more-toggle').addEventListener('click', () => { const p = $('panel'); p.hidden = !p.hidden; $('more-toggle').setAttribute('aria-expanded', String(!p.hidden)); });
      $('apply').addEventListener('click', () => {
        panelF.forEach((f) => {
          if (f.type === 'range') { const a = $('p-' + f.id + '-from').value, b = $('p-' + f.id + '-to').value; S.f[f.id] = a || b ? { from: a, to: b } : ''; }
          else S.f[f.id] = $('p-' + f.id).value;
        });
        S.page = 1; $('panel').hidden = true; $('more-toggle').setAttribute('aria-expanded', 'false'); draw(); $('more-toggle').focus();
      });
      $('reset-panel').addEventListener('click', () => { panelF.forEach((f) => { S.f[f.id] = ''; }); syncPanel(); S.page = 1; draw(); });
    }
    root.addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.tab !== undefined && t.closest('.tabs')) { S.tab = t.dataset.tab; S.page = 1; draw(); const b = root.querySelector('.tabs [aria-pressed="true"]'); if (b) b.focus(); }
      else if (t.id === 'clear-all' || t.id === 'clear-filters') { resetFilters(); draw(); $('q').focus(); }
      else if (t.dataset.chip) {
        if (t.dataset.chip === 'q') { S.q = ''; $('q').value = ''; } else { S.f[t.dataset.chip] = ''; const f = filters.find((x) => x.id === t.dataset.chip); if (!f.panel) $('f-' + f.id).value = ''; else syncPanel(); }
        S.page = 1; draw(); const nb = root.querySelector('#chips button[data-chip]') || $('q'); nb.focus();
      }
      else if (t.id === 'prev') { S.page--; draw(); }
      else if (t.id === 'next') { S.page++; draw(); }
      else if (t.dataset.action && o.onAction) {
        const r = data.find((x) => String(o.idOf(x)) === t.closest('tr').dataset.id);
        o.onAction(t.dataset.action, r, api);
      }
    });
    root.addEventListener('change', (e) => { if (e.target.id === 'size') { S.size = +e.target.value; S.page = 1; draw(); } });

    const api = { render: draw, data: () => data };
    if (mode === 'error' || mode === 'loading' || mode === 'empty') draw(); else load();
    return api;
  }

  window.EAUI = { stateBlock, stateParam, esc, norm, fmtDate, nf, nf1, badge, toast, confirm: confirmDialog, createList, icon };
})();
