/* Shared behaviour for every page: shell, status badges, dates, tabs, chips, list states, pager, toast. See DESIGN.md. */
(function () {
  const ico = (d) => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICONS = {
    users: ico('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    clock: ico('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    cal: ico('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    chart: ico('<path d="M3 3v18h18"/><path d="M7 16V9M12 16V5M17 16v-4"/>'),
    gear: ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>')
  };
  const NAV = [
    ['employees.html', 'Nhân viên', 'users'],
    ['timesheets.html', 'Bảng chấm công', 'clock'],
    ['leave-requests.html', 'Đơn nghỉ phép', 'cal'],
    ['reports.html', 'Báo cáo', 'chart'],
    ['settings.html', 'Cài đặt', 'gear']
  ];
  const TONES = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral',
    'Đúng giờ': 'success', 'Đi muộn': 'warning', 'Vắng': 'danger', 'Làm thêm': 'neutral'
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const nf = new Intl.NumberFormat('vi-VN');
  const App = {
    esc, norm, nf, ICONS,
    badge: (status) => '<span class="badge tone-' + (TONES[status] || 'neutral') + '">' + esc(status) + '</span>',
    fmtDate: (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4),
    state: () => new URLSearchParams(location.search).get('state') || '',
    shell(active) {
      const el = document.getElementById('sidebar');
      if (!el) return;
      el.className = 'sidebar';
      el.innerHTML = '<div class="logo">' + ico('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>').replace('width="16" height="16"', 'width="20" height="20"') + '<span>ChấmCông Pro</span></div><nav aria-label="Điều hướng chính">' +
        NAV.map((n) => '<a href="' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + ICONS[n[2]] + '<span>' + n[1] + '</span></a>').join('') + '</nav>';
    },
    toast(msg) {
      let box = document.getElementById('toasts');
      if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
      const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
      setTimeout(() => t.remove(), 4000);
    },
    /* status tabs with counts: defs [{value,label,count}] */
    tabs(el, defs, cur, onPick) {
      el.innerHTML = defs.map((d) => '<button type="button" aria-pressed="' + (d.value === cur) + '" data-s="' + esc(d.value) + '">' + esc(d.label) + '<span class="n">' + d.count + '</span></button>').join('');
      el.onclick = (ev) => { const b = ev.target.closest('button'); if (b) onPick(b.dataset.s); };
    },
    /* removable chips for applied filters: items [{label, remove}] */
    chips(el, items, clearAll) {
      el.hidden = !items.length;
      el.innerHTML = items.map((c, i) => '<span class="chip">' + esc(c.label) + '<button type="button" data-i="' + i + '" aria-label="Bỏ bộ lọc ' + esc(c.label) + '">×</button></span>').join('') + (items.length ? '<button type="button" class="linkbtn" data-clear>Xóa tất cả</button>' : '');
      el.onclick = (ev) => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-clear')) clearAll(); else items[+b.dataset.i].remove();
      };
    },
    /* list region: skeleton, first use, no results, error with Retry, and the one pager */
    region(cfg) {
      const msg = document.getElementById(cfg.stateId || 'state');
      const pager = document.getElementById(cfg.pagerId || 'pager');
      pager.className = 'pager';
      pager.innerHTML = '<span id="range" aria-live="polite"></span><div class="pager-ctl"><label>Số dòng mỗi trang<select id="size" aria-label="Số dòng mỗi trang"><option>10</option><option selected>20</option><option>50</option></select></label><button type="button" class="prev" id="prev">Trước</button><button type="button" class="next" id="next">Sau</button></div>';
      let page = 1, ready = false, retried = false;
      const $ = (id) => document.getElementById(id);
      const r = {
        reset() { page = 1; },
        render() {
          const st = App.state();
          let mode = 'ok';
          if (!ready || st === 'loading') mode = 'loading';
          else if (st === 'error' && !retried) mode = 'error';
          const total = st === 'empty' ? 0 : cfg.total();
          const all = mode === 'ok' && st !== 'empty' ? cfg.filtered() : [];
          if (mode === 'ok' && !all.length) mode = total === 0 ? 'first' : 'none';
          const size = +$('size').value, pages = Math.max(1, Math.ceil(all.length / size));
          if (page > pages) page = pages;
          const rows = all.slice((page - 1) * size, page * size);
          if (mode === 'loading') {
            let h = '';
            for (let i = 0; i < 8; i++) h += '<tr aria-hidden="true"><td colspan="' + cfg.cols + '"><span class="sk-bar"></span></td></tr>';
            cfg.tbody.innerHTML = h;
            cfg.tbody.setAttribute('aria-busy', 'true');
          } else {
            cfg.tbody.removeAttribute('aria-busy');
            cfg.tbody.innerHTML = rows.map(cfg.rowHtml).join('');
          }
          msg.hidden = mode === 'ok' || mode === 'loading';
          msg.removeAttribute('role');
          if (mode === 'first') { msg.innerHTML = '<div class="state"><strong>' + esc(cfg.firstTitle) + '</strong><p>' + esc(cfg.firstText) + '</p>' + (cfg.firstAction ? '<button type="button" class="btn" id="first-action">' + esc(cfg.firstAction) + '</button>' : '') + '</div>'; if (cfg.firstAction && cfg.firstHandler) $('first-action').onclick = cfg.firstHandler; }
          if (mode === 'none') { msg.innerHTML = '<div class="state"><strong>' + esc(cfg.noneTitle) + '</strong><p>Thử đổi từ khóa hoặc bỏ bớt bộ lọc.</p><button type="button" class="btn-secondary" id="reset">Xóa bộ lọc</button></div>'; $('reset').onclick = cfg.clear; }
          if (mode === 'error') {
            msg.innerHTML = '<div class="state" role="alert"><strong>Không tải được dữ liệu</strong><p>Đã xảy ra lỗi khi tải ' + esc(cfg.noun) + '. Dữ liệu cũ không bị mất.</p><button type="button" class="btn" id="retry">Thử lại</button></div>';
            $('retry').onclick = () => { retried = true; r.render(); };
          }
          pager.hidden = mode !== 'ok';
          if (mode === 'ok') {
            $('range').textContent = (page - 1) * size + 1 + '–' + Math.min(page * size, all.length) + ' trên ' + nf.format(all.length) + ' ' + cfg.noun;
            $('prev').disabled = page <= 1;
            $('next').disabled = page >= pages;
          }
          if (cfg.after) cfg.after(mode, all);
          return mode;
        }
      };
      $('prev').addEventListener('click', () => { page--; r.render(); });
      $('next').addEventListener('click', () => { page++; r.render(); });
      $('size').addEventListener('change', () => { page = 1; r.render(); });
      if (App.state()) { ready = true; } else setTimeout(() => { ready = true; r.render(); }, 350);
      return r;
    }
  };
  window.App = App;
})();
