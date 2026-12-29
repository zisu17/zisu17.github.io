---
title: "[Robotics] Kaggle GPU 2장으로 MicroDuck 보행 정책 학습하기"
excerpt: "Kaggle T4 GPU 2장으로 MicroDuck의 평지 보행 정책을 학습했다. PPO가 512개 환경에서 데이터를 수집하는 과정과 학습한 모델을 MuJoCo에서 실행해 보상과 실제 움직임을 비교한 결과를 정리한다."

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

permalink: /dev/microduck-kaggle-training/

toc: true
toc_sticky: true

published: true
date: 2026-12-29
last_modified_at: 2026-12-29
---

<style>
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
/* compare — 2단 전후 비교 */
.tlv-compare{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tlv-col{min-width:0;border:1px solid var(--tlv-line);border-radius:4px;overflow:hidden}
.tlv-col>.hd{display:flex;align-items:center;gap:.5em;padding:.45em .8em;border-bottom:1px solid var(--tlv-line);font-size:.78em;font-weight:600;color:var(--tlv-ink);background:#fff}
/* mobile */
@media (max-width:600px){
.tlv-compare{grid-template-columns:1fr}
.tlv-tilt>.tlv-svg{min-width:0}
.tlv-tilt .tlv-svg :is(.t,.s,.l){font-size:17px}
}
@media (prefers-reduced-motion:reduce){.tlv *{transition:none !important;animation:none !important}}
</style>

<style>
details.mdk-code{margin:1em 0}
details.mdk-code>summary{cursor:pointer;font-weight:600}
.tlv-shot img{display:block;width:100%;height:auto;margin:0;border:1px solid var(--tlv-line);border-radius:4px}
/* Keep the image popup wrapper and its nested figure in normal flow. */
.tlv-shot a{display:block;float:none !important;width:100%;margin:0}
.tlv-shot a>figure{display:block;width:100%;margin:0;padding:0}
.tlv-shot.is-narrow img,.tlv-shot.is-narrow>a{max-width:320px;margin-inline:auto}
.tlv-shot.is-narrow>figcaption{text-align:center}
.tlv-shot .tlv-col img{border:0;border-radius:0}
.tlv-shot[id]{scroll-margin-top:6rem}
.tlv-shot video{display:block;width:100%;height:auto;border-radius:4px;background:var(--tlv-soft)}
.tlv-svg .ln{fill:none;stroke:var(--tlv-accent);stroke-width:2;stroke-linejoin:round}
.tlv-svg .ln-mute{fill:none;stroke:var(--tlv-mute);stroke-width:2;stroke-linejoin:round}
.tlv-svg .dot{fill:var(--tlv-accent);stroke:#fff;stroke-width:2}
.tlv-svg .dot-mute{fill:var(--tlv-mute);stroke:#fff;stroke-width:2}
.tlv-svg .grid{stroke:var(--tlv-line);stroke-width:1}
.tlv-svg .hit{fill:transparent}
.tlv-svg .hit:hover{fill:var(--tlv-accent-bg)}
#rollout .mdk-frames{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}
#rollout .mdk-frames>div{min-width:0;text-align:center;font-size:.8em;font-variant-numeric:tabular-nums}
#rollout .mdk-frames img{margin:0 0 .25em;box-shadow:none}
#rollout .mdk-frames a{cursor:zoom-in}
</style>

## 1. 배경

[이전 글](/dev/microduck-rl-code/)에서는 MicroDuck의 보행 학습 코드를 살펴봤다. 보상 함수에는 명령한 속도에 맞춰 걷는 것 외에도 몸통의 기울기나 발이 바닥에서 미끄러지는 정도를 계산하는 항목이 있었다. 실제로 학습을 돌렸을 때 어떤 항목부터 좋아지는지, 평균 보상이 올라가면 걸음걸이도 달라지는지 궁금했다.

예를 들어 MicroDuck에 초속 20cm로 앞으로 걸으라는 명령을 줘도 어느 쪽 발을 먼저 떼고 무릎을 얼마나 굽힐지는 정해져 있지 않다. 현재 자세와 속도 명령 등을 입력받아 각 관절을 어떻게 움직일지 정하는 모델을 **정책(policy)**이라고 한다.

이번에는 Kaggle에서 T4 GPU 두 장으로 가상 로봇 512대를 동시에 움직이면서 평지 보행 정책을 학습했다. 시뮬레이터에서 로봇이 여러 동작을 시도하고 그 결과로 받은 보상을 이용해 정책을 조금씩 수정한다. 여기에 사용한 강화학습 알고리즘이 PPO(Proximal Policy Optimization)다.

몇 시간씩 학습하기 전에 저장한 모델을 다른 환경에서도 실행할 수 있는지부터 확인해 보기로 했다. 우선 20회만 학습하고 모델을 ONNX 형식으로 변환했다. 그다음 CPU에서 MuJoCo로 로봇 한 대를 움직여 [시뮬레이션 영상](#rollout)과 학습 로그를 비교했다.

---

## 2. Kaggle 학습 환경

학습과 평가에 Kaggle Notebook을 하나씩 사용했다. 학습할 때는 수백 대의 로봇에 대해 물리 계산을 반복하면서 신경망의 가중치도 바꾼다. 평가할 때는 학습이 끝난 모델로 로봇 한 대의 움직임만 계산하므로 CPU로도 실행할 수 있다.

| 구분 | 학습용 Notebook | 평가용 Notebook |
|---|---|---|
| 실행 환경 | T4 GPU 2장 | CPU |
| 로봇 수 | 최대 512대 | 1대 |
| 기록 단위 | 학습 반복 | 제어 스텝(20ms) |
| 저장 파일 | 체크포인트, ONNX, 학습 지표 | CSV, 영상 |

학습용 Notebook의 Session options에서 Accelerator를 `GPU T4 x2`로 선택했다. GitHub 저장소와 패키지를 내려받기 위해 Internet도 켰다.

<figure class="tlv tlv-shot is-narrow">
<img src="/assets/images/microduck-kaggle/accelerator-t4x2.jpg" alt="Kaggle Session options에서 Accelerator가 GPU T4 x2로, Internet이 켜짐으로 설정된 화면">
<figcaption class="tlv-cap"><b>그림 1.</b> Kaggle Notebook의 GPU 설정</figcaption>
</figure>

첫 셀에서 `nvidia-smi`를 실행하면 GPU 0과 GPU 1에 각각 15,360MiB가 표시된다. 각 GPU에 모델과 시뮬레이션 환경을 따로 올리기 때문에 환경 수를 늘릴 때도 한 장에 얼마나 여유가 있는지 확인해야 한다.

모터 특성을 계산하는 `better-actuator-models`가 Python 3.12를 요구해 학습과 평가 모두 uv로 3.12 가상환경을 만들었다. `microduck_rl`은 이전 글과 같은 커밋(`5cb94ac`)으로 고정했다.

| 패키지 | 버전 | 역할 |
|---|---|---|
| PyTorch | 2.9.1 (CUDA 12.8) | 신경망 연산 |
| mjlab | 1.3.0 | 환경 실행, 관측값과 보상 계산 |
| RSL RL | 5.0.1 | PPO 학습 |
| Warp | 1.12.0 | GPU 병렬 연산 |
| MuJoCo / mujoco-warp | 3.10.0 / 3.8.1 | 로봇의 움직임과 접촉 계산 |

<details class="mdk-code" markdown="1">
<summary>GPU 확인 및 패키지 설치 코드</summary>

```python
import os, sys, subprocess, shutil, time, re, json
from pathlib import Path

WORK = Path("/kaggle/working")
REPO = WORK / "microduck_rl"
OUT = WORK / "microduck_results"
OUT.mkdir(parents=True, exist_ok=True)
COMMIT = "5cb94acc14fdaeca0e0e2b20e076b18761db0aaf"
TASK = "Mjlab-Velocity-Flat-MicroDuck"
os.environ["UV_HTTP_TIMEOUT"] = "600"
os.environ["WANDB_MODE"] = "disabled"

def run(args, cwd=WORK, **kwargs):
    return subprocess.run([str(x) for x in args], cwd=cwd, check=True, **kwargs)

assert shutil.which("nvidia-smi"), "GPU accelerator를 설정한 뒤 다시 실행하세요."
gpu_info = subprocess.check_output(
    ["nvidia-smi", "--query-gpu=index,name,memory.total,driver_version",
     "--format=csv"], text=True)
print(gpu_info)
(OUT / "gpu_info.txt").write_text(gpu_info)
assert len(gpu_info.strip().splitlines()) >= 3, "두 장이 할당된 세션이 아닙니다."
```

```python
run([sys.executable, "-m", "pip", "install", "uv"])
UV = shutil.which("uv")
assert UV, "uv 설치 후 PATH를 확인하세요."
if not REPO.exists():
    run(["git", "clone", "https://github.com/pollen-robotics/microduck_rl.git", REPO])
run(["git", "checkout", "--detach", COMMIT], cwd=REPO)
run([UV, "python", "install", "3.12"], cwd=REPO)
run([UV, "sync", "--locked", "--python", "3.12"], cwd=REPO)
shutil.copy2(REPO / "uv.lock", OUT / "uv.lock")
shutil.copy2(REPO / "pyproject.toml", OUT / "pyproject.toml")
(OUT / "commit.txt").write_text(COMMIT)
```

</details>

---

## 3. MicroDuck 보행 정책 학습

### 3.1 GPU별 시뮬레이션 환경

시뮬레이션 환경 하나에는 MicroDuck 한 대가 들어 있다. 각 로봇은 같은 정책을 사용하더라도 현재 자세와 입력받은 속도 명령에 따라 다르게 움직인다. 한 대가 넘어지면 해당 환경만 초기화하고 나머지 로봇은 계속 움직인다.

mjlab은 GPU마다 프로세스를 하나씩 실행한다. 각 프로세스는 자신이 담당한 환경에서 수집한 데이터로 그래디언트를 계산한다. 그래디언트는 신경망의 가중치를 어느 방향으로 조정할지 정할 때 쓰는 값이다. 두 프로세스가 이 값을 동기화한 뒤 가중치를 갱신하므로 양쪽 GPU의 정책은 계속 동일하게 유지된다.

<figure class="tlv">
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 198" role="img" aria-label="GPU 두 장이 각각 환경 256개를 돌리고 PPO 업데이트에서 그래디언트만 동기화한다">
  <defs><marker id="tlv-3-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk" d="M0,1 L10,5 L0,9 z"/></marker><marker id="tlv-3-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-accent" d="M0,1 L10,5 L0,9 z"/></marker></defs>
  <rect class="soft" x="0" y="0" width="240" height="196" rx="4"/>
  <text class="t" x="16" y="24">GPU 0 프로세스</text>
  <text class="l" x="16" y="41">rank 0 · cuda:0</text>
  <rect class="box" x="16" y="54" width="208" height="50" rx="4"/>
  <text class="t" x="30" y="76">환경 256개</text>
  <text class="s" x="30" y="93">24스텝씩 전이 6,144건 수집</text>
  <path class="wire" d="M120 104 V130" marker-end="url(#tlv-3-arrow)"/>
  <rect class="accent" x="16" y="132" width="208" height="50" rx="4"/>
  <text class="t" x="30" y="154">PPO 업데이트</text>
  <text class="s" x="30" y="171">정책 사본의 그래디언트 계산</text>
  <rect class="soft" x="390" y="0" width="240" height="196" rx="4"/>
  <text class="t" x="406" y="24">GPU 1 프로세스</text>
  <text class="l" x="406" y="41">rank 1 · cuda:1</text>
  <rect class="box" x="406" y="54" width="208" height="50" rx="4"/>
  <text class="t" x="420" y="76">환경 256개</text>
  <text class="s" x="420" y="93">24스텝씩 전이 6,144건 수집</text>
  <path class="wire" d="M510 104 V130" marker-end="url(#tlv-3-arrow)"/>
  <rect class="accent" x="406" y="132" width="208" height="50" rx="4"/>
  <text class="t" x="420" y="154">PPO 업데이트</text>
  <text class="s" x="420" y="171">정책 사본의 그래디언트 계산</text>
  <path class="wire-accent" d="M228 157 H402" marker-start="url(#tlv-3-arrow-a)" marker-end="url(#tlv-3-arrow-a)"/>
  <text class="s" x="315" y="146" text-anchor="middle">그래디언트 동기화</text>
  <text class="l" x="315" y="176" text-anchor="middle">반복당 12,288건</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 2.</b> 환경과 전이 데이터는 GPU마다 따로 있고 업데이트 단계에서 그래디언트만 맞춘다.</figcaption>
</figure>

여기서 `--env.scene.num-envs`에 지정하는 값은 **GPU 한 장당 환경 수**다. GPU 두 장에서 총 512개 환경을 실행하려면 256으로 설정한다. 이 값에 512를 넣으면 환경이 1,024개가 된다.

### 3.2 제어 스텝과 학습 반복

로봇 한 대를 기준으로 한 스텝은 20ms다. 매 스텝마다 정책에는 관절의 각도와 속도, 직전 행동, 현재 명령 등을 포함한 관측값 65개가 들어간다. 정책이 출력한 행동 값 15개에 각각 정해진 배율을 곱하고 기본 자세의 관절 각도를 더하면 관절별 목표 각도가 나온다.

MuJoCo는 이 명령을 적용한 뒤 5ms 간격으로 물리 계산을 네 번 한다. 그동안 몸통이 얼마나 이동했는지, 발이 바닥에서 미끄러졌는지에 따라 보상이 달라진다. 한 스텝에서 선택한 행동과 그 전후의 상태, 보상 등을 묶은 기록 한 건을 전이(transition)라고 한다.

이번에는 환경마다 24스텝씩 데이터를 모았다. 로봇 한 대로 보면 0.48초 분량이지만 512대의 기록을 합치면 12,288건이다.

PPO는 이 기록을 이용해 어떤 상태에서 선택한 행동이 예상보다 좋은 결과를 냈는지 계산한다. 비슷한 상태에서 그런 행동을 선택할 확률을 높이되 한 번에 정책이 너무 크게 바뀌지 않도록 조정한다. 여기까지가 로그에 찍히는 학습 1회다.

```text
전체 전이 수 = GPU 수 × GPU당 환경 수 × 환경당 스텝 수 × 반복 횟수
2장 × 256개 × 24스텝 × 20회 = 245,760건
```

### 3.3 PPO 학습 설정

평지에서 주어진 속도를 따라 걷는 태스크는 `Mjlab-Velocity-Flat-MicroDuck`이다. 아래 코드의 `train()`에 GPU 번호 목록, GPU당 환경 수, 반복 횟수, 실행 이름, 체크포인트 저장 주기를 순서대로 넘긴다. 시드는 42로 고정했다.

`smoke_single`과 `smoke_dual`은 GPU 한 장과 두 장에서 각각 학습이 시작되고 체크포인트가 남는지 확인하는 용도다. 두 번씩만 반복했다. 이후 환경 수를 GPU당 256개로 늘려 `probe_single`과 `probe_dual`을 20회씩 실행했다. 아래에서 비교하는 학습 지표는 이 두 실행의 로그에서 가져왔다.

<details class="mdk-code" markdown="1">
<summary>학습 실행 함수</summary>

```python
import uuid, signal

def train(gpus, envs, iters, label, save_interval, seed=42):
    tag = label + "_" + uuid.uuid4().hex[:8]
    path = OUT / (tag + ".log")
    args = [UV, "run", "--locked", "train", TASK,
            "--gpu-ids", str(gpus),
            "--env.scene.num-envs", str(envs),
            "--agent.num-steps-per-env", "24",
            "--agent.max-iterations", str(iters),
            "--agent.save-interval", str(save_interval),
            "--agent.seed", str(seed),
            "--agent.logger", "tensorboard",
            "--agent.run-name", tag]
    start = time.monotonic()
    gpu_log = OUT / (tag + "_gpu.csv")
    with path.open("w") as f, gpu_log.open("w") as g:
        # GPU별 사용률과 VRAM을 2초 간격으로 기록
        monitor = subprocess.Popen(
            ["nvidia-smi", "--query-gpu=timestamp,index,memory.used,utilization.gpu",
             "--format=csv", "-l", "2"], stdout=g, stderr=subprocess.STDOUT)
        proc = subprocess.Popen(args, cwd=REPO, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True, bufsize=1,
                                start_new_session=True)
        try:
            for line in proc.stdout:
                print(line, end="")
                f.write(line)
                f.flush()
            rc = proc.wait()
        except KeyboardInterrupt:
            os.killpg(proc.pid, signal.SIGTERM)
            proc.wait()
            raise
        finally:
            monitor.terminate()
            monitor.wait()
    if rc:
        raise RuntimeError(f"학습 실패 ({rc}). 로그를 확인: {path}")
    dirs = sorted((REPO / "logs/rsl_rl").glob(f"*/*_{tag}"))
    assert len(dirs) == 1, f"해당 실행 폴더를 찾지 못함: {dirs}"
    result = {"name": tag, "gpu_ids": gpus, "envs_per_gpu": envs,
              "iterations": iters, "seed": seed,
              "seconds": round(time.monotonic() - start, 2),
              "nominal_transitions": len(gpus) * envs * 24 * iters,
              "run_dir": str(dirs[0])}
    (OUT / f"{tag}.json").write_text(json.dumps(result, indent=2))
    return dirs[0], result
```

</details>

```python
single_dir, single = train([0], 64, 2, "smoke_single", 1)
dual_dir, dual = train([0, 1], 64, 2, "smoke_dual", 1)
single_probe_dir, single_probe = train([0], 256, 20, "probe_single", 10)
probe_dir, probe_run = train([0, 1], 256, 20, "probe_dual", 10)
```

<figure class="tlv tlv-shot">
<img src="/assets/images/microduck-kaggle/run-success.jpg" alt="Kaggle 로그 화면. 476.5초에 성공, Accelerator GPU T4 x2, Output 8.43GB">
<figcaption class="tlv-cap"><b>그림 3.</b> 패키지 설치부터 네 번의 학습과 ONNX 변환까지 476.5초가 걸렸다.</figcaption>
</figure>

---

## 4. 학습 결과

### 4.1 GPU 수에 따른 처리량

GPU당 환경 수를 256개로 고정했기 때문에 두 장을 쓸 때는 한 번에 모으는 데이터도 두 배가 된다. 20회 동안 수집한 전이는 한 장일 때 122,880건이고 두 장일 때 245,760건이다. 전체 환경 수를 늘려 학습할 계획이라 같은 시간에 얼마나 많은 전이를 처리할 수 있는지 비교했다.

| 측정 항목 | GPU 1장 | GPU 2장 | 배율 |
|---|--:|--:|--:|
| 전체 실행 시간 | 55.16초 | 87.24초 | 1.58 |
| 전체 실행 시간 기준 전이/초 | 2,228 | 2,817 | 1.26 |
| 마지막 15회 평균 반복 시간 | 1.540초 | 1.623초 | 1.05 |
| 마지막 15회 기준 전이/초 | 3,990 | 7,573 | 1.90 |

마지막 15회의 평균 반복 시간을 보면 GPU 한 장은 1.540초, 두 장은 1.623초다. 두 장을 쓰면 1.623초 동안 전이 12,288건을 처리한다. 초당 처리량은 약 7,573건으로 한 장을 쓸 때의 1.90배다.

한편 두 장을 사용할 때는 학습 전에 두 프로세스를 띄우고 연결하는 데 약 29초가 걸렸다. 이번처럼 짧게 실행하면 준비 시간의 비중이 크다. 실행 시작부터 종료까지 포함해 계산한 처리량은 1.26배였다.

### 4.2 평균 보상과 에피소드 길이

한 환경에서 로봇이 움직이기 시작해 넘어지거나 제한 시간에 도달할 때까지를 에피소드라고 한다. 이 태스크에서는 최대 1,000스텝으로 제어 주기 20ms를 곱하면 20초다.

학습 1회에 24스텝을 수집한다고 해서 24스텝마다 로봇을 초기 자세로 되돌리지는 않는다. 예를 들어 학습을 시작하고 37스텝 만에 처음 넘어진 로봇은 첫 번째 반복에서 24스텝을 진행하고 다음 반복에서 13스텝을 더 진행한 셈이다. 같은 환경에서 남은 11스텝은 새 에피소드에 속한다.

<figure class="tlv">
<div class="tlv-legend"><span style="--sw:var(--tlv-mute)">GPU 1장</span><span style="--sw:var(--tlv-accent)">GPU 2장</span></div>
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 362" role="img" aria-label="20회 동안 평균 보상은 0.6대로 올랐지만 평균 에피소드 길이는 두 번째 반복 이후 37스텝 안팎에 머물렀다">
  <text class="t" x="0" y="10">평균 보상</text>
  <path class="grid" d="M44 130.7 H544"/><text class="l" x="36" y="134.7" text-anchor="end">0</text>
  <path class="grid" d="M44 104.0 H544"/><text class="l" x="36" y="108.0" text-anchor="end">0.2</text>
  <path class="grid" d="M44 77.3 H544"/><text class="l" x="36" y="81.3" text-anchor="end">0.4</text>
  <path class="grid" d="M44 50.7 H544"/><text class="l" x="36" y="54.7" text-anchor="end">0.6</text>
  <path class="grid" d="M44 24.0 H544"/><text class="l" x="36" y="28.0" text-anchor="end">0.8</text>
  <path class="ln-mute" d="M44.0 134.7 L70.3 120.0 L96.6 126.7 L122.9 113.3 L149.3 112.0 L175.6 100.0 L201.9 106.7 L228.2 100.0 L254.5 97.3 L280.8 88.0 L307.2 93.3 L333.5 73.3 L359.8 76.0 L386.1 64.0 L412.4 56.0 L438.7 65.3 L465.1 58.7 L491.4 64.0 L517.7 64.0 L544.0 48.0"/>
  <circle class="dot-mute" cx="544.0" cy="48.0" r="5"/>
  <text class="s" x="555.0" y="57.2">1장 0.62</text>
  <path class="ln" d="M44.0 133.3 L70.3 118.7 L96.6 113.3 L122.9 113.3 L149.3 106.7 L175.6 102.7 L201.9 94.7 L228.2 90.7 L254.5 88.0 L280.8 82.7 L307.2 74.7 L333.5 76.0 L359.8 56.0 L386.1 56.0 L412.4 58.7 L438.7 54.7 L465.1 40.0 L491.4 46.7 L517.7 26.7 L544.0 41.3"/>
  <circle class="dot" cx="544.0" cy="41.3" r="5"/>
  <text class="s" x="555.0" y="40.2">2장 0.67</text>
  <rect class="hit" x="31.0" y="24" width="26" height="120"><title>반복 0 · 1장 -0.03 · 2장 -0.02</title></rect>
  <rect class="hit" x="57.3" y="24" width="26" height="120"><title>반복 1 · 1장 0.08 · 2장 0.09</title></rect>
  <rect class="hit" x="83.6" y="24" width="26" height="120"><title>반복 2 · 1장 0.03 · 2장 0.13</title></rect>
  <rect class="hit" x="109.9" y="24" width="26" height="120"><title>반복 3 · 1장 0.13 · 2장 0.13</title></rect>
  <rect class="hit" x="136.3" y="24" width="26" height="120"><title>반복 4 · 1장 0.14 · 2장 0.18</title></rect>
  <rect class="hit" x="162.6" y="24" width="26" height="120"><title>반복 5 · 1장 0.23 · 2장 0.21</title></rect>
  <rect class="hit" x="188.9" y="24" width="26" height="120"><title>반복 6 · 1장 0.18 · 2장 0.27</title></rect>
  <rect class="hit" x="215.2" y="24" width="26" height="120"><title>반복 7 · 1장 0.23 · 2장 0.30</title></rect>
  <rect class="hit" x="241.5" y="24" width="26" height="120"><title>반복 8 · 1장 0.25 · 2장 0.32</title></rect>
  <rect class="hit" x="267.8" y="24" width="26" height="120"><title>반복 9 · 1장 0.32 · 2장 0.36</title></rect>
  <rect class="hit" x="294.2" y="24" width="26" height="120"><title>반복 10 · 1장 0.28 · 2장 0.42</title></rect>
  <rect class="hit" x="320.5" y="24" width="26" height="120"><title>반복 11 · 1장 0.43 · 2장 0.41</title></rect>
  <rect class="hit" x="346.8" y="24" width="26" height="120"><title>반복 12 · 1장 0.41 · 2장 0.56</title></rect>
  <rect class="hit" x="373.1" y="24" width="26" height="120"><title>반복 13 · 1장 0.50 · 2장 0.56</title></rect>
  <rect class="hit" x="399.4" y="24" width="26" height="120"><title>반복 14 · 1장 0.56 · 2장 0.54</title></rect>
  <rect class="hit" x="425.7" y="24" width="26" height="120"><title>반복 15 · 1장 0.49 · 2장 0.57</title></rect>
  <rect class="hit" x="452.1" y="24" width="26" height="120"><title>반복 16 · 1장 0.54 · 2장 0.68</title></rect>
  <rect class="hit" x="478.4" y="24" width="26" height="120"><title>반복 17 · 1장 0.50 · 2장 0.63</title></rect>
  <rect class="hit" x="504.7" y="24" width="26" height="120"><title>반복 18 · 1장 0.50 · 2장 0.78</title></rect>
  <rect class="hit" x="531.0" y="24" width="26" height="120"><title>반복 19 · 1장 0.62 · 2장 0.67</title></rect>
  <text class="t" x="0" y="188">평균 에피소드 길이(스텝)</text>
  <path class="grid" d="M44 322.0 H544"/><text class="l" x="36" y="326.0" text-anchor="end">0</text>
  <path class="grid" d="M44 298.0 H544"/><text class="l" x="36" y="302.0" text-anchor="end">10</text>
  <path class="grid" d="M44 274.0 H544"/><text class="l" x="36" y="278.0" text-anchor="end">20</text>
  <path class="grid" d="M44 250.0 H544"/><text class="l" x="36" y="254.0" text-anchor="end">30</text>
  <path class="grid" d="M44 226.0 H544"/><text class="l" x="36" y="230.0" text-anchor="end">40</text>
  <path class="grid" d="M44 202.0 H544"/><text class="l" x="36" y="206.0" text-anchor="end">50</text>
  <path class="ln-mute" d="M44.0 271.5 L70.3 233.1 L96.6 242.7 L122.9 244.5 L149.3 241.1 L175.6 236.3 L201.9 244.5 L228.2 239.6 L254.5 238.0 L280.8 237.8 L307.2 239.7 L333.5 235.9 L359.8 236.7 L386.1 236.1 L412.4 232.3 L438.7 235.7 L465.1 232.9 L491.4 234.0 L517.7 236.3 L544.0 231.7"/>
  <circle class="dot-mute" cx="544.0" cy="231.7" r="5"/>
  <text class="s" x="555.0" y="228.4">1장 37.64</text>
  <path class="ln" d="M44.0 271.3 L70.3 233.1 L96.6 239.5 L122.9 240.5 L149.3 241.2 L175.6 237.6 L201.9 240.6 L228.2 242.0 L254.5 241.6 L280.8 241.4 L307.2 236.7 L333.5 234.5 L359.8 234.4 L386.1 232.4 L412.4 233.0 L438.7 234.8 L465.1 228.2 L491.4 236.9 L517.7 229.7 L544.0 234.1"/>
  <circle class="dot" cx="544.0" cy="234.1" r="5"/>
  <text class="s" x="555.0" y="245.4">2장 36.63</text>
  <rect class="hit" x="31.0" y="202" width="26" height="120"><title>반복 0 · 1장 21.03 · 2장 21.13</title></rect>
  <rect class="hit" x="57.3" y="202" width="26" height="120"><title>반복 1 · 1장 37.04 · 2장 37.05</title></rect>
  <rect class="hit" x="83.6" y="202" width="26" height="120"><title>반복 2 · 1장 33.05 · 2장 34.37</title></rect>
  <rect class="hit" x="109.9" y="202" width="26" height="120"><title>반복 3 · 1장 32.28 · 2장 33.96</title></rect>
  <rect class="hit" x="136.3" y="202" width="26" height="120"><title>반복 4 · 1장 33.69 · 2장 33.65</title></rect>
  <rect class="hit" x="162.6" y="202" width="26" height="120"><title>반복 5 · 1장 35.72 · 2장 35.17</title></rect>
  <rect class="hit" x="188.9" y="202" width="26" height="120"><title>반복 6 · 1장 32.30 · 2장 33.90</title></rect>
  <rect class="hit" x="215.2" y="202" width="26" height="120"><title>반복 7 · 1장 34.33 · 2장 33.33</title></rect>
  <rect class="hit" x="241.5" y="202" width="26" height="120"><title>반복 8 · 1장 34.98 · 2장 33.50</title></rect>
  <rect class="hit" x="267.8" y="202" width="26" height="120"><title>반복 9 · 1장 35.07 · 2장 33.59</title></rect>
  <rect class="hit" x="294.2" y="202" width="26" height="120"><title>반복 10 · 1장 34.28 · 2장 35.53</title></rect>
  <rect class="hit" x="320.5" y="202" width="26" height="120"><title>반복 11 · 1장 35.89 · 2장 36.46</title></rect>
  <rect class="hit" x="346.8" y="202" width="26" height="120"><title>반복 12 · 1장 35.56 · 2장 36.52</title></rect>
  <rect class="hit" x="373.1" y="202" width="26" height="120"><title>반복 13 · 1장 35.79 · 2장 37.33</title></rect>
  <rect class="hit" x="399.4" y="202" width="26" height="120"><title>반복 14 · 1장 37.39 · 2장 37.09</title></rect>
  <rect class="hit" x="425.7" y="202" width="26" height="120"><title>반복 15 · 1장 35.95 · 2장 36.32</title></rect>
  <rect class="hit" x="452.1" y="202" width="26" height="120"><title>반복 16 · 1장 37.12 · 2장 39.08</title></rect>
  <rect class="hit" x="478.4" y="202" width="26" height="120"><title>반복 17 · 1장 36.68 · 2장 35.44</title></rect>
  <rect class="hit" x="504.7" y="202" width="26" height="120"><title>반복 18 · 1장 35.71 · 2장 38.45</title></rect>
  <rect class="hit" x="531.0" y="202" width="26" height="120"><title>반복 19 · 1장 37.64 · 2장 36.63</title></rect>
  <text class="l" x="44.0" y="342" text-anchor="middle">0</text>
  <text class="l" x="175.6" y="342" text-anchor="middle">5</text>
  <text class="l" x="307.2" y="342" text-anchor="middle">10</text>
  <text class="l" x="438.7" y="342" text-anchor="middle">15</text>
  <text class="l" x="544.0" y="342" text-anchor="middle">19</text>
  <text class="l" x="294" y="359" text-anchor="middle">PPO 반복</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 4.</b> 평균 보상은 전반적으로 올랐지만 에피소드 길이는 두 번째 반복 이후 거의 늘지 않았다.</figcaption>
</figure>

GPU 두 장으로 학습했을 때 평균 보상은 -0.02에서 0.67까지 올랐다. 평균 에피소드 길이는 두 번째 반복에서 37.05스텝이었고 마지막 반복에서는 36.63스텝이었다. 시간으로 환산하면 평균 0.73초 만에 에피소드가 끝났다.

<figure class="tlv tlv-shot">
<div class="tlv-compare">
<div class="tlv-col"><div class="hd"><span class="tlv-chip">GPU 1장</span>마지막 반복 로그</div><img src="/assets/images/microduck-kaggle/iter19-gpu1.jpg" alt="GPU 1장 마지막 반복 로그. Total steps 122880, Steps per second 3990, Mean reward 0.62, Mean episode length 37.64"></div>
<div class="tlv-col"><div class="hd"><span class="tlv-chip is-accent">GPU 2장</span>마지막 반복 로그</div><img src="/assets/images/microduck-kaggle/iter19-gpu2.jpg" alt="GPU 2장 마지막 반복 로그. Total steps 245760, Steps per second 7626, Mean reward 0.67, Mean episode length 36.63"></div>
</div>
<figcaption class="tlv-cap"><b>그림 5.</b> GPU 1장과 2장의 마지막 학습 로그</figcaption>
</figure>

### 4.3 보상 항목과 속도 추종 오차

평균 보상만 보면 걸음걸이가 조금씩 나아지는 것처럼 보인다. 그런데 [이전 글](/dev/microduck-rl-code/)에서 살펴본 평지 보행의 보상 함수에는 17개 항목이 있다. 명령한 속도에 맞춰 움직이는 것 외에도 몸통을 똑바로 세우고 머리를 지정한 자세로 유지하면 보상을 받는다. 관절 명령이 갑자기 바뀌면 감점도 받는다.

GPU 두 장으로 학습한 로그에서 에피소드 길이가 비슷했던 두 번째 반복과 마지막 반복의 `Episode_Reward` 값을 비교했다. 표에는 17개 항목 중 네 가지만 골라 각 항목의 값이 어떻게 변했는지 정리했다.

| 보상 항목 | 2회차 | 20회차 |
|---|---:|---:|
| 이동 속도 추종(`track_linear_velocity`) | 0.0249 | 0.0271 |
| 몸통 자세 유지(`upright`) | 0.0270 | 0.0320 |
| 머리 자세 추종(`head_pose_tracking`) | 0.0568 | 0.0624 |
| 관절 명령 변화에 따른 감점(`action_rate_l2`) | -0.1048 | -0.0948 |

몸통과 머리 자세에 대한 보상은 늘었고 관절 명령 변화에 따른 감점은 줄었다. 로봇이 아직 한 발도 떼지 못하더라도 이런 항목에서 점수가 오를 수 있다.

그래서 속도 명령과 실제 이동 속도가 얼마나 차이 나는지 별도로 확인했다. 평면 이동 속도의 추종 오차(`error_vel_xy`)는 두 번째 반복에서 0.0307이었고 마지막 반복에서는 0.0331이었다. 평균 보상이 오르는 동안 속도 오차가 꾸준히 줄어드는 경향은 보이지 않았다.

<figure class="tlv tlv-shot">
<img src="/assets/images/microduck-kaggle/learning-curves.jpg" alt="Kaggle Output 화면. 2장 실행의 error_vel_xy와 error_vel_yaw 그래프, 오른쪽에 microduck_results 폴더의 파일 목록">
<figcaption class="tlv-cap"><b>그림 6.</b> TensorBoard에 기록한 평면 이동 속도와 회전 속도의 추종 오차</figcaption>
</figure>

---

## 5. 체크포인트와 ONNX 변환

학습을 이어서 하려면 모델의 가중치와 함께 몇 회까지 학습했는지, 가중치를 갱신하던 옵티마이저의 상태는 어땠는지도 필요하다. 학습 중 저장하는 `model_N.pt` 체크포인트에 이 정보가 들어 있다.

시뮬레이터에서 이미 학습한 로봇을 움직일 때는 관측값으로 다음 행동을 계산하는 부분만 있으면 된다. 이 역할을 하는 신경망을 Actor라고 한다. `scripts/export.py`는 학습할 때 쓰던 입력 정규화 과정과 Actor를 함께 ONNX로 변환한다.

GPU 두 장으로 학습한 `probe_dual`의 마지막 체크포인트를 사용했다. 반복 번호를 0부터 세기 때문에 20회 학습한 파일 이름은 `model_19.pt`다.

```python
ckpts = sorted(probe_dir.glob("model_*.pt"),
               key=lambda p: int(re.fullmatch(r"model_(\d+)\.pt", p.name).group(1)))
assert ckpts, "체크포인트가 생성되지 않았습니다."
checkpoint = ckpts[-1]
onnx = OUT / "walking.onnx"
run([UV, "run", "--locked", "python", "scripts/export.py", TASK,
     "--checkpoint-file", checkpoint, "--onnx-file", onnx,
     "--num-envs", "1", "--device", "cuda:0"], cwd=REPO)
```

ONNX Runtime에서 CPU로 모델을 불러온 뒤 0으로 채운 관측값 한 건을 넣었다. 아래 `[1, 65]`의 1은 로봇 수이고 65는 로봇 한 대의 관측값 개수다. 출력은 관절 15개에 해당하는 `[1, 15]`이고 NaN이나 무한대가 없는지 확인했다.

```text
Written /kaggle/working/microduck_results/walking.onnx
input obs [1, 65] output actions [1, 15]
```

Kaggle Output 8.43GB에는 저장소와 가상환경이 포함돼 있다. 학습 결과만 따로 압축하니 19.78MB였다.

<figure class="tlv tlv-shot">
<img src="/assets/images/microduck-kaggle/results-zip.jpg" alt="Kaggle Output 화면에 표시된 microduck_results.zip 19.78MB">
<figcaption class="tlv-cap"><b>그림 7.</b> 지표, 체크포인트, ONNX, 설정 파일을 묶은 결과 파일은 19.78MB다.</figcaption>
</figure>

---

## 6. MuJoCo 시뮬레이션

### 6.1 평가 환경

학습용 Notebook의 Output을 평가용 Notebook의 입력으로 연결하고 Accelerator는 `None`으로 설정했다. 이때 불러온 `walking.onnx`의 메타데이터에는 변환에 사용한 체크포인트의 SHA256 해시가 남아 있다. GPU 한 장과 두 장에서 학습한 모델이 섞이지 않도록 `probe_dual`의 마지막 체크포인트와 해시가 일치하는지 확인했다.

<figure class="tlv tlv-shot is-narrow">
<img src="/assets/images/microduck-kaggle/cpu-session.jpg" alt="CPU 평가 Notebook의 Session options에서 Accelerator가 None으로 설정된 화면">
<figcaption class="tlv-cap"><b>그림 8.</b> CPU 시뮬레이션을 위한 세션 설정</figcaption>
</figure>

저장소의 `infer_policy.py`를 이용해 관절을 50Hz로 제어했다. 처음에는 제자리에서 균형을 잡는지 보고 전진 명령을 6초 동안 유지한 뒤 다시 정지 명령을 줬다. 시뮬레이션 시간으로 10초 동안 총 500스텝이다.

| 구간 | 명령 속도 | 확인할 동작 |
|---|---|---|
| 0~2초 | 0m/s | 초기 자세에서 균형 유지 |
| 2~8초 | 0.2m/s | 두 발을 번갈아 디디며 전진 |
| 8~10초 | 0m/s | 이동을 멈추고 자세 유지 |

학습 로그에는 여러 로봇의 평균값이 남는다. 어느 시점에 몸이 기울기 시작했는지 알려면 한 대의 움직임을 시간순으로 봐야 한다. 평가할 때는 관측값 65개와 행동 값 15개, 몸통의 위치와 속도, 기울기 등을 20ms마다 CSV 한 행에 저장했다. 몸통 기울기가 처음 70도 이상이 된 시각을 따로 기록하고 넘어진 뒤에도 10초까지 시뮬레이션을 계속했다.

### 6.2 전진 속도와 몸통 기울기

<figure class="tlv tlv-shot" id="rollout">
<video src="/assets/images/microduck-kaggle/rollout-20iter.mp4" poster="/assets/images/microduck-kaggle/rollout-20iter-poster.jpg" width="640" height="480" controls muted playsinline preload="metadata" aria-label="20회 학습한 정책으로 움직인 MicroDuck. 제자리에 서서 조금씩 기울다가 8.1초에 앞으로 넘어진다"></video>
<div class="mdk-frames">
<div><img loading="lazy" src="/assets/images/microduck-kaggle/rollout-2s.png" alt="전진 명령을 시작하는 2초 시점에 양발을 바닥에 딛고 있는 MicroDuck">2초</div>
<div><img loading="lazy" src="/assets/images/microduck-kaggle/rollout-7s.png" alt="7초에 발을 떼지 못한 채 몸이 앞으로 기운 MicroDuck">7초</div>
<div><img loading="lazy" src="/assets/images/microduck-kaggle/rollout-8.12s.png" alt="8.12초에 앞으로 넘어져 머리가 바닥에 닿은 MicroDuck">8.12초</div>
</div>
<figcaption class="tlv-cap"><b>그림 9.</b> 20회 학습한 정책으로 실행한 MuJoCo 시뮬레이션. 전진 명령을 준 뒤에도 발은 제자리에 있고 몸통이 앞으로 기울었다.</figcaption>
</figure>

영상은 초당 25프레임으로 저장했다. 8.12초 사진은 몸통 기울기가 처음 70도 이상이 된 8.10초 직후의 프레임이다. 아래 그래프에는 500스텝 중 50스텝마다 로그에 출력한 값을 표시했다.

<figure class="tlv">
<div class="tlv-scroll tlv-tilt">
<svg class="tlv-svg" viewBox="0 -9 630 242" role="img" aria-label="기울기가 2초의 6.6도에서 7초의 11.8도로 천천히 커지다가 8초 이후 79도까지 급격히 커진다">
  <text class="t" x="0" y="12">몸통 기울기(도)</text>
  <rect class="accent" x="154" y="28" width="342" height="150" style="stroke:none"/><text class="s" x="203" y="46">전진 명령 0.2m/s</text>
  <path class="grid" d="M40 178.0 H610"/><text class="l" x="32" y="182.0" text-anchor="end">0</text>
  <path class="grid" d="M40 128.0 H610"/><text class="l" x="32" y="132.0" text-anchor="end">30</text>
  <path class="grid" d="M40 78.0 H610"/><text class="l" x="32" y="82.0" text-anchor="end">60</text>
  <path class="grid" d="M40 28.0 H610"/><text class="l" x="32" y="32.0" text-anchor="end">90</text>
  <text class="l" x="40" y="196" text-anchor="middle">0</text>
  <text class="l" x="154" y="196" text-anchor="middle">2</text>
  <text class="l" x="268" y="196" text-anchor="middle">4</text>
  <text class="l" x="382" y="196" text-anchor="middle">6</text>
  <text class="l" x="496" y="196" text-anchor="middle">8</text>
  <text class="l" x="610" y="196" text-anchor="middle">10</text>
  <path class="wire dash" d="M40 61.3 H610"/><text class="s" x="48" y="55.3">넘어짐 기준 70도</text>
  <path class="ln" d="M97.0 167.5 L154.0 167.1 L211.0 160.9 L268.0 159.9 L325.0 159.3 L382.0 158.8 L439.0 158.3 L496.0 102.9 L553.0 46.5 L610.0 46.3"/>
  <circle class="dot" cx="97.0" cy="167.5" r="5"><title>1초 · 기울기 6.3도 · 전진 속도 0.0cm/s</title></circle>
  <circle class="dot" cx="154.0" cy="167.1" r="5"><title>2초 · 기울기 6.6도 · 전진 속도 0.1cm/s</title></circle>
  <circle class="dot" cx="211.0" cy="160.9" r="5"><title>3초 · 기울기 10.3도 · 전진 속도 -0.7cm/s</title></circle>
  <circle class="dot" cx="268.0" cy="159.9" r="5"><title>4초 · 기울기 10.9도 · 전진 속도 0.1cm/s</title></circle>
  <circle class="dot" cx="325.0" cy="159.3" r="5"><title>5초 · 기울기 11.2도 · 전진 속도 0.1cm/s</title></circle>
  <circle class="dot" cx="382.0" cy="158.8" r="5"><title>6초 · 기울기 11.5도 · 전진 속도 0.1cm/s</title></circle>
  <circle class="dot" cx="439.0" cy="158.3" r="5"><title>7초 · 기울기 11.8도 · 전진 속도 0.1cm/s</title></circle>
  <circle class="dot" cx="496.0" cy="102.9" r="5"><title>8초 · 기울기 45.1도 · 전진 속도 53.1cm/s</title></circle>
  <circle class="dot" cx="553.0" cy="46.5" r="5"><title>9초 · 기울기 78.9도 · 전진 속도 0.0cm/s</title></circle>
  <circle class="dot" cx="610.0" cy="46.3" r="5"><title>10초 · 기울기 79.0도 · 전진 속도 -0.0cm/s</title></circle>
  <text class="s" x="154.0" y="155.1" text-anchor="middle">6.6</text>
  <text class="s" x="435.0" y="146.3" text-anchor="middle">11.8</text>
  <text class="s" x="462.0" y="106.9" text-anchor="middle">45.1</text>
  <text class="s" x="604.0" y="34.3" text-anchor="middle">79.0</text>
  <text class="l" x="325" y="224" text-anchor="middle">시뮬레이션 시간(초)</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 10.</b> 7초에 11.8도였던 몸통 기울기가 8초에 45.1도까지 커졌다. 점은 1초 간격으로 남긴 로그 값이다.</figcaption>
</figure>

| 측정 항목 | 결과 | 비교 기준 |
|---|--:|---|
| 전진 구간의 X축 변위 | 8.2cm | 명령대로 직진하면 1.2m |
| 몸통 기준 평균 전진 속도 | 1.4cm/s | 명령 속도 20cm/s |
| 기울기가 처음 70도 이상이 된 시각 | 8.10초 | 정지 명령으로 바뀐 직후 |
| 최대 기울기 | 79.0도 | |

0.2m/s로 6초 동안 직진하면 1.2m를 이동한다. 시뮬레이션에서 전진 명령을 시작한 2초와 끝낸 8초의 몸통 X 좌표를 비교해 보니 8.2cm 차이가 났다. 영상을 보면 발을 떼지 못했는데도 몸통의 위치는 바뀌었다.

3초부터 7초까지 1초 간격으로 기록한 전진 속도는 절댓값이 모두 1cm/s 미만이었다. 7초에 11.8도였던 몸통 기울기가 8초에 45.1도로 커지면서 전진 속도도 53cm/s로 올라갔다. 넘어짐 기준에 도달한 건 정지 명령으로 바꾼 지 0.1초 뒤지만 몸은 그 전부터 쓰러지고 있었다. 8.2cm에는 이때 몸통이 앞으로 쏠리면서 생긴 변위도 포함돼 있다.

표에서 X축 변위는 바닥에 고정된 좌표계를 기준으로 구했고 전진 속도는 로봇의 몸통을 기준으로 구했다. 몸통이 앞으로 기울면 로봇이 바라보는 방향도 함께 기울기 때문에 두 값의 기준이 달라진다.

### 6.3 학습 중 에피소드 길이와 평가 시간

학습 로그의 평균 에피소드 길이는 0.73초였는데 영상에서는 8초 가까이 서 있었다. 학습할 때는 여러 동작을 시도하도록 정책이 출력한 평균값 주변에서 행동을 무작위로 뽑는다. 평가할 때는 평균값을 그대로 사용하고 처음 2초 동안 정지 명령을 줬다.

또 학습 중에는 각 환경의 종료 조건에 따라 에피소드가 끝난다. 이번 평가에서는 영상과 비교하기 위해 몸통이 70도 이상 기울어진 시각을 넘어짐의 기준으로 삼았다. 여러 환경에서 얻은 에피소드 길이의 평균과 한 번의 시뮬레이션에서 측정한 8.1초를 직접 비교하기는 어렵다.

---

## 7. 보행 재학습과 앞구르기 학습 설정

12월 29일 현재 보행 재학습과 앞구르기 학습은 모두 Kaggle에서 실행 대기 중이다.

### 7.1 환경 수와 반복 횟수

지난 시험에서는 T4 두 장으로 학습이 잘 되는지 확인하려고 전체 환경을 512개로 줄였다. 이번에는 `microduck_rl`의 평지 보행 예제에 맞춰 전체 환경을 4,096개로 늘렸다. GPU 한 장당 2,048개다. 앞구르기도 같은 수의 환경에서 별도로 학습할 예정이다.

| 구분 | 지난 보행 시험 | 보행 재학습 | 앞구르기 |
|---|--:|--:|--:|
| 전체 환경 수 | 512개 | 4,096개 | 4,096개 |
| GPU당 환경 수 | 256개 | 2,048개 | 2,048개 |
| 반복 횟수 | 20회 | 최대 4,000회 | 최대 10,000회 |
| 학습 시간 | 약 34초 | 최대 6시간 | 최대 6시간 |

지난 시험의 34초는 전체 87.24초 중 학습에 쓴 시간이다. 이번에는 최대 반복 횟수에 도달하거나 6시간이 지나면 각 작업을 종료한다.

환경을 8배로 늘려도 한 대가 움직이는 시간은 반복당 24스텝(0.48초)으로 같다. 달라지는 건 한 번에 정책을 업데이트할 때 쓸 수 있는 데이터의 양이다. 512개 환경에서는 전이 12,288건을 수집했는데 4,096개 환경에서는 98,304건을 수집한다. 메모리가 부족하면 한 장당 1,024개씩 총 2,048개로 줄인다.

### 7.2 6시간 기준 예상 반복 횟수

두 작업 모두 먼저 30회씩 시험 학습을 한다. 보행 재학습 Notebook에서는 처음에 GPU에서 실행할 코드를 컴파일하는 시간이 섞일 수 있어 앞의 15회를 빼고 뒤의 15회에서 반복 시간의 중앙값을 구한다. 체크포인트를 ONNX로 변환해 시뮬레이션 영상이 저장되는 것까지 확인한 뒤 본 학습을 시작한다.

아직 4,096개 환경에서 한 번 반복하는 데 걸리는 시간을 측정하지 못했다. 지난 시험처럼 초당 7,573건을 처리한다고 가정하면 한 번에 수집할 데이터가 8배가 됐으므로 반복 시간도 1.62초에서 약 13초로 늘어난다.

```text
반복당 시간 = 98,304건 ÷ 7,573건/초 ≈ 12.98초
학습에 쓸 시간 = 6시간 × 3,600초/시간 × 0.93 = 20,088초
예상 반복 횟수 = 20,088초 ÷ 12.98초 ≈ 1,548회
```

계산식의 0.93은 전체 시간에서 학습 준비와 체크포인트 저장에 쓸 7%를 뺀 비율이다. 아래 표에서는 지난 시험의 1배, 2배, 3배로 처리량을 가정하고 예상 횟수를 100회 단위로 반올림했다.

| 초당 전이 수 | 보행 재학습 | 앞구르기 |
|---|--:|--:|
| 7,573건(1배) | 약 1,500회 | 약 1,500회 |
| 15,146건(2배) | 약 3,100회 | 약 3,100회 |
| 22,719건(3배) | 4,000회(약 4.8시간) | 약 4,600회 |

예를 들어 처리량이 3배가 되면 두 작업 모두 시간상 약 4,600회까지 가능하다. 보행은 최대 반복 횟수를 4,000회로 지정해서 약 4.8시간에 끝난다. 앞구르기는 같은 속도여도 6시간 안에 10,000회를 채우기 어렵다. 몸통과 바닥의 접촉을 계산하는 데 시간이 더 걸리면 실제 반복 횟수는 더 줄어들 수 있다.

### 7.3 체크포인트별 보행 평가

보행은 1,500회 정도만 학습해도 걸음이 나올 수 있어 중간에 저장한 모델도 평가할 계획이다. 250회마다 체크포인트를 저장하고 이 중 250, 500, 1,000, 2,000번과 마지막 체크포인트를 비교한다. 예를 들어 1,500회에서 학습이 끝나면 250, 500, 1,000번과 마지막 모델을 사용한다.

---

## 8. 정리

이번에 20회 학습하는 동안 평균 보상은 0.67까지 올랐지만 MicroDuck은 전진 명령에 맞춰 발을 떼지 못했다. 몸통이 8.2cm 움직인 구간을 영상과 함께 보니 1초 간격 로그에서 전진 속도가 가장 높았던 시점에 이미 앞으로 넘어지고 있었다.

재학습한 모델에도 6초 동안 같은 전진 명령을 줄 예정이다. 어느 시점부터 두 발을 번갈아 딛는지 영상으로 확인하고 초속 20cm에 얼마나 가깝게 움직이는지 로그와 비교해 보려고 한다. 마지막 2초 동안 넘어지지 않고 멈춰 서는지도 함께 확인할 계획이다.

보행과 앞구르기 학습이 끝나면 실제 반복 횟수와 학습 시간, 시뮬레이션 결과를 이 글에 추가하려고 한다.

### 참고 자료

- [microduck_rl 고정 커밋](https://github.com/pollen-robotics/microduck_rl/tree/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf)
- [microduck_rl 추론 스크립트](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/scripts/infer_policy.py)
- [mjlab 1.3.0 분산 학습 문서](https://github.com/mujocolab/mjlab/blob/v1.3.0/docs/source/training/distributed_training.rst)
- [Kaggle Notebooks 문서](https://www.kaggle.com/docs/notebooks)
