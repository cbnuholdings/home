/* ============================================================
   CBNU Tech Holdings — 안내 페이지 화면 레이어 — 인사말·오시는 길·연락하기 / 자회사 제도 소개·자회사 현황
   - 글의 정본은 노션이다. 이 파일은 노션 본문을 읽어 새 모양으로 그리기만 한다.
       제목2 + 문단  → 글 화면 / 제목3 여러 개 → 카드 화면 / 콜아웃 → 아래 안내문
   - 마지막 구분선 아래의 「홈으로 | …」 줄은 위쪽 메뉴가 대신하므로 그리지 않는다.
   - 목록은 목록으로 그린다. 표·이미지·토글처럼 여기서 그리지 못하는 블록이 하나라도 있으면
     그 페이지는 노션 본문을 그대로 보인다(내용이 빠진 채 나가지 않게).
   - 연락하기의 카카오채널 임베드는 같은 링크가 카드에 있어 그리지 않는다.
   - 자회사 제도 소개: 8단계 표(3칸)·성장 단계 표(2칸)·경로 목록을 읽어 그린다. 그림 3장은 표·목록과 글이 같아 그리지 않는다.
     다른 그림을 넣으면 노션 본문을 그대로 보인다.
   - 자회사 현황: 회사 목록은 노션 갤러리 그대로, 항목 구분은 data/subsidiaries.json. 둘이 다르면 노션 쪽 글을 쓴다.
   ============================================================ */
(function () {
  'use strict';
  if (window.__CBNU_PAGE_LOADED__) return;
  window.__CBNU_PAGE_LOADED__ = true;
  // [노션 페이지 id, 메뉴 이름, 노션 제목 확인, 주소, 종류]
  var PAGES = [
    ['3bdfc8d8805b81b98fb2ca873d930e7d', '인사말', /^인사말$/],
    ['3bdfc8d8805b81efacb3d83e0403c9f6', '오시는 길', /^오시는 길$/],
    ['3bdfc8d8805b819e86ffcd0caae8359d', '연락하기', /^연락하기$/],
    ['12540624427249d3800bafa7fdb28fb7', '자회사 제도 소개', /자회사 제도 소개/, 'subsidiary', 'intro'],
    ['fc5553fc424b420ea4f7d81d06368463', '자회사 현황', /Portfolio|자회사 현황/i, 'portfolio', 'list']
  ];
  // 노션 「분야」 값 → 분류. 앞선 규칙이 우선(scripts/sync_subsidiaries.py CAT_RULES 와 같게)
  var TAGS = [['ICT/AI', 'ict'], ['바이오', 'bio'], ['의료', 'bio'], ['소재/부품', 'mat'], ['모빌리티/자동차', 'mat'], ['에너지/환경', 'env']];
  var APPLY = 'https://subsidiary.cbnuholdings.com/', DATA_URL = 'https://cbnuholdings.github.io/home/data/subsidiaries.json';
  // 표·목록과 글이 같아 그리지 않는 그림(노션 첨부 id)
  var KNOWN_IMG = /50699072-bcc3-4e9d-93d2-a848756d72da|c31091a0-e48e-4b14-8bcb-63a52a61b095|7e581092-15ea-484c-ac53-e4f65c9abc91/;
  var CATS = [['all', '전체'], ['ict', 'ICT·AI'], ['bio', '바이오·의료'], ['env', '에너지·환경'], ['mat', '소재·부품·제조'], ['etc', '기타']];
  var root = document.documentElement, ID = 'cbnu-page';

  function el(tag, cls, kids) { var n = document.createElement(tag); if (cls) n.className = cls; [].concat(kids || []).forEach(function (k) { if (k) n.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); }); return n; }
  function url(x) { return 'https://www.cbnuholdings.com/' + (x[3] || x[0].replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')); }
  function current() { var p = location.pathname.replace(/[-\/]/g, ''); return PAGES.filter(function (x) { return x[0] === p || x[3] === p; })[0]; }
  // 본문 사이에 끼는 <style> 글자를 뺀 글. 줄바꿈 태그는 줄바꿈으로
  function txt(n) {
    var o = '', w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), t;
    while ((t = w.nextNode())) { if (t.nodeType === 1) { if (t.tagName === 'BR') o += '\n'; } else if (!/^(STYLE|SCRIPT)$/.test(t.parentElement.tagName)) o += t.nodeValue; }
    return o;
  }
  function clean(s) { return s.replace(/\u00a0/g, ' ').replace(/[←→↗]\ufe0f?/g, '').replace(/^[^\w가-힣(]+/, '').trim(); }
  // 글자와 링크만 옮긴다. 노션의 다른 태그·속성은 가져오지 않는다
  function inline(node) {
    var out = [], w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), t, seen = [];
    while ((t = w.nextNode())) {
      var a = t.parentElement.closest('a[href]');
      if (t.parentElement.closest('style,script')) continue;
      if (!a) { var v = t.nodeValue.replace(/↗\ufe0f?/g, ''); out.push(v.trim() && getComputedStyle(t.parentElement).fontWeight >= 600 ? el('strong', '', v) : v); continue; }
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
    if (last >= 0 && bs.slice(last).some(function (b) { return /홈으로/.test(txt(b)); })) bs = bs.slice(0, last);
    function add(x) { if (!cur) { cur = { body: [] }; r.secs.push(cur); } cur.body.push(x); }
    bs.forEach(function (b) {
      var c = kind(b), t = clean(txt(b));
      if (/^(STYLE|SCRIPT)$/.test(b.tagName) || /oopy-footer/.test(b.className) || c === 'code' || c === 'divider' || (c === 'embed' && me === PAGES[2])) return;
      if (c === 'callout') {
        var qs = [].slice.call(b.querySelectorAll('[class*="notion-"][class*="-block"]'));
        if (!qs.length || qs.some(function (q) { return kind(q) !== 'text' || nested(q); })) { bad = true; return; }
        qs.forEach(function (q) { if (clean(txt(q))) r.notes.push(inline(q)); });
        return;
      }
      if (nested(b)) { bad = true; return; }
      if (c === 'sub_header' && !r.lead && !r.secs.length) { r.lead = t; return; }
      if (/^(sub_sub_header|sub_header|header)$/.test(c)) { if (t) { cur = { title: t, body: [] }; r.secs.push(cur); } return; }
      if (c === 'header_4' && !r.sign) { r.sign = txt(b).replace(/\s+/g, ' ').trim(); return; }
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
    var links = xs.filter(function (x) { return x.tagName === 'A'; }), rest = xs.map(function (x) { return x.tagName === 'A' ? '' : x.nodeType ? x.textContent : x; }).join('').replace(/[|\/\s]/g, '');
    if (links.length && !rest) return el('p', 'pg-links', links);
    return el('p', '', xs);
  }
  function nav(me) {
    var n = el('nav', '', PAGES.filter(function (x) { return !x[4] === !me[4]; }).map(function (x) { var a = el('a', '', x[1]); a.href = url(x); if (x === me) a.setAttribute('aria-current', 'page'); return a; }));
    n.setAttribute('aria-label', me[4] ? '자회사 안내' : '회사 안내'); return n;
  }
  function frame(me, lead, main) {
    var n = el('div', '', [el('header', 'pg-hero', el('div', 'pg-wrap', [el('h1', '', me[1])].concat(lead, nav(me)))), el('main', 'pg-wrap pg-main', main)]);
    n.id = ID; n.setAttribute('data-page', me[0]); return n;
  }
  function build(me, r) {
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
    return frame(me, [], [main].concat(r.notes.map(function (x) { return el('p', 'pg-note', x); })));
  }

  /* ---------- 자회사 제도 소개 ---------- */
  function ext(href, text, cls) { var a = el('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function item(b) { var x = inline(b); if (kind(b) === 'bulleted_list') x.list = 'ul'; if (kind(b) === 'numbered_list') x.list = 'ol'; return x; }
  function callout(b) { // 글·목록만 든 콜아웃 → 항목들, 아니면 null
    var qs = [].slice.call(b.querySelectorAll('[class*="notion-"][class*="-block"]'));
    if (!qs.length || qs.some(function (q) { return !/^(text|bulleted_list|numbered_list)$/.test(kind(q)) || nested(q); })) return null;
    return qs.filter(function (q) { return clean(txt(q)); }).map(item);
  }
  function buildIntro(me, c) {
    var top = null, secs = [], cur = null, bad = false;
    [].forEach.call(c.children, function (b) {
      var k = kind(b), t = txt(b).trim(), x;
      if (bad || /^(STYLE|SCRIPT)$/.test(b.tagName) || /oopy-footer/.test(b.className) || k === 'code' || k === 'divider') return;
      if (k === 'sub_header' && t) { cur = el('div', 'pg-sec', el('h2', '', t.replace(/^\d+\s*[).]\s*/, ''))); cur.list = []; secs.push(cur); return; }
      if (k === 'image') { var im = b.querySelector('img'); if (!im || !KNOWN_IMG.test(decodeURIComponent(im.src)) || !cur) bad = true; return; }
      if (k === 'callout') { x = callout(b); if (!x) { bad = true; return; } if (!cur && !top) top = x; else if (cur) cur.appendChild(el('div', 'pg-note', flow(x))); else bad = true; return; }
      if (k === 'table') { x = cur && table(b); if (x) cur.appendChild(x); else bad = true; return; }
      if (!t && k === 'text') return;
      if (cur && /^(text|bulleted_list|numbered_list)$/.test(k) && !nested(b)) { x = item(b); x.plain = t.replace(/^•\s*/, ''); cur.list.push(x); var nx = b.nextElementSibling; if (!nx || kind(nx) !== k) { cur.appendChild(listing(cur.list)); cur.list = []; } return; }
      if (t || k) bad = true;
    });
    if (bad || !top || !secs.length) return null;
    var lead = top.filter(function (x) { return !x.list; }).map(function (x) { return el('p', 'pg-lead', x); });
    var btn = el('p', 'pg-act', ext(APPLY, '자회사 편입·설립 신청', 'pg-btn'));
    var rest = top.filter(function (x) { return x.list; });
    return frame(me, lead.concat(btn), [rest.length && el('div', 'pg-note pg-first', flow(rest))].concat(secs, el('p', 'pg-act', ext(APPLY, '자회사 편입·설립 신청', 'pg-btn pg-btn-fill'))));
  }
  // 「이름: 설명」만 이어지면 카드, 아니면 보통 목록
  function listing(xs) {
    var m = xs.map(function (x) { return x.list && !x.some(function (y) { return y.tagName === 'A'; }) && /^([^:：]{2,14})[:：]\s*(.+)$/.exec(x.plain); });
    if (xs.length < 2 || m.some(function (x) { return !x; })) return el('div', '', flow(xs));
    return el('div', 'pg-routes', m.map(function (x) { return el('div', '', [el('h3', '', x[1]), el('p', '', x[2])]); }));
  }
  function table(b) {
    var rows = [].map.call(b.querySelectorAll('tr'), function (tr) { return [].map.call(tr.cells, function (td) { var q = td.querySelector('.notion-table-cell-text') || td; return txt(q).trim(); }); });
    var head = rows.shift(), w = head && head.length;
    if (b.querySelector('td a[href],td img') || !rows.length || rows.some(function (r) { return r.length !== w || !r[0]; })) return null;
    if (head[0] !== '단계') return null; // 머리글이 없는 표는 첫 줄이 빠지므로 그리지 않는다
    if (w === 3 && rows.every(function (r, i) { return r[0].indexOf((i + 1) + '.') === 0; }))
      return el('ol', 'pg-steps', rows.map(function (r, i) { return el('li', '', [el('span', 'pg-num', String(i + 1)), el('h3', '', r[0].replace(/^\d+\.\s*/, '')), el('p', 'pg-sub', r[1]), el('p', '', r[2])]); }));
    if (w === 2 && /지원/.test(head[1])) return el('div', 'pg-stages', rows.map(function (r) {
      var m = /^(.*?)\s*\(([^)]*)\)$/.exec(r[0]);
      return el('div', '', [el('h3', '', m ? m[1] : r[0]), m && el('p', 'pg-sub', m[2]), el('ul', '', r[1].split(/\s*(?:\n|^|\s)·\s*/).filter(Boolean).map(function (x) { return el('li', '', x); }))]);
    }));
    return null;
  }

  /* ---------- 자회사 현황 ---------- */
  var DATA = null, CAT = 'all';
  function load() {
    DATA = { wait: true };
    var done = function (j) { if (!j && !DATA.wait) return; DATA = { ver: j ? 1 : 0 }; ((j && j.items) || []).forEach(function (x) { DATA[x.id] = x; }); };
    setTimeout(function () { done(); }, 4000); // 늦게 와도 받으면 다시 그린다
    fetch(DATA_URL + '?v=' + Math.floor(Date.now() / 300000)).then(function (r) { return r.json(); }).then(done, function () { done(); });
  }
  function card(b) {
    var leaf = [], own = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode())) if (t.nodeValue.trim() && !t.parentElement.closest('style,script')) { leaf.push(t.nodeValue.trim()); if (!t.parentElement.closest('a')) own.push(t.nodeValue.trim()); }
    var id = b.getAttribute('data-block-id'), j = DATA[id], name = leaf[0], a = b.querySelector('a[href^="http"]'), im = b.querySelector('img:not(.notion-emoji)');
    var site = a && a.host !== location.host ? a.href : '';
    // 노션 화면의 글과 하나라도 다르면 아직 동기화 전이다 → 노션 글을 쓴다
    if (j && [j.name, j.ceo, j.desc].concat(j.tags).join('').replace(/\s/g, '') !== own.join('').replace(/\s/g, '')) j = null;
    if (j) name = j.name;
    var logo = el('div', 'pg-logo'), ini = function () { logo.textContent = ''; logo.appendChild(el('span', '', name.slice(0, 1))); };
    if (im && im.src) { var g = el('img'); g.alt = name + ' 로고'; g.loading = 'lazy'; g.onerror = ini; g.src = im.src; logo.appendChild(g); } else ini();
    var links = [site && ext(site, '홈페이지'), b.querySelector('.notion-record-icon') && ext('/' + id, '상세 소개')].filter(Boolean);
    links.forEach(function (x) { x.setAttribute('aria-label', name + ' ' + x.textContent); });
    var body = j ? [j.ceo && el('p', 'pg-sub', '대표 ' + j.ceo), j.desc && el('p', '', j.desc), j.tags.length && el('p', 'pg-tags', j.tags.join(' · '))]
      : (own[0] === name ? own.slice(1) : own).map(function (x) { return el('p', '', x); });
    var n = el('li', '', [logo, el('h2', '', name)].concat(body, links.length && el('p', 'pg-links', links)));
    n.cat = (TAGS.filter(function (x) { return own.slice(1).indexOf(x[0]) >= 0; })[0] || ['', 'etc'])[1]; return n;
  }
  function buildList(me, c) {
    var top = null, items = null, bad = false;
    [].forEach.call(c.children, function (b) {
      var k = kind(b), t = txt(b).trim();
      if (/^(STYLE|SCRIPT)$/.test(b.tagName) || /oopy-footer/.test(b.className) || k === 'code' || k === 'divider') return;
      if (k === 'callout' && !top) { top = callout(b); if (!top) bad = true; return; }
      if (/^collection_view/.test(k) && !items) { items = [].slice.call(b.querySelectorAll('.notion-page-block')); if (/load more|더 ?보기|더 불러오기/i.test(t)) bad = true; return; }
      if (t || (k && k !== 'text')) bad = true;
    });
    if (bad || !items || !items.length) return null;
    var lis = items.map(card), grid = el('ul', 'pg-grid', lis), count = el('p', 'pg-count'); count.setAttribute('role', 'status');
    var cats = CATS.filter(function (x) { return x[0] === 'all' || lis.some(function (l) { return l.cat === x[0]; }); });
    var bar = el('div', 'pg-filter', cats.map(function (x) { var b = el('button', '', x[1]); b.type = 'button'; b.onclick = function () { CAT = x[0]; paint(); }; b.cat = x[0]; return b; }));
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '분야 선택');
    function paint() {
      if (!cats.some(function (x) { return x[0] === CAT; })) CAT = 'all';
      var n = 0; lis.forEach(function (l) { l.hidden = CAT !== 'all' && l.cat !== CAT; if (!l.hidden) n++; });
      [].forEach.call(bar.children, function (b) { b.setAttribute('aria-pressed', String(b.cat === CAT)); });
      count.textContent = CAT === 'all' ? '전체 ' + lis.length + '개사' : '전체 ' + lis.length + '개사 중 ' + n + '개사';
    }
    paint();
    return frame(me, (top || []).map(function (x) { if (typeof x[0] === 'string') x[0] = x[0].replace(/^\s*•\s*/, ''); return el('p', 'pg-lead', x); }), [el('div', 'pg-bar', [bar, count]), grid]);
  }
  function clear() { var n = document.getElementById(ID); if (n) n.remove(); root.classList.remove('cbnu-page'); }
  function ready(n) { return Object.keys(n).some(function (k) { return k.indexOf('__react') === 0; }); }
  var sig = '';
  function tick() {
    var me = current(), sc = document.querySelector('.notion-scroller'), c = sc && sc.querySelector('.notion-page-content');
    if (!me || !c) { sig = ''; return clear(); }
    if (!ready(c)) return clear();
    var title = sc.querySelector('.page-title'); // 화면 이동 중에 앞 페이지 본문을 읽지 않는다
    if (!title || !me[2].test(clean(txt(title)))) return clear();
    if (me[4] === 'list') { if (!DATA) load(); if (DATA.wait) return clear(); }
    var old = document.getElementById(ID), now = me[0] + txt(c) + [].map.call(c.querySelectorAll('a[href]'), function (a) { return a.href; }).join() + [].map.call(c.querySelectorAll('img'), function (i) { return i.src; }).join() + c.querySelectorAll('[class*="-block"]').length + [].map.call(c.children, kind).join() + (me[4] === 'list' ? DATA.ver : '');
    if (old && old.parentNode === sc && sig === now) return;
    var n;
    if (me[4]) n = (me[4] === 'intro' ? buildIntro : buildList)(me, c);
    else { var r = read(c, me); n = r && r.secs.some(function (s) { return s.body.length; }) ? build(me, r) : null; }
    clear(); if (!n) return; sig = now; sc.insertBefore(n, sc.firstChild);
    if (n.getClientRects().length) root.classList.add('cbnu-page'); else clear();
  }
  function safe() { try { tick(); } catch (e) { clear(); } }
  function run() { safe(); setInterval(safe, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
