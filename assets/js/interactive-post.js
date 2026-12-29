class InteractivePost {
  start() {
    const d = document;
    this.cur = 0; this.timers = []; this.gd = { cur: -1, timer: null }; this.runs = {};
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.documentElement.classList.add('deck-ready');
    let dark = matchMedia('(prefers-color-scheme: dark)').matches;
    try { const s = localStorage.getItem('deck-theme'); if (s) dark = s === 'dark'; } catch (e) {}
    this.setTheme(dark);
    this.setupContents();
    const base = d.querySelector('.deck').dataset.lecture;
    if (base && window.LecturePlayer && window.lectureTracks) {
      this.player = new window.LecturePlayer(this, base);
    } else if (base) {
      this.q('[data-audio-hint]').forEach(icon => icon.remove());
    }
    document.fonts?.ready.then(() => { this.fit(); this.fitWide(); this.markZoom(); });
    // 본문 열의 너비가 바뀌면(창 크기, 보기 전환) 넓은 표를 다시 맞춘다.
    const deck = d.querySelector('.deck');
    let deckWidth = 0;
    new ResizeObserver(() => {
      if (Math.abs(deck.clientWidth - deckWidth) < 2) return;
      deckWidth = deck.clientWidth;
      requestAnimationFrame(() => { this.fitWide(); this.markZoom(); });
    }).observe(deck);
    this.onClick = e => this.click(e);
    this.onKey = e => this.key(e);
    this.onResize = () => { this.fit(); this.markZoom(); };
    this.onScroll = () => {
      if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.scroll(); });
    };
    this.onToggle = e => {
      const d = e.target;
      if (!d.closest?.('.deck')) return;
      if (d && d.tagName === 'DETAILS' && d.open && d.parentElement) Array.from(d.parentElement.children).forEach(o => { if (o !== d && o.tagName === 'DETAILS') o.open = false; });
      this.fit();
    };
    d.addEventListener('click', this.onClick);
    d.addEventListener('keydown', this.onKey);
    d.addEventListener('toggle', this.onToggle, true);
    addEventListener('resize', this.onResize);
    addEventListener('scroll', this.onScroll, { passive: true });
    this.scroll();
    this.safety = setTimeout(() => this.scroll(), 600);
  }
  q(s, r) { return Array.from((r || document).querySelectorAll(s)); }
  slides() { return this.q('[data-slide]'); }
  presenting() { return document.body.dataset.mode === 'present'; }

  // 문서 보기에서 본문 열보다 넓은 표와 코드는 가로로 밀지 않아도 되게 열 너비에 맞춰 줄인다.
  // 60% 아래로 줄여야 하는 좁은 화면에서는 글자가 너무 작아지므로 줄이지 않고 가로로 민다.
  fitWide() {
    if (this.presenting()) return;
    this.wide ??= this.q('.deck [data-stage] > div, .deck [data-stage] [style*="overflow-x:auto"], .deck [data-stage] pre');
    this.q('.deck [data-fit]').forEach(el => { el.removeAttribute('data-fit'); el.style.removeProperty('--fit'); });
    const jobs = [];
    this.wide.forEach(box => {
      if (box.scrollWidth <= box.clientWidth + 2) return;
      const style = getComputedStyle(box);
      if (style.overflowX !== 'auto' && style.overflowX !== 'scroll') return;
      // 넓은 것 하나만 감싼 상자는 그 하나를, 여러 줄을 담은 상자와 코드는 상자째로 줄인다.
      // 슬라이드 바로 아래의 묶음은 다른 글도 담고 있으므로 건드리지 않는다.
      const whole = box.tagName === 'PRE' || (box.children.length > 1 && !box.parentElement.hasAttribute('data-stage'));
      const target = whole ? box : box.children.length === 1 ? box.firstElementChild : null;
      if (!target) return;
      const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const ratio = (box.clientWidth - pad) / (box.scrollWidth - pad);
      // 몇 픽셀 넘치는 정도(펼침 표시의 회전 같은 것)는 줄일 일이 아니다.
      if (ratio >= .6 && ratio < .97) jobs.push({ box, target, ratio });
    });
    const apply = job => { job.target.style.setProperty('--fit', Math.floor(job.ratio * 1000 - 4) / 1000); job.target.setAttribute('data-fit', ''); };
    jobs.forEach(apply);
    // 줄인 뒤에도 조금 넘치면(안쪽 최소 너비 때문에) 남은 만큼 한 번 더 줄인다.
    for (let pass = 0; pass < 2; pass++) {
      const left = jobs.filter(job => job.box.scrollWidth > job.box.clientWidth + 1);
      left.forEach(job => { job.ratio *= job.box.clientWidth / job.box.scrollWidth; });
      left.forEach(apply);
    }
  }
  // 문서 보기에서 본문 열에 맞추느라 작아진 그림에 표시를 붙인다. 표시가 붙은 그림은 누르면 그 장이 슬라이드로 열린다.
  // 글자가 든 큰 그림이 원래 크기의 3/4 아래로 줄었고, 슬라이드로 열면 지금보다 뚜렷이 커질 때만 붙인다(휴대전화에서는 붙지 않는다).
  markZoom() {
    if (this.presenting()) return;
    const stage = Math.min(innerWidth / 1280, innerHeight / 720);
    this.q('.deck [data-stage] svg[viewBox]').forEach(svg => {
      const full = svg.viewBox.baseVal.width, now = svg.getBoundingClientRect().width;
      const small = full >= 600 && now > 0 && now / full < .75 && Math.min(full, 1120) * stage > now * 1.15 && !!svg.querySelector('text');
      svg.toggleAttribute('data-zoom', small);
    });
  }
  t(fn, ms) { const id = setTimeout(() => { this.timers = this.timers.filter(x => x !== id); fn(); }, this.reduced ? 0 : ms); this.timers.push(id); }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }
  sleep(ms) { return new Promise(r => setTimeout(r, this.reduced ? 0 : ms)); }

  setTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    this.q('[data-theme-label]').forEach(b => { b.textContent = dark ? '밝게' : '어둡게'; });
  }

  /* 등장: data-step 순서대로. */
  reveal(s) {
    const first = !s.dataset.live;
    s.dataset.live = '1'; s.classList.add('live');
    this.q('[data-step]', s).forEach(el => {
      const n = +el.dataset.step;
      this.t(() => el.classList.add('shown'), 80 + n * 130);
    });
    if (first || this.presenting()) { this.countUp(s); this.autoplay(s); }
  }
  reset(s) {
    delete s.dataset.live; s.classList.remove('live');
    this.q('[data-step]', s).forEach(el => el.classList.remove('shown'));
    void s.offsetWidth;
  }
  countUp(root) {
    if (this.reduced) return;
    this.q('[data-count]', root).forEach(el => {
      const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
      let t0 = null;
      const tick = t => {
        if (t0 === null) t0 = t;
        const p = Math.min((t - t0) / 1100, 1);
        const v = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec);
        el.textContent = el.dataset.comma ? Number(v).toLocaleString('en-US') : v;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  autoplay(s) {
    const term = s.querySelector('[data-term]'); if (term) this.playTerm(term);
    const rp = s.querySelector('[data-replay]'); if (rp) this.playReplay(rp);
  }

  /* 슬라이드 보기 */
  fit() {
    if (!this.presenting()) return;
    const stage = this.slides()[this.cur]?.querySelector('[data-stage]');
    if (!stage) return;
    const width = Math.max(stage.offsetWidth, stage.scrollWidth);
    const height = Math.max(stage.offsetHeight, stage.scrollHeight);
    const freeHeight = innerHeight - (this.player?.height || 0);
    const scale = Math.min(innerWidth / width, Math.max(1, freeHeight) / height);
    document.body.style.setProperty('--z', scale);
    stage.style.transform = `scale(${scale})`;
  }
  go(i) {
    const sl = this.slides(); if (i < 0 || i >= sl.length) return;
    this.clearTimers(); this.gdAll();
    sl[this.cur]?.querySelector('[data-stage]')?.style.removeProperty('transform');
    sl.forEach(s => s.classList.remove('on'));
    this.cur = i; const s = sl[i];
    this.reset(s); s.classList.add('on');
    this.player?.slideChanged(i);
    const pad = n => (n < 10 ? '0' : '') + n;
    this.q('[data-hud-count]').forEach(e => { e.textContent = (i + 1) + ' / ' + sl.length; });
    this.q('[data-hud-ch]').forEach(e => { e.textContent = s.dataset.ch || ''; });
    this.q('[data-hud-no]').forEach(e => { e.textContent = pad(i + 1) + ' / ' + pad(sl.length); });
    this.q('[data-hud-tone]').forEach(e => { e.dataset.tone = s.dataset.tone; });
    this.q('[data-bar]').forEach(e => { e.style.width = ((i + 1) / sl.length * 100) + '%'; });
    this.fit();
    this.reveal(s);
  }
  next() {
    this.go(this.cur + 1);
  }
  present(at) {
    const sl = this.slides(), line = Math.max(this.offset, innerHeight * 0.3);
    if (at != null) this.cur = at;
    else sl.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) this.cur = i; });
    document.body.dataset.mode = 'present';
    this.player?.fit();
    this.mark(true); this.go(this.cur);
  }
  browse() {
    this.player?.close();
    if (document.fullscreenElement) document.exitFullscreen();
    this.clearTimers();
    this.slides()[this.cur]?.querySelector('[data-stage]')?.style.removeProperty('transform');
    document.body.dataset.mode = 'doc';
    this.offset = Math.ceil(document.querySelector(".masthead")?.getBoundingClientRect().height || 0) + 55;
    this.mark(false);
    document.querySelector('.reader-tools [data-act=present]')?.focus({preventScroll:true});
    const sl = this.slides();
    sl.forEach(s => { s.classList.remove('on'); s.dataset.live = '1'; s.classList.add('live'); this.q('[data-step]', s).forEach(el => el.classList.add('shown')); });
    this.fit();
    this.markZoom();
    const s = sl[this.cur];
    if (s) scrollTo(0, s.getBoundingClientRect().top + scrollY - this.offset);
    this.scroll();
  }
  mark(on) {
    this.q('[data-seg]').forEach(b => b.classList.toggle('is-on', (b.dataset.act === 'present') === on));
  }
  fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }

  /* 문서 보기 */
  scroll() {
    if (this.presenting()) return;
    const vh = innerHeight;
    this.slides().forEach(s => {
      const r = s.getBoundingClientRect();
      const done = s.dataset.live && !s.querySelector('[data-step]:not(.shown)');
      if (done) return;
      if (r.bottom < vh * 0.15) { s.dataset.live = '1'; s.classList.add('live'); this.q('[data-step]', s).forEach(el => el.classList.add('shown')); }
      else if (r.top < vh * 0.82 && !s.dataset.live) this.reveal(s);
      else if (r.top < vh * 0.82 && !this.timers.length) this.q('[data-step]', s).forEach(el => el.classList.add('shown'));
    });
    const h = document.documentElement.scrollHeight - innerHeight;
    this.q('[data-bar]').forEach(e => { e.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; });
    this.q('[data-top]').forEach(e => e.classList.toggle('is-on', scrollY > 400));
    const current = this.items.findLast(item => item.slide.getBoundingClientRect().top <= Math.max(this.offset, innerHeight * .3)) || this.items[0];
    if (current === this.active) return;
    this.active?.link.removeAttribute('aria-current');
    // 장이 바뀌면 지난 장의 목록은 접는다.
    if (this.active && this.active.group !== current.group) this.active.group.open = false;
    this.active = current;
    current.link.setAttribute('aria-current', 'location');
    current.group.open = true;
    // 도구 줄에는 장 번호와 이름을 나눠 적는다. 표지는 00번이다.
    const chapter = current.slide.dataset.ch || '00 표지', cut = chapter.indexOf(' ');
    const no = document.createElement('span'), name = document.createElement('span');
    no.textContent = cut > 0 ? chapter.slice(0, cut) : '';
    name.textContent = cut > 0 ? chapter.slice(cut + 1) : chapter;
    document.getElementById('chapter-name').replaceChildren(no, name);
    const rect = current.link.getBoundingClientRect(), box = this.nav.getBoundingClientRect();
    if (rect.bottom > box.bottom || rect.top < box.top) this.nav.scrollTop += rect.top - box.top - 70;
  }

  setupContents() {
    const header = document.querySelector('.masthead');
    const measure = () => {
      const height = Math.ceil(header?.getBoundingClientRect().height || 0);
      document.body.style.setProperty('--header', height + 'px');
      this.offset = height + 61;
    };
    measure();
    if (header) new ResizeObserver(measure).observe(header);
    this.nav = document.getElementById('chapters');
    const toggle = document.getElementById('contents-toggle');
    // 좁은 화면에서 목차는 버튼 바로 아래에 뜬다. 도구 줄이 스크롤에 따라 움직이므로 버튼 위치에서 구한다.
    const place = () => {
      const box = toggle.getBoundingClientRect();
      this.nav.style.setProperty('--pop-top', Math.round(box.bottom + 8) + 'px');
      this.nav.style.setProperty('--pop-left', Math.round(box.left + 12) + 'px');
    };
    const show = open => {
      if (open) place();
      toggle.setAttribute('aria-expanded', String(open));
      this.nav.classList.toggle('open', open);
    };
    addEventListener('scroll', () => { if (this.nav.classList.contains('open')) place(); }, {passive:true});
    toggle.onclick = () => show(!this.nav.classList.contains('open'));
    document.addEventListener('click', e => {
      if (!toggle.contains(e.target) && !e.target.closest('#chapters summary')) show(false);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
    const groups = new Map();
    this.items = this.slides().map(slide => {
      const name = slide.dataset.ch || '00 요약';
      if (!groups.has(name)) {
        const group = document.createElement('details');
        const title = document.createElement('summary');
        // 장 번호를 좁은 칸에 따로 둬서 이름의 시작점을 맞춘다.
        const mark = name.indexOf(' ');
        const no = document.createElement('span');
        no.textContent = mark > 0 ? name.slice(0, mark) : '';
        title.append(no, mark > 0 ? name.slice(mark + 1) : name);
        group.append(title);
        this.nav.append(group);
        groups.set(name, group);
      }
      const group = groups.get(name);
      const link = document.createElement('a');
      link.href = '#' + slide.id;
      link.textContent = slide.dataset.screenLabel.slice(3);
      group.append(link);
      return { slide, link, group };
    });
  }

  click(e) {
    const art = !this.presenting() && e.target.closest ? e.target.closest('svg[data-zoom]') : null;
    if (art) { this.present(this.slides().indexOf(art.closest('[data-slide]'))); return; }
    const el = e.target.closest ? e.target.closest('[data-act],[data-nav],[data-goto],[data-focus],[data-tab]') : null;
    if (!el) return;
    if (el.dataset.nav || el.dataset.goto) {
      e.preventDefault();
      const id = el.dataset.nav || el.dataset.goto, tg = document.getElementById(id);
      if (!tg) return;
      if (this.presenting()) this.go(this.slides().indexOf(tg));
      else scrollTo({ top: tg.getBoundingClientRect().top + scrollY - this.offset, behavior: this.reduced ? 'auto' : 'smooth' });
      return;
    }
    if (el.dataset.focus) { const gb = el.closest('[data-gd]'); this.gdStop(); if (this.gdB !== gb) { this.gdAll(); this.gdB = gb; this.gd.cur = -1; } const list = this.q('[data-focus]', gb); const i = list.indexOf(el); if (this.gd.cur === i) this.gdAll(gb); else this.gdApply(i); return; }
    if (el.dataset.tab) {
      const box = el.closest('[data-tabs]');
      this.q('[data-tab]', box).forEach(b => b.classList.toggle('is-on', b === el));
      this.q('[data-panel]', box).forEach(p => p.classList.toggle('is-on', p.dataset.panel === el.dataset.tab));
      return;
    }
    const a = el.dataset.act;
    if (el.blur && a !== 'term') el.blur();
    if (a === 'present') { if (!this.presenting()) this.present(); }
    else if (a === 'browse') { if (this.presenting()) this.browse(); }
    else if (a === 'theme') { const dark = !document.documentElement.classList.contains('dark'); this.setTheme(dark); try { localStorage.setItem('deck-theme', dark ? 'dark' : 'light'); } catch (er) {} }
    else if (a === 'prev') this.go(this.cur - 1);
    else if (a === 'next') this.next();
    else if (a === 'full') this.fullscreen();
    else if (a === 'top') scrollTo({ top: 0, behavior: this.reduced ? 'auto' : 'smooth' });
    else if (a === 'gd-all') this.gdAll(el.closest('[data-gd]'));
    else if (a === 'gd-play') this.gdPlay(el);
    else if (a === 'replay') this.playReplay(el.closest('[data-replay]'));
    else if (a === 'term') this.playTerm(el);
  }
  key(e) {
    if (e.target.closest?.('#lecture, [data-listen]')) {
      if (e.key === 'Escape' && this.player && !this.player.panel.hidden) {
        this.player.close();
        return;
      }
      if (e.target.matches('input, select') || e.key === ' ' || e.target.closest('.lecture-lines')) return;
    }
    if (!this.presenting()) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); this.next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); this.go(this.cur - 1); }
    else if (e.key === 'Home') this.go(0);
    else if (e.key === 'End') this.go(this.slides().length - 1);
    else if (e.key === 'f' || e.key === 'F') this.fullscreen();
    else if (e.key === 'Escape') this.browse();
  }

  /* 가이드 다이어그램 */
  gdBox() { return this.gdB || document.querySelector('[data-gd]'); }
  gdStop() {
    if (this.gd.timer) { clearInterval(this.gd.timer); this.gd.timer = null; }
    this.q('[data-act="gd-play"]').forEach(b => { b.textContent = b.dataset.play || '▶ 순서대로 재생'; });
  }
  gdAll(one) {
    if (!one) { this.q('[data-gd]').forEach(b => this.gdAll(b)); return; }
    const box = one;
    this.gdStop(); this.gd.cur = -1;
    this.q('[data-focus]', box).forEach(c => c.classList.remove('is-on'));
    this.q('.gd-node', box).forEach(n => n.classList.remove('gd-dim', 'gd-focus'));
    this.q('.gd-edge', box).forEach(n => n.classList.remove('gd-dim', 'gd-flow'));
    const note = box.querySelector('[data-gd-note]');
    if (note) { if (box._note == null) box._note = note.innerHTML; else note.innerHTML = box._note; }
  }
  gdApply(i) {
    const box = this.gdBox(), ch = this.q('[data-focus]', box); if (!ch[i]) return;
    const note = box.querySelector('[data-gd-note]');
    if (note && box._note == null) box._note = note.innerHTML;
    this.gd.cur = i;
    const focus = ch[i].dataset.focus.split(',');
    ch.forEach((c, k) => c.classList.toggle('is-on', k === i));
    this.q('.gd-node', box).forEach(n => { const on = focus.includes(n.dataset.node); n.classList.toggle('gd-focus', on); n.classList.toggle('gd-dim', !on); });
    this.q('.gd-edge', box).forEach(n => { const p = n.dataset.edge.split(','), on = focus.includes(p[0]) && focus.includes(p[1]); n.classList.toggle('gd-dim', !on); n.classList.toggle('gd-flow', on && !this.reduced); });
    if (note) note.textContent = ch[i].dataset.note || '';
  }
  gdPlay(btn) {
    const gb = btn.closest('[data-gd]'); if (this.gdB !== gb) { this.gdAll(); this.gdB = gb; }
    /* Boxes may carry data-focus too. Only the step buttons play. */
    const n = this.q('[data-focus]:not(.gd-node)', this.gdBox()).length;
    /* A button with data-play names itself, plays the steps once and returns to the whole picture. */
    const once = btn.dataset.play != null;
    const step = () => { if (once && this.gd.cur + 1 >= n) this.gdAll(gb); else this.gdApply((this.gd.cur + 1) % n); };
    if (this.reduced) { step(); return; }
    if (this.gd.timer) { if (once) this.gdAll(gb); else this.gdStop(); return; }
    btn.textContent = btn.dataset.stop || '⏸ 정지';
    if (once || this.gd.cur < 0 || this.gd.cur >= n) this.gdApply(0);
    this.gd.timer = setInterval(step, 2800);
  }

  /* 터미널 재생 */
  async playTerm(box) {
    const me = this.runs.term = (this.runs.term || 0) + 1;
    const lines = this.q('[data-tl]', box);
    lines.forEach(l => l.classList.remove('shown'));
    await this.sleep(350);
    for (const l of lines) {
      if (me !== this.runs.term) return;
      l.classList.add('shown');
      await this.sleep(l.dataset.tl === 'err' ? 620 : 300);
    }
  }

  /* 처리 과정 재생: data-rs 는 실제 걸린 시간(ms), data-speed 배로 빠르게 돌린다 */
  async playReplay(box) {
    const me = this.runs.rp = (this.runs.rp || 0) + 1;
    const steps = this.q('[data-rs]', box), outs = this.q('[data-after]', box);
    const state = box.querySelector('[data-replay-state]'), clock = box.querySelector('[data-replay-clock]');
    const speed = Number(box.dataset.speed) || 4;
    let total = 0;
    steps.forEach(el => el.classList.remove('on', 'done'));
    outs.forEach(el => el.classList.remove('shown'));
    const inMs = box.dataset.unit === 'ms'; let sim = 0;
    state.textContent = '재생 중'; clock.textContent = inMs ? '0 ms' : '0.0초';
    await this.sleep(500);
    for (let i = 0; i < steps.length; i++) {
      const ms = Number(steps[i].dataset.rs) || 500;
      steps[i].classList.add('on');
      for (let k = 1; k <= 8; k++) {
        await this.sleep(ms / speed / 8);
        if (me !== this.runs.rp) return;
        clock.textContent = inMs ? Math.round(sim + (Number(steps[i].dataset.sim) || 0) * k / 8) + ' ms' : ((total + ms * k / 8) / 1000).toFixed(1) + '초';
      }
      total += ms; sim += Number(steps[i].dataset.sim) || 0;
      steps[i].classList.replace('on', 'done');
      outs.forEach(el => { if (Number(el.dataset.after) === i + 1) el.classList.add('shown'); });
    }
    state.textContent = '재생 완료';
  }

  renderVals() { return {}; }
}


new InteractivePost().start();
