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

## 1. 개발 배경

LLM을 세무 업무에 활용하려면 답변에 인용된 예규와 판례를 원문에서 확인할 수 있어야 한다. 문서번호가 실제로 존재하는지 확인하는 것뿐만 아니라 회신일과 정비 상태를 대조하는 과정도 필요하다.

법령 조문은 국가법령정보센터를 통해 조회할 수 있지만 국세청 예규와 지방세 유권해석은 자료별로 조회 범위와 문서 식별 방식이 다르다. 특히 국세청의 세법해석정비로 삭제된 예규는 일반 검색에서 조회되지 않더라도 문서 ID로 본문을 확인할 수 있다.

이러한 자료를 AI에서 직접 조회할 수 있도록 [korean-taxlaw-mcp](https://github.com/zisu17/korean-taxlaw-mcp)를 개발했다. 국세청 국세법령정보시스템과 한국지방세연구원의 지방세 법령정보시스템(OLTA)을 직접 조회해 세법 관련 근거 자료를 검색하고 원문과 출처를 반환하는 MCP 서버다.

이 글에서는 2026년 12월 15일 기준 구현을 중심으로 조회 구조, 문서 식별 및 인용 검증, MCP 도구 설계를 정리한다. 기존 [원격 배포](/dev/mcp-remote-deploy/)와 [응답 토큰 최적화](/dev/mcp-response-token-optimization/) 글은 각각의 구현 과정을 참고하면 된다.

---

## 2. 데이터 조회 구조와 지원 범위

국세와 지방세는 원천 시스템의 조회 방식이 달라 클라이언트와 파서를 분리했다. 두 시스템 모두 공개 조회 요청을 사용하며 별도의 API 키나 로그인, 브라우저 자동화는 필요하지 않다.

```text
POST https://taxlaw.nts.go.kr/action.do
actionId=<액션 ID>&paramData=<JSON 문자열>

응답: status, message, data.<액션 ID>
```

국세법령정보시스템은 `action.do`에 자료 유형별 액션 ID와 JSON 파라미터를 전달한다. OLTA는 검색 폼과 상세 화면의 HTML을 파싱한다. 두 원천에서 반환한 문서 식별 정보와 원문 주소는 응답에 포함한다.

구현할 때 주의해야 했던 부분은 동일한 이름의 파라미터라도 의미가 다르다는 점이다. 예를 들어 `startCount`는 국세청에서는 쪽 번호지만 OLTA에서는 오프셋이다. 국세청은 잘못된 검색 파라미터에도 SUCCESS와 0건을 반환할 수 있어 원천 응답을 확인하면서 요청을 구성했다.

원천 부하를 줄이기 위해 출처별 요청 한도(분당 60회, 순간 20회), 캐시와 재시도를 적용했다. 검색 결과는 30분, 문서 본문은 24시간, 행정 기준과 정비 목록은 12시간 캐싱한다. 동일한 동시 요청은 한 번만 조회한다.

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

**지원 자료**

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

법률·시행령·시행규칙과 부칙은 별도의 법령 MCP에서 조회하도록 범위를 정했다. [korean-law-mcp](https://github.com/chrisryugj/korean-law-mcp)와 함께 사용할 경우 국세청에 아직 수록되지 않은 심판례의 대체 조회나 부칙 확인에 필요한 도구 이름과 인수를 `alternateSource`, `followUp`에 담아 반환한다. 다른 MCP를 서버 내부에서 직접 호출하지 않으며 이 서버만 단독으로 실행할 수도 있다.

---

## 3. 문서번호 정확 조회와 인용 검증

**문서번호 일치 판정**

국세청과 OLTA의 번호 검색은 부분일치 결과를 함께 반환한다. 따라서 검색 결과의 첫 번째 문서를 그대로 사용하지 않고 입력 번호와 원천 문서번호를 비교하는 단계를 추가했다.

국세청 문서번호는 종류·연도·분류·일련번호 또는 기관명·일련번호 등으로 구성된다. 하이픈, 전각 문자, 문서 유형 라벨과 일련번호 표기를 정규화한 뒤 후보를 검색한다. 최종 응답에는 원천의 문서번호를 그대로 반환한다.

| 배열 | 형태 | 예 |
|---|---|---|
| A | 종류-연도-분류-일련 | `서면-2026-법규재산-0119`, `조심-2025-인-4460` |
| B | 종류-기관-연도-일련 | `적부-국세청-2026-0119`, `심사-부가-2026-0018` |
| C | 기관 부서-일련 | `재정경제부 국제조세협력과-104` |

예를 들어 `법규재산-0119` 검색 결과에는 다른 세목이나 연도의 문서도 포함될 수 있다. 일치하는 번호가 여러 건이면 후보를 반환하고 문맥이나 문서 ID로 다시 조회할 수 있게 했다. 검색 한도인 10쪽 안에서 유일성을 확인하지 못하면 `LOOKUP_INCOMPLETE`로 처리한다.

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

지방세도 같은 방식으로 일련번호를 검색한 뒤 부서명과 번호를 대조한다. 자치단체 질의회신은 서로 다른 자치단체에 동일한 번호가 있을 수 있어 시행일로도 후보를 좁힌다.

**세법해석정비**

국세청 세법해석정비 목록에는 삭제사례와 유지사례의 문서번호 및 ID가 함께 제공된다. 2026년 12월 조사 당시 1,004건을 확인했다. 일반 검색에서는 조회되지 않는 `서면-2021-법령해석법인-1922`도 정비 목록에 있는 ID로 본문을 가져올 수 있었다.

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

정비 목록을 별도로 색인해 예규의 상세 조회 결과에 `maintenance.status`를 추가했다.

| 값 | 의미 |
|---|---|
| `deleted` | 정비로 삭제된 사례. 대신 남긴 유지사례를 함께 준다 |
| `deletion_scheduled` | 삭제 예정으로 공고된 사례 |
| `maintained` | 유지하기로 한 사례. 짝이 되는 삭제사례를 함께 준다 |
| `not_listed` | 목록에 없음. 유효하다는 뜻은 아니다 |
| `unknown` | 목록을 받지 못해 확인하지 못함 |

목록에 없다고 해서 현재 유효한 예규라는 의미는 아니다. 목록 갱신에 실패한 경우 기존 목록의 갱신 여부를 표시하고 확인되지 않은 문서는 `unknown`으로 반환한다.

**인용 검증**

`verify_tax_citations`는 문서번호와 사건번호를 최대 10건씩 조회하고 실재 여부, 생산일자, 정비 상태를 각각 비교한다. 아래는 실제 인용 대조 결과다.

| 인용 | existence | dateCheck | maintenance |
|---|---|---|---|
| 서면-2021-법령해석법인-1922 (2021.6.16.) | confirmed | match | deleted, 유지사례는 기획재정부 조세정책과-1837 |
| 기획재정부 조세정책과-1837 (2023.9.5.) | confirmed | match | maintained |
| 기획재정부 조세정책과-1837 (2022.9.5.) | confirmed | mismatch, 원문은 2023-09-05 | maintained |
| 조심-2025-서-021559 | unverified | | |

번호와 일자가 일치하더라도 삭제된 사례일 수 있다. 반대로 문서는 존재하지만 인용한 연도만 잘못된 경우도 있다. 인용 문장의 취지가 원문과 일치하는지까지는 확인하지 않으므로 `contentCheck`는 `not_checked`로 반환한다. 법령 조문 인용은 별도로 분리한다.

**조회 실패 처리**

원천 오류와 일치하는 문서가 없는 경우도 구분했다.

| 라벨 | 의미 |
|---|---|
| `[NOT_FOUND]` | 원천에 일치하는 자료가 없다 |
| `[AMBIGUOUS_DOCUMENT_NUMBER]` | 같은 번호가 여러 건이라 하나를 확정할 수 없다 |
| `[LOOKUP_INCOMPLETE]` | 후보 검색 한도에 도달해 유일성과 부존재를 확정하지 못했다 |
| `[DETAIL_NOT_AVAILABLE]` | 문서는 있으나 원천이 본문을 제공하지 않는다 |
| `[UPSTREAM_ERROR]` `[TIMEOUT]` `[RATE_LIMITED]` `[PARSE_ERROR]` | 원천 오류, 시간 초과, 자체 요청 한도, 응답 구조 변경 |

국세청의 심판례 수록 시차가 있는 경우에는 최근 수록 결정일과 대체 조회 방법을 함께 안내한다.

---

## 4. MCP 도구 설계와 응답 최적화

자료 종류마다 도구를 추가하면 검색 범위가 넓어질수록 도구 목록의 컨텍스트 비용도 늘어난다. 현재는 검색, 정확 조회, 상세 조회, 행정 기준 조회, 인용 검증 등 역할에 따라 총 13개 도구로 구성하고 자료 유형은 `type`이나 `kind`로 선택하도록 했다.

| 하는 일 | 도구 |
|---|---|
| 문서번호로 정확히 찾기 | `lookup_tax_document`, `lookup_local_tax_document` |
| 키워드·세목·기간으로 검색 | `search_tax_interpretations`, `search_tax_decisions`, `search_tax_forms`, `search_local_tax_interpretations`, `search_local_tax_decisions` |
| 문서 ID로 본문 조회 | `get_tax_document` |
| 행정 기준 검색과 조항 조회 | `search_tax_guidance`, `get_tax_guidance` |
| 여러 자료 유형을 한 번에 | `search_taxlaw`, `tax_research` |
| 인용한 번호 대조 | `verify_tax_citations` |

v2.1.0 이후 자치단체 질의회신 3,666건(1987년 2월~2021년 1월 수록분), 세목별 요약표 39종, 고시·훈령 발령 연혁, 시가표준액 게시 자료를 추가했다. 기존 도구 4개의 선택값을 확장하는 방식으로 도구 수와 기존 통합검색의 범위는 유지했다. 법제처에 더 최신 원본이 있는 지방세관계법 운영예규는 중복 제공하지 않는다.

<div class="tlv">
<div class="tlv-stats">
  <div class="tlv-stat"><div class="n">13<small>개</small></div><div class="l">확장 전후 도구 수</div></div>
  <div class="tlv-stat"><div class="n">+170<small>토큰</small></div><div class="l">도구 목록 크기 (4,893 → 5,063)</div></div>
  <div class="tlv-stat"><div class="n">0</div><div class="l">기존 질문 6개의 응답 토큰·원천 요청 수 변화</div></div>
</div>
</div>

**선택적 조회**

검색 목록과 상세 응답의 역할을 분리하고 중복된 본문 및 빈 필드를 제거했다. 도구 설명의 반복 예시는 사용 가이드로 옮겼다. 이후 호출할 때 필요한 정보 범위를 지정할 수 있도록 옵션을 추가했다.

| 옵션 | 동작 |
|---|---|
| `brief` | 검색 목록에서 요지와 본문을 생략한다. 순서, 번호, 제목, 일자, ID는 유지한다 |
| `sections` | 상세 조회에서 사실관계, 쟁점, 판단 이유처럼 지정한 절만 더한다 |
| `detail="compact"` | 상세 조회를 요지와 회신 중심으로 줄인다 |
| `sources` | `tax_research`가 조사할 자료 유형을 지정한다. 제외한 원천에는 요청하지 않는다 |

기존 조회의 기본 응답은 유지했다. 검색 후보를 고르기 위해 요지가 필요한 경우에는 기본 검색을 사용하면 된다. 선택 조회를 사용해도 원문 식별 정보, 정비 상태 및 출처는 유지한다.

**첨부파일 처리**

일반 첨부파일은 이름과 다운로드 주소를 제공한다. PDF, HWP 등 형식별 파싱은 필요한 파일을 선택한 뒤 클라이언트에서 처리하도록 했다.

세법집행기준은 예외다. 국세청에서 조항별 본문이 아니라 연도별 PDF와 목차의 쪽 번호를 제공하기 때문이다. PDF의 조항번호 표지를 기준으로 필요한 조항만 발췌하고 원문 주소와 쪽 번호를 반환한다. 법인세 2026년판에서는 목차 484개와 조항 표지 수가 일치했다. 표지를 찾지 못하면 인접 조항이 섞이지 않도록 본문을 생략하며 표와 산식은 원문 확인이 필요하다.

---

## 5. 벤치마크 및 검증

국세청과 OLTA 응답을 기록한 뒤 세무 질문 6개의 동일한 호출 경로를 재생했다. 개선 전 커밋과 선택 조회를 적용한 현재 구현의 토큰 수를 `o200k_base`로 비교하고 문서 ID, 번호, 일자, 본문 등 미리 지정한 근거의 해시가 일치하는지 확인했다.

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

| 측정 항목 | 개선 전 | 개선 후 선택 조회 |
|---|---:|---:|
| 질문·호출 인수·응답 | 11,961 | 6,894 |
| 도구 목록·안내 포함 | 19,527 | 12,133 |
| MCP 호출 | 7회 | 8회 |
| 원천 요청 | 23회 | 19회 |

질문·호출·응답은 42.4%, 도구 목록과 안내를 한 번 포함한 비용은 37.9% 감소했다. 지정한 근거의 해시는 6개 질문 모두 일치했다. 기본통칙의 목차와 본문을 나눠 조회하면서 MCP 호출은 한 번 늘었지만 캐시를 재사용했다. 기존 인수 그대로 호출할 때 응답 토큰 감소율은 1.3%였다.

지원 자료를 확장한 후에는 오프라인 테스트 605건과 실서버 테스트 84건을 기준으로 파싱, 문서번호 판정, 원천 검색 결과 등을 검증했다. 자세한 측정 방법은 [MCP_EFFICIENCY.md](https://github.com/zisu17/korean-taxlaw-mcp/blob/main/docs/MCP_EFFICIENCY.md)에 정리했다.

이번 벤치마크는 정해진 호출 경로에서 필요한 근거가 유지되는지 확인한 것이다. 전체 원천에 대한 검색 재현율과 실제 모델의 도구 선택 및 최종 답변 정확도는 측정하지 않았다. 모델 추론·답변 생성과 대화 이력, 프롬프트 캐시 및 외부 법령 MCP 비용도 제외했다.

---

## 6. 설치 및 활용

로컬 STDIO MCP 서버로 실행할 수 있으며 별도 API 키는 필요하지 않다. uv로 패키지를 설치한다.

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

위 설정은 Claude Desktop의 예시다. Codex 및 OS별 설치 방법은 [설치 가이드](https://github.com/zisu17/korean-taxlaw-mcp/blob/main/docs/INSTALLATION.md)를 참고하면 된다.

실제 원천에서 확인한 활용 예시는 다음과 같다.

| 요청 | 호출 | 받은 결과 |
|---|---|---|
| 초안에 인용한 예규 번호와 날짜를 원문과 대조 | `verify_tax_citations` | 삭제된 예규 1건과 연도가 다른 인용 1건을 구분 |
| 주식 명의신탁 증여세의 해석례와 불복 결정례 3건씩 | `tax_research` | 해석례 483건과 불복 결정례 3,875건 중 각 3건. 법령 층은 `not_covered` |
| 법인세 집행기준 21-0-2 본문 | `get_tax_guidance` | 2026년판 「벌과금 등의 손금불산입」 본문과 PDF 62쪽 |
| 서울세제-4822 회신 내용 | `lookup_local_tax_document` | 2020-03-25 취득세 중과 관련 자치단체 질의회신 원문 |
| 부당행위계산부인 당좌대출 이자율 | `get_tax_guidance(kind="summary_table")` | 연 4.6%(2016. 3. 7. 이후 개시 사업연도) 행을 포함한 요약표와 갱신일 2026-04-02 |

요약표는 안내 자료이므로 갱신일과 관련 법령을 함께 확인해야 한다. 이 프로젝트는 세무 판단을 대신하는 도구가 아니라 세법 자료의 검색과 원문 조회를 위한 데이터 접근 계층이다. 원문의 적용 여부나 법적 타당성은 현행 법령과 사실관계를 함께 검토해야 한다.

GitHub: [zisu17/korean-taxlaw-mcp](https://github.com/zisu17/korean-taxlaw-mcp)
