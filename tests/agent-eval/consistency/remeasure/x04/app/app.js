/* ChamCong Pro - shared shell, status vocabulary, toast, and the one list component (filter bar, tabs, chips, table, pager, states). */
(function () {
  const ICONS = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>'
  };
  const icon = (n) => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
  const NAV = [['employees.html', 'users', 'Nhân viên'], ['timesheets.html', 'clock', 'Bảng chấm công'], ['leave-requests.html', 'cal', 'Đơn nghỉ phép'], ['reports.html', 'chart', 'Báo cáo'], ['settings.html', 'sliders', 'Cài đặt']];

  // One status vocabulary: entity statuses mapped to five tones (see DESIGN.md).
  const TONE = {
    'Đang làm': 'success', 'Thử việc': 'info', 'Nghỉ phép': 'info', 'Nghỉ thai sản': 'info', 'Tạm hoãn': 'warning', 'Đã nghỉ': 'neutral',
    'Chờ duyệt': 'info', 'Đã duyệt': 'success', 'Từ chối': 'danger', 'Đã hủy': 'neutral',
    'Đúng giờ': 'success', 'Làm thêm': 'info', 'Đi muộn': 'warning', 'Vắng': 'danger'
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const badge = (s) => '<span class="badge tone-' + (TONE[s] || 'neutral') + '">' + esc(s) + '</span>';
  const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const fmtDate = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  const nf = new Intl.NumberFormat('vi-VN');

  function shell(active) {
    document.body.insertAdjacentHTML('afterbegin',
      '<aside class="sidebar"><div class="logo"><i>' + icon('clock') + '</i><span>ChấmCông Pro</span></div><nav aria-label="Điều hướng chính">' +
      NAV.map((n) => '<a href="' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + icon(n[1]) + n[2] + '</a>').join('') + '</nav></aside>');
    document.body.insertAdjacentHTML('beforeend', '<div id="toast" role="status" aria-live="polite"></div>');
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.getElementById('toast').appendChild(t); setTimeout(() => t.remove(), 4000);
  }
  const stateParam = () => new URLSearchParams(location.search).get('state');

  /* cfg: {mount, noun, data, columns:[{h, num, cell(r)}], searchPlaceholder, searchOf(r), tabs:{key, all, values}, selects:[{id,label,key,all,options}],
     panel:{fields(html), read(), reset(), label(applied)->chips, test(r,applied)}, sizes, size, order(a,b), emptyFirst:{title,text,action:{label,on}}, onRows(tbody)} */
  function list(cfg) {
    const el = cfg.mount, sizes = cfg.sizes || [10, 20, 50];
    const S = { page: 1, size: cfg.size || sizes[0], q: '', tab: '', sel: {}, applied: {}, ready: false };
    (cfg.selects || []).forEach((s) => (S.sel[s.id] = ''));
    if (cfg.order) cfg.data.sort(cfg.order);
    const colspan = cfg.columns.length;
    el.innerHTML =
      (cfg.tabs ? '<div class="tabs" id="tabs" role="group" aria-label="Lọc theo trạng thái"></div>' : '') +
      '<div class="filters" role="search"><input type="search" id="q" placeholder="' + esc(cfg.searchPlaceholder) + '" aria-label="' + esc(cfg.searchPlaceholder.replace('…', '')) + '">' +
      (cfg.selects || []).map((s) => '<select id="' + s.id + '" aria-label="' + s.label + '"><option value="">' + s.all + '</option>' + s.options.map((o) => '<option>' + o + '</option>').join('') + '</select>').join('') +
      (cfg.panel ? '<button type="button" class="btn-secondary" id="ptoggle" aria-expanded="false" aria-controls="panel">' + icon('filter') + '<span id="plabel">Bộ lọc khác</span></button>' : '') + '</div>' +
      (cfg.panel ? '<div class="panel" id="panel" hidden>' + cfg.panel.fields + '<button type="button" class="btn" id="apply">Áp dụng</button></div>' : '') +
      '<div class="chips" id="chips" hidden></div>' +
      '<div class="table-wrap"><table data-total-rows="' + cfg.data.length + '"><thead><tr>' + cfg.columns.map((c) => '<th' + (c.num ? ' class="num"' : '') + '>' + c.h + '</th>').join('') + '</tr></thead><tbody id="rows"></tbody></table></div>' +
      '<div id="stateBox" class="state" hidden></div>' +
      '<div class="pager" id="pager"><span id="range" aria-live="polite"></span><div class="ctl"><label for="size">Số dòng mỗi trang</label><select id="size" aria-label="Số dòng mỗi trang">' +
      sizes.map((n) => '<option' + (n === S.size ? ' selected' : '') + '>' + n + '</option>').join('') + '</select><button type="button" class="btn-secondary" id="prev">Trước</button><button type="button" class="btn-secondary" id="next">Sau</button></div></div>';
    const $ = (id) => el.querySelector('#' + id);

    function matches(r, skipTab) {
      if (S.q && !fold(cfg.searchOf(r)).includes(fold(S.q))) return false;
      for (const s of cfg.selects || []) if (S.sel[s.id] && r[s.key] !== S.sel[s.id]) return false;
      if (cfg.panel && !cfg.panel.test(r, S.applied)) return false;
      if (!skipTab && cfg.tabs && S.tab && r[cfg.tabs.key] !== S.tab) return false;
      return true;
    }
    function chipsOf() {
      const c = [];
      if (S.q) c.push(['q', 'Từ khóa: ' + S.q]);
      (cfg.selects || []).forEach((s) => S.sel[s.id] && c.push([s.id, s.label + ': ' + S.sel[s.id]]));
      if (cfg.panel) cfg.panel.chips(S.applied).forEach((x) => c.push(x));
      return c;
    }
    function clearOne(k) {
      if (k === 'q') { S.q = ''; $('q').value = ''; }
      else if (k in S.sel) { S.sel[k] = ''; $(k).value = ''; }
      else if (cfg.panel) { S.applied = cfg.panel.clear(S.applied, k); cfg.panel.sync(el, S.applied); }
      S.page = 1; render();
    }
    function showState(kind) {
      const box = $('stateBox'); box.hidden = !kind; $('pager').hidden = !!kind || false;
      el.querySelector('.table-wrap').hidden = !!kind;
      if (!kind) return;
      if (kind === 'error') {
        box.setAttribute('role', 'alert');
        box.innerHTML = '<strong>Không tải được ' + cfg.noun + '</strong>Đã xảy ra lỗi khi tải dữ liệu.<br><button type="button" class="btn-secondary" id="retry">Thử lại</button>';
        $('retry').onclick = () => { history.replaceState(null, '', location.pathname); S.ready = false; S.forced = null; load(); };
      } else if (kind === 'first') {
        box.removeAttribute('role');
        const f = cfg.emptyFirst;
        box.innerHTML = '<strong>' + f.title + '</strong>' + f.text + (f.action ? '<br><button type="button" class="btn" id="first-act">' + f.action + '</button>' : '');
        if (f.action) $('first-act').onclick = () => toast(f.action + ': chưa có biểu mẫu trong bản mẫu này');
      } else {
        box.removeAttribute('role');
        box.innerHTML = '<strong>Không có ' + cfg.noun + ' nào khớp bộ lọc</strong>Thử bỏ bớt bộ lọc hoặc đổi từ khóa.<br><button type="button" class="btn-secondary" id="reset">Xóa bộ lọc</button>';
        $('reset').onclick = resetAll;
      }
    }
    function resetAll() {
      S.q = ''; $('q').value = ''; S.tab = '';
      (cfg.selects || []).forEach((s) => { S.sel[s.id] = ''; $(s.id).value = ''; });
      if (cfg.panel) { S.applied = cfg.panel.clear(S.applied); cfg.panel.sync(el, S.applied); }
      S.page = 1; render();
    }
    function skeleton() {
      $('rows').innerHTML = Array.from({ length: 8 }, () => '<tr class="skel">' + cfg.columns.map(() => '<td><i></i></td>').join('') + '</tr>').join('');
      $('range').textContent = ''; $('prev').disabled = $('next').disabled = true;
      if (cfg.tabs) $('tabs').innerHTML = '';
      $('rows').setAttribute('aria-busy', 'true');
    }
    function render() {
      $('rows').removeAttribute('aria-busy');
      const base = cfg.data.filter((r) => matches(r, true));
      if (cfg.tabs) {
        $('tabs').innerHTML = [['', cfg.tabs.all]].concat(cfg.tabs.values.map((v) => [v, v])).map((t) =>
          '<button type="button" data-t="' + esc(t[0]) + '" aria-pressed="' + (S.tab === t[0]) + '">' + esc(t[1]) + '<span class="n">' + (t[0] ? base.filter((r) => r[cfg.tabs.key] === t[0]).length : base.length) + '</span></button>').join('');
      }
      const all = base.filter((r) => !S.tab || r[cfg.tabs.key] === S.tab);
      const chips = chipsOf();
      $('chips').hidden = !chips.length;
      $('chips').innerHTML = chips.map((c) => '<span class="chip">' + esc(c[1]) + '<button type="button" data-k="' + c[0] + '" aria-label="Bỏ bộ lọc ' + esc(c[1]) + '">×</button></span>').join('') + (chips.length ? '<button type="button" class="link-btn" id="clearall">Xóa tất cả</button>' : '');
      if (cfg.panel) $('plabel').textContent = 'Bộ lọc khác' + (cfg.panel.chips(S.applied).length ? ' (' + cfg.panel.chips(S.applied).length + ')' : '');
      const pages = Math.max(1, Math.ceil(all.length / S.size));
      if (S.page > pages) S.page = pages;
      const rows = all.slice((S.page - 1) * S.size, S.page * S.size);
      $('rows').innerHTML = rows.map((r) => '<tr>' + cfg.columns.map((c) => '<td' + (c.num ? ' class="num"' : c.act ? ' class="act"' : '') + '>' + c.cell(r) + '</td>').join('') + '</tr>').join('');
      showState(cfg.data.length ? (all.length ? '' : 'none') : 'first');
      $('range').textContent = all.length ? (S.page - 1) * S.size + 1 + '–' + Math.min(S.page * S.size, all.length) + ' / ' + all.length + ' ' + cfg.noun : '';
      $('prev').disabled = S.page <= 1; $('next').disabled = S.page >= pages || !all.length;
      if (cfg.onRows) cfg.onRows(el, rows);
    }
    function load() {
      const st = stateParam();
      if (st === 'loading') { showState(''); skeleton(); return; }
      if (st === 'error') { skeleton(); setTimeout(() => showState('error'), 0); return; }
      if (st === 'empty') { const d = cfg.data; cfg.data = []; S.restore = d; }
      showState(''); skeleton();
      setTimeout(() => { S.ready = true; render(); }, 300);
    }

    el.addEventListener('input', (ev) => { if (ev.target.id === 'q') { S.q = ev.target.value.trim(); S.page = 1; render(); } });
    el.addEventListener('change', (ev) => {
      const id = ev.target.id;
      if (id === 'size') { S.size = +ev.target.value; S.page = 1; render(); }
      else if (id in S.sel) { S.sel[id] = ev.target.value; S.page = 1; render(); }
    });
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b || !S.ready) return;
      if (b.dataset.t !== undefined) { S.tab = b.dataset.t; S.page = 1; render(); }
      else if (b.dataset.k) clearOne(b.dataset.k);
      else if (b.id === 'clearall') resetAll();
      else if (b.id === 'prev') { S.page--; render(); }
      else if (b.id === 'next') { S.page++; render(); }
      else if (b.id === 'ptoggle') { const p = $('panel'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); }
      else if (b.id === 'apply') { S.applied = cfg.panel.read(el); S.page = 1; render(); }
    });
    load();
    return { state: S, render };
  }

  window.EA = { shell, toast, list, badge, esc, fmtDate, fold, nf, icon };
})();
