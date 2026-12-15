---
title: "[Text2SQL] Text-to-SQL 분석 에이전트 개발 스터디 회고"
excerpt: "Text-to-SQL 분석 에이전트 스터디에서 시맨틱 정의, GraphDB, 플러그인, Graph MCP로 구조를 바꿔 온 과정과 평가셋 실험 결과, 남은 문제를 회고로 정리한다."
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
last_modified_at: 2026-12-10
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

## 1. 들어가며

Text-to-SQL 분석 에이전트를 만드는 스터디가 막바지에 왔다. 우리 팀은 전체 17개 팀 중 본선에 오른 6개 팀에 들었다. 12월 16일 수요일 발표회를 거쳐 최종 3개 팀이 선발될 예정이다. 발표 전에 그동안 무엇을 왜 바꿨는지 적어 둔다.

데이터 모델을 설계하다 보면 현업 담당자만 아는 지표 기준을 자주 만난다. 같은 매출이라도 어떤 주문 상태를 빼는지와 기간을 주문일로 자르는지 배송일로 자르는지는 테이블 구조만 봐서는 알 수 없다. LLM이 SQL을 잘 쓰더라도 이 기준을 모르면 실행은 되지만 틀린 숫자를 낼 수 있다. 스터디에 참여한 건 이 문제를 직접 다뤄 보고 싶어서였다.

스터디는 리더를 포함한 여덟 명이 공개 데이터셋 Olist의 주문 데이터로 진행했다. 공통 평가셋으로 기준선(E0)을 잰 뒤 각자 방법 하나씩을 맡아 E0와 비교했다. SQL을 만드는 과정을 바꾸는 쪽이 A 계열이고 모델에 DB의 의미를 알려 주는 쪽이 B 계열이다. 나는 질문과 관련된 정의 조각만 검색해 넣는 B4를 맡았고 팀 안에서는 시맨틱 레이어와 검색을 담당했다. 팀원들의 실험은 이름 없이 실험 번호로만 적는다.

사람이 데이터 요청에 답할 때는 결과와 함께 어떤 조건으로 뽑았는지를 적어 보낸다. 에이전트의 답에도 그 설명이 붙어야 업무에 쓸 수 있다고 봤다. 그래서 만들면서 세 가지를 지키려고 했다. 계산 기준은 모델이 추측하지 않고 사람이 승인한 정의에서 가져온다. 정의된 지표는 정의대로만 계산하고 DB는 읽기만 한다. 답에는 어떤 지표와 조건, 정의 버전을 썼는지 남긴다. 뒤에 나오는 구조 변경은 대부분 이 세 가지를 지키다가 생긴 문제를 푼 과정이다.

---

## 2. 구조가 바뀐 과정

설계 세부는 11월에 쓴 네 편에 나눠 정리했다. 여기서는 단계마다 무엇이 걸려서 다음으로 넘어갔는지만 적는다.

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

처음 정한 것은 정의를 어떤 형식으로 쓰고 누가 승인하느냐였다. 형식은 시맨틱 모델을 도구와 상관없이 주고받기 위한 공통 YAML인 Apache Ossie로 정했다. 아직 개발판 스펙이라 형식이 바뀔 수 있다는 점은 감수했다. 오래 고민한 건 승인 쪽이다. 승인 전 정의를 초안 폴더에 모으려다가 두 사람이 같은 모델을 고치면 모델 파일 사본끼리 충돌한다는 걸 알고 git 브랜치로 바꿨다. 그러면 PR이 곧 승인 요청이 된다.

정의 에이전트를 평가하던 중에는 매출 지표에서 취소 주문 제외 조건 하나를 지우자 골든셋 문항의 전체 기간 매출이 200에서 1,199로 바뀌는 것을 봤다. SQL은 오류 없이 돌았다. 검토자가 PR의 SQL 식만 읽고 이런 차이를 잡기는 어렵다고 보고 PR마다 골든셋 답이 어떻게 바뀌는지 붙이는 검사를 계획했다.

정의를 그래프에 넣은 건 계보가 필요해서였다. 에이전트가 매출 지표를 찾으면 그 지표가 어느 컬럼을 읽는지까지 따라 내려갈 수 있어야 한다. 반대로 `orders.order_id`가 바뀌면 영향받는 지표를 거슬러 찾을 수 있어야 한다. 파이프라인에서 컬럼 계보를 다루던 것과 같은 문제라 이 부분은 익숙했다. 다만 정의는 승인될 때 버전 단위로 바뀌고 DB 카탈로그는 수집할 때마다 바뀐다. 그래서 둘을 한 노드에 합치지 않고 두 층으로 나눠 이었다.

처음 만든 에이전트는 OpenAI Agents SDK로 만든 독립형 프로그램이었다. 에이전트마다 쓸 수 있는 도구를 나눌 수 있어서 골랐는데 팀원들이 쓰려면 프로그램을 따로 띄우고 API 키를 설정해야 했다. 팀원 대부분은 이미 Claude Code나 Codex를 쓰고 있었다. 대화와 권한 확인은 그쪽에 맡기고 Text-to-SQL에 필요한 절차와 계산만 플러그인으로 옮겼다.

플러그인을 만들면서 가장 신경 쓴 건 숫자를 누가 만드느냐였다. 질문 해석과 지표 선택, 재시도, 답변 작성은 LLM이 맡는다. 지표 SQL 생성과 SQL 검사, 읽기 전용 실행은 LLM을 쓰지 않는 명령줄 도구 t2s가 맡는다. 정의 파일이 있으면 모델이 직접 쓴 집계 SQL은 t2s가 거절한다. 모델이 매출을 `SUM(price)`로 직접 계산하면 취소 주문까지 더해지지만 지표 이름으로 부르면 정의에 적힌 제외 조건이 SQL에 들어간다. 아래는 Claude Code에서 정의된 지표로 답한 실행 기록이다. 도구 출력과 답변의 표 부분은 줄였다.

<figure class="tlv">
<div class="tlv tlv-term" data-play>
<div class="bar"><i></i><i></i><i></i>Claude Code</div>
<div class="body"><span class="ln is-cmd"><span class="p">&gt;</span> /text2sql:ask 2018년 1분기 월별 매출 보여줘</span><span class="ln">● Bash(t2s context "2018년 1분기 월별 매출 보여줘")</span><span class="ln is-dim">  ⎿ {"dialect": "sqlite", "readonly_guarantee": "connection",</span><span class="ln is-dim">     "definition": {"name": "olist_sales", "revision": 2, …}, …}</span><span class="ln">● Bash(t2s compile revenue --by orders.order_purchase_timestamp__month</span><span class="ln">       --where "orders.order_purchase_timestamp &gt;= '2018-01-01'"</span><span class="ln">       --where "orders.order_purchase_timestamp &lt; '2018-04-01'"</span><span class="ln">       --order=order_purchase_timestamp__month --run)</span><span class="ln is-dim">  ⎿ {"sql": "SELECT … SUM(CASE WHEN NOT orders.order_status IN ('canceled', 'unavailable') THEN order_items.price END) …",</span><span class="ln is-dim">     "warnings": [], "result": {"ok": true, "rows": [["2018-01-01", 945456.29], ["2018-02-01", 837895.43], ["2018-03-01", 981051.06]], "elapsed_ms": 82.1, …}}</span><span class="ln is-ok">● 답: 2018년 1분기 매출은 1월 945,456.29헤알, 2월 837,895.43헤알, 3월 981,051.06헤알입니다.</span><span class="ln is-ok">  3월이 가장 많고 2월이 가장 적습니다.</span><span class="ln">  적용한 필터: 주문일 2018-01-01 이상, 2018-04-01 미만(근거: 사용자 질문)</span><span class="ln">  검증·수정 내역: 1회에 성공했고 경고는 없었습니다. 미리 정해 둔 지표로 계산해서 별도 검토는 하지 않았습니다.</span></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 정의에 있는 지표로 답할 수 있는 질문은 t2s 호출 두 번으로 끝났고 취소 주문 제외 조건은 정의에서 들어갔다.</figcaption>
</figure>

대신 포기한 것도 있다. 독립형에 있던 정의 에이전트와 그래프 적재 코드는 플러그인에서 빠졌다. 별도 에이전트는 SQL 리뷰어 하나만 남겼는데 이 리뷰어가 정답률에 얼마나 도움이 되는지는 끝내 재 보지 못했다.

플러그인은 로컬 정의 파일에서 지표를 찾았다. Olist는 정의 요약이 4,285자라 통째로 읽어도 문제가 없다. 테이블이 수천 개인 환경이라면 질문과 상관없는 정의까지 모델 입력에 들어간다. 그래서 그래프 검색과 상세 조회를 MCP 도구로 열었다. 에이전트는 검색 결과와 필요한 상세만 읽고 SQL을 만들 때 쓰는 실행용 정의 전체는 t2s가 서버에서 직접 받는다. 검색한 직후 새 정의가 게시되면 검색에서 본 기준과 SQL에 쓰는 기준이 어긋난다. 그래서 검색 결과에 정의 버전을 넣고 t2s는 버전이 다르면 SQL을 만들기 전에 멈추게 했다. 이 단계에서 지역별 매출을 확인할 때는 결제 테이블까지 조인한 `SUM(price)`가 2017년 10월 매출을 660,179.62에서 689,353.19로 부풀렸다. 지표를 `AGG()`로 부른 쿼리는 결제 테이블을 붙이기 전과 같은 값을 냈다.

---

## 3. 평가셋으로 확인한 것

평가셋은 팀원이 각자 낸 문항을 서로 검토해 만들었고 나도 두 문항을 냈다. 처음 고정한 v0.2는 30문항이었고 나중에 어려운 문항 19개를 더해 v0.3 49문항이 됐다. 채점은 생성한 SQL을 SQLite에서 10초·1,000행 제한으로 실행해 정답 결과와 같은지 보는 실행 정확도(EX)로 했다. 모델은 Codex CLI의 gpt-6-luna(medium)로 맞췄다.

### 3.1 방법을 하나씩 바꿔 본 1회차

v0.2 30문항에서 조건을 하나씩만 바꿔 E0와 비교했다. 조건마다 한 번씩 실행한 결과다.

| 실험 | 바꾼 조건 | EX | 실행 성공 | 모델 호출 | 전체 토큰 |
|---|---|---:|---:|---:|---:|
| E0 | 없음 (질문·문항 조건·전체 DDL) | 23/30 | 26/30 | 30 | 275,425 |
| A3 | SQL 전에 계획을 먼저 작성 | 23/30 | 25/30 | 60 | 433,793 |
| B2 | 주요 컬럼의 실제 값 예시 | 26/30 | 27/30 | 30 | 332,316 |
| B3 | 지표를 계산식까지 정의한 사전 | 26/30 | 27/30 | 30 | 225,546 |
| B4 | Ossie 정의 조각 3개 검색 | 23/30 | 26/30 | 30 | 307,886 |

실제 값 예시(B2)와 지표 사전(B3)이 26/30으로 가장 높았다. 다만 조건마다 실행 시점과 Codex CLI 버전이 조금씩 달랐고 같은 점수 안에서도 새로 맞힌 문항과 새로 틀린 문항이 섞여 있었다. 그래서 이 점수는 다음 회차에 무엇을 묶어 볼지 고르는 데만 썼다.

내가 맡은 B4는 E0와 같은 23/30에 토큰만 11.8% 늘었다. Ossie YAML을 23개 조각으로 나누고 질문과 단어가 많이 겹치는 상위 3개를 넣는 방식이었다. 모델을 다시 부르지 않고 입력과 검색 기록만 다시 봤다. 실패 7건 중 6건은 실행 시간 초과와 출력 열 개수 불일치였다. 의미 설명을 더 붙인다고 느린 쿼리나 SELECT의 열 개수가 고쳐지지는 않았다. 문항 조건에 이미 업무 정의가 적혀 있어서 YAML 설명이 같은 내용을 한 번 더 보여 주는 데 그친 문항도 있었다. 검색도 기대만큼 지표를 고르지 못했다. 30문항에서 고른 90개 조각 중 지표 조각은 7개였고 지표 조각 8개 중 4개는 한 번도 뽑히지 않았다. 겹치는 단어 수만 세는 방식이라 단어를 많이 담은 긴 조각이 유리할 수 있었다. Graph MCP의 검색은 단어 겹침을 세는 대신 이름과 동의어가 정확히 맞는 후보를 먼저 두고 그 안에서 BM25 점수로 정렬하게 만들었다.

### 3.2 정의를 넣는 방식 비교

팀은 개별 실험의 방법을 묶은 통합 후보를 v0.3 49문항으로 세 번씩 돌렸다. 컬럼 설명과 지표 사전을 합친 C1과 여기에 계획 단계를 더한 C2, 실행 오류를 한 번 고치는 단계까지 더한 C3를 만들었다. 같은 묶음에서 새로 잰 E0 평균이 39.33문항이었고 C1은 38.67, C2는 36.33, C3는 38.33문항이었다. 셋 다 E0를 넘지 못해서 팀은 E0가 맞히고 통합 후보가 틀린 문항을 하나씩 다시 봤다.

나는 B4를 이어서 정의를 넣는 방식만 바꾼 비교를 따로 했다. Ossie YAML 조건은 데이터셋·필드·승인 지표·승인 조인 정의를 한꺼번에 넣었다. Graph MCP 조건은 같은 정의 버전의 스냅샷에서 검색기가 문항마다 고른 정보만 넣었다. 두 조건 모두 SQL을 한 번 만들어 실행했고 플러그인의 검증이나 자동 수정은 붙이지 않았다.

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

E0와 비교하면 정의 전체를 넣은 조건은 토큰을 84.0% 더 써서 10건을 더 맞혔고 Graph MCP 조건은 13.2% 더 써서 8건을 더 맞혔다. 두 조건의 2건 차이는 한쪽만 맞힌 문항이 회차마다 달라서 검색 때문에 놓쳤다고 단정하기 어렵다. 실행 성공은 Graph MCP 쪽이 5건 적었다. 검색기가 고른 정보에는 결제 문항에 우편번호 필드가 끼는 것처럼 관련이 낮은 항목도 섞여 있었다.

### 3.3 플러그인 전체 흐름 평가

플러그인 전체 흐름을 평가할 때는 평가기부터 다시 봐야 했다. 한 버전의 첫 집계가 108/147로 나왔는데 질의 계획에 설명 문장이 붙자 JSON 하나만 읽던 평가기가 형식 오류로 처리한 탓이었다. 같은 규칙으로 계획을 뽑아 다시 채점하니 119/147이었다. 그 뒤 실제 실행 결과를 채점하도록 평가기를 고치고 한 플러그인 버전으로 세 번 평가했다. 첫 실행 기준으로는 119/147(81.0%)을 맞혔고 실행 오류와 결과 열 이름을 보고 SQL을 고친 뒤에는 134/147(91.2%)을 맞혔다. 신규·기존 고객별 결제액 문항과 저평점 리뷰 비율의 날짜별 차이 문항은 세 번 다 틀렸다.

팀원이 실험한 A4는 같은 질문으로 SQL 후보를 따로 만들고 실행 결과를 보고 하나를 고르는 방식이다. 두 후보의 결과가 같으면 세 번째는 만들지 않는다. 이걸 내 플러그인에 옵션으로 넣고 49문항을 한 번씩 풀어 봤다.

| 모드 | 첫 쿼리 정답 | 수정 전 채택한 쿼리 | 최종 정답 | 문항당 지연 중앙값 |
|---|---:|---:|---:|---:|
| 기본 | 39/49 | 39/49 | 42/49 | 47.77초 |
| A4 | 37/49 | 42/49 | 43/49 | 77.23초 |

A4는 후보를 고르는 단계에서 5건을 만회했다. 기본 모드도 SQL을 고치는 단계에서 3건을 더 맞혀서 최종 차이는 한 문항이었다. 지연 중앙값은 29.46초 길었다. 한 문항 차이에 비해 기다리는 시간이 너무 늘어서 내 플러그인에서는 이 옵션을 뺐다.

---

## 4. 최종 에이전트와 내가 맡은 부분

팀의 최종 결과물은 Codex 플러그인이다. 사용자가 Codex에서 업무 질문을 하면 플러그인이 로컬 Olist SQLite에서 계산한 표와 함께 적용한 기준을 보여 준다.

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

답에는 현업 말로 쓴 계산 기준과 실제로 반환한 열 목록이 붙는다. 요청한 열이 빠졌으면 빠졌다고 적고 사용자가 기준을 고칠 수 있게 수정 예시를 한 줄 덧붙인다. 이 플러그인에는 팀원들의 실험 결과와 내가 만든 부분이 같이 들어갔다.

| 구성 | 하는 일 | 만든 쪽 |
|---|---|---|
| 평가셋 v0.2·v0.3 | 문항 작성, 정답 SQL과 교차 리뷰 | 팀 전체 (나는 문항 2개) |
| 방법별 비교 실험 | A 계열·B 계열 실험과 결과 보고 | 팀원별 담당 (나는 B4) |
| 질문 스킬과 로컬 조회 연결 | 되묻기, 지표 사전 검색, 컬럼 설명·지표 사전·주문 상태 코드를 넣은 SQL 후보 생성과 실행 | 팀원 |
| 지표 정의 스킬과 t2s | Ossie 정의 작성·검사, 지표 SQL 생성, SQL 검사와 읽기 전용 실행 | 나 |
| Ossie 정의·Neo4j 게시·Graph MCP | 정의 승인 흐름, 계보, 검색과 실행용 스냅샷 | 나 (플러그인에는 연결 설정 포함) |

가장 오래 붙잡고 있던 Graph 검색은 최종 질문 경로에 들어가지 못했다. 팀 플러그인은 질문을 받을 때 Graph 검색 대신 파일로 고정한 지표 사전과 컬럼 설명을 쓴다. Olist는 정의가 작아서 통째로 넣어도 입력 크기가 문제 되지 않았고 3.2의 비교에서도 정의 전체를 넣은 쪽이 2건 더 맞혔다. 아쉽지만 납득이 가는 결정이었다. 후보 선택(A4)은 내 플러그인에서는 뺐지만 팀 플러그인에서는 기본으로 켜 둔다. 두 판단은 서로 다른 비교에서 나왔고 같은 조건에서 다시 맞춰 보지는 못했다.

---

## 5. 남은 문제

해결하지 못했거나 재 보지 못한 것이 아직 많다.

- 정의를 승인할 때 컬럼 타입을 저장하지 않아서 타입이 바뀌었는지는 UNKNOWN으로만 나온다.
- 지표 결과를 테이블로 저장하는 경우의 계보와 ETL의 컬럼 간 계보는 만들지 않았다.
- 검색은 전문 검색만 쓴다. 승인된 정의의 임베딩을 저장해 벡터 검색을 섞는 방식은 설계만 했다.
- PR 단계의 골든셋 회귀 검사와 주석·줄바꿈을 보존하는 YAML 저장은 첫 설계 글에서 남은 과제로 적은 상태다.
- 같은 49문항에서 Graph 조회를 거친 경로는 전체 DDL로 바로 SQL을 만드는 경로보다 입력 토큰을 약 2.4배 썼다. 두 경로는 지시와 실행 방식이 달라 직접 비교는 아니다. 당시 로그에 요청별 토큰이 남지 않아 어디서 늘었는지 나눠 보지 못했다.
- 신규·기존 고객별 결제액 문항과 저평점 리뷰 비율의 날짜별 차이 문항은 세 번 다 틀렸다.
- SQL 리뷰 에이전트의 효과는 재 보지 못했다.

확장은 정의가 커지는 쪽으로 생각하고 있다. 지금은 여러 모델이 전문 검색 인덱스 하나를 같이 쓴다. 모델이 늘면 검색에서 읽고 걸러야 할 후보도 늘어난다. 업무 영역별로 모델을 나누면 한 번에 받는 스냅샷은 작아지지만 여러 영역에 걸친 지표의 조인 경로를 어떻게 찾을지가 새 문제가 된다. 다음 모델을 붙일 때는 찾는 지표가 첫 검색 결과에 들어오는지부터 기록해서 기본 반환 건수를 정하려고 한다. 카탈로그 수집기는 스키마 변경 이벤트를 남기도록 설계해 두었다. 이걸 역방향 계보 조회와 묶으면 컬럼이 바뀔 때 영향받는 지표를 PR 단계에서 보여 줄 수 있을 것 같은데 아직 연결하지 못했다.

---

## 6. 돌아보며

가장 많이 바뀐 건 지표 정의를 대하는 방식이다. 처음에는 정의를 에이전트에게 건네는 설명 문서 정도로 생각했다. 만들어 보니 정의는 SQL을 만드는 입력이었다. 조건 하나를 지우면 답이 바뀌고 검색과 실행 사이에 정의가 바뀌면 한 답에 두 기준이 섞인다. 그래서 테이블 스키마를 바꿀 때 쓰던 PR 검토와 회귀 검사, 버전, 계보를 정의에도 하나씩 붙이게 됐다. 데이터 엔지니어로 하던 일이 시맨틱 정의에도 그대로 필요했다.

평가기의 파싱 규칙 하나 때문에 정답 11건이 형식 오류로 잡힌 뒤로는 평가 숫자도 한 번 더 의심했다. 응답 형식을 네 문항으로 비교했을 때는 첫 실행에서 4개 대 2개로 갈렸는데 두 번 더 돌리자 두 조건 모두 8개 중 6개를 맞혔다. 이후로는 한 번 돌린 1~2문항 차이로 결론을 내지 않고 같은 조건에서 반복하거나 문항별로 무엇이 바뀌었는지부터 봤다.

데이터 플랫폼 입장에서 보면 에이전트는 사용자 하나다. 모델에게는 질문 해석과 지표 선택, 재시도, 답변 작성을 맡겼고 숫자를 만드는 SQL과 검사, 실행은 같은 입력에 같은 결과를 내는 코드로 남겼다. 읽기 전용 접속과 SQL 검사, 정의되지 않은 집계의 거절은 사람 사용자에게 권한을 나눠 주던 일과 크게 다르지 않았다.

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
