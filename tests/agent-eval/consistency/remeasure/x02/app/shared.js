/* ChamCong Pro - shared behaviour: shell, pager, states, badges, dates, toast. */
(function () {
  const ICONS = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    settings: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  const icon = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
  const NAV = [
    ['employees.html', 'Nhân viên', 'users'],
    ['timesheets.html', 'Bảng chấm công', 'clock'],
    ['leave-requests.html', 'Đơn nghỉ phép', 'calendar'],
    ['reports.html', 'Báo cáo', 'chart'],
    ['settings.html', 'Cài đặt', 'settings']
  ];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const fmtDate = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  const nf = new Intl.NumberFormat('vi-VN');
  const fmtNum = (n, d) => (d == null ? nf.format(n) : new Intl.NumberFormat('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n));

  // Status vocabulary: one tone per status (DESIGN.md).
  const TONES = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'info',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral'
  };
  const badge = (status) => '<span class="badge ' + (TONES[status] || 'neutral') + '">' + esc(status) + '</span>';

  function nav() {
    const here = location.pathname.split('/').pop() || 'employees.html';
    const el = document.getElementById('sidebar');
    if (!el) return;
    el.innerHTML = '<div class="logo">ChấmCông Pro</div><nav aria-label="Điều hướng chính">' +
      NAV.map((n) => '<a href="' + n[0] + '"' + (n[0] === here ? ' aria-current="page"' : '') + '>' + icon(n[2]) + n[1] + '</a>').join('') + '</nav>';
  }

  const stateParam = () => new URLSearchParams(location.search).get('state') || '';
  function clearStateParam() {
    const u = new URL(location.href); u.searchParams.delete('state');
    history.replaceState(null, '', u);
  }

  function toast(msg) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  }

  // Tabs with counts: defs = [{value,label,count}]
  function tabs(el, defs, current, onChange) {
    el.innerHTML = defs.map((d) => '<button type="button" aria-pressed="' + (d.value === current) + '" data-v="' + esc(d.value) + '">' + esc(d.label) + ' <span class="n">' + d.count + '</span></button>').join('');
    el.onclick = (ev) => { const b = ev.target.closest('button[data-v]'); if (b) onChange(b.dataset.v); };
  }
  // Applied filters as removable chips + Clear all: items = [{label, remove}]
  function chips(el, items, clearAll) {
    if (!items.length) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = items.map((c, i) => '<span class="chip">' + esc(c.label) + '<button type="button" data-i="' + i + '" aria-label="Bỏ lọc ' + esc(c.label) + '">×</button></span>').join('') + '<button type="button" class="linkbtn" data-clear>Xóa tất cả</button>';
    el.onclick = (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-clear')) clearAll(); else items[+b.dataset.i].remove();
    };
  }

  // One list controller: pagination, skeleton, empty / no-results / error, ?state=.
  function makeList(cfg) {
    const sizes = cfg.sizes || [25, 50, 100];
    let page = 1, size = cfg.size || sizes[0], loading = true, pagerHost = cfg.pagerEl;
    const cols = cfg.cols;
    function skeleton() {
      let h = '';
      for (let i = 0; i < 8; i++) { h += '<tr>'; for (let c = 0; c < cols; c++) h += '<td><span class="skel" style="width:' + (50 + ((i + c) * 13) % 40) + '%"></span></td>'; h += '</tr>'; }
      return h;
    }
    function box(kind, title, text, btn) {
      cfg.stateEl.className = 'statebox' + (kind === 'error' ? ' error' : '');
      cfg.stateEl.setAttribute('role', kind === 'error' ? 'alert' : 'status');
      cfg.stateEl.innerHTML = '<strong>' + esc(title) + '</strong>' + esc(text) + (btn ? '<br><button type="button" class="btn' + (btn.primary ? ' primary' : '') + '" data-act>' + esc(btn.label) + '</button>' : '');
      cfg.stateEl.hidden = false;
      const b = cfg.stateEl.querySelector('[data-act]'); if (b) b.onclick = btn.run;
    }
    function render() {
      const st = stateParam();
      cfg.stateEl.hidden = true; pagerHost.hidden = true;
      cfg.table.setAttribute('aria-busy', String(loading || st === 'loading'));
      if (loading || st === 'loading') { cfg.tbody.innerHTML = skeleton(); cfg.table.hidden = false; cfg.onCount && cfg.onCount(null); return; }
      if (st === 'error') {
        cfg.table.hidden = true;
        box('error', 'Không tải được ' + cfg.noun, 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.', { label: 'Thử lại', run: () => { clearStateParam(); loading = true; render(); setTimeout(() => { loading = false; render(); }, 400); } });
        return;
      }
      const all = (st === 'empty') ? [] : cfg.items();
      cfg.onCount && cfg.onCount(all);
      if (!all.length) {
        cfg.table.hidden = true;
        if (st === 'empty' || cfg.total() === 0) box('empty', 'Chưa có ' + cfg.noun, cfg.firstUse.text, cfg.firstUse.action);
        else box('empty', 'Không có ' + cfg.noun + ' khớp bộ lọc', 'Thử bỏ bớt bộ lọc hoặc đổi từ khóa tìm kiếm.', { label: 'Xóa bộ lọc', run: cfg.clear });
        return;
      }
      cfg.table.hidden = false;
      const pages = Math.max(1, Math.ceil(all.length / size));
      if (page > pages) page = pages;
      const from = (page - 1) * size, rows = all.slice(from, from + size);
      cfg.tbody.innerHTML = rows.map(cfg.row).join('');
      pagerHost.hidden = false;
      pagerHost.innerHTML = '<span>' + (from + 1) + '–' + (from + rows.length) + ' trên ' + fmtNum(all.length) + '</span>' +
        '<div class="ctl"><label>Số dòng mỗi trang <select data-size>' + sizes.map((s) => '<option' + (s === size ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></label>' +
        '<button type="button" class="btn" data-prev' + (page <= 1 ? ' disabled' : '') + '>Trước</button>' +
        '<button type="button" class="btn" data-next' + (page >= pages ? ' disabled' : '') + '>Sau</button></div>';
      pagerHost.querySelector('[data-size]').onchange = (e) => { size = +e.target.value; page = 1; render(); };
      pagerHost.querySelector('[data-prev]').onclick = () => { page--; render(); };
      pagerHost.querySelector('[data-next]').onclick = () => { page++; render(); };
    }
    render();
    setTimeout(() => { loading = false; render(); }, 450);
    return { refresh(resetPage) { if (resetPage) page = 1; render(); } };
  }

  nav();
  window.EAUI = { icon, esc, norm, fmtDate, fmtNum, badge, TONES, toast, tabs, chips, makeList, stateParam, clearStateParam };
})();
