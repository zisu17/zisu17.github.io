---
title: "[Network] Ingress와 Ingress Controller의 차이"
excerpt: "Ingress 규칙과 Controller가 처리하는 요청 경로를 따라가고 Istio의 외부 트래픽 구성을 정리한다."
nav_section: engineering
nav_topic: infrastructure

categories:
  - Infra
tags:
  - Infra
  - Network
  - Kubernetes
  - Ingress
  - Istio

permalink: /infra/[Network]-Ingress-Gateway의-개념/

toc: true
toc_sticky: true

date: 2023-07-12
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

## 1. 클러스터 트래픽의 방향

스크래핑 파드와 외부 클라이언트가 실시간으로 상호작용해야 해서 클러스터 밖의 요청을 파드에 연결하는 구성을 찾아봤다.

네트워크에서 Ingress는 기준이 되는 네트워크 안으로 들어오는 트래픽이고 Egress는 밖으로 나가는 트래픽이다. 클러스터를 기준으로 보면 외부 사용자의 요청은 Ingress 트래픽이고 파드가 외부 API를 호출하는 요청은 Egress 트래픽이다.

쿠버네티스를 공부하다 보면 `Ingress`와 `Ingress Controller`, Istio의 `Ingress Gateway`를 함께 접하게 된다. 모두 들어오는 트래픽과 관련이 있지만 같은 역할은 아니다.

---

## 2. Kubernetes Ingress와 Service

쿠버네티스에서 애플리케이션은 파드로 실행된다. 파드가 재생성되면 IP가 바뀔 수 있으므로 클라이언트가 파드 IP에 직접 의존하면 연결을 유지하기 어렵다. `Service`는 파드 집합에 접근할 수 있는 주소를 제공한다.

기본 유형인 `ClusterIP`는 클러스터 내부용이다. `NodePort`나 `LoadBalancer` 유형으로 외부에 노출할 수도 있다.

`Ingress`는 HTTP·HTTPS 요청의 호스트와 경로를 어떤 Service로 보낼지 정하는 리소스이다. 예를 들어 같은 도메인으로 들어와도 `/api`는 API Service로 보내고 `/web`은 웹 Service로 보내도록 정할 수 있다.

Ingress는 라우팅 **규칙**이지 요청을 직접 전달하는 서버가 아니다. 이 규칙을 실제 프록시나 로드 밸런서 설정에 반영하는 구성 요소가 Ingress Controller이다.

---

## 3. Ingress Controller와 경로 라우팅

Ingress Controller는 Ingress와 관련 리소스의 변경을 감시하고 트래픽을 전달하는 프록시나 로드 밸런서의 설정을 갱신한다. 구현체에 따라 Controller와 프록시가 같은 파드에 있거나 별도로 동작할 수 있다.

Ingress 리소스만 만든다고 동작하지는 않는다. 클러스터에 해당 Ingress를 처리할 Controller가 설치되어 있어야 한다. 어떤 Controller가 처리할지는 `IngressClass`로 구분한다.

사용자 인증이나 접근 권한 검사는 별도 기능이다. Ingress를 만들었다는 이유만으로 자동으로 적용되지는 않는다.

### 3.1 경로별 Service 연결

다음은 같은 도메인의 요청을 경로에 따라 나누는 예시이다. `example-class`는 실제 클러스터에 설치한 IngressClass 이름으로 바꾼다. `api-service`와 `web-service`는 같은 네임스페이스에 이미 있고 각각 8080 포트와 80 포트를 제공한다고 가정한다.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
spec:
  ingressClassName: example-class
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-service
                port:
                  number: 8080
          - path: /web
            pathType: Prefix
            backend:
              service:
                name: web-service
                port:
                  number: 80
```

`/api/orders` 요청은 `api-service`로 연결된다. 여기의 포트는 파드의 포트가 아니라 Service가 제공하는 포트이다. 또 이 설정만으로 `/api`가 자동으로 제거되지는 않는다. 애플리케이션이 `/orders`로 받아야 한다면 사용하는 Controller의 경로 재작성 설정을 따로 확인해야 한다.

외부에서 접속하려면 도메인도 Controller가 사용하는 진입 주소를 가리켜야 한다. 연결이 안 될 때는 도메인과 진입 주소부터 확인하고 Ingress의 경로 규칙과 Service에 연결된 파드를 차례로 확인하면 된다.

<figure class="tlv tlv-steps" id="tlv-3-request-path" data-intro="단계를 선택하면 해당 경로를 강조한다.">
<p class="tlv-scroll-hint" aria-hidden="true">그림을 좌우로 스크롤할 수 있다.</p>
<div class="tlv-scroll" style="--tlv-min:560px" tabindex="0" role="region" aria-label="설정 반영 경로와 /api 및 /web 요청 경로">
<svg class="tlv-svg" viewBox="0 0 630 274" role="img" aria-label="설정 반영 경로와 /api 및 /web 요청 경로">
<defs><marker id="tlv-3-request-path-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-3-request-path-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
<g data-steps="1"><path class="wire dash" d="M145 38 H217" marker-end="url(#tlv-3-request-path-arrow)"/></g>
<g data-steps="1"><path class="wire dash" d="M299 65 V129" marker-end="url(#tlv-3-request-path-arrow)"/></g>
<g data-steps="2 3"><path class="wire-accent" d="M145 158 H217" marker-end="url(#tlv-3-request-path-arrow-a)"/></g>
<g data-steps="2"><path class="wire-accent" d="M379 148 H475" marker-end="url(#tlv-3-request-path-arrow-a)"/></g>
<g data-steps="3"><path class="wire-accent" d="M379 173 H424 V229 H475" marker-end="url(#tlv-3-request-path-arrow-a)"/></g>
<g data-steps="1"><rect class="soft" x="4" y="12" width="141" height="53" rx="4"/><text class="t" x="16" y="34">Ingress 리소스</text><text class="s" x="16" y="53">/api 및 /web 규칙</text></g>
<g data-steps="1"><rect class="box" x="220" y="12" width="159" height="53" rx="4"/><text class="t" x="232" y="34">Ingress Controller</text><text class="s" x="232" y="53">변경 감시 → 설정 갱신</text></g>
<g data-steps="2 3"><rect class="box" x="4" y="132" width="141" height="53" rx="4"/><text class="t" x="16" y="154">외부 클라이언트</text><text class="s" x="16" y="173">app.example.com</text></g>
<g data-steps="1 2 3"><rect class="accent" x="220" y="132" width="159" height="53" rx="4"/><text class="t" x="232" y="154">프록시</text><text class="s" x="232" y="173">호스트와 경로 확인</text></g>
<g data-steps="2"><rect class="box" x="478" y="113" width="148" height="53" rx="4"/><text class="t" x="490" y="135">api-service</text><text class="s" x="490" y="154">Service 포트 8080</text></g>
<g data-steps="3"><rect class="box" x="478" y="203" width="148" height="53" rx="4"/><text class="t" x="490" y="225">web-service</text><text class="s" x="490" y="244">Service 포트 80</text></g>
<g data-steps="1"><text class="l" x="155" y="30">감시</text></g>
<g data-steps="1"><text class="l" x="311" y="96">설정 갱신</text></g>
<g data-steps="2"><text class="l" x="392" y="140">/api</text></g>
<g data-steps="3"><text class="l" x="438" y="221">/web</text></g>
</svg>
</div>
<ol class="tlv-step-list">
<li>Controller가 Ingress 변경을 감시하고 프록시 설정을 갱신한다.</li>
<li>요청 경로가 /api이면 프록시가 api-service의 8080 포트로 보낸다.</li>
<li>요청 경로가 /web이면 프록시가 web-service의 80 포트로 보낸다.</li>
</ol>
<figcaption class="tlv-cap"><b>그림 1.</b> Controller가 규칙을 프록시에 반영하면 외부 요청은 경로에 따라 각 Service로 전달된다.</figcaption>
</figure>

---

## 4. Istio Ingress Gateway

Istio의 Ingress Gateway는 서비스 메시 외부에서 들어온 트래픽을 받는 프록시이다. Istio의 `Gateway` 리소스로 포트와 프로토콜, TLS 설정 등을 정하고 `VirtualService`로 요청을 보낼 서비스와 경로를 정할 수 있다.

Istio Ingress Gateway와 일반적인 Ingress Controller를 항상 함께 설치해야 하는 것은 아니다. 어떤 API와 구현체로 외부 트래픽을 처리할지에 따라 구성이 달라진다.

<figure class="tlv" id="tlv-4-gateway-config">
<div class="tlv-compare">
<div class="tlv-col"><div class="hd">Kubernetes Ingress</div><div class="bd"><p>Ingress가 호스트와 경로별 Service를 지정한다.</p><p>IngressClass로 처리할 Controller를 선택한다.</p></div></div>
<div class="tlv-col"><div class="hd">Istio Ingress Gateway</div><div class="bd"><p>Gateway가 수신 포트와 TLS 설정을 지정한다.</p><p>VirtualService가 경로별 대상 서비스를 지정한다.</p></div></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 두 구성은 외부 트래픽을 받는 프록시를 두고 서로 다른 API로 수신 및 라우팅 설정을 선언한다.</figcaption>
</figure>

쿠버네티스 Gateway API의 `Gateway`와 Istio API의 `Gateway`도 이름은 같지만 서로 다른 리소스이다. 설정 예제를 볼 때는 `apiVersion`까지 구분해야 한다.

---

## 5. 정리

외부 요청의 대상 Service는 Ingress 규칙에 선언하고 실제 전달은 Controller가 구성한 프록시에서 처리한다. Istio를 쓰는 구성에서는 Gateway와 VirtualService가 수신 및 라우팅 설정을 나눠 맡는다.

Service를 통해 접근하면 클라이언트가 특정 파드의 IP나 실행 노드에 직접 의존하지 않아도 된다. WebSocket처럼 연결을 오래 유지하는 방식은 사용하는 프록시의 지원 여부와 타임아웃 설정도 함께 확인해야 한다.

**참고 자료**

- [Kubernetes Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)
- [Kubernetes Service](https://kubernetes.io/docs/concepts/services-networking/service/)
- [Istio Ingress Gateways](https://istio.io/latest/docs/tasks/traffic-management/ingress/ingress-control/)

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
