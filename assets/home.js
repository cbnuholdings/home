/* ============================================================
   CBNU Tech Holdings — 인터랙티브 홈 레이어 (순수 JS, 의존성 0)
   - 단독 모드: index.html의 #cbnu-home-root 안에 렌더
   - oopy 모드: www.cbnuholdings.com 노션 페이지 DOM에 삽입
       · 노션 코드블록 로더가 이 파일을 로드한다 (oopy/loader.html 참조)
       · data-paths="/,/3bdf…" 로 삽입을 허용할 경로를 지정(기본 "/")
       · SPA 이동으로 다른 페이지가 되면 삽입물을 제거한다
   - 자회사 데이터: data/subsidiaries.json (GitHub Actions가 노션 공개 DB에서 동기화)
   ============================================================ */
(function () {
  'use strict';
  if (window.__CBNU_HOME_LOADED__) return;
  window.__CBNU_HOME_LOADED__ = true;

  var script = document.currentScript || (function () { var s = document.getElementsByTagName('script'); return s[s.length - 1]; })();
  var BASE = (script && script.src) ? script.src.replace(/\/assets\/home\.js.*$/, '') : '.';
  var ALLOW = ((script && script.getAttribute('data-paths')) || '/').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var STANDALONE = !!document.getElementById('cbnu-home-root');

  var HUBS = [
    { id: 'hub-portfolio', num: '01', label: 'Portfolio', ko: '자회사',
      desc: '대학 기술로 설립된 자회사를 확인하고, 설립 신청과 자회사 현황조사를 온라인으로 진행할 수 있습니다.',
      items: [
        { name: '자회사 제도 소개', note: '편입 요건과 지분 구조 안내', href: 'https://www.cbnuholdings.com/subsidiary' },
        { name: '자회사 현황', note: '포트폴리오 기업 전체 보기', href: 'https://www.cbnuholdings.com/portfolio' },
        { name: '자회사 설립 및 관리 시스템', note: '설립 신청 · 자회사 현황조사', href: 'https://subsidiary.cbnuholdings.com/' },
        // 2026-08-23 민부장 지시: 자회사 현황 안에 업무관리시스템 진입점을 별도로 둔다(로그인 게이트 — 구성원 전용).
        { name: '업무관리시스템', note: '업무 지시·진행·인수인계 (구성원 로그인)', href: 'https://work.cbnuholdings.com/' }
      ] },
    { id: 'hub-growth', num: '02', label: 'Growth Hub', ko: '성장지원',
      desc: '설립 이후가 진짜 시작입니다. 성장 관리·경영 진단·IR 작성·R&D 기획을 상시 운영합니다.',
      items: [
        { name: '성장관리 플랫폼', note: '지표·마일스톤 상시 관리', href: 'https://growth-platform.cbnuholdings.com' },
        { name: '창업기업 경영진단', note: '재무·경영 진단 리포트', href: 'https://fia.cbnuholdings.com' },
        // 2026-08-18 민부장 지시: Growth Hub의 「기술이전신청」 자리를 IR PitchBuilder로(oopy 상단 메뉴와 동일). 기술이전 문의는 히어로·문의 섹션(C-TOM)이 계속 맡는다.
        { name: 'IR PitchBuilder', note: 'IR 작성·진단 도구 (접수번호·접속코드 필요)', href: 'https://pitching.cbnuholdings.com/' },
        // 2026-09-01 오픈: 준비중 안내(/rnd) 경유를 끊고 라이브 주소로 직결. oopy 상단 메뉴도 같은 자리를 함께 고쳤다.
        // 2026-12-17 민부장 지시: CBNU-KNOW 서비스 폐지 — 카드 삭제(oopy 상단 메뉴도 함께 삭제).
        { name: 'R&D 기획지원', note: '사업계획서 작성·사전검증 (접속코드 필요)', href: 'https://rnd.cbnuholdings.com' }
      ] },
    { id: 'hub-project', num: '03', label: 'Program', ko: '지원사업',
      desc: '모집 중인 지원사업과 제작 지원 프로그램을 한 곳에서 확인하세요.',
      items: [
        { name: 'CBNU-INNO', note: '창업기획 접수·신청', href: 'https://inno.cbnuholdings.com' },
        { name: 'MVP 제작 지원', note: '시제품 제작 신청', href: 'https://mvp.cbnuholdings.com/' },
        { name: 'CBNU-LIPS', note: 'LIPS 추천 신청·접수', href: 'https://lips.cbnuholdings.com' }
      ] }
  ];
  var CATS = [
    { key: 'all', label: '전체' }, { key: 'ict', label: 'ICT·AI' }, { key: 'bio', label: '바이오·의료' },
    { key: 'mat', label: '소재·부품·제조' }, { key: 'env', label: '에너지·환경' }, { key: 'etc', label: '기타' }
  ];
  var LINKS = {
    booking: 'https://www.cbnuholdings.com/meeting-booking',
    subsidiaryApply: 'https://subsidiary.cbnuholdings.com/',
    subsidiaryIntro: 'https://www.cbnuholdings.com/subsidiary',
    portfolio: 'https://www.cbnuholdings.com/portfolio',
    // 공지 「전체 보기」는 외부 링크가 아니라 이 섹션 안에서 전 건을 펼치는 기능이다(2026-08-15).
    // 이전 notices 링크는 목록이 아니라 사업공지 글 1건(fa30f3e8…)으로 가고 있었다 → 제거.
    admin: 'https://www.cbnuholdings.com/admin',
    // C-TOM(연구자·공급측) / C-TOM-D(기업·수요측 `/market`) — 2026-08-15 라이브. 정식 기술이전 신청·계약 안내도 C-TOM 기술마켓으로(2026-09-15 T-Market 아웃링크 폐기)
    ctomMarket: 'https://ctom.cbnuholdings.com/market',
    ctom: 'https://ctom.cbnuholdings.com/',
    // 2026-09-15 민부장 지시: 「산학협력단 T-Market」 안내 링크도 C-TOM으로 연결(산단 T-Market 직접 링크 폐기)
    tmarket: 'https://ctom.cbnuholdings.com/',
    privacy: 'https://www.cbnuholdings.com/380fc8d8-805b-8012-bfc4-ce8a82439721',
    noEmail: 'https://www.cbnuholdings.com/380fc8d8-805b-809b-9bec-c89c3cffaefa'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : ''; }

  /* ---------- 템플릿 ---------- */
  function headerHTML() {
    return '<header class="cb-header"><div class="cb-wrap">' +
      '<a href="#top" aria-label="충북대학교기술지주 홈"><img src="' + BASE + '/assets/cbnu-ci-h.png" alt="충북대학교기술지주(주)"></a>' +
      '<button class="cb-burger" aria-label="메뉴 열기" aria-expanded="false">☰</button>' +
      '<nav class="cb-nav" aria-label="주 메뉴">' +
        '<a href="#about">회사소개</a>' +
        HUBS.map(function (h) {
          return '<div class="cb-menu"><a href="#' + h.id + '">' + esc(h.label) + ' <span class="cb-caret">▾</span></a>' +
            '<div class="cb-menu-panel"><div>' + h.items.map(function (it) {
              return '<a href="' + esc(it.href) + '" target="_blank" rel="noopener">' + esc(it.name) + '<span>↗</span></a>';
            }).join('') + '</div></div></div>';
        }).join('') +
        '<a href="#news">공지사항</a>' +
        '<a class="cb-btn cb-btn-primary cb-btn-sm" href="#contact">기술이전 문의 →</a>' +
      '</nav></div></header>';
  }
  function heroHTML() {
    return '<section class="cb-hero" id="top" aria-label="소개">' +
      '<div class="cb-hero-glow1"></div><div class="cb-hero-glow2"></div><div class="cb-hero-grid"></div>' +
      '<div class="cb-wrap cb-hero-inner">' +
        '<div>' +
          '<div class="cb-badge"><span class="cb-dot"></span>충북대학교 기술사업화 전문회사</div>' +
          '<h1><span class="cb-line"><span>공공기술이전 사업화</span></span>' +
              '<span class="cb-line"><span>지역 <span class="cb-mark">기술혁신</span> 파트너</span></span></h1>' +
          '<p>연구실에 머물던 특허를 자회사·기술이전·투자로 연결합니다.<br>교내 연구자부터 지역 기업까지, 기술사업화의 모든 단계를 함께합니다.</p>' +
          '<div class="cb-hero-cta">' +
            '<a class="cb-btn cb-btn-primary" href="' + LINKS.ctom + '" target="_blank" rel="noopener">기술이전 문의하기 <span>→</span></a>' +
            '<a class="cb-btn cb-btn-ghost" href="' + LINKS.subsidiaryApply + '" target="_blank" rel="noopener">자회사 신청 <span style="color:var(--cb-primary)">↗</span></a>' +
            '<a class="cb-btn cb-btn-text" href="' + LINKS.subsidiaryIntro + '" target="_blank" rel="noopener">자회사 제도 소개 →</a>' +
          '</div>' +
        '</div>' +
        '<div class="cb-hero-art" aria-hidden="true">' +
          '<div class="cb-ring r1"></div><div class="cb-ring r2"></div><div class="cb-ring r3"></div>' +
          '<div class="cb-disc"><img src="' + BASE + '/assets/cbnu-shield.png" alt=""></div>' +
        '</div>' +
      '</div>' +
      '<a class="cb-scroll" href="#hub-portfolio">SCROLL<span>↓</span></a>' +
    '</section>';
  }
  function marqueeHTML() {
    var items = '<span>TECHNOLOGY TRANSFER</span><span>·</span><span>학교기업 · 자회사 설립</span><span>·</span><span>SEED INVESTMENT</span><span>·</span><span>연구자 창업 지원</span><span>·</span><span>지역 산학 협력</span><span>·</span>';
    return '<div class="cb-marquee" aria-hidden="true"><div class="cb-marquee-track"><div>' + items + '</div><div>' + items + '</div></div></div>';
  }
  function servicesHTML() {
    return '<section class="cb-services" id="services" aria-labelledby="cb-services-h"><div class="cb-wrap">' +
      '<div class="cb-head" data-reveal><div><div class="cb-eyebrow">SERVICES</div><h2 class="cb-h2" id="cb-services-h">성장지원 서비스</h2></div>' +
      '<p class="cb-lead">Portfolio · Growth Hub · Program — 운영 중인 플랫폼으로 바로 연결됩니다.</p></div>' +
      '<div class="cb-hubs" data-reveal>' + HUBS.map(function (h) {
        return '<div class="cb-hub" id="' + h.id + '">' +
          '<div class="cb-hub-top"><span class="cb-hub-num">' + h.num + '</span><div><div class="cb-hub-label">' + esc(h.label) + '</div><div class="cb-hub-ko">' + esc(h.ko) + '</div></div></div>' +
          '<p>' + esc(h.desc) + '</p>' +
          '<div class="cb-hub-links">' + h.items.map(function (it) {
            return '<a href="' + esc(it.href) + '" target="_blank" rel="noopener"><span><b>' + esc(it.name) + '</b><small>' + esc(it.note) + '</small></span><i>↗</i></a>';
          }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="cb-guide" data-reveal><div><h3>어디로 가야 할지 모르겠다면</h3><p>미팅·상담 예약 한 번이면 담당자가 알맞은 프로그램으로 안내합니다.</p>' +
        '<a class="cb-btn cb-btn-primary" href="' + LINKS.booking + '" target="_blank" rel="noopener">미팅·상담 예약 →</a></div>' +
        // character.png 는 캐릭터가 2줄로 들어 있어 잘라 쓰면 윗줄 발이 걸린다 → 아랫줄만 담은 character-cta.png 를 통째로 쓴다
        '<img src="' + BASE + '/assets/character-cta.png" alt="" loading="lazy"></div>' +
    '</div></section>';
  }
  function portfolioHTML() {
    return '<section class="cb-portfolio" id="portfolio" aria-labelledby="cb-portfolio-h"><div class="cb-wrap">' +
      '<div class="cb-head" data-reveal><div><div class="cb-eyebrow">PORTFOLIO</div><h2 class="cb-h2" id="cb-portfolio-h">자회사 포트폴리오</h2>' +
        '<a class="cb-more" href="' + LINKS.portfolio + '" target="_blank" rel="noopener">자회사 현황 전체 보기 ↗</a></div>' +
        '<div class="cb-filters" role="group" aria-label="분야 필터">' + CATS.map(function (c) {
          return '<button type="button" data-cat="' + c.key + '" aria-pressed="' + (c.key === 'all') + '">' + esc(c.label) + '</button>';
        }).join('') + '</div></div>' +
      '<div class="cb-grid" data-reveal aria-live="polite"><div class="cb-grid-empty">자회사 정보를 불러오는 중…</div></div>' +
      '<div class="cb-more-wrap"></div>' +
      '<div class="cb-count" data-reveal></div>' +
    '</div></section>';
  }
  function midHTML() {
    return '<div id="cbnu-home-mid">' + noticeHTML(NOTICE) + servicesHTML() + portfolioHTML() + '</div>';
  }
  /* ---------- 공지 (노션 본문에서 읽는다) ---------- */
  var NOTICE = { items: [], quick: [], about: [] };
  function txt(n) { return (n && (n.innerText || n.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function abs(href) { if (!href) return ''; if (/^https?:/i.test(href) || /^mailto:|^tel:/i.test(href)) return href; return 'https://www.cbnuholdings.com' + (href.charAt(0) === '/' ? '' : '/') + href; }
  function parseNotionNotice(root) {
    var out = { items: [], quick: [], about: [] };
    if (!root) return out;
    var mode = '', group = '';
    Array.prototype.forEach.call(root.children, function (blk) {
      var cls = (blk.className || '').toString();
      var t = txt(blk);
      if (/notion-header-block/.test(cls)) { mode = /NOTICE|공지/i.test(t) ? 'notice' : ''; group = ''; return; }
      if (mode !== 'notice') return;
      if (/notion-sub_header-block|notion-sub_sub_header-block|notion-header_4-block/.test(cls)) { group = t.replace(/^[^\w가-힣]+/, ''); return; }
      if (/notion-divider-block/.test(cls)) { group = ''; return; } // 구분선에서 절을 닫는다 — 뒤에 붙는 하위 페이지 블록이 앞 절(회사소개)로 새지 않게.
      var a = blk.querySelector('a[href]');
      // 하위 페이지 블록은 「회사소개」 절 안의 것만 담는다 — 홈 하위에 새 페이지를 만들면 본문 끝에 블록이 붙는데, 그것까지 회사소개 링크로 새는 것을 막는다.
      if (/notion-page-block/.test(cls) && a) { if (/회사소개/.test(group)) out.about.push({ title: t, href: abs(a.getAttribute('href')) }); return; }
      if (!/notion-bulleted_list-block|notion-numbered_list-block|notion-text-block/.test(cls) || !a) return;
      var href = abs(a.getAttribute('href'));
      var body = t.replace(/^[•·\-\s]+/, '');
      if (/quick\s*links|바로가기/i.test(group)) {
        var label = body.split(':')[0].replace(/[•·]/g, '').trim() || txt(a);
        out.quick.push({ label: label, href: href });
        return;
      }
      if (/회사소개/.test(group)) { out.about.push({ title: body, href: href }); return; }
      var m = body.match(/\((\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})\)\s*$/);
      var date = m ? (m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2)) : '';
      var titleEl = blk.querySelector('.notion-page-mention-token__title');
      var title = titleEl ? txt(titleEl) : (m ? body.slice(0, m.index).trim() : txt(a) || body);
      if (!title) return;
      out.items.push({ group: group || '공지', title: title, href: href, date: date });
    });
    return out;
  }
  // 노션 NOTICE 소제목(### 공지사항/사업공고/자료실)이 정본. /사업/·/자료/ 부분일치라 「사업공지」로 써 있어도 잡힌다.
  function noticeTag(n) {
    return /사업/.test(n.group) ? '사업공고' : /자료/.test(n.group) ? '자료실' : (n.group || '공지');
  }
  // 노션 「홈페이지 DB」의 분류 속성값은 oopy 공개 SSR(__NEXT_DATA__)에 그대로 실려 온다 — 추가 요청·토큰 0.
  // 🔴 속성 키(~kUU 등)는 속성을 지웠다 다시 만들면 바뀐다 → 키를 박지 말고 스키마에서 이름 「분류」로 역인출한다.
  var CATMAP = null, CATCOLOR = {};
  function dbCatMap() {
    if (CATMAP) return CATMAP;
    CATMAP = {};
    try {
      var nd = window.__NEXT_DATA__;
      if (!nd) return CATMAP;
      var keys = {}, recs = [];
      CATCOLOR = {};
      (function walk(o) {
        if (!o || typeof o !== 'object') return;
        for (var k in o) {
          var v = o[k];
          if (v && typeof v === 'object' && !Array.isArray(v) && v.name === '분류' && v.type === 'select') {
            keys[k] = 1;
            // 옵션 색도 노션에서 그대로 가져온다 — 노션에서 색을 바꾸면 홈 태그도 따라온다
            (v.options || []).forEach(function (op) { if (op && op.value) CATCOLOR[op.value] = op.color || 'default'; });
          }
        }
        if (o.id && o.properties) recs.push(o);
        for (var p in o) walk(o[p]);
      })(nd);
      recs.forEach(function (r) {
        for (var k in keys) {
          var v = r.properties[k];
          if (v && v[0] && v[0][0]) { CATMAP[r.id] = String(v[0][0]); break; }
        }
      });
    } catch (e) { /* 폴백으로 간다 */ }
    return CATMAP;
  }
  function pageId(href) {
    var m = String(href || '').match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    return m ? m[0].toLowerCase() : '';
  }
  // 「홈페이지 DB」 자동 게시(2026-11-10) — 홈 본문의 링크드 뷰 「홈 자동게시」 덕분에 DB 글 전체가 SSR에 실려 온다.
  // 규칙: 분류가 있고 게시일 ≤ 오늘(KST)인 글만. 사업공고 → 「사업공고」 탭, 그 밖의 분류(공지사항·소식지·채용·행사·기타) → 「공지사항」 탭.
  // 🔴 날짜 판정은 노션 필터가 아니라 여기서 한다 — oopy SSR 캐시 때문에 노션 「오늘」 필터는 예약 글을 제날짜에 못 띄운다.
  // 🔴 속성 키는 박지 않고 스키마에서 이름(분류·게시일)으로 역인출한다. scripts/sync_notices.py 와 같은 규칙.
  function kstToday() { return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10); }
  function rtText(rt) { return (rt || []).map(function (s) { return s && s[0] !== '‣' ? String(s[0]) : ''; }).join('').trim(); }
  function rtDate(rt) {
    var d = '';
    (rt || []).forEach(function (s) { (s && s[1] || []).forEach(function (x) { if (x && x[0] === 'd' && x[1] && x[1].start_date && !d) d = x[1].start_date; }); });
    return d;
  }
  var DBIDS = {};
  function dbNotices() {
    var out = [], today = kstToday();
    try {
      var nd = window.__NEXT_DATA__; if (!nd) return out;
      var cols = {}, recs = {};
      (function walk(o) {
        if (!o || typeof o !== 'object') return;
        if (o.id && o.schema && typeof o.schema === 'object' && !Array.isArray(o.schema)) {
          var ck = {}, sc = o.schema;
          for (var k in sc) { var p = sc[k]; if (p && p.name === '분류' && p.type === 'select') ck.cat = k; if (p && p.name === '게시일' && p.type === 'date') ck.date = k; }
          if (ck.cat && ck.date) cols[o.id] = ck;
        }
        if (o.id && o.parent_table === 'collection' && o.properties && o.alive !== false) recs[o.id] = o;
        for (var q in o) walk(o[q]);
      })(nd);
      for (var id in recs) {
        var r = recs[id], ck = cols[r.parent_id];
        if (!ck) continue;
        DBIDS[id] = 1;
        var cat = rtText(r.properties[ck.cat]), date = rtDate(r.properties[ck.date]), title = rtText(r.properties.title);
        if (!cat || !date || !title || date > today) continue;
        out.push({ group: cat === '사업공고' ? '사업공고' : '공지사항', title: title, href: 'https://www.cbnuholdings.com/' + id, date: date });
      }
    } catch (e) { /* 실패하면 수동 목록만 쓴다 */ }
    return out;
  }
  // 자동분 + 노션 NOTICE 수동 줄(DB 밖 항목 — 자료실 등). DB 글은 수동 줄로 걸려 있어도 DB 규칙(게시일)을 따른다.
  function mergeNotices(manual, auto) {
    if (!auto.length) return manual;
    var titles = {};
    auto.forEach(function (n) { titles[n.title.replace(/\s+/g, '')] = 1; });
    return auto.concat(manual.filter(function (n) {
      var id = pageId(n.href);
      return !(id && DBIDS[id]) && !titles[(n.title || '').replace(/\s+/g, '')];
    }));
  }
  // 카드에 찍는 표기 — DB 분류가 있으면 그 값(예: 소식지), 없으면 소제목 폴백.
  // 🔴 탭·필터·검색은 계속 noticeTag(소제목)가 정한다 — 소식지는 「공지사항」 탭 안에 그대로 남는다(2026-08-23 민부장 확정).
  function noticeLabel(n) {
    return dbCatMap()[pageId(n.href)] || noticeTag(n);
  }
  // 태그 색 — 표기 이름으로 노션 옵션 색을 찾는다. DB 밖 항목(자료실 등)은 default.
  // 🔴 id 가 아니라 「이름」으로 찾는 것이 중요하다: DB에 없는 사업공고 1건도 다른 사업공고와 같은 색이 된다.
  function catColor(label) {
    dbCatMap();
    return CATCOLOR[label] || 'default';
  }
  // 카드 태그와 같은 규칙으로 분류 탭을 만든다 — 둘이 갈리면 필터가 0건을 낸다
  function noticeCats(items) {
    var order = ['공지사항', '사업공고', '자료실'], out = [];
    items.forEach(function (n) { var t = noticeTag(n); if (out.indexOf(t) < 0) out.push(t); });
    return out.sort(function (a, b) {
      var ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }
  function noticeCard(n) {
    var tag = noticeLabel(n);
    // 🔴 색 구분은 「공지사항」 탭 안에서만 쓴다 — 그 안의 공지사항·소식지·행사 등을 갈라 보이려는 것이다(2026-08-23 민부장 지시).
    //    사업공고·자료실 탭은 탭 자체가 이미 구분이므로 예전 브랜드 원색(.cb-tag 기본)으로 둔다.
    var tab = noticeTag(n);
    var toned = (tab !== '사업공고' && tab !== '자료실');
    var d = n.date ? n.date.replace(/-/g, '.') : '';
    return '<a class="cb-notice" href="' + esc(n.href) + '" target="_blank" rel="noopener">' +
      '<div class="cb-notice-meta"><span class="cb-tag' + (toned ? ' cb-tag--' + catColor(tag) : '') + '">' + esc(tag) + '</span>' + (d ? '<span class="cb-date">' + esc(d) + '</span>' : '') + '</div>' +
      '<div class="cb-notice-title">' + esc(n.title) + '</div>' +
      '<div class="cb-notice-more">자세히 보기 →</div></a>';
  }
  function sortedNotices(data) { return (data.items || []).slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }); }
  var LIMITN = 6; // 분류 탭별 기본 노출(3열×2행) — 넘으면 「더 보기」
  function inCat(items, cat) {
    return items.filter(function (n) { return noticeTag(n) === cat; });
  }
  function noticeHTML(data) {
    var items = sortedNotices(data);
    var quick = data.quick || [];
    var cats = noticeCats(items);            // 데이터에 있는 분류만 탭이 된다(빈 분류는 탭도 없음)
    var first = cats[0] || '';
    var mine = inCat(items, first), shown = mine.slice(0, LIMITN);
    return '<section class="cb-news" id="news" aria-labelledby="cb-news-h"><div class="cb-wrap">' +
      '<div class="cb-head" data-reveal><div><div class="cb-eyebrow">NOTICE</div><h2 class="cb-h2" id="cb-news-h">공지사항</h2></div>' +
        '<button type="button" class="cb-more cb-more-all" data-notice-all aria-expanded="false" aria-controls="cb-notice-list"' + (mine.length > LIMITN ? '' : ' hidden') + '>' + esc(first) + ' 전체 보기 (' + mine.length + ') <span>→</span></button></div>' +
      (cats.length ? '<div class="cb-notice-tools" data-notice-tools>' +
        '<div class="cb-chips" role="group" aria-label="공지 분류">' + cats.map(function (c, i) {
          return '<button type="button" class="cb-chip' + (i === 0 ? ' is-on' : '') + '" data-notice-cat="' + esc(c) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + esc(c) + '</button>';
        }).join('') + '</div>' +
        '<label class="cb-notice-search"><span aria-hidden="true">🔍</span><input type="search" placeholder="제목 검색" data-notice-q aria-label="공지 제목 검색"></label>' +
      '</div>' : '') +
      '<div class="cb-notices" id="cb-notice-list" data-reveal aria-live="polite">' + (shown.length ? shown.map(noticeCard).join('') : '<div class="cb-grid-empty">등록된 공지가 없습니다.</div>') + '</div>' +
      '<div class="cb-more-wrap">' + (mine.length > LIMITN ? '<button type="button" class="cb-btn cb-btn-ghost cb-more-btn" data-notice-more>' + (mine.length - LIMITN) + '건 더 보기 <span>↓</span></button>' : '') + '</div>' +
    '</div>' +
      (quick.length ? '<div class="cb-quick" id="quick"><div class="cb-wrap"><div class="cb-head" data-reveal><div><div class="cb-eyebrow">QUICK LINKS</div><h2 class="cb-h2">바로가기</h2></div><p class="cb-lead">자주 찾는 채널과 관련 기관으로 바로 이동합니다.</p></div><div class="cb-quick-grid" data-reveal>' + quick.map(function (q) {
        return '<a class="cb-quick-card" href="' + esc(q.href) + '" target="_blank" rel="noopener"><span class="cb-quick-ico">' + quickIcon(q) + '</span><span class="cb-quick-txt"><b>' + esc(q.label) + '</b><small>' + esc(quickDesc(q)) + '</small></span><span class="cb-quick-go">바로가기 <i>↗</i></span></a>'; }).join('') + '</div></div></div>' : '') +
    '</section>';
  }
  function quickIcon(q) {
    var t = (q.label || '') + ' ' + (q.href || '');
    if (/자회사.*신청|subsidiary\.cbnuholdings/i.test(t)) return '🏢';
    if (/자회사|portfolio/i.test(t)) return '💼';
    if (/카카오|kakao/i.test(t)) return '💬';
    if (/mail|이메일|메일/i.test(t)) return '✉️';
    if (/기술마켓|tmarket|기술이전/i.test(t)) return '🔬';
    if (/산학협력|sanhak/i.test(t)) return '🤝';
    if (/충북대|cbnu\.ac\.kr/i.test(t)) return '🏫';
    if (/예약|booking|meeting/i.test(t)) return '📅';
    return '🔗';
  }
  function quickDesc(q) {
    var t = (q.label || '') + ' ' + (q.href || '');
    if (/자회사.*신청|subsidiary\.cbnuholdings/i.test(t)) return '자회사 설립 및 관리 시스템 — 설립 신청·현황조사';
    if (/자회사.*현황|\/portfolio/i.test(t)) return '자회사 포트폴리오 전체 보기';
    if (/카카오|kakao/i.test(t)) return '카카오톡으로 문의·소식 받기';
    if (/mail|이메일|메일/i.test(t)) return quickSub(q);
    if (/기술마켓|tmarket/i.test(t)) return '충북대 보유기술 검색·기술이전';
    if (/산학협력|sanhak/i.test(t)) return '충북대학교 산학협력단 홈페이지';
    if (/충북대|cbnu\.ac\.kr/i.test(t)) return '충북대학교 홈페이지';
    if (/예약|booking|meeting/i.test(t)) return '미팅·상담 예약';
    return quickSub(q);
  }
  function quickSub(q) {
    var h = q.href || '';
    if (/^mailto:/i.test(h)) return h.replace(/^mailto:/i, '');
    if (/^tel:/i.test(h)) return h.replace(/^tel:/i, '');
    var m = h.match(/^https?:\/\/([^\/?#]+)/i); return m ? m[1].replace(/^www\./, '') : '';
  }
  // 공지 = 분류 탭(공지사항·사업공고·자료실)으로 분리 운영한다. 한 번에 한 분류만 보이고,
  // 「전체 보기」·「더 보기」·검색은 전부 지금 선택된 탭 안에서만 작동한다.
  // 별도 목록 페이지를 두지 않는 이유: 노션 홈 NOTICE 목록이 유일한 정본이고, 여기서 그리면 공지를 추가해도 자동으로 따라온다.
  function bindNotices(scope, data) {
    var box = scope.querySelector('.cb-notices'); if (!box) return;
    var items = sortedNotices(data);
    var cats = noticeCats(items);
    var allBtn = scope.querySelector('[data-notice-all]');
    var moreWrap = scope.querySelector('.cb-more-wrap');
    var qEl = scope.querySelector('[data-notice-q]');
    var chips = Array.prototype.slice.call(scope.querySelectorAll('[data-notice-cat]'));
    var open = false, cat = cats[0] || '', q = '';

    function visible(mine) {
      var kw = q.trim().toLowerCase();
      if (kw) return mine.filter(function (n) { return (n.title || '').toLowerCase().indexOf(kw) >= 0; }); // 검색은 그 탭 전 건 대상
      return open ? mine : mine.slice(0, LIMITN);
    }
    function render() {
      var mine = inCat(items, cat), list = visible(mine);
      box.innerHTML = list.length ? list.map(noticeCard).join('')
        : '<div class="cb-grid-empty">' + (q.trim() ? '조건에 맞는 공지가 없습니다.' : '등록된 ' + cat + ' 항목이 없습니다.') + '</div>';
      if (allBtn) {
        // 한 화면에 다 들어가면(또는 검색 중이면) 눌러도 변화가 없는 버튼이 되므로 감춘다
        allBtn.hidden = mine.length <= LIMITN || !!q.trim();
        allBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        allBtn.innerHTML = open ? '접기 <span>↑</span>' : esc(cat) + ' 전체 보기 (' + mine.length + ') <span>→</span>';
      }
      // 더 보기 버튼은 탭마다 건수가 달라 매번 다시 그린다(.cb-more-wrap:empty 가 스스로 숨는다)
      if (moreWrap) moreWrap.innerHTML = (!open && mine.length > LIMITN)
        ? '<button type="button" class="cb-btn cb-btn-ghost cb-more-btn" data-notice-more>' + (mine.length - LIMITN) + '건 더 보기 <span>↓</span></button>' : '';
    }
    function setCat(v) {
      cat = v; open = false; q = ''; if (qEl) qEl.value = '';   // 탭을 바꾸면 펼침·검색을 초기화한다
      chips.forEach(function (c) {
        var on = c.getAttribute('data-notice-cat') === v;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      render();
    }

    if (allBtn) allBtn.addEventListener('click', function () {
      open = !open;
      if (!open) { q = ''; if (qEl) qEl.value = ''; }
      render();
    });
    if (moreWrap) moreWrap.addEventListener('click', function (e) {  // 버튼이 매번 새로 그려지므로 위임
      if (e.target.closest('[data-notice-more]')) { open = true; render(); }
    });
    chips.forEach(function (c) {
      c.addEventListener('click', function () { setCat(c.getAttribute('data-notice-cat')); });
    });
    if (qEl) qEl.addEventListener('input', function () { q = qEl.value || ''; render(); });
    render();
  }
  function aboutLinksHTML(about) {
    return (about || []).map(function (p) { return '<a href="' + esc(p.href) + '">' + esc(p.title) + '</a>'; }).join('');
  }

  function tailHTML(withFooter) {
    return '<div id="cbnu-home-tail">' +
      '<section class="cb-contact" id="contact" aria-labelledby="cb-contact-h"><div class="cb-contact-glow"></div><div class="cb-wrap" data-reveal>' +
        '<h2 id="cb-contact-h">공공기술이전 사업화 문의</h2>' +
        '<p class="cb-sub">대학·공공연구기관 기술의 이전과 사업화를 상담합니다. 기업은 학내 특허를 찾아 기술 상담을 신청하고, 연구자는 보유 특허의 활용성을 검토합니다.</p>' +
        '<div class="cb-contact-btns">' +
          '<a class="cb-btn cb-btn-primary" href="' + LINKS.ctomMarket + '" target="_blank" rel="noopener">기술이전 문의하기 <span>→</span></a>' +
          '<a class="cb-btn cb-btn-ghost" href="' + LINKS.ctom + '" target="_blank" rel="noopener">연구자 기술사업화 <span>→</span></a>' +
        '</div>' +
        '<p class="cb-note">정식 기술이전 신청·계약은 <a href="' + LINKS.tmarket + '" target="_blank" rel="noopener">C-TOM 기술마켓</a>에서 진행됩니다 · 일정 협의는 <a href="' + LINKS.booking + '" target="_blank" rel="noopener">미팅·상담 예약</a>' +
          (NOTICE.about && NOTICE.about.length ? '<br><span class="cb-note-links">' + aboutLinksHTML(NOTICE.about) + '</span>' : '') + '</p>' +
      '</div></section>' +
      (withFooter ? '<footer class="cb-footer"><div class="cb-wrap">' +
        '<div>충북대학교기술지주(주) · 대표자 김대일 · 사업자등록번호 579-87-00278<br>본사 충북 청주시 청원구 오창읍 양청4길 45 · TEL 043-249-1472(1489)</div>' +
        (NOTICE.about && NOTICE.about.length ? '<div class="cb-foot-about"><span>회사소개</span>' + aboutLinksHTML(NOTICE.about) + '</div>' : '') +
        '<div class="cb-foot-links"><a href="' + LINKS.privacy + '" target="_blank" rel="noopener">개인정보처리방침</a><a href="' + LINKS.noEmail + '" target="_blank" rel="noopener">이메일무단수집거부</a><a href="' + LINKS.admin + '" target="_blank" rel="noopener">구성원 로그인</a><span>© ' + new Date().getFullYear() + ' CBNU Technology Holdings, Inc.</span></div>' +
      '</div></footer>' : '') +
    '</div>';
  }

  /* ---------- 자회사 데이터 ---------- */
  var DATA = null, FILTER = 'all', LIMIT = 8, EXPANDED = false;
  function cardHTML(c) {
    var site = safeUrl(c.site);
    var href = site || LINKS.portfolio;
    var label = site ? site.replace(/^https?:\/\//, '').replace(/\/$/, '') : '자회사 현황에서 보기';
    var logo = safeUrl(c.logo);
    var desc = c.desc && c.desc.trim() ? esc(c.desc) : '<span class="cb-empty">대학 기술 기반 자회사</span>';
    return '<a class="cb-card" href="' + esc(href) + '" target="_blank" rel="noopener">' +
      // 로고 실패 폴백은 인라인 onerror 가 아니라 renderGrid 의 error 리스너가 맡는다 — 회사명을 JS 문자열에 박으면 따옴표 하나에 핸들러가 깨진다
      '<div class="cb-card-logo">' + (logo ? '<img src="' + esc(logo) + '" alt="' + esc(c.name) + ' 로고" loading="lazy" data-initial="' + esc(String(c.name).slice(0, 1)) + '">' : '<span class="cb-card-initial">' + esc(String(c.name).slice(0, 1)) + '</span>') + '</div>' +
      '<h3>' + esc(c.name) + '</h3>' + (c.ceo ? '<div class="cb-ceo">대표 ' + esc(c.ceo) + '</div>' : '') +
      '<p' + (c.desc && c.desc.trim() ? '' : ' class="cb-empty"') + '>' + desc + '</p>' +
      (c.tags && c.tags.length ? '<div class="cb-tags">' + c.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="cb-card-foot"><span>' + esc(label) + '</span><i>↗</i></div>' +
    '</a>';
  }
  function renderGrid(root) {
    var sec = root.querySelector('#portfolio') || root;
    var grid = sec.querySelector('.cb-grid'), count = sec.querySelector('.cb-count');
    if (!grid) return;
    if (!DATA) { grid.innerHTML = '<div class="cb-grid-empty">자회사 정보를 불러오지 못했습니다. <a href="' + LINKS.portfolio + '" target="_blank" rel="noopener">자회사 현황 페이지</a>에서 확인해 주세요.</div>'; if (count) count.textContent = ''; return; }
    var items = FILTER === 'all' ? DATA.items : DATA.items.filter(function (c) { return c.cat === FILTER; });
    var shown = EXPANDED ? items : items.slice(0, LIMIT);
    grid.innerHTML = shown.length ? shown.map(cardHTML).join('') : '<div class="cb-grid-empty">해당 분야의 자회사가 아직 없습니다.</div>';
    Array.prototype.forEach.call(grid.children, function (c, i) { c.style.animationDelay = Math.min(i * 40, 400) + 'ms'; });
    Array.prototype.forEach.call(grid.querySelectorAll('img[data-initial]'), function (img) {
      var fallback = function () { var s = document.createElement('span'); s.className = 'cb-card-initial'; s.textContent = img.getAttribute('data-initial'); if (img.parentNode) img.parentNode.replaceChild(s, img); };
      if (img.complete && img.naturalWidth === 0) fallback(); else img.addEventListener('error', fallback);
    });
    var more = sec.querySelector('.cb-more-wrap');
    if (more) {
      if (items.length > shown.length) {
        more.innerHTML = '<button type="button" class="cb-btn cb-btn-ghost cb-more-btn">자회사 ' + (items.length - shown.length) + '개 더 보기 <span>↓</span></button>';
        more.querySelector('button').addEventListener('click', function () { EXPANDED = true; renderGrid(root); });
      } else if (EXPANDED && items.length > LIMIT) {
        more.innerHTML = '<button type="button" class="cb-btn cb-btn-ghost cb-more-btn">접기 <span>↑</span></button>';
        more.querySelector('button').addEventListener('click', function () { EXPANDED = false; renderGrid(root); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      } else more.innerHTML = '';
    }
    if (count) count.innerHTML = '총 ' + DATA.items.length + '개 자회사' + (FILTER !== 'all' ? ' 중 ' + items.length + '개 표시' : '') + ' · 출처 <a href="' + LINKS.portfolio + '" target="_blank" rel="noopener">자회사 공개 DB</a>';
  }
  function loadData(root) {
    var url = BASE + '/data/subsidiaries.json?v=' + Math.floor(Date.now() / 300000);
    var done = function (json) { DATA = json && json.items ? json : null; renderGrid(root); };
    if (window.fetch) {
      fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(done).catch(function () { done(null); });
    } else {
      var x = new XMLHttpRequest(); x.open('GET', url); x.onload = function () { try { done(JSON.parse(x.responseText)); } catch (e) { done(null); } }; x.onerror = function () { done(null); }; x.send();
    }
  }
  function bindFilters(root) {
    var box = (root.querySelector('#portfolio') || root).querySelector('.cb-filters'); if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-cat]'); if (!b) return;
      FILTER = b.getAttribute('data-cat'); EXPANDED = false;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      renderGrid(root);
    });
  }

  /* ---------- 리빌 ---------- */
  function bindReveal(scope) {
    var els = Array.prototype.slice.call(scope.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    var show = function (x) { x.classList.add('is-in'); };
    var sweep = function () { var h = window.innerHeight || 800; els.forEach(function (x) { if (x.classList.contains('is-in')) return; var r = x.getBoundingClientRect(); if (r.top < h * 0.94 && r.bottom > 0) show(x); }); };
    sweep();
    var t = false; var onScroll = function () { if (t) return; t = true; requestAnimationFrame(function () { t = false; sweep(); }); };
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll, { passive: true });
    // oopy는 .notion-scroller 안에서 스크롤될 수 있다
    var sc = document.querySelector('.notion-scroller'); if (sc) sc.addEventListener('scroll', onScroll, { passive: true });
    if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
      els.forEach(function (x) { io.observe(x); });
    }
    setTimeout(function () { els.forEach(show); }, 2500);
  }

  /* ---------- 단독 모드 ---------- */
  function mountStandalone() {
    var root = document.getElementById('cbnu-home-root');
    var url = BASE + '/data/notices.json?v=' + Math.floor(Date.now() / 300000);
    var go = function (json) { if (json && json.items) NOTICE = json; mountStandalone2(root); };
    if (window.fetch) fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(go).catch(function () { go(null); }); else go(null);
  }
  function mountStandalone2(root) {
    root.innerHTML = '';
    var home = el('<div id="cbnu-home"></div>');
    home.appendChild(el(headerHTML()));
    home.appendChild(el(heroHTML()));
    home.appendChild(el(marqueeHTML()));
    root.appendChild(home);
    var mid = el(midHTML());
    root.appendChild(mid);
    root.appendChild(el(tailHTML(true)));
    var hd = home.querySelector('.cb-header'), bg = home.querySelector('.cb-burger');
    if (bg) bg.addEventListener('click', function () { var o = hd.classList.toggle('is-open'); bg.setAttribute('aria-expanded', String(o)); });
    bindFilters(mid); loadData(mid); bindNotices(mid, NOTICE); bindReveal(root);
  }

  /* ---------- oopy 모드 ---------- */
  function pathAllowed() {
    var p = location.pathname.replace(/\/+$/, '') || '/';
    return ALLOW.some(function (a) { a = a.replace(/\/+$/, '') || '/'; return a === p || (a !== '/' && p.indexOf(a) === 0); });
  }
  function removeInjected() {
    ['cbnu-home', 'cbnu-home-mid', 'cbnu-home-tail'].forEach(function (id) { var n = document.getElementById(id); if (n && n.parentNode) n.parentNode.removeChild(n); });
    document.documentElement.classList.remove('cbnu-oopy'); document.documentElement.classList.remove('cbnu-hide-body');
  }
  // React 하이드레이션이 끝났는지: DOM 노드에 __reactFiber$… 키가 붙으면 끝난 것(먼저 넣으면 #418 불일치)
  function hydrated(node) {
    if (!node) return false;
    var ks = Object.keys(node);
    for (var i = 0; i < ks.length; i++) if (ks[i].indexOf('__reactFiber') === 0 || ks[i].indexOf('__reactInternalInstance') === 0) return true;
    return false;
  }
  // 검색 AI용 공고 목록 구조화 데이터(ItemList). 사이트맵 규칙과 같게 자사 페이지·오늘 이전 날짜만 싣는다.
  function noticeLD(items) {
    if (document.getElementById('cbnu-notice-ld')) return;
    var today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    var list = (items || []).filter(function (it) {
      return it.href && it.href.indexOf('https://www.cbnuholdings.com/') === 0 && it.href !== 'https://www.cbnuholdings.com/' && (!it.date || it.date <= today);
    });
    if (!list.length) return;
    var s = document.createElement('script');
    s.type = 'application/ld+json'; s.id = 'cbnu-notice-ld';
    s.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'ItemList', name: '충북대학교기술지주 공지·사업공고',
      itemListElement: list.slice(0, 20).map(function (it, i) { return { '@type': 'ListItem', position: i + 1, url: it.href, name: it.title }; })
    });
    document.head.appendChild(s);
  }
  var FORCE_AFTER = 40; // 300ms × 40 = 12초 넘게 하이드레이션 신호가 없으면 그냥 넣는다
  function injectOopy(force) {
    if (document.getElementById('cbnu-home')) return true;
    var scroller = document.querySelector('.notion-scroller');
    var content = document.querySelector('.notion-page-content');
    if (!scroller || !content) return false;
    if (!force && !hydrated(content) && !hydrated(scroller)) return false;
    var col = scroller.firstElementChild || scroller;
    document.documentElement.classList.add('cbnu-oopy');
    NOTICE = parseNotionNotice(content);
    NOTICE.items = mergeNotices(NOTICE.items, dbNotices());
    noticeLD(NOTICE.items);
    // 공지를 읽었으면 노션 본문은 데이터 원천으로만 쓰고 화면에서는 숨긴다(레이어가 못 뜨면 본문이 그대로 보이는 안전망 유지)
    if (NOTICE.items.length) document.documentElement.classList.add('cbnu-hide-body'); else document.documentElement.classList.remove('cbnu-hide-body');
    var home = el('<div id="cbnu-home"></div>');
    home.appendChild(el(heroHTML()));
    home.appendChild(el(marqueeHTML()));
    col.insertBefore(home, col.firstChild);
    // 노션 본문(인사말 탭·NOTICE) 바로 아래에 성장지원 서비스 → 자회사 → 문의·푸터
    var mid = el(midHTML());
    var tail = el(tailHTML(true));
    if (content.parentNode) {
      content.parentNode.insertBefore(mid, content.nextSibling);
      content.parentNode.insertBefore(tail, mid.nextSibling);
    }
    bindFilters(mid); loadData(mid); bindNotices(mid, NOTICE); bindReveal(document.body);
    return true;
  }
  // 2026-12-17 민부장 지시: 폐지 서비스(CBNU-KNOW) 링크를 oopy 상단·모바일 메뉴에서 숨김.
  // oopy 콘솔에서 메뉴를 지우면 이 함수는 할 일이 없어진다(남겨 둬도 무해).
  var RETIRED = ['know.cbnuholdings.com'];
  function hideRetired() {
    RETIRED.forEach(function (host) {
      var links = document.querySelectorAll('a[href*="' + host + '"]');
      for (var i = 0; i < links.length; i++) {
        var a = links[i], p = a.parentNode;
        if (p && p.tagName === 'DIV' && p.children.length === 1) p.parentNode.removeChild(p);
        else if (p) p.removeChild(a);
      }
    });
  }
  function runOopy() {
    var tries = 0;
    var tick = function () {
      hideRetired();
      if (!pathAllowed()) { removeInjected(); return; }
      tries++;
      injectOopy(tries > FORCE_AFTER);
    };
    tick();
    setInterval(tick, 300);
    // Next.js 라우터 이벤트(있으면) — SPA 페이지 전환 후 재판정
    try {
      if (window.next && window.next.router && window.next.router.events) {
        window.next.router.events.on('routeChangeComplete', function () { setTimeout(tick, 80); });
      }
    } catch (e) {}
    // SPA 라우팅 감지: history 패치 + popstate
    ['pushState', 'replaceState'].forEach(function (m) {
      var orig = history[m]; if (!orig) return;
      history[m] = function () { var r = orig.apply(this, arguments); setTimeout(tick, 50); return r; };
    });
    window.addEventListener('popstate', function () { setTimeout(tick, 50); });
    // oopy가 페이지를 다시 그리면(삽입물이 사라지면) 다시 넣는다
    if (typeof MutationObserver === 'function') {
      var mo = new MutationObserver(function () { if (pathAllowed() && !document.getElementById('cbnu-home')) injectOopy(tries > FORCE_AFTER); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (STANDALONE) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountStandalone); else mountStandalone();
  } else {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runOopy); else runOopy();
  }
})();
