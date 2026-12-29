---
title: "[Text2SQL] Text-to-SQL 분석 에이전트 개발 스터디 회고"
excerpt: "Text-to-SQL 분석 에이전트 개발 스터디에서 담당한 Semantic Layer와 Graph MCP 설계, 평가셋 실험 결과 및 최종 플러그인에 대한 회고."
nav_section: projects
nav_topic: text2sql

categories:
  - Project
tags:
  - Project
  - Text2SQL
  - SemanticLayer
  - GraphDB
  - MCP
  - AI Agent

permalink: /data/text2sql-study-retrospective/

toc: true
toc_sticky: true

date: 2026-12-10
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
.text2sql-poster img{display:block;width:100%;height:auto;margin:0}
.text2sql-poster>a{display:block;float:none !important;width:100% !important}
.text2sql-poster>a>figure{display:block;width:100%;margin:0;padding:0}

</style>

## 1. 들어가며

Text-to-SQL 분석 에이전트 개발 스터디가 어느덧 막바지에 왔다. 전체 17개 팀 중 6개 팀이 본선에 진출했는데 우리 팀도 그중 하나다. 12월 16일 발표를 앞두고 스터디에서 진행한 실험과 내가 담당했던 부분을 정리해 보려고 한다.

업무에서 데이터 모델을 설계할 때도 매출 같은 지표는 테이블 구조만으로 계산 기준을 파악하기 어렵다. 어떤 주문 상태를 제외하는지, 주문일과 배송일 중 어느 것을 기준으로 집계하는지에 따라 결과가 달라지기 때문이다. Text-to-SQL에서도 이런 업무 정의를 어떻게 전달하느냐에 관심이 있었다.

스터디는 리더를 포함한 8명이 Olist 주문 데이터로 진행했다. 공통 평가셋과 기준선(E0)을 정한 뒤 SQL 생성 방식(A 계열)과 메타데이터 제공 방식(B 계열)을 나눠 실험했다. 나는 B4 실험과 Semantic Layer, 지표 검색을 담당했다.

---

## 2. Semantic Layer와 Graph MCP

설계 과정은 기존 글에 자세히 정리해 두었다. 이번 글에서는 실제로 구현하면서 바뀐 부분만 간단히 짚어 보려고 한다.

- [Ossie와 GraphRAG를 활용한 Semantic Layer 설계](/data/text2sql-ossie-graphrag-semantic-layer-governance/)
- [메타데이터와 지표 계보를 위한 GraphDB 설계](/data/text2sql-metadata-lineage-graph-design/)
- [Claude Code·Codex용 AI Agent 플러그인 구성하기](/data/text2sql-agent-claude-codex-plugin/)
- [대규모 메타데이터 환경을 위한 지표 검색과 SQL 실행 설계](/data/text2sql-graph-mcp-metric-search-sql-execution/)

<figure class="tlv tlv-steps" data-intro="번호를 누르면 그 단계에서 추가된 부분만 강조한다.">
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 290" role="img" aria-label="정의는 git의 Ossie YAML에서 승인된 뒤 Neo4j에 게시되고 에이전트와 t2s는 Graph MCP를 통해 필요한 정의만 받는다">
  <defs><marker id="tlv-2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-2-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
  <g data-steps="1">
    <rect class="box" x="0" y="10" width="144" height="56" rx="4"/>
    <text class="t" x="14" y="32">Ossie YAML</text>
    <text class="s" x="14" y="49">git 정본·정의 편집</text>
    <path class="wire" d="M144 38 H160" marker-end="url(#tlv-2-arrow)"/>
    <rect class="box" x="162" y="10" width="144" height="56" rx="4"/>
    <text class="t" x="176" y="32">PR 검토·승인</text>
    <text class="s" x="176" y="49">사람이 머지</text>
  </g>
  <g data-steps="2">
    <path class="wire" d="M306 38 H322" marker-end="url(#tlv-2-arrow)"/>
    <rect class="box" x="324" y="10" width="144" height="56" rx="4"/>
    <text class="t" x="338" y="32">Neo4j</text>
    <text class="s" x="338" y="49">정의 층·카탈로그 층</text>
    <path class="wire" d="M486 38 H470" marker-end="url(#tlv-2-arrow)"/>
    <rect class="box" x="486" y="10" width="144" height="56" rx="4"/>
    <text class="t" x="500" y="32">카탈로그 수집</text>
    <text class="s" x="500" y="49">DB 스키마 관측</text>
    <path class="wire dash" d="M558 226 V68" marker-end="url(#tlv-2-arrow)"/>
  </g>
  <g data-steps="4">
    <path class="wire-accent" d="M396 66 V116" marker-end="url(#tlv-2-arrow-a)"/>
    <rect class="accent" x="324" y="118" width="144" height="66" rx="4"/>
    <text class="t" x="338" y="140">Graph MCP</text>
    <text class="s" x="338" y="157">검색·상세 조회</text>
    <text class="l" x="338" y="173">실행용 스냅샷 HTTP</text>
    <path class="wire-accent" d="M324 151 H72 V224" marker-end="url(#tlv-2-arrow-a)"/>
    <text class="l" x="180" y="145">검색 결과</text>
    <path class="wire-accent" d="M396 184 V224" marker-end="url(#tlv-2-arrow-a)"/>
    <text class="l" x="402" y="208">실행용 정의</text>
  </g>
  <g data-steps="3">
    <rect class="box" x="0" y="226" width="144" height="56" rx="4"/>
    <text class="t" x="14" y="248">대화·권한 확인</text>
    <text class="s" x="14" y="265">Claude Code·Codex</text>
    <path class="wire" d="M144 254 H160" marker-end="url(#tlv-2-arrow)"/>
    <rect class="box" x="162" y="226" width="144" height="56" rx="4"/>
    <text class="t" x="176" y="248">스킬</text>
    <text class="s" x="176" y="265">질문 처리 절차</text>
    <path class="wire" d="M306 254 H322" marker-end="url(#tlv-2-arrow)"/>
    <rect class="box" x="324" y="226" width="144" height="56" rx="4"/>
    <text class="t" x="338" y="248">t2s CLI</text>
    <text class="s" x="338" y="265">지표 SQL·검사</text>
    <path class="wire" d="M468 254 H484" marker-end="url(#tlv-2-arrow)"/>
  </g>
  <g data-steps="2 3">
    <rect class="box" x="486" y="226" width="144" height="56" rx="4"/>
    <text class="t" x="500" y="248">원본 DB</text>
    <text class="s" x="500" y="265">읽기 전용 실행</text>
  </g>
</svg>
</div>
<ol class="tlv-step-list">
  <li>정의를 Ossie YAML로 쓰고 git을 정본으로 두었다. 사람은 PR 검토와 머지 단계에서만 개입한다.</li>
  <li>머지된 정의를 Neo4j에 게시하고 DB에서 수집한 카탈로그와 계보로 연결했다.</li>
  <li>대화와 권한 확인은 Claude Code·Codex에 맡기고 숫자는 t2s가 읽기 전용 접속으로 계산하게 했다. 이때 t2s는 로컬 정의 파일을 읽었다.</li>
  <li>에이전트는 Graph MCP로 필요한 정의만 검색하고 t2s는 같은 서버에서 실행용 정의를 받는다.</li>
</ol>
<figcaption class="tlv-cap"><b>그림 1.</b> 정의 파일, 그래프, 플러그인, MCP 서버 순서로 구성 요소가 추가됐다.</figcaption>
</figure>

처음에는 Apache Ossie YAML로 지표를 정의하고 git에서 관리하는 구조로 시작했다. 승인 전 정의를 별도 폴더에서 관리하려던 계획은 동일 모델에 대한 변경이 충돌할 수 있어 PR 기반으로 바꿨다. 매출 지표에서 취소 주문 제외 조건을 삭제했을 때 평가셋의 결과가 200에서 1,199로 바뀐 사례도 있었다. SQL 자체는 정상적으로 실행됐기 때문에 PR에서 평가셋 결과까지 비교하는 검사가 필요하다고 판단했다.

Neo4j는 지표와 원천 컬럼 간 계보를 관리하기 위해 도입했다. 승인된 정의와 DB 카탈로그는 변경 주기가 달라 두 레이어로 분리했다.

에이전트는 처음에 OpenAI Agents SDK로 구현했지만 별도 실행 환경과 API 키가 필요했다. 팀원들이 이미 사용하던 Claude Code와 Codex에서 바로 활용할 수 있도록 플러그인으로 전환했다.

플러그인에서 LLM은 질문 해석과 지표 선택을 담당하고, t2s CLI는 지표 정의를 기반으로 SQL 생성·검사·읽기 전용 실행을 처리한다. 정의가 있는 지표를 임의의 집계 SQL로 계산하지 않도록 제한했다. 아래는 Claude Code에서 월별 매출 지표를 조회한 예시다. (도구 출력 일부 생략)

<figure class="tlv">
<div class="tlv tlv-term" data-play>
<div class="bar"><i></i><i></i><i></i>Claude Code</div>
<div class="body"><span class="ln is-cmd"><span class="p">&gt;</span> /text2sql:ask 2018년 1분기 월별 매출 보여줘</span><span class="ln">● Bash(t2s context "2018년 1분기 월별 매출 보여줘")</span><span class="ln is-dim">  ⎿ {"dialect": "sqlite", "readonly_guarantee": "connection",</span><span class="ln is-dim">     "definition": {"name": "olist_sales", "revision": 2, …}, …}</span><span class="ln">● Bash(t2s compile revenue --by orders.order_purchase_timestamp__month</span><span class="ln">       --where "orders.order_purchase_timestamp &gt;= '2018-01-01'"</span><span class="ln">       --where "orders.order_purchase_timestamp &lt; '2018-04-01'"</span><span class="ln">       --order=order_purchase_timestamp__month --run)</span><span class="ln is-dim">  ⎿ {"sql": "SELECT … SUM(CASE WHEN NOT orders.order_status IN ('canceled', 'unavailable') THEN order_items.price END) …",</span><span class="ln is-dim">     "warnings": [], "result": {"ok": true, "rows": [["2018-01-01", 945456.29], ["2018-02-01", 837895.43], ["2018-03-01", 981051.06]], "elapsed_ms": 82.1, …}}</span><span class="ln is-ok">● 답: 2018년 1분기 매출은 1월 945,456.29헤알, 2월 837,895.43헤알, 3월 981,051.06헤알입니다.</span><span class="ln is-ok">  3월이 가장 많고 2월이 가장 적습니다.</span><span class="ln">  적용한 필터: 주문일 2018-01-01 이상, 2018-04-01 미만(근거: 사용자 질문)</span><span class="ln">  검증·수정 내역: 1회에 성공했고 경고는 없었습니다. 미리 정해 둔 지표로 계산해서 별도 검토는 하지 않았습니다.</span></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 정의에 있는 지표로 답할 수 있는 질문은 t2s 호출 두 번으로 끝났고 취소 주문 제외 조건은 정의에서 들어갔다.</figcaption>
</figure>

플러그인으로 옮기면서 기존 정의 에이전트와 그래프 적재 코드는 제외했다. SQL 리뷰 에이전트는 남겼지만 리뷰 단계 자체의 효과는 따로 검증하지 못했다.

Olist의 정의 요약은 4,285자 정도라 전체를 읽어도 부담이 크지 않았다. 다만 테이블이 수천 개로 늘어나는 환경에서도 같은 방식으로 처리하기는 어렵다고 생각해 Graph MCP를 추가했다. 에이전트는 필요한 정의만 검색하고 t2s는 실행용 정의를 직접 받는다. 검색 시점과 실행 시점의 버전이 다르면 SQL 생성 전에 중단하도록 했다.

조인에 따른 중복 집계도 확인했다. 결제 테이블을 조인한 `SUM(price)`는 2017년 10월 매출을 660,179.62에서 689,353.19로 늘렸지만, `AGG()`로 정의된 지표를 조회했을 때는 기존 값이 유지됐다.

---

## 3. 평가셋 실험

평가셋은 팀원들이 각자 문항을 작성하고 교차 리뷰하는 방식으로 만들었다. 나도 두 문항을 작성했다. v0.2는 30문항, v0.3은 난도가 높은 문항을 추가한 49문항이다. Codex CLI의 gpt-6-luna(medium)를 사용했고 SQLite에서 10초·1,000행 제한으로 SQL을 실행해 정답 결과와 비교했다(EX).

### 3.1 개별 실험

먼저 v0.2 30문항에서 조건을 하나씩 변경했다. 각 조건을 한 번씩 실행한 결과다.

| 실험 | 바꾼 조건 | EX | 실행 성공 | 모델 호출 | 전체 토큰 |
|---|---|---:|---:|---:|---:|
| E0 | 없음 (질문·문항 조건·전체 DDL) | 23/30 | 26/30 | 30 | 275,425 |
| A3 | SQL 전에 계획을 먼저 작성 | 23/30 | 25/30 | 60 | 433,793 |
| B2 | 주요 컬럼의 실제 값 예시 | 26/30 | 27/30 | 30 | 332,316 |
| B3 | 지표를 계산식까지 정의한 사전 | 26/30 | 27/30 | 30 | 225,546 |
| B4 | Ossie 정의 조각 3개 검색 | 23/30 | 26/30 | 30 | 307,886 |

B2와 B3가 26/30으로 가장 높았다. 다만 실행 시점과 CLI 버전이 조금씩 달랐고 반복 실험도 하지 않았기 때문에 통합 후보를 선정하는 참고 자료로만 사용했다.

내가 맡은 B4는 Ossie YAML을 23개 조각으로 나누고 질문과 단어가 많이 겹치는 상위 3개를 제공하는 방식이었다. E0와 정답 수는 같았고 토큰 사용량은 오히려 11.8% 늘었다.

실패한 7문항을 다시 확인해 보니 6문항이 실행 시간 초과 또는 출력 컬럼 수 불일치였다. 문제에 업무 정의가 이미 포함된 경우도 있었고, 검색 결과 자체에도 문제가 있었다. 30문항에서 반환한 조각 90개 중 지표 관련 조각은 7개뿐이었으며 전체 지표 조각 8개 중 4개는 한 번도 검색되지 않았다. 단어 중복 개수만 비교하는 방식 대신 Graph MCP에서는 지표명과 동의어의 정확 일치를 우선하고 BM25 점수로 정렬하도록 개선했다.

### 3.2 Ossie YAML과 Graph MCP 비교

팀에서 개별 실험을 조합한 C1~C3도 v0.3 49문항으로 세 번씩 평가했다. 컬럼 설명과 지표 사전을 추가한 C1은 평균 38.67문항, 계획 단계를 추가한 C2는 36.33문항, 실행 오류 수정까지 포함한 C3는 38.33문항이었다. 세 조건 모두 같은 실험에서 측정한 E0(39.33문항)를 넘지 못했다.

별도로 나는 Ossie YAML 전체를 제공하는 방식과 Graph MCP 검색 결과만 제공하는 방식을 비교했다. 동일한 정의 버전을 사용했고 플러그인의 검증·자동 수정 없이 SQL을 한 번 생성해 실행했다.

| 회차 | E0 | Ossie YAML 전체 | Graph MCP 검색 |
|---|---:|---:|---:|
| 1 | 42/49 | 44/49 | 43/49 |
| 2 | 39/49 | 43/49 | 42/49 |
| 3 | 40/49 | 44/49 | 44/49 |
| 정답 합계 | 121/147 | 131/147 | 129/147 |
| 실행 성공 합계 | 136/147 | 138/147 | 133/147 |

<style>
#tlv-3-tokens .tlv-bar-row{grid-template-columns:minmax(0,34%) 1fr 4.4em}
</style>

<figure class="tlv" id="tlv-3-tokens">
<div class="tlv-bars">
  <div class="tlv-bar-row"><span class="k">Ossie YAML 전체</span><span class="tlv-track"><i class="is-mute" style="--w:100%"></i></span><span class="v">203.5만</span></div>
  <div class="tlv-bar-row"><span class="k">Graph MCP 검색</span><span class="tlv-track"><i style="--w:61.5%"></i></span><span class="v">125.1만</span></div>
  <div class="tlv-bar-row"><span class="k">E0</span><span class="tlv-track"><i class="is-mute" style="--w:54.3%"></i></span><span class="v">110.6만</span></div>
</div>
<figcaption class="tlv-cap"><b>그림 3.</b> 세 번 푼 전체 토큰은 Graph MCP 조건이 정의 전체를 넣은 조건보다 38.5% 적었다.</figcaption>
</figure>

Graph MCP는 Ossie YAML 전체를 제공한 조건보다 토큰을 38.5% 적게 사용했고 정답은 2문항 적었다. E0와 비교하면 YAML 전체 제공 시 토큰 84.0% 증가에 정답 10건 증가, Graph MCP는 토큰 13.2% 증가에 정답 8건 증가였다. 다만 Graph MCP의 실행 성공 건수는 YAML 전체 제공보다 5건 적었고, 결제 관련 문항에 우편번호 필드가 검색되는 등 검색 품질도 개선할 부분이 남았다. 두 조건에서 틀리는 문항이 회차마다 달라 정답 수 차이만으로 검색 방식의 우열을 판단하기는 어렵다.

### 3.3 플러그인 평가

플러그인 평가 중에는 JSON 응답 앞에 설명이 붙으면 평가기가 형식 오류로 처리하는 문제도 발견했다. 동일한 실행 기록을 다시 채점하자 108/147에서 119/147로 달라졌다.

실제 SQL 실행 결과를 기준으로 평가기를 수정한 뒤 동일한 플러그인 버전으로 세 번 평가했다. 첫 실행 정답률은 119/147(81.0%), 실행 오류와 결과 컬럼을 바탕으로 수정한 뒤에는 134/147(91.2%)이었다. 신규·기존 고객별 결제액과 저평점 리뷰 비율의 날짜별 차이를 구하는 문항은 세 번 모두 실패했다.

팀원의 A4 방식(SQL 후보를 별도로 생성하고 실행 결과를 비교해 채택하는 방식)도 내 플러그인에 옵션으로 넣어 49문항을 한 번씩 평가했다. 두 후보의 결과가 같으면 세 번째 후보는 생성하지 않는다.

| 모드 | 첫 쿼리 정답 | 수정 전 채택한 쿼리 | 최종 정답 | 문항당 지연 중앙값 |
|---|---:|---:|---:|---:|
| 기본 | 39/49 | 39/49 | 42/49 | 47.77초 |
| A4 | 37/49 | 42/49 | 43/49 | 77.23초 |

A4는 후보 선택 단계에서 5문항을 추가로 맞혔지만 기본 모드에서도 수정 단계에서 3문항을 더 맞혔다. 최종 정답 수 차이는 1문항이고 지연 시간 중앙값은 29.46초 늘어났다. 이 결과를 기준으로 내 플러그인에서는 A4 옵션을 제외했다.

---

## 4. 최종 결과물과 담당한 부분

팀의 최종 결과물은 Codex 플러그인이다. Olist SQLite를 대상으로 자연어 질문에 답하고 결과와 적용한 계산 기준을 함께 제공한다.

<figure class="tlv">
<div class="tlv-flow">
  <div class="tlv-node"><div class="nt">데이터셋 확인</div><div class="ns">조회할 데이터 선택</div></div>
  <div class="tlv-arrow"></div>
  <div class="tlv-node is-mute"><div class="nt">되묻기</div><div class="ns">기준이 갈리는 질문만</div></div>
  <div class="tlv-arrow"></div>
  <div class="tlv-node"><div class="nt">지표 사전 검색</div><div class="ns">질문에 나온 지표 이름</div></div>
  <div class="tlv-arrow"></div>
  <div class="tlv-node"><div class="nt">SQL 후보 실행</div><div class="ns">후보 2~3개·로컬 SQLite</div></div>
  <div class="tlv-arrow"></div>
  <div class="tlv-node"><div class="nt">기준과 열 설명</div><div class="ns">표·차트와 수정 예시</div></div>
</div>
<figcaption class="tlv-cap"><b>그림 4.</b> 팀 최종 플러그인은 기준이 갈리는 질문만 되묻고 지표 사전을 확인한 뒤 SQL 후보를 실행한다.</figcaption>
</figure>

결과에 사용한 계산 기준과 반환 컬럼을 표시하고, 요청한 컬럼이 빠졌으면 누락 여부와 수정 예시도 안내한다. 스터디에서 내가 맡았던 작업은 다음과 같다.

| 구성 | 하는 일 | 만든 쪽 |
|---|---|---|
| 평가셋 v0.2·v0.3 | 문항 작성, 정답 SQL과 교차 리뷰 | 팀 전체 (나는 문항 2개) |
| 방법별 비교 실험 | A 계열·B 계열 실험과 결과 보고 | 팀원별 담당 (나는 B4) |
| 질문 스킬과 로컬 조회 연결 | 되묻기, 지표 사전 검색, 컬럼 설명·지표 사전·주문 상태 코드를 넣은 SQL 후보 생성과 실행 | 팀원 |
| 지표 정의 스킬과 t2s | Ossie 정의 작성·검사, 지표 SQL 생성, SQL 검사와 읽기 전용 실행 | 나 |
| Ossie 정의·Neo4j 게시·Graph MCP | 정의 승인 흐름, 계보, 검색과 실행용 스냅샷 | 나 (플러그인에는 연결 설정 포함) |

가장 아쉬웠던 건 Graph MCP 검색이 최종 질문 처리 경로에 채택되지 않았다는 점이다. 최종 플러그인은 고정된 지표 사전과 컬럼 설명을 사용한다. Olist는 정의의 규모가 작고 실제 비교에서도 전체 정의를 제공한 조건이 2건 더 맞혔기 때문에 현재 데이터셋에서는 합리적인 선택이었다. A4는 내가 만든 플러그인에서는 제외했지만 팀 플러그인에는 기본 옵션으로 포함됐다. 두 플러그인의 평가 조건은 달라 직접 비교하지 않았다.


<figure class="tlv text2sql-poster">
  <img src="/assets/images/text2sql-study-retrospective/presentation-poster-2400.webp"
       srcset="/assets/images/text2sql-study-retrospective/presentation-poster-960.webp 960w"
       sizes="(max-width: 767px) 100vw, 750px"
       width="960" height="1358" loading="lazy" decoding="async"
       alt="Text-to-SQL 분석 에이전트 발표 포스터. 자연어 질문부터 지표 정의 조회, 되묻기, SQL 검증과 실행, 결과 제공까지의 흐름과 배송 지연 분석 예시가 담겨 있다.">
  <figcaption class="tlv-cap">잇츠 스터디 5기 프로젝트 발표 포스터 · <a href="/assets/images/text2sql-study-retrospective/presentation-poster-2400.webp">크게 보기</a></figcaption>
</figure>

---

## 5. 회고

이번 스터디를 하면서 가장 재미있었던 건 지표 정의를 실제 SQL 실행 과정에 연결하는 일이었다. 기존 업무에서도 지표 정의와 컬럼 계보를 관리해 왔는데, Text-to-SQL에서는 여기에 모델이 필요한 정의를 정확히 찾도록 만드는 과정까지 추가됐다. 취소 주문 조건 하나로 결과가 달라지는 사례를 보면서 지표 정의의 변경 관리와 검증도 중요하다는 걸 다시 느꼈다.

반면 Graph MCP는 기대했던 만큼의 결과를 얻지 못했다. 전체 YAML보다 토큰을 적게 사용했지만 E0보다 토큰이 늘었고, 별도의 Graph 조회 경로 비교에서도 전체 DDL 기반 경로보다 입력 토큰이 약 2.4배 많았다. 후자는 지시와 실행 방식이 다른 비교라 원인을 특정하기 어렵고 요청별 토큰 로그도 남아 있지 않았다. 검색 결과가 실제로 필요한 정의를 포함하는지, 어느 단계에서 토큰이 늘어나는지부터 좀 더 자세히 측정해 보고 싶다.

평가 방식도 다시 생각하게 됐다. 평가기의 파싱 오류로 정답 11건이 누락된 적이 있었고, 4문항을 대상으로 응답 형식을 비교했을 때 첫 실행에서는 4대 2였지만 두 번 더 실행하자 두 조건 모두 8문항 중 6문항을 맞혔다. 한두 문항 차이를 가지고 개선 효과라고 판단하기에는 반복 실험이 더 필요했다.

아직 구현하지 못한 부분도 있다. 승인 시점의 컬럼 타입을 저장하지 않아 타입 변경 여부는 UNKNOWN으로 반환하고 있으며, ETL 컬럼 간 계보와 지표 결과 테이블의 계보는 지원하지 않는다. PR 단계의 회귀 검사, YAML 주석·줄바꿈 보존, 벡터 검색도 남아 있다. 다음에는 업무 영역별로 모델이 늘어나는 환경에서 지표 검색 품질과 영역 간 조인 경로를 확인하고, 카탈로그의 스키마 변경 이벤트를 역방향 계보 조회와 연결해 보고 싶다.

<script>
/* tech-log-html viz kit v1 runtime — tabs / steps / term. 요소가 없으면 아무 일도 하지 않는다. JS가 꺼져 있어도 모든 내용은 정적으로 읽힌다 */
(function(){
  if (window.__tlvKit) return; window.__tlvKit = 1;
  function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function tabs(root){
    var panels = root.querySelectorAll(':scope > .tlv-panel'); if (!panels.length) return;
    var list = document.createElement('div'); list.className = 'tlv-tablist'; list.setAttribute('role','tablist');
    var btns = [];
    Array.prototype.forEach.call(panels, function(p, i){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tlv-tab'; b.setAttribute('role','tab');
      b.textContent = p.getAttribute('data-label') || ('탭 ' + (i + 1));
      b.addEventListener('click', function(){ sel(i); });
      b.addEventListener('keydown', function(e){
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length; sel(n); btns[n].focus(); }
      });
      p.setAttribute('role','tabpanel'); btns.push(b); list.appendChild(b);
    });
    function sel(k){ btns.forEach(function(b, j){ b.setAttribute('aria-selected', j === k ? 'true' : 'false'); b.tabIndex = j === k ? 0 : -1; panels[j].hidden = j !== k; }); }
    root.insertBefore(list, root.firstChild); root.classList.add('is-ready'); sel(0);
  }
  function steps(root){
    var items = root.querySelectorAll('.tlv-step-list > li'); if (!items.length) return;
    var targets = root.querySelectorAll('[data-steps]');
    var ctrl = document.createElement('div'); ctrl.className = 'tlv-steps-ctrl';
    var note = document.createElement('div'); note.className = 'tlv-step-note'; note.setAttribute('aria-live','polite');
    var btns = [];
    function mk(label, cls, fn){ var b = document.createElement('button'); b.type = 'button'; b.className = 'tlv-step-btn' + (cls ? ' ' + cls : ''); b.textContent = label; b.addEventListener('click', fn); ctrl.appendChild(b); btns.push(b); return b; }
    mk('전체', 'is-all', function(){ go(0); });
    Array.prototype.forEach.call(items, function(li, i){ mk(String(i + 1), '', function(){ go(i + 1); }); });
    ctrl.appendChild(note);
    function go(k){
      btns.forEach(function(b, j){ b.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
      root.classList.toggle('is-focus', k > 0);
      Array.prototype.forEach.call(targets, function(t){ var on = (' ' + t.getAttribute('data-steps') + ' ').indexOf(' ' + k + ' ') > -1; t.classList.toggle('is-on', on); });
      note.innerHTML = k > 0 ? items[k - 1].innerHTML : (root.getAttribute('data-intro') || '단계 번호를 누르면 해당 구간만 강조한다.');
    }
    root.querySelector('.tlv-step-list').insertAdjacentElement('beforebegin', ctrl); root.classList.add('is-ready'); go(0);
  }
  function term(root){
    if (!root.hasAttribute('data-play') || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var lines = root.querySelectorAll('.ln'); if (!lines.length) return;
    var timer = null;
    function play(){ clearTimeout(timer); root.classList.add('is-playing'); Array.prototype.forEach.call(lines, function(l){ l.classList.remove('is-shown'); }); var i = 0;
      (function next(){ if (i >= lines.length) { root.classList.remove('is-playing'); return; } lines[i].classList.add('is-shown'); i++; timer = setTimeout(next, lines[i - 1].classList.contains('is-cmd') ? 420 : 160); })(); }
    new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) play(); }); }, { threshold: .5 }).observe(root);
  }
  function init(){ each('.tlv-tabs', tabs); each('.tlv-steps', steps); each('.tlv-term', term); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
</script>
