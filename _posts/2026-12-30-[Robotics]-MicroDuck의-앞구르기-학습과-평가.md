---
title: "[Robotics] MicroDuck의 앞구르기 학습과 평가"
excerpt: "MicroDuck이 앞구르기를 마친 뒤 어떤 자세로 서는지 비교한다. 뒤로 기울어진 자세에서 구르는 장면과 걷다가 구르고 다시 걷는 장면도 담는다."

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

permalink: /dev/microduck-roulade-training/

toc: true
toc_sticky: true

published: true
date: 2026-12-30
last_modified_at: 2026-12-30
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
.tlv-shot video,.tlv-shot img{display:block;width:100%;height:auto;border-radius:4px;background:var(--tlv-soft)}
.tlv-svg .ln{fill:none;stroke:var(--tlv-accent);stroke-width:2;stroke-linejoin:round}
.tlv-svg .dot{fill:var(--tlv-accent);stroke:#fff;stroke-width:1.5}
.tlv-svg .grid{stroke:var(--tlv-line);stroke-width:1}
#tlv-3-steps{display:grid;grid-template-columns:minmax(0,1fr)}
#tlv-3-steps>a{display:block;max-width:100%}
#tlv-3-steps>a>figure,#tlv-3-steps img{display:block;width:100%;margin:0;padding:0}
.roulade-table-scroll{max-width:100%;overflow-x:auto}
.roulade-table-scroll table{margin-bottom:0}
.roulade-table-scroll:focus-visible,.tlv-scroll:focus-visible{outline:2px solid var(--tlv-accent-text);outline-offset:2px}
</style>

## 1. 배경

평지 보행에 이어 이번에는 MicroDuck의 앞구르기를 학습했다. 선 자세에서 머리를 바닥에 대고 한 바퀴 구른 뒤 두 발로 일어나는 동작이다.

본 학습에서 저장한 체크포인트 여섯 개는 모두 착지 판정을 통과했다. 영상을 보니 그중 다섯 개는 머리를 다리에 기댄 채 서 있었고 마지막 모델만 머리를 들었다. 몸통 기울기로 착지를 판정했기 때문에 표에서 결과가 같아도 머리 자세는 달랐다.

학습 로그에서 자세가 달라진 시점의 단서를 찾아봤다. 시작 자세와 행동 노이즈를 바꿔 구르기를 반복하고 마지막에는 앞선 글의 보행 모델을 연결해 걷다가 구른 뒤 다시 걷는 동작을 시험했다. [평지 보행 학습과 평가](/dev/microduck-walking-training/)

---

## 2. 학습 조건과 보상

### 2.1 학습 조건

보행과 같이 T4 GPU 한 장당 2,048개씩 총 4,096개 환경을 실행했다. 태스크와 보상 함수는 저장소의 앞구르기 설정을 그대로 사용했다. 먼저 30회를 돌려 소요 시간을 재고 6시간 안에 실행할 반복 횟수를 정했다. 본 학습은 6,543회에 344분이 걸렸다.

한 에피소드는 5초다. 학습 초기에는 절반만 선 자세에서 시작한다. 나머지는 회전이 50~340도 진행된 자세에서 시작해 처음부터 한 바퀴를 돌기 어려운 모델도 착지와 일어서기를 연습할 수 있다. 선 자세로 시작하는 비율은 3,000회에 65%, 6,000회에 80%로 늘어난다.

### 2.2 회전과 착지 보상

회전하는 동안에는 앞으로 구르는 각도와 머리 접촉에 보상을 준다. 착지한 뒤에는 몸통이 충분히 높고 수평에 가까운지, 다리 자세가 어떤지를 본다.

| 항목 | 가중치 | 계산 방식 |
|---|--:|---|
| `roulade_progress` | 8.0 | 앞으로 회전한 각도가 늘어난 만큼 360도까지 지급 |
| `roulade_head_pivot` | 0.5 | 머리를 바닥에 대고 회전할 때 지급 |
| `roulade_landing_composite` | 4.0 | 착지 후 몸통 높이와 기울기, 다리 관절 자세로 계산 |
| `roulade_landing_sharp` | 2.0 | 착지 후 몸통 높이와 기울기를 더 좁은 범위로 계산 |
| `roulade_stand_tax` | 5.0 | 착지 후 몸통이 11.5cm보다 낮으면 감점 |
| `self_collisions` | -0.1 | 몸의 부위끼리 닿으면 감점 |

회전 각도는 몸이 바닥에 닿아 있을 때만 누적된다. 착지 보상은 260도를 넘게 회전한 뒤부터 커지고 머리 윗면이 바닥에 닿은 적이 있어야 받는다. 제자리에 서 있거나 공중에서 도는 동작으로는 착지 보상을 받지 못한다.

---

## 3. 체크포인트별 평가

선 자세에서 시작해 5초 동안 실행했다. 앞구르기 정책은 별도의 속도 명령 없이 바로 구르기 시작한다. 260도 넘게 회전하고 마지막 0.5초 동안 몸통 기울기가 30도보다 작으면 착지에 성공한 것으로 판정했다. 반복 번호를 0부터 세므로 6,543회를 마친 모델의 번호는 6,542다.

| 체크포인트 | 최대 회전 각도 | 마지막 몸통 기울기 | 착지 |
|---|--:|--:|---|
| 30회 시험 | 125도 | 82.8도 | 실패 |
| 500번 | 364도 | 0.9도 | 성공 |
| 1,000번 | 370도 | 1.0도 | 성공 |
| 2,000번 | 367도 | 1.8도 | 성공 |
| 3,000번 | 363도 | 1.6도 | 성공 |
| 5,000번 | 363도 | 1.4도 | 성공 |
| 6,542번 | 361도 | 1.6도 | 성공 |

30회 학습한 모델은 125도까지 돌고 쓰러졌지만 500번 모델부터는 한 바퀴를 돌아 두 발로 섰다. 바로 선 자세에서 한 번씩 실행했을 때는 500번과 6,542번 모두 착지 기준을 통과했다.

<figure class="tlv tlv-shot" id="tlv-3-steps">
<img src="/assets/images/microduck-roulade/roulade-steps.jpg" width="960" height="600" loading="lazy" alt="6,542번 모델의 앞구르기 여섯 장면. 선 자세에서 머리를 바닥에 대고 거꾸로 선 뒤 등 쪽으로 넘어가 두 발로 착지한다">
<figcaption class="tlv-cap"><b>그림 1.</b> 6,542번 모델은 0.34초에 머리를 바닥에 대고 0.94초에 발이 다시 바닥에 닿았다.</figcaption>
</figure>

모델을 내려받아 로컬 CPU의 MuJoCo에서 같은 조건으로 실행했을 때도 회전 각도와 기울기가 표와 일치했다. 이후 실험은 모두 로컬에서 진행했다.

---

## 4. 착지 자세와 자기 충돌 감점

### 4.1 머리 위치

착지 판정에는 몸통 기울기만 사용하므로 몸통 높이와 목 관절 각도를 추가로 기록했다. 머리 높이는 머리에 달린 카메라 위치를 몸통 기준점과 비교한 값이다.

| 체크포인트 | 몸통 높이 | 몸통 기준 머리 높이 | 목 관절 각도 | 머리와 다리의 접촉 |
|---|--:|--:|--:|---|
| 500번 | 11.6cm | -2.8cm | -90도 | 계속 닿음 |
| 1,000번 | 11.6cm | -1.4cm | -73도 | 계속 닿음 |
| 2,000번 | 11.7cm | -2.0cm | -80도 | 계속 닿음 |
| 3,000번 | 11.7cm | -1.9cm | -79도 | 계속 닿음 |
| 5,000번 | 11.7cm | -2.4cm | -82도 | 계속 닿음 |
| 6,542번 | 11.7cm | +7.2cm | 20도 | 없음 |

여섯 모델의 착지 후 몸통 높이는 11.6~11.7cm였다. 머리 자세는 달랐다. 5,000번까지는 목을 깊이 숙여 머리를 다리에 기댔다. 6,542번은 목 관절이 기본값인 20도로 돌아왔고 머리와 다리 사이의 접촉이 사라졌다.

<figure class="tlv tlv-shot" id="tlv-4-pose">
<video src="/assets/images/microduck-roulade/roulade-5000-vs-6542.mp4" poster="/assets/images/microduck-roulade/roulade-5000-vs-6542-poster.jpg" width="1280" height="578" controls muted playsinline preload="none" aria-label="5,000번과 6,542번 모델의 앞구르기를 0.4배속으로 비교한 영상. 5,000번은 머리를 다리에 기댄 채 서고 6,542번은 머리를 들고 선다"></video>
<figcaption class="tlv-cap"><b>그림 2.</b> 착지한 뒤 5,000번 모델은 머리를 다리에 기대고 6,542번 모델은 머리를 든다.</figcaption>
</figure>

착지 보상에는 몸통과 다리 관절의 자세가 들어간다. 몸통과 다리가 비슷한 자세라면 목을 숙여도 비슷한 점수를 받을 수 있다. 머리가 다리에 닿을 때는 `self_collisions` 항목에서 감점을 받는다.

### 4.2 학습 로그의 변화 시점

학습 로그에서 착지 보상과 자기 충돌 감점을 비교했다. 두 값 모두 에피소드 길이로 나눈 초당 평균이다.

<figure class="tlv">
<div class="tlv-scroll" tabindex="0" role="group" aria-label="착지 보상과 자기 충돌 감점 그래프" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 420" role="img" aria-label="착지 보상은 1,000회 무렵까지 크게 오른 뒤 거의 일정했고 자기 충돌 감점은 6,000회 직후 0에 가까워졌다">
  <text class="t" x="0" y="12">착지 보상(roulade_landing_composite)</text>
  <path class="wire dash" d="M253.1 44 V172 M253.1 248 V348"/><text class="s" x="253.1" y="38" text-anchor="middle">서서 시작 65%</text>
  <path class="wire dash" d="M462.2 44 V172 M462.2 248 V348"/><text class="s" x="462.2" y="38" text-anchor="middle">80%</text>
  <path class="grid" d="M44 172.0 H500"/><text class="l" x="36" y="176.0" text-anchor="end">0</text>
  <path class="grid" d="M44 142.0 H500"/><text class="l" x="36" y="146.0" text-anchor="end">1</text>
  <path class="grid" d="M44 112.0 H500"/><text class="l" x="36" y="116.0" text-anchor="end">2</text>
  <path class="grid" d="M44 82.0 H500"/><text class="l" x="36" y="86.0" text-anchor="end">3</text>
  <path class="grid" d="M44 52.0 H500"/><text class="l" x="36" y="56.0" text-anchor="end">4</text>
  <path class="ln" d="M45.7 172.0 L49.2 171.9 L52.7 171.9 L56.2 171.9 L59.7 171.3 L63.2 170.9 L66.7 165.0 L70.1 144.0 L73.6 122.4 L77.1 117.3 L80.6 106.7 L84.1 103.3 L87.6 101.4 L91.0 101.1 L94.5 100.1 L98.0 100.6 L101.5 100.8 L105.0 98.7 L108.5 97.8 L112.0 98.0 L115.4 99.7 L118.9 98.7 L122.4 98.8 L125.9 95.6 L129.4 94.1 L132.9 93.1 L136.3 91.8 L139.8 90.9 L143.3 90.3 L146.8 89.7 L150.3 90.1 L153.8 88.4 L157.3 86.6 L160.7 86.0 L164.2 85.6 L167.7 85.4 L171.2 85.3 L174.7 84.7 L178.2 84.7 L181.6 84.9 L185.1 84.7 L188.6 85.1 L192.1 84.7 L195.6 84.1 L199.1 84.5 L202.6 84.1 L206.0 83.4 L209.5 83.2 L213.0 83.3 L216.5 82.8 L220.0 83.2 L223.5 83.0 L226.9 83.0 L230.4 82.9 L233.9 82.6 L237.4 82.3 L240.9 82.4 L244.4 81.9 L247.9 81.8 L251.3 82.1 L254.8 82.5 L258.3 82.5 L261.8 81.9 L265.3 81.8 L268.8 81.5 L272.2 81.5 L275.7 81.5 L279.2 81.5 L282.7 81.3 L286.2 81.2 L289.7 81.7 L293.2 82.0 L296.6 81.6 L300.1 81.7 L303.6 81.8 L307.1 81.2 L310.6 81.3 L314.1 81.5 L317.5 81.9 L321.0 81.6 L324.5 81.7 L328.0 81.8 L331.5 81.6 L335.0 81.4 L338.5 81.4 L341.9 81.9 L345.4 82.2 L348.9 81.3 L352.4 81.3 L355.9 81.0 L359.4 80.7 L362.8 81.4 L366.3 81.7 L369.8 81.7 L373.3 81.8 L376.8 81.8 L380.3 82.4 L383.8 82.2 L387.2 82.1 L390.7 81.8 L394.2 81.4 L397.7 81.8 L401.2 81.7 L404.7 82.1 L408.1 82.1 L411.6 82.1 L415.1 81.8 L418.6 81.8 L422.1 81.9 L425.6 82.1 L429.1 82.5 L432.5 82.4 L436.0 82.7 L439.5 82.6 L443.0 82.3 L446.5 82.3 L450.0 81.9 L453.4 81.7 L456.9 81.5 L460.4 81.7 L463.9 81.5 L467.4 81.4 L470.9 81.3 L474.4 80.6 L477.8 80.5 L481.3 80.4 L484.8 80.2 L488.3 80.1 L491.8 80.2 L495.3 80.4 L498.5 79.9"/>
  <circle class="dot" cx="498.3" cy="80.0" r="5"/><text class="s" x="512" y="84.0">마지막 3.07</text>
  <text class="t" x="0" y="216">자기 충돌 감점(self_collisions)</text>
  <path class="grid" d="M44 248.0 H500"/><text class="l" x="36" y="252.0" text-anchor="end">0</text>
  <path class="grid" d="M44 281.3 H500"/><text class="l" x="36" y="285.3" text-anchor="end">-0.05</text>
  <path class="grid" d="M44 314.7 H500"/><text class="l" x="36" y="318.7" text-anchor="end">-0.1</text>
  <path class="grid" d="M44 348.0 H500"/><text class="l" x="36" y="352.0" text-anchor="end">-0.15</text>
  <path class="ln" d="M45.7 251.9 L49.2 251.9 L52.7 252.3 L56.2 251.5 L59.7 252.2 L63.2 253.8 L66.7 254.4 L70.1 253.8 L73.6 257.9 L77.1 268.8 L80.6 282.0 L84.1 286.7 L87.6 295.0 L91.0 304.7 L94.5 312.9 L98.0 314.3 L101.5 311.6 L105.0 316.4 L108.5 325.6 L112.0 328.0 L115.4 329.3 L118.9 337.5 L122.4 341.5 L125.9 346.6 L129.4 345.6 L132.9 346.9 L136.3 345.6 L139.8 333.7 L143.3 322.7 L146.8 317.4 L150.3 318.6 L153.8 313.8 L157.3 312.0 L160.7 314.2 L164.2 310.1 L167.7 307.9 L171.2 307.5 L174.7 310.1 L178.2 310.2 L181.6 311.2 L185.1 315.0 L188.6 314.1 L192.1 313.0 L195.6 309.7 L199.1 310.2 L202.6 310.3 L206.0 309.7 L209.5 311.9 L213.0 311.1 L216.5 310.9 L220.0 310.7 L223.5 311.8 L226.9 309.8 L230.4 313.9 L233.9 315.2 L237.4 315.7 L240.9 314.2 L244.4 309.2 L247.9 309.3 L251.3 310.8 L254.8 308.2 L258.3 308.7 L261.8 308.6 L265.3 309.4 L268.8 310.0 L272.2 309.8 L275.7 308.1 L279.2 307.5 L282.7 306.8 L286.2 307.9 L289.7 308.9 L293.2 309.0 L296.6 312.3 L300.1 309.3 L303.6 306.2 L307.1 305.7 L310.6 307.7 L314.1 306.7 L317.5 305.3 L321.0 304.7 L324.5 304.6 L328.0 303.8 L331.5 305.4 L335.0 305.3 L338.5 304.5 L341.9 304.5 L345.4 304.0 L348.9 304.8 L352.4 305.2 L355.9 305.0 L359.4 305.9 L362.8 303.2 L366.3 303.7 L369.8 305.3 L373.3 303.5 L376.8 303.4 L380.3 303.1 L383.8 303.8 L387.2 304.5 L390.7 303.9 L394.2 304.4 L397.7 303.6 L401.2 303.6 L404.7 303.1 L408.1 303.5 L411.6 302.7 L415.1 303.3 L418.6 303.4 L422.1 301.8 L425.6 301.5 L429.1 301.6 L432.5 301.3 L436.0 300.3 L439.5 299.9 L443.0 298.5 L446.5 297.5 L450.0 296.5 L453.4 296.9 L456.9 296.4 L460.4 294.7 L463.9 288.0 L467.4 273.9 L470.9 250.4 L474.4 248.7 L477.8 248.7 L481.3 248.6 L484.8 248.6 L488.3 248.5 L491.8 248.4 L495.3 248.5 L498.5 248.5"/>
  <circle class="dot" cx="498.3" cy="248.5" r="5"/><text class="s" x="512" y="252.5">마지막 -0.001</text>
  <text class="l" x="44.0" y="366" text-anchor="middle">0</text>
  <text class="l" x="113.7" y="366" text-anchor="middle">1,000</text>
  <text class="l" x="183.4" y="366" text-anchor="middle">2,000</text>
  <text class="l" x="253.1" y="366" text-anchor="middle">3,000</text>
  <text class="l" x="322.8" y="366" text-anchor="middle">4,000</text>
  <text class="l" x="392.5" y="366" text-anchor="middle">5,000</text>
  <text class="l" x="462.2" y="366" text-anchor="middle">6,000</text>
  <text class="l" x="272" y="384" text-anchor="middle">PPO 반복</text>
  <text class="s c-bad" x="78.8" y="410" text-anchor="middle">숙임</text>
  <text class="s c-bad" x="113.7" y="410" text-anchor="middle">숙임</text>
  <text class="s c-bad" x="183.4" y="410" text-anchor="middle">숙임</text>
  <text class="s c-bad" x="253.1" y="410" text-anchor="middle">숙임</text>
  <text class="s c-bad" x="392.5" y="410" text-anchor="middle">숙임</text>
  <text class="s c-good" x="499.9" y="410" text-anchor="middle">듦</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 3.</b> 착지 보상은 1,000회 무렵까지 크게 올랐고 자기 충돌 감점은 6,000회 이후 0에 가까워졌다. 50회 단위 평균이며 아래쪽 글자는 착지 후 머리 자세다.</figcaption>
</figure>

착지 보상은 200회대까지 0.03에 머물다가 400회대에 1.74, 900회대에 2.47까지 올랐다. 이후 학습이 끝날 때까지 늘어난 양은 0.59였다.

자기 충돌 감점은 5,900회대에 -0.07이었고 6,140회부터 -0.001 수준으로 줄었다. 같은 기간 착지 보상은 3.01에서 3.04로 거의 그대로였다. 영상은 5,000번과 6,542번 체크포인트를 비교했고 감점이 줄어든 시점은 학습 로그에서 확인했다.

6,000회에 선 자세로 시작하는 비율도 65%에서 80%로 늘었다. 시작 자세 비율이 바뀐 뒤 감점이 줄었지만 이번 학습 기록만으로 두 변화의 인과관계를 판단하기는 어렵다.

---

## 5. 시작 자세와 노이즈에 따른 성공 여부

### 5.1 학습 범위 안의 시작 자세

학습에서는 선 자세로 시작할 때 몸통을 앞뒤와 좌우로 최대 5도까지 기울인다. 같은 범위에서 시작 자세를 무작위로 바꿔 모델마다 20번씩 실행했고 여섯 모델이 120번 모두 착지했다.

학습 로그의 평균 표준편차만큼 관절 명령에 노이즈를 넣은 시험에서는 120번 중 119번 착지했다. 실패한 한 번은 500번 모델이 두 바퀴를 구른 경우로 5초가 끝날 때까지 완전히 일어서지 못했다. 노이즈는 입을 제외한 관절에 같은 크기로 넣었고 바로 선 자세에서 시작했다.

### 5.2 뒤로 기운 시작 자세

시작 자세의 기울기를 최대 15도까지 넓혔을 때는 120번 중 104번 착지했다. 실패한 16번은 모두 시작할 때 몸통이 뒤로 5도 넘게 기울어 있었다. 뒤로 기운 각도만 바꿔 모델과 각도별로 세 번씩 다시 실행했다.

<div class="roulade-table-scroll" tabindex="0" role="group" aria-label="뒤로 기운 각도별 성공 횟수" markdown="1">

| 체크포인트 | 4도 | 6도 | 8도 | 10도 | 12도 | 15도 |
|---|--:|--:|--:|--:|--:|--:|
| 500번 | 3/3 | 0/3 | 0/3 | 0/3 | 0/3 | 0/3 |
| 1,000번 | 3/3 | 3/3 | 0/3 | 0/3 | 0/3 | 0/3 |
| 2,000번 | 3/3 | 3/3 | 3/3 | 3/3 | 0/3 | 0/3 |
| 3,000번 | 3/3 | 3/3 | 3/3 | 3/3 | 0/3 | 0/3 |
| 5,000번 | 3/3 | 3/3 | 3/3 | 3/3 | 2/3 | 0/3 |
| 6,542번 | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 | 0/3 |

</div>

500번 모델은 뒤로 6도만 기울어도 구르지 못했지만 6,542번 모델은 12도에서도 세 번 모두 착지했다. 학습 범위인 5도 밖의 자세에서는 체크포인트에 따라 차이가 났다. 앞으로 최대 20도, 좌우로 15도 기울인 조건에서는 여섯 모델이 모두 성공했다.

위 표에서는 총 46번 실패했다. 15번은 뒤로 넘어졌고 31번은 앞으로 기울었다가 구르지 못한 채 제자리에 섰다. 실패한 46번 중 44번은 마지막에 서 있었다. 끝 자세만 보면 착지한 로봇처럼 보여서 회전 각도까지 확인해야 했다.

### 5.3 구르는 방향

6,542번 모델은 뒤로 더 기운 상태에서도 굴렀지만 구르는 방향은 더 많이 틀어졌다. 5.1절의 첫 시험에서 구른 뒤 몸통이 돌아간 각도는 평균 14.4도로 5,000번 모델의 2.6도보다 컸다. 옆으로 벗어난 거리도 7.4cm와 2.1cm로 차이가 났다. 6,542번 모델은 그림 1처럼 머리를 옆으로 돌리고 두 다리를 엇갈려 구른다.

---

## 6. 보행 중 앞구르기 전환

이전 글의 3,999번 보행 모델로 3초 동안 전진한 뒤 추론 스크립트의 `trigger_behavior("roulade")`로 앞구르기 모델을 불렀다. 추론 스크립트는 기본으로 2초 뒤 보행 모델로 돌아온다. 두 모델 모두 1.2초 안에 몸통을 세웠다. 일어선 뒤 머리를 숙인 자세가 오래 이어지지 않도록 보행 모델로 돌아오는 시간을 1.4초로 줄였다. 보행 모델로 돌아오면 다시 0.4m/s 전진 명령을 줬다.

<figure class="tlv tlv-shot" id="tlv-6-combo">
<video src="/assets/images/microduck-roulade/walk-roulade-walk.mp4?v=4702c4c8" poster="/assets/images/microduck-roulade/walk-roulade-walk-poster.jpg?v=4702c4c8" width="960" height="560" controls muted playsinline preload="none" aria-label="MicroDuck이 걷다가 앞구르기를 하고 일어나 다시 걷는 영상"></video>
<figcaption class="tlv-cap"><b>그림 4.</b> 걷는 도중 앞구르기를 실행하고 1.4초 뒤 다시 걷는다.</figcaption>
</figure>

5,000번과 6,542번 앞구르기 모델을 각각 두 조건에서 시험했다. 걷다가 1초 멈춘 뒤 구르는 조건과 걷는 도중 바로 구르는 조건이다. 모델과 조건마다 전환 시점을 0.06초씩 옮겨 아홉 번 실행했다.

36번 모두 구른 뒤 넘어지지 않고 다시 걸었다. 앞구르기 학습은 정해진 자세에서 시작했는데 0.4m/s 명령으로 걷는 도중 모델을 바꿔도 구르기에 성공했다. 구른 뒤 4초 동안 이동한 거리는 평균 94cm였다. 머리를 숙인 채 착지하는 5,000번 모델도 보행으로 복귀했다.

---

## 7. 정리

500번 체크포인트부터 선 자세에서 한 바퀴를 굴러 두 발로 섰다. 학습이 더 진행된 6,542번 모델은 착지 후 머리를 들었고 몸통이 뒤로 12도 기운 상태에서도 세 번 모두 성공했다. 구른 뒤의 진행 방향은 5,000번 모델보다 더 많이 틀어졌다.

보행과 앞구르기를 연결한 시험에서는 36번 모두 구른 뒤 다시 걸었다. 평가는 평지 시뮬레이션에서 진행했다. 머리가 바닥에 닿을 때의 충격은 이번 평가 항목에 포함하지 않았다.

### 참고 자료

- [microduck_rl 앞구르기 설정](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/src/mjlab_microduck/tasks/microduck_roulade_env_cfg.py)
- [microduck_rl 보상 함수](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/src/mjlab_microduck/tasks/mdp.py)
- [microduck_rl 추론 스크립트](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/scripts/infer_policy.py)
