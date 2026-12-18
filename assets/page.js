/* ============================================================
   CBNU Tech Holdings — 홈 하위 안내 페이지(인사말·오시는 길·연락하기) 화면 레이어
   - 글의 정본은 노션이다. 이 파일은 노션 본문을 읽어 새 모양으로 그리기만 한다.
       제목2 + 문단  → 글 화면 / 제목3 여러 개 → 카드 화면 / 콜아웃 → 아래 안내문
   - 마지막 구분선 아래의 「홈으로 | …」 줄은 위쪽 메뉴가 대신하므로 그리지 않는다.
   - 읽지 못하면 아무것도 하지 않는다(노션 본문이 그대로 보인다).
   ============================================================ */
(function () {
  'use strict';
  if (window.__CBNU_PAGE_LOADED__) return;
  window.__CBNU_PAGE_LOADED__ = true;
  var PAGES = [['3bdfc8d8805b81b98fb2ca873d930e7d', '인사말'], ['3bdfc8d8805b81efacb3d83e0403c9f6', '오시는 길'], ['3bdfc8d8805b819e86ffcd0caae8359d', '연락하기']];
  var root = document.documentElement, ID = 'cbnu-page';

  function el(tag, cls, kids) { var n = document.createElement(tag); if (cls) n.className = cls; [].concat(kids || []).forEach(function (k) { if (k) n.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); }); return n; }
  function url(id) { return 'https://www.cbnuholdings.com/' + id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'); }
  function current() { var p = location.pathname.replace(/[-\/]/g, ''); return PAGES.filter(function (x) { return x[0] === p; })[0]; }
  function clean(s) { return s.replace(/\u00a0/g, ' ').replace(/[←→↗]\ufe0f?/g, '').replace(/^[^\w가-힣(]+/, '').trim(); }
  // 글자와 링크만 옮긴다. 노션의 다른 태그·속성은 가져오지 않는다
  function inline(node) {
    var out = [], w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), t, seen = [];
    while ((t = w.nextNode())) {
      var a = t.parentElement.closest('a[href]');
      if (!a) { out.push(t.nodeValue.replace(/↗\ufe0f?/g, '')); continue; }
      if (seen.indexOf(a) >= 0) continue;
      seen.push(a);
      if (!/^(https?:|mailto:|tel:)/.test(a.href)) { out.push(a.textContent); continue; }
      var n = el('a', '', clean(a.textContent)); n.href = a.href;
      if (/^https?:/.test(a.href) && a.host !== location.host) { n.target = '_blank'; n.rel = 'noopener'; }
      out.push(n);
    }
    return out;
  }
  function read(content) {
    var bs = [].slice.call(content.children), last = -1, r = { lead: null, secs: [], notes: [] }, cur = null;
    bs.forEach(function (b, i) { if (/notion-divider-block/.test(b.className)) last = i; });
    if (last >= 0 && bs.slice(last).some(function (b) { return /홈으로/.test(b.textContent); })) bs = bs.slice(0, last);
    bs.forEach(function (b) {
      var c = b.className, t = clean(b.textContent);
      if (!t) return;
      if (/notion-sub_header-block/.test(c) && !r.lead) { r.lead = t; return; }
      if (/notion-(sub_sub_header|sub_header|header)-block/.test(c)) { cur = { title: t, body: [] }; r.secs.push(cur); return; }
      if (/notion-callout-block/.test(c)) { var q = b.querySelector('.notion-text-block') || b.querySelector('[data-token-index]'); r.notes.push(inline(q ? q.closest('.notion-text-block') || q.parentNode : b)); return; }
      if (/notion-header_4-block/.test(c)) { r.sign = b.textContent.replace(/\s+/g, ' ').trim(); return; }
      if (/notion-(text|bulleted_list|numbered_list)-block/.test(c)) { if (!cur) { cur = { body: [] }; r.secs.push(cur); } cur.body.push(inline(b)); }
    });
    return r;
  }
  // 링크만 있는 줄은 단추 줄로, 나머지는 문단으로
  function para(xs) {
    var links = xs.filter(function (x) { return x.nodeType; }), rest = xs.filter(function (x) { return !x.nodeType; }).join('').replace(/[|\/\s]/g, '');
    if (links.length && !rest) return el('p', 'pg-links', links);
    return el('p', '', xs);
  }
  function build(me, r) {
    var nav = el('nav', '', PAGES.map(function (x) { var a = el('a', '', x[1]); a.href = url(x[0]); if (x === me) a.setAttribute('aria-current', 'page'); return a; }));
    nav.setAttribute('aria-label', '회사 안내');
    var main, cards = r.secs.filter(function (s) { return s.title; });
    if (cards.length) {
      main = el('div', 'pg-cards', cards.map(function (s) {
        var p = s.title.split(/\s+[—–]\s+/), two = p.length > 1;
        return el('section', '', [two && el('span', 'pg-kind', p[0]), el('h2', '', two ? p.slice(1).join(' ') : s.title)].concat(s.body.map(para)));
      }));
    } else {
      var body = []; r.secs.forEach(function (s) { s.body.forEach(function (x) { body.push(el('p', '', x)); }); });
      main = el('article', 'pg-prose', [r.lead && el('h2', '', r.lead), el('div', '', body.concat(r.sign ? el('p', 'pg-sign', r.sign) : []))]);
    }
    var n = el('div', '', [el('header', 'pg-hero', el('div', 'pg-wrap', [el('h1', '', me[1]), nav])), el('main', 'pg-wrap pg-main', [main].concat(r.notes.map(function (x) { return el('p', 'pg-note', x); })))]);
    n.id = ID; n.setAttribute('data-page', me[0]); return n;
  }
  function clear() { var n = document.getElementById(ID); if (n) n.remove(); root.classList.remove('cbnu-page'); }
  function ready(n) { return Object.keys(n).some(function (k) { return k.indexOf('__react') === 0; }); }
  var sig = '';
  function tick() {
    var me = current(), sc = document.querySelector('.notion-scroller'), c = sc && sc.querySelector('.notion-page-content');
    if (!me || !c) { sig = ''; return clear(); }
    if (!ready(c)) return;
    var title = sc.querySelector('.page-title'); // 화면 이동 중에 앞 페이지 본문을 읽지 않는다
    if (!title || clean(title.textContent) !== me[1]) return clear();
    var old = document.getElementById(ID), now = me[0] + c.textContent;
    if (old && old.parentNode === sc && sig === now) return;
    var r = read(c); if (!r.secs.some(function (s) { return s.body.length; })) return clear();
    clear(); sig = now; var n = build(me, r); sc.insertBefore(n, sc.firstChild);
    if (n.getClientRects().length) root.classList.add('cbnu-page'); else clear();
  }
  function safe() { try { tick(); } catch (e) { clear(); } }
  function run() { safe(); setInterval(safe, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
