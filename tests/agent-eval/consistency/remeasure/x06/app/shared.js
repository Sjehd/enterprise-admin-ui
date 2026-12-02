/* Shared behaviour for every page: shell, formatting, status badges, pager, states, tabs, chips, dialog, toast.
   Each pattern is built once here (DESIGN.md, Shared patterns). Load before the page script. */
(function () {
  const LOCALE = 'vi-VN';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const fmtNum = (n, d = 0) => new Intl.NumberFormat(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const fmtDate = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  const toNum = (s) => parseFloat(String(s).replace(',', '.')) || 0;

  /* Status vocabulary: one tone per status, text always shown. */
  const TONE = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'neutral', 'Nghỉ thai sản': 'neutral', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'info'
  };
  const badge = (status) => '<span class="badge tone-' + (TONE[status] || 'neutral') + '">' + esc(status) + '</span>';

  /* Shell */
  const NAV = [
    ['Nhân sự', [['employees.html', 'Nhân viên']]],
    ['Chấm công', [['timesheets.html', 'Bảng chấm công'], ['leave-requests.html', 'Đơn nghỉ phép']]],
    ['Phân tích', [['reports.html', 'Báo cáo']]],
    ['Hệ thống', [['settings.html', 'Cài đặt']]]
  ];
  function mountShell() {
    const side = $('sidebar');
    const here = location.pathname.split('/').pop() || 'employees.html';
    if (side) {
      side.innerHTML = '<div class="logo">ChấmCông Pro</div><nav aria-label="Điều hướng chính">' + NAV.map(([g, items]) =>
        '<div class="nav-group">' + g + '</div>' + items.map(([h, t]) => '<a href="' + h + '"' + (h === here ? ' aria-current="page"' : '') + '>' + t + '</a>').join('')).join('') + '</nav>';
    }
    const skip = document.createElement('a');
    skip.className = 'skip'; skip.href = '#main'; skip.textContent = 'Bỏ qua điều hướng';
    document.body.prepend(skip);
    const toast = document.createElement('div');
    toast.id = 'toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
    document.body.append(toast);
  }

  /* Toast, optionally with Undo */
  let toastTimer;
  function toast(msg, undo) {
    const box = $('toast');
    box.innerHTML = '<div class="toast"><span>' + esc(msg) + '</span>' + (undo ? '<button type="button" class="btn-link" id="toast-undo">Hoàn tác</button>' : '') + '</div>';
    if (undo) $('toast-undo').onclick = () => { box.innerHTML = ''; undo(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.innerHTML = ''; }, 6000);
  }

  /* Confirmation dialog: focus starts on Cancel. Resolves to null (cancelled) or { reason }. */
  function confirmDialog(o) {
    return new Promise((resolve) => {
      const back = document.createElement('div'); back.className = 'backdrop';
      const d = document.createElement('div'); d.className = 'dialog'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'dlg-title'); d.setAttribute('aria-describedby', 'dlg-text');
      d.innerHTML = '<h2 id="dlg-title">' + esc(o.title) + '</h2><p id="dlg-text">' + esc(o.text) + '</p>' +
        (o.reason ? '<div class="field"><label for="dlg-reason">' + esc(o.reason) + ' <span class="req" aria-hidden="true">*</span></label><textarea id="dlg-reason" rows="3" aria-describedby="dlg-err"></textarea><p class="err" id="dlg-err" hidden></p></div>' : '') +
        '<div class="buttons"><button type="button" class="btn" id="dlg-cancel">Hủy</button><button type="button" class="btn ' + (o.danger === false ? 'btn-primary' : 'btn-danger') + '" id="dlg-ok">' + esc(o.ok) + '</button></div>';
      const opener = document.activeElement;
      document.body.append(back, d);
      const close = (v) => { back.remove(); d.remove(); document.removeEventListener('keydown', key, true); if (opener && opener.isConnected) opener.focus(); resolve(v); };
      const key = (e) => {
        if (e.key === 'Escape') { e.stopPropagation(); close(null); }
        if (e.key === 'Tab') { const f = [...d.querySelectorAll('button,textarea')]; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
      };
      document.addEventListener('keydown', key, true);
      $('dlg-cancel').onclick = () => close(null);
      back.onclick = () => close(null);
      $('dlg-ok').onclick = () => {
        let reason = '';
        if (o.reason) {
          const t = $('dlg-reason'); reason = t.value.trim();
          if (!reason) { t.setAttribute('aria-invalid', 'true'); const e = $('dlg-err'); e.hidden = false; e.setAttribute('role', 'alert'); e.textContent = 'Nhập lý do.'; t.focus(); return; }
        }
        close({ reason });
      };
      $('dlg-cancel').focus();
    });
  }

  /* States: one region with data-state children (ready | empty | loading | error) */
  function show(region, name) { region.querySelectorAll(':scope > [data-state]').forEach((e) => { e.hidden = e.dataset.state !== name; }); region.setAttribute('aria-busy', String(name === 'loading')); }
  function skeleton(el, cols, rows) {
    el.innerHTML = Array.from({ length: rows || 8 }, () => '<div class="sk-row">' + Array.from({ length: cols }, (_, i) => '<div class="sk-bar" style="width:' + (i === 0 ? 72 : 60 + ((i * 37) % 70)) + 'px"></div>').join('') + '</div>').join('');
  }
  const forced = new URLSearchParams(location.search).get('state');
  /* Run a page: ?state=loading and ?state=error are held; otherwise a skeleton for ~500 ms, then render. */
  function boot(region, onReady) {
    if (forced === 'loading' || forced === 'error') { show(region, forced); return; }
    show(region, 'loading');
    setTimeout(onReady, 450);
  }
  const retry = () => { location.href = location.pathname; };

  /* URL state: keeps ?state= and the page's filters */
  function syncUrl(obj) {
    const p = new URLSearchParams();
    Object.entries(obj).forEach(([k, v]) => { if (v) p.set(k, v); });
    if (forced) p.set('state', forced);
    history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
  }
  const param = (k) => new URLSearchParams(location.search).get(k) || '';

  /* Status tabs with counts */
  function tabs(el, items, active, onSelect) {
    el.innerHTML = items.map(([value, label, count]) => '<button type="button" data-tab="' + esc(value) + '" aria-pressed="' + (value === active) + '">' + esc(label) + ' <span class="count tnum">' + (count == null ? '' : fmtNum(count)) + '</span></button>').join('');
    el.onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) onSelect(b.dataset.tab); };
  }
  /* Applied filters as removable chips followed by Clear all */
  function chips(el, list, onRemove, onClear) {
    el.innerHTML = list.map(([k, t]) => '<span class="chip">' + esc(t) + '<button type="button" data-chip="' + k + '" aria-label="Bỏ bộ lọc ' + esc(t) + '">×</button></span>').join('') + (list.length ? '<button type="button" class="btn-link" data-clear="1">Xóa tất cả</button>' : '');
    el.onclick = (e) => { const c = e.target.closest('[data-chip]'); if (c) onRemove(c.dataset.chip); else if (e.target.closest('[data-clear]')) onClear(); };
  }
  /* The one pager: range and total on the left, rows per page and Trước / Sau on the right */
  function pager(el, onChange) {
    el.className = 'pager';
    el.innerHTML = '<span class="range tnum" id="range"></span><div class="pager-ctl"><label for="size">Số dòng mỗi trang</label><select id="size"><option>25</option><option>50</option><option>100</option></select><button type="button" class="btn" id="prev">Trước</button><button type="button" class="btn" id="next">Sau</button></div>';
    const p = { page: 1, size: 25 };
    p.slice = (list, noun) => {
      const pages = Math.max(1, Math.ceil(list.length / p.size));
      if (p.page > pages) p.page = pages;
      const start = (p.page - 1) * p.size, rows = list.slice(start, start + p.size);
      el.querySelector('#range').textContent = list.length ? fmtNum(start + 1) + '–' + fmtNum(start + rows.length) + ' trên ' + fmtNum(list.length) + (noun ? ' ' + noun : '') : '0 kết quả';
      el.querySelector('#prev').disabled = p.page <= 1;
      el.querySelector('#next').disabled = p.page >= pages;
      return rows;
    };
    p.reset = () => { p.page = 1; };
    el.querySelector('#prev').onclick = () => { p.page--; onChange(); };
    el.querySelector('#next').onclick = () => { p.page++; onChange(); };
    el.querySelector('#size').onchange = (e) => { p.size = +e.target.value; p.page = 1; onChange(); };
    return p;
  }

  /* Leave the page with unsaved changes: browser unload plus in-app links */
  function guard(isDirty) {
    let leaving = false;
    window.addEventListener('beforeunload', (e) => { if (!leaving && isDirty()) { e.preventDefault(); e.returnValue = ''; } });
    document.addEventListener('click', async (e) => {
      const a = e.target.closest('a[href]');
      if (!a || !isDirty() || a.target === '_blank' || a.getAttribute('href').startsWith('#')) return;
      e.preventDefault();
      const r = await confirmDialog({ title: 'Rời trang này?', text: 'Thay đổi chưa lưu sẽ bị mất.', ok: 'Rời trang' });
      if (r) { leaving = true; location.href = a.href; }
    });
  }

  window.EAUI = { $, esc, norm, fmtNum, fmtDate, toNum, badge, TONE, toast, confirmDialog, show, skeleton, boot, retry, forced, syncUrl, param, tabs, chips, pager, guard };
  mountShell();
})();
