---
title: "[Robotics] MicroDuck의 평지 보행 학습과 평가"
excerpt: "MicroDuck이 어느 속도에서 첫발을 떼고 S자 경로를 얼마나 잘 따라가는지 살펴본다. 옆에서 밀었을 때 두 모델이 얼마나 버티는지도 비교한다."

nav_section: physical-ai
nav_topic: robotics

categories:
  - Dev
tags:
  - Dev
  - Robotics
  - MicroDuck
  - PPO
  - Kaggle
  - MuJoCo

permalink: /dev/microduck-walking-training/

toc: true
toc_sticky: true

published: true
date: 2026-12-29
last_modified_at: 2026-12-29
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
.tlv-shot video{display:block;width:100%;height:auto;border-radius:4px;background:var(--tlv-soft)}
.tlv-scroll:focus-visible,.walk-table-scroll:focus-visible{outline:2px solid var(--tlv-accent);outline-offset:2px}
.walk-table-scroll{max-width:100%;overflow-x:auto}
.walk-table-scroll table{margin-bottom:0}
.tlv-svg .ln{fill:none;stroke:var(--tlv-accent);stroke-width:2;stroke-linejoin:round}
.tlv-svg .ln-mute{fill:none;stroke:var(--tlv-mute);stroke-width:2;stroke-linejoin:round}
.tlv-svg .dot{fill:var(--tlv-accent);stroke:#fff;stroke-width:1.5}
.tlv-svg .dot-mute{fill:var(--tlv-mute);stroke:#fff;stroke-width:1.5}
.tlv-svg .grid{stroke:var(--tlv-line);stroke-width:1}
</style>

## 1. 배경

이전 시험에서는 Kaggle의 T4 GPU 두 장으로 평지 보행 정책을 20회 학습했다. MuJoCo에서 초속 20cm로 전진하라는 명령을 줬지만 MicroDuck은 한 발도 떼지 못하고 8.1초에 넘어졌다. [이전 글 보기](/dev/microduck-kaggle-training/)

이번에는 환경을 512개에서 4,096개로 늘리고 4,000회 학습했다. 같은 명령을 줬을 때 1,000번 체크포인트는 앞으로 걸었는데 마지막 모델은 전진 명령을 받는 동안에도 제자리에 서 있었다.

느린 속도에서 발을 떼지 않는 이유를 알아보려고 명령 속도와 행동 노이즈를 따로 바꿔 봤다. 어느 속도부터 걷기 시작하는지 확인한 뒤 회전 명령으로 경로를 따라가는 경우와 옆에서 밀리는 경우도 비교했다.

---

## 2. 학습 조건과 시점별 평가

T4 GPU 한 장당 2,048개씩 총 4,096개 환경을 실행했다. 태스크와 보상 함수는 저장소의 평지 보행 설정을 사용했다. 본 학습은 4,000회에 178분이 걸렸다.

지난 시험과 같은 조건으로 학습 중에 저장한 체크포인트 다섯 개를 실행했다. 시뮬레이션 시작 후 2초까지는 정지 명령, 2~8초에는 0.2m/s 전진 명령, 마지막 2초에는 다시 정지 명령을 줬다. 학습 반복 번호를 0부터 세므로 4,000회를 마친 모델의 체크포인트 번호는 3,999다. 아래 표와 그래프의 모델 번호는 체크포인트 번호다.

| 체크포인트 | 전진 구간의 이동 거리 | 평균 전진 속도 | 최대 기울기 |
|---|--:|--:|--:|
| 250회 | 0.2cm | 0.0cm/s | 3.0도 |
| 500회 | 58.1cm | 10.7cm/s | 4.8도 |
| 1,000번 | 59.9cm | 13.2cm/s | 4.2도 |
| 2,000번 | 0.2cm | 0.0cm/s | 2.0도 |
| 3,999번 | 0.7cm | 0.1cm/s | 2.0도 |

체크포인트 다섯 개 모두 10초 동안 자세를 유지했다. 전진 명령을 준 6초 동안 500번과 1,000번 모델은 약 60cm 이동했다. 2,000번과 3,999번 모델의 이동 거리는 1cm 이하였다.

---

## 3. 학습 로그의 발 들기와 속도 추종 보상

학습 중인 로봇도 2,000번 무렵부터 걷지 않았는지 로그에서 확인했다. `air_time`은 이동 명령을 받은 로봇이 발을 0.125~0.3초 동안 들고 있을 때 주는 보상이다. 이 태스크에서는 학습이 진행될수록 정지 명령을 받는 로봇이 늘어나기 때문에 이동 명령을 받은 로봇을 기준으로 값을 환산했다.

<figure class="tlv">
<div class="tlv-legend"><span style="--sw:var(--tlv-accent)">학습 로그</span><span style="--sw:var(--tlv-mute)">가만히 서 있을 때 받는 값</span></div>
<div class="tlv-scroll" tabindex="0" role="group" aria-label="그래프" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 402" role="img" aria-label="평가에서 제자리에 서 있던 2,000번 이후에도 발 들기 보상은 유지됐다. 속도 추종 보상은 올랐지만 서 있는 로봇이 받는 값과 비슷했다">
  <text class="t" x="0" y="12">이동 명령을 받은 로봇의 발 들기 보상</text>
  <path class="wire dash" d="M101.0 44 V172"/><text class="s c-good" x="101.0" y="38" text-anchor="middle">걸음</text>
  <path class="wire dash" d="M158.0 44 V172"/><text class="s c-good" x="158.0" y="38" text-anchor="middle">걸음</text>
  <path class="wire dash" d="M272.0 44 V172"/><text class="s c-bad" x="272.0" y="38" text-anchor="middle">정지</text>
  <path class="wire dash" d="M499.9 44 V172"/><text class="s c-bad" x="499.9" y="38" text-anchor="middle">정지</text>
  <path class="grid" d="M44 172.0 H500"/><text class="l" x="36" y="176.0" text-anchor="end">0</text>
  <path class="grid" d="M44 142.0 H500"/><text class="l" x="36" y="146.0" text-anchor="end">0.4</text>
  <path class="grid" d="M44 112.0 H500"/><text class="l" x="36" y="116.0" text-anchor="end">0.8</text>
  <path class="grid" d="M44 82.0 H500"/><text class="l" x="36" y="86.0" text-anchor="end">1.2</text>
  <path class="grid" d="M44 52.0 H500"/><text class="l" x="36" y="56.0" text-anchor="end">1.6</text>
  <path class="ln" d="M49.7 134.5 L61.1 92.2 L72.5 75.6 L83.9 75.0 L95.3 73.2 L106.7 70.7 L118.1 71.4 L129.5 69.9 L140.9 71.8 L152.3 71.9 L163.7 73.5 L175.1 76.1 L186.5 76.6 L197.9 76.2 L209.3 75.4 L220.7 77.2 L232.1 80.3 L243.5 78.5 L254.9 79.7 L266.3 79.8 L277.7 79.3 L289.1 83.1 L300.5 82.1 L311.9 85.5 L323.3 83.8 L334.7 82.0 L346.1 81.1 L357.5 79.8 L368.9 79.1 L380.3 77.7 L391.7 79.9 L403.1 81.0 L414.5 78.5 L425.9 79.5 L437.3 78.2 L448.7 78.8 L460.1 78.7 L471.5 78.1 L482.9 78.2 L494.3 78.7"/>
  <circle class="dot" cx="494.3" cy="78.7" r="5"/><text class="s" x="510" y="82.7">발 들기 1.24</text>
  <text class="t" x="0" y="216">이동 속도 추종 보상</text>
  <path class="grid" d="M44 362.0 H500"/><text class="l" x="36" y="366.0" text-anchor="end">0.8</text>
  <path class="grid" d="M44 322.0 H500"/><text class="l" x="36" y="326.0" text-anchor="end">1.0</text>
  <path class="grid" d="M44 282.0 H500"/><text class="l" x="36" y="286.0" text-anchor="end">1.2</text>
  <path class="grid" d="M44 242.0 H500"/><text class="l" x="36" y="246.0" text-anchor="end">1.4</text>
  <path class="ln-mute dash" d="M49.7 289.5 L61.1 289.5 L72.5 289.5 L83.9 289.5 L95.3 289.5 L106.7 284.4 L118.1 284.4 L129.5 280.1 L140.9 275.8 L152.3 275.8 L163.7 267.3 L175.1 267.3 L186.5 267.3 L197.9 267.3 L209.3 267.3 L220.7 258.7 L232.1 258.7 L243.5 258.7 L254.9 258.7 L266.3 258.7 L277.7 250.2 L289.1 250.2 L300.5 250.2 L311.9 250.2 L323.3 250.2 L334.7 250.2 L346.1 250.2 L357.5 250.2 L368.9 250.2 L380.3 250.2 L391.7 250.2 L403.1 250.2 L414.5 250.2 L425.9 250.2 L437.3 250.2 L448.7 250.2 L460.1 250.2 L471.5 250.2 L482.9 250.2 L494.3 250.2"/>
  <path class="ln" d="M49.7 349.6 L61.1 314.4 L72.5 302.1 L83.9 298.7 L95.3 293.0 L106.7 284.7 L118.1 277.6 L129.5 274.6 L140.9 265.2 L152.3 265.9 L163.7 264.0 L175.1 263.1 L186.5 263.7 L197.9 262.9 L209.3 262.8 L220.7 259.3 L232.1 254.5 L243.5 255.9 L254.9 254.7 L266.3 253.1 L277.7 254.5 L289.1 251.5 L300.5 250.8 L311.9 251.5 L323.3 252.1 L334.7 253.5 L346.1 252.0 L357.5 253.0 L368.9 254.2 L380.3 254.7 L391.7 250.7 L403.1 249.5 L414.5 251.9 L425.9 250.0 L437.3 251.6 L448.7 253.0 L460.1 253.2 L471.5 251.3 L482.9 251.9 L494.3 250.0"/>
  <circle class="dot" cx="494.3" cy="250.0" r="5"/>
  <text class="s" x="510" y="247.0">학습 로그 1.36</text><text class="s" x="510" y="263.0">서 있을 때 1.36</text>
  <text class="l" x="44.0" y="380" text-anchor="middle">0</text>
  <text class="l" x="158.0" y="380" text-anchor="middle">1,000</text>
  <text class="l" x="272.0" y="380" text-anchor="middle">2,000</text>
  <text class="l" x="386.0" y="380" text-anchor="middle">3,000</text>
  <text class="l" x="500.0" y="380" text-anchor="middle">4,000</text>
  <text class="l" x="272" y="398" text-anchor="middle">PPO 반복</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 0.2m/s 평가에서 서 있던 2,000번 이후에도 학습 중인 로봇의 발 들기 보상은 유지됐다. 100회 단위 평균이며 세로 점선 위 글자는 평가 결과다.</figcaption>
</figure>

이동 명령을 받은 환경의 발 들기 보상은 900회대 평균 1.34에서 마지막 100회 평균 1.24로 약 7% 줄었다. 평가에서 제자리에 서 있던 시점에도 학습 환경에서는 발을 들 때 받는 보상이 유지됐다.

이동 속도 추종 보상은 400회대의 1.14에서 마지막 1.36까지 올랐다. 같은 기간 정지 명령의 비율이 커지면서 가만히 서 있는 로봇이 받을 값도 1.16에서 1.36으로 함께 커졌다. 가만히 서 있을 때의 값은 보상 식과 명령 범위로 계산한 근삿값이다. 학습이 끝날 무렵 두 값이 비슷해 실제 속도는 시뮬레이션에서 따로 확인했다.

---

## 4. 명령 속도와 행동 노이즈에 따른 출발 조건

학습과 평가에서 서로 다른 조건 가운데 명령 속도와 행동 노이즈를 먼저 확인했다. 학습할 때는 전진 명령을 -0.4~0.4m/s에서 뽑지만 평가에서는 0.2m/s만 사용했다. 학습 중에는 정책의 평균 출력에 무작위 값을 더해 관절에 보낼 명령을 조금씩 바꾼다. 이때 더하는 값을 행동 노이즈라고 한다. 평가할 때는 평균 출력을 그대로 쓴다. 3,999번 시점에 로그에 남은 노이즈의 표준편차는 0.19였다.

저장한 모델을 로컬 CPU의 MuJoCo에서 다시 실행했다. 같은 조건으로 실행했을 때 앞의 표에 있는 전진 거리와 비교했을 때 차이는 최대 2.8cm였다. 이어서 0.1~0.4m/s의 전진 명령과 노이즈 유무를 조합해 140회 실행했다. 노이즈를 넣는 조건에서는 로그에 남은 평균 표준편차를 입을 제외한 모든 관절에 동일하게 적용했다. 학습 중에 로봇을 미는 힘과 센서 오차는 넣지 않았다.

<figure class="tlv">
<div class="tlv-legend"><span style="--sw:var(--tlv-mute)">1,000번, 노이즈 없음</span><span style="--sw:var(--tlv-accent)">3,999번, 실선은 노이즈 없음·점선은 노이즈 있음</span></div>
<div class="tlv-scroll" tabindex="0" role="group" aria-label="그래프" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 290" role="img" aria-label="3,999번 모델은 노이즈가 없으면 0.2m/s 명령까지 서 있다가 0.22m/s부터 걷고, 노이즈를 넣으면 0.2m/s에서도 걷는다">
  <text class="t" x="0" y="12">실제 전진 속도(cm/s)</text>
  <path class="grid" d="M44 244.0 H474"/><text class="l" x="36" y="248.0" text-anchor="end">0</text>
  <path class="grid" d="M44 190.0 H474"/><text class="l" x="36" y="194.0" text-anchor="end">10</text>
  <path class="grid" d="M44 136.0 H474"/><text class="l" x="36" y="140.0" text-anchor="end">20</text>
  <path class="grid" d="M44 82.0 H474"/><text class="l" x="36" y="86.0" text-anchor="end">30</text>
  <path class="grid" d="M44 28.0 H474"/><text class="l" x="36" y="32.0" text-anchor="end">40</text>
  <path class="wire dash" d="M44 244.0 L474 28.0"/><text class="s" x="484" y="32.0">명령과 같은 속도</text>
  <path class="ln-mute" d="M151.5 205.6 L259.0 172.3 L366.5 134.3 L474.0 82.7"/>
  <circle class="dot-mute" cx="151.5" cy="205.6" r="4.5"><title>1,000번 · 명령 10cm/s · 실제 7.1cm/s</title></circle>
  <circle class="dot-mute" cx="259.0" cy="172.3" r="4.5"><title>1,000번 · 명령 20cm/s · 실제 13.3cm/s</title></circle>
  <circle class="dot-mute" cx="366.5" cy="134.3" r="4.5"><title>1,000번 · 명령 30cm/s · 실제 20.3cm/s</title></circle>
  <circle class="dot-mute" cx="474.0" cy="82.7" r="4.5"><title>1,000번 · 명령 40cm/s · 실제 29.9cm/s</title></circle>
  <path class="ln dash" d="M151.5 240.2 L259.0 180.6 L366.5 149.7 L474.0 125.6"/>
  <circle class="dot" cx="151.5" cy="240.2" r="4.5"><title>3,999번 · 노이즈 · 명령 10cm/s · 실제 0.7cm/s</title></circle>
  <circle class="dot" cx="259.0" cy="180.6" r="4.5"><title>3,999번 · 노이즈 · 명령 20cm/s · 실제 11.7cm/s</title></circle>
  <circle class="dot" cx="366.5" cy="149.7" r="4.5"><title>3,999번 · 노이즈 · 명령 30cm/s · 실제 17.5cm/s</title></circle>
  <circle class="dot" cx="474.0" cy="125.6" r="4.5"><title>3,999번 · 노이즈 · 명령 40cm/s · 실제 21.9cm/s</title></circle>
  <path class="ln" d="M151.5 243.7 L259.0 243.4 L280.5 168.7 L302.0 161.2 L323.5 154.5 L345.0 148.2 L366.5 141.2 L474.0 114.2"/>
  <circle class="dot" cx="151.5" cy="243.7" r="4.5"><title>3,999번 · 명령 10cm/s · 실제 0.1cm/s</title></circle>
  <circle class="dot" cx="259.0" cy="243.4" r="4.5"><title>3,999번 · 명령 20cm/s · 실제 0.1cm/s</title></circle>
  <circle class="dot" cx="280.5" cy="168.7" r="4.5"><title>3,999번 · 명령 22cm/s · 실제 14.0cm/s</title></circle>
  <circle class="dot" cx="302.0" cy="161.2" r="4.5"><title>3,999번 · 명령 24cm/s · 실제 15.3cm/s</title></circle>
  <circle class="dot" cx="323.5" cy="154.5" r="4.5"><title>3,999번 · 명령 26cm/s · 실제 16.6cm/s</title></circle>
  <circle class="dot" cx="345.0" cy="148.2" r="4.5"><title>3,999번 · 명령 28cm/s · 실제 17.8cm/s</title></circle>
  <circle class="dot" cx="366.5" cy="141.2" r="4.5"><title>3,999번 · 명령 30cm/s · 실제 19.0cm/s</title></circle>
  <circle class="dot" cx="474.0" cy="114.2" r="4.5"><title>3,999번 · 명령 40cm/s · 실제 24.0cm/s</title></circle>
  <text class="s" x="484" y="86.7">1,000번 29.9</text>
  <text class="s" x="484" y="113.2">3,999번 24.0</text>
  <text class="s" x="484" y="135.6">3,999번+노이즈 21.9</text>
  <text class="l" x="44.0" y="263" text-anchor="middle">0</text>
  <text class="l" x="151.5" y="263" text-anchor="middle">0.1</text>
  <text class="l" x="259.0" y="263" text-anchor="middle">0.2</text>
  <text class="l" x="366.5" y="263" text-anchor="middle">0.3</text>
  <text class="l" x="474.0" y="263" text-anchor="middle">0.4</text>
  <text class="l" x="259" y="284" text-anchor="middle">전진 명령(m/s)</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 3,999번 모델은 노이즈가 없으면 0.2m/s까지 서 있다가 0.22m/s부터 걸었다. 점은 같은 조건으로 2~4회 실행한 평균이다.</figcaption>
</figure>

3,999번 모델은 0.3m/s 명령에서 19.0cm/s로, 0.4m/s 명령에서 24.0cm/s로 걸었다. 0.2~0.3m/s를 0.02m/s 간격으로 시험했을 때 처음 출발한 명령은 0.22m/s였다. 2,000번 모델은 0.26m/s에서 두 번 중 한 번, 0.28m/s에서는 두 번 모두 출발했다. 두 모델 모두 이 시험에서는 0.2m/s보다 높은 명령에서 첫발을 뗐다.

한번 걷기 시작하면 0.2m/s 명령에서도 멈추지 않았다. 0.3m/s 명령을 1초 준 뒤 0.2m/s로 낮췄을 때 3,999번 모델은 마지막 4초 동안 평균 14.4cm/s로 이동했다. 선 자세에서 0.2m/s 명령을 주더라도 노이즈를 넣으면 11.7cm/s로 걸었다. 이 조건에서는 행동 노이즈를 넣는 것만으로도 같은 속도 명령에서 출발했다.

느린 명령에서는 서 있어도 잃는 보상이 작다. 이동 속도 추종 보상의 식으로 계산하면 가만히 서 있는 로봇은 0.2m/s 명령에서 만점의 67%를 받지만 0.4m/s 명령에서는 20%만 받는다. 이 차이가 출발 속도에 영향을 줬을 가능성이 있으나 조건을 바꿔 다시 학습해 확인하지는 않았다.

1,000번 모델은 0.1m/s 명령에서도 걸었지만 정지 명령을 받은 처음 2초 동안에도 발을 여덟 번 들었다. 2,000번와 3,999번 모델은 이 구간에서 발을 들지 않았다. 1,000번까지는 정지 명령 비율이 최대 10%, 관절 명령 변화에 대한 감점 가중치가 최대 -0.4였고 2,000번까지는 각각 20%와 -1.0으로 커졌다. 머리 자세에 관한 설정도 같은 구간에서 바뀌어 어떤 설정이 출발 속도를 높였는지는 구분하지 못했다.

---

## 5. 걸음걸이와 진행 방향

3,999번 모델에 0.2m/s와 0.3m/s 명령을 각각 주고 같은 시각의 움직임을 나란히 놓았다.

<figure class="tlv tlv-shot" id="tlv-5-walk">
<video src="/assets/images/microduck-walking/walk-02-vs-03.mp4" poster="/assets/images/microduck-walking/walk-02-vs-03-poster.jpg" width="1280" height="578" controls muted playsinline preload="none" aria-label="3,999번 모델을 두 명령으로 실행한 영상. 0.2m/s 명령에서는 서 있고 0.3m/s 명령에서는 두 발을 번갈아 들며 걷는다"></video>
<figcaption class="tlv-cap"><b>그림 3.</b> 같은 3,999번 모델이 0.2m/s 명령에서는 서 있고 0.3m/s 명령에서는 걷는다.</figcaption>
</figure>

속도만으로는 발을 끌면서 이동하는지 구분할 수 없어 발의 높이와 접촉 여부도 기록했다.

| 측정 항목 | 0.3m/s 명령 | 0.4m/s 명령 |
|---|--:|--:|
| 떠 있는 시간의 비율(왼발 / 오른발) | 46% / 48% | 46% / 48% |
| 발을 든 최고 높이의 평균(왼발 / 오른발) | 15.6mm / 14.3mm | 15.7mm / 15.5mm |
| 최대 기울기 | 4.3도 | 4.7도 |
| 6초 동안 돌아간 방향 | 오른쪽 42도 | 오른쪽 42도 |

두 발을 비슷한 시간 동안 번갈아 들었고 몸통도 5도 넘게 기울지 않았다. 다만 전진 속도는 명령의 63%와 60%에 머물렀고 회전 명령을 주지 않았는데도 오른쪽으로 휘었다.

---

## 6. 방향 명령을 이용한 경로 추종

보행 정책은 전진 속도와 함께 회전 속도도 명령으로 받는다. 휘는 방향을 회전 명령으로 보정하면 정해진 길을 따라갈 수 있는지 3,999번 모델로 확인했다. 정책은 다시 학습하지 않고 명령을 계산하는 코드만 추가했다.

진폭 20cm, 파장 1.6m인 S자 경로를 만들고 로봇보다 22cm 앞에 있는 경로 위의 점을 목표로 삼았다. 20ms마다 목표점의 방향과 몸통이 향한 방향의 차이를 구해 회전 명령으로 바꿨다. 회전 명령은 학습 범위인 ±1.0rad/s를 넘지 않게 제한했다.

```python
error = wrap_angle(atan2(target_y - y, target_x - x) - yaw)
yaw_rate = clip(4.0 * error, -1.0, 1.0)
policy.set_vel_cmd(0.4, 0.0, yaw_rate)
```

<figure class="tlv tlv-shot" id="tlv-6-path">
<video src="/assets/images/microduck-walking/walk-s-path.mp4" poster="/assets/images/microduck-walking/walk-s-path-poster.jpg" width="854" height="552" controls muted playsinline preload="none" aria-label="3,999번 모델이 회전 명령을 받아 S자 경로를 따라 걷는 영상"></video>
<figcaption class="tlv-cap"><b>그림 4.</b> 3,999번 모델이 S자 경로를 따라 걷는다. 주황색은 목표 경로, 초록색은 현재 목표점, 하늘색은 로봇이 지나온 길이다.</figcaption>
</figure>

| 모델 | 경로 | 전진 명령 | 평균 이탈 거리 | 최대 이탈 거리 |
|---|---|--:|--:|--:|
| 1,000번 | S자 | 0.4m/s | 21.2cm | 82.8cm |
| 2,000번 | S자 | 0.4m/s | 1.4cm | 5.1cm |
| 3,999번 | S자 | 0.4m/s | 1.1cm | 3.3cm |
| 3,999번 | 직선 | 0.3m/s | 0.9cm | 2.1cm |

각 조건을 30초씩 한 번 실행했고 이탈 거리는 처음 2초를 빼고 계산했다. 3,999번 모델은 S자 경로에서 평균 1.1cm만 벗어났다. 1,000번 모델은 전체 시간의 80%에서 회전 명령이 상한에 걸렸고 경로를 크게 벗어났다.

직선 경로에서도 방향을 보정하면 휘지 않았다. 같은 모델에 전진 명령 0.3m/s만 주고 30초 동안 실행했을 때는 출발점에서 오른쪽으로 3.1m 벗어났다.

이 실험에서는 시뮬레이터가 알려 주는 로봇의 위치와 방향을 그대로 사용했다. 실제 로봇에서 같은 방식으로 경로를 따라가려면 위치를 추정하는 과정이 추가로 필요하다.

---

## 7. 1,000번과 3,999번 모델 비교

### 7.1 명령에 따른 움직임

0.2m/s 평가만 보면 1,000번 모델이 더 나아 보인다. 앞의 실험에서 얻은 값을 모아 두 모델의 차이를 비교했다. 모두 행동 노이즈를 넣지 않은 결과이고 속도와 회전은 2~3회 실행한 평균이다.

| 비교 항목 | 1,000번 | 3,999번 |
|---|--:|--:|
| 0.4m/s 명령의 전진 속도 | 29.9cm/s | 24.0cm/s |
| 선 자세에서 0.2m/s 명령으로 출발 | 출발함 | 출발하지 못함 |
| 0.5rad/s 제자리 회전 명령의 회전 속도 | 0.36rad/s | 0.01rad/s |
| 1.0rad/s 제자리 회전 명령의 회전 속도 | 0.71rad/s | 0.86rad/s |
| 정지 명령을 받은 2초 동안 발을 든 횟수 | 8번 | 0번 |
| 0.3m/s로 6초 걷는 동안 돌아간 각도 | 92도 | 41도 |
| S자 경로의 평균 이탈 거리 | 21.2cm | 1.1cm |

1,000번 모델은 0.4m/s 명령에서 더 빠르게 전진했고 느린 전진 명령과 회전 명령에도 움직였다. 대신 정지 명령을 받아도 제자리에서 발을 계속 움직였고 진행 방향이 더 많이 휘었다.

### 7.2 옆에서 밀었을 때

걷거나 서 있는 로봇을 옆에서 밀어 두 모델이 넘어지는 횟수를 비교했다. 학습할 때처럼 몸통에 옆 방향 속도를 순간적으로 더했다. 학습할 때는 방향별로 최대 0.3m/s를 더하므로 0.4m/s부터는 학습 범위를 벗어난다. 민 뒤 4초 안에 몸통이 70도 이상 기울면 넘어진 것으로 셌다.

<div class="walk-table-scroll" role="group" aria-label="옆에서 밀었을 때의 모델별 넘어짐 횟수" tabindex="0" markdown="1">

| 더한 속도 | 정지 명령, 1,000번 | 정지 명령, 3,999번 | 0.3m/s 전진, 1,000번 | 0.3m/s 전진, 3,999번 |
|---|--:|--:|--:|--:|
| 0.3m/s | 2/12 | 0/12 | 6/50 | 4/50 |
| 0.4m/s | 6/12 | 0/12 | 17/50 | 13/50 |
| 0.5m/s | 6/12 | 0/12 | 22/50 | 20/50 |
| 0.6m/s | 8/12 | 6/12 | 7/12 | 7/12 |
| 0.8m/s | 9/12 | 12/12 | 9/12 | 9/12 |

</div>

<figure class="tlv tlv-shot" id="tlv-7-push">
<video src="/assets/images/microduck-walking/walk-push.mp4" poster="/assets/images/microduck-walking/walk-push-poster.jpg" width="1280" height="578" controls muted playsinline preload="none" aria-label="1,000번과 3,999번 모델을 옆에서 민 영상. 정지 명령 중에 밀면 1,000번 모델은 넘어지고 3,999번 모델은 버틴다. 걷는 중에 민 장면에서는 두 모델 모두 버틴다"></video>
<figcaption class="tlv-cap"><b>그림 5.</b> 앞부분은 정지 명령 중에 0.5m/s의 옆 방향 속도를 더한 경우다. 뒷부분은 걷는 중에 0.4m/s를 더한 경우다.</figcaption>
</figure>

정지 명령 중에는 3,999번 모델이 0.5m/s까지 한 번도 넘어지지 않았다. 1,000번 모델은 제자리걸음을 하느라 한 발로 서 있는 순간이 있어 더 쉽게 넘어진 것으로 보인다. 다만 0.8m/s로 밀었을 때는 3,999번 모델이 매번 넘어졌고 1,000번 모델은 12번 중 3번 버텼다. 3,999번 모델은 가만히 서 있어 미는 시점을 바꿔도 조건이 거의 같으므로 12번의 결과는 왼쪽과 오른쪽 두 조건을 반복한 것에 가깝다.

걷는 중에는 두 모델의 차이가 작았다. 0.3~0.5m/s는 걸음 한 주기인 0.5초를 0.02초 간격으로 나눠 양쪽에서 25번씩 밀었는데 같은 세기라도 미는 시점에 따라 넘어지기도 하고 버티기도 했다. 0.3m/s로 밀었을 때 밀지 않은 경우보다 옆으로 더 움직인 거리도 5.6cm와 5.2cm로 비슷했다.

---

## 8. 정리

4,000회 학습한 모델은 0.2m/s 명령으로는 첫발을 떼지 못했다. 0.3m/s로 먼저 출발시킨 뒤 0.2m/s로 낮추면 계속 걸었다. 같은 속도에서도 출발할 때와 이미 걷고 있을 때의 동작이 달랐다.

1,000번 모델은 느린 명령에도 출발했고 0.4m/s 명령에서 더 빠르게 전진했다. 3,999번 모델은 정지 명령을 받으면 발을 움직이지 않았다. 회전 명령을 보정했을 때는 S자 경로에서 평균 1.1cm 벗어났다. 서 있는 모델을 옆에서 밀어 속도를 0.3~0.5m/s 더했을 때는 3,999번 모델이 더 자주 버텼다. 걷는 중에 밀었을 때는 두 모델의 결과가 비슷했다.

모든 평가는 평지 시뮬레이션에서 진행했다. 경로 추종에는 시뮬레이터의 위치와 방향을 사용했으므로 실물에 적용하려면 위치를 추정하는 과정이 필요하다.

### 참고 자료

- [microduck_rl 평지 보행 설정](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/src/mjlab_microduck/tasks/microduck_velocity_env_cfg.py)
- [microduck_rl 추론 스크립트](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/scripts/infer_policy.py)
- [mjlab 1.3.0 보행 보상 함수](https://github.com/mujocolab/mjlab/blob/v1.3.0/src/mjlab/tasks/velocity/mdp/rewards.py)
