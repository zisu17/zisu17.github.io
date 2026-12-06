---
title: "[Spark] Spark NLP와 한국어 감성 분석 모델 사용하기"
excerpt: "Spark NLP의 로컬 추론과 DataFrame 변환을 비교하고 한국어 감성 분류 결과의 레이블과 점수를 정리한다."
nav_section: data
nav_topic: processing

categories:
  - Data Engineering
tags:
  - Data Engineering
  - Data
  - Spark NLP
  - 감성 분석
  - ELECTRA

permalink: /data/[Spark]-Spark-NLP를-활용한-감성분석/

toc: true
toc_sticky: true

date: 2024-01-09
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

## 1. Spark NLP와 텍스트 분류

텍스트 수집 파이프라인이 Spark로 구성되어 있다면 감성 분석도 Spark DataFrame 처리에 연결할 수 있다. Spark NLP는 Apache Spark 기반의 자연어 처리 라이브러리로 토큰화와 개체명 인식, 문장 분류 등을 파이프라인으로 구성할 수 있다.

Spark NLP는 분산 처리를 지원하지만 사용하는 API에 따라 로컬에서 추론하기도 한다. 문자열을 직접 전달하는 경우와 DataFrame에 적용하는 경우를 구분해서 확인해보려고 한다.

---

## 2. 사전 학습 파이프라인

`PretrainedPipeline`은 사전 구성된 파이프라인과 모델을 다운로드해 사용하는 클래스이다. 아래는 영문 감성 분석 예제이다. Spark NLP와 Spark, Java의 호환 버전을 먼저 준비해야 하며 처음에는 모델 다운로드 시간도 든다.

```python
import sparknlp
from sparknlp.pretrained import PretrainedPipeline

spark = sparknlp.start()
pipeline = PretrainedPipeline("analyze_sentiment", lang="en")

test_docs = [
    "I felt so disapointed to see this very uninspired film. I recommend others to awoid this movie is not good.",
    "This was movie was amesome, everything was nice.",
]

results = pipeline.annotate(test_docs)
for result in results:
    print(result["sentence"], result["sentiment"])
```

아래는 2024년 실습 출력에서 문장별 감성만 추린 것이다. 입력 문장의 오타도 그대로 두었다. 모델 버전이 달라지면 결과도 달라질 수 있다.

| 입력 | 반환된 감성 |
|---|---|
| 첫 번째 입력의 두 문장 | `positive`와 `negative` |
| 두 번째 입력의 한 문장 | `negative` |

좋다는 내용이 담긴 문장에도 `negative`가 반환됐다. 코드가 정상 실행되어도 감성을 잘못 분류할 수 있다. 오타가 있는 입력이나 실제 수집할 분야의 문장을 넣어 결과를 직접 확인해야 한다.

### 2.1 문자열 추론과 DataFrame 처리

`annotate()`는 문자열을 받아 결과를 확인하기 편하지만 내부의 LightPipeline을 사용하는 로컬 추론 방식이다. 대량 데이터를 이 함수에 리스트로 모아 넣으면 Driver에 데이터를 모으게 된다.

Spark DataFrame에 적용하려면 `transform()`을 사용한다.

<figure class="tlv" id="tlv-2-inference">
<div class="tlv-compare">
<div class="tlv-col"><div class="hd">annotate()</div><div class="bd"><p>문자열이나 리스트를 넘긴다.</p><p>LightPipeline이 Driver 쪽에서 추론하고 Python 결과를 반환한다.</p></div></div>
<div class="tlv-col"><div class="hd">transform()</div><div class="bd"><p>텍스트가 담긴 Spark DataFrame을 넘긴다.</p><p>Spark 실행 계획에 추론이 포함되며 결과는 DataFrame 컬럼으로 나온다.</p></div></div>
</div>
<figcaption class="tlv-cap"><b>그림 1.</b> 같은 사전 학습 파이프라인도 호출 API에 따라 입력 형태와 실행 위치가 달라진다.</figcaption>
</figure>

```python
data = spark.createDataFrame([(text,) for text in test_docs], ["text"])
result_df = pipeline.transform(data)
result_df.select("text", "sentiment.result").show(truncate=False)
```

이 경우 Spark 파이프라인의 변환으로 처리할 수 있다. 다만 모델을 실행하는 데 필요한 메모리와 파티션별 데이터량은 별도로 확인해야 한다. Spark를 사용했다는 이유만으로 모든 환경에서 더 빨라지는 것은 아니다.

---

## 3. 한국어 ELECTRA 분류 모델

[한국어 ELECTRA 분류 모델](https://sparknlp.org/2022/09/14/electra_classifier_ko_base_v3_generalized_sentiment_analysis_ko.html)은 원래 `jaehyeong`의 Hugging Face 모델을 Spark NLP에서 사용할 수 있게 제공한 모델이다. 원본 모델을 직접 사용하는 방법과 Spark NLP로 실행하는 방법을 구분해야 한다.

Spark NLP의 분류기와 Pipeline을 쓰면 Spark DataFrame에 연결할 수 있다. 반면 아래의 Hugging Face Transformers 코드는 Python 프로세스에서 모델을 실행한다. Spark Executor에 작업을 보내는 코드가 아니다.

모델 카드에서 안내하는 `Copycats/koelectra-base-v3-generalized-sentiment-analysis` 경로를 사용한다. `transformers`와 PyTorch 같은 지원 백엔드가 필요하다. 긴 입력은 잘릴 수 있으므로 실제 텍스트의 길이도 확인한다.

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification, TextClassificationPipeline

# load model
tokenizer = AutoTokenizer.from_pretrained("Copycats/koelectra-base-v3-generalized-sentiment-analysis")
model = AutoModelForSequenceClassification.from_pretrained("Copycats/koelectra-base-v3-generalized-sentiment-analysis")
sentiment_classifier = TextClassificationPipeline(tokenizer=tokenizer, model=model)

# target reviews
review_list = [
    '이쁘고 좋아요~~~씻기도 편하고 아이고 이쁘다고 자기방에 갖다놓고 잘써요~^^',
    '아직 입어보진 않았지만 굉장히 가벼워요~~ 다른 리뷰처럼 어깡이 좀 되네요ㅋ 만족합니다. 엄청 빠른발송 감사드려요 :)',
    '재구매 한건데 너무너무 가성비인거 같아요!! 다음에 또 생각나면 3개째 또 살듯..ㅎㅎ',
    '가습량이 너무 적어요. 방이 작지 않다면 무조건 큰걸로구매하세요. 물량도 조금밖에 안들어가서 쓰기도 불편함',
    '한번입었는데 옆에 봉제선 다 풀리고 실밥도 계속 나옵니다. 마감 처리 너무 엉망 아닌가요?',
    '따뜻하고 좋긴한데 배송이 느려요',
    '맛은 있는데 가격이 있는 편이에요'
]

# predict
for review in review_list:
  pred = sentiment_classifier(review, truncation=True)
  print(f'{review}\n>> {pred[0]}')
```

아래 출력은 기존 실습 기록이다. 모델 경로나 리비전, 라이브러리 버전이 달라지면 위 코드를 실행한 결과와 같지 않을 수 있다.

```text
이쁘고 좋아요~~~씻기도 편하고 아이고 이쁘다고 자기방에 갖다놓고 잘써요~^^
>> {'label': '1', 'score': 0.9906477332115173}
아직 입어보진 않았지만 굉장히 가벼워요~~ 다른 리뷰처럼 어깡이 좀 되네요ㅋ 만족합니다. 엄청 빠른발송 감사드려요 :)
>> {'label': '1', 'score': 0.9912862181663513}
재구매 한건데 너무너무 가성비인거 같아요!! 다음에 또 생각나면 3개째 또 살듯..ㅎㅎ
>> {'label': '1', 'score': 0.9904279708862305}
가습량이 너무 적어요. 방이 작지 않다면 무조건 큰걸로구매하세요. 물량도 조금밖에 안들어가서 쓰기도 불편함
>> {'label': '0', 'score': 0.9968683123588562}
한번입었는데 옆에 봉제선 다 풀리고 실밥도 계속 나옵니다. 마감 처리 너무 엉망 아닌가요?
>> {'label': '0', 'score': 0.9988909363746643}
따뜻하고 좋긴한데 배송이 느려요
>> {'label': '0', 'score': 0.5224758386611938}
맛은 있는데 가격이 있는 편이에요
>> {'label': '1', 'score': 0.7503753900527954}

label 0 : negative review
label 1 : positive review
```

---

## 4. 레이블과 점수 해석

이 모델의 `0`은 부정이고 `1`은 긍정이다. 다른 모델에서도 숫자의 의미가 같다고 가정하지 말고 모델 카드와 `model.config.id2label`을 확인한다.

`score`는 선택한 레이블에 대해 모델이 계산한 점수이다. 실제 정답일 확률이 검증된 값이라고 볼 수는 없다. 예를 들어 “따뜻하고 좋긴한데 배송이 느려요”는 상품과 배송에 대한 평가가 함께 들어 있다. 낮은 점수 하나만으로 중립이라고 확정하기 어렵다.

이 모델에는 중립 레이블이 없다. 애매한 결과를 따로 처리하려면 실제 리뷰에 정답을 붙여 임계값을 검증하고 “보류” 같은 업무 기준을 정할 수 있다. 중립을 직접 분류하려면 그 레이블을 학습한 모델이 필요하다.

<figure class="tlv" id="tlv-4-mixed-reviews">
<div class="tlv-bars" aria-label="두 문장에서 선택된 레이블의 모델 점수 비교">
<div class="tlv-bar-row"><span class="k">상품은 좋고 배송은 느림<br>부정(0)</span><span class="tlv-track" aria-hidden="true"><i class="is-mute" style="--w:52.25%"></i></span><span class="v">52.2%</span></div>
<div class="tlv-bar-row"><span class="k">맛은 좋고 가격이 높음<br>긍정(1)</span><span class="tlv-track" aria-hidden="true"><i style="--w:75.04%"></i></span><span class="v">75.0%</span></div>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 장점과 단점이 함께 나온 두 문장에도 실습 모델은 부정 또는 긍정 중 하나를 반환했다.</figcaption>
</figure>

또 Transformer의 토크나이저는 모델 입력을 만드는 도구이지 Okt 같은 한국어 품사 분석기의 결과를 제공하는 도구는 아니다. 명사 추출이나 품사 태깅이 필요하다면 감성 분류와 별도로 구성한다.

---

## 5. 정리

Spark NLP의 DataFrame 변환과 Transformers의 로컬 추론은 실행 환경이 다르다. 먼저 실제 파이프라인에 어느 방식으로 연결할지 정하고 대표 문장에서 레이블과 점수를 확인해야 한다. 모델이 실행된다는 이유만으로 결과를 그대로 분석 지표에 넣어서는 안 된다.

**참고 자료**

- [Spark NLP 설치와 호환 환경](https://sparknlp.org/docs/en/quickstart)
- [Spark NLP LightPipeline](https://sparknlp.org/api/python/user_guide/light_pipelines.html)
- [Spark NLP 한국어 ELECTRA 모델](https://sparknlp.org/2022/09/14/electra_classifier_ko_base_v3_generalized_sentiment_analysis_ko.html)
- [원 모델의 모델 카드](https://huggingface.co/Copycats/koelectra-base-v3-generalized-sentiment-analysis)
- [Transformers 텍스트 분류](https://huggingface.co/docs/transformers/tasks/sequence_classification)
