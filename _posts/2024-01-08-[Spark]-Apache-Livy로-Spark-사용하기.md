---
title: "[Spark] Livy REST API로 Spark 작업 실행하기"
excerpt: "대화형 세션과 배치 제출의 차이 및 Livy API에서 Spark 실행 상태를 확인하는 절차를 정리한다."
nav_section: data
nav_topic: processing

categories:
  - Data Engineering
tags:
  - Data Engineering
  - Data
  - Spark
  - Apache Livy
  - REST API

permalink: /data/[Data]-Apache-Livy로-Spark-사용하기/

toc: true
toc_sticky: true

date: 2024-01-08
last_modified_at: 2026-12-08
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

## 1. Apache Livy의 역할

Apache Livy는 REST API로 Spark 작업을 실행하고 상태와 결과를 조회하는 서비스이다. 애플리케이션은 HTTP 요청으로 코드를 제출할 수 있다.

클라이언트는 Livy에 HTTP 요청을 보내고 실제 계산은 Spark 드라이버와 Executor가 수행한다. 자원 할당은 Spark가 연결한 YARN이나 Kubernetes 같은 클러스터 매니저의 역할이다.

클라이언트에서 Spark 클러스터의 내부 구성까지 직접 다루지 않아도 된다는 장점이 있다. 다만 REST API라는 이유만으로 인증과 권한 관리가 해결되지는 않는다. 실제 서비스에서는 인증과 네트워크 접근 범위도 별도로 설정해야 한다.

---

## 2. 대화형 세션과 배치 작업

REST API를 호출하기 전에 여러 코드가 실행 상태를 공유해야 하는지 정한다. 대화형 세션에는 코드 문자열을 제출한다. 독립 실행할 Python 또는 JAR 애플리케이션은 배치에 파일 경로를 전달한다.

<figure class="tlv" id="tlv-2-submission">
<div class="tlv-compare">
<div class="tlv-col"><div class="hd">대화형 세션</div><div class="bd"><p><code>POST /sessions</code>로 세션을 만든다.</p><p><code>POST /sessions/{id}/statements</code>로 코드를 제출한 뒤 statement ID로 결과를 조회한다.</p></div></div>
<div class="tlv-col"><div class="hd">배치 작업</div><div class="bd"><p><code>POST /batches</code>로 Spark가 읽을 파일 경로를 제출한다.</p><p>응답의 배치 ID로 상태와 로그를 조회한다.</p></div></div>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 대화형 세션과 배치 작업은 제출 대상과 결과를 조회할 ID가 다르다.</figcaption>
</figure>

세션이 살아 있는 동안 같은 실행 환경의 변수와 SparkContext를 이어서 사용할 수 있다.

---

## 3. 세션 생성과 코드 실행

아래는 Livy 서버와 Spark 연동이 준비된 환경에서 실행하는 클라이언트 예제이다. `BASE_URL`은 자신의 Livy 주소로 바꾼다. `requests` 패키지도 필요하다.

<figure class="tlv" id="tlv-3-states">
<p class="tlv-scroll-hint" aria-hidden="true">그림을 좌우로 스크롤할 수 있다.</p>
<div class="tlv-scroll" style="--tlv-min:560px" tabindex="0" role="region" aria-label="Livy 세션이 준비되고 코드 결과를 받기까지 상태 조회 경로">
<svg class="tlv-svg" viewBox="0 0 630 170" role="img" aria-label="Livy 세션이 준비되고 코드 결과를 받기까지 상태 조회 경로">
<defs>
<marker id="tlv-3-states-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker>
<marker id="tlv-3-states-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker>
</defs>
<path class="wire" d="M144 47 H163" marker-end="url(#tlv-3-states-arrow)"/>
<path class="wire-accent" d="M298 47 H323" marker-end="url(#tlv-3-states-arrow-a)"/>
<path class="wire" d="M457 47 H480" marker-end="url(#tlv-3-states-arrow)"/>
<path class="wire-accent" d="M555 73 V97" marker-end="url(#tlv-3-states-arrow-a)"/>
<rect class="box" x="4" y="21" width="140" height="52" rx="4"/><text class="t" x="16" y="42">세션 생성</text><text class="s" x="16" y="61">세션 ID 수신</text>
<rect class="accent" x="166" y="21" width="132" height="52" rx="4"/><text class="t" x="178" y="42">세션 조회</text><text class="s" x="178" y="61">idle까지 대기</text>
<rect class="box" x="326" y="21" width="131" height="52" rx="4"/><text class="t" x="338" y="42">코드 제출</text><text class="s" x="338" y="61">statement ID 수신</text>
<rect class="accent" x="483" y="21" width="143" height="52" rx="4"/><text class="t" x="495" y="42">statement 조회</text><text class="s" x="495" y="61">available까지 대기</text>
<rect class="good" x="483" y="100" width="143" height="52" rx="4"/><text class="t" x="495" y="121">출력 검사</text><text class="s" x="495" y="140">output.status</text>
<text class="l" x="366" y="129">status = ok 확인</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 세션이 idle이 된 다음 코드를 제출하고 statement가 available이면 출력의 상태까지 확인한다.</figcaption>
</figure>

```python
import time
import requests

BASE_URL = "http://localhost:8998"
HTTP_TIMEOUT = (5, 30)

def request_json(method, path, **kwargs):
    response = requests.request(
        method,
        f"{BASE_URL}{path}",
        timeout=HTTP_TIMEOUT,
        **kwargs,
    )
    response.raise_for_status()
    return response.json()

def wait_until(path, done, failed, timeout=120):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        result = request_json("GET", path)
        state = result["state"]
        if state in done:
            return result
        if state in failed:
            raise RuntimeError(result)
        time.sleep(1)
    raise TimeoutError(f"Livy 응답 대기 시간 초과: {path}")

session = request_json("POST", "/sessions", json={"kind": "pyspark"})
session_path = f"/sessions/{session['id']}"

try:
    wait_until(session_path, {"idle"}, {"error", "dead", "killed", "success"})

    statement = request_json(
        "POST",
        f"{session_path}/statements",
        json={"code": "print(spark.range(10).count())"},
    )
    result = wait_until(
        f"{session_path}/statements/{statement['id']}",
        {"available"},
        {"error", "cancelled"},
    )
    output = result.get("output") or {}
    if output.get("status") != "ok":
        raise RuntimeError(output)
    print(output.get("data", {}).get("text/plain"))
finally:
    response = requests.delete(
        f"{BASE_URL}{session_path}",
        timeout=HTTP_TIMEOUT,
    )
    response.raise_for_status()
```

세션 생성 응답의 `id`로 이후 요청에 사용할 API 경로를 만든다. 응답에는 `url` 필드가 제공되지 않으므로 클라이언트에서 경로를 구성한다.

코드를 제출한 뒤에는 statement의 상태가 `available`이 될 때까지 기다리고 `output.status`를 확인한다. HTTP 요청이 성공해도 코드 실행은 실패할 수 있으며 이 경우 출력에 `error`가 반환된다.

반복 조회에는 간격과 대기 시간 제한을 둔다. 간격 없이 요청하면 Livy에 불필요한 부하가 생기고 실패 상태를 확인하지 않으면 계속 기다릴 수 있다. 대기 시간 제한은 처리할 작업의 실행 시간에 맞게 정한다.

이 예제의 클라이언트는 동기 방식의 `requests`를 사용한다. Livy가 Spark 작업을 비동기로 처리하더라도 HTTP 응답을 기다리는 클라이언트 스레드까지 자동으로 논블로킹이 되는 것은 아니다.

---

## 4. 애플리케이션 파일 제출

독립적인 Spark 애플리케이션을 실행하려면 `/batches`를 사용한다.

```python
batch = request_json(
    "POST",
    "/batches",
    json={
        "file": "hdfs:///apps/example.py",
        "args": ["--date", "2024-01-08"],
    },
)
batch_id = batch["id"]
print(request_json("GET", f"/batches/{batch_id}"))
```

여기서 `file`은 클라이언트 PC의 파일을 업로드하는 옵션이 아니다. Livy와 Spark 실행 환경에서 접근할 수 있는 경로를 지정해야 한다. 파일을 배치한 뒤 배치 ID로 상태를 조회하고 필요하면 `/batches/{id}/log`에서 로그를 확인한다.

---

## 5. 정리

같은 세션에서 코드를 이어 실행하려면 `sessions`와 `statements`를 사용하고 준비한 파일을 실행하려면 `batches`를 사용한다. HTTP 응답 코드만으로 Spark 작업의 성공 여부를 알 수 없으므로 상태와 실행 결과를 모두 확인해야 한다.

**참고 자료**

- [Apache Livy REST API](https://livy.apache.org/docs/latest/rest-api.html)
- [Apache Livy 시작하기](https://livy.apache.org/get-started/)
- [Spark 클러스터 구성 요소](https://spark.apache.org/docs/3.5.6/cluster-overview.html)
