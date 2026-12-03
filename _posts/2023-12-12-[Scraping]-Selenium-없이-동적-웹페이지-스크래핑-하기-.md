---
title: "[Scraping] Selenium 없이 동적 웹페이지 데이터 가져오기"
excerpt: "네이버 데이터랩의 2023년 요청 기록을 바탕으로 Selenium과 HTTP 직접 요청의 처리 경로와 실행 시간 차이를 정리한다."
nav_section: data
nav_topic: pipelines

categories:
  - Data Engineering
tags:
  - Data Engineering
  - Data
  - Scraping
  - BeautifulSoup
  - Selenium
  - Requests

permalink: /data/[Scraping]-Selenium-없이-동적-웹페이지-스크래핑-하기/

toc: true
toc_sticky: true

date: 2023-12-12
last_modified_at: 2026-12-03
---

<style>
/* tech-log-html viz kit v1 — 블로그(Minimal Mistakes) 본문 안에서만 동작하도록 모든 선택자를 .tlv 아래로 스코프한다 */
.tlv{--tlv-ink:#000;--tlv-body:#101010;--tlv-sub:#393939;--tlv-mute:#6b6b6b;--tlv-line:#e6e6e6;--tlv-line-2:#bfbfbf;--tlv-soft:#f8f8f8;--tlv-accent:#ff6c02;--tlv-accent-2:#ff984e;--tlv-accent-line:rgba(255,108,2,.3);--tlv-accent-bg:rgba(255,108,2,.07);--tlv-accent-text:#c24e00;--tlv-good:#1a7f37;--tlv-good-bg:rgba(26,127,55,.08);--tlv-bad:#c0272d;--tlv-bad-bg:rgba(192,39,45,.07);--tlv-mono:"Fira Mono",Pretendard,Monaco,Consolas,"Lucida Console",monospace;display:block;margin:1.75em 0;color:var(--tlv-body);line-height:1.6}
figure.tlv{display:block;padding:0}
.tlv *,.tlv *::before,.tlv *::after{box-sizing:border-box}
.tlv p{margin:.4em 0;font-size:.9em}
.tlv ul,.tlv ol{margin:0;padding:0;list-style:none}
.tlv li{margin:0}
.tlv button{font:inherit;cursor:pointer}
.tlv button:focus-visible{outline:2px solid var(--tlv-accent);outline-offset:2px}
.tlv div.highlighter-rouge{margin:0}
.tlv-cap{display:block;margin-top:.7em;font-size:.78em;line-height:1.5;color:var(--tlv-sub)}
.tlv-cap b{color:var(--tlv-ink);font-weight:600;margin-right:.35em}
.tlv-box{border:1px solid var(--tlv-line);border-radius:4px;padding:1em 1.1em}
/* SVG */
.tlv-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
.tlv-svg{display:block;width:100%;height:auto;color:var(--tlv-body);font-family:inherit;overflow:visible}
.tlv-scroll>.tlv-svg{min-width:var(--tlv-min,560px)}
.tlv-svg .t{font-size:13px;font-weight:600;fill:var(--tlv-ink)}
.tlv-svg .s{font-size:11.5px;fill:var(--tlv-sub)}
.tlv-svg .l{font-size:11px;font-family:var(--tlv-mono);fill:var(--tlv-mute)}
.tlv-svg .box{fill:#fff;stroke:var(--tlv-line-2);stroke-width:1}
.tlv-svg .soft{fill:var(--tlv-soft);stroke:var(--tlv-line);stroke-width:1}
.tlv-svg .accent{fill:var(--tlv-accent-bg);stroke:var(--tlv-accent);stroke-width:1.2}
.tlv-svg .good{fill:var(--tlv-good-bg);stroke:var(--tlv-good);stroke-width:1.2}
.tlv-svg .bad{fill:var(--tlv-bad-bg);stroke:var(--tlv-bad);stroke-width:1.2}
.tlv-svg .wire{fill:none;stroke:var(--tlv-mute);stroke-width:1.2}
.tlv-svg .wire-accent{fill:none;stroke:var(--tlv-accent);stroke-width:1.6}
.tlv-svg .dash{stroke-dasharray:4 3}
.tlv-svg .c-accent{fill:var(--tlv-accent-text)}
.tlv-svg .c-good{fill:var(--tlv-good)}
.tlv-svg .c-bad{fill:var(--tlv-bad)}
.tlv-svg .mk{fill:var(--tlv-mute)}
.tlv-svg .mk-accent{fill:var(--tlv-accent)}
.tlv-svg .bar{fill:var(--tlv-accent-2)}
.tlv-svg .bar-mute{fill:var(--tlv-line-2)}
/* chip · legend */
.tlv-chip{display:inline-block;padding:.05em .55em;border-radius:1000px;font-size:.72em;font-weight:600;line-height:1.7;background:var(--tlv-soft);color:var(--tlv-sub);border:1px solid var(--tlv-line)}
.tlv-chip.is-accent{background:var(--tlv-accent-bg);color:var(--tlv-accent-text);border-color:var(--tlv-accent-line)}
.tlv-chip.is-good{background:var(--tlv-good-bg);color:var(--tlv-good);border-color:transparent}
.tlv-chip.is-bad{background:var(--tlv-bad-bg);color:var(--tlv-bad);border-color:transparent}
.tlv-legend{display:flex;flex-wrap:wrap;gap:.3em 1.1em;font-size:.75em;color:var(--tlv-sub);margin-bottom:.6em}
.tlv-legend span::before{content:"";display:inline-block;width:.8em;height:.8em;border-radius:2px;margin-right:.4em;vertical-align:-.05em;background:var(--sw,var(--tlv-accent-2))}
/* stats */
.tlv-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px}
.tlv-stat{border:1px solid var(--tlv-line);border-radius:4px;padding:.8em .9em}
.tlv-stat .n{font-size:1.45em;font-weight:700;line-height:1.2;color:var(--tlv-ink);font-variant-numeric:tabular-nums}
.tlv-stat .n small{font-size:.55em;font-weight:600;margin-left:.15em;color:var(--tlv-sub)}
.tlv-stat .l{font-size:.75em;color:var(--tlv-sub);margin-top:.25em}
.tlv-stat .d{font-size:.72em;font-weight:600;margin-top:.2em}
.tlv-stat .d.is-good{color:var(--tlv-good)}.tlv-stat .d.is-bad{color:var(--tlv-bad)}
/* bars — 가로 막대 비교 */
.tlv-bars{display:grid;gap:.55em}
.tlv-bar-row{display:grid;grid-template-columns:minmax(0,34%) 1fr 3.6em;align-items:center;gap:.4em .8em;font-size:.8em}
.tlv-bar-row .k{color:var(--tlv-body);line-height:1.35}
.tlv-bar-row .v{text-align:right;font-variant-numeric:tabular-nums;font-weight:600;color:var(--tlv-ink)}
.tlv-track{display:grid;gap:3px}
.tlv-track i{display:block;height:9px;border-radius:2px;background:var(--tlv-accent-2);width:var(--w,0%);min-width:2px}
.tlv-track i.is-mute{background:var(--tlv-line-2)}
.tlv-track i.is-good{background:var(--tlv-good)}
.tlv-track i.is-bad{background:var(--tlv-bad)}
/* compare — 2단 전후 비교 */
.tlv-compare{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tlv-col{min-width:0;border:1px solid var(--tlv-line);border-radius:4px;overflow:hidden}
.tlv-col>.hd{display:flex;align-items:center;gap:.5em;padding:.45em .8em;border-bottom:1px solid var(--tlv-line);font-size:.78em;font-weight:600;color:var(--tlv-ink);background:#fff}
.tlv-col>.bd{padding:.6em .8em;font-size:.9em}
.tlv-col>.bd.is-code{padding:0}
.tlv-col>.bd.is-code pre.highlight{margin:0;border-radius:0}
/* flow — HTML 파이프라인 */
.tlv-flow{display:flex;align-items:stretch;gap:0}
.tlv-node{flex:1 1 0;min-width:0;border:1px solid var(--tlv-line-2);border-radius:4px;padding:.65em .75em;background:#fff}
.tlv-node .nt{font-size:.8em;font-weight:600;color:var(--tlv-ink);line-height:1.35;word-break:keep-all}
.tlv-node .ns{font-size:.7em;color:var(--tlv-sub);line-height:1.45;margin-top:.25em;word-break:keep-all}
.tlv-node code{font-size:.95em}
.tlv-node.is-accent{border-color:var(--tlv-accent);background:var(--tlv-accent-bg)}
.tlv-node.is-good{border-color:var(--tlv-good);background:var(--tlv-good-bg)}
.tlv-node.is-bad{border-color:var(--tlv-bad);background:var(--tlv-bad-bg)}
.tlv-node.is-mute{border-style:dashed;color:var(--tlv-mute)}
.tlv-arrow{flex:0 0 1.9em;display:flex;align-items:center;justify-content:center;color:var(--tlv-mute);font-size:.85em;position:relative}
.tlv-arrow::before{content:"→"}
.tlv-arrow[data-label]::after{content:attr(data-label);position:absolute;top:calc(50% + .8em);font-size:.7em;white-space:nowrap;color:var(--tlv-mute)}
/* tabs */
.tlv-tablist{display:none;flex-wrap:wrap;gap:0;border-bottom:1px solid var(--tlv-line);margin-bottom:.8em}
.tlv-tabs.is-ready>.tlv-tablist{display:flex}
.tlv-tab{background:none;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:.45em .9em;font-size:.8em;color:var(--tlv-sub);white-space:nowrap}
.tlv-tab[aria-selected="true"]{color:var(--tlv-ink);font-weight:600;border-bottom-color:var(--tlv-accent)}
.tlv-panel>.tlv-panel-title{font-size:.78em;font-weight:600;color:var(--tlv-sub);margin:.2em 0 .4em}
.tlv-tabs.is-ready .tlv-panel-title{display:none}
.tlv-tabs:not(.is-ready) .tlv-panel+.tlv-panel{margin-top:1em}
/* steps — 단계별 강조 도해 */
.tlv-steps-ctrl{display:none;align-items:center;flex-wrap:wrap;gap:.35em;margin-top:.8em}
.tlv-steps.is-ready .tlv-steps-ctrl{display:flex}
.tlv-steps.is-ready .tlv-step-list{display:none}
.tlv-step-btn{min-width:2em;height:2em;border:1px solid var(--tlv-line-2);border-radius:4px;background:#fff;font-size:.78em;color:var(--tlv-sub)}
.tlv-step-btn[aria-pressed="true"]{border-color:var(--tlv-accent);background:var(--tlv-accent-bg);color:var(--tlv-accent-text);font-weight:600}
.tlv-step-btn.is-all{padding:0 .7em}
.tlv-step-note{flex:1 1 100%;margin-top:.35em;font-size:.82em;color:var(--tlv-body);min-height:1.6em}
.tlv-step-list{counter-reset:s;margin-top:.8em !important}
.tlv-step-list li{counter-increment:s;font-size:.82em;padding-left:1.8em;position:relative;margin:.25em 0}
.tlv-step-list li::before{content:counter(s);position:absolute;left:0;top:.1em;width:1.35em;height:1.35em;border-radius:50%;background:var(--tlv-accent-bg);color:var(--tlv-accent-text);font-size:.85em;font-weight:600;display:flex;align-items:center;justify-content:center}
.tlv-steps [data-steps]{transition:opacity .25s}
.tlv-steps.is-ready.is-focus [data-steps]:not(.is-on){opacity:.18}
/* timeline */
.tlv-timeline li{position:relative;padding:0 0 .9em 1.4em;border-left:1px solid var(--tlv-line-2);margin-left:.35em}
.tlv-timeline li:last-child{border-left-color:transparent;padding-bottom:0}
.tlv-timeline li::before{content:"";position:absolute;left:-.36em;top:.45em;width:.7em;height:.7em;border-radius:50%;background:#fff;border:2px solid var(--tlv-line-2)}
.tlv-timeline li.is-accent::before{border-color:var(--tlv-accent);background:var(--tlv-accent)}
.tlv-timeline li.is-bad::before{border-color:var(--tlv-bad)}
.tlv-timeline li.is-good::before{border-color:var(--tlv-good)}
.tlv-timeline .when{display:block;font-size:.72em;font-family:var(--tlv-mono);color:var(--tlv-mute)}
.tlv-timeline .what{display:block;font-size:.86em;line-height:1.55}
/* term — 터미널 로그 */
.tlv.tlv-term{border-radius:4px;overflow:hidden;background:#1d1f21;color:#e6e6e6;font-family:var(--tlv-mono);font-size:.76em;line-height:1.65}
.tlv-term .bar{display:flex;align-items:center;gap:6px;padding:.5em .8em;background:#2a2c2f;color:#9a9a9a;font-size:.9em}
.tlv-term .bar i{width:10px;height:10px;border-radius:50%;background:#ff5f57}
.tlv-term .bar i:nth-child(2){background:#febc2e}.tlv-term .bar i:nth-child(3){background:#28c840;margin-right:.5em}
.tlv-term .body{padding:.8em 1em;overflow-x:auto;white-space:pre}
.tlv-term .ln{display:block;min-height:1.65em}
.tlv-term .ln.is-ok{color:#7ee2a0}.tlv-term .ln.is-err{color:#ff8b8b}.tlv-term .ln.is-dim{color:#8a8a8a}
.tlv-term .p{color:#ff984e}
.tlv-term.is-playing .ln{visibility:hidden}.tlv-term.is-playing .ln.is-shown{visibility:visible}
/* mobile */
@media (max-width:600px){
.tlv-compare{grid-template-columns:1fr}
.tlv-flow{flex-direction:column}
.tlv-arrow{flex-basis:1.6em}
.tlv-arrow::before{content:"↓"}
.tlv-arrow[data-label]::after{top:auto;left:calc(50% + 1em)}
.tlv-bar-row{grid-template-columns:1fr 3.4em}
.tlv-bar-row .k{grid-column:1/-1}
}
@media (prefers-reduced-motion:reduce){.tlv *{transition:none !important;animation:none !important}}
</style>

<style>
.tlv .tlv-scroll-hint{display:none}
@media(max-width:650px){.tlv .tlv-scroll-hint{display:block;font-size:.75em;color:var(--tlv-sub);margin:0 0 .55em}}
</style>

## 1. 초기 HTML과 브라우저 렌더링

서버가 처음 반환하는 HTML과 브라우저가 JavaScript를 실행한 뒤의 화면은 다를 수 있다. `requests`는 HTTP 응답을 받지만 JavaScript를 실행해 화면을 만들지는 않는다.

서버가 요청마다 HTML을 만들어 반환하는 페이지도 있고 초기 HTML을 받은 뒤 브라우저가 별도 요청으로 데이터를 가져오는 페이지도 있다. 동적 페이지라는 이유만으로 필요한 데이터가 HTML에 없다고 판단할 수는 없다. 사이트 규모보다 실제 응답에 원하는 데이터가 있는지를 먼저 확인해야 한다.

---

## 2. 데이터 위치와 수집 방식

이전에 Selenium을 requests와 BeautifulSoup으로 바꿔 스크래핑 시간을 줄였다는 글을 본 적이 있다. 도구를 바꾸기 전에 확인할 것은 필요한 데이터가 어디에 있는지이다.

처음 받은 HTML에 데이터가 있다면 `requests`와 BeautifulSoup으로 처리할 수 있다. HTML에 없다면 개발자 도구의 Network 탭에서 별도로 데이터를 가져오는 요청이 있는지 살펴본다. 그 응답을 직접 받을 수 있다면 JSON을 처리하는 방식도 가능하다. 브라우저 실행이나 사용자 조작이 꼭 필요한 경우에는 Selenium 같은 도구를 사용한다.

<figure class="tlv" id="tlv-2-data-path">
<p class="tlv-scroll-hint" aria-hidden="true">그림을 좌우로 스크롤할 수 있다.</p>
<div class="tlv-scroll" style="--tlv-min:560px" tabindex="0" role="region" aria-label="초기 HTML 확인에서 HTML 파싱, JSON 처리 또는 브라우저 자동화로 분기">
<svg class="tlv-svg" viewBox="0 0 630 240" role="img" aria-label="초기 HTML 확인에서 HTML 파싱, JSON 처리 또는 브라우저 자동화로 분기">
<defs><marker id="tlv-2-data-path-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-2-data-path-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
<path class="wire" d="M162 46 H461" marker-end="url(#tlv-2-data-path-arrow)"/>
<path class="wire-accent" d="M162 70 H182 V143 H200" marker-end="url(#tlv-2-data-path-arrow-a)"/>
<path class="wire-accent" d="M381 132 H461" marker-end="url(#tlv-2-data-path-arrow-a)"/>
<path class="wire" d="M381 153 H411 V211 H461" marker-end="url(#tlv-2-data-path-arrow)"/>
<rect class="box" x="4" y="31" width="158" height="53" rx="4"/><text class="t" x="16" y="53">초기 HTML 확인</text><text class="s" x="16" y="72">응답에 필요한 데이터</text>
<rect class="accent" x="203" y="117" width="178" height="53" rx="4"/><text class="t" x="215" y="139">Fetch/XHR 확인</text><text class="s" x="215" y="158">응답에 필요한 데이터</text>
<rect class="box" x="464" y="15" width="162" height="53" rx="4"/><text class="t" x="476" y="37">HTML 파싱</text><text class="s" x="476" y="56">requests + BeautifulSoup</text>
<rect class="accent" x="464" y="101" width="162" height="53" rx="4"/><text class="t" x="476" y="123">응답 직접 처리</text><text class="s" x="476" y="142">requests로 JSON 처리</text>
<rect class="box" x="464" y="185" width="162" height="53" rx="4"/><text class="t" x="476" y="207">브라우저 자동화</text><text class="s" x="476" y="226">화면 조작과 결과 대기</text>
<text class="l" x="264" y="38">HTML에 포함</text>
<text class="l" x="191" y="93">HTML에 없음</text>
<text class="l" x="393" y="124">직접 가능</text>
<text class="l" x="421" y="202">조작 필요</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 데이터가 초기 HTML에 있는지와 별도 응답을 직접 받을 수 있는지에 따라 수집 경로를 정한다.</figcaption>
</figure>

---

## 3. Selenium 조회 기록

당시 프로젝트에서 네이버 데이터랩의 날짜별 인기 검색어 20개가 필요했다. 원하는 데이터를 공개 API에서 찾지 못해 화면에서 조건을 선택하고 조회한 뒤 결과를 가져오는 방식으로 구현했다.

아래 URL과 CSS 선택자, 결과와 실행 시간은 2023년 실습 기록이다. 현재 사이트에서 다시 동작을 확인한 예제는 아니므로 사용하기 전에는 사이트 구조와 수집 허용 범위를 확인해야 한다.

당시 JavaScript를 비활성화했을 때 드롭다운과 체크박스가 동작하지 않았다. 이후 Network 탭에서 조회할 때 전송되는 데이터 요청을 확인했다.

Selenium에서는 조건을 선택하고 조회 버튼을 누른 뒤 결과 요소가 나타날 때까지 기다린다. 작업이 끝나거나 오류가 나면 `finally`에서 브라우저를 종료한다.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service

def extract_naver_fashion_keyword():
    driver_path = '/path/to/web-driver/chromedriver'
    service = Service(executable_path=driver_path)
    options = webdriver.ChromeOptions()
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument('--headless')
    options.add_argument('--window-size=1920,1080')
    options.add_argument("--disable-gpu")
    options.add_argument("--lang=ko-KR")
    options.add_argument("--incognito")
    driver = webdriver.Chrome(service=service, options=options)
    try:
        naver_shopping_insight_url = 'https://datalab.naver.com/shoppingInsight/sCategory.naver'
        driver.get(naver_shopping_insight_url)
        wait = WebDriverWait(driver, 10)

        click_target1 = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > div > div:nth-child(1) > div > div:nth-child(2) > span"))
        )
        click_target1.click()

        click_target2 = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "a[data-cid='50000167']"))
        )
        click_target2.click()

        click_target3 = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > div > div:nth-child(2) > div.set_period_target > span:nth-child(1) > div:nth-child(2) > span"))
        )
        click_target3.click()

        click_target4 = wait.until(
            EC.presence_of_all_elements_located((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > div > div:nth-child(2) > div.set_period_target > span:nth-child(1) > div:nth-child(2) > ul > li"))
        )[-1]
        click_target4.click()

        click_target5 = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > div > div:nth-child(4) > div > div > span:nth-child(2)"))
        )
        click_target5.click()

        click_target6 = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > div > div:nth-child(5) > div > div > span:nth-child(3)"))
        )
        click_target6.click()

        click_target7 = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > div > div:nth-child(5) > div > div > span:nth-child(4)"))
        )
        click_target7.click()

        search_button = wait.until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, "#content > div.section_instie_area.space_top > div > div.section.insite_inquiry > div > a"))
        )
        search_button.click()

        keyword_element = wait.until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, "ul[class='rank_top1000_list']"))
        )
        keyword_text = keyword_element.text
        keywords = keyword_text.split('\n')[1::2]

        return keywords
    finally:
        driver.quit()
```

`driver_path`는 설치한 ChromeDriver 경로로 바꾼다. Selenium Manager에 드라이버 관리를 맡기는 환경이라면 `webdriver.Chrome(options=options)`로 생성할 수 있다. 조회 전에도 목록이 보이는 화면에서는 가시성 조건만으로 결과 갱신을 확인하기 어렵다. 그런 경우 적용된 조건이나 응답 완료를 기준으로 기다려야 한다.

---

## 4. 데이터 요청과 JSON 응답

개발자 도구의 Network 탭을 열고 조회 버튼을 눌렀다. Fetch/XHR 가운데 조회 날짜와 카테고리를 담은 요청을 찾아 URL, 메서드, 폼 필드, 응답을 확인했다.

조회 버튼을 누르자 여러 요청이 발생했다. 아래 POST 응답의 `ranks`에서 키워드 목록을 확인했다. 응답은 앞 3개 항목만 발췌했다.

```text
Request URL : https://datalab.naver.com/shoppingInsight/getCategoryKeywordRank.naver
Request Method : POST
Payload :
{
    "cid": "50000167",
    "timeUnit": "date",
    "startDate": "2023-12-18",
    "endDate": "2023-12-18",
    "age": "20,30",
    "gender": "f",
    "device": "",
    "page": 1,
    "count": 20
}

Response :
{
  "message": null,
  "statusCode": 200,
  "returnCode": 0,
  "date": "",
  "datetime": "",
  "range": "2023.12.18. ~ 2023.12.18.",
  "ranks": [
    {"rank": 1, "keyword": "롱패딩", "linkId": "롱패딩"},
    {"rank": 2, "keyword": "여성롱패딩", "linkId": "여성롱패딩"},
    {"rank": 3, "keyword": "여자롱패딩", "linkId": "여자롱패딩"}
  ]
}

```

같은 파라미터로 요청하면 HTML을 파싱하지 않고 JSON에서 키워드를 꺼낼 수 있다. 다만 개발자 도구에서 찾은 내부 요청은 공개 API와 다르다. 주소와 인증, 파라미터, 응답 구조가 바뀔 수 있으므로 제공자의 수집 정책과 호출 제한을 확인하고 허용된 범위에서 사용한다.

```python
import requests
from datetime import datetime, timedelta

def extract_naver_fashion_keyword2():
    datalab_url = "https://datalab.naver.com/shoppingInsight/getCategoryKeywordRank.naver"
    yesterday = datetime.now() - timedelta(days=1)
    std_date = yesterday.strftime("%Y-%m-%d")
    payload = {
        "cid": "50000167",
        "timeUnit": "date",
        "startDate": std_date,
        "endDate": std_date,
        "age": "20,30",
        "gender": "f",
        "device": "",
        "page": 1,
        "count": 20,
    }
    headers = {
      'Referer': 'https://datalab.naver.com/shoppingInsight/sCategory.naver',
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      'Content-Type': 'application/x-www-form-urlencoded'
    }
    response = requests.post(datalab_url, headers=headers, data=payload, timeout=(5, 15))
    response.raise_for_status()
    data = response.json()
    keywords = [item['keyword'] for item in data['ranks']]
    return keywords

```

`data=payload`는 값을 폼 형식으로 보낸다. 개발자 도구에서 확인한 요청이 JSON 형식이라면 `json=payload`처럼 실제 전송 형식에 맞춰야 한다. 두 방식을 무조건 바꿔 쓸 수는 없다.

`raise_for_status()`는 HTTP 오류 상태를 확인하고 `response.json()`은 응답 본문을 JSON으로 읽는다. HTTP 200이더라도 서비스가 오류 내용을 본문에 넣어 보낼 수 있으므로 필요한 `ranks` 필드가 있는지도 확인해야 한다. `timeout=(5, 15)`는 연결 대기와 읽기 대기의 제한이며 전체 작업 시간을 20초로 제한한다는 뜻은 아니다.

---

## 5. 실행 시간 비교

2023년 실행 기록에는 두 방식의 결과로 각각 20개 키워드가 같은 순서로 남아 있다. 두 실행 시간을 같은 축에 표시했다. Selenium 측정에는 브라우저 구동과 화면 조작이 들어 있다. 여러 번 반복한 벤치마크 결과는 아니다.

<style>
#tlv-5-elapsed .tlv-bar-row{grid-template-columns:minmax(0,26%) minmax(0,1fr) 7em}
@media(max-width:600px){#tlv-5-elapsed .tlv-bar-row{grid-template-columns:minmax(0,1fr) 7em}}
</style>

<figure class="tlv" id="tlv-5-elapsed">
<div class="tlv-bars">
<div class="tlv-bar-row"><span class="k">Selenium</span><span class="tlv-track" aria-hidden="true"><i class="is-mute" style="--w:100.0%"></i></span><span class="v">1.806942초</span></div>
<div class="tlv-bar-row"><span class="k">requests</span><span class="tlv-track" aria-hidden="true"><i style="--w:2.7%"></i></span><span class="v">0.048473초</span></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 당시 실행 기록에서 HTTP 직접 요청에 걸린 시간은 Selenium 방식의 약 2.7%였다.</figcaption>
</figure>

다시 비교할 때는 조회 날짜와 카테고리, 성별과 연령 조건을 먼저 맞춰야 한다. 예제의 직접 요청은 실행 시점의 어제를 사용한다. 위에서 발췌한 12월 18일 응답은 별도로 캡처한 요청 기록이다.

---

## 6. 정리

당시에는 필요한 데이터 요청을 직접 호출해 브라우저 실행과 화면 조작을 생략할 수 있었다. 관측한 시간 차이에는 이 실행 범위의 차이도 포함된다. 페이지 내부 요청에 의존하는 코드는 주소나 응답 형식이 바뀌면 수정이 필요하다.

Selenium을 쓸 때는 선택자와 대기 조건을 관리해야 한다. 드라이버는 Selenium 4.6부터 포함된 Selenium Manager를 이용해 관리할 수도 있다. 드라이버 설치와 페이지 요소 대기는 별개이므로 요소 대기 타임아웃이 나면 선택자와 로딩 상태를 확인한다.

스크래핑은 무조건 빠른 것이 좋은 것은 아니다. 짧은 시간에 요청을 몰아 보내면 상대 서버에 부하를 주거나 차단될 수 있다. 불필요한 재요청을 줄이고 사이트의 정책과 호출 제한에 맞춰 수집하는 것이 먼저다.

**참고 자료**

- [MDN: 클라이언트와 서버의 요청·응답](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview)
- [Requests: 응답 확인과 타임아웃](https://requests.readthedocs.io/en/latest/user/quickstart/)
- [Selenium Manager](https://www.selenium.dev/documentation/selenium_manager/)
