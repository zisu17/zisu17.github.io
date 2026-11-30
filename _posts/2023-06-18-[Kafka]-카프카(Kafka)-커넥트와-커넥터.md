---
title: "[Kafka] Kafka Connect와 Connector로 데이터 옮기기"
excerpt: "Kafka Connect의 실행 구조와 MongoDB·Elasticsearch Sink의 문서 저장 방식을 정리한다."
nav_section: data
nav_topic: pipelines

categories:
  - Data Engineering
tags:
  - Data Engineering
  - Data
  - Kafka Connect
  - MongoDB
  - Elasticsearch

permalink: /data/[Kafka]-카프카(Kafka)-커넥트와-커넥터/

toc: true
toc_sticky: true

date: 2023-06-18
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

## 1. Kafka Connect 구성 요소

Kafka 토픽에 쌓인 데이터를 MongoDB나 Elasticsearch로 옮기려면 토픽을 읽고 대상 시스템에 저장하는 코드가 필요하다. Kafka Connect를 사용하면 시스템별 Connector를 설정해 이 작업을 실행할 수 있다.

Kafka Connect는 Kafka와 외부 시스템 사이에서 데이터를 옮기는 실행 환경이다. 외부 시스템에서 Kafka로 가져오는 것은 Source Connector이고 Kafka에서 외부 시스템으로 보내는 것은 Sink Connector이다.

원천 DB의 변경을 Source가 Kafka 토픽에 발행하면 MongoDB와 Elasticsearch로 보내는 Sink를 각각 구성할 수 있다.

<figure class="tlv" id="tlv-1-connect">
<p class="tlv-scroll-hint" aria-hidden="true">그림을 좌우로 스크롤할 수 있다.</p>
<div class="tlv-scroll" style="--tlv-min:560px" tabindex="0" role="region" aria-label="Source 하나와 Sink 두 개가 Kafka 토픽으로 연결되는 예">
<svg class="tlv-svg" viewBox="0 0 630 194" role="img" aria-label="Source 하나와 Sink 두 개가 Kafka 토픽으로 연결되는 예">
<defs><marker id="tlv-1-connect-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-1-connect-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
<path class="wire" d="M119 95 H140" marker-end="url(#tlv-1-connect-arrow)"/>
<path class="wire" d="M271 95 H292" marker-end="url(#tlv-1-connect-arrow)"/>
<path class="wire-accent" d="M401 95 H434 V44 H464" marker-end="url(#tlv-1-connect-arrow-a)"/>
<path class="wire-accent" d="M401 95 H434 V151 H464" marker-end="url(#tlv-1-connect-arrow-a)"/>
<rect class="box" x="4" y="69" width="115" height="53" rx="4"/><text class="t" x="16" y="91">원천 DB</text><text class="s" x="16" y="110">변경 데이터</text>
<rect class="box" x="143" y="69" width="128" height="53" rx="4"/><text class="t" x="155" y="91">Source</text><text class="s" x="155" y="110">토픽에 쓰기</text>
<rect class="accent" x="295" y="69" width="106" height="53" rx="4"/><text class="t" x="307" y="91">Kafka 토픽</text><text class="s" x="307" y="110">레코드 보관</text>
<rect class="box" x="467" y="18" width="159" height="53" rx="4"/><text class="t" x="479" y="40">MongoDB Sink</text><text class="s" x="479" y="59">컬렉션에 쓰기</text>
<rect class="box" x="467" y="125" width="159" height="53" rx="4"/><text class="t" x="479" y="147">Elasticsearch Sink</text><text class="s" x="479" y="166">인덱스에 쓰기</text>
<text class="l" x="145" y="140">Source와 Sink는 별도 Connector</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> Source가 토픽에 발행한 레코드를 서로 다른 Sink에서 각자의 저장소로 보낼 수 있다.</figcaption>
</figure>

Connector는 설치해서 실행하는 플러그인이다. JSON은 Connector의 이름과 접속 정보, 토픽 등을 지정할 때 사용하는 설정 형식이다.

| 구성 요소 | 역할 |
|---|---|
| Connector | 연결할 시스템과 작업 설정을 관리하고 Task에 작업을 나눔 |
| Task | 실제 데이터를 읽거나 쓰는 실행 단위 |
| Worker | Connector와 Task를 실행하는 프로세스 |
| Converter | Kafka의 바이트 데이터와 Connect 내부 데이터 표현 사이의 직렬화·역직렬화를 담당 |
| SMT | 레코드별로 필드 추출이나 토픽명 변경 같은 간단한 변환을 수행 |
| REST API | 커넥터 생성·상태 조회·일시 중지·재시작 등을 요청 |

Worker가 Connect를 실행하는 프로세스라면 Task는 그 안에서 실제로 데이터를 읽거나 쓰는 작업 단위이다. `tasks.max`는 Task 수의 상한이므로 이 값만큼 항상 생성되는 것은 아니다.

Task가 언제나 Kafka 파티션 하나에 대응하는 것도 아니다. Source는 외부 시스템에서 나눌 수 있는 작업에 따라 병렬성이 달라진다. Sink는 토픽의 파티션을 Task에 배정한다. 파티션이 3개라면 `tasks.max=10`으로 설정해도 동시에 데이터를 읽는 Task는 최대 3개이다. Task 하나가 여러 파티션을 맡을 수도 있다.

### 1.1 Connector 등록과 상태 확인

분산 모드에서는 REST API로 Connector를 등록하고 상태를 확인한다. 등록할 때는 최상위에 `name`과 `config`가 있는 JSON 파일을 준비한다. `name`에는 Connector 이름을 넣고 `config` 안에 클래스와 토픽, 접속 정보 등을 넣는다. 시스템별 설정은 아래 MongoDB와 Elasticsearch 예제를 참고하면 된다.

아래는 이 파일을 `connector.json`으로 저장하고 Connect REST API를 로컬 8083 포트로 열어 둔 경우의 예시이다.

```bash
# 요청을 받은 Worker에 설치된 Connector 플러그인
curl -sS http://localhost:8083/connector-plugins

# connector.json의 설정으로 Connector 등록
curl -sS -X POST -H 'Content-Type: application/json' \
  --data @connector.json http://localhost:8083/connectors

# 등록된 Connector 이름 목록
curl -sS http://localhost:8083/connectors

# mongo-sink라는 이름으로 등록한 Connector와 Task의 상태
curl -sS http://localhost:8083/connectors/mongo-sink/status
```

`/connector-plugins`에 나온다고 이미 실행 중인 것은 아니다. 설치된 플러그인으로 Connector를 등록해야 작업이 시작된다. 상태를 볼 때도 Connector만 `RUNNING`인지 확인하지 말고 각 Task의 상태를 함께 확인한다. Task가 `FAILED`라면 응답의 오류 내용과 Worker 로그를 살펴본다.

---

## 2. MongoDB Sink Connector

MongoDB Sink Connector는 Kafka 토픽의 레코드를 MongoDB 문서로 저장한다. 먼저 [MongoDB Kafka Connector](https://www.mongodb.com/docs/kafka-connector/current/)를 Connect Worker의 플러그인 경로에 설치하고 Worker가 커넥터 클래스를 인식하는지 확인한다.

2023년 실습에서는 연결 정보와 컬렉션을 지정한 뒤 문서 ID와 쓰기 방식을 따로 설정했다. 속성의 지원 범위는 Connector 버전에 따라 달라진다.

### 2.1 MongoDB 주요 설정

| 속성 | 설명 |
|---|---|
| `name` | 커넥터 인스턴스 이름 |
| `connector.class` | 실행할 MongoDB Sink Connector 클래스 |
| `topics` | 읽을 Kafka 토픽 |
| `connection.uri` | MongoDB 접속 URI |
| `database`·`collection` | 저장할 데이터베이스와 컬렉션 |
| `tasks.max` | 생성할 Task 수의 상한 |
| `document.id.strategy` | MongoDB 문서의 `_id`를 만드는 전략 |
| `writemodel.strategy` | 같은 `_id`의 문서를 삽입·교체·갱신하는 방식 |
| `post.processor.chain` | MongoDB에 쓰기 전에 적용할 후처리 체인 |
| `max.batch.size` | 한 번의 쓰기에 묶을 레코드 수 |
| `delete.on.null.values` | 키가 있고 value가 null인 레코드를 삭제 요청으로 처리할지 여부 |

`ProvidedInValueStrategy`는 value 문서의 `_id`를 사용한다. 이 전략을 쓰려면 value에 실제로 `_id`가 있어야 한다. `ReplaceOneDefaultStrategy`는 같은 `_id`의 문서를 교체하고 없으면 삽입하는 방식이다.

`document.id.strategy.overwrite.existing`은 ID 전략이 기존 `_id`를 덮어쓸지를 정한다. 문서 전체를 교체할지는 `writemodel.strategy`에서 정한다. 이름이 비슷해도 서로 다른 설정이다.

`max.batch.size=0`은 무한히 레코드를 모은다는 뜻이 아니다. Connector가 받은 배치를 추가로 나누지 않고 한 번의 bulk write로 처리한다는 뜻이다.

`key.converter`와 `value.converter`는 Kafka에 저장된 직렬화 형식에 맞춘다. 스키마 없이 저장한 JSON 객체를 Connect 객체로 읽으려면 `JsonConverter`와 `schemas.enable=false`를 사용한다. `StringConverter`는 문자열로 읽기 때문에 같은 결과가 나오지 않는다. `schemas.enable`도 모든 Converter가 공통으로 사용하는 옵션은 아니다.

`group.id`를 볼 때는 Connect Worker 클러스터의 그룹과 Sink의 컨슈머 그룹을 구분해야 한다. Sink의 그룹은 기본적으로 Connector 이름을 바탕으로 만들어진다. 재정의가 필요하면 Worker의 허용 정책과 `consumer.override.group.id` 지원을 확인한다.

### 2.2 MongoDB 전송 결과

실습에서는 Kafka 토픽의 레코드가 대상 MongoDB 컬렉션에 저장된 것을 확인했다. 문서의 `_id`로 어떤 레코드가 저장됐는지 대조할 수 있다.

---

## 3. Elasticsearch Sink Connector

Elasticsearch Sink Connector는 Kafka 레코드를 Elasticsearch 문서로 저장한다. [커넥터 설치 문서](https://docs.confluent.io/kafka-connectors/elasticsearch/current/index.html)를 참고해 Worker에 플러그인을 설치한다.

### 3.1 문서 ID와 value 변환

`key.ignore=true`이면 Kafka key 대신 토픽·파티션·오프셋으로 문서 ID를 만든다. `schema.ignore=true`는 Connect 스키마로 Elasticsearch 매핑을 만들지 않는다는 설정이다. 문서 구조를 검사하지 않는다는 뜻은 아니다.

`ExtractField$Value`로 `_id`를 꺼내면 value 전체가 그 필드 값으로 바뀐다. 이것만으로 Elasticsearch 문서 ID가 설정되지는 않는다. value의 다른 필드를 유지하면서 `_id`를 문서 ID로 쓰려면 key를 만든 뒤 `key.ignore=false`로 설정한다.

예를 들어 value가 `{"_id": "post-1", "title": "Kafka"}`라면 `_id`를 key로 복사한 뒤 그 안에서 문자열을 추출한다. Elasticsearch의 `_id`는 메타데이터이므로 value의 `_id`는 제거하고 나머지 필드를 문서 본문으로 보낸다. 아래는 Connector 설정의 일부이다.

```json
{
  "key.ignore": "false",
  "schema.ignore": "true",
  "value.converter": "org.apache.kafka.connect.json.JsonConverter",
  "value.converter.schemas.enable": "false",
  "transforms": "MakeKey,ExtractKey,DropId",
  "transforms.MakeKey.type": "org.apache.kafka.connect.transforms.ValueToKey",
  "transforms.MakeKey.fields": "_id",
  "transforms.ExtractKey.type": "org.apache.kafka.connect.transforms.ExtractField$Key",
  "transforms.ExtractKey.field": "_id",
  "transforms.DropId.type": "org.apache.kafka.connect.transforms.ReplaceField$Value",
  "transforms.DropId.exclude": "_id"
}
```

`MakeKey`가 `{"_id": "post-1"}` 형태의 key를 만들고 `ExtractKey`가 여기서 `"post-1"`만 꺼낸다. 마지막으로 `DropId`가 value의 `_id`를 제거한다. 문서 ID는 `post-1`이 되고 본문에는 `{"title": "Kafka"}`가 남는다.

<figure class="tlv" id="tlv-3-document-id">
<div class="tlv-flow">
<div class="tlv-node"><div class="nt">ValueToKey</div><div class="ns">key = {&quot;_id&quot;: &quot;post-1&quot;}</div></div>
<div class="tlv-arrow" aria-hidden="true"></div>
<div class="tlv-node is-accent"><div class="nt">ExtractField$Key</div><div class="ns">key = &quot;post-1&quot;</div></div>
<div class="tlv-arrow" aria-hidden="true"></div>
<div class="tlv-node"><div class="nt">value에서 ID 제거</div><div class="ns">value = {&quot;title&quot;: &quot;Kafka&quot;}</div></div>
<div class="tlv-arrow" aria-hidden="true"></div>
<div class="tlv-node is-good"><div class="nt">Elasticsearch</div><div class="ns">ID는 post-1</div></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> ID를 key에 복사한 다음 value에서 지우면 문서 ID와 본문을 따로 구성할 수 있다.</figcaption>
</figure>

이 설정은 value에 `_id`가 들어 있는 경우를 전제로 한다. `connection.url`과 `topics`, `connector.class` 같은 필수 설정은 별도로 지정한다.

`type.name`과 `index.name` 같은 속성은 Connector와 Elasticsearch 버전에 따라 지원 여부가 다르다. 매핑 타입과 토픽·인덱스 연결 방식은 설치한 버전의 설정 문서를 확인한다. 잘못된 문서를 무시하도록 설정하면 일부 데이터가 저장되지 않을 수 있다. 오류를 어디에 남길지와 해당 데이터를 어떻게 처리할지도 정해야 한다.

### 3.2 Elasticsearch 전송 결과

실습에서는 Kafka 토픽의 레코드가 Elasticsearch 문서로 저장된 것을 확인했다. 위의 `post-1`은 key 변환 과정을 설명하기 위한 예시 값이다.

---

## 4. 정리

Connect는 데이터를 옮기는 실행 환경이고 Connector는 외부 시스템별 플러그인이다. 연결이 되더라도 원하는 문서가 그대로 저장되는지는 별도로 확인해야 한다. Converter가 읽은 데이터의 형태와 SMT 적용 결과를 먼저 확인하고 대상 시스템의 문서 ID와 내용을 비교하면 된다.

**참고 자료**

- [Apache Kafka 3.0 Connect 사용자 가이드](https://kafka.apache.org/30/kafka-connect/user-guide/)
- [MongoDB Sink Connector 설정](https://www.mongodb.com/docs/kafka-connector/current/sink-connector/configuration-properties/all-properties/)
- [MongoDB 쓰기 전략](https://www.mongodb.com/docs/kafka-connector/current/sink-connector/fundamentals/write-strategies/)
- [Elasticsearch Sink Connector 13.1 설정](https://docs.confluent.io/kafka-connectors/elasticsearch/13.1/configuration_options.html)
- [ExtractField와 ValueToKey 변환](https://docs.confluent.io/cloud/current/connectors/transforms/extractfield.html)
- [ReplaceField로 필드 제외하기](https://docs.confluent.io/kafka-connectors/transforms/current/replacefield-ak.html)
- [Elasticsearch 문서 메타데이터](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/document-metadata-fields)
