/* ============================================================
   CBNU Tech Holdings — 구성원 입구(/admin) 화면 레이어 (순수 JS, 의존성 0)
   - 시스템 목록은 아래 GROUPS 가 정본이다. 노션 본문의 링크를 읽지 않는다.
   - 비밀번호 확인은 oopy 가 한다. 이 파일은 입력값을 읽거나 보내지 않는다.
   - 🔴 이 파일은 공개 저장소에 있다. 기업명·접속코드·계정을 적지 않는다.
     자료 보호는 각 시스템의 로그인이 맡는다.
   - 화면이 못 뜨면 노션 본문이 그대로 보인다.
   ============================================================ */
(function () {
  'use strict';
  if (window.__CBNU_ADMIN_LOADED__) return;
  window.__CBNU_ADMIN_LOADED__ = true;

  // soon: 아직 열리지 않은 시스템. 주소가 열리면 soon 줄만 지운다.
  var GROUPS = [
    { title: '업무 관리', items: [
      { name: '업무플래너', note: '사업별 업무와 일정, 성과를 관리하고 보고서를 만듭니다.', who: '지정된 구글 계정으로 로그인', href: 'https://plan.cbnuholdings.com/' }
    ] },
    { title: '투자·가치평가', items: [
      { name: '투자심사 보고서 시스템', note: '기업 자료를 읽고 평가방법과 비중을 정해 투자심의검토보고서를 만듭니다.', who: '발급받은 계정으로 로그인', href: 'https://invest.cbnuholdings.com/', soon: '서버 준비 중입니다. 열리면 여기서 바로 들어갑니다.' },
      { name: '비상장주식 가치평가', note: '상속세 및 증여세법의 보충적 평가로 1주당 가액을 계산합니다.', who: '비밀번호로 로그인', href: 'https://stock-value.cbnuholdings.com/' }
    ] },
    { title: '기술사업화', items: [
      { name: 'C-TOM 운영 콘솔', note: '보유 특허의 활용 가능성을 검토하고 결과를 관리합니다.', who: '관리자 구글 계정으로 로그인', href: 'https://ctom.cbnuholdings.com/admin' },
      { name: 'C-TOM 안내 페이지', note: '연구자에게 보내는 특허 활용성 검토 안내입니다.', who: '로그인 없음', href: 'https://ctom.cbnuholdings.com/' }
    ] }
  ];

  var root = document.documentElement, ID = 'cbnu-admin';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function item(x) {
    var body = '<span class="ad-txt"><b>' + esc(x.name) + '</b><span>' + esc(x.soon || x.note) + '</span><small>' + esc(x.soon ? '준비 중' : x.who) + '</small></span>';
    if (x.soon) return '<li><div class="ad-item is-soon">' + body + '</div></li>';
    return '<li><a class="ad-item" href="' + esc(x.href) + '" target="_blank" rel="noopener">' + body +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg><span class="ad-sr">새 창</span></a></li>';
  }
  function html(open) {
    return '<header class="ad-hero"><div class="ad-wrap"><h1>구성원 업무 시스템</h1><p>' +
      (open ? '업무에 맞는 시스템을 고르십시오. 시스템마다 따로 로그인합니다.' : '충북대학교기술지주 구성원이 쓰는 화면입니다.') + '</p></div></header>' +
      (open ? '<main class="ad-wrap ad-main">' + GROUPS.map(function (g, i) {
        return '<section aria-labelledby="ad-g' + i + '"><h2 id="ad-g' + i + '">' + esc(g.title) + '</h2><ul>' + g.items.map(item).join('') + '</ul></section>';
      }).join('') + '<p class="ad-foot">계정이 없거나 로그인이 안 되면 담당자에게 요청하십시오. <a href="https://www.cbnuholdings.com/">홈페이지로 돌아가기</a></p></main>' : '');
  }
  function clear() {
    var n = document.getElementById(ID); if (n) n.remove();
    root.classList.remove('cbnu-admin-open', 'cbnu-admin-locked');
  }
  // React 가 화면을 다 그린 뒤에만 넣는다(먼저 넣으면 oopy 화면과 어긋난다)
  function ready(n) { return !!n && Object.keys(n).some(function (k) { return k.indexOf('__react') === 0; }); }
  var tries = 0;
  function tick() {
    if (location.pathname.replace(/\/+$/, '') !== '/admin') { tries = 0; return clear(); }
    var sc = document.querySelector('.notion-scroller'); if (!sc) return clear();
    var open = !!sc.querySelector('.notion-page-content'), form = !open && sc.querySelector('form input');
    if (!open && !form) return clear();
    if (!ready(open ? sc.querySelector('.notion-page-content') : form) && ++tries < 40) return;
    var old = document.getElementById(ID), mode = open ? 'open' : 'locked';
    if (old && old.getAttribute('data-mode') === mode && old.parentNode === sc) return;
    clear();
    var n = document.createElement('div'); n.id = ID; n.setAttribute('data-mode', mode); n.innerHTML = html(open);
    sc.insertBefore(n, sc.firstChild);
    if (n.getClientRects().length) root.classList.add('cbnu-admin-' + mode); else n.remove();
  }
  function safe() { try { tick(); } catch (e) { clear(); } }
  function run() { safe(); setInterval(safe, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
