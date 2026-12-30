---
title: "[Robotics] MicroDuck의 춤 동작 학습과 평가"
excerpt: "MicroDuck이 여덟 박 안무에 맞춰 발을 드는 모습과 한 발로 디딜 때 몸이 기우는 이유를 살펴본다. 박자를 늦추거나 옆에서 밀었을 때의 움직임도 비교한다."
nav_section: physical-ai
nav_topic: robotics

categories:
  - Dev
tags:
  - Dev
  - Kaggle
  - MicroDuck
  - MuJoCo
  - PPO
  - Robotics

permalink: /dev/microduck-dance-training/

toc: true
toc_sticky: true

date: 2026-12-30 11:41:59 +0900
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
.tlv-svg .ln-mute{fill:none;stroke:var(--tlv-mute);stroke-width:2;stroke-linejoin:round}
.tlv-svg .ln-good{fill:none;stroke:var(--tlv-good);stroke-width:2;stroke-linejoin:round}
.tlv-svg .grid{fill:none;stroke:var(--tlv-line);stroke-width:1}
#tlv-4-steps{display:grid;grid-template-columns:minmax(0,1fr)}
#tlv-4-steps>a{display:block;max-width:100%}
#tlv-4-steps>a>figure,#tlv-4-steps img{display:block;width:100%;margin:0;padding:0}
.dance-table-scroll{max-width:100%;overflow-x:auto}
.dance-table-scroll table{margin-bottom:0}
.dance-implementation>summary{cursor:pointer;font-weight:600}
.dance-table-scroll:focus-visible,.tlv-scroll:focus-visible{outline:2px solid var(--tlv-accent-text);outline-offset:2px}
</style>

## 1. 배경

평지 보행과 앞구르기에 이어 MicroDuck에게 여덟 박짜리 안무를 학습시켰다. 앞의 네 박에서는 두 발을 붙인 채 몸을 흔들고 뒤의 네 박에서는 발을 번갈아 든다. 저장소에 춤을 위한 설정이 없어서 안무의 기준 자세와 보상 항목을 새로 정했다. [앞구르기 학습과 평가](/dev/microduck-roulade-training/)

500번 체크포인트부터 발을 들 박자를 모두 맞췄다. [마지막 모델의 영상](#tlv-3-dance)을 보면 처음 네 박은 안무에 가깝다. 한 발을 드는 박에 들어가자 몸이 디딘 발 쪽으로 크게 기울었다. 안무대로 한 발을 들어도 균형을 잡을 수 있는지 알아보려고 기준 자세와 실제 움직임에서 무게중심이 어디에 놓이는지 비교했다.

---

## 2. 안무와 보상

### 2.1 여덟 박 안무

빠르기는 120 BPM이다. 한 박이 0.5초이고 여덟 박이 4초다. 앞의 네 박에서는 두 발을 바닥에 붙인 채 박마다 무릎을 굽혀 몸을 1cm 낮추고 몸통을 좌우로 기울이며 비튼다. 뒤의 네 박에서는 오른발과 왼발을 번갈아 1.5cm 들고 고개를 좌우로 돌린다. 고개는 여덟 박 내내 박마다 한 번씩 까딱인다.

<figure class="tlv">
<div class="tlv-scroll" tabindex="0" role="group" aria-label="여덟 박 안무 시간표" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 280" role="img" aria-label="앞의 네 박은 두 발을 붙이고 몸을 흔들며 뒤의 네 박은 발을 번갈아 들고 고개를 돌린다">
  <text class="l" x="124.5" y="12" text-anchor="middle">1박</text>
  <text class="l" x="181.5" y="12" text-anchor="middle">2박</text>
  <text class="l" x="238.5" y="12" text-anchor="middle">3박</text>
  <text class="l" x="295.5" y="12" text-anchor="middle">4박</text>
  <text class="l" x="352.5" y="12" text-anchor="middle">5박</text>
  <text class="l" x="409.5" y="12" text-anchor="middle">6박</text>
  <text class="l" x="466.5" y="12" text-anchor="middle">7박</text>
  <text class="l" x="523.5" y="12" text-anchor="middle">8박</text>
  <path class="grid" d="M96.0 20 V274"/>
  <path class="grid" d="M153.0 20 V274"/>
  <path class="grid" d="M210.0 20 V274"/>
  <path class="grid" d="M267.0 20 V274"/>
  <path class="wire dash" d="M324.0 20 V274"/>
  <path class="grid" d="M381.0 20 V274"/>
  <path class="grid" d="M438.0 20 V274"/>
  <path class="grid" d="M495.0 20 V274"/>
  <path class="grid" d="M552.0 20 V274"/>
  <text class="s" x="0" y="53.0">몸 낮추기</text>
  <path class="grid" d="M96 58.0 H552"/>
  <path class="ln" d="M96.0 58.0 L98.3 57.7 L100.6 56.9 L102.8 55.6 L105.1 53.8 L107.4 51.8 L109.7 49.6 L112.0 47.3 L114.2 45.2 L116.5 43.3 L118.8 41.7 L121.1 40.6 L123.4 40.1 L125.6 40.1 L127.9 40.6 L130.2 41.7 L132.5 43.3 L134.8 45.2 L137.0 47.3 L139.3 49.6 L141.6 51.8 L143.9 53.8 L146.2 55.6 L148.4 56.9 L150.7 57.7 L153.0 58.0 L155.3 57.7 L157.6 56.9 L159.8 55.6 L162.1 53.8 L164.4 51.8 L166.7 49.6 L169.0 47.3 L171.2 45.2 L173.5 43.3 L175.8 41.7 L178.1 40.6 L180.4 40.1 L182.6 40.1 L184.9 40.6 L187.2 41.7 L189.5 43.3 L191.8 45.2 L194.0 47.3 L196.3 49.6 L198.6 51.8 L200.9 53.8 L203.2 55.6 L205.4 56.9 L207.7 57.7 L210.0 58.0 L212.3 57.7 L214.6 56.9 L216.8 55.6 L219.1 53.8 L221.4 51.8 L223.7 49.6 L226.0 47.3 L228.2 45.2 L230.5 43.3 L232.8 41.7 L235.1 40.6 L237.4 40.1 L239.6 40.1 L241.9 40.6 L244.2 41.7 L246.5 43.3 L248.8 45.2 L251.0 47.3 L253.3 49.6 L255.6 51.8 L257.9 53.8 L260.2 55.6 L262.4 56.9 L264.7 57.7 L267.0 58.0 L269.3 57.7 L271.6 56.9 L273.8 55.6 L276.1 53.8 L278.4 51.8 L280.7 49.6 L283.0 47.3 L285.2 45.2 L287.5 43.3 L289.8 41.7 L292.1 40.6 L294.4 40.1 L296.6 40.1 L298.9 40.6 L301.2 41.7 L303.5 43.3 L305.8 45.2 L308.0 47.3 L310.3 49.6 L312.6 51.8 L314.9 53.8 L317.2 55.6 L319.4 56.9 L321.7 57.7 L324.0 58.0 L326.3 57.9 L328.6 57.6 L330.8 57.0 L333.1 56.3 L335.4 55.5 L337.7 54.6 L340.0 53.7 L342.2 52.9 L344.5 52.1 L346.8 51.5 L349.1 51.1 L351.4 50.8 L353.6 50.8 L355.9 51.1 L358.2 51.5 L360.5 52.1 L362.8 52.9 L365.0 53.7 L367.3 54.6 L369.6 55.5 L371.9 56.3 L374.2 57.0 L376.4 57.6 L378.7 57.9 L381.0 58.0 L383.3 57.9 L385.6 57.6 L387.8 57.0 L390.1 56.3 L392.4 55.5 L394.7 54.6 L397.0 53.7 L399.2 52.9 L401.5 52.1 L403.8 51.5 L406.1 51.1 L408.4 50.8 L410.6 50.8 L412.9 51.1 L415.2 51.5 L417.5 52.1 L419.8 52.9 L422.0 53.7 L424.3 54.6 L426.6 55.5 L428.9 56.3 L431.2 57.0 L433.4 57.6 L435.7 57.9 L438.0 58.0 L440.3 57.9 L442.6 57.6 L444.8 57.0 L447.1 56.3 L449.4 55.5 L451.7 54.6 L454.0 53.7 L456.2 52.9 L458.5 52.1 L460.8 51.5 L463.1 51.1 L465.4 50.8 L467.6 50.8 L469.9 51.1 L472.2 51.5 L474.5 52.1 L476.8 52.9 L479.0 53.7 L481.3 54.6 L483.6 55.5 L485.9 56.3 L488.2 57.0 L490.4 57.6 L492.7 57.9 L495.0 58.0 L497.3 57.9 L499.6 57.6 L501.8 57.0 L504.1 56.3 L506.4 55.5 L508.7 54.6 L511.0 53.7 L513.2 52.9 L515.5 52.1 L517.8 51.5 L520.1 51.1 L522.4 50.8 L524.6 50.8 L526.9 51.1 L529.2 51.5 L531.5 52.1 L533.8 52.9 L536.0 53.7 L538.3 54.6 L540.6 55.5 L542.9 56.3 L545.2 57.0 L547.4 57.6 L549.7 57.9 L552.0 58.0"/>
  <text class="l" x="560" y="53.0">1cm, 0.4cm</text>
  <text class="s" x="0" y="83.0">좌우 기울기</text>
  <path class="grid" d="M96 79.0 H552"/>
  <path class="ln" d="M96.0 79.0 L98.3 80.3 L100.6 81.5 L102.8 82.7 L105.1 83.8 L107.4 84.9 L109.7 85.8 L112.0 86.7 L114.2 87.4 L116.5 88.0 L118.8 88.5 L121.1 88.8 L123.4 89.0 L125.6 89.0 L127.9 88.8 L130.2 88.5 L132.5 88.0 L134.8 87.4 L137.0 86.7 L139.3 85.8 L141.6 84.9 L143.9 83.8 L146.2 82.7 L148.4 81.5 L150.7 80.3 L153.0 79.0 L155.3 77.7 L157.6 76.5 L159.8 75.3 L162.1 74.2 L164.4 73.1 L166.7 72.2 L169.0 71.3 L171.2 70.6 L173.5 70.0 L175.8 69.5 L178.1 69.2 L180.4 69.0 L182.6 69.0 L184.9 69.2 L187.2 69.5 L189.5 70.0 L191.8 70.6 L194.0 71.3 L196.3 72.2 L198.6 73.1 L200.9 74.2 L203.2 75.3 L205.4 76.5 L207.7 77.7 L210.0 79.0 L212.3 80.3 L214.6 81.5 L216.8 82.7 L219.1 83.8 L221.4 84.9 L223.7 85.8 L226.0 86.7 L228.2 87.4 L230.5 88.0 L232.8 88.5 L235.1 88.8 L237.4 89.0 L239.6 89.0 L241.9 88.8 L244.2 88.5 L246.5 88.0 L248.8 87.4 L251.0 86.7 L253.3 85.8 L255.6 84.9 L257.9 83.8 L260.2 82.7 L262.4 81.5 L264.7 80.3 L267.0 79.0 L269.3 77.7 L271.6 76.5 L273.8 75.3 L276.1 74.2 L278.4 73.1 L280.7 72.2 L283.0 71.3 L285.2 70.6 L287.5 70.0 L289.8 69.5 L292.1 69.2 L294.4 69.0 L296.6 69.0 L298.9 69.2 L301.2 69.5 L303.5 70.0 L305.8 70.6 L308.0 71.3 L310.3 72.2 L312.6 73.1 L314.9 74.2 L317.2 75.3 L319.4 76.5 L321.7 77.7 L324.0 79.0 L326.3 80.3 L328.6 81.5 L330.8 82.7 L333.1 83.8 L335.4 84.9 L337.7 85.8 L340.0 86.7 L342.2 87.4 L344.5 88.0 L346.8 88.5 L349.1 88.8 L351.4 89.0 L353.6 89.0 L355.9 88.8 L358.2 88.5 L360.5 88.0 L362.8 87.4 L365.0 86.7 L367.3 85.8 L369.6 84.9 L371.9 83.8 L374.2 82.7 L376.4 81.5 L378.7 80.3 L381.0 79.0 L383.3 77.7 L385.6 76.5 L387.8 75.3 L390.1 74.2 L392.4 73.1 L394.7 72.2 L397.0 71.3 L399.2 70.6 L401.5 70.0 L403.8 69.5 L406.1 69.2 L408.4 69.0 L410.6 69.0 L412.9 69.2 L415.2 69.5 L417.5 70.0 L419.8 70.6 L422.0 71.3 L424.3 72.2 L426.6 73.1 L428.9 74.2 L431.2 75.3 L433.4 76.5 L435.7 77.7 L438.0 79.0 L440.3 80.3 L442.6 81.5 L444.8 82.7 L447.1 83.8 L449.4 84.9 L451.7 85.8 L454.0 86.7 L456.2 87.4 L458.5 88.0 L460.8 88.5 L463.1 88.8 L465.4 89.0 L467.6 89.0 L469.9 88.8 L472.2 88.5 L474.5 88.0 L476.8 87.4 L479.0 86.7 L481.3 85.8 L483.6 84.9 L485.9 83.8 L488.2 82.7 L490.4 81.5 L492.7 80.3 L495.0 79.0 L497.3 77.7 L499.6 76.5 L501.8 75.3 L504.1 74.2 L506.4 73.1 L508.7 72.2 L511.0 71.3 L513.2 70.6 L515.5 70.0 L517.8 69.5 L520.1 69.2 L522.4 69.0 L524.6 69.0 L526.9 69.2 L529.2 69.5 L531.5 70.0 L533.8 70.6 L536.0 71.3 L538.3 72.2 L540.6 73.1 L542.9 74.2 L545.2 75.3 L547.4 76.5 L549.7 77.7 L552.0 79.0"/>
  <text class="l" x="560" y="83.0">±8도</text>
  <text class="s" x="0" y="113.0">몸통 비틀기</text>
  <path class="grid" d="M96 109.0 H552"/>
  <path class="ln" d="M96.0 109.0 L98.3 107.7 L100.6 106.5 L102.8 105.3 L105.1 104.2 L107.4 103.1 L109.7 102.2 L112.0 101.3 L114.2 100.6 L116.5 100.0 L118.8 99.5 L121.1 99.2 L123.4 99.0 L125.6 99.0 L127.9 99.2 L130.2 99.5 L132.5 100.0 L134.8 100.6 L137.0 101.3 L139.3 102.2 L141.6 103.1 L143.9 104.2 L146.2 105.3 L148.4 106.5 L150.7 107.7 L153.0 109.0 L155.3 110.3 L157.6 111.5 L159.8 112.7 L162.1 113.8 L164.4 114.9 L166.7 115.8 L169.0 116.7 L171.2 117.4 L173.5 118.0 L175.8 118.5 L178.1 118.8 L180.4 119.0 L182.6 119.0 L184.9 118.8 L187.2 118.5 L189.5 118.0 L191.8 117.4 L194.0 116.7 L196.3 115.8 L198.6 114.9 L200.9 113.8 L203.2 112.7 L205.4 111.5 L207.7 110.3 L210.0 109.0 L212.3 107.7 L214.6 106.5 L216.8 105.3 L219.1 104.2 L221.4 103.1 L223.7 102.2 L226.0 101.3 L228.2 100.6 L230.5 100.0 L232.8 99.5 L235.1 99.2 L237.4 99.0 L239.6 99.0 L241.9 99.2 L244.2 99.5 L246.5 100.0 L248.8 100.6 L251.0 101.3 L253.3 102.2 L255.6 103.1 L257.9 104.2 L260.2 105.3 L262.4 106.5 L264.7 107.7 L267.0 109.0 L269.3 110.3 L271.6 111.5 L273.8 112.7 L276.1 113.8 L278.4 114.9 L280.7 115.8 L283.0 116.7 L285.2 117.4 L287.5 118.0 L289.8 118.5 L292.1 118.8 L294.4 119.0 L296.6 119.0 L298.9 118.8 L301.2 118.5 L303.5 118.0 L305.8 117.4 L308.0 116.7 L310.3 115.8 L312.6 114.9 L314.9 113.8 L317.2 112.7 L319.4 111.5 L321.7 110.3 L324.0 109.0 L326.3 109.0 L328.6 109.0 L330.8 109.0 L333.1 109.0 L335.4 109.0 L337.7 109.0 L340.0 109.0 L342.2 109.0 L344.5 109.0 L346.8 109.0 L349.1 109.0 L351.4 109.0 L353.6 109.0 L355.9 109.0 L358.2 109.0 L360.5 109.0 L362.8 109.0 L365.0 109.0 L367.3 109.0 L369.6 109.0 L371.9 109.0 L374.2 109.0 L376.4 109.0 L378.7 109.0 L381.0 109.0 L383.3 109.0 L385.6 109.0 L387.8 109.0 L390.1 109.0 L392.4 109.0 L394.7 109.0 L397.0 109.0 L399.2 109.0 L401.5 109.0 L403.8 109.0 L406.1 109.0 L408.4 109.0 L410.6 109.0 L412.9 109.0 L415.2 109.0 L417.5 109.0 L419.8 109.0 L422.0 109.0 L424.3 109.0 L426.6 109.0 L428.9 109.0 L431.2 109.0 L433.4 109.0 L435.7 109.0 L438.0 109.0 L440.3 109.0 L442.6 109.0 L444.8 109.0 L447.1 109.0 L449.4 109.0 L451.7 109.0 L454.0 109.0 L456.2 109.0 L458.5 109.0 L460.8 109.0 L463.1 109.0 L465.4 109.0 L467.6 109.0 L469.9 109.0 L472.2 109.0 L474.5 109.0 L476.8 109.0 L479.0 109.0 L481.3 109.0 L483.6 109.0 L485.9 109.0 L488.2 109.0 L490.4 109.0 L492.7 109.0 L495.0 109.0 L497.3 109.0 L499.6 109.0 L501.8 109.0 L504.1 109.0 L506.4 109.0 L508.7 109.0 L511.0 109.0 L513.2 109.0 L515.5 109.0 L517.8 109.0 L520.1 109.0 L522.4 109.0 L524.6 109.0 L526.9 109.0 L529.2 109.0 L531.5 109.0 L533.8 109.0 L536.0 109.0 L538.3 109.0 L540.6 109.0 L542.9 109.0 L545.2 109.0 L547.4 109.0 L549.7 109.0 L552.0 109.0"/>
  <text class="l" x="560" y="113.0">±8.6도</text>
  <text class="s" x="0" y="143.0">오른발 들기</text>
  <path class="grid" d="M96 148.0 H552"/>
  <path class="ln" d="M96.0 148.0 L98.3 148.0 L100.6 148.0 L102.8 148.0 L105.1 148.0 L107.4 148.0 L109.7 148.0 L112.0 148.0 L114.2 148.0 L116.5 148.0 L118.8 148.0 L121.1 148.0 L123.4 148.0 L125.6 148.0 L127.9 148.0 L130.2 148.0 L132.5 148.0 L134.8 148.0 L137.0 148.0 L139.3 148.0 L141.6 148.0 L143.9 148.0 L146.2 148.0 L148.4 148.0 L150.7 148.0 L153.0 148.0 L155.3 148.0 L157.6 148.0 L159.8 148.0 L162.1 148.0 L164.4 148.0 L166.7 148.0 L169.0 148.0 L171.2 148.0 L173.5 148.0 L175.8 148.0 L178.1 148.0 L180.4 148.0 L182.6 148.0 L184.9 148.0 L187.2 148.0 L189.5 148.0 L191.8 148.0 L194.0 148.0 L196.3 148.0 L198.6 148.0 L200.9 148.0 L203.2 148.0 L205.4 148.0 L207.7 148.0 L210.0 148.0 L212.3 148.0 L214.6 148.0 L216.8 148.0 L219.1 148.0 L221.4 148.0 L223.7 148.0 L226.0 148.0 L228.2 148.0 L230.5 148.0 L232.8 148.0 L235.1 148.0 L237.4 148.0 L239.6 148.0 L241.9 148.0 L244.2 148.0 L246.5 148.0 L248.8 148.0 L251.0 148.0 L253.3 148.0 L255.6 148.0 L257.9 148.0 L260.2 148.0 L262.4 148.0 L264.7 148.0 L267.0 148.0 L269.3 148.0 L271.6 148.0 L273.8 148.0 L276.1 148.0 L278.4 148.0 L280.7 148.0 L283.0 148.0 L285.2 148.0 L287.5 148.0 L289.8 148.0 L292.1 148.0 L294.4 148.0 L296.6 148.0 L298.9 148.0 L301.2 148.0 L303.5 148.0 L305.8 148.0 L308.0 148.0 L310.3 148.0 L312.6 148.0 L314.9 148.0 L317.2 148.0 L319.4 148.0 L321.7 148.0 L324.0 148.0 L326.3 147.7 L328.6 146.9 L330.8 145.6 L333.1 143.8 L335.4 141.8 L337.7 139.6 L340.0 137.3 L342.2 135.2 L344.5 133.3 L346.8 131.7 L349.1 130.6 L351.4 130.1 L353.6 130.1 L355.9 130.6 L358.2 131.7 L360.5 133.3 L362.8 135.2 L365.0 137.3 L367.3 139.6 L369.6 141.8 L371.9 143.8 L374.2 145.6 L376.4 146.9 L378.7 147.7 L381.0 148.0 L383.3 148.0 L385.6 148.0 L387.8 148.0 L390.1 148.0 L392.4 148.0 L394.7 148.0 L397.0 148.0 L399.2 148.0 L401.5 148.0 L403.8 148.0 L406.1 148.0 L408.4 148.0 L410.6 148.0 L412.9 148.0 L415.2 148.0 L417.5 148.0 L419.8 148.0 L422.0 148.0 L424.3 148.0 L426.6 148.0 L428.9 148.0 L431.2 148.0 L433.4 148.0 L435.7 148.0 L438.0 148.0 L440.3 147.7 L442.6 146.9 L444.8 145.6 L447.1 143.8 L449.4 141.8 L451.7 139.6 L454.0 137.3 L456.2 135.2 L458.5 133.3 L460.8 131.7 L463.1 130.6 L465.4 130.1 L467.6 130.1 L469.9 130.6 L472.2 131.7 L474.5 133.3 L476.8 135.2 L479.0 137.3 L481.3 139.6 L483.6 141.8 L485.9 143.8 L488.2 145.6 L490.4 146.9 L492.7 147.7 L495.0 148.0 L497.3 148.0 L499.6 148.0 L501.8 148.0 L504.1 148.0 L506.4 148.0 L508.7 148.0 L511.0 148.0 L513.2 148.0 L515.5 148.0 L517.8 148.0 L520.1 148.0 L522.4 148.0 L524.6 148.0 L526.9 148.0 L529.2 148.0 L531.5 148.0 L533.8 148.0 L536.0 148.0 L538.3 148.0 L540.6 148.0 L542.9 148.0 L545.2 148.0 L547.4 148.0 L549.7 148.0 L552.0 148.0"/>
  <text class="l" x="560" y="143.0">1.5cm</text>
  <text class="s" x="0" y="173.0">왼발 들기</text>
  <path class="grid" d="M96 178.0 H552"/>
  <path class="ln" d="M96.0 178.0 L98.3 178.0 L100.6 178.0 L102.8 178.0 L105.1 178.0 L107.4 178.0 L109.7 178.0 L112.0 178.0 L114.2 178.0 L116.5 178.0 L118.8 178.0 L121.1 178.0 L123.4 178.0 L125.6 178.0 L127.9 178.0 L130.2 178.0 L132.5 178.0 L134.8 178.0 L137.0 178.0 L139.3 178.0 L141.6 178.0 L143.9 178.0 L146.2 178.0 L148.4 178.0 L150.7 178.0 L153.0 178.0 L155.3 178.0 L157.6 178.0 L159.8 178.0 L162.1 178.0 L164.4 178.0 L166.7 178.0 L169.0 178.0 L171.2 178.0 L173.5 178.0 L175.8 178.0 L178.1 178.0 L180.4 178.0 L182.6 178.0 L184.9 178.0 L187.2 178.0 L189.5 178.0 L191.8 178.0 L194.0 178.0 L196.3 178.0 L198.6 178.0 L200.9 178.0 L203.2 178.0 L205.4 178.0 L207.7 178.0 L210.0 178.0 L212.3 178.0 L214.6 178.0 L216.8 178.0 L219.1 178.0 L221.4 178.0 L223.7 178.0 L226.0 178.0 L228.2 178.0 L230.5 178.0 L232.8 178.0 L235.1 178.0 L237.4 178.0 L239.6 178.0 L241.9 178.0 L244.2 178.0 L246.5 178.0 L248.8 178.0 L251.0 178.0 L253.3 178.0 L255.6 178.0 L257.9 178.0 L260.2 178.0 L262.4 178.0 L264.7 178.0 L267.0 178.0 L269.3 178.0 L271.6 178.0 L273.8 178.0 L276.1 178.0 L278.4 178.0 L280.7 178.0 L283.0 178.0 L285.2 178.0 L287.5 178.0 L289.8 178.0 L292.1 178.0 L294.4 178.0 L296.6 178.0 L298.9 178.0 L301.2 178.0 L303.5 178.0 L305.8 178.0 L308.0 178.0 L310.3 178.0 L312.6 178.0 L314.9 178.0 L317.2 178.0 L319.4 178.0 L321.7 178.0 L324.0 178.0 L326.3 178.0 L328.6 178.0 L330.8 178.0 L333.1 178.0 L335.4 178.0 L337.7 178.0 L340.0 178.0 L342.2 178.0 L344.5 178.0 L346.8 178.0 L349.1 178.0 L351.4 178.0 L353.6 178.0 L355.9 178.0 L358.2 178.0 L360.5 178.0 L362.8 178.0 L365.0 178.0 L367.3 178.0 L369.6 178.0 L371.9 178.0 L374.2 178.0 L376.4 178.0 L378.7 178.0 L381.0 178.0 L383.3 177.7 L385.6 176.9 L387.8 175.6 L390.1 173.8 L392.4 171.8 L394.7 169.6 L397.0 167.3 L399.2 165.2 L401.5 163.3 L403.8 161.7 L406.1 160.6 L408.4 160.1 L410.6 160.1 L412.9 160.6 L415.2 161.7 L417.5 163.3 L419.8 165.2 L422.0 167.3 L424.3 169.6 L426.6 171.8 L428.9 173.8 L431.2 175.6 L433.4 176.9 L435.7 177.7 L438.0 178.0 L440.3 178.0 L442.6 178.0 L444.8 178.0 L447.1 178.0 L449.4 178.0 L451.7 178.0 L454.0 178.0 L456.2 178.0 L458.5 178.0 L460.8 178.0 L463.1 178.0 L465.4 178.0 L467.6 178.0 L469.9 178.0 L472.2 178.0 L474.5 178.0 L476.8 178.0 L479.0 178.0 L481.3 178.0 L483.6 178.0 L485.9 178.0 L488.2 178.0 L490.4 178.0 L492.7 178.0 L495.0 178.0 L497.3 177.7 L499.6 176.9 L501.8 175.6 L504.1 173.8 L506.4 171.8 L508.7 169.6 L511.0 167.3 L513.2 165.2 L515.5 163.3 L517.8 161.7 L520.1 160.6 L522.4 160.1 L524.6 160.1 L526.9 160.6 L529.2 161.7 L531.5 163.3 L533.8 165.2 L536.0 167.3 L538.3 169.6 L540.6 171.8 L542.9 173.8 L545.2 175.6 L547.4 176.9 L549.7 177.7 L552.0 178.0"/>
  <text class="l" x="560" y="173.0">1.5cm</text>
  <text class="s" x="0" y="203.0">고개 까딱</text>
  <path class="grid" d="M96 208.0 H552"/>
  <path class="ln" d="M96.0 208.0 L98.3 207.7 L100.6 206.9 L102.8 205.6 L105.1 203.8 L107.4 201.8 L109.7 199.6 L112.0 197.3 L114.2 195.2 L116.5 193.3 L118.8 191.7 L121.1 190.6 L123.4 190.1 L125.6 190.1 L127.9 190.6 L130.2 191.7 L132.5 193.3 L134.8 195.2 L137.0 197.3 L139.3 199.6 L141.6 201.8 L143.9 203.8 L146.2 205.6 L148.4 206.9 L150.7 207.7 L153.0 208.0 L155.3 207.7 L157.6 206.9 L159.8 205.6 L162.1 203.8 L164.4 201.8 L166.7 199.6 L169.0 197.3 L171.2 195.2 L173.5 193.3 L175.8 191.7 L178.1 190.6 L180.4 190.1 L182.6 190.1 L184.9 190.6 L187.2 191.7 L189.5 193.3 L191.8 195.2 L194.0 197.3 L196.3 199.6 L198.6 201.8 L200.9 203.8 L203.2 205.6 L205.4 206.9 L207.7 207.7 L210.0 208.0 L212.3 207.7 L214.6 206.9 L216.8 205.6 L219.1 203.8 L221.4 201.8 L223.7 199.6 L226.0 197.3 L228.2 195.2 L230.5 193.3 L232.8 191.7 L235.1 190.6 L237.4 190.1 L239.6 190.1 L241.9 190.6 L244.2 191.7 L246.5 193.3 L248.8 195.2 L251.0 197.3 L253.3 199.6 L255.6 201.8 L257.9 203.8 L260.2 205.6 L262.4 206.9 L264.7 207.7 L267.0 208.0 L269.3 207.7 L271.6 206.9 L273.8 205.6 L276.1 203.8 L278.4 201.8 L280.7 199.6 L283.0 197.3 L285.2 195.2 L287.5 193.3 L289.8 191.7 L292.1 190.6 L294.4 190.1 L296.6 190.1 L298.9 190.6 L301.2 191.7 L303.5 193.3 L305.8 195.2 L308.0 197.3 L310.3 199.6 L312.6 201.8 L314.9 203.8 L317.2 205.6 L319.4 206.9 L321.7 207.7 L324.0 208.0 L326.3 207.7 L328.6 206.9 L330.8 205.6 L333.1 203.8 L335.4 201.8 L337.7 199.6 L340.0 197.3 L342.2 195.2 L344.5 193.3 L346.8 191.7 L349.1 190.6 L351.4 190.1 L353.6 190.1 L355.9 190.6 L358.2 191.7 L360.5 193.3 L362.8 195.2 L365.0 197.3 L367.3 199.6 L369.6 201.8 L371.9 203.8 L374.2 205.6 L376.4 206.9 L378.7 207.7 L381.0 208.0 L383.3 207.7 L385.6 206.9 L387.8 205.6 L390.1 203.8 L392.4 201.8 L394.7 199.6 L397.0 197.3 L399.2 195.2 L401.5 193.3 L403.8 191.7 L406.1 190.6 L408.4 190.1 L410.6 190.1 L412.9 190.6 L415.2 191.7 L417.5 193.3 L419.8 195.2 L422.0 197.3 L424.3 199.6 L426.6 201.8 L428.9 203.8 L431.2 205.6 L433.4 206.9 L435.7 207.7 L438.0 208.0 L440.3 207.7 L442.6 206.9 L444.8 205.6 L447.1 203.8 L449.4 201.8 L451.7 199.6 L454.0 197.3 L456.2 195.2 L458.5 193.3 L460.8 191.7 L463.1 190.6 L465.4 190.1 L467.6 190.1 L469.9 190.6 L472.2 191.7 L474.5 193.3 L476.8 195.2 L479.0 197.3 L481.3 199.6 L483.6 201.8 L485.9 203.8 L488.2 205.6 L490.4 206.9 L492.7 207.7 L495.0 208.0 L497.3 207.7 L499.6 206.9 L501.8 205.6 L504.1 203.8 L506.4 201.8 L508.7 199.6 L511.0 197.3 L513.2 195.2 L515.5 193.3 L517.8 191.7 L520.1 190.6 L522.4 190.1 L524.6 190.1 L526.9 190.6 L529.2 191.7 L531.5 193.3 L533.8 195.2 L536.0 197.3 L538.3 199.6 L540.6 201.8 L542.9 203.8 L545.2 205.6 L547.4 206.9 L549.7 207.7 L552.0 208.0"/>
  <text class="l" x="560" y="203.0">10도</text>
  <text class="s" x="0" y="233.0">고개 갸웃</text>
  <path class="grid" d="M96 229.0 H552"/>
  <path class="ln" d="M96.0 229.0 L98.3 227.7 L100.6 226.5 L102.8 225.3 L105.1 224.2 L107.4 223.1 L109.7 222.2 L112.0 221.3 L114.2 220.6 L116.5 220.0 L118.8 219.5 L121.1 219.2 L123.4 219.0 L125.6 219.0 L127.9 219.2 L130.2 219.5 L132.5 220.0 L134.8 220.6 L137.0 221.3 L139.3 222.2 L141.6 223.1 L143.9 224.2 L146.2 225.3 L148.4 226.5 L150.7 227.7 L153.0 229.0 L155.3 230.3 L157.6 231.5 L159.8 232.7 L162.1 233.8 L164.4 234.9 L166.7 235.8 L169.0 236.7 L171.2 237.4 L173.5 238.0 L175.8 238.5 L178.1 238.8 L180.4 239.0 L182.6 239.0 L184.9 238.8 L187.2 238.5 L189.5 238.0 L191.8 237.4 L194.0 236.7 L196.3 235.8 L198.6 234.9 L200.9 233.8 L203.2 232.7 L205.4 231.5 L207.7 230.3 L210.0 229.0 L212.3 227.7 L214.6 226.5 L216.8 225.3 L219.1 224.2 L221.4 223.1 L223.7 222.2 L226.0 221.3 L228.2 220.6 L230.5 220.0 L232.8 219.5 L235.1 219.2 L237.4 219.0 L239.6 219.0 L241.9 219.2 L244.2 219.5 L246.5 220.0 L248.8 220.6 L251.0 221.3 L253.3 222.2 L255.6 223.1 L257.9 224.2 L260.2 225.3 L262.4 226.5 L264.7 227.7 L267.0 229.0 L269.3 230.3 L271.6 231.5 L273.8 232.7 L276.1 233.8 L278.4 234.9 L280.7 235.8 L283.0 236.7 L285.2 237.4 L287.5 238.0 L289.8 238.5 L292.1 238.8 L294.4 239.0 L296.6 239.0 L298.9 238.8 L301.2 238.5 L303.5 238.0 L305.8 237.4 L308.0 236.7 L310.3 235.8 L312.6 234.9 L314.9 233.8 L317.2 232.7 L319.4 231.5 L321.7 230.3 L324.0 229.0 L326.3 229.0 L328.6 229.0 L330.8 229.0 L333.1 229.0 L335.4 229.0 L337.7 229.0 L340.0 229.0 L342.2 229.0 L344.5 229.0 L346.8 229.0 L349.1 229.0 L351.4 229.0 L353.6 229.0 L355.9 229.0 L358.2 229.0 L360.5 229.0 L362.8 229.0 L365.0 229.0 L367.3 229.0 L369.6 229.0 L371.9 229.0 L374.2 229.0 L376.4 229.0 L378.7 229.0 L381.0 229.0 L383.3 229.0 L385.6 229.0 L387.8 229.0 L390.1 229.0 L392.4 229.0 L394.7 229.0 L397.0 229.0 L399.2 229.0 L401.5 229.0 L403.8 229.0 L406.1 229.0 L408.4 229.0 L410.6 229.0 L412.9 229.0 L415.2 229.0 L417.5 229.0 L419.8 229.0 L422.0 229.0 L424.3 229.0 L426.6 229.0 L428.9 229.0 L431.2 229.0 L433.4 229.0 L435.7 229.0 L438.0 229.0 L440.3 229.0 L442.6 229.0 L444.8 229.0 L447.1 229.0 L449.4 229.0 L451.7 229.0 L454.0 229.0 L456.2 229.0 L458.5 229.0 L460.8 229.0 L463.1 229.0 L465.4 229.0 L467.6 229.0 L469.9 229.0 L472.2 229.0 L474.5 229.0 L476.8 229.0 L479.0 229.0 L481.3 229.0 L483.6 229.0 L485.9 229.0 L488.2 229.0 L490.4 229.0 L492.7 229.0 L495.0 229.0 L497.3 229.0 L499.6 229.0 L501.8 229.0 L504.1 229.0 L506.4 229.0 L508.7 229.0 L511.0 229.0 L513.2 229.0 L515.5 229.0 L517.8 229.0 L520.1 229.0 L522.4 229.0 L524.6 229.0 L526.9 229.0 L529.2 229.0 L531.5 229.0 L533.8 229.0 L536.0 229.0 L538.3 229.0 L540.6 229.0 L542.9 229.0 L545.2 229.0 L547.4 229.0 L549.7 229.0 L552.0 229.0"/>
  <text class="l" x="560" y="233.0">±14도</text>
  <text class="s" x="0" y="263.0">고개 돌리기</text>
  <path class="grid" d="M96 259.0 H552"/>
  <path class="ln" d="M96.0 259.0 L98.3 259.0 L100.6 259.0 L102.8 259.0 L105.1 259.0 L107.4 259.0 L109.7 259.0 L112.0 259.0 L114.2 259.0 L116.5 259.0 L118.8 259.0 L121.1 259.0 L123.4 259.0 L125.6 259.0 L127.9 259.0 L130.2 259.0 L132.5 259.0 L134.8 259.0 L137.0 259.0 L139.3 259.0 L141.6 259.0 L143.9 259.0 L146.2 259.0 L148.4 259.0 L150.7 259.0 L153.0 259.0 L155.3 259.0 L157.6 259.0 L159.8 259.0 L162.1 259.0 L164.4 259.0 L166.7 259.0 L169.0 259.0 L171.2 259.0 L173.5 259.0 L175.8 259.0 L178.1 259.0 L180.4 259.0 L182.6 259.0 L184.9 259.0 L187.2 259.0 L189.5 259.0 L191.8 259.0 L194.0 259.0 L196.3 259.0 L198.6 259.0 L200.9 259.0 L203.2 259.0 L205.4 259.0 L207.7 259.0 L210.0 259.0 L212.3 259.0 L214.6 259.0 L216.8 259.0 L219.1 259.0 L221.4 259.0 L223.7 259.0 L226.0 259.0 L228.2 259.0 L230.5 259.0 L232.8 259.0 L235.1 259.0 L237.4 259.0 L239.6 259.0 L241.9 259.0 L244.2 259.0 L246.5 259.0 L248.8 259.0 L251.0 259.0 L253.3 259.0 L255.6 259.0 L257.9 259.0 L260.2 259.0 L262.4 259.0 L264.7 259.0 L267.0 259.0 L269.3 259.0 L271.6 259.0 L273.8 259.0 L276.1 259.0 L278.4 259.0 L280.7 259.0 L283.0 259.0 L285.2 259.0 L287.5 259.0 L289.8 259.0 L292.1 259.0 L294.4 259.0 L296.6 259.0 L298.9 259.0 L301.2 259.0 L303.5 259.0 L305.8 259.0 L308.0 259.0 L310.3 259.0 L312.6 259.0 L314.9 259.0 L317.2 259.0 L319.4 259.0 L321.7 259.0 L324.0 259.0 L326.3 258.4 L328.6 257.7 L330.8 257.1 L333.1 256.5 L335.4 255.9 L337.7 255.3 L340.0 254.7 L342.2 254.2 L344.5 253.6 L346.8 253.1 L349.1 252.6 L351.4 252.2 L353.6 251.7 L355.9 251.3 L358.2 250.9 L360.5 250.6 L362.8 250.2 L365.0 250.0 L367.3 249.7 L369.6 249.5 L371.9 249.3 L374.2 249.2 L376.4 249.1 L378.7 249.0 L381.0 249.0 L383.3 249.0 L385.6 249.1 L387.8 249.2 L390.1 249.3 L392.4 249.5 L394.7 249.7 L397.0 250.0 L399.2 250.2 L401.5 250.6 L403.8 250.9 L406.1 251.3 L408.4 251.7 L410.6 252.2 L412.9 252.6 L415.2 253.1 L417.5 253.6 L419.8 254.2 L422.0 254.7 L424.3 255.3 L426.6 255.9 L428.9 256.5 L431.2 257.1 L433.4 257.7 L435.7 258.4 L438.0 259.0 L440.3 259.6 L442.6 260.3 L444.8 260.9 L447.1 261.5 L449.4 262.1 L451.7 262.7 L454.0 263.3 L456.2 263.8 L458.5 264.4 L460.8 264.9 L463.1 265.4 L465.4 265.8 L467.6 266.3 L469.9 266.7 L472.2 267.1 L474.5 267.4 L476.8 267.8 L479.0 268.0 L481.3 268.3 L483.6 268.5 L485.9 268.7 L488.2 268.8 L490.4 268.9 L492.7 269.0 L495.0 269.0 L497.3 269.0 L499.6 268.9 L501.8 268.8 L504.1 268.7 L506.4 268.5 L508.7 268.3 L511.0 268.0 L513.2 267.8 L515.5 267.4 L517.8 267.1 L520.1 266.7 L522.4 266.3 L524.6 265.8 L526.9 265.4 L529.2 264.9 L531.5 264.4 L533.8 263.8 L536.0 263.3 L538.3 262.7 L540.6 262.1 L542.9 261.5 L545.2 260.9 L547.4 260.3 L549.7 259.6 L552.0 259.0"/>
  <text class="l" x="560" y="263.0">±34도</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 앞의 네 박은 두 발을 붙이고 몸을 흔들며 뒤의 네 박은 발을 번갈아 든다. 오른쪽 숫자는 각 동작의 최대 크기다.</figcaption>
</figure>

입은 정책의 행동과 별도로 명령을 받는다. 평가에서는 5~8박에 박마다 입을 열었다 닫는 명령을 함께 줬다.

### 2.2 기준 자세

안무에는 몸통의 높이와 기울기, 발의 위치, 목 관절 각도를 지정했다. 4초를 0.02초 간격으로 나눈 뒤 각 시점에서 두 발을 지정된 위치에 놓으려면 관절을 얼마나 굽혀야 하는지 역기구학으로 계산했다. 이렇게 구한 각도를 다리 자세 보상의 기준으로 사용했다.

역기구학으로 구한 자세에서는 발이 목표 위치에 놓인다. 그 자세에서 무게중심이 디딘 발 위에 오는지는 별도로 계산했다.

### 2.3 보상과 명령

모델에는 4초짜리 안무가 지금 어디까지 진행됐는지 알려 주는 값이 들어간다. 2초가 지나면 앞의 네 박이 끝나고 오른발을 드는 다섯 번째 박이 시작된다. 모델은 안무의 진행 위치와 현재 몸 상태를 바탕으로 관절을 움직인다.

학습할 때는 관절이 안무에 정해 둔 각도에 가까울수록 높은 점수를 준다. 발을 들어야 할 박자에 맞춰 들었는지도 따로 본다. 표의 가중치는 각 항목을 합산할 때 곱하는 값이다. 예를 들어 다리 자세와 목 자세가 같은 점수를 얻으면 다리 자세가 합계에 두 배 더 크게 반영된다.

| 채점 항목 | 가중치 | 채점 기준 |
|---|--:|---|
| 다리 자세 | 4.0 | 다리 관절 10개가 안무의 각도에 가까울수록 가점 |
| 목 자세 | 2.0 | 목 관절 4개가 안무의 각도에 가까울수록 가점 |
| 발을 드는 박자 | 2.0 | 발이 안무대로 바닥에 닿거나 떨어져 있으면 가점. 한 발을 드는 채점 구간은 3배 |
| 제자리 유지 | −2.0 | 제자리에서 벗어나거나 몸 전체가 돌면 감점 |
| 관절 명령 변화 | −0.1→−0.5 | 관절을 움직이라는 명령이 갑자기 바뀌면 감점 |

예를 들어 다섯 번째 박에서 오른발은 들고 왼발은 디뎌야 한다. 한 박은 0.5초지만 발을 올리고 내리는 시간을 빼고 가운데 0.25초만 채점한다. 발이 얼마나 높이 올라갔는지는 따로 측정한다. 발이 바닥에서 떨어져 있기만 해도 이 항목에서는 점수를 받는다.

<details class="dance-implementation" markdown="1">
<summary>코드의 박자 입력과 보상 계산</summary>

기존 물건 집기 태스크(ground pick)의 관측값과 행동 설정을 쓰고 보상 항목을 춤에 맞게 바꿨다. 코드에서 4초 중 얼마나 지났는지를 0부터 1까지의 **위상** φ로 나타낸다. 입력은 `[cos 2πφ, sin 2πφ, 0]`이다. 안무가 한 바퀴 끝나면 사인과 코사인이 처음 값으로 돌아가므로 끝 박에서 첫 박으로 이어진다.

다리 자세(`dance_legs`)와 목 자세(`dance_neck`)는 관절마다 `exp(-(오차/폭)²)`으로 점수를 구한 뒤 평균한다. 식의 폭은 오차를 얼마나 허용할지 정하는 값이다. 예를 들어 다리 관절의 오차가 폭으로 정한 5.2도(0.09rad)와 같으면 그 관절은 가중치를 곱하기 전에 약 0.37점을 받는다. 목 관절의 폭은 5.7도(0.10rad)다.

나머지 항목은 순서대로 `dance_steps`, `dance_drift`, `action_rate_l2`다. 관절 명령 변화의 감점은 학습 250회와 500회에 더 커지도록 설정했다.

</details>

---

## 3. 학습 조건과 체크포인트별 평가

T4 GPU 한 장당 2,048개씩 총 4,096개 환경을 실행했다. 먼저 30회를 돌려 반복당 시간을 잰 뒤 6,000회를 학습했고 249분이 걸렸다. 한 에피소드는 20초로 안무를 다섯 번 되풀이하는 길이다.

평가에서는 선 자세에서 시작해 12초 동안 안무를 세 번 실행했다. 반복 번호를 0부터 세므로 6,000회를 마친 모델의 번호는 5,999다. 발 박자 일치율은 채점 구간에서 들기로 한 발은 떠 있고 디디기로 한 발은 바닥에 닿아 있던 비율이다. 관절 오차는 매 스텝 다리와 목의 기준 각도 차이를 각각 제곱평균제곱근(RMS)으로 구하고 12초 동안 평균한 값이다.

| 체크포인트 | 발 박자 일치율 | 다리 관절 오차 | 목 관절 오차 | 12초 뒤 벗어난 거리 |
|---|---|---|---|---|
| 30회 시험 | 0% | 7.1도 | 7.6도 | 0.6cm |
| 500번 | 100% | 4.2도 | 1.7도 | 5.0cm |
| 1,000번 | 100% | 3.5도 | 0.8도 | 2.8cm |
| 2,000번 | 100% | 3.8도 | 0.8도 | 2.6cm |
| 3,000번 | 100% | 3.6도 | 0.6도 | 2.2cm |
| 5,000번 | 100% | 2.9도 | 0.7도 | 2.9cm |
| 5,999번 | 100% | 2.8도 | 0.8도 | 3.3cm |

일곱 모델 모두 12초 동안 넘어지지 않았다. 30회 학습한 모델은 채점 구간의 발 박자를 한 번도 맞추지 못했고 500번 모델부터 전부 맞췄다. 목 관절 오차는 1,000번에서 0.8도까지 내려온 뒤 거의 변하지 않았다. 다리 관절 오차는 5,000번에서 2.9도로 한 번 더 줄었다.

<figure class="tlv tlv-shot" id="tlv-3-dance">
<video src="/assets/images/microduck-dance/dance-final.mp4" poster="/assets/images/microduck-dance/dance-final-poster.jpg" width="960" height="540" controls muted playsinline preload="none" aria-label="5,999번 모델이 4초짜리 안무를 세 번 되풀이하는 영상. 앞의 네 박은 두 발을 붙이고 몸을 흔들며 뒤의 네 박은 발을 번갈아 든다"></video>
<figcaption class="tlv-cap"><b>그림 2.</b> 5,999번 모델이 12초 동안 안무를 세 번 되풀이한다.</figcaption>
</figure>

학습 로그에서 세 보상이 오른 시점을 비교했다. 보상마다 받을 수 있는 최댓값이 달라 최댓값에 대한 비율로 바꿨다. `dance_steps`는 발을 드는 구간의 3배를 반영하면 4초 평균의 최댓값이 3.0이다.

<figure class="tlv">
<div class="tlv-legend"><span style="--sw:var(--tlv-accent)">다리 자세(dance_legs)</span><span style="--sw:var(--tlv-mute)">목 자세(dance_neck)</span><span style="--sw:var(--tlv-good)">발 박자(dance_steps)</span></div>
<div class="tlv-scroll" tabindex="0" role="group" aria-label="학습 반복에 따른 세 보상의 비율 그래프" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 226" role="img" aria-label="세 보상 모두 1,000회 무렵까지 올랐고 그 뒤로는 다리 자세 보상만 조금 더 올랐다">
  <path class="grid" d="M44 196.0 H600"/><text class="l" x="36" y="200.0" text-anchor="end">0%</text>
  <path class="grid" d="M44 153.5 H600"/><text class="l" x="36" y="157.5" text-anchor="end">25%</text>
  <path class="grid" d="M44 111.0 H600"/><text class="l" x="36" y="115.0" text-anchor="end">50%</text>
  <path class="grid" d="M44 68.5 H600"/><text class="l" x="36" y="72.5" text-anchor="end">75%</text>
  <path class="grid" d="M44 26.0 H600"/><text class="l" x="36" y="30.0" text-anchor="end">100%</text>
  <text class="l" x="44.0" y="214" text-anchor="middle">0</text>
  <text class="l" x="136.7" y="214" text-anchor="middle">1,000</text>
  <text class="l" x="229.3" y="214" text-anchor="middle">2,000</text>
  <text class="l" x="322.0" y="214" text-anchor="middle">3,000</text>
  <text class="l" x="414.7" y="214" text-anchor="middle">4,000</text>
  <text class="l" x="507.3" y="214" text-anchor="middle">5,000</text>
  <text class="l" x="600.0" y="214" text-anchor="middle">6,000</text>
  <path class="ln" d="M46.3 193.4 L51.0 172.2 L55.6 129.4 L60.2 122.4 L64.8 118.9 L69.5 114.2 L74.1 106.1 L78.8 98.3 L83.4 92.1 L88.0 89.0 L92.7 84.6 L97.3 80.9 L101.9 77.8 L106.5 76.1 L111.2 74.0 L115.8 73.0 L120.5 71.9 L125.1 70.3 L129.7 69.0 L134.3 70.0 L139.0 74.0 L143.6 77.6 L148.2 77.1 L152.9 76.2 L157.5 73.8 L162.2 73.3 L166.8 73.4 L171.4 71.7 L176.1 71.0 L180.7 72.1 L185.3 75.0 L189.9 76.4 L194.6 76.3 L199.2 75.6 L203.8 74.1 L208.5 72.7 L213.1 72.2 L217.8 70.9 L222.4 71.6 L227.0 70.5 L231.7 74.0 L236.3 76.5 L240.9 78.2 L245.6 77.8 L250.2 76.7 L254.8 76.3 L259.4 75.2 L264.1 74.4 L268.7 74.1 L273.4 72.9 L278.0 72.6 L282.6 72.6 L287.2 73.3 L291.9 72.8 L296.5 72.2 L301.1 71.4 L305.8 71.7 L310.4 71.5 L315.1 70.9 L319.7 70.9 L324.3 70.5 L328.9 69.5 L333.6 68.7 L338.2 69.5 L342.9 69.3 L347.5 69.2 L352.1 67.9 L356.8 68.4 L361.4 66.6 L366.0 68.7 L370.6 68.8 L375.3 68.3 L379.9 69.7 L384.6 69.3 L389.2 69.3 L393.8 69.5 L398.4 69.6 L403.1 68.7 L407.7 68.2 L412.4 68.2 L417.0 67.3 L421.6 66.6 L426.2 67.1 L430.9 67.1 L435.5 66.5 L440.1 66.8 L444.8 66.6 L449.4 66.1 L454.1 66.6 L458.7 66.3 L463.3 67.0 L467.9 66.0 L472.6 66.6 L477.2 66.1 L481.9 65.6 L486.5 66.0 L491.1 66.6 L495.8 66.6 L500.4 66.7 L505.0 66.6 L509.6 65.7 L514.3 66.3 L518.9 65.0 L523.5 64.0 L528.2 64.0 L532.8 64.4 L537.5 64.3 L542.1 64.8 L546.7 65.0 L551.4 65.2 L556.0 66.1 L560.6 66.0 L565.2 64.2 L569.9 63.8 L574.5 63.6 L579.1 62.7 L583.8 63.8 L588.4 65.2 L593.0 65.0 L597.7 64.7"/>
  <path class="ln-mute" d="M46.3 193.0 L51.0 167.7 L55.6 113.6 L60.2 98.4 L64.8 90.5 L69.5 82.9 L74.1 71.0 L78.8 64.8 L83.4 62.2 L88.0 62.0 L92.7 60.4 L97.3 58.2 L101.9 55.7 L106.5 53.5 L111.2 50.7 L115.8 49.9 L120.5 49.4 L125.1 48.2 L129.7 47.3 L134.3 48.8 L139.0 53.2 L143.6 56.5 L148.2 55.9 L152.9 55.6 L157.5 52.8 L162.2 52.0 L166.8 52.4 L171.4 50.2 L176.1 50.2 L180.7 51.3 L185.3 54.6 L189.9 55.6 L194.6 55.8 L199.2 55.2 L203.8 53.4 L208.5 51.5 L213.1 51.5 L217.8 49.8 L222.4 50.5 L227.0 49.2 L231.7 53.2 L236.3 55.7 L240.9 58.2 L245.6 57.8 L250.2 56.5 L254.8 55.4 L259.4 54.0 L264.1 53.4 L268.7 53.5 L273.4 52.6 L278.0 52.1 L282.6 52.0 L287.2 52.4 L291.9 51.6 L296.5 50.5 L301.1 50.2 L305.8 50.6 L310.4 50.5 L315.1 50.0 L319.7 50.1 L324.3 49.5 L328.9 48.5 L333.6 48.4 L338.2 49.2 L342.9 49.3 L347.5 48.8 L352.1 47.3 L356.8 48.0 L361.4 46.4 L366.0 48.2 L370.6 48.3 L375.3 48.3 L379.9 49.7 L384.6 49.2 L389.2 49.3 L393.8 50.0 L398.4 49.4 L403.1 48.9 L407.7 48.3 L412.4 48.4 L417.0 47.4 L421.6 46.7 L426.2 47.5 L430.9 47.5 L435.5 46.8 L440.1 47.0 L444.8 47.2 L449.4 46.7 L454.1 47.2 L458.7 46.9 L463.3 47.4 L467.9 46.5 L472.6 47.0 L477.2 46.6 L481.9 46.2 L486.5 46.6 L491.1 46.9 L495.8 47.5 L500.4 47.6 L505.0 48.1 L509.6 47.2 L514.3 47.4 L518.9 46.3 L523.5 45.1 L528.2 45.1 L532.8 45.4 L537.5 45.9 L542.1 45.8 L546.7 45.6 L551.4 46.1 L556.0 47.5 L560.6 47.9 L565.2 45.7 L569.9 45.2 L574.5 45.1 L579.1 44.1 L583.8 45.3 L588.4 46.3 L593.0 46.7 L597.7 46.5"/>
  <path class="ln-good" d="M46.3 193.0 L51.0 169.7 L55.6 122.0 L60.2 110.2 L64.8 95.9 L69.5 75.6 L74.1 59.4 L78.8 51.7 L83.4 46.2 L88.0 44.7 L92.7 43.5 L97.3 41.6 L101.9 40.7 L106.5 40.1 L111.2 39.1 L115.8 39.3 L120.5 38.9 L125.1 38.0 L129.7 37.2 L134.3 38.8 L139.0 44.1 L143.6 46.8 L148.2 45.2 L152.9 44.2 L157.5 42.1 L162.2 42.5 L166.8 42.8 L171.4 40.3 L176.1 40.2 L180.7 41.8 L185.3 45.6 L189.9 46.3 L194.6 45.2 L199.2 44.5 L203.8 43.2 L208.5 41.7 L213.1 41.6 L217.8 40.2 L222.4 40.9 L227.0 39.8 L231.7 44.7 L236.3 47.1 L240.9 48.6 L245.6 47.3 L250.2 46.1 L254.8 45.8 L259.4 44.6 L264.1 44.3 L268.7 44.3 L273.4 43.3 L278.0 43.4 L282.6 42.9 L287.2 43.5 L291.9 42.9 L296.5 42.4 L301.1 42.2 L305.8 42.9 L310.4 43.0 L315.1 42.5 L319.7 42.3 L324.3 41.7 L328.9 40.8 L333.6 40.7 L338.2 41.4 L342.9 41.6 L347.5 41.6 L352.1 40.1 L356.8 41.1 L361.4 39.3 L366.0 41.6 L370.6 41.1 L375.3 40.8 L379.9 42.6 L384.6 42.2 L389.2 41.5 L393.8 42.0 L398.4 42.0 L403.1 41.5 L407.7 41.1 L412.4 41.4 L417.0 40.5 L421.6 39.9 L426.2 40.7 L430.9 41.0 L435.5 40.1 L440.1 40.5 L444.8 40.8 L449.4 40.1 L454.1 40.6 L458.7 40.2 L463.3 41.2 L467.9 40.0 L472.6 40.8 L477.2 40.0 L481.9 39.6 L486.5 40.5 L491.1 41.2 L495.8 41.1 L500.4 41.3 L505.0 41.3 L509.6 40.1 L514.3 41.0 L518.9 39.8 L523.5 39.0 L528.2 39.4 L532.8 39.8 L537.5 39.7 L542.1 39.9 L546.7 39.5 L551.4 39.6 L556.0 41.2 L560.6 41.4 L565.2 39.5 L569.9 39.4 L574.5 39.6 L579.1 38.8 L583.8 39.7 L588.4 40.9 L593.0 41.2 L597.7 41.0"/>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 3.</b> 세 보상 모두 1,000회 무렵까지 올랐고 그 뒤로는 다리 자세 보상만 조금 더 올랐다. 50회 단위 평균이며 가로축은 학습 반복 횟수다.</figcaption>
</figure>

900회대 후반의 평균은 발 박자 92%, 목 자세 87%, 다리 자세 74%였다. 마지막 50회에서는 다리 자세가 77%로 올랐고 나머지 둘은 88%와 91%로 2%p 안에서 움직였다. 학습을 5,000회 더 하는 동안에도 다리 자세 보상은 최댓값의 4분의 3 근처에 머물렀다.

이후 실험은 로컬 CPU에서 실행했다. 5,999번 모델을 같은 조건으로 돌려 보니 12초 동안 두 발의 접촉 기록이 Kaggle에서 실행한 결과와 일치했다.

---

## 4. 발을 드는 구간의 다리 오차

### 4.1 구간별 오차

다리 관절 오차를 두 발을 붙이는 1~4박과 발을 드는 5~8박으로 나눴다. 발이 바닥에서 떨어진 높이와 떠 있던 시간도 함께 쟀다. 높이는 발바닥 기준점이 바닥에 닿아 있을 때보다 올라간 거리이고 박마다 최고 높이를 구해 평균했다.

<div class="dance-table-scroll" tabindex="0" role="group" aria-label="구간별 다리 오차와 발 높이" markdown="1">

| 체크포인트 | 1~4박 다리 오차 | 5~8박 다리 오차 | 5~8박 최대 좌우 기울기 | 발을 든 높이 | 발이 떠 있던 시간 |
|---|---|---|---|---|---|
| 500번 | 2.3도 | 6.1도 | 27.5도 | 29.9mm | 0.34초 |
| 1,000번 | 1.3도 | 5.6도 | 26.8도 | 27.8mm | 0.32초 |
| 2,000번 | 1.4도 | 6.2도 | 27.5도 | 31.4mm | 0.35초 |
| 3,000번 | 1.4도 | 5.9도 | 27.5도 | 29.7mm | 0.32초 |
| 5,000번 | 1.2도 | 4.6도 | 24.7도 | 29.0mm | 0.30초 |
| 5,999번 | 1.2도 | 4.4도 | 23.3도 | 27.3mm | 0.30초 |

</div>

두 발을 붙이는 구간의 다리 오차는 1,000번부터 1.2~1.4도였다. 발을 드는 구간은 마지막 모델에서도 4.4도로 서너 배 컸다. 안무는 몸통을 좌우로 8도 기울이고 발을 15mm 들게 돼 있는데 여섯 모델 모두 23~28도까지 기울었고 발은 평균 27~31mm 들었다.

<figure class="tlv tlv-shot" id="tlv-4-steps">
<img src="/assets/images/microduck-dance/dance-steps.jpg" width="960" height="600" loading="lazy" alt="5,999번 모델을 정면에서 본 여덟 박의 장면. 1~4박은 두 발을 붙이고 몸통을 조금 기울이며 5~8박은 한쪽 발을 들면서 디딘 발 쪽으로 몸통을 크게 기울인다" />
<figcaption class="tlv-cap"><b>그림 4.</b> 5,999번 모델은 5~8박에서 디딘 발 쪽으로 몸통을 기울이며 반대쪽 발을 든다. 각 박의 가운데 시점을 정면에서 본 장면이다.</figcaption>
</figure>

### 4.2 몸통 기울기와 발 높이

5,999번 모델이 안무를 두 번째로 되풀이하는 4초 동안의 몸통 기울기와 발 높이를 안무와 겹쳐 그렸다.

<figure class="tlv">
<div class="tlv-legend"><span style="--sw:var(--tlv-accent)">위: 실제 기울기 · 아래: 오른발</span><span style="--sw:var(--tlv-mute)">위: 안무의 기울기 · 아래: 왼발</span></div>
<div class="tlv-scroll" tabindex="0" role="group" aria-label="여덟 박 동안의 몸통 기울기와 발 높이 그래프" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 326" role="img" aria-label="발을 드는 뒤의 네 박에서 몸통은 안무의 8도보다 큰 17~22도까지 기울고 발은 안무의 15mm보다 높은 22~32mm까지 올라간다">
  <text class="t" x="0" y="12">몸통의 좌우 기울기</text>
  <text class="t" x="0" y="176">발이 바닥에서 떨어진 높이</text>
  <path class="grid" d="M44.0 32 V152 M44.0 196 V300"/>
  <path class="grid" d="M113.5 32 V152 M113.5 196 V300"/>
  <path class="grid" d="M183.0 32 V152 M183.0 196 V300"/>
  <path class="grid" d="M252.5 32 V152 M252.5 196 V300"/>
  <path class="wire dash" d="M322.0 32 V152 M322.0 196 V300"/>
  <path class="grid" d="M391.5 32 V152 M391.5 196 V300"/>
  <path class="grid" d="M461.0 32 V152 M461.0 196 V300"/>
  <path class="grid" d="M530.5 32 V152 M530.5 196 V300"/>
  <path class="grid" d="M600.0 32 V152 M600.0 196 V300"/>
  <text class="l" x="78.8" y="318" text-anchor="middle">1박</text>
  <text class="l" x="148.2" y="318" text-anchor="middle">2박</text>
  <text class="l" x="217.8" y="318" text-anchor="middle">3박</text>
  <text class="l" x="287.2" y="318" text-anchor="middle">4박</text>
  <text class="l" x="356.8" y="318" text-anchor="middle">5박</text>
  <text class="l" x="426.2" y="318" text-anchor="middle">6박</text>
  <text class="l" x="495.8" y="318" text-anchor="middle">7박</text>
  <text class="l" x="565.2" y="318" text-anchor="middle">8박</text>
  <path class="grid" d="M44 132.0 H600"/><text class="l" x="36" y="136.0" text-anchor="end">-20도</text>
  <path class="grid" d="M44 92.0 H600"/><text class="l" x="36" y="96.0" text-anchor="end">0도</text>
  <path class="grid" d="M44 52.0 H600"/><text class="l" x="36" y="56.0" text-anchor="end">20도</text>
  <path class="grid" d="M44 300.0 H600"/><text class="l" x="36" y="304.0" text-anchor="end">0mm</text>
  <path class="wire dash" d="M44 255.4 H600"/><text class="l" x="36" y="259.4" text-anchor="end">15mm</text>
  <path class="grid" d="M44 210.9 H600"/><text class="l" x="36" y="214.9" text-anchor="end">30mm</text>
  <text class="s" x="50" y="250.4">안무의 높이 15mm</text>
  <path class="ln-mute" d="M44.0 94.0 L46.8 96.0 L49.6 97.9 L52.4 99.7 L55.2 101.4 L58.0 103.0 L60.8 104.4 L63.6 105.5 L66.4 106.5 L69.1 107.3 L71.9 107.8 L74.7 108.0 L77.5 108.0 L80.3 107.8 L83.1 107.3 L85.9 106.5 L88.7 105.5 L91.5 104.4 L94.3 103.0 L97.1 101.4 L99.9 99.7 L102.7 97.9 L105.5 96.0 L108.3 94.0 L111.1 92.0 L113.8 90.0 L116.6 88.0 L119.4 86.1 L122.2 84.3 L125.0 82.6 L127.8 81.0 L130.6 79.6 L133.4 78.5 L136.2 77.5 L139.0 76.7 L141.8 76.2 L144.6 76.0 L147.4 76.0 L150.2 76.2 L153.0 76.7 L155.8 77.5 L158.6 78.5 L161.3 79.6 L164.1 81.0 L166.9 82.6 L169.7 84.3 L172.5 86.1 L175.3 88.0 L178.1 90.0 L180.9 92.0 L183.7 94.0 L186.5 96.0 L189.3 97.9 L192.1 99.7 L194.9 101.4 L197.7 103.0 L200.5 104.4 L203.3 105.5 L206.1 106.5 L208.8 107.3 L211.6 107.8 L214.4 108.0 L217.2 108.0 L220.0 107.8 L222.8 107.3 L225.6 106.5 L228.4 105.5 L231.2 104.4 L234.0 103.0 L236.8 101.4 L239.6 99.7 L242.4 97.9 L245.2 96.0 L248.0 94.0 L250.8 92.0 L253.5 90.0 L256.3 88.0 L259.1 86.1 L261.9 84.3 L264.7 82.6 L267.5 81.0 L270.3 79.6 L273.1 78.5 L275.9 77.5 L278.7 76.7 L281.5 76.2 L284.3 76.0 L287.1 76.0 L289.9 76.2 L292.7 76.7 L295.5 77.5 L298.3 78.5 L301.0 79.6 L303.8 81.0 L306.6 82.6 L309.4 84.3 L312.2 86.1 L315.0 88.0 L317.8 90.0 L320.6 92.0 L323.4 94.0 L326.2 96.0 L329.0 97.9 L331.8 99.7 L334.6 101.4 L337.4 103.0 L340.2 104.4 L343.0 105.5 L345.7 106.5 L348.5 107.3 L351.3 107.8 L354.1 108.0 L356.9 108.0 L359.7 107.8 L362.5 107.3 L365.3 106.5 L368.1 105.5 L370.9 104.4 L373.7 103.0 L376.5 101.4 L379.3 99.7 L382.1 97.9 L384.9 96.0 L387.7 94.0 L390.5 92.0 L393.2 90.0 L396.0 88.0 L398.8 86.1 L401.6 84.3 L404.4 82.6 L407.2 81.0 L410.0 79.6 L412.8 78.5 L415.6 77.5 L418.4 76.7 L421.2 76.2 L424.0 76.0 L426.8 76.0 L429.6 76.2 L432.4 76.7 L435.2 77.5 L437.9 78.5 L440.7 79.6 L443.5 81.0 L446.3 82.6 L449.1 84.3 L451.9 86.1 L454.7 88.0 L457.5 90.0 L460.3 92.0 L463.1 94.0 L465.9 96.0 L468.7 97.9 L471.5 99.7 L474.3 101.4 L477.1 103.0 L479.9 104.4 L482.7 105.5 L485.4 106.5 L488.2 107.3 L491.0 107.8 L493.8 108.0 L496.6 108.0 L499.4 107.8 L502.2 107.3 L505.0 106.5 L507.8 105.5 L510.6 104.4 L513.4 103.0 L516.2 101.4 L519.0 99.7 L521.8 97.9 L524.6 96.0 L527.4 94.0 L530.2 92.0 L532.9 90.0 L535.7 88.0 L538.5 86.1 L541.3 84.3 L544.1 82.6 L546.9 81.0 L549.7 79.6 L552.5 78.5 L555.3 77.5 L558.1 76.7 L560.9 76.2 L563.7 76.0 L566.5 76.0 L569.3 76.2 L572.1 76.7 L574.9 77.5 L577.6 78.5 L580.4 79.6 L583.2 81.0 L586.0 82.6 L588.8 84.3 L591.6 86.1 L594.4 88.0 L597.2 90.0 L600.0 92.0"/>
  <path class="ln" d="M44.0 97.9 L46.8 99.2 L49.6 100.1 L52.4 100.7 L55.2 101.4 L58.0 102.1 L60.8 102.9 L63.6 103.7 L66.4 104.5 L69.1 105.3 L71.9 106.0 L74.7 106.4 L77.5 106.4 L80.3 106.3 L83.1 106.2 L85.9 105.9 L88.7 105.4 L91.5 104.5 L94.3 103.4 L97.1 102.1 L99.9 100.6 L102.7 98.8 L105.5 96.9 L108.3 94.7 L111.1 92.5 L113.8 90.5 L116.6 88.6 L119.4 86.9 L122.2 85.2 L125.0 83.6 L127.8 82.1 L130.6 80.7 L133.4 79.5 L136.2 78.5 L139.0 77.7 L141.8 77.1 L144.6 77.0 L147.4 77.1 L150.2 77.2 L153.0 77.4 L155.8 77.9 L158.6 78.7 L161.3 79.8 L164.1 81.3 L166.9 83.1 L169.7 85.1 L172.5 87.1 L175.3 89.3 L178.1 91.5 L180.9 93.7 L183.7 95.5 L186.5 97.2 L189.3 98.7 L192.1 100.2 L194.9 101.6 L197.7 102.8 L200.5 103.9 L203.3 104.8 L206.1 105.5 L208.8 105.9 L211.6 106.0 L214.4 106.0 L217.2 106.0 L220.0 105.9 L222.8 105.8 L225.6 105.5 L228.4 105.1 L231.2 104.2 L234.0 103.0 L236.8 101.5 L239.6 99.7 L242.4 97.7 L245.2 95.7 L248.0 93.6 L250.8 91.6 L253.5 89.8 L256.3 88.1 L259.1 86.4 L261.9 84.9 L264.7 83.5 L267.5 82.2 L270.3 81.0 L273.1 80.1 L275.9 79.3 L278.7 78.7 L281.5 78.3 L284.3 78.3 L287.1 78.4 L289.9 78.4 L292.7 78.5 L295.5 78.7 L298.3 79.2 L301.0 80.0 L303.8 81.0 L306.6 82.2 L309.4 83.5 L312.2 85.0 L315.0 86.5 L317.8 88.3 L320.6 90.2 L323.4 92.5 L326.2 95.2 L329.0 98.8 L331.8 103.4 L334.6 108.2 L337.4 112.7 L340.2 117.0 L343.0 121.0 L345.7 124.4 L348.5 126.5 L351.3 127.4 L354.1 127.7 L356.9 127.5 L359.7 127.0 L362.5 126.0 L365.3 124.4 L368.1 122.2 L370.9 119.1 L373.7 115.2 L376.5 110.4 L379.3 105.2 L382.1 101.1 L384.9 97.5 L387.7 94.4 L390.5 91.6 L393.2 88.7 L396.0 85.0 L398.8 80.4 L401.6 75.1 L404.4 69.3 L407.2 64.3 L410.0 59.5 L412.8 55.1 L415.6 51.4 L418.4 48.9 L421.2 47.8 L424.0 47.7 L426.8 48.1 L429.6 49.2 L432.4 51.0 L435.2 53.7 L437.9 57.5 L440.7 62.3 L443.5 68.1 L446.3 74.7 L449.1 80.1 L451.9 84.7 L454.7 88.4 L457.5 91.4 L460.3 94.1 L463.1 97.0 L465.9 100.7 L468.7 105.4 L471.5 110.8 L474.3 116.2 L477.1 120.6 L479.9 125.1 L482.7 129.2 L485.4 132.5 L488.2 134.5 L491.0 135.5 L493.8 135.8 L496.6 135.7 L499.4 135.1 L502.2 133.9 L505.0 131.9 L507.8 129.2 L510.6 125.8 L513.4 121.4 L516.2 116.0 L519.0 109.5 L521.8 104.3 L524.6 99.8 L527.4 96.1 L530.2 93.2 L532.9 90.4 L535.7 87.3 L538.5 83.5 L541.3 78.8 L544.1 73.4 L546.9 68.1 L549.7 63.3 L552.5 58.9 L555.3 55.4 L558.1 53.1 L560.9 52.1 L563.7 51.7 L566.5 51.7 L569.3 52.5 L572.1 53.9 L574.9 56.1 L577.6 59.1 L580.4 62.8 L583.2 67.4 L586.0 72.9 L588.8 78.7 L591.6 83.3 L594.4 87.8 L597.2 91.7 L600.0 94.9"/>
  <path class="ln-mute" d="M44.0 300.0 L46.8 300.0 L49.6 300.0 L52.4 300.0 L55.2 300.0 L58.0 300.0 L60.8 300.0 L63.6 300.0 L66.4 300.0 L69.1 300.0 L71.9 300.0 L74.7 300.0 L77.5 300.0 L80.3 300.0 L83.1 300.0 L85.9 300.0 L88.7 300.0 L91.5 300.0 L94.3 300.0 L97.1 300.0 L99.9 300.0 L102.7 300.0 L105.5 300.0 L108.3 300.0 L111.1 300.0 L113.8 300.0 L116.6 300.0 L119.4 300.0 L122.2 300.0 L125.0 300.0 L127.8 299.9 L130.6 299.9 L133.4 299.9 L136.2 300.0 L139.0 300.0 L141.8 300.0 L144.6 299.9 L147.4 299.9 L150.2 300.0 L153.0 300.0 L155.8 300.0 L158.6 299.9 L161.3 299.9 L164.1 299.8 L166.9 299.7 L169.7 299.7 L172.5 299.7 L175.3 299.7 L178.1 299.8 L180.9 300.0 L183.7 300.0 L186.5 300.0 L189.3 300.0 L192.1 300.0 L194.9 300.0 L197.7 300.0 L200.5 300.0 L203.3 300.0 L206.1 300.0 L208.8 300.0 L211.6 300.0 L214.4 300.0 L217.2 300.0 L220.0 300.0 L222.8 300.0 L225.6 300.0 L228.4 300.0 L231.2 300.0 L234.0 300.0 L236.8 300.0 L239.6 300.0 L242.4 300.0 L245.2 300.0 L248.0 300.0 L250.8 299.9 L253.5 299.8 L256.3 299.9 L259.1 300.0 L261.9 300.0 L264.7 300.0 L267.5 299.9 L270.3 299.9 L273.1 299.9 L275.9 299.9 L278.7 300.0 L281.5 300.0 L284.3 299.9 L287.1 299.9 L289.9 300.0 L292.7 300.0 L295.5 300.0 L298.3 299.9 L301.0 299.9 L303.8 299.8 L306.6 299.7 L309.4 299.6 L312.2 299.5 L315.0 299.5 L317.8 299.6 L320.6 299.8 L323.4 299.9 L326.2 299.8 L329.0 299.5 L331.8 299.4 L334.6 299.6 L337.4 300.0 L340.2 300.0 L343.0 300.0 L345.7 300.0 L348.5 300.0 L351.3 300.0 L354.1 300.0 L356.9 300.0 L359.7 300.0 L362.5 300.0 L365.3 300.0 L368.1 300.0 L370.9 300.0 L373.7 300.0 L376.5 300.0 L379.3 299.9 L382.1 299.5 L384.9 299.7 L387.7 299.8 L390.5 299.8 L393.2 299.9 L396.0 300.0 L398.8 300.0 L401.6 299.7 L404.4 298.2 L407.2 293.3 L410.0 284.8 L412.8 274.2 L415.6 263.0 L418.4 253.1 L421.2 246.0 L424.0 241.2 L426.8 238.1 L429.6 236.8 L432.4 238.1 L435.2 242.7 L437.9 250.5 L440.7 261.3 L443.5 274.9 L446.3 289.7 L449.1 298.9 L451.9 300.0 L454.7 300.0 L457.5 300.0 L460.3 300.0 L463.1 300.0 L465.9 300.0 L468.7 299.8 L471.5 299.7 L474.3 299.8 L477.1 300.0 L479.9 300.0 L482.7 300.0 L485.4 300.0 L488.2 300.0 L491.0 300.0 L493.8 300.0 L496.6 300.0 L499.4 300.0 L502.2 300.0 L505.0 300.0 L507.8 300.0 L510.6 300.0 L513.4 300.0 L516.2 300.0 L519.0 300.0 L521.8 299.6 L524.6 299.5 L527.4 299.5 L530.2 299.5 L532.9 299.5 L535.7 299.6 L538.5 299.7 L541.3 298.8 L544.1 296.2 L546.9 290.6 L549.7 279.2 L552.5 263.9 L555.3 247.3 L558.1 233.1 L560.9 222.6 L563.7 216.5 L566.5 214.4 L569.3 215.9 L572.1 220.9 L574.9 229.2 L577.6 240.3 L580.4 253.3 L583.2 267.5 L586.0 282.3 L588.8 295.0 L591.6 299.1 L594.4 300.0 L597.2 300.0 L600.0 300.0"/>
  <path class="ln" d="M44.0 298.8 L46.8 298.4 L49.6 298.7 L52.4 299.5 L55.2 300.0 L58.0 300.0 L60.8 300.0 L63.6 300.0 L66.4 300.0 L69.1 300.0 L71.9 300.0 L74.7 300.0 L77.5 300.0 L80.3 300.0 L83.1 300.0 L85.9 300.0 L88.7 299.9 L91.5 299.7 L94.3 299.7 L97.1 299.7 L99.9 299.7 L102.7 299.5 L105.5 299.3 L108.3 299.2 L111.1 299.5 L113.8 300.0 L116.6 300.0 L119.4 300.0 L122.2 300.0 L125.0 300.0 L127.8 300.0 L130.6 300.0 L133.4 300.0 L136.2 300.0 L139.0 300.0 L141.8 300.0 L144.6 300.0 L147.4 300.0 L150.2 300.0 L153.0 300.0 L155.8 300.0 L158.6 300.0 L161.3 300.0 L164.1 300.0 L166.9 300.0 L169.7 300.0 L172.5 300.0 L175.3 299.9 L178.1 299.9 L180.9 299.7 L183.7 299.6 L186.5 299.7 L189.3 299.9 L192.1 300.0 L194.9 300.0 L197.7 300.0 L200.5 300.0 L203.3 300.0 L206.1 300.0 L208.8 300.0 L211.6 300.0 L214.4 299.9 L217.2 299.9 L220.0 300.0 L222.8 300.0 L225.6 300.0 L228.4 299.8 L231.2 299.7 L234.0 299.6 L236.8 299.6 L239.6 299.6 L242.4 299.6 L245.2 299.6 L248.0 299.6 L250.8 300.0 L253.5 300.0 L256.3 300.0 L259.1 300.0 L261.9 300.0 L264.7 300.0 L267.5 300.0 L270.3 300.0 L273.1 300.0 L275.9 300.0 L278.7 300.0 L281.5 300.0 L284.3 300.0 L287.1 300.0 L289.9 300.0 L292.7 300.0 L295.5 300.0 L298.3 300.0 L301.0 300.0 L303.8 300.0 L306.6 300.0 L309.4 300.0 L312.2 300.0 L315.0 300.0 L317.8 299.9 L320.6 299.7 L323.4 299.6 L326.2 299.7 L329.0 299.6 L331.8 298.7 L334.6 295.9 L337.4 290.2 L340.2 279.0 L343.0 264.4 L345.7 248.8 L348.5 235.3 L351.3 225.9 L354.1 220.5 L356.9 219.1 L359.7 220.7 L362.5 225.3 L365.3 232.5 L368.1 242.3 L370.9 254.3 L373.7 267.8 L376.5 281.9 L379.3 294.3 L382.1 298.4 L384.9 300.0 L387.7 300.0 L390.5 300.0 L393.2 300.0 L396.0 300.0 L398.8 299.8 L401.6 299.7 L404.4 299.6 L407.2 299.6 L410.0 300.0 L412.8 300.0 L415.6 299.9 L418.4 299.6 L421.2 299.5 L424.0 299.6 L426.8 299.9 L429.6 299.9 L432.4 299.8 L435.2 299.9 L437.9 300.0 L440.7 300.0 L443.5 300.0 L446.3 300.0 L449.1 300.0 L451.9 300.0 L454.7 299.6 L457.5 299.7 L460.3 299.9 L463.1 299.9 L465.9 299.5 L468.7 298.5 L471.5 295.9 L474.3 290.8 L477.1 282.1 L479.9 268.3 L482.7 251.1 L485.4 234.0 L488.2 219.9 L491.0 210.1 L493.8 204.9 L496.6 203.4 L499.4 204.7 L502.2 209.0 L505.0 216.2 L507.8 227.0 L510.6 240.8 L513.4 256.4 L516.2 272.7 L519.0 288.5 L521.8 297.4 L524.6 300.0 L527.4 300.0 L530.2 300.0 L532.9 300.0 L535.7 300.0 L538.5 300.0 L541.3 299.8 L544.1 299.8 L546.9 300.0 L549.7 300.0 L552.5 300.0 L555.3 300.0 L558.1 300.0 L560.9 300.0 L563.7 300.0 L566.5 300.0 L569.3 300.0 L572.1 300.0 L574.9 300.0 L577.6 300.0 L580.4 300.0 L583.2 300.0 L586.0 300.0 L588.8 300.0 L591.6 299.8 L594.4 299.8 L597.2 299.6 L600.0 299.1"/>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 5.</b> 1~4박의 기울기는 안무와 겹치고 5~8박에서는 안무보다 두 배 넘게 기운다. 발은 네 박 모두 안무의 15mm보다 높이 올라간다.</figcaption>
</figure>

앞의 네 박에서 실제 기울기는 ±7.6도로 안무의 ±8도를 따라간다. 뒤의 네 박에서는 박마다 17~23도까지 기울었다. 발의 최고 높이는 세 번 되풀이한 평균으로 5박부터 차례로 27.0mm, 21.8mm, 31.9mm, 28.5mm였다. 발이 떠 있던 시간은 네 박 모두 0.29~0.31초로 채점 구간인 0.25초보다 조금 길었다.

관절별로 보면 다리를 좌우로 벌리는 엉덩이 관절의 움직임 폭이 기준 각도에서는 18.7도인데 실제로는 왼쪽 36.0도, 오른쪽 36.6도였다. 이 관절의 오차는 4.5도와 4.7도다. 무릎 오차는 왼쪽 6.6도, 오른쪽 3.6도로 좌우가 달랐다.

### 4.3 기준 자세의 무게중심

기준 자세가 한 발로 설 수 있는 자세인지 확인하려고 무게중심을 바닥에 내린 점이 디딘 발의 어디에 놓이는지 계산했다. 아래 값은 그 점에서 디딘 발의 안쪽 가장자리까지 좌우로 떨어진 거리다. 0보다 크면 무게중심이 디딘 발 바깥, 두 발 사이에 있다는 뜻이다. 실제 실행의 값은 두 번째 반복에서 반대쪽 발이 떠 있는 동안 잰 것이다.

| 박 | 디딘 발 | 기준 자세 | 실제 실행 평균 | 실제 실행 최소 |
|---|---|---|---|---|
| 5박 | 왼발 | 14.7mm | 9.8mm | 7.5mm |
| 6박 | 오른발 | 16.8mm | 10.0mm | 7.2mm |
| 7박 | 왼발 | 17.3mm | 9.2mm | 6.0mm |
| 8박 | 오른발 | 14.2mm | 7.1mm | 4.3mm |

두 발로 바로 서 있을 때 이 거리는 약 22mm다. 기준 자세에서는 몸통을 8도 기울여도 무게중심이 디딘 발 안쪽 가장자리에서 14~17mm 벗어나 있다. 이 자세를 그대로 유지한 채 한 발로 균형을 잡기는 어렵다.

실제 실행에서는 몸통을 더 기울여 이 거리를 평균 7~10mm로 줄였다. 그래도 반대쪽 발이 떠 있는 동안 무게중심이 디딘 발 위로 올라온 적은 없었다. 약 0.3초 동안 발을 들 수 있었던 건 디딘 발 쪽으로 몸을 기울였다가 되돌아오는 움직임 덕분으로 보인다.

기준 자세보다 몸을 더 기울인 구간에서 다리 관절 오차가 커졌다. 영상과 측정값을 함께 보면 모델은 안무의 다리 각도에서 벗어나면서도 발을 들어야 하는 박자는 맞췄다.

---

## 5. 빠르기와 박자 정지

### 5.1 빠르기별 발 박자

안무의 진행 속도를 바꾸면 학습한 모델 하나로 다른 박자에 맞춰 움직일 수 있다. 학습에서는 120 BPM을 사용했다. 평가에서는 5,999번 모델에 60~240 BPM을 주고 빠르기마다 안무를 세 번 반복했다.

<div class="dance-table-scroll" tabindex="0" role="group" aria-label="빠르기별 발 박자 평가" markdown="1">

| 빠르기 | 발 박자 일치율 | 채점 구간 길이 | 발이 떠 있던 시간 | 발을 든 높이 | 다리 관절 오차 |
|---|---|---|---|---|---|
| 60 BPM | 39% | 0.50초 | 0.34초 | 25.0mm | 4.6도 |
| 90 BPM | 82% | 0.33초 | 0.32초 | 26.1mm | 3.4도 |
| 108 BPM | 99% | 0.28초 | 0.30초 | 26.4mm | 2.9도 |
| 120 BPM | 100% | 0.25초 | 0.30초 | 27.3mm | 2.8도 |
| 132 BPM | 97% | 0.23초 | 0.28초 | 27.1mm | 3.1도 |
| 150 BPM | 92% | 0.20초 | 0.26초 | 26.9mm | 3.9도 |
| 180 BPM | 65% | 0.17초 | 0.19초 | 23.3mm | 5.7도 |
| 240 BPM | 22% | 0.13초 | 0.08초 | 13.1mm | 7.5도 |

</div>

여덟 가지 빠르기에서 모두 넘어지지 않았다. 108~132 BPM에서는 발 박자 일치율이 97% 이상이었다.

박자를 느리게 하면 발을 들고 있어야 하는 시간이 길어진다. 60 BPM에서는 채점 구간이 0.5초인데 발이 떠 있던 시간은 0.34초로 120 BPM의 0.30초와 큰 차이가 없었다. 발을 더 오래 들지 못하고 먼저 내려놓아 일치율이 39%로 떨어졌다.

<figure class="tlv tlv-shot" id="tlv-5-tempo">
<video src="/assets/images/microduck-dance/dance-60-vs-120.mp4" poster="/assets/images/microduck-dance/dance-60-vs-120-poster.jpg" width="1280" height="540" controls muted playsinline preload="none" aria-label="5,999번 모델을 60 BPM과 120 BPM으로 실행한 영상. 60 BPM에서는 박이 끝나기 전에 발을 내려놓는다"></video>
<figcaption class="tlv-cap"><b>그림 6.</b> 같은 5,999번 모델이 60 BPM에서는 박이 끝나기 전에 발을 내려놓는다. 오른쪽은 학습한 빠르기인 120 BPM이다.</figcaption>
</figure>

빠르게 하면 180 BPM부터 발 박자 일치율이 크게 떨어졌다. 240 BPM에서는 발이 0.08초만 떴고 높이도 13.1mm로 낮아졌다.

1,000번 모델은 120 BPM에서 벗어날수록 일치율이 더 빨리 떨어졌다. 90 BPM에서 56%, 150 BPM에서 84%로 같은 빠르기의 5,999번 모델이 받은 82%와 92%보다 낮았다.

### 5.2 박자 정지

5,999번 모델로 춤을 추다가 안무의 시간을 멈췄다. 이후에는 멈춘 박의 명령을 계속 보냈다.

두 발을 붙이고 몸통을 기울인 1박 중간에 멈췄을 때는 그 자세를 유지했다. 마지막 4초 동안 몸통 기울기는 평균 8.3도였고 몸통 높이의 변화는 0.3mm였다.

발을 든 박의 중간에 멈췄을 때는 발을 내려놓았다. 오른발이 27mm 떠 있던 5박 중간에 멈추면 0.26초 뒤에, 왼발이 21mm 떠 있던 6박 중간에 멈추면 0.16초 뒤에 발이 바닥에 닿았다. 그 뒤 9초 넘게 두 발을 디딘 채 서 있었고 넘어지지 않았다.

---

## 6. 관절 명령 변화와 옆에서 미는 실험

### 6.1 관절 명령의 노이즈와 1분 실행

학습 로그에 남은 표준편차만큼 관절 명령에 노이즈를 넣었다. 표준편차는 500번이 0.21, 5,999번이 0.16이고 나머지는 0.17이다. 입을 제외한 관절에 같은 크기로 넣었고 모델마다 난수를 바꿔 12초씩 10번 실행했다.

60번 모두 넘어지지 않았다. 발 박자 일치율의 모델별 평균은 97.0~99.7%였다. 5,999번 모델의 오차는 다리 3.1도, 목 1.5도로 늘었다.

노이즈 없이 60초 동안 안무를 15번 되풀이한 시험에서도 여섯 모델이 넘어지지 않았고 열다섯 번 모두 발 박자 일치율이 100%였다. 다만 제자리에 머물지는 않았다.

| 체크포인트 | 60초 뒤 벗어난 거리 | 60초 동안 돌아간 방향 |
|---|---|---|
| 500번 | 19.4cm | 왼쪽 87도 |
| 1,000번 | 11.9cm | 왼쪽 79도 |
| 2,000번 | 8.8cm | 왼쪽 122도 |
| 3,000번 | 7.2cm | 왼쪽 78도 |
| 5,000번 | 10.9cm | 오른쪽 8도 |
| 5,999번 | 12.5cm | 왼쪽 40도 |

5,000번 모델을 뺀 다섯 모델은 1분 동안 왼쪽으로 40~122도 돌았다. `dance_drift`에서 제자리 회전 속도의 제곱에는 0.02를 곱해 이동 속도보다 작게 반영한다.

### 6.2 옆에서 밀었을 때

안무 도중 몸통에 옆 방향 속도를 한 번 더해 미는 상황을 만들었다. 두 번째 반복의 4초 안에서 0.1초 간격으로 40개 시점을 잡고 시점마다 왼쪽과 오른쪽으로 0.3, 0.4, 0.5m/s를 더했다. 학습 중에는 3~6초마다 최대 0.15m/s의 속도를 더했다.

<figure class="tlv">
<div class="tlv-legend"><span style="--sw:var(--tlv-line-2)">버팀</span><span style="--sw:var(--tlv-bad)">넘어짐</span></div>
<div class="tlv-scroll" tabindex="0" role="group" aria-label="민 시점과 방향에 따른 넘어짐 여부" style="--tlv-min:600px">
<svg class="tlv-svg" viewBox="0 0 630 146" role="img" aria-label="5,999번 모델은 발을 드는 박에서 디딘 발 쪽으로 밀렸을 때 넘어졌다">
  <text class="l" x="180.0" y="12" text-anchor="middle">1박</text>
  <text class="l" x="240.0" y="12" text-anchor="middle">2박</text>
  <text class="l" x="300.0" y="12" text-anchor="middle">3박</text>
  <text class="l" x="360.0" y="12" text-anchor="middle">4박</text>
  <text class="l" x="420.0" y="12" text-anchor="middle">5박</text>
  <text class="s" x="420.0" y="30" text-anchor="middle">오른발 듦</text>
  <text class="l" x="480.0" y="12" text-anchor="middle">6박</text>
  <text class="s" x="480.0" y="30" text-anchor="middle">왼발 듦</text>
  <text class="l" x="540.0" y="12" text-anchor="middle">7박</text>
  <text class="s" x="540.0" y="30" text-anchor="middle">오른발 듦</text>
  <text class="l" x="600.0" y="12" text-anchor="middle">8박</text>
  <text class="s" x="600.0" y="30" text-anchor="middle">왼발 듦</text>
  <text class="s" x="270.0" y="30" text-anchor="middle">두 발을 붙임</text>
  <text class="s" x="0" y="59">0.4m/s, 왼쪽으로</text>
  <rect class="soft" x="151.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="163.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="175.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="187.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="199.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="211.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="223.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="235.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="247.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="259.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="271.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="283.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="295.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="307.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="319.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="331.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="343.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="355.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="367.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="379.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="391.0" y="46" width="10" height="18" rx="2"/>
  <rect class="bad" x="403.0" y="46" width="10" height="18" rx="2"/>
  <rect class="bad" x="415.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="427.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="439.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="451.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="463.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="475.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="487.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="499.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="511.0" y="46" width="10" height="18" rx="2"/>
  <rect class="bad" x="523.0" y="46" width="10" height="18" rx="2"/>
  <rect class="bad" x="535.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="547.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="559.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="571.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="583.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="595.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="607.0" y="46" width="10" height="18" rx="2"/>
  <rect class="soft" x="619.0" y="46" width="10" height="18" rx="2"/>
  <text class="s" x="0" y="83">0.4m/s, 오른쪽으로</text>
  <rect class="soft" x="151.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="163.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="175.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="187.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="199.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="211.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="223.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="235.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="247.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="259.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="271.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="283.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="295.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="307.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="319.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="331.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="343.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="355.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="367.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="379.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="391.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="403.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="415.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="427.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="439.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="451.0" y="70" width="10" height="18" rx="2"/>
  <rect class="bad" x="463.0" y="70" width="10" height="18" rx="2"/>
  <rect class="bad" x="475.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="487.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="499.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="511.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="523.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="535.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="547.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="559.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="571.0" y="70" width="10" height="18" rx="2"/>
  <rect class="bad" x="583.0" y="70" width="10" height="18" rx="2"/>
  <rect class="bad" x="595.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="607.0" y="70" width="10" height="18" rx="2"/>
  <rect class="soft" x="619.0" y="70" width="10" height="18" rx="2"/>
  <text class="s" x="0" y="107">0.5m/s, 왼쪽으로</text>
  <rect class="bad" x="151.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="163.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="175.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="187.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="199.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="211.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="223.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="235.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="247.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="259.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="271.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="283.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="295.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="307.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="319.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="331.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="343.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="355.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="367.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="379.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="391.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="403.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="415.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="427.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="439.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="451.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="463.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="475.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="487.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="499.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="511.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="523.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="535.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="547.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="559.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="571.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="583.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="595.0" y="94" width="10" height="18" rx="2"/>
  <rect class="soft" x="607.0" y="94" width="10" height="18" rx="2"/>
  <rect class="bad" x="619.0" y="94" width="10" height="18" rx="2"/>
  <text class="s" x="0" y="131">0.5m/s, 오른쪽으로</text>
  <rect class="soft" x="151.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="163.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="175.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="187.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="199.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="211.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="223.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="235.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="247.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="259.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="271.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="283.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="295.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="307.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="319.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="331.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="343.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="355.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="367.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="379.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="391.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="403.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="415.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="427.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="439.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="451.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="463.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="475.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="487.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="499.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="511.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="523.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="535.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="547.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="559.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="571.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="583.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="595.0" y="118" width="10" height="18" rx="2"/>
  <rect class="bad" x="607.0" y="118" width="10" height="18" rx="2"/>
  <rect class="soft" x="619.0" y="118" width="10" height="18" rx="2"/>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 7.</b> 5,999번 모델은 발을 든 박에서 디딘 발 쪽으로 밀렸을 때 넘어졌다. 칸 하나는 민 시점 하나이고 0.3m/s에서는 한 번도 넘어지지 않아 그리지 않았다.</figcaption>
</figure>

5,999번 모델은 0.3m/s에서 80번 모두 버텼다. 0.4m/s에서는 80번 중 8번, 0.5m/s에서는 18번 넘어졌다. 0.4m/s의 8번은 모두 발을 드는 5~8박에서 나왔고 0.5m/s의 18번 중 16번도 같은 구간이었다.

넘어진 시점은 미는 방향에 따라 갈렸다. 0.4m/s의 8번은 왼쪽으로 밀었을 때 왼발로 디디는 5박과 7박에서, 오른쪽으로 밀었을 때 오른발로 디디는 6박과 8박에서 나왔다. 0.5m/s에서도 18번 중 13번이 같은 조합이었고 나머지 5번은 박이 바뀌는 시점 근처였다. 디딘 발 바깥쪽으로 밀리는 경우에는 떠 있는 발이 반대편에 있어 바로 몸을 받치기 어려웠던 것으로 보인다.

1,000번 모델은 같은 시험에서 0.3m/s에 2번, 0.4m/s에 10번, 0.5m/s에 19번 넘어졌다.

---

## 7. 정리

500번 체크포인트부터 정해진 박자에 발을 들었다. 마지막 모델은 두 발을 붙이는 구간에서 다리 관절 오차가 1.2도였고 발을 드는 구간에서는 4.4도였다. 안무에서 몸통을 8도 기울이도록 했지만 한 발을 들 때 실제 모델은 17~23도까지 기울었다. 기준 자세의 무게중심이 디딘 발 안쪽으로 14~17mm 벗어나 있던 구간이다.

박자를 60 BPM으로 늦추면 박이 끝나기 전에 발을 내려놓았다. 발을 든 채 박자를 멈췄을 때도 다시 두 발로 섰다. 옆에서 미는 시험에서는 한 발로 디디고 있을 때 그 발 쪽으로 밀리면 더 자주 넘어졌다.

모든 평가는 평지 MuJoCo 시뮬레이션에서 진행했다.

### 참고 자료

- [microduck_rl ground pick 설정](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/src/mjlab_microduck/tasks/microduck_ground_pick_env_cfg.py)
- [microduck_rl 보상 함수](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/src/mjlab_microduck/tasks/mdp.py)
- [microduck_rl 추론 스크립트](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/scripts/infer_policy.py)
