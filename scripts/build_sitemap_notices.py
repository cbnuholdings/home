#!/usr/bin/env python3
"""data/notices.json → sitemap-notices.xml (보조 사이트맵).

oopy 자동 sitemap.xml 은 클린 URL 페이지만 싣고, 홈페이지 DB에서 자동 게시되는 공고(UUID 주소)는 빠진다.
그 공고들을 구글 서치콘솔에 알리기 위해 Pages 에 보조 사이트맵을 둔다(설계정본 검색AI노출 v0 Q3).
규칙: www.cbnuholdings.com 의 페이지만 · 게시일 > 오늘(KST) 은 제외 · lastmod = 게시일 · 같은 URL 은 한 번.
      UUID 주소가 클린 URL 로 301 되면 최종 주소를 쓰고, 그 주소가 oopy sitemap.xml 에 이미 있으면 뺀다(중복·리다이렉트 URL 제출 방지).
안전: 대상 0건이면 기존 파일을 덮지 않는다.
"""
import datetime, json, os, re, sys, urllib.request
from xml.sax.saxutils import escape

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = os.path.join(ROOT, "data", "notices.json")
OUT = os.path.join(ROOT, "sitemap-notices.xml")
SITE = "https://www.cbnuholdings.com/"


UA = {"User-Agent": "cbnu-home-sync/1.0"}


def final_url(url):
    """리다이렉트를 따라간 최종 주소. 실패하면 원래 주소."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
            return r.geturl()
    except Exception:
        return url


def oopy_urls():
    try:
        with urllib.request.urlopen(urllib.request.Request(SITE + "sitemap.xml", headers=UA), timeout=30) as r:
            xml = r.read().decode("utf-8", "ignore")
        return {u.rstrip("/") for u in re.findall(r"<loc>([^<]+)</loc>", xml)}
    except Exception:
        return set()


def build(items, today, resolve=lambda u: u, known=frozenset()):
    seen, urls = set(), []
    for n in items:
        href, date = (n.get("href") or "").strip(), (n.get("date") or "").strip()
        if not href.startswith(SITE) or href.rstrip("/") + "/" == SITE or href in seen:
            continue
        if date and date > today:
            continue
        seen.add(href)
        href = resolve(href)
        if href.rstrip("/") in known or href in {u for u, _ in urls}:
            continue
        urls.append((href, date))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for href, date in urls:
        lm = f"<lastmod>{date}</lastmod>" if date else ""
        lines.append(f"  <url><loc>{escape(href)}</loc>{lm}</url>")
    lines.append("</urlset>")
    return urls, "\n".join(lines) + "\n"


def main():
    today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime("%Y-%m-%d")
    items = json.load(open(SRC, encoding="utf-8")).get("items", [])
    urls, xml = build(items, today, final_url, oopy_urls())
    if not urls:
        print("[ABORT] 대상 0건 — 기존 파일 유지"); return 1
    prev = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
    if prev == xml:
        print(f"[OK] 변경 없음 ({len(urls)}건)"); return 0
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(xml)
    print(f"[UPDATED] 보조 사이트맵 {len(urls)}건 → sitemap-notices.xml")
    return 0


if __name__ == "__main__":
    sys.exit(main())
