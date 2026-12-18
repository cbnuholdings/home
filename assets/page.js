/* ============================================================
   CBNU Tech Holdings — 홈 하위 안내 페이지(인사말·오시는 길·연락하기) 화면 레이어
   - 글의 정본은 노션이다. 이 파일은 노션 본문을 읽어 새 모양으로 그리기만 한다.
       제목2 + 문단  → 글 화면 / 제목3 여러 개 → 카드 화면 / 콜아웃 → 아래 안내문
   - 마지막 구분선 아래의 「홈으로 | …」 줄은 위쪽 메뉴가 대신하므로 그리지 않는다.
   - 목록은 목록으로 그린다. 표·이미지·토글처럼 여기서 그리지 못하는 블록이 하나라도 있으면
     그 페이지는 노션 본문을 그대로 보인다(내용이 빠진 채 나가지 않게).
   - 연락하기의 카카오채널 임베드는 같은 링크가 카드에 있어 그리지 않는다.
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
      if (t.parentElement.closest('style,script')) continue;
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
  function kind(b) { var m = /notion-([a-z_0-9]+)-block/.exec(b.className); return m ? m[1] : ''; }
  function nested(b) { return !!b.querySelector('[class*="-block "],[class$="-block"],img:not(.notion-emoji),iframe,video,table'); }
  // 그리지 못하는 블록이 있으면 null
  function read(content, me) {
    var bs = [].slice.call(content.children), last = -1, r = { lead: null, secs: [], notes: [] }, cur = null, bad = false;
    bs.forEach(function (b, i) { if (kind(b) === 'divider') last = i; });
    if (last >= 0 && bs.slice(last).some(function (b) { return /홈으로/.test(b.textContent); })) bs = bs.slice(0, last);
    function add(x) { if (!cur) { cur = { body: [] }; r.secs.push(cur); } cur.body.push(x); }
    bs.forEach(function (b) {
      var c = kind(b), t = clean(b.textContent);
      if (/^(STYLE|SCRIPT)$/.test(b.tagName) || c === 'code' || c === 'divider' || (c === 'embed' && me === PAGES[2])) return;
      if (c === 'callout') {
        var qs = [].slice.call(b.querySelectorAll('[class*="notion-"][class*="-block"]'));
        if (!qs.length || qs.some(function (q) { return kind(q) !== 'text' || nested(q); })) { bad = true; return; }
        qs.forEach(function (q) { if (clean(q.textContent)) r.notes.push(inline(q)); });
        return;
      }
      if (nested(b)) { bad = true; return; }
      if (c === 'sub_header' && !r.lead && !r.secs.length) { r.lead = t; return; }
      if (/^(sub_sub_header|sub_header|header)$/.test(c)) { if (t) { cur = { title: t, body: [] }; r.secs.push(cur); } return; }
      if (c === 'header_4' && !r.sign) { r.sign = b.textContent.replace(/\s+/g, ' ').trim(); return; }
      if (c === 'text') { if (t) add(inline(b)); return; }
      if (c === 'bulleted_list' || c === 'numbered_list') { var x = inline(b); x.list = c === 'numbered_list' ? 'ol' : 'ul'; add(x); return; }
      if (t || c) bad = true;
    });
    return bad ? null : r;
  }
  // 문단과 목록을 순서대로. 이어진 목록 항목은 한 목록으로 묶는다
  function flow(xs) {
    var out = [];
    xs.forEach(function (x) {
      if (!x.list) { out.push(para(x)); return; }
      var l = out[out.length - 1];
      if (!l || l.tagName.toLowerCase() !== x.list) out.push(l = el(x.list, ''));
      if (typeof x[0] === 'string') x[0] = x[0].replace(/^\s*(•|\d+\.)\s*/, '');
      l.appendChild(el('li', '', x));
    });
    return out;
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
        return el('section', '', [two && el('span', 'pg-kind', p[0]), el('h2', '', two ? p.slice(1).join(' ') : s.title)].concat(flow(s.body)));
      }));
      var pre = []; r.secs.forEach(function (s) { if (!s.title) pre = pre.concat(flow(s.body)); });
      if (r.lead || pre.length) main = el('div', '', [el('div', 'pg-intro', [r.lead && el('h2', '', r.lead)].concat(pre)), main]);
      if (r.sign) main = el('div', '', [main, el('p', 'pg-sign', r.sign)]);
    } else {
      var body = []; r.secs.forEach(function (s) { body = body.concat(flow(s.body)); });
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
    if (!ready(c)) return clear();
    var title = sc.querySelector('.page-title'); // 화면 이동 중에 앞 페이지 본문을 읽지 않는다
    if (!title || clean(title.textContent) !== me[1]) return clear();
    var old = document.getElementById(ID), now = me[0] + c.textContent + [].map.call(c.querySelectorAll('a[href]'), function (a) { return a.href; }).join() + [].map.call(c.children, kind).join();
    if (old && old.parentNode === sc && sig === now) return;
    var r = read(c, me); if (!r || !r.secs.some(function (s) { return s.body.length; })) return clear();
    clear(); sig = now; var n = build(me, r); sc.insertBefore(n, sc.firstChild);
    if (n.getClientRects().length) root.classList.add('cbnu-page'); else clear();
  }
  function safe() { try { tick(); } catch (e) { clear(); } }
  function run() { safe(); setInterval(safe, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
