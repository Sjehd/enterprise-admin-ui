/* Shared behaviour of ChấmCông Pro: shell, status badges, formatting, toasts, dialogs and the list
   (tabs, filter bar, chips, table, states, pager). Every screen builds on this file (see DESIGN.md, Shared patterns). */
(function () {
  const E = (window.EAUI = {});
  const LOCALE = 'vi-VN';

  /* ---------- helpers ---------- */
  E.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  E.fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  E.num = (n, o) => new Intl.NumberFormat(LOCALE, o).format(n);
  E.date = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '—');
  E.urlState = () => new URLSearchParams(location.search).get('state');

  /* ---------- status vocabulary: five tones (DESIGN.md) ---------- */
  const TONES = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'info'
  };
  E.badge = (status) => '<span class="badge tone-' + (TONES[status] || 'neutral') + '">' + E.esc(status) + '</span>';

  /* ---------- shell ---------- */
  const NAV = [['employees.html', 'Nhân viên'], ['timesheets.html', 'Bảng chấm công'], ['leave-requests.html', 'Đơn nghỉ phép'], ['reports.html', 'Báo cáo'], ['settings.html', 'Cài đặt']];
  const side = document.querySelector('aside.sidebar');
  if (side) {
    const cur = side.dataset.current;
    side.innerHTML = '<div class="logo">ChấmCông Pro</div><nav aria-label="Điều hướng chính">' +
      NAV.map((n) => '<a href="' + n[0] + '"' + (n[0] === cur ? ' aria-current="page"' : '') + '>' + n[1] + '</a>').join('') + '</nav>';
  }

  /* ---------- toasts (role=status) ---------- */
  const toasts = document.createElement('div');
  toasts.id = 'toasts'; toasts.setAttribute('role', 'status'); toasts.setAttribute('aria-live', 'polite');
  document.body.appendChild(toasts);
  E.toast = (msg) => {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; toasts.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  };

  /* ---------- dialog: confirm, optionally asking for a reason ---------- */
  E.dialog = ({ title, body, confirm, danger, reason, reasonLabel }) => new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.setAttribute('aria-labelledby', 'dlg-t');
    d.innerHTML = '<form method="dialog"><h2 id="dlg-t">' + E.esc(title) + '</h2><p>' + E.esc(body) + '</p>' +
      (reason ? '<label for="dlg-r">' + E.esc(reasonLabel || 'Lý do') + ' *</label><textarea id="dlg-r" rows="3" required aria-describedby="dlg-e"></textarea><p class="err" id="dlg-e" role="alert"></p>' : '') +
      '<div class="foot"><button type="button" class="btn secondary" data-x="cancel">Hủy</button><button type="submit" class="btn' + (danger ? ' danger' : '') + '">' + E.esc(confirm) + '</button></div></form>';
    document.body.appendChild(d);
    const done = (v) => { d.close(); d.remove(); resolve(v); };
    d.querySelector('[data-x=cancel]').addEventListener('click', () => done(null));
    d.addEventListener('cancel', (ev) => { ev.preventDefault(); done(null); });
    d.querySelector('form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (reason) {
        const v = d.querySelector('#dlg-r').value.trim();
        if (!v) { d.querySelector('#dlg-e').textContent = 'Nhập lý do.'; d.querySelector('#dlg-r').setAttribute('aria-invalid', 'true'); d.querySelector('#dlg-r').focus(); return; }
        return done(v);
      }
      done(true);
    });
    d.showModal();
    (reason ? d.querySelector('#dlg-r') : d.querySelector('[data-x=cancel]')).focus();
  });

  /* ---------- the list: tabs, filter bar, chips, table, states, pager ---------- */
  E.list = function (cfg) {
    const mount = document.querySelector(cfg.mount);
    const SIZES = [10, 20, 50];
    const S = { q: '', tab: '', sel: {}, from: '', to: '', page: 1, size: cfg.size || 20, phase: 'loading', failed: false };
    (cfg.selects || []).forEach((s) => (S.sel[s.id] = ''));
    let data = cfg.data;
    const st = E.urlState();
    if (st === 'empty') data = [];

    const panelCount = () => (S.from ? 1 : 0) + (S.to ? 1 : 0);
    mount.innerHTML =
      (cfg.tabs ? '<div class="tabs" role="group" aria-label="Lọc theo trạng thái" id="tabs"></div>' : '') +
      '<div class="filterbar"><input type="search" id="q" placeholder="' + E.esc(cfg.searchPlaceholder) + '" aria-label="' + E.esc(cfg.searchLabel) + '">' +
      (cfg.selects || []).map((s) => '<select id="' + s.id + '" aria-label="' + E.esc(s.label) + '"><option value="">' + E.esc(s.all) + '</option>' + s.options.map((o) => '<option>' + E.esc(o) + '</option>').join('') + '</select>').join('') +
      (cfg.dateRange ? '<button type="button" class="btn secondary" id="more-filters" aria-expanded="false" aria-controls="panel">Thêm bộ lọc</button>' : '') + '</div>' +
      (cfg.dateRange ? '<div class="filter-panel" id="panel" hidden><label>Từ ngày<input type="date" id="from" min="' + cfg.dateRange.min + '" max="' + cfg.dateRange.max + '"></label><label>Đến ngày<input type="date" id="to" min="' + cfg.dateRange.min + '" max="' + cfg.dateRange.max + '"></label><button type="button" class="btn" id="apply">Áp dụng</button><button type="button" class="btn secondary" id="panel-reset">Đặt lại</button></div>' : '') +
      '<div class="chips" id="chips" hidden></div>' +
      '<p class="summary" id="summary"></p>' +
      '<div class="table-wrap"><table data-total-rows="' + cfg.data.length + '"><thead><tr>' +
      cfg.columns.map((c) => '<th scope="col"' + (c.num ? ' class="num"' : '') + '>' + E.esc(c.label) + '</th>').join('') + '</tr></thead><tbody id="rows" aria-busy="true"></tbody></table>' +
      '<div class="empty state" id="empty" hidden></div></div>' +
      '<div class="pager" id="pager"><span id="range"></span><div class="ctrl"><label for="size">Số dòng mỗi trang</label><select id="size">' +
      SIZES.map((n) => '<option' + (n === S.size ? ' selected' : '') + '>' + n + '</option>').join('') +
      '</select><button type="button" class="btn secondary" id="prev">Trước</button><button type="button" class="btn secondary" id="next">Sau</button></div></div>' +
      '<p class="sr-only" id="live" role="status"></p>';

    const $ = (id) => mount.querySelector('#' + id);
    const matches = (r, skipTab) =>
      (!S.q || E.fold(cfg.search(r)).includes(E.fold(S.q))) &&
      (skipTab || !S.tab || r[cfg.tabs.field] === S.tab) &&
      (cfg.selects || []).every((s) => !S.sel[s.id] || r[s.field] === S.sel[s.id]) &&
      (!cfg.dateRange || ((!S.from || r[cfg.dateRange.field] >= S.from) && (!S.to || r[cfg.dateRange.field] <= S.to)));
    const filtered = () => data.filter((r) => matches(r)).sort(cfg.sort);
    const anyFilter = () => !!(S.q || S.tab || S.from || S.to || Object.values(S.sel).some(Boolean));

    function drawTabs() {
      if (!cfg.tabs) return;
      const base = data.filter((r) => matches(r, true));
      const items = [['', cfg.tabs.all, base.length]].concat(cfg.tabs.values.map((v) => [v, v, base.filter((r) => r[cfg.tabs.field] === v).length]));
      $('tabs').innerHTML = items.map((t) => '<button type="button" data-tab="' + E.esc(t[0]) + '" aria-pressed="' + (S.tab === t[0]) + '">' + E.esc(t[1]) + '<span class="count">' + E.num(t[2]) + '</span></button>').join('');
    }
    function drawChips() {
      const chips = [];
      if (S.q) chips.push(['q', 'Tìm: ' + S.q]);
      (cfg.selects || []).forEach((s) => { if (S.sel[s.id]) chips.push([s.id, s.label + ': ' + S.sel[s.id]]); });
      if (S.from) chips.push(['from', 'Từ ngày: ' + E.date(S.from)]);
      if (S.to) chips.push(['to', 'Đến ngày: ' + E.date(S.to)]);
      const box = $('chips');
      box.hidden = !chips.length;
      box.innerHTML = chips.map((c) => '<span class="chip">' + E.esc(c[1]) + '<button type="button" data-chip="' + c[0] + '" aria-label="Bỏ bộ lọc ' + E.esc(c[1]) + '">×</button></span>').join('') + (chips.length ? '<button type="button" class="btn link" id="clear-all">Xóa tất cả</button>' : '');
      if (cfg.dateRange) $('more-filters').textContent = 'Thêm bộ lọc' + (panelCount() ? ' (' + panelCount() + ')' : '');
    }
    function skeleton() {
      let h = '';
      for (let i = 0; i < 8; i++) h += '<tr aria-hidden="true">' + cfg.columns.map(() => '<td><span class="sk"></span></td>').join('') + '</tr>';
      return h;
    }
    function render() {
      drawTabs(); drawChips();
      const body = $('rows'), empty = $('empty'), pager = $('pager');
      body.setAttribute('aria-busy', String(S.phase === 'loading'));
      if (S.phase === 'loading') {
        body.innerHTML = skeleton(); empty.hidden = true; pager.hidden = true; $('summary').textContent = '';
        return;
      }
      if (S.phase === 'error') {
        body.innerHTML = ''; pager.hidden = true; $('summary').textContent = '';
        empty.hidden = false;
        empty.innerHTML = '<div class="alert" role="alert"><span>Không tải được danh sách ' + E.esc(cfg.plural) + '. Kiểm tra kết nối và thử lại.</span><button type="button" class="btn secondary" id="retry">Thử lại</button></div>';
        return;
      }
      const all = filtered(), pages = Math.max(1, Math.ceil(all.length / S.size));
      if (S.page > pages) S.page = pages;
      const rows = all.slice((S.page - 1) * S.size, S.page * S.size);
      body.innerHTML = rows.map((r) => '<tr' + (cfg.rowAttrs ? cfg.rowAttrs(r) : '') + '>' + cfg.columns.map((c) => '<td class="' + (c.num ? 'num' : c.cls || '') + '">' + c.cell(r) + '</td>').join('') + '</tr>').join('');
      $('summary').textContent = cfg.summary ? cfg.summary(all) : '';
      empty.hidden = rows.length > 0;
      if (!rows.length) {
        if (!data.length) empty.innerHTML = '<strong>Chưa có ' + E.esc(cfg.plural) + '</strong>' + E.esc(cfg.firstUse) + (cfg.create ? '<br><button type="button" class="btn">' + E.esc(cfg.create) + '</button>' : cfg.firstUseLink ? '<br><a class="btn" href="' + cfg.firstUseLink[1] + '">' + E.esc(cfg.firstUseLink[0]) + '</a>' : '');
        else empty.innerHTML = '<strong>Không có ' + E.esc(cfg.plural) + ' nào khớp' + (S.q ? ' "' + E.esc(S.q) + '"' : ' bộ lọc') + '</strong>Kiểm tra chính tả hoặc mở rộng bộ lọc.<br><button type="button" class="btn secondary" id="reset">Xóa bộ lọc</button>';
      }
      pager.hidden = !all.length;
      $('range').textContent = all.length ? E.num((S.page - 1) * S.size + 1) + '–' + E.num(Math.min(S.page * S.size, all.length)) + ' trên ' + E.num(all.length) + ' ' + cfg.plural : '';
      $('prev').disabled = S.page <= 1;
      $('next').disabled = S.page >= pages || !all.length;
      $('live').textContent = all.length ? E.num(all.length) + ' ' + cfg.plural : 'Không có ' + cfg.plural + ' nào khớp';
      if (cfg.after) cfg.after();
    }
    function reset() {
      S.q = ''; S.tab = ''; S.from = ''; S.to = ''; S.page = 1;
      Object.keys(S.sel).forEach((k) => (S.sel[k] = ''));
      $('q').value = ''; (cfg.selects || []).forEach((s) => ($(s.id).value = ''));
      if (cfg.dateRange) { $('from').value = ''; $('to').value = ''; }
      render();
    }
    function load() {
      S.phase = 'loading'; render();
      const wait = st === 'loading' && !S.retried ? null : setTimeout(() => { S.phase = st === 'error' && !S.retried ? 'error' : 'ready'; render(); }, S.retried ? 400 : 500);
      return wait;
    }

    mount.addEventListener('click', (ev) => {
      const t = ev.target.closest('button'); if (!t) return;
      if (t.dataset.tab !== undefined) { S.tab = t.dataset.tab; S.page = 1; render(); const b = mount.querySelector('[data-tab="' + t.dataset.tab + '"]'); if (b) b.focus(); }
      else if (t.id === 'clear-all' || t.id === 'reset') { reset(); $('q').focus(); }
      else if (t.dataset.chip) {
        const k = t.dataset.chip;
        if (k === 'q') { S.q = ''; $('q').value = ''; } else if (k === 'from' || k === 'to') { S[k] = ''; $(k).value = ''; } else { S.sel[k] = ''; $(k).value = ''; }
        S.page = 1; render(); $('q').focus();
      }
      else if (t.id === 'prev') { S.page--; render(); }
      else if (t.id === 'next') { S.page++; render(); }
      else if (t.id === 'retry') { S.retried = true; history.replaceState(null, '', location.pathname); data = cfg.data; load(); }
      else if (t.id === 'more-filters') { const p = $('panel'); p.hidden = !p.hidden; t.setAttribute('aria-expanded', String(!p.hidden)); }
      else if (t.id === 'apply') { S.from = $('from').value; S.to = $('to').value; S.page = 1; $('panel').hidden = true; $('more-filters').setAttribute('aria-expanded', 'false'); render(); $('more-filters').focus(); }
      else if (t.id === 'panel-reset') { $('from').value = ''; $('to').value = ''; S.from = ''; S.to = ''; S.page = 1; render(); }
      else if (cfg.onClick) cfg.onClick(t, render);
    });
    $('q').addEventListener('input', () => { S.q = $('q').value.trim(); S.page = 1; render(); });
    (cfg.selects || []).forEach((s) => $(s.id).addEventListener('change', () => { S.sel[s.id] = $(s.id).value; S.page = 1; render(); }));
    $('size').addEventListener('change', () => { S.size = +$('size').value; S.page = 1; render(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { ev.preventDefault(); $('q').focus(); } });
    load();
    return { render };
  };
})();
