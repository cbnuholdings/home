/* 구성원 입구는 2026-12-28 https://staff.cbnuholdings.com/ 로 옮겼다. 예전 주소(/admin)로 오면 새 주소로 넘긴다. */
if (location.pathname.replace(/\/+$/, '') === '/admin') location.replace('https://staff.cbnuholdings.com/');
