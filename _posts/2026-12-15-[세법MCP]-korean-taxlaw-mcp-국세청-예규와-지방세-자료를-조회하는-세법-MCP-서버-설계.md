---
title: "[세법MCP] korean-taxlaw-mcp: 국세청 예규와 지방세 자료를 조회하는 세법 MCP 서버 설계"
excerpt: "국세법령정보시스템과 지방세 법령정보시스템을 직접 조회하는 세법 MCP 서버 korean-taxlaw-mcp의 문서번호 정확 조회, 세법해석정비 대조, 인용 검증, 도구 설계와 측정 결과를 정리한다."
nav_section: projects
nav_topic: tax-mcp

categories:
  - Project
tags:
  - 세법MCP
  - Dev
  - MCP
  - 국세청 예규
  - 지방세
  - 국세법령정보시스템

permalink: /dev/korean-taxlaw-mcp-design/

toc: true
toc_sticky: true

date: 2026-12-15
last_modified_at: 2026-12-15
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

## 1. 배경

LLM에게 세법 질문을 하면 답변에 국세청 예규나 조세심판원 결정의 문서번호가 근거로 붙는다. 예규는 `서면-2026-법규재산-0119`, 심판례는 `조심-2025-서-2155`처럼 정해진 모양이 있어서 모델이 모양에 맞는 번호를 만들어 내기 쉽다. 번호의 모양만으로는 그 문서가 실제로 있는지, 인용에 적힌 회신일이 맞는지, 지금도 유지되는 해석인지 알 수 없다.

확인하려면 원문이 있는 시스템을 조회해야 한다. 법령 조문은 법제처가 국가법령정보센터로 제공하고 2026년 11월부터는 법제처 공식 MCP로도 조회할 수 있다. 국세청 예규는 사정이 다르다. 법제처 오픈 API 활용가이드를 보면 관세청 법령해석은 목록과 본문 조회를 모두 제공하지만 국세청 법령해석은 목록 조회만 있다. 법제처 일련번호와 국세청 문서번호의 체계가 달라 번호로 문서를 특정하기도 어렵다. 지방세 유권해석과 결정례는 한국지방세연구원이 운영하는 지방세 법령정보시스템에 따로 실려 있다.

[korean-taxlaw-mcp](https://github.com/zisu17/korean-taxlaw-mcp)는 국세법령정보시스템과 지방세 법령정보시스템을 직접 조회하는 세법 MCP 서버다. 국세청 예규와 판례·결정례, 기본통칙과 세법집행기준, 지방세 유권해석을 검색하고 원문을 가져온다. 국세청 MCP와 지방세 MCP를 따로 두지 않고 한 서버에서 두 원천을 다룬다. 설계하면서 기준으로 둔 문제는 세 가지다.

- 원천 검색은 부분일치 결과를 함께 돌려준다. 첫 건을 정답으로 넘기면 번호가 비슷한 다른 문서가 근거가 된다.
- 국세청이 세법해석정비로 삭제한 예규는 검색에서 빠지지만 문서는 남아 있다. 본문만 읽으면 폐기된 해석을 현행 근거로 쓰게 된다.
- 원천 서버가 오류를 내거나 점검 중일 때 결과가 비었다고 답하면 실재하는 문서가 없는 문서가 된다.

이 글은 2026년 12월 15일 기준 저장소의 구현과 측정 결과를 정리한 것이다. 응답 구조를 줄인 과정은 [응답 구조를 정리해 토큰 사용량 줄이기](/dev/mcp-response-token-optimization/)에, 원격 배포 구성은 [한국 세법 자료 통합 MCP 원격 공개 배포](/dev/mcp-remote-deploy/)에 따로 적었다.

---

## 2. 국세법령정보시스템과 지방세 법령정보시스템의 조회 방식

### 2.1 국세법령정보시스템

국세법령정보시스템의 화면은 데이터를 직접 담지 않는다. 모든 화면이 하나의 엔드포인트에 액션 ID와 JSON 파라미터를 보내고 JSON을 받는다.

```text
POST https://taxlaw.nts.go.kr/action.do
actionId=<액션 ID>&paramData=<JSON 문자열>

응답: status, message, data.<액션 ID>
```

서버는 화면 HTML을 긁지 않고 이 액션을 직접 호출한다. 검색, 상세, 기본통칙, 집행기준 목차, 고시·훈령, 서식, 세법해석정비 목록이 각각 다른 액션 ID를 쓴다. HTML로 파싱하는 것은 HWP를 변환해 만든 문서 본문뿐이다. 세션, 로그인, 인증키 없이 열리는 공개 조회 액션만 사용한다.

응답 상태가 `SUCCESS`여도 결과를 그대로 믿기 어려운 경우가 있었다. 조사하면서 확인한 것 중 구현에 영향을 준 항목이다.

| 증상 | 원인 |
|---|---|
| 검색 0건인데 상태는 `SUCCESS` | 정렬 필드가 무효이거나 해석례와 결정례 컬렉션을 한 요청에 섞음 |
| 고시·훈령 목록 0건 | 사이트가 초기화 때 넣는 세목 값 `All`을 빼고 요청 |
| 실재하는 사건번호가 0건 | 일련번호를 0으로 채운 표기. `조심2025서02155`는 0건, `조심-2025-서-2155`는 1건 |
| 실재하는 예규가 0건 | 세법해석정비로 삭제돼 검색 색인에서 빠짐 |
| 2쪽이 1쪽과 같음 | `startCount`를 오프셋으로 계산. 국세청에서는 쪽 번호다 |
| 200 응답인데 JSON이 아님 | 점검·차단 화면(HTML) |

### 2.2 지방세 법령정보시스템

지방세 법령정보시스템은 구조가 다르다. 검색 조건을 목록 화면에 form으로 보내면 서버가 렌더링한 HTML이 돌아온다. HTML 파싱을 피할 수 없어서 파서를 한 모듈에 모았다. 이름이 같은 파라미터도 뜻이 다르다. `startCount`는 국세청에서는 쪽 번호지만 지방세 법령정보시스템에서는 0, 10, 20으로 늘어나는 오프셋이다. 법원 판례는 화면 식별자(`menuNo`, `upperMenuId`)가 없으면 HTTP 500을 내고, 자치단체 질의회신은 다른 자료와 달리 GET 요청에 별도 파라미터를 쓴다.

문서번호 검색도 정확 일치가 아니다. 일련번호 `924`를 넣으면 `부동산세제과-924`, `지방세운영-4924`, `지방세정팀-2924`가 함께 온다. 부서명을 같이 넣으면 0건이 된다. 4장의 일치 판정은 이 동작을 전제로 만들었다.

### 2.3 요청 보호

두 시스템은 공개 조회 서비스다. 요청은 출처별 토큰버킷으로 분당 60회, 순간 20회까지 보낸다. `tax_research`처럼 호출 한 번이 원천 요청 여러 번으로 풀리는 도구가 있어 고정 시간창 대신 토큰버킷을 썼다. 캐시 유지 시간은 자료가 바뀌는 주기에 맞췄다. 검색 결과는 30분, 문서 본문은 24시간, 통칙·집행기준·고시·훈령과 정비 목록은 12시간, 법령 목록 같은 정적 자료는 7일이다. 같은 요청이 동시에 들어오면 원천 조회는 한 번만 한다. 429와 일시 오류는 지수 백오프로 3회까지 재시도하고 재시도도 한도에서 차감한다.

<figure class="tlv">
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 250" role="img" aria-label="korean-taxlaw-mcp는 국세법령정보시스템과 지방세 법령정보시스템을 직접 조회하고 법령 본문은 클라이언트가 법령 MCP를 호출해 확인한다">
  <defs><marker id="tlv-2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-2-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
  <rect class="soft" x="0" y="95" width="130" height="56" rx="4"/>
  <text class="t" x="14" y="118">MCP 클라이언트</text>
  <text class="s" x="14" y="136">모델이 도구 호출</text>
  <path class="wire" d="M130 123 H156" marker-end="url(#tlv-2-arrow)"/>
  <rect class="accent" x="160" y="60" width="192" height="126" rx="4"/>
  <text class="t" x="174" y="84">korean-taxlaw-mcp</text>
  <text class="l" x="174" y="103">도구 13개</text>
  <text class="s" x="174" y="126">문서번호 정규화·일치 판정</text>
  <text class="s" x="174" y="145">세법해석정비 색인</text>
  <text class="s" x="174" y="164">캐시 · 요청 한도 · 재시도</text>
  <path class="wire-accent" d="M352 100 H376 V51 H396" marker-end="url(#tlv-2-arrow-a)"/>
  <path class="wire-accent" d="M352 129 H396" marker-end="url(#tlv-2-arrow-a)"/>
  <rect class="box" x="400" y="20" width="230" height="62" rx="4"/>
  <text class="t" x="414" y="43">국세법령정보시스템</text>
  <text class="l" x="414" y="60">POST /action.do → JSON</text>
  <text class="s" x="414" y="75">예규·결정례·통칙·정비 목록</text>
  <rect class="box" x="400" y="98" width="230" height="62" rx="4"/>
  <text class="t" x="414" y="121">지방세 법령정보시스템</text>
  <text class="l" x="414" y="138">목록·상세 화면 → HTML</text>
  <text class="s" x="414" y="153">유권해석·결정례·판례</text>
  <path class="wire dash" d="M65 151 V213 H396" marker-end="url(#tlv-2-arrow)"/>
  <text class="l" x="78" y="206">followUp · alternateSource 인수로 호출</text>
  <rect class="box dash" x="400" y="186" width="230" height="54" rx="4"/>
  <text class="t" x="414" y="209">korean-law-mcp</text>
  <text class="s" x="414" y="227">법령·행정규칙·심판례</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 국세와 지방세 원천은 서버가 직접 조회하고, 법령 본문은 응답에 실린 인수로 클라이언트가 법령 MCP를 호출해 확인한다.</figcaption>
</figure>

---

## 3. 지원 자료와 도구

두 시스템이 조세 자료로 분류해 공개한 문서가 조회 대상이다.

| 구분 | 자료 | 범위 |
|---|---|---|
| 국세 | 세법해석례 | 질의회신, 사전답변, 과세기준자문, 고시서면질의 |
| 국세 | 해석례 정비 | 세법해석정비, 자주 찾는 쟁점별 사례 |
| 국세 | 불복 결정례 | 과세전적부심사, 이의신청, 심사청구, 심판청구 |
| 국세 | 판례·기타 | 법원 판례, 헌법재판소 결정, 감사원 심사청구, 납세자보호위원회 심의사례 |
| 국세 | 행정 기준 | 기본통칙, 세법집행기준, 고시·훈령과 발령 연혁 |
| 국세 | 요약 자료 | 세목별 요약표 39종(고시이자율, 세율, 가산세 등) |
| 국세 | 서식 | 법령 서식, 별표 |
| 지방세 | 유권해석 | 행정안전부, 법제처, 자치단체 질의회신 |
| 지방세 | 결정례·판례 | 조세심판원, 감사원, 헌법재판소, 법원 |
| 지방세 | 기준 자료 | 시가표준액 게시 자료의 목록과 첨부 주소 |

도구는 13개다. 자료 종류마다 도구를 두지 않고 하는 일에 따라 나눴다.

| 하는 일 | 도구 |
|---|---|
| 문서번호로 정확히 찾기 | `lookup_tax_document`, `lookup_local_tax_document` |
| 키워드·세목·기간으로 검색 | `search_tax_interpretations`, `search_tax_decisions`, `search_tax_forms`, `search_local_tax_interpretations`, `search_local_tax_decisions` |
| 문서 ID로 본문 조회 | `get_tax_document` |
| 행정 기준 검색과 조항 조회 | `search_tax_guidance`, `get_tax_guidance` |
| 여러 자료 유형을 한 번에 | `search_taxlaw`, `tax_research` |
| 인용한 번호 대조 | `verify_tax_citations` |

---

## 4. 문서번호 정확 조회

### 4.1 표기 정규화

사용자가 적는 문서번호는 사이트 표기와 다른 경우가 많다. 문서구분 라벨이 붙어 오거나(`질의회신 서면-2026-법규재산-0119`) 하이픈이 빠지고(`서면2026법규재산0119`) 전각 문자와 여러 종류의 대시가 섞인다. 문서구분별로 60건씩 표본을 뽑아 보니 국세청 문서번호의 배열은 세 가지였다.

| 배열 | 형태 | 예 |
|---|---|---|
| A | 종류-연도-분류-일련 | `서면-2026-법규재산-0119`, `조심-2025-인-4460` |
| B | 종류-기관-연도-일련 | `적부-국세청-2026-0119`, `심사-부가-2026-0018` |
| C | 기관 부서-일련 | `재정경제부 국제조세협력과-104` |

A와 B는 두 번째 마디가 네 자리 연도인지로 구분한다. 이 구분이 없으면 `적부-국세청-2026-0119`의 `국세청`을 기관 접두어로 보고 잘라 낸다.

정규화는 조회에 쓸 후보 키를 넓히는 데만 쓴다. `조심 2026중1304`, `조심2026중1304`, `조심-2026-중-1304`는 같은 조회가 되고 `조심2025서02155`는 0을 뗀 표기로도 찾는다. 응답에 싣는 문서번호는 항상 원천이 준 문자열 그대로다.

### 4.2 일치 판정

국세청 검색에 `법규재산-0119`를 넣으면 `서면-2026-법규재산-0119`, `기준-2023-법규부가-0044`, `서면-2015-징세-0119`가 함께 온다. 서버는 원천이 돌려준 번호를 입력과 같은 방식으로 정규화해 비교하고 정확히 같은 것만 일치로 처리한다.

<figure class="tlv">
<div class="tlv-scroll" style="--tlv-min:580px">
<svg class="tlv-svg" viewBox="0 0 630 300" role="img" aria-label="원천이 돌려준 문서번호가 입력과 정확히 같을 때만 일치로 처리하고 여러 건, 일치 없음, 검색 한도 초과, 원천 오류는 서로 다른 상태로 돌려준다">
  <defs><marker id="tlv-4-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker></defs>
  <rect class="soft" x="0" y="122" width="110" height="56" rx="4"/>
  <text class="t" x="14" y="145">입력 번호</text>
  <text class="s" x="14" y="163">표기 차이 포함</text>
  <path class="wire" d="M110 150 H126" marker-end="url(#tlv-4-arrow)"/>
  <rect class="box" x="130" y="122" width="112" height="56" rx="4"/>
  <text class="t" x="144" y="145">정규화</text>
  <text class="s" x="144" y="163">조회용 후보 키</text>
  <path class="wire" d="M242 150 H258" marker-end="url(#tlv-4-arrow)"/>
  <rect class="accent" x="262" y="122" width="136" height="56" rx="4"/>
  <text class="t" x="276" y="145">원천 검색</text>
  <text class="s" x="276" y="163">반환 번호와 비교</text>
  <path class="wire" d="M398 150 H414 V38 H426" marker-end="url(#tlv-4-arrow)"/>
  <path class="wire" d="M398 150 H414 V94 H426" marker-end="url(#tlv-4-arrow)"/>
  <path class="wire" d="M398 150 H426" marker-end="url(#tlv-4-arrow)"/>
  <path class="wire" d="M398 150 H414 V206 H426" marker-end="url(#tlv-4-arrow)"/>
  <path class="wire" d="M398 150 H414 V262 H426" marker-end="url(#tlv-4-arrow)"/>
  <rect class="good" x="430" y="16" width="200" height="44" rx="4"/>
  <text class="t" x="444" y="35">정확히 1건</text>
  <text class="l" x="444" y="51">found · exactMatch</text>
  <rect class="box" x="430" y="72" width="200" height="44" rx="4"/>
  <text class="t" x="444" y="91">같은 번호 여러 건</text>
  <text class="l" x="444" y="107">AMBIGUOUS_DOCUMENT_NUMBER</text>
  <rect class="box" x="430" y="128" width="200" height="44" rx="4"/>
  <text class="t" x="444" y="147">일치 없음</text>
  <text class="l" x="444" y="163">NOT_FOUND</text>
  <rect class="box" x="430" y="184" width="200" height="44" rx="4"/>
  <text class="t" x="444" y="203">검색 한도 안에서 미확정</text>
  <text class="l" x="444" y="219">LOOKUP_INCOMPLETE</text>
  <rect class="bad" x="430" y="240" width="200" height="44" rx="4"/>
  <text class="t" x="444" y="259">원천 오류·시간 초과</text>
  <text class="l" x="444" y="275">UPSTREAM_ERROR · TIMEOUT</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 원천이 돌려준 문서번호가 입력과 정확히 같을 때만 일치로 처리하고 나머지는 상태를 나눠 돌려준다.</figcaption>
</figure>

비슷한 번호의 문서는 `similarDocuments`에 식별 필드만 담아 따로 알린다. 구형 번호는 여러 문서에 재사용된 경우가 있어서 같은 번호가 둘 이상이면 하나를 고르지 않고 후보를 돌려준다. `법인46012-1784 퇴직금`처럼 번호 뒤에 주제어를 붙이거나 후보의 문서 ID로 다시 조회하면 대상을 정할 수 있다. 유일성 확인은 검색어별 최대 10쪽까지만 한다. 그 안에서 결론이 나지 않으면 `LOOKUP_INCOMPLETE`를 내고 문서가 있다고도 없다고도 답하지 않는다.

### 4.3 지방세 문서번호

지방세 번호는 `부동산세제과-1794(2026.6.9.)호`처럼 생산 부서명과 일련번호로 구성된다. 지방세 법령정보시스템의 번호 검색은 일련번호 부분일치라서 일련번호로 검색한 뒤 반환된 번호의 부서명과 일련번호가 입력과 같은지 비교한다. 부서명 끝의 `과`·`팀`은 표기가 흔들려 비교에서 뗀다.

자치단체 질의회신은 번호에 자치단체 이름이 없다. 서로 다른 자치단체의 회신이 같은 부서명과 번호를 가질 수 있어서 정확히 같은 번호가 여럿이면 인용에 적힌 시행일로 좁히고, 그래도 남으면 후보를 돌려준다.

---

## 5. 세법해석정비와 인용 검증

### 5.1 정비로 삭제된 국세청 예규

국세청은 서로 충돌하거나 상급 해석으로 바뀐 예규를 정리해 세법해석정비 목록으로 공개한다. 정비 1건이 한 행이고 삭제사례와 유지사례가 문서번호와 문서 ID로 짝지어 있다. 2026년 12월 기준 1,004건이다.

삭제사례는 일반 검색 색인에서 빠진다. `서면-2021-법령해석법인-1922`는 문서번호로 검색하면 0건이지만 정비 목록에 적힌 문서 ID로는 본문이 열린다. 상세 응답에는 정비 사실이 적혀 있지 않다.

<figure class="tlv">
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 206" role="img" aria-label="정비로 삭제된 예규는 일반 검색 색인에서는 0건이고 세법해석정비 목록의 문서 ID로 본문과 정비 상태를 확인한다">
  <defs><marker id="tlv-5-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-5-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
  <rect class="soft" x="0" y="72" width="160" height="62" rx="4"/>
  <text class="t" x="14" y="98">정비로 삭제된 예규</text>
  <text class="s" x="14" y="117">문서번호로 조회</text>
  <path class="wire" d="M160 103 H180 V42 H196" marker-end="url(#tlv-5-arrow)"/>
  <path class="wire-accent" d="M160 103 H180 V164 H196" marker-end="url(#tlv-5-arrow-a)"/>
  <rect class="box" x="200" y="14" width="176" height="56" rx="4"/>
  <text class="t" x="214" y="37">일반 검색 색인</text>
  <text class="l" x="214" y="55">문서번호 검색 0건</text>
  <path class="wire" d="M376 42 H416" marker-end="url(#tlv-5-arrow)"/>
  <rect class="bad" x="420" y="14" width="210" height="56" rx="4"/>
  <text class="t" x="434" y="37">색인만 보면 없는 문서</text>
  <text class="s" x="434" y="55">부존재로 답하게 된다</text>
  <rect class="accent" x="200" y="136" width="176" height="56" rx="4"/>
  <text class="t" x="214" y="159">세법해석정비 목록</text>
  <text class="l" x="214" y="177">삭제사례의 문서 ID</text>
  <path class="wire-accent" d="M376 164 H416" marker-end="url(#tlv-5-arrow-a)"/>
  <rect class="good" x="420" y="136" width="210" height="56" rx="4"/>
  <text class="t" x="434" y="159">본문과 정비 상태</text>
  <text class="l" x="434" y="177">status: deleted · 유지사례</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 3.</b> 정비로 삭제된 예규는 검색 색인에는 없고 정비 목록의 문서 ID로 본문과 정비 상태를 확인한다.</figcaption>
</figure>

목록은 한 요청에 전부 받아 메모리에 색인한다. 원천의 서버측 필터가 사유 본문과 키워드에는 적용되지 않아서 검색은 받아 둔 색인에서 한다. 해석례를 조회하면 이 색인과 대조한 결과가 `maintenance.status`로 붙는다.

| 값 | 의미 |
|---|---|
| `deleted` | 정비로 삭제된 사례. 대신 남긴 유지사례를 함께 준다 |
| `deletion_scheduled` | 삭제 예정으로 공고된 사례 |
| `maintained` | 유지하기로 한 사례. 짝이 되는 삭제사례를 함께 준다 |
| `not_listed` | 목록에 없음. 유효하다는 뜻은 아니다 |
| `unknown` | 목록을 받지 못해 확인하지 못함 |

목록은 국세청이 정비해 공개한 건만 담는다. 법령 개정으로 효력을 잃었지만 정비되지 않은 예규는 `not_listed`로 나오므로 이 값을 유효성 보증으로 읽으면 안 된다. 목록 갱신에 실패하면 마지막 정상 목록을 쓰되 `listStale`을 표시하고, 그 목록에서 찾지 못한 문서는 `not_listed`가 아니라 `unknown`으로 둔다.

### 5.2 인용 대조

`verify_tax_citations`는 초안에 적힌 문서번호와 사건번호를 한 번에 10건까지 원천과 대조한다. 결과를 하나의 검증 완료 값으로 합치지 않고 항목마다 네 가지를 따로 답한다.

| 필드 | 확인하는 것 |
|---|---|
| `existence` | 번호가 원천에 실재하는가. `confirmed`, `not_found`, `ambiguous`, `unverified` |
| `dateCheck` | 인용에 적힌 일자가 원천의 생산일자와 같은가. `match`, `mismatch`, `not_cited` |
| `maintenance` | 5.1의 정비 상태. 지방세 문서는 `not_applicable` |
| `contentCheck` | 항상 `not_checked` |

2026년 12월 15일에 인용 네 개가 든 문장을 넣어 받은 결과다.

| 인용 | existence | dateCheck | maintenance |
|---|---|---|---|
| 서면-2021-법령해석법인-1922 (2021.6.16.) | confirmed | match | deleted, 유지사례는 기획재정부 조세정책과-1837 |
| 기획재정부 조세정책과-1837 (2023.9.5.) | confirmed | match | maintained |
| 기획재정부 조세정책과-1837 (2022.9.5.) | confirmed | mismatch, 원문은 2023-09-05 | maintained |
| 조심-2025-서-021559 | unverified | | |

첫 번째 인용은 번호와 날짜가 모두 맞지만 정비로 삭제된 예규다. 세 번째는 번호는 실재하는데 연도가 다르다. 네 번째는 일련번호가 허용 자릿수를 넘어서 번호 전체를 보존한 채 미확인으로 남겼다.

`contentCheck`를 항상 `not_checked`로 둔 것은 이 도구가 문서의 취지까지 읽지 않기 때문이다. 번호가 맞아도 결론을 반대로 옮긴 인용은 원문을 읽어야 가려낼 수 있다. 「소득세법」 제59조의2 같은 조문 인용은 대조하지 않고 `lawCitations`에 모아 법령 MCP로 넘긴다.

### 5.3 없음과 확인하지 못함의 구분

모든 응답은 첫 줄에 상태 라벨을 둔다.

| 라벨 | 의미 |
|---|---|
| `[NOT_FOUND]` | 원천에 일치하는 자료가 없다 |
| `[AMBIGUOUS_DOCUMENT_NUMBER]` | 같은 번호가 여러 건이라 하나를 확정할 수 없다 |
| `[LOOKUP_INCOMPLETE]` | 후보 검색 한도에 도달해 유일성과 부존재를 확정하지 못했다 |
| `[DETAIL_NOT_AVAILABLE]` | 문서는 있으나 원천이 본문을 제공하지 않는다 |
| `[UPSTREAM_ERROR]` `[TIMEOUT]` `[RATE_LIMITED]` `[PARSE_ERROR]` | 원천 오류, 시간 초과, 자체 요청 한도, 응답 구조 변경 |

부존재를 뜻하는 것은 `NOT_FOUND`뿐이고 나머지는 다시 조회해야 하는 상태다. 오류 응답에는 확인하지 않은 본문이나 결론을 만들지 말라는 문장을 `guardrail` 필드로 함께 싣는다.

국세청은 조세심판원 결정을 결정일보다 늦게 수록한다. 사건번호 조회가 `NOT_FOUND`일 때는 국세청이 수록한 가장 최근 심판 결정일(`coverage.latestProductionDate`)과 법제처 자료에서 다시 찾을 호출 인수(`alternateSource`)를 함께 준다. 찾는 결정이 그 날짜보다 뒤라면 아직 수록되지 않았을 가능성이 있다.

---

## 6. 함께 쓰는 MCP와 역할 분리

이 서버는 국세청과 지방세 법령정보시스템의 자료를 찾는 데까지만 맡는다. 법령 본문과 세액 계산은 다른 MCP 서버와 함께 쓰는 것을 전제로 범위를 나눴다.

| 맡는 쪽 | 자료와 기능 |
|---|---|
| korean-taxlaw-mcp | 국세청 예규 본문, 과세전적부·이의·심사·심판 결정, 기본통칙, 집행기준, 고시·훈령 연혁, 요약표, 서식, 정비 상태, 인용 대조, 지방세 유권해석과 결정례 |
| 법령 MCP (korean-law-mcp) | 법률·시행령·시행규칙 본문과 연혁, 부칙, 행정규칙 본문, 법제처가 수록한 판례와 조세심판원 결정 |
| 세액 계산 MCP (korean-tax-calc-mcp) | 법인세·소득세·부가가치세·원천세 계산과 세무조정, 법정서식 |
| 호출하는 모델 | 호출 순서, 서버 사이 결과의 교차 확인 |

### 6.1 법령 MCP 선택

법령 조문을 MCP로 제공하는 서버는 여럿이다. 법제처는 2026년 11월 공식 MCP(OPEN LAW MCP)를 공개했다. 인증키 없이 연결되고 2026년 12월 15일 기준 도구 24개로 법령 조문, 기준일 시행본, 별표·서식, 자치법규, 법원 판례를 다룬다. [korean-law-mcp](https://github.com/chrisryugj/korean-law-mcp)는 법제처 오픈 API를 MCP로 감싼 커뮤니티 서버다. 로컬에서 실행하려면 법제처 오픈 API 인증키(OC)를 받아야 한다.

짝 서버는 이 서버가 넘기는 호출을 받을 수 있는지를 기준으로 골랐다. 국세청에 아직 수록되지 않은 조세심판원 결정을 다시 찾는 일과 지방세관계법 운영예규·국세청 훈령 같은 행정규칙 본문 조회는 korean-law-mcp에는 있고 공식 MCP의 도구 24개에는 없다. 그래서 응답의 `alternateSource`와 `followUp`도 korean-law-mcp의 도구 이름과 인수 형식으로 만든다. 법령 조문이나 기준일 시행본만 필요하면 공식 MCP로도 확인할 수 있다.

### 6.2 넘겨주는 지점

답할 수 없는 부분을 응답에서 빼 버리면 모델은 자료가 없다고 보거나 빈 자리를 스스로 채울 수 있다. 그래서 `tax_research`는 법령 층을 조회하지 않았다는 사실을 응답에 남긴다.

```json
{
  "layer": "법률·시행령·시행규칙",
  "authorityLevel": "statute",
  "provider": "external",
  "status": "not_covered",
  "message": "법령 본문은 korean-law-mcp(get_law_text / search_law)로 확인하세요."
}
```

다른 서버로 넘기는 지점은 네 곳이다.

| 상황 | 응답에 싣는 것 |
|---|---|
| 심판 결정이나 판례가 국세청에 아직 없음 | `alternateSource`에 다시 찾을 도구와 인수 |
| 조문에 과세기간별 특례가 있을 수 있음 | `tax_research` 법령 층의 `followUp`에 부칙 조회 인수 |
| 인용 문단에 조문 인용이 섞여 있음 | `verify_tax_citations`의 `lawCitations` |
| 지방세관계법 운영예규 같은 행정규칙 본문 | 서버 안내문에 법령 MCP로 조회하라는 문장 |

이 서버가 법제처 자료를 직접 조회하지 않는 이유는 세 가지다. 원출처가 다른 자료를 이 서버의 결과처럼 보이게 하지 않고, 법제처 API 인증키를 요구하지 않으며, 같은 조회 경로를 두 곳에서 관리하지 않기 위해서다. 서버는 다른 MCP 없이 단독으로도 실행된다.

### 6.3 세액 계산 MCP

이 서버는 금액을 계산하지 않는다. UpstageAI가 공개한 [korean-tax-calc-mcp](https://github.com/UpstageAI/korean-tax-calc-mcp)는 법인세·소득세·부가가치세·원천세 계산과 세무조정을 코드로 하고 결과마다 근거 조문을 붙인다. 취득세와 지방소득세 일부 계산도 있다. 두 서버는 맡는 일이 겹치지 않아 함께 등록해 쓸 수 있다. 공제·감면 요건에 관한 국세청 예규나 지방세 유권해석은 이 서버로 찾고, 금액은 계산 MCP로 구하는 식이다. 두 서버를 함께 실행한 결과는 이 글에서 측정하지 않았다.

---

## 7. 도구 설계와 토큰·컨텍스트 최적화

MCP 클라이언트는 도구 목록의 이름과 설명, 입력 스키마를 모델 컨텍스트에 싣는다. 도구 응답도 그대로 컨텍스트에 들어간다. 그래서 도구 수와 응답 크기를 함께 관리했다.

### 7.1 도구 경계

번호 대조와 ID 상세 조회는 입력과 오류 처리 방식이 달라 나눴다. 정확 조회, 키워드 검색, 여러 인용의 일괄 대조를 경계로 두고 자료 종류는 `type`과 `kind` 선택값으로 고른다. 지방세는 번호 형식이 다르고 법원 판례를 여는 데 보조 ID가 필요해서 국세와 분리했다.

도구 설명도 컨텍스트 비용이다. 13개 도구의 설명 글자 수 합계가 1,500자를 넘지 않는지 테스트로 확인하고 현재 값은 1,208자다. 반복 예시와 상태별 안내는 도구 설명에서 빼고 사용 가이드 문서로 옮겼다.

### 7.2 응답 계약

응답 형식은 회귀 테스트로 고정했다.

- 검색 응답에는 본문을 싣지 않는다.
- 검색 기본 건수는 10건이다.
- 상세 조회는 본문을 절 단위로 준다. 절이 본문을 모두 담으면 전문을 중복해 싣지 않는다.
- null, 빈 문자열, 빈 배열을 싣지 않는다.
- 성공 응답에 검색 진단 정보를 싣지 않는다.
- JSON은 들여쓰기 없이 직렬화한다.

이 계약을 만든 과정은 [이전 글](/dev/mcp-response-token-optimization/)에 있다.

### 7.3 선택 조회

그 뒤에 호출하는 쪽이 필요한 범위를 고르는 옵션을 더했다.

| 옵션 | 동작 |
|---|---|
| `brief` | 검색 목록에서 요지와 본문을 생략한다. 순서, 번호, 제목, 일자, ID는 유지한다 |
| `sections` | 상세 조회에서 사실관계, 쟁점, 판단 이유처럼 지정한 절만 더한다 |
| `detail="compact"` | 상세 조회를 요지와 회신 중심으로 줄인다 |
| `sources` | `tax_research`가 조사할 자료 유형을 지정한다. 제외한 원천에는 요청하지 않는다 |

기본값은 바꾸지 않았다. 제목만으로 후보를 고르기 어려운 질문에는 요지가 필요하므로 `brief`는 호출하는 쪽이 켠다. 생략은 검색과 순위 계산이 끝난 뒤 응답에만 적용하고 캐시에 저장한 원문은 바꾸지 않는다. 정비 상태, 미확인 표시, 출처, 첨부 경고는 `brief`에서도 남긴다.

---

## 8. 도구 수를 유지한 자료 확장

v2.1.0 이후 자치단체 질의회신, 세목별 요약표, 고시·훈령 발령 연혁, 지방세 시가표준액 게시 자료를 더했다. 자료를 싣기 전에 원천과 법제처 수록분을 대조했다. 법제처가 원본이거나 더 새 판을 가진 자료는 싣지 않고 두 원천에만 있는 자료만 싣는 것이 기준이었다.

| 자료 | 확인한 것 | 판단 |
|---|---|---|
| 자치단체 질의회신 | 3,666건. 1987-02-18부터 2021-01-28까지 수록. 법제처에 없음 | 싣는다. 수록이 멈춘 사실을 응답에 적는다 |
| 세목별 요약표 | 39종. 응답 머리말로 갱신일을 알 수 있음 | 싣는다. 법규가 아닌 안내 자료로 표시한다 |
| 고시·훈령 | 고시 207건, 훈령 147건. 고시는 본문이 첨부 고시문에만 있는 경우가 많음 | 발령 연혁, 시점별 발령본, 첨부 주소를 준다 |
| 시가표준액 | 게시글 50건. 일람표와 업무요령은 지방세 법령정보시스템에만 있음 | 게시글 목록과 첨부 주소만 준다 |
| 지방세관계법 운영예규 | 지방세 법령정보시스템 수록본 671항에 2021년 이전 용어가 남아 있음. 법제처에는 2023년 7월 시행본 530항 | 싣지 않는다 |
| 국세·지방세 합쳐 찾기와 중복 제거 | 양쪽 번호 29개를 상대편에서 찾았으나 0건 | 만들지 않는다 |

운영예규를 싣지 않은 것은 구판을 현행처럼 내놓게 되기 때문이다. 합쳐 찾기는 지울 중복이 확인되지 않아 만들지 않았다. 대신 국세 통합검색이 질문에서 지방세 세목을 보면 응답의 `localTax`에 세목과 지방세 도구 이름을 적는다. 표본이 29건이라 겹치는 문서가 전혀 없다고 볼 수는 없다.

새 도구는 만들지 않고 기존 도구 4개의 선택값을 늘렸다. 자치단체 질의회신은 `search_local_tax_interpretations(type="local_gov")`로, 요약표와 시가표준액은 `search_tax_guidance`와 `get_tax_guidance`의 `kind`로 고른다. 기존 `type="all"`이 찾는 범위는 그대로 두었다. 자치단체 질의회신은 원천이 최신순만 지원하고 세목을 하나만 받는 등 검색 방식이 달라 `all`에 넣으면 기존 호출의 결과가 달라진다.

<div class="tlv">
<div class="tlv-stats">
  <div class="tlv-stat"><div class="n">13<small>개</small></div><div class="l">확장 전후 도구 수</div></div>
  <div class="tlv-stat"><div class="n">+170<small>토큰</small></div><div class="l">도구 목록 크기 (4,893 → 5,063)</div></div>
  <div class="tlv-stat"><div class="n">0</div><div class="l">기존 질문 6개의 응답 토큰·원천 요청 수 변화</div></div>
</div>
</div>

훈령은 길다. 법인세 사무처리규정은 약 7만 자여서 본문 전체를 주지 않고 조문 목차와 전체 글자 수를 준 뒤 조문 번호로 다시 고르게 했다. 고시는 `revision_year`에 연도나 날짜를 주면 그날까지 발령된 것 중 가장 최근 발령본을 고른다.

---

## 9. 첨부파일 처리 기준

서버가 파일을 열어 본문을 뽑는 것은 세법집행기준뿐이다. 국세법령정보시스템은 집행기준 본문을 조항 단위로 주지 않는다. 목차 행이 PDF의 쪽 번호를, 연도 행이 PDF 파일 식별자를 준다. PDF 안에서 각 조항은 같은 틀로 시작한다.

```text
집행기준
 21-0-2
 벌과금 등의 손금불산입
다음의 벌과금 등은 …
```

쪽 번호 근처에서 조항번호 표지를 찾아 다음 표지 앞까지를 그 조항의 본문으로 발췌한다. 법인세 2026년판은 484개 조항 모두에서 표지 수와 목차 수가 일치했다. PDF는 원천이 부분 요청을 받지 않아 처음 조회할 때 한 권(법인세판 약 8MB)을 통째로 받아 메모리에 두고 다시 쓴다.

표지를 찾지 못하면 본문을 돌려주지 않는다. 쪽 전체를 본문으로 내놓으면 옆 조항의 문장이 섞인다. 이때는 `textUnavailableReason`에 사유를 적고 PDF 주소와 쪽 번호만 준다. 표와 산식은 기계 추출 과정에서 깨질 수 있어 발췌한 쪽 범위를 응답에 함께 싣는다.

그 밖의 첨부는 파일 이름과 주소만 준다. 감사원 심사청구 본문, 고시문, 시가표준액 일람표가 여기에 해당한다. HWP, PDF, zip을 형식별로 파싱하려면 의존성이 늘고 필요한 문서를 고르기 전에 본문을 응답에 싣게 된다. 파일을 내려받을 수 있는 클라이언트가 필요한 문서만 골라 분석하도록 범위를 나눴다. 본문이 첨부에만 있는 고시는 `textNote`에 그 사실을 적고 내용을 추측하지 말라고 알린다.

---

## 10. 측정 결과와 한계

### 10.1 측정 방법

두 시스템의 공개 응답을 한 번 기록해 두고 세무 질문 6개를 정해 둔 호출 경로로 재생했다. 선택 조회 옵션을 넣기 전 커밋과 현재 버전을 비교했고 토큰은 tiktoken의 `o200k_base`로 셌다. 질문마다 확인할 근거(문서 ID, 번호, 일자, 본문)를 미리 지정하고 그 해시가 전후에 같은지 대조했다.

### 10.2 질문별 결과

토큰은 질문, 호출 이름과 인수, 반환 텍스트를 합한 값이다. 6개 질문 모두 지정한 근거의 해시가 일치했다.

| 세무 질문 | 토큰 | MCP 호출 | 원천 요청 |
|---|--:|--:|--:|
| 예규 1건의 사실관계·회신·정비 상태 | 3,191 → 756 | 1 → 1 | 3 → 3 |
| 명의신탁 최신 심판례 5건 목록 | 1,244 → 740 | 1 → 1 | 1 → 1 |
| 법인세법 기본통칙 목차 20개와 2-0-3 원문 | 2,162 → 1,272 | 1 → 2 | 3 → 3 |
| 해석례·불복 결정례 3건씩과 첫 회신 | 3,010 → 2,257 | 2 → 2 | 5 → 4 |
| 지방세 인용 3개 대조 | 1,030 → 766 | 1 → 1 | 6 → 3 |
| 국세 인용 4개 대조 | 1,324 → 1,103 | 1 → 1 | 5 → 5 |

<figure class="tlv">
<div class="tlv-bars">
  <div class="tlv-bar-row"><span class="k">예규 1건의 사실관계·회신·정비</span><span class="tlv-track"><i style="--w:76%"></i></span><span class="v">76%</span></div>
  <div class="tlv-bar-row"><span class="k">기본통칙 목차와 2-0-3 원문</span><span class="tlv-track"><i class="is-mute" style="--w:41%"></i></span><span class="v">41%</span></div>
  <div class="tlv-bar-row"><span class="k">명의신탁 최신 심판례 5건</span><span class="tlv-track"><i class="is-mute" style="--w:41%"></i></span><span class="v">41%</span></div>
  <div class="tlv-bar-row"><span class="k">지방세 인용 3개 대조</span><span class="tlv-track"><i class="is-mute" style="--w:26%"></i></span><span class="v">26%</span></div>
  <div class="tlv-bar-row"><span class="k">해석례·불복 결정례와 첫 회신</span><span class="tlv-track"><i class="is-mute" style="--w:25%"></i></span><span class="v">25%</span></div>
  <div class="tlv-bar-row"><span class="k">국세 인용 4개 대조</span><span class="tlv-track"><i class="is-mute" style="--w:17%"></i></span><span class="v">17%</span></div>
</div>
<figcaption class="tlv-cap"><b>그림 4.</b> 필요한 절만 고른 예규 조회(주황)에서 토큰 감소율이 가장 높았다. 토큰 수는 위 표 참고.</figcaption>
</figure>

6개 질문의 질문·호출 인수·응답 합계는 11,961토큰에서 6,894토큰으로 42.4% 줄었다. 도구 목록은 7,157토큰에서 5,063토큰으로, 서버 안내문은 409토큰에서 176토큰으로 줄었다. 도구 목록과 안내문을 한 번 읽는 비용까지 더하면 19,527토큰에서 12,133토큰으로 37.9% 감소다.

원천 요청은 23회에서 19회로 줄었다. 지방세 인용 대조에서 목록 행에 날짜, 제목, ID, 주소가 모두 있으면 상세 조회를 생략한 것과 `sources`로 조사 범위를 좁힌 것이 반영됐다. MCP 호출은 7회에서 8회로 한 번 늘었다. 통칙을 목차와 본문으로 나눠 조회했기 때문이고 두 번째 호출은 캐시를 써서 원천 요청이 늘지 않았다.

옵션을 쓰지 않고 기존 인수 그대로 호출하면 응답 텍스트는 11,309토큰에서 11,159토큰으로 1.3% 줄어드는 데 그친다. 절감의 대부분은 호출하는 쪽이 범위를 골랐을 때 나온다.

### 10.3 원천 대조와 테스트

8장에서 더한 자료는 실제 사이트와 대조했다. 자치단체 질의회신 검색은 다섯 가지 조건(검색어, 세목, 세목과 검색어, 기간, 검색어와 시작일)에서 전체 건수와 첫 문서 ID가 사이트 화면과 같았다. 원천이 `세제과-844`와 함께 돌려주는 `세제과-8440`은 일치 판정에서 걸러졌고 고시와 시가표준액의 첨부 주소가 실제로 열리는지 확인했다.

테스트는 원천 응답을 저장한 fixture로 도는 오프라인 605건과 실제 사이트를 호출하는 84건으로 나뉜다. 오프라인 테스트는 파서와 판정 규칙, 응답 계약을 고정하고 실서버 테스트는 사이트 구조가 바뀌었는지 확인하는 용도다.

### 10.4 측정의 한계

- 이 측정은 응답을 줄여도 검색 결과가 보존되는지를 확인한 것이다. 원천 전체에 대한 누락률, 질의별 정답 문서의 재현율, 모델이 도구를 맞게 고르는 비율, 최종 답변의 정확도는 재지 않았다.
- 호출 경로를 미리 정해 재생했다. 모델의 추론과 답변 생성, 대화 이력 재전송, 프롬프트 캐시 과금, 법령 MCP 호출은 계산에 들어 있지 않다.
- 질문은 6개다. 다른 유형의 질문에서 같은 감소율이 나온다고 볼 근거는 없다.
- 토큰 수는 토크나이저에 따라 달라진다.
- 두 사이트의 화면 구조나 액션 파라미터가 바뀌면 조회가 실패한다. 이 경우 `PARSE_ERROR`로 구분하지만 바뀐 구조에 맞춰 파서를 고쳐야 한다.

---

## 11. 설치와 사용 예

### 11.1 설치

로컬 STDIO 서버로 실행한다. API 키와 로그인이 필요 없고 [uv](https://docs.astral.sh/uv/)가 Python과 의존성을 관리한다.

```bash
uv tool install git+https://github.com/zisu17/korean-taxlaw-mcp.git
```

설치된 실행 파일의 절대경로를 클라이언트 설정에 등록한다. Claude Desktop은 `claude_desktop_config.json`에 다음 항목을 더한다.

```json
{
  "mcpServers": {
    "korean-taxlaw": {
      "command": "/Users/<사용자>/.local/bin/korean-taxlaw-mcp"
    }
  }
}
```

법령 조문은 korean-law-mcp를, 세액 계산은 korean-tax-calc-mcp를 같은 클라이언트에 함께 등록해 쓴다. 등록 방법은 각 저장소의 안내를 따른다. 이 서버의 운영체제별 경로와 다른 클라이언트 설정은 저장소의 설치 가이드에 있다.

### 11.2 사용 예

아래 결과는 2026년 12월 15일에 실제 원천을 조회해 받은 것이다.

| 요청 | 호출 | 받은 결과 |
|---|---|---|
| 초안에 인용한 예규 번호와 날짜를 원문과 대조 | `verify_tax_citations` | 5.2의 표. 삭제된 예규 1건과 연도가 다른 인용 1건을 구분 |
| 주식 명의신탁 증여세의 해석례와 불복 결정례 3건씩 | `tax_research` | 해석례 483건과 불복 결정례 3,875건 중 각 3건. 법령 층은 `not_covered` |
| 법인세 집행기준 21-0-2 본문 | `get_tax_guidance` | 2026년판 「벌과금 등의 손금불산입」 본문과 PDF 62쪽 |
| 서울세제-4822 회신 내용 | `lookup_local_tax_document` | 2020-03-25 취득세 중과 관련 자치단체 질의회신 원문 |
| 부당행위계산부인 당좌대출 이자율 | `get_tax_guidance(kind="summary_table")` | 연 4.6%(2016. 3. 7. 이후 개시 사업연도) 행을 포함한 요약표와 갱신일 2026-04-02 |

요약표는 국세청이 따로 고쳐 올리는 안내 자료라서 응답의 갱신일과 표에 적힌 근거 조문을 법령 MCP로 다시 확인해야 한다.

### 11.3 사용 범위

이 서버는 원문을 찾아 구조화하는 데이터 접근 계층이다. 인용한 취지가 원문과 맞는지, 사실관계가 비슷한지, 어느 시점의 법령을 적용할지는 원문을 읽는 쪽이 판단한다. 해석례와 행정 기준은 법령이 아니며 법원을 구속하지 않는다. 신고나 불복처럼 법적 효과가 있는 판단에는 현행 법령과 원문을 확인하고 전문가의 검토를 받아야 한다.

---

## 12. 정리

- 국세법령정보시스템은 `action.do` 액션을, 지방세 법령정보시스템은 목록·상세 화면을 직접 조회한다. 법령 본문은 조회하지 않고 다음 호출에 필요한 인수를 응답에 실어 법령 MCP로 넘긴다. 짝 서버는 조세심판원 결정과 행정규칙 본문까지 다루는 korean-law-mcp로 정했다.
- 문서번호는 표기를 정규화해 후보를 넓히되 원천이 돌려준 번호가 입력과 정확히 같을 때만 일치로 처리한다. 같은 번호가 여러 건이거나 검색 한도 안에서 확정하지 못하면 별도 상태로 돌려준다.
- 세법해석정비 목록 1,004건을 색인해 검색에서 빠진 삭제 예규를 문서 ID로 열고 정비 상태를 붙인다. 인용 대조는 실재, 일자, 정비 상태를 항목별로 답하고 내용 일치는 확인하지 않는다.
- 자치단체 질의회신, 요약표, 고시·훈령 연혁, 시가표준액 자료는 도구 13개를 유지한 채 기존 도구의 선택값으로 더했다. 도구 목록은 170토큰 늘었다.
- 세무 질문 6개를 재생한 측정에서 필요한 범위를 골라 조회하면 질문·호출·응답 합계가 42.4% 줄었다. 검색 재현율과 최종 답변의 정확도는 이 측정의 범위 밖이다.
