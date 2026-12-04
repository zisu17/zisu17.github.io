---
title: "[Kafka] EC2에서 Kafka 3.0 실행하고 메시지 주고받기"
excerpt: "Amazon Linux 2 실습에서 Kafka 3.0 브로커를 구성하고 EC2 간 연결과 메시지 송수신을 확인하는 절차를 정리한다."
nav_section: engineering
nav_topic: infrastructure

categories:
  - Infra
tags:
  - Infra
  - 데이터
  - Kafka
  - AWS EC2
  - ZooKeeper

permalink: /data/[Kafka]-AWS-EC2에-카프카-설치하기/

toc: true
toc_sticky: true

date: 2023-12-25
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

## 1. 실습 환경

EC2 한 대에서 Kafka 브로커를 실행하고 Producer가 보낸 메시지를 Consumer에서 읽어보려고 한다. 브로커는 메시지를 저장하고 클라이언트의 읽기·쓰기 요청을 처리하는 Kafka 서버이다.

2023년 실습 환경은 Amazon Linux 2와 Java 11, Kafka 3.0.0이다. 메타데이터 관리는 ZooKeeper를 사용한다. 아래는 이 버전을 기준으로 한 기록이며 새 환경을 구성할 때는 사용할 버전의 공식 설치 절차를 확인한다.

예제의 호스트명과 사설 IP는 자신이 만든 EC2 인스턴스의 값으로 바꾼다. 명령은 별도 표시가 없으면 EC2에서 실행한다.

---

## 2. macOS의 EC2 접속

아래 두 명령은 로컬 터미널에서 실행한다. `broker.example.com`에 대상 EC2의 퍼블릭 DNS 이름을 넣는다. `chmod`에 지정한 파일과 SSH에서 사용하는 파일은 같아야 한다.

```bash
chmod 400 my-kafka.pem
ssh -i my-kafka.pem ec2-user@broker.example.com
```

EC2의 SSH 인바운드는 자신의 접속 IP로 제한한다. 키 파일의 권한을 바꿔도 네트워크 접근이 허용되는 것은 아니므로 보안 그룹은 별도로 확인해야 한다.

---

## 3. Java 11 설치

Java 11을 설치한 뒤 `java -version`으로 실제 실행 버전을 확인한다.

```bash
sudo yum install -y java-11-amazon-corretto-headless
java -version
```

---

## 4. Kafka 3.0.0 설치와 실행

Kafka 3.0.0은 오래된 릴리스이므로 Apache 보관소에서 받는다.

```bash
curl -fLO https://archive.apache.org/dist/kafka/3.0.0/kafka_2.13-3.0.0.tgz
tar -xzf kafka_2.13-3.0.0.tgz
cd kafka_2.13-3.0.0
```

### 4.1 브로커 접속 주소

같은 EC2의 터미널에서만 실습하면 기본 설정으로 시작할 수 있다. 다른 EC2의 Producer에서 접속하려면 `config/server.properties`의 수신 주소와 클라이언트에 알릴 주소를 정해야 한다. `10.0.1.10`은 예시 사설 IP다.

```properties
listeners=PLAINTEXT://0.0.0.0:9092
advertised.listeners=PLAINTEXT://10.0.1.10:9092
```

`listeners`는 브로커가 요청을 받을 주소이고 `advertised.listeners`는 클라이언트에게 알려줄 주소이다. 다른 EC2에 `localhost:9092`를 알려주면 그 클라이언트는 자기 자신의 9092 포트로 접속하려고 한다. 따라서 클라이언트가 접근할 수 있는 브로커의 사설 IP를 넣는다.

`--bootstrap-server`는 처음 브로커 정보를 얻을 때 사용하는 주소이다. 처음 접속에 성공해도 이후 전달받은 브로커 주소로 접근할 수 없으면 메시지 전송에 실패할 수 있다.

<figure class="tlv" id="tlv-4-bootstrap">
<p class="tlv-scroll-hint" aria-hidden="true">그림을 좌우로 스크롤할 수 있다.</p>
<div class="tlv-scroll" style="--tlv-min:560px" tabindex="0" role="region" aria-label="EC2 클라이언트가 부트스트랩을 통해 브로커 주소를 받고 해당 주소에 접속">
<svg class="tlv-svg" viewBox="0 0 630 172" role="img" aria-label="EC2 클라이언트가 부트스트랩을 통해 브로커 주소를 받고 해당 주소에 접속">
<defs><marker id="tlv-4-bootstrap-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-4-bootstrap-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
<path class="wire" d="M157 62 H447" marker-end="url(#tlv-4-bootstrap-arrow)"/>
<path class="wire dash" d="M450 79 H160" marker-end="url(#tlv-4-bootstrap-arrow)"/>
<path class="wire-accent" d="M157 97 H447" marker-end="url(#tlv-4-bootstrap-arrow-a)"/>
<rect class="box" x="4" y="52" width="153" height="53" rx="4"/><text class="t" x="16" y="74">Kafka 클라이언트</text><text class="s" x="16" y="93">다른 EC2의 Producer</text>
<rect class="accent" x="450" y="52" width="176" height="53" rx="4"/><text class="t" x="462" y="74">Kafka 브로커</text><text class="s" x="462" y="93">EC2 사설 주소:9092</text>
<text class="l" x="183" y="54">1. bootstrap 주소로 접속</text>
<text class="l" x="183" y="73">2. 브로커가 광고 주소를 응답</text>
<text class="l" x="183" y="117">3. 광고 주소로 메시지 요청</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 클라이언트는 초기 접속 뒤에도 브로커가 광고한 주소에 접근할 수 있어야 한다.</figcaption>
</figure>

브로커 보안 그룹의 9092 포트는 실습할 클라이언트의 사설 네트워크나 보안 그룹에서만 접근하도록 제한한다. 이 예제는 인증·암호화가 없는 `PLAINTEXT`이므로 인터넷 전체에 공개하면 안 된다. ZooKeeper의 2181 포트도 외부에 공개할 필요가 없다.

### 4.2 ZooKeeper와 브로커 시작

```bash
bin/zookeeper-server-start.sh -daemon config/zookeeper.properties
bin/kafka-server-start.sh -daemon config/server.properties
```

리스닝 포트를 확인한다. `ss` 출력에서 두 포트의 리스닝 상태를 본 뒤 토픽을 만든다.

```bash
sudo ss -lntp | grep -E ':(9092|2181)\b'
```

포트가 열렸다면 다음 단계에서 토픽을 만들고 실제 메시지가 오가는지 확인한다. 프로세스가 종료되면 `logs/server.log`와 `logs/zookeeper.out` 등 실행 로그를 먼저 확인한다. 운영 환경의 서비스 관리와 장애 복구는 이 단일 브로커 실습과 별도로 구성해야 한다.

---

## 5. 토픽 생성

토픽은 메시지를 분류해 저장하는 단위이다. 여기서는 `demo-events`라는 토픽을 만들고 파티션 하나와 복제 계수 1로 설정한다. 토픽 생성 명령은 한 번 실행하고 끝나므로 백그라운드 실행 기호 `&`를 붙이지 않는다.

```bash
bin/kafka-topics.sh --create \
  --topic demo-events \
  --partitions 1 \
  --replication-factor 1 \
  --bootstrap-server localhost:9092

bin/kafka-topics.sh --list --bootstrap-server localhost:9092
```

파티션은 토픽 안에서 메시지를 나누어 저장하는 단위이고 복제 계수는 각 파티션의 복사본 수이다. 복제 계수 1은 다른 브로커에 복사본이 없다는 뜻이므로 브로커가 중단되면 다른 복제본으로 서비스를 이어갈 수 없다.

---

## 6. 메시지 송수신 확인

브로커 EC2의 터미널에서 Consumer를 실행한다.

```bash
bin/kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 \
  --topic demo-events \
  --from-beginning
```

다른 터미널에서 Producer를 실행하고 메시지를 입력한다. 같은 EC2라면 아래 주소를 사용한다.

```bash
bin/kafka-console-producer.sh \
  --bootstrap-server localhost:9092 \
  --topic demo-events
```

Producer를 다른 EC2에서 실행한다면 그 EC2에도 Java와 Kafka 명령줄 도구를 준비한다. 접속 주소는 브로커의 사설 IP로 지정한다.

```bash
bin/kafka-console-producer.sh \
  --bootstrap-server 10.0.1.10:9092 \
  --topic demo-events
```

Producer에 `hello kafka`를 입력하고 Enter를 누른 뒤 Consumer에도 같은 문장이 표시되는지 확인한다.

<figure class="tlv" id="tlv-6-message">
<div class="tlv-flow">
<div class="tlv-node"><div class="nt">Producer</div><div class="ns">hello kafka 입력</div></div>
<div class="tlv-arrow" aria-hidden="true"></div>
<div class="tlv-node is-accent"><div class="nt">demo-events 토픽</div><div class="ns">파티션 1개 · 복제 계수 1</div></div>
<div class="tlv-arrow" aria-hidden="true"></div>
<div class="tlv-node is-good"><div class="nt">Consumer</div><div class="ns">hello kafka 출력 비교</div></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> Producer가 demo-events 토픽에 넣은 메시지를 별도의 Consumer가 같은 토픽에서 읽는다.</figcaption>
</figure>

`--from-beginning`은 해당 Consumer 그룹의 기존 오프셋이 없을 때 보관 중인 처음 메시지부터 읽는 옵션이다. 기존 오프셋이 있는 그룹의 읽기 위치를 강제로 초기화하는 옵션은 아니다.

실습이 끝나면 Producer와 Consumer는 각각 `Ctrl+C`로 종료한다. ZooKeeper와 브로커는 `-daemon`으로 시작했으므로 터미널을 닫아도 종료되지 않는다. 브로커를 먼저 중지하고 ZooKeeper를 중지한다.

```bash
bin/kafka-server-stop.sh
bin/zookeeper-server-stop.sh
```

---

## 7. 정리

같은 EC2에서 메시지가 오가는지 먼저 확인하고 그다음 다른 EC2에서 연결하면 문제 범위를 좁히기 쉽다. 외부 클라이언트에서만 실패한다면 보안 그룹과 브로커가 알려주는 `advertised.listeners`를 함께 확인한다.

**참고 자료**

- [Apache Kafka 3.0 Quick Start](https://kafka.apache.org/30/getting-started/quickstart/)
- [Amazon Corretto 11 설치](https://docs.aws.amazon.com/corretto/latest/corretto-11-ug/amazon-linux-install.html)
- [Apache Kafka 3.0 브로커 설정](https://kafka.apache.org/30/configuration/broker-configs/)
