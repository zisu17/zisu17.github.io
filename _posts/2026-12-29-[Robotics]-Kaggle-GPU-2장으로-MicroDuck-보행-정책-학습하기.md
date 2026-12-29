---
title: "[Robotics] Kaggle GPU 2장으로 MicroDuck 보행 정책 학습하기"
excerpt: "Kaggle에서 T4 GPU 두 장으로 MicroDuck의 평지 보행 정책을 학습시켰다. 20회 학습한 모델을 ONNX로 변환해 MuJoCo에서 실행하고 전진 명령을 줬을 때의 움직임을 영상과 로그로 살펴봤다."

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
</style>

## 1. MicroDuck에 전진 명령을 줘 봤다

[이전 글](/dev/microduck-rl-code/)에서는 `microduck_rl` 코드를 따라가며 관측값 65개가 보상 계산과 PPO 업데이트에 어떻게 쓰이는지 살펴봤다. 이번에는 같은 코드로 평지 보행 정책을 학습시켜 봤다.

Kaggle에서 T4 GPU 두 장으로 20회만 학습시켰다. 오래 돌리기 전에 체크포인트가 잘 저장되는지, ONNX로 변환한 모델을 MuJoCo에서 실행할 수 있는지부터 확인하고 싶었다.

학습 로그를 보니 평균 보상이 -0.02에서 0.67까지 올랐다. 이 정도면 한 발이라도 뗄 수 있을까 싶어 시뮬레이터에서 6초 동안 초속 20cm로 걸어 보라는 명령을 줬다.

로그에는 몸통이 앞으로 8.2cm 움직였다고 찍혔다. 그런데 [시뮬레이션 영상](#rollout)을 보면 발은 제자리에 있다. 몸이 조금씩 앞으로 기울더니 8.1초에 넘어졌다. 8.2cm가 어디서 나온 건지 알아보려고 영상에 맞춰 몸통의 기울기와 속도를 확인해 봤다.

| 구분 | 학습 | 평가 |
|---|---|---|
| 실행 환경 | Kaggle Linux, CUDA | CPU, MuJoCo |
| 하는 일 | PPO로 정책 가중치 업데이트 | 고정된 정책을 실행하고 관찰 |
| 남는 데이터 | 반복별 집계 지표 | 스텝별 관측값과 행동 |
| 결과물 | 체크포인트(`.pt`), ONNX | CSV, 영상 |

---

## 2. Kaggle 실행 환경 준비

### 2.1 GPU T4 x2 선택

Kaggle Notebook의 Session options에서 Accelerator를 `GPU T4 x2`로 바꿨다. 저장소와 패키지를 내려받으려면 Internet도 켜야 한다. 내 계정에 표시된 GPU 한도는 주 30시간이었다. 계정 인증 상태나 남은 사용 시간에 따라 GPU 항목이 보이지 않을 수 있다.

<figure class="tlv tlv-shot is-narrow">
<img src="/assets/images/microduck-kaggle/accelerator-t4x2.jpg" alt="Kaggle Session options에서 Accelerator가 GPU T4 x2로, Internet이 켜짐으로 설정된 화면">
<figcaption class="tlv-cap"><b>그림 1.</b> Accelerator는 GPU T4 x2, Internet은 켜진 상태로 학습했다.</figcaption>
</figure>

T4 한 장의 메모리는 15,360MiB다. 두 장을 할당받아도 메모리가 하나로 합쳐지지는 않는다. GPU마다 환경과 모델이 따로 올라가므로 메모리 부족 여부도 한 장을 기준으로 판단한다.

### 2.2 GPU 할당 확인

첫 셀에서 `nvidia-smi`로 GPU 수를 확인한다. 두 장이 잡히지 않으면 패키지를 설치하기 전에 실행을 멈추도록 했다.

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

```text
0, Tesla T4, 15360 MiB, 580.178.04
1, Tesla T4, 15360 MiB, 580.178.04
```

### 2.3 커밋과 패키지 버전 고정

실험 당시 Kaggle Notebook의 기본 Python은 3.13이고 `microduck_rl`은 3.12를 썼다. uv로 Python 3.12 가상환경을 따로 만들고 이전 글에서 분석한 커밋으로 고정했다. 나중에 같은 환경을 만들 수 있도록 lock 파일과 커밋 해시도 결과 폴더에 복사해 뒀다.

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

| 패키지 | 버전 |
|---|---|
| PyTorch | 2.9.1 (CUDA 12.8 빌드) |
| mjlab | 1.3.0 |
| RSL RL | 5.0.1 |
| Warp | 1.12.0 |
| MuJoCo / mujoco-warp | 3.10.0 / 3.8.1 |

### 2.4 CUDA 연산 확인

`nvidia-smi`에 GPU가 보여도 CUDA 빌드가 T4 아키텍처나 드라이버와 맞지 않으면 학습 도중에 오류가 난다. 학습을 시작하기 전에 두 GPU에서 각각 PyTorch로 행렬을 곱하고 Warp로 배열을 만들어 봤다.

```python
probe = '''
import torch, warp as wp
print("CUDA build:", torch.version.cuda)
assert torch.cuda.device_count() == 2
for i in range(2):
    d = f"cuda:{i}"
    print(d, torch.cuda.get_device_name(i), torch.cuda.get_device_capability(i))
    x = torch.ones((32, 32), device=d)
    assert (x @ x)[0, 0].item() == 32
wp.init()
for i in range(2):
    a = wp.zeros(16, dtype=wp.float32, device=f"cuda:{i}")
    assert a.numpy().sum() == 0
'''
run([UV, "run", "--locked", "python", "-c", probe], cwd=REPO)
```

```text
CUDA build: 12.8
cuda:0 Tesla T4 (7, 5)
cuda:1 Tesla T4 (7, 5)
```

---

## 3. 학습 실행

### 3.1 GPU별 환경 배치

mjlab은 GPU마다 프로세스를 하나씩 띄우고 각 프로세스에서 같은 수의 환경을 돌린다. 환경은 가상 로봇 한 대가 움직이는 시뮬레이션 단위다. 프로세스는 각자 모은 데이터로 그래디언트를 계산하고 PPO 업데이트 때 이 값을 서로 맞춘다.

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

여기서 `--env.scene.num-envs`에 넣는 값은 **GPU 한 장당 환경 수**다. 환경 하나가 한 스텝 진행할 때 전이(transition) 한 건이 생긴다. GPU당 환경을 256개씩 띄우면 20회 동안 모이는 전이는 아래와 같이 계산할 수 있다.

```text
전체 전이 수 = GPU 수 × GPU당 환경 수 × 환경당 스텝 수 × 반복 횟수
2장 × 256개 × 24스텝 × 20회 = 245,760건
```

GPU 2장에 환경 수를 4,096으로 지정하면 실제로는 8,192개가 돈다. 처음부터 큰 값을 넣지 않고 64개와 256개에서 먼저 확인했다.

### 3.2 실행 함수

GPU 수와 환경 수를 바꿔 가며 네 번 실행할 예정이라 학습 명령을 함수로 묶었다. 실행마다 고유한 이름을 붙이고 표준 출력과 GPU 사용량, 실행 정보를 각각 파일로 남긴다.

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

### 3.3 스모크 테스트와 20회 학습

스모크 테스트에서는 GPU당 환경을 64개씩 띄우고 학습을 2회로 제한했다. GPU 1장과 2장에서 모두 학습이 시작되는 걸 확인한 뒤 환경 수를 256개로 늘려 20회씩 돌렸다.

```python
single_dir, single = train([0], 64, 2, "smoke_single", 1)
dual_dir, dual = train([0, 1], 64, 2, "smoke_dual", 1)
single_probe_dir, single_probe = train([0], 256, 20, "probe_single", 10)
probe_dir, probe_run = train([0, 1], 256, 20, "probe_dual", 10)
```

| 실행 | GPU | GPU당 환경 | 전체 환경 | 반복 | 전체 전이 수 |
|---|--:|--:|--:|--:|--:|
| `smoke_single` | 1장 | 64 | 64 | 2 | 3,072 |
| `smoke_dual` | 2장 | 64 | 128 | 2 | 6,144 |
| `probe_single` | 1장 | 256 | 256 | 20 | 122,880 |
| `probe_dual` | 2장 | 256 | 512 | 20 | 245,760 |

패키지를 설치하고 네 번 학습한 뒤 모델을 변환하기까지 총 476.5초가 걸렸다.

<figure class="tlv tlv-shot">
<img src="/assets/images/microduck-kaggle/run-success.jpg" alt="Kaggle 로그 화면. 476.5초에 성공, Accelerator GPU T4 x2, Output 8.43GB">
<figcaption class="tlv-cap"><b>그림 3.</b> Kaggle Notebook 실행 결과. Output에 8.43GB가 남았다.</figcaption>
</figure>

<figure class="tlv">
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 208" role="img" aria-label="476.5초 중 설치와 사전 점검 135초, 첫 스모크 테스트 108초가 절반을 차지한다">
  <path class="grid" d="M118.0 4 V172"/><text class="l" x="118.0" y="188" text-anchor="middle">0</text>
  <path class="grid" d="M179.9 4 V172"/><text class="l" x="179.9" y="188" text-anchor="middle">60</text>
  <path class="grid" d="M241.8 4 V172"/><text class="l" x="241.8" y="188" text-anchor="middle">120</text>
  <path class="grid" d="M303.6 4 V172"/><text class="l" x="303.6" y="188" text-anchor="middle">180</text>
  <path class="grid" d="M365.5 4 V172"/><text class="l" x="365.5" y="188" text-anchor="middle">240</text>
  <path class="grid" d="M427.4 4 V172"/><text class="l" x="427.4" y="188" text-anchor="middle">300</text>
  <path class="grid" d="M489.2 4 V172"/><text class="l" x="489.2" y="188" text-anchor="middle">360</text>
  <path class="grid" d="M551.1 4 V172"/><text class="l" x="551.1" y="188" text-anchor="middle">420</text>
  <path class="grid" d="M613.0 4 V172"/><text class="l" x="613.0" y="188" text-anchor="middle">480</text>
  <text class="s" x="0" y="22">설치·사전 점검</text><rect class="bar-mute" x="118.0" y="10" width="139.5" height="16" rx="2"><title>설치·사전 점검 135.2초</title></rect><text class="s" x="263.5" y="22">135.2초</text>
  <text class="s" x="0" y="49">smoke_single</text><rect class="bar" x="257.5" y="37" width="111.7" height="16" rx="2"><title>smoke_single 108.3초 (컴파일 80.5초 포함)</title></rect><text class="s" x="375.1" y="49">108.3초 (컴파일 80.5초 포함)</text>
  <text class="s" x="0" y="76">smoke_dual</text><rect class="bar" x="368.9" y="64" width="61.0" height="16" rx="2"><title>smoke_dual 59.2초</title></rect><text class="s" x="436.0" y="76">59.2초</text>
  <text class="s" x="0" y="103">probe_single</text><rect class="bar" x="430.2" y="91" width="56.9" height="16" rx="2"><title>probe_single 55.2초</title></rect><text class="s" x="493.1" y="103">55.2초</text>
  <text class="s" x="0" y="130">probe_dual</text><rect class="bar" x="487.0" y="118" width="90.0" height="16" rx="2"><title>probe_dual 87.2초</title></rect><text class="s" x="481.0" y="130" text-anchor="end">87.2초</text>
  <text class="s" x="0" y="157">지표·ONNX·압축</text><rect class="bar-mute" x="577.0" y="145" width="32.4" height="16" rx="2"><title>지표·ONNX·압축 31.4초</title></rect><text class="s" x="571.0" y="157" text-anchor="end">31.4초</text>
  <text class="l" x="365" y="205" text-anchor="middle">Notebook 시작 후 경과 시간(초)</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 4.</b> 설치·사전 점검과 첫 스모크 테스트가 전체 시간의 절반을 차지했다.</figcaption>
</figure>

두 번만 돌린 `smoke_single`이 20회를 돌린 `probe_single`보다 오히려 두 배 가까이 오래 걸렸다. Warp는 GPU에서 실행할 코드를 처음 쓸 때 컴파일하고 이후에는 캐시를 불러온다. 로그에서 모듈 42개를 불러오는 데 걸린 시간을 더해 보니 첫 실행에서만 80.5초가 걸렸다. 나머지 세 번은 각각 0.2초였다. 이 차이가 워낙 커서 처리량을 비교할 때는 두 스모크 테스트를 뺐다.

---

## 4. GPU 수에 따른 학습 처리량

환경을 더 띄우면 같은 시간에 얼마나 많은 전이를 모을 수 있을까? GPU 한 장당 환경을 256개로 고정하고 초당 처리량을 비교했다. 20회 동안 한 장은 122,880건을 처리했고 두 장은 245,760건을 처리했다.

| 측정 항목 | GPU 1장 | GPU 2장 | 배율 |
|---|--:|--:|--:|
| 전체 실행 시간 | 55.16초 | 87.24초 | 1.58 |
| 전체 실행 시간 기준 전이/초 | 2,228 | 2,817 | 1.26 |
| 마지막 15회 평균 반복 시간 | 1.540초 | 1.623초 | 1.05 |
| 마지막 15회 기준 전이/초 | 3,990 | 7,573 | 1.90 |

마지막 15회만 보면 한 번에 걸린 시간은 1.540초와 1.623초로 비슷했다. 두 장을 쓰면 그 사이에 두 배의 전이를 모으므로 초당 처리량은 **1.90배**였다. 프로세스를 띄우고 종료하기까지 걸린 전체 시간으로 계산하면 **1.26배**였다.

<figure class="tlv">
<div class="tlv-legend"><span>학습 반복 20회</span><span style="--sw:var(--tlv-line-2)">반복 외(준비, 저장, 종료)</span></div>
<div class="tlv-scroll" style="--tlv-min:560px">
<svg class="tlv-svg" viewBox="0 0 630 88" role="img" aria-label="반복 20회는 두 실행이 비슷하고 반복 외 시간은 GPU 2장이 30초 더 길다">
  <text class="t" x="0" y="28">GPU 1장</text><rect class="bar" x="70" y="8" width="178.1" height="30" rx="2"/><text class="s" x="80" y="27">32.2초</text><rect class="bar-mute" x="250.1" y="8" width="126.3" height="30" rx="2"/><text class="s" x="260.1" y="27">22.9초</text><text class="s" x="384.4" y="27">55.2초</text>
  <text class="t" x="0" y="74">GPU 2장</text><rect class="bar" x="70" y="54" width="187.7" height="30" rx="2"/><text class="s" x="80" y="73">34.0초</text><rect class="bar-mute" x="259.7" y="54" width="295.0" height="30" rx="2"/><text class="s" x="269.7" y="73">53.3초</text><text class="s" x="562.7" y="73">87.2초</text>
</svg>
</div>
<figcaption class="tlv-cap"><b>그림 5.</b> GPU 두 장을 썼을 때 준비와 저장, 종료에 30.4초가 더 걸렸다.</figcaption>
</figure>

GPU를 두 장 쓰면 실행기가 GPU별로 프로세스를 띄우고 두 프로세스를 연결한다. 로그를 보니 실행기가 뜬 뒤 학습을 시작하기까지 약 29초가 걸렸다. 이번처럼 20회만 돌리면 준비에 쓰는 시간이 학습에 쓴 34초와 비슷하다.

---

## 5. 평균 보상과 에피소드 길이

MicroDuck이 얼마나 오래 버티는지도 궁금했다. Kaggle 실행 화면에 남은 로그에서 두 실행의 반복별 평균 보상과 평균 에피소드 길이를 뽑아 그래프로 그려봤다. 에피소드는 로봇이 움직이기 시작해 넘어지거나 제한 시간이 끝날 때까지의 구간이다.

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
<figcaption class="tlv-cap"><b>그림 6.</b> 평균 보상은 전반적으로 올랐지만 에피소드 길이는 두 번째 반복 이후 거의 늘지 않았다.</figcaption>
</figure>

평균 보상은 두 실행 모두 0 근처에서 시작해 0.6대까지 올랐다. GPU 두 장을 썼을 때 조금 더 높았다. 다만 두 장으로 모은 전이가 두 배나 되고 시드 하나로 한 번씩만 돌려서 이 차이를 GPU 수의 효과로 보기는 어렵다.

에피소드 길이는 두 번째 반복에서 37스텝까지 늘어난 뒤 줄곧 32~39스텝 사이에 머물렀다. 이 태스크는 한 에피소드가 최대 1,000스텝까지 이어질 수 있다. 그런데 마지막 반복의 평균은 각각 37.64스텝과 36.63스텝이었다. 제어 주기 20ms를 곱하면 **0.75초와 0.73초**다. 평균 보상은 올랐는데 여전히 한 에피소드가 평균 1초도 안 됐다.

<figure class="tlv tlv-shot">
<div class="tlv-compare">
<div class="tlv-col"><div class="hd"><span class="tlv-chip">GPU 1장</span>마지막 반복 로그</div><img src="/assets/images/microduck-kaggle/iter19-gpu1.jpg" alt="GPU 1장 마지막 반복 로그. Total steps 122880, Steps per second 3990, Mean reward 0.62, Mean episode length 37.64"></div>
<div class="tlv-col"><div class="hd"><span class="tlv-chip is-accent">GPU 2장</span>마지막 반복 로그</div><img src="/assets/images/microduck-kaggle/iter19-gpu2.jpg" alt="GPU 2장 마지막 반복 로그. Total steps 245760, Steps per second 7626, Mean reward 0.67, Mean episode length 36.63"></div>
</div>
<figcaption class="tlv-cap"><b>그림 7.</b> 마지막 반복의 평균 보상은 0.62와 0.67, 평균 에피소드 길이는 37.64스텝과 36.63스텝으로 기록됐다.</figcaption>
</figure>

속도 추종 오차도 줄지 않았다. 2장 실행의 `error_vel_xy`는 두 번째 반복에서 0.0307, 마지막 반복에서 0.0331이었다. Notebook이 TensorBoard 이벤트에서 뽑아 그린 그래프에서도 같은 흐름이 보인다.

<figure class="tlv tlv-shot">
<img src="/assets/images/microduck-kaggle/learning-curves.jpg" alt="Kaggle Output 화면. 2장 실행의 error_vel_xy와 error_vel_yaw 그래프, 오른쪽에 microduck_results 폴더의 파일 목록">
<figcaption class="tlv-cap"><b>그림 8.</b> 2장 실행의 속도 추종 오차는 두 번째 반복 이후 뚜렷하게 줄지 않았다. 오른쪽은 결과 폴더의 파일 목록이다.</figcaption>
</figure>

마지막 반복의 `fell_over` 값은 각각 6.75와 7.08이었다. 집계할 때 어떤 값으로 나누는지 확인하지 못해 넘어짐 횟수나 실패율로 해석하지 않았다. 수치 오류를 나타내는 `nan_state`는 네 번의 학습을 합쳐 44회 내내 0이었다.

---

## 6. 체크포인트를 ONNX로 변환하기

학습이 끝나면 실행 폴더에 `model_N.pt` 체크포인트가 남는다. 두 장으로 학습한 `probe_dual`에서 마지막 체크포인트인 `model_19.pt`를 골라 ONNX로 변환했다. 이 저장소의 변환 코드는 학습 때 쓴 관측값 정규화까지 모델에 포함한다.

```python
ckpts = sorted(probe_dir.glob("model_*.pt"),
               key=lambda p: int(re.fullmatch(r"model_(\d+)\.pt", p.name).group(1)))
assert ckpts, "체크포인트가 생성되지 않았습니다."
checkpoint = ckpts[-1]
onnx = OUT / "walking.onnx"
run([UV, "run", "--locked", "python", "scripts/export.py", TASK,
     "--checkpoint-file", checkpoint, "--onnx-file", onnx,
     "--num-envs", "1", "--device", "cuda:0"], cwd=REPO)

validate_onnx = '''
import sys
import numpy as np
import onnxruntime as ort
session = ort.InferenceSession(sys.argv[1], providers=["CPUExecutionProvider"])
i, o = session.get_inputs()[0], session.get_outputs()[0]
print("input", i.name, i.shape, "output", o.name, o.shape)
assert i.shape[-1] == 65 and o.shape[-1] == 15, (i.shape, o.shape)
v = session.run(None, {i.name: np.zeros((1, 65), dtype=np.float32)})[0]
assert np.isfinite(v).all()
print("metadata", session.get_modelmeta().custom_metadata_map)
'''
run([UV, "run", "--locked", "python", "-c", validate_onnx, onnx], cwd=REPO)
```

```text
Written /kaggle/working/microduck_results/walking.onnx
input obs [1, 65] output actions [1, 15]
metadata {'checkpoint_sha256': '31595c67a6fe6cfd80afdb5d9fcba923cc0c54319006702ad4423682c6fe1c1c', ...}
```

CPU에서 관측값 65개를 모두 0으로 채워 넣었더니 행동 값 15개가 나왔다. NaN이나 무한대도 없었다. 여기까지는 모델의 입출력 형식만 확인했다. 메타데이터에 있는 원본 체크포인트의 SHA256은 나중에 CPU 시뮬레이션에서 같은 모델을 불러왔는지 대조할 때 썼다.

Kaggle Output이 8.43GB나 된 건 저장소와 가상환경까지 들어 있었기 때문이다. 결과 폴더만 따로 압축하니 19.78MB였다.

<figure class="tlv tlv-shot">
<img src="/assets/images/microduck-kaggle/results-zip.jpg" alt="Kaggle Output 화면에 표시된 microduck_results.zip 19.78MB">
<figcaption class="tlv-cap"><b>그림 9.</b> 지표, 체크포인트, ONNX, 설정 파일을 묶은 결과 파일은 19.78MB다.</figcaption>
</figure>

---

## 7. 실행 중 발생한 오류

### 7.1 list-envs의 종료 코드 46

처음에는 학습을 시작하기도 전에 Notebook이 멈췄다. `list-envs`로 태스크가 등록돼 있는지 확인하는 셀이었다. 로그를 보니 환경 목록은 마지막 줄까지 잘 출력돼 있었다.

```text
| 46 | Mjlab-Velocity-Swizzle-MicroDuck                   |
CalledProcessError: Command '['/usr/local/bin/uv', 'run', '--locked', 'list-envs']' returned non-zero exit status 46.
```

[mjlab 1.3.0의 `list_envs.py`](https://github.com/mujocolab/mjlab/blob/v1.3.0/src/mjlab/scripts/list_envs.py)를 열어 보니 함수가 출력한 환경 개수를 그대로 반환했다. 명령줄에서 실행하면 이 값이 프로세스의 종료 코드가 된다. **등록된 환경이 46개라서 종료 코드도 46이었다.** `check=True`로 실행하면 0 이외의 값은 모두 실패로 처리한다. 이 명령만 `check=False`로 실행하고 출력에 학습할 태스크 이름이 있는지 확인하도록 바꿨다.

```python
env_list = subprocess.run(
    [UV, "run", "--locked", "list-envs"],
    cwd=REPO, text=True, capture_output=True, check=False
)
assert TASK in env_list.stdout, env_list.stderr
```

### 7.2 CPU 평가의 Python 버전 충돌

CPU 평가용 Notebook에서는 패키지를 기본 Python에 바로 설치하다가 실패했다.

```text
ERROR: Package 'better-actuator-models' requires a different Python: 3.13.18 not in '<3.13,>=3.12'
```

모델 파일까지는 정상적으로 찾았다. 설치가 막힌 패키지는 모터 특성을 계산하는 `better-actuator-models`였다. 이 버전은 Python 3.12만 지원하는데 Kaggle의 기본 Python은 3.13.18이었다. 학습 때처럼 uv로 3.12 가상환경을 만들어 다시 실행하니 281.9초 만에 평가가 끝났다.

### 7.3 스모크 테스트 종료 후의 Traceback

`smoke_dual`이 끝난 직후 로그에 오류 한 줄이 남았다.

```text
INFO:torchrunx:All workers completed successfully.
INFO:torchrunx.localhost:Workers exited without errors.
ERROR:torchrunx.localhost:[rank1]: Traceback (most recent call last):
```

두 프로세스가 정상 종료됐다는 메시지 바로 다음에 나온 줄이다. 뒤에 오류 내용이 없어 원인은 확인하지 못했다. 같은 방식으로 실행한 `probe_dual`에서는 이 메시지가 나오지 않았다.

---

## 8. CPU 시뮬레이션 평가

### 8.1 평가 방법

저장한 `walking.onnx`로 MicroDuck을 10초 동안 움직여 봤다. 저장소의 추론 코드 `infer_policy.py`를 불러와 화면 없이 MuJoCo를 실행하는 평가 스크립트를 만들었다. 50Hz로 제어하니 총 500스텝이다.

```text
0~2초    정지 명령
2~8초    전진 명령 0.2m/s
8~10초   정지 명령
```

| 기록 항목 | 용도 |
|---|---|
| 관측값 65개, 행동 15개 | 정책의 입력과 출력 확인 |
| 몸통 위치와 속도 | 전진 거리, 명령 속도와의 차이 |
| 몸통 기울기 | 70도 이상이 된 첫 시각을 넘어짐 기준으로 사용 |
| 체크포인트 SHA256 | 학습한 모델과 같은 파일인지 대조 |

학습 Notebook의 Output을 평가용 Notebook의 입력으로 연결했다. Accelerator는 `None`으로 바꿔서 GPU 사용 시간을 아꼈다.

<figure class="tlv tlv-shot is-narrow">
<img src="/assets/images/microduck-kaggle/cpu-session.jpg" alt="CPU 평가 Notebook의 Session options에서 Accelerator가 None으로 설정된 화면">
<figcaption class="tlv-cap"><b>그림 10.</b> CPU 평가는 Accelerator를 None으로 두고 실행했다.</figcaption>
</figure>

### 8.2 MicroDuck은 8.2cm를 걸었을까?

처음 2초는 가만히 서 있게 했다. 그다음 6초 동안 0.2m/s로 전진하라는 명령을 주고 마지막 2초는 다시 정지 명령을 줬다. 아래는 이때 저장한 시뮬레이션 영상이다.

<figure class="tlv tlv-shot" id="rollout">
<video src="/assets/images/microduck-kaggle/rollout-20iter.mp4" poster="/assets/images/microduck-kaggle/rollout-20iter-poster.jpg" width="640" height="480" controls muted playsinline preload="metadata" aria-label="20회 학습한 정책으로 움직인 MicroDuck. 제자리에 서서 조금씩 기울다가 8.1초에 앞으로 넘어진다"></video>
<figcaption class="tlv-cap"><b>그림 11.</b> 발은 제자리에 있고 몸통만 앞으로 기운다. 정지 명령으로 바뀐 직후인 8.1초에 넘어졌다.</figcaption>
</figure>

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
<figcaption class="tlv-cap"><b>그림 12.</b> 7초에 11.8도였던 몸통 기울기가 8초에 45.1도까지 커졌다. 점은 1초 간격으로 남긴 로그 값이다.</figcaption>
</figure>

| 측정 항목 | 결과 | 비교 기준 |
|---|--:|---|
| 전진 구간의 X축 변위 | 8.2cm | 명령대로 직진하면 1.2m |
| 몸통 기준 평균 전진 속도 | 1.4cm/s | 명령 속도 20cm/s |
| 기울기가 처음 70도 이상이 된 시각 | 8.10초 | 정지 명령으로 바뀐 직후 |
| 최대 기울기 | 79.0도 | |

명령대로 걸었다면 1.2m를 갔어야 한다. 그런데 6초 동안 몸통의 X 좌표는 8.2cm밖에 변하지 않았다. 그나마 이 8.2cm도 걸어서 간 거리로 보기는 어렵다. 1초 간격으로 찍힌 로그를 보면 3초부터 7초까지 전진 속도의 절댓값이 내내 1cm/s 미만이다. 8초에 갑자기 53cm/s가 찍혔는데 이때는 이미 몸통이 45도 넘게 기울어 있었다. 앞으로 쓰러지면서 생긴 변위가 상당 부분 섞였을 가능성이 크다.

학습 때 평균 에피소드 길이는 0.7초대였는데 이번에는 8초를 버텼다. 학습 중에는 여러 행동을 시도하도록 정책 출력에 무작위 값을 섞는다. 평가할 때는 이 값을 섞지 않았고 시뮬레이션도 한 번만 돌렸다. 학습 중 여러 환경에서 구한 평균과 이번 한 번의 기록을 그대로 비교하기는 어렵다.

### 8.3 맥에서 실행하는 방법

맥에서 같은 모델을 실행하려면 `--walking`에 내려받은 `walking.onnx`의 절대 경로를 넣는다. 아래 명령은 저장소의 추론 스크립트를 보고 정리했다. 이번 실험에서 맥으로 직접 실행해 보지는 않았다.

```bash
git clone https://github.com/pollen-robotics/microduck_rl.git
cd microduck_rl
git checkout 5cb94acc14fdaeca0e0e2b20e076b18761db0aaf
uv sync --locked --python 3.12
uv run --locked mjpython scripts/infer_policy.py \
  --walking /path/to/walking.onnx \
  --new-cmd-obs --lin-vel-x 0.2 --save-csv walk.csv
```

시뮬레이터를 정상 종료하면 `step`, `time`, `obs_0`~`obs_64`, `action_0`~`action_14` 열을 가진 CSV가 저장된다. 보상이나 종료 여부, 학습 때 병렬로 돌던 환경의 기록은 들어 있지 않다.

---

## 9. 학습 로그와 평가 CSV에 남는 데이터

`probe_dual`에서 PPO 업데이트에 쓴 전이는 24만여 건이다. 학습 로그를 열어 봐도 이 24만여 건을 한 줄씩 읽을 수는 없다. 반복별로 집계한 지표만 남기 때문이다. 스텝별 전이가 필요하다면 환경이나 러너에 저장 코드를 따로 넣어야 한다. 전이 수집과 정책 업데이트를 번갈아 하므로 파일을 쓰는 동안 학습이 얼마나 느려지는지도 확인해야 한다.

반면 평가할 때 만든 CSV는 한 스텝이 한 행이다. 학습 기록과 평가 기록을 테이블로 관리한다면 행의 단위에 맞춰 아래처럼 나누려고 한다.

| 데이터셋 | 한 행의 식별자 | 확인할 것 |
|---|---|---|
| `training_run` | `run_id`, `commit`, `seed` | 설정 보존, 중복 실행 여부 |
| `training_metric` | `run_id`, `iteration`, `tag` | 누락과 NaN, 반복 순서 |
| `checkpoint` | `run_id`, `iteration`, SHA256 | 파일과 모델 입출력 버전 |
| `evaluation_step` | `evaluation_id`, `step` | 키 중복, 20ms 간격, 값의 유한성 |

맥에서 저장한 `walk.csv`라면 적재 전에 스텝이 중복되거나 빠지지 않았는지 확인하고 시간 간격도 20ms씩 맞는지 검사한다.

```python
import pandas as pd
import numpy as np

df = pd.read_csv("walk.csv")
expected = ["step", "time"] + [f"obs_{i}" for i in range(65)] + [
    f"action_{i}" for i in range(15)]
assert set(expected).issubset(df.columns)
assert not df["step"].duplicated().any()
assert np.isfinite(df[expected].to_numpy()).all()
gap = df["step"].diff().dropna()
print("누락/역순 스텝", int((gap != 1).sum()))
dt = df["time"].diff().dropna()
print("20ms 간격 위반", int((~np.isclose(dt, 0.02)).sum()))
```

---

## 10. 장기 학습 전 점검

저장소 README에서는 환경 4,096개로 1~2시간 학습하면 쓸 만한 걸음이 나온다고 안내한다. 저자가 사용한 GPU 기준이다. 이번에는 환경 512개로 20회만 돌렸다. 학습이 진행되면서 난이도를 올리는 설정도 2,000회에 가서야 끝난다.

다음에는 GPU 두 장에 2,048개씩 환경을 띄우고 최대 4,000회까지 학습시켜 보려고 한다. GPU당 환경 수가 지금의 8배라서 우선 30회만 돌려 메모리 사용량과 반복 시간을 다시 재 볼 생각이다.

```python
RUN_FULL = False
ENVS_PER_GPU = 2048
ITERATIONS = 4000
if RUN_FULL:
    full_dir, full_run = train([0, 1], ENVS_PER_GPU, ITERATIONS, "walk_full", 250)
```

Kaggle에서 Save & Run All을 누르면 새 세션에서 처음부터 다시 실행한다. 편집 화면에서 이미 장기 학습을 돌리는 중이라면 같은 학습에 GPU 사용 시간을 두 번 쓰게 된다.

| 증상 | 먼저 확인할 것 |
|---|---|
| GPU가 1장만 보임 | Accelerator가 T4 x2로 할당됐는지 |
| GPU 0만 사용됨 | `--gpu-ids` 값, rank별 로그 |
| 메모리 부족 | GPU 한 장당 환경 수 |
| GPU 간 통신 오류 | 1장 스모크 테스트가 통과하는지 |
| 체크포인트는 있는데 ONNX가 없음 | 체크포인트를 지정해 변환을 다시 실행 |
| 모델 입력 크기 불일치 | 커밋이 같은지, `--new-cmd-obs`를 넣었는지 |
| 세션 시간이 부족함 | 저장 주기와 남은 사용 시간, 재개할 체크포인트의 설정 |

GPU별 메모리 사용량은 2초마다 CSV에 남겼다. 아직 최대 사용량은 계산하지 못해 환경 수를 늘리기 전에 이 파일부터 확인할 예정이다.

---

## 11. 다음 학습에서 확인할 것

이번에는 Kaggle에서 학습한 모델을 ONNX로 변환해 CPU에서 실행하는 데까지 확인했다. 시뮬레이션은 한 번만 돌렸고 실물 로봇에는 적용하지 않았다.

전진 명령을 준 6초 동안 몸통은 앞으로 8.2cm 움직였다. 정작 전진 속도가 53cm/s까지 올라간 8초에 MicroDuck은 한 발도 떼지 못한 채 넘어지고 있었다.

환경 4,096개로 학습할 때는 중간에 저장한 체크포인트도 같은 조건에서 실행해 보려고 한다. 어느 시점부터 두 발을 번갈아 내딛는지, 전진 명령이 끝나면 넘어지지 않고 멈출 수 있는지 영상과 로그를 함께 보면서 비교할 생각이다.

### 참고 자료

- [microduck_rl 고정 커밋](https://github.com/pollen-robotics/microduck_rl/tree/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf)
- [microduck_rl 추론 스크립트](https://github.com/pollen-robotics/microduck_rl/blob/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/scripts/infer_policy.py)
- [mjlab 1.3.0 분산 학습 문서](https://github.com/mujocolab/mjlab/blob/v1.3.0/docs/source/training/distributed_training.rst)
- [mjlab 1.3.0 list_envs.py](https://github.com/mujocolab/mjlab/blob/v1.3.0/src/mjlab/scripts/list_envs.py)
- [Kaggle Notebooks 문서](https://www.kaggle.com/docs/notebooks)
