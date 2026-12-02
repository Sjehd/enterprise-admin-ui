/* Shared behaviour for every screen: shell, status badges, formatting, dialog, toast and the
   list engine (status tabs, filter bar, chips, table, pager, states). Documented in DESIGN.md. */
(function () {
  const A = (window.App = {});
  const $ = (s, r) => (r || document).querySelector(s);
  A.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  A.norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  A.fmtDate = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  A.fmtNum = (n, d) => new Intl.NumberFormat('vi-VN', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(n);

  /* One status vocabulary for the whole app: five tones, always with text. */
  A.TONE = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'info',
  };
  A.badge = (s) => '<span class="badge tone-' + (A.TONE[s] || 'neutral') + '">' + A.esc(s) + '</span>';

  /* Shell: light sidebar, one icon set, current page marked. */
  const ICON = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  };
  const NAV = [
    ['Nhân sự', [['employees', 'Nhân viên', 'users']]],
    ['Chấm công', [['timesheets', 'Bảng chấm công', 'clock'], ['leave-requests', 'Đơn nghỉ phép', 'cal'], ['reports', 'Báo cáo', 'chart']]],
    ['Hệ thống', [['settings', 'Cài đặt', 'sliders']]],
  ];
  const nav = $('#nav');
  if (nav) {
    const cur = nav.dataset.current;
    nav.className = 'sidebar';
    nav.innerHTML = '<div class="brand">ChấmCông Pro</div><nav aria-label="Điều hướng chính">' + NAV.map(([g, items]) =>
      '<p style="margin:12px 0 4px;padding:0 8px;font-size:12px;font-weight:500;color:var(--muted)">' + g + '</p>' + items.map(([h, t, i]) =>
        '<a href="' + h + '.html"' + (h === cur ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[i] + '</svg>' + t + '</a>').join('')).join('') + '</nav>';
  }

  /* Toast in a status region; names the record. */
  let toastEl = $('#toast');
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.id = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
  A.toast = (msg) => { toastEl.innerHTML = '<div>' + msg + '</div>'; clearTimeout(A.toast.t); A.toast.t = setTimeout(() => (toastEl.innerHTML = ''), 5000); };

  /* Confirmation dialog: names the record and the consequence, focus starts on Cancel. Resolves {reason} or null. */
  A.dialog = (o) => new Promise((resolve) => {
    const prev = document.activeElement;
    const bd = document.createElement('div'); bd.className = 'backdrop';
    const d = document.createElement('div'); d.className = 'dialog';
    d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'dlg-t'); d.setAttribute('aria-describedby', 'dlg-d');
    d.innerHTML = '<h2 id="dlg-t">' + o.title + '</h2><p id="dlg-d">' + o.text + '</p>' +
      (o.reason ? '<label for="dlg-r">Lý do <span aria-hidden="true">*</span></label><textarea id="dlg-r" rows="3" aria-describedby="dlg-e"></textarea><div class="err" id="dlg-e" role="alert"></div>' : '') +
      '<div class="foot"><button type="button" class="btn" id="dlg-c">Hủy</button><button type="button" class="btn ' + (o.danger ? 'danger' : 'primary') + '" id="dlg-ok">' + o.ok + '</button></div>';
    document.body.append(bd, d);
    const close = (v) => { bd.remove(); d.remove(); document.removeEventListener('keydown', key, true); if (prev && prev.focus && document.contains(prev)) prev.focus(); resolve(v); };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(null); }
      if (e.key === 'Tab') {
        const f = [...d.querySelectorAll('textarea,button')]; const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', key, true);
    $('#dlg-c', d).onclick = () => close(null);
    bd.onclick = () => close(null);
    $('#dlg-ok', d).onclick = () => {
      if (o.reason) {
        const v = $('#dlg-r', d).value.trim();
        if (!v) { $('#dlg-e', d).textContent = 'Nhập lý do từ chối.'; $('#dlg-r', d).setAttribute('aria-invalid', 'true'); $('#dlg-r', d).focus(); return; }
        close({ reason: v });
      } else close({});
    };
    $('#dlg-c', d).focus();
  });

  /* List engine: one implementation of tabs, filter bar, chips, table, pager and states. */
  A.list = function (cfg) {
    const root = $(cfg.root);
    const params = new URLSearchParams(location.search);
    const forced = params.get('state');
    const filters = cfg.filters || [], more = cfg.more || [];
    const ui = { tab: params.get('tab') || '', q: params.get('q') || '', page: 1, size: 25, state: forced === 'loading' ? 'loading' : forced === 'error' ? 'error' : 'loading', f: {}, draft: {}, forced };
    [...filters, ...more].forEach((f) => { ui.f[f.id] = params.get(f.id) || ''; ui.draft[f.id] = ui.f[f.id]; });
    const data = forced === 'empty' ? [] : cfg.data;
    const noun = cfg.noun;

    root.innerHTML =
      (cfg.tab ? '<div class="tabs" id="tabs" role="group" aria-label="Trạng thái"></div>' : '') +
      '<div class="filterbar"><input type="search" id="q" placeholder="' + A.esc(cfg.placeholder) + '" aria-label="' + A.esc(cfg.placeholder) + '">' +
      filters.map((f) => '<select id="' + f.id + '" aria-label="' + f.label + '"><option value="">' + f.all + '</option>' + f.options.map((o) => '<option>' + A.esc(o) + '</option>').join('') + '</select>').join('') +
      (more.length ? '<button type="button" class="btn" id="morebtn" aria-expanded="false" aria-controls="panel">Bộ lọc khác <span id="morecount" class="tnum"></span></button>' : '') +
      '<div class="chips" id="chips"></div></div>' +
      (more.length ? '<div class="morepanel" id="panel" hidden>' + more.map((f) => '<label>' + f.label + '<input type="' + f.type + '" id="' + f.id + '"' + (f.min ? ' min="' + f.min + '" max="' + f.max + '"' : '') + '></label>').join('') + '<button type="button" class="btn primary" id="apply">Áp dụng</button></div>' : '') +
      '<p class="summary" id="summary"></p>' +
      '<div id="region"><div class="tablewrap" id="tablewrap"><table data-total-rows="' + data.length + '"><caption class="sr-only">' + A.esc(cfg.title) + '</caption><thead><tr>' +
      cfg.columns.map((c) => '<th scope="col"' + (c.num ? ' class="num"' : '') + '>' + c.h + '</th>').join('') + '</tr></thead><tbody id="rows"></tbody></table></div>' +
      '<div class="state empty" id="empty" hidden></div>' +
      '<div class="skel" id="skel" aria-busy="true" hidden aria-label="Đang tải"><div><i style="width:30%"></i></div>' + '<div><i></i></div>'.repeat(8) + '</div>' +
      '<div class="state error" id="error" role="alert" hidden><p class="t">Không tải được ' + noun + '.</p><p>Kiểm tra kết nối rồi thử lại.</p><button type="button" class="btn" id="retry">Thử lại</button></div></div>' +
      '<div class="pager" id="pager"><span id="range" class="tnum"></span><div class="right"><label for="size">Số dòng mỗi trang</label><select id="size"><option>10</option><option selected>25</option><option>50</option></select>' +
      '<button type="button" class="btn" id="prev">Trước</button><button type="button" class="btn" id="next">Sau</button></div></div>';
    const g = (id) => $('#' + id, root);
    g('q').value = ui.q;
    [...filters, ...more].forEach((f) => (g(f.id).value = ui.f[f.id]));

    function match(r, skipTab) {
      if (cfg.tab && !skipTab && ui.tab && r[cfg.tab.field] !== ui.tab) return false;
      if (ui.q && !A.norm(cfg.search(r)).includes(A.norm(ui.q.trim()))) return false;
      for (const f of filters) if (ui.f[f.id] && r[f.field] !== ui.f[f.id]) return false;
      for (const f of more) if (ui.f[f.id] && !f.test(r, ui.f[f.id])) return false;
      return true;
    }
    const rowsAll = () => data.filter((r) => match(r)).sort(cfg.sort);

    function chips() {
      const c = [];
      if (ui.q) c.push(['q', 'Tìm: ' + ui.q]);
      for (const f of filters) if (ui.f[f.id]) c.push([f.id, f.label + ': ' + ui.f[f.id]]);
      for (const f of more) if (ui.f[f.id]) c.push([f.id, f.label + ': ' + (f.type === 'date' ? A.fmtDate(ui.f[f.id]) : ui.f[f.id])]);
      g('chips').innerHTML = c.map(([k, t]) => '<span class="chip">' + A.esc(t) + '<button type="button" data-chip="' + k + '" aria-label="Xóa bộ lọc ' + A.esc(t) + '">×</button></span>').join('') + (c.length ? '<button type="button" class="link" id="clearall">Xóa tất cả</button>' : '');
      if (more.length) { const n = more.filter((f) => ui.f[f.id]).length; g('morecount').textContent = n ? '(' + n + ')' : ''; }
      return c.length;
    }
    function tabs() {
      if (!cfg.tab) return;
      const base = data.filter((r) => match(r, true));
      g('tabs').innerHTML = [''].concat(cfg.tab.order).map((s) => '<button type="button" data-tab="' + A.esc(s) + '" aria-pressed="' + (ui.tab === s) + '">' + (s || 'Tất cả') + ' <span class="tnum">' + (s ? base.filter((r) => r[cfg.tab.field] === s).length : base.length) + '</span></button>').join('');
    }
    function sync() {
      const p = new URLSearchParams();
      if (ui.tab) p.set('tab', ui.tab);
      if (ui.q) p.set('q', ui.q);
      for (const k in ui.f) if (ui.f[k]) p.set(k, ui.f[k]);
      if (ui.forced) p.set('state', ui.forced);
      try { history.replaceState(null, '', p.toString() ? '?' + p : location.pathname); } catch (e) { /* file origin */ }
    }

    function render() {
      sync();
      const nf = chips();
      tabs();
      const st = ui.state, ready = st === 'ready';
      g('skel').hidden = st !== 'loading';
      g('error').hidden = st !== 'error';
      g('summary').hidden = !ready;
      const all = ready ? rowsAll() : [];
      const pages = Math.max(1, Math.ceil(all.length / ui.size));
      if (ui.page > pages) ui.page = pages;
      const rows = all.slice((ui.page - 1) * ui.size, ui.page * ui.size);
      g('tablewrap').hidden = !(ready && rows.length);
      const em = g('empty');
      em.hidden = !(ready && !rows.length);
      if (ready && !rows.length) {
        if (!data.length) em.innerHTML = '<p class="t">Chưa có ' + noun + '</p><p>' + cfg.firstUse + '</p>' + (cfg.primary ? '<button type="button" class="btn primary">' + cfg.primary + '</button>' : '');
        else em.innerHTML = '<p class="t">Không có ' + noun + ' khớp bộ lọc</p><p>Thử đổi từ khóa hoặc bỏ bớt bộ lọc.</p><button type="button" class="btn" id="reset">Xóa bộ lọc</button>';
      }
      g('rows').innerHTML = rows.map(cfg.row).join('');
      g('summary').textContent = ready ? A.fmtNum(all.length) + ' ' + noun + (cfg.summary ? ' · ' + cfg.summary(all) : '') : '';
      g('pager').hidden = !(ready && all.length);
      g('range').textContent = all.length ? (ui.page - 1) * ui.size + 1 + '–' + Math.min(ui.page * ui.size, all.length) + ' trên ' + all.length : '';
      g('prev').disabled = ui.page <= 1;
      g('next').disabled = ui.page >= pages;
      if (cfg.onRender) cfg.onRender(all, nf);
    }
    const settle = () => { ui.state = 'ready'; render(); };
    function load() { if (ui.forced === 'loading') { ui.state = 'loading'; render(); return; } if (ui.forced === 'error') { ui.state = 'error'; render(); return; } ui.state = 'loading'; render(); setTimeout(settle, 250); }

    g('q').addEventListener('input', (e) => { ui.q = e.target.value; ui.page = 1; render(); });
    filters.forEach((f) => g(f.id).addEventListener('change', (e) => { ui.f[f.id] = e.target.value; ui.page = 1; render(); }));
    if (more.length) {
      g('morebtn').addEventListener('click', function () { const p = g('panel'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', String(!p.hidden)); });
      g('apply').addEventListener('click', () => { more.forEach((f) => (ui.f[f.id] = g(f.id).value)); ui.page = 1; render(); });
    }
    g('size').addEventListener('change', (e) => { ui.size = +e.target.value; ui.page = 1; render(); });
    g('prev').addEventListener('click', () => { ui.page--; render(); });
    g('next').addEventListener('click', () => { ui.page++; render(); });
    function clearAll() { ui.q = ''; g('q').value = ''; [...filters, ...more].forEach((f) => { ui.f[f.id] = ''; g(f.id).value = ''; }); ui.tab = ''; ui.page = 1; render(); }
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]'); if (t) { ui.tab = t.dataset.tab; ui.page = 1; render(); const nb = g("tabs").querySelector("[aria-pressed=true]"); if (nb) nb.focus(); return; }
      const c = e.target.closest('[data-chip]');
      if (c) { const k = c.dataset.chip; if (k === 'q') { ui.q = ''; g('q').value = ''; } else { ui.f[k] = ''; g(k).value = ''; } ui.page = 1; render(); g('q').focus(); return; }
      if (e.target.closest('#clearall') || e.target.closest('#reset')) { clearAll(); g('q').focus(); }
    });
    g('retry').addEventListener('click', () => { ui.forced = null; load(); });
    g('rows').addEventListener('click', (e) => { if (cfg.onRowClick) cfg.onRowClick(e); });
    load();
    return { render, rows: rowsAll, ui };
  };
})();
