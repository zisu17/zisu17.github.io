---
title: "[Robotics] MicroDuck의 보행 제어와 강화학습"
excerpt: "MicroDuck을 기준으로 센서와 관절 제어의 관계부터 강화학습의 보상 설계와 시뮬레이션 학습, Sim-to-Real 과정을 정리한다."
nav_section: engineering
nav_topic: applications

categories:
  - Dev
tags:
  - Dev
  - Robotics
  - MicroDuck
  - Reinforcement Learning
  - MuJoCo
  - Sim-to-Real

permalink: /dev/microduck-locomotion-reinforcement-learning/

toc: true
toc_sticky: true

date: 2026-11-30
last_modified_at: 2026-11-30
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
/* 블로그 이미지 확대 래퍼가 탭과 캡션의 배치를 바꾸지 않도록 제한한다. */
.tlv .tlv-panel>a,.tlv#tlv-4-policy-screenshots>a{display:block;float:none!important}
.tlv .tlv-panel>a>figure,.tlv#tlv-4-policy-screenshots>a>figure{margin:0}
.tlv img{display:block;margin:0;max-width:100%;height:auto}
.tlv#tlv-4-policy-screenshots [data-motion-toggle]{margin-top:.6em}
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

최근 젠슨 황이 GTC에서 MicroDuck을 시연한 영상이 화제가 되어 관심 있게 찾아봤다. 평소 피지컬 AI와 로봇에서 수집되는 센서 데이터에 관심이 있었는데, 오픈소스 소프트웨어를 기반으로 정해진 동작을 실행하는 데 그치지 않고 원하는 동작을 직접 학습시킬 수 있다는 점이 흥미로워 구매하게 되었다. 개인도 로봇을 직접 학습시키고 제어할 수 있다는 점에서 허깅페이스가 추구하는 피지컬 AI의 민주화가 조금씩 현실이 되어가는 것 같다.

로봇 제어와 강화학습을 함께 공부하려고 모두의연구소의 [DR4R LAB](https://modulabs.co.kr/labs/885)에도 참여하게 됐다. 강화학습과 모방학습을 공부하고 실제 로봇에 적용해보는 모임이다.

아직 로봇을 배송받기 전이라 기다리는 동안 로봇 제어와 강화학습의 기초부터 공부해보려고 한다. 관절을 움직이는 명령이 어떻게 만들어지는지와 시뮬레이션에서 학습한 모델을 실제 로봇에 적용하는 과정이 궁금했다.

---

## 2. 로봇의 센서와 관절 제어

MicroDuck은 Hugging Face 산하 Pollen Robotics에서 개발한 약 25cm 크기의 이족보행 로봇이다. 실행 소프트웨어와 시뮬레이션, 강화학습 코드가 공개되어 있다. [MicroDuck 공식 소개](https://pollen-robotics.com/microduck/)

관절에는 우리나라 기업인 로보티즈의 DYNAMIXEL XL330 액추에이터도 사용된다. 내가 투자하고 있는 기업이기도 해서 더 관심이 갔다.

<figure class="tlv tlv-tabs" id="tlv-2-simulator-overview">
<div class="tlv-panel" data-label="정면"><div class="tlv-panel-title">정면</div><img src="/assets/images/2026-11-30-microduck/simulator-overview.png" alt="공식 MicroDuck 웹 시뮬레이터에 표시된 로봇의 정면 모습"/></div>
<div class="tlv-panel" data-label="후면"><div class="tlv-panel-title">후면</div><img src="/assets/images/2026-11-30-microduck/simulator-rear-view.png" alt="공식 MicroDuck 웹 시뮬레이터에서 몸체와 다리 관절이 보이는 후면 모습"/></div>
<figcaption class="tlv-cap"><b>그림 1.</b> <a href="https://huggingface.co/spaces/pollen-robotics/microduck-simulator">Pollen Robotics 공식 웹 시뮬레이터</a>에서 MicroDuck의 정면과 후면을 확인한다.</figcaption>
</figure>

액추에이터는 전기 같은 에너지를 물리적인 움직임으로 바꾸는 장치다. 로봇에서는 관절을 회전시키는 역할을 한다. DYNAMIXEL처럼 모터와 감속기, 제어 회로, 위치 센서를 하나로 구성한 제품도 있다. [DYNAMIXEL XL330 공식 문서](https://emanual.robotis.com/docs/en/dxl/x/xl330-m288/)

로봇이 걸으려면 현재 자세를 확인하면서 관절 명령을 계속 조정해야 한다. 관절 센서로 각도와 속도를 측정하고 IMU라는 관성 센서의 측정값으로 몸의 기울기와 회전 상태를 파악한다. 제어 프로그램은 이 정보를 이용해 관절에 보낼 명령을 계산한다.

<figure class="tlv" id="tlv-2-feedback">
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 194" role="img" aria-label="센서로 관절과 몸의 상태를 측정하고 제어 명령을 적용한 뒤 바뀐 상태를 다시 측정한다">
<defs><marker id="tlv-2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker></defs>
<rect class="box" x="8" y="35" width="170" height="68" rx="4"/>
<text class="t" x="22" y="60">센서 측정</text><text class="s" x="22" y="81">관절 각도·몸의 자세</text>
<path class="wire" d="M180 69 H228" marker-end="url(#tlv-2-arrow)"/>
<rect class="accent" x="230" y="35" width="170" height="68" rx="4"/>
<text class="t" x="244" y="60">제어 명령 계산</text><text class="s" x="244" y="81">각 관절의 목표 위치 등</text>
<path class="wire" d="M402 69 H450" marker-end="url(#tlv-2-arrow)"/>
<rect class="box" x="452" y="35" width="170" height="68" rx="4"/>
<text class="t" x="466" y="60">액추에이터·몸체</text><text class="s" x="466" y="81">관절 동작과 자세 변화</text>
<path class="wire" d="M537 105 V149 H93 V105" marker-end="url(#tlv-2-arrow)"/>
<text class="s" x="203" y="174">명령 적용 후 바뀐 상태를 다시 측정</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 관절 제어는 현재 상태의 측정과 명령 적용을 반복한다.</figcaption>
</figure>

왼쪽 다리를 드는 동안에는 오른쪽 다리로 몸을 지탱해야 한다. 몸이 예상보다 많이 기울어지면 다음 관절 명령도 달라져야 한다. 다리를 움직이는 순서만 정하는 것으로는 균형을 유지하기 어렵다.

로봇 제어에는 물리 모델과 수학적인 계산을 사용하는 여러 방법이 있다. 강화학습은 그중 하나로 경험을 통해 관절을 움직이는 전략을 학습한다.

---

## 3. 강화학습의 구성 요소와 보상 설계

### 3.1 관측 정보와 정책

강화학습은 환경에서 행동을 실행하고 그 결과로 받은 보상을 바탕으로 행동 전략을 학습하는 방법이다. 보행 학습에서는 로봇의 자세를 관측한 뒤 관절 명령을 적용하고 이동 결과를 평가하는 과정을 반복한다.

| 용어 | 보행 학습에서의 의미 |
|---|---|
| Agent | 로봇의 행동을 결정하는 에이전트 |
| Environment | 로봇 몸체와 바닥, 중력 등을 포함한 시뮬레이션 환경 |
| Observation | 관절 각도와 속도, 몸의 기울기 등 행동 결정에 사용하는 정보 |
| Action | 관절의 목표 위치 변경처럼 환경에 적용하는 명령 |
| Reward | 목표 속도와 자세 유지 같은 기준으로 계산한 점수 |
| Policy | 관측 정보를 입력받아 다음 행동을 결정하는 규칙이나 모델 |

정책을 사용해 행동을 실행하고 관측 정보와 행동, 보상 등을 경험 데이터로 모은다. 학습 알고리즘은 이 경험을 사용해 여러 행동에 걸쳐 얻는 보상의 합을 높이도록 정책을 업데이트한다. [강화학습 기본 개념](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)

### 3.2 보상 함수

앞으로 걷는 행동을 학습시킨다면 목표 속도와 방향으로 이동할수록 보상을 높일 수 있다. 몸이 과도하게 기울어지거나 관절 명령이 급격하게 바뀌는 경우에는 감점을 줄 수 있다. 넘어졌을 때 해당 시도를 종료하는 조건도 정한다.

이 기준은 보상 설계를 설명하기 위한 예시이며 실제 MicroDuck의 보상 설정과는 구분한다.

이동 거리만 평가하면 로봇이 몸을 앞으로 던지는 행동으로 높은 점수를 얻을 수도 있다. 안정적인 보행을 원한다면 이동 결과와 함께 자세와 움직임도 평가해야 한다. 보상 항목별 비중에 따라서도 학습 결과가 달라질 수 있다.

사람이 모든 관절의 정답 각도를 지정하지는 않지만 학습에 사용할 관측 정보와 행동 범위, 보상 기준은 정해야 한다.

---

## 4. MicroDuck의 시뮬레이션 학습 환경

### 4.1 물리 시뮬레이션과 병렬 학습

강화학습에는 많은 시행착오가 필요하다. 실제 로봇을 반복해서 넘어뜨리면 부품이 손상될 수 있고 넘어진 로봇을 다시 세우는 작업도 필요하다.

MicroDuck은 먼저 가상 로봇으로 정책을 학습한다. 관절 명령을 적용하면 물리 시뮬레이션이 중력과 마찰, 충돌 등을 계산해 다음 상태를 만든다.

공식 학습 저장소는 MuJoCo Warp 기반의 mjlab과 PPO를 사용한다. mjlab은 GPU에서 여러 시뮬레이션 환경을 병렬로 실행할 수 있어 한 대의 실제 로봇으로 시도하는 것보다 많은 경험을 수집할 수 있다. [mjlab 공식 저장소](https://github.com/mujocolab/mjlab)

| 구성 요소 | 역할 |
|---|---|
| MuJoCo·MuJoCo Warp | 로봇의 물리 동작 계산과 GPU 기반 시뮬레이션 |
| mjlab | 관측 정보와 행동, 보상 등을 포함한 학습 환경 구성 |
| PPO | 수집한 경험을 사용한 정책 업데이트 |
| ONNX | 학습된 정책을 다른 실행 환경에서 사용할 수 있도록 내보내는 모델 형식 |

PPO(Proximal Policy Optimization)는 경험을 수집하는 단계와 정책을 업데이트하는 단계를 반복하는 강화학습 알고리즘이다. 이전 정책에서 한 번에 지나치게 멀어지는 업데이트를 억제하도록 학습 목표를 구성한다. [PPO 논문](https://arxiv.org/abs/1707.06347)

### 4.2 정책 학습과 로봇에서의 실행

MicroDuck의 학습 코드는 정책을 ONNX로 내보내고 실제 로봇의 실행 소프트웨어가 이 모델을 불러온다. 학습 환경은 [microduck_rl](https://github.com/pollen-robotics/microduck_rl)에 있고 로봇 실행 코드는 [microduck](https://github.com/pollen-robotics/microduck)에 있다.

[공식 웹 시뮬레이터](https://huggingface.co/spaces/pollen-robotics/microduck-simulator)에서 MicroDuck의 기본 보행 동작을 실행해 볼 수 있다.

<figure class="tlv" id="tlv-4-policy-screenshots">
<img src="/assets/images/2026-11-30-microduck/simulator-walking.gif" data-static-src="/assets/images/2026-11-30-microduck/simulator-walking.png" alt="공식 웹 시뮬레이터에서 전진 명령에 따라 걷는 MicroDuck" loading="lazy" decoding="async"/>
<button type="button" class="tlv-step-btn is-all" data-motion-toggle hidden>정지 화면 보기</button>
<figcaption class="tlv-cap"><b>그림 3.</b> 공식 웹 시뮬레이터에서 전진 명령에 따라 보행 정책을 실행한다.</figcaption>
</figure>

<figure class="tlv" id="tlv-4-training-runtime">
<div class="tlv-scroll" style="--tlv-min:600px">
<svg class="tlv-svg" viewBox="0 0 630 366" role="img" aria-label="시뮬레이션에서 경험을 수집해 정책을 업데이트하고 학습된 정책을 ONNX로 내보내 실제 로봇에서 실행한다">
<defs><marker id="tlv-4-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-4-arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
<text class="t" x="8" y="18">시뮬레이션 학습</text>
<rect class="accent" x="8" y="52" width="170" height="58" rx="4"/>
<text class="t" x="22" y="77">정책 실행</text><text class="s" x="22" y="96">관측 → 관절 명령</text>
<path class="wire" d="M180 81 H228" marker-end="url(#tlv-4-arrow)"/>
<rect class="box" x="230" y="52" width="170" height="58" rx="4"/>
<text class="t" x="244" y="77">가상 로봇</text><text class="s" x="244" y="96">다음 관측·보상 계산</text>
<path class="wire" d="M315 112 V168 H180" marker-end="url(#tlv-4-arrow)"/>
<text class="s" x="230" y="151">경험 수집</text>
<rect class="accent" x="8" y="139" width="170" height="58" rx="4"/>
<text class="t" x="22" y="164">PPO 업데이트</text><text class="s" x="22" y="183">경험으로 정책 학습</text>
<path class="wire-accent" d="M93 137 V112" marker-end="url(#tlv-4-arrow-accent)"/>
<path class="wire-accent" d="M180 58 H198 V28 H537 V50" marker-end="url(#tlv-4-arrow-accent)"/>
<text class="s" x="310" y="20">학습 완료 후 내보내기</text>
<rect class="box" x="452" y="52" width="170" height="58" rx="4"/>
<text class="t" x="466" y="77">ONNX 파일</text><text class="s" x="466" y="96">학습된 정책</text>
<path class="wire-accent" d="M537 112 V253 H315 V284" marker-end="url(#tlv-4-arrow-accent)"/>
<text class="s" x="547" y="194">모델 배포</text>
<path class="wire dash" d="M8 223 H622"/>
<text class="t" x="8" y="247">실제 로봇에서의 실행</text>
<rect class="box" x="8" y="286" width="170" height="66" rx="4"/>
<text class="t" x="22" y="312">센서 관측</text><text class="s" x="22" y="332">관절 상태·몸의 자세</text>
<path class="wire" d="M180 319 H228" marker-end="url(#tlv-4-arrow)"/>
<rect class="accent" x="230" y="286" width="170" height="66" rx="4"/>
<text class="t" x="244" y="312">정책 실행</text><text class="s" x="244" y="332">학습된 모델로 계산</text>
<path class="wire" d="M402 319 H450" marker-end="url(#tlv-4-arrow)"/>
<rect class="box" x="452" y="286" width="170" height="66" rx="4"/>
<text class="t" x="466" y="312">관절 명령</text><text class="s" x="466" y="332">액추에이터 제어</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 4.</b> 학습에서는 정책을 업데이트하고 로봇에서는 학습된 정책으로 관절 명령을 계산한다.</figcaption>
</figure>

로봇에서 정책을 실행한다는 것은 현재 관측 정보를 모델에 넣어 다음 행동을 계산한다는 뜻이다. 로봇을 켜 두기만 하면 정책이 계속 학습되는 것은 아니다. 관절 제어의 반복과 정책의 학습은 별도 과정이다.

---

## 5. Sim-to-Real과 환경 차이

시뮬레이션에서 학습한 정책을 실제 로봇에 적용하는 과정을 Sim-to-Real이라고 한다. 가상 환경과 현실 사이의 차이는 Reality Gap이라고 부른다.

바닥 마찰력이나 로봇의 무게중심이 시뮬레이션과 다를 수 있다. 센서에는 측정 오차가 있고 모터가 명령에 반응하기까지 지연도 생긴다. 이런 차이로 발을 디디는 시점이나 자세가 달라지면 시뮬레이션에서 잘 걷던 정책도 실제 로봇에서는 균형을 잃을 수 있다.

이를 고려하는 방법 중 하나가 Domain Randomization이다. 학습할 때 물리 조건을 일정 범위 안에서 바꿔 특정 조건에만 맞춰 학습되지 않도록 한다. 바닥 마찰력이나 센서 오차를 바꾸는 방식이 그 예다.

MicroDuck 공식 학습 코드에서도 배터리 전압과 명령 지연, 액추에이터 마찰 등을 바꾸는 설정을 사용한다. [MicroDuck 액추에이터 모델과 학습 설정](https://github.com/pollen-robotics/microduck_rl#actuator-model)

다양한 조건에서 학습해도 실제 로봇에서의 검증은 필요하다. 학습 때 사용한 관측 정보의 순서와 전처리, 관절 명령의 기준이 실행 환경과 맞는지도 확인해야 한다. 실제 동작에서 차이가 나타나면 시뮬레이션 설정을 조정하고 다시 학습하는 과정을 거친다.

---

## 6. 로봇 학습 데이터

데이터 엔지니어로 일하고 있다 보니 학습 과정에서 생성되는 데이터에도 관심이 생겼다. 로봇이 움직일 때마다 관절 위치와 속도, 몸의 자세, 제어 명령이 발생한다. 강화학습에서는 여기에 행동에 따른 보상과 다음 관측 정보가 더해진다.

PPO처럼 환경과 상호작용하며 학습하는 방식은 현재 정책으로 경험 데이터를 계속 생성한다. 정책이 바뀌면 로봇의 행동이 달라지고 수집되는 경험도 바뀐다.

실제 로봇을 받으면 명령을 보낸 시각과 관절이 반응한 시각을 함께 기록해보고 싶다. 시뮬레이션과 실제 로봇에서 같은 정책과 목표 명령을 사용했을 때 관절 움직임이 얼마나 다른지도 비교해볼 생각이다.

카메라 영상과 관절 상태처럼 서로 다른 주기로 발생하는 데이터는 시각 기준을 맞춰야 함께 분석할 수 있다. 기존에 경험했던 데이터 수집과 파이프라인 구축을 로봇 데이터에도 적용해보고 싶다.

---

## 7. 정리

- 로봇은 센서로 상태를 확인하고 관절 명령을 적용하는 과정을 반복한다. 강화학습 정책은 관측 정보로 다음 행동을 결정한다.
- MicroDuck은 시뮬레이션에서 정책을 학습하고 ONNX로 내보낸 모델을 실제 로봇에서 실행한다.
- 실제 로봇에 적용할 때는 물리 조건과 센서 오차뿐 아니라 관측 정보와 관절 명령의 처리 방식도 학습 환경과 맞춰야 한다.

먼저 공식 코드의 관측 정보와 행동, 보상 설정을 확인하고 로컬 시뮬레이션 환경에서 기본 보행 정책을 실행해보려고 한다. 이후 로봇을 배송받으면 학습한 정책을 적용하고 실제 동작과 수집한 데이터를 비교해볼 계획이다.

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

<script>
(function(){
  var root = document.getElementById('tlv-4-policy-screenshots'); if (!root) return;
  var image = root.querySelector('img'), button = root.querySelector('[data-motion-toggle]');
  var animatedSrc = image.getAttribute('src'), staticSrc = image.getAttribute('data-static-src');
  var playing = false;
  function showMotion(value){
    playing = value; image.setAttribute('src', playing ? animatedSrc : staticSrc);
    button.textContent = playing ? '정지 화면 보기' : '움짤 재생';
    button.setAttribute('aria-pressed', playing ? 'true' : 'false');
    var link = image.closest('a'); if (link && root.contains(link)) link.setAttribute('href', image.getAttribute('src'));
  }
  button.hidden = false;
  button.addEventListener('click', function(){ showMotion(!playing); });
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  showMotion(!(reduced && reduced.matches));
  if (reduced && reduced.addEventListener) reduced.addEventListener('change', function(event){ if (event.matches) showMotion(false); });
})();
</script>
