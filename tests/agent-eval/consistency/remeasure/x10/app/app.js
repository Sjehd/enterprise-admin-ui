/* Shared helpers: escaping, search normalisation, badges, toasts, and the loading/empty/error states (?state=). */
(function () {
  var UI = (window.UI = {});
  UI.param = function (k) { return new URLSearchParams(location.search).get(k); };
  UI.norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); };
  UI.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  UI.badge = function (text, tones) { return '<span class="badge t-' + (tones[text] || 'neutral') + '">' + UI.esc(text) + '</span>'; };
  UI.fmtDate = function (iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); };
  UI.toast = function (msg) {
    var box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
  };
  UI.chips = function (el, items, clearAll) {
    el.hidden = !items.length;
    el.innerHTML = items.map(function (c, i) { return '<span class="chip">' + UI.esc(c.label) + '<button type="button" data-chip="' + i + '" aria-label="Bỏ lọc ' + UI.esc(c.label) + '"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></span>'; }).join('') + (items.length ? '<button type="button" class="link-btn" data-clear>Xóa tất cả</button>' : '');
    el.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-clear')) clearAll(); else items[+b.dataset.chip].remove();
    };
  };
  /* States: no param -> skeleton ~400 ms then data; ?state=loading|empty|error are held. */
  UI.phase = ['loading', 'empty', 'error'].indexOf(UI.param('state')) >= 0 ? UI.param('state') : 'loading';
  UI.start = function (render) {
    UI.rerender = render;
    if (!UI.param('state')) setTimeout(function () { UI.phase = 'ready'; render(); }, 400);
    render();
  };
  UI.retry = function () {
    var u = new URL(location.href); u.searchParams.delete('state'); history.replaceState(null, '', u);
    UI.phase = 'loading'; UI.rerender(); setTimeout(function () { UI.phase = 'ready'; UI.rerender(); }, 400);
  };
  /* ids on the page: rows (data-cols), table-wrap, empty (no results), first (first use), error, pager */
  UI.paint = function (rowsHtml) {
    var $ = function (id) { return document.getElementById(id); };
    var ph = UI.phase, ready = ph === 'ready';
    var cols = +$('rows').dataset.cols;
    $('first').hidden = ph !== 'empty'; $('error').hidden = ph !== 'error';
    $('table-wrap').hidden = ph === 'empty' || ph === 'error';
    $('table-wrap').setAttribute('aria-busy', String(ph === 'loading'));
    $('empty').hidden = !(ready && !rowsHtml.length);
    $('pager').hidden = !(ready && rowsHtml.length);
    if (ph === 'loading') {
      var sk = ''; for (var i = 0; i < 8; i++) sk += '<tr class="sk">' + new Array(cols + 1).join('<td><span></span></td>') + '</tr>';
      $('rows').innerHTML = sk; return false;
    }
    $('rows').innerHTML = ready ? rowsHtml.join('') : '';
    return ready && rowsHtml.length > 0;
  };
  UI.statesHtml = function (o) {
    return '<div class="state" id="first" hidden><strong>' + o.firstTitle + '</strong><p>' + o.firstText + '</p>' + (o.firstAction || '') + '</div>' +
      '<div class="state" id="empty" hidden><strong>' + o.emptyTitle + '</strong><p>Thử đổi từ khóa hoặc bỏ bớt bộ lọc.</p><button type="button" class="btn-secondary" id="reset">Xóa bộ lọc</button></div>' +
      '<div class="state err" id="error" hidden role="alert"><strong>Không tải được dữ liệu</strong><p>' + o.errorText + '</p><button type="button" class="btn-secondary" id="retry">Thử lại</button></div>';
  };
  document.addEventListener('click', function (ev) { if (ev.target.closest('#retry')) UI.retry(); });
})();
