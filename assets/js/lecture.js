/* Audio and captions share the media clock, including when seeking or changing speed. */
window.LecturePlayer = class LecturePlayer {
  constructor(deck, base) {
    this.deck = deck;
    this.base = base.endsWith('/') ? base : base + '/';
    this.slides = deck.slides();
    this.tracks = this.slides.map(s => window.lectureTracks[s.id]);
    this.index = -1;
    this.panel = document.getElementById('lecture');
    this.find = selector => this.panel.querySelector(selector);
    this.btn = name => this.find('[data-l="' + name + '"]');
    this.audio = this.find('audio');
    this.progress = this.find('input');
    this.rate = this.find('select');
    this.script = this.find('.lecture-script');
    this.list = this.find('.lecture-lines');
    this.status = this.find('.lecture-status');
    this.caption = this.find('.lecture-caption');
    this.key = 'lesson:' + base;
    this.openers = document.querySelectorAll('[data-listen]');
    try { this.saved = JSON.parse(localStorage.getItem(this.key)); } catch {}
    if (this.saved) {
      this.rate.value = this.saved.rate || '1';
      this.toggle('auto',this.saved.auto !== false);
      this.toggle('captions',this.saved.captions !== false);
    }
    for (const button of this.openers) button.onclick = () => {
      const i = this.current();
      if (!this.panel.hidden && i === this.index) this.close();
      else this.load(i, true);
    };
    this.panel.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.cue) {
        this.seek(Number(b.dataset.cue));
        this.play();
        return;
      }
      const action = b.dataset.l;
      switch (action) {
        case 'locate': this.locate(); break;
        case 'close': this.close(); break;
        case 'script':
          this.script.hidden = !this.script.hidden;
          this.panel.querySelectorAll('[data-l=script]').forEach(el => el.setAttribute('aria-expanded', !this.script.hidden));
          this.follow();
          break;
        case 'resume':
          if (this.resume) {
            this.load(this.resume.index, true, this.resume.time);
            this.locate();
          }
          break;
        case 'play':
          if (this.audio.paused) this.play();
          else this.audio.pause();
          break;
        case 'prev': this.move(-1); break;
        case 'next': this.move(1); break;
        case 'back': this.seek(this.audio.currentTime - 10); break;
        case 'ahead': this.seek(this.audio.currentTime + 10); break;
        case 'auto': case 'captions':
          this.toggle(action,!this.enabled(action));
          this.save();
          break;
      }
    });
    this.progress.oninput = () => this.seek(Number(this.progress.value));
    this.rate.onchange = () => {
      this.audio.playbackRate = Number(this.rate.value);
      this.save();
    };
    this.audio.onloadedmetadata = () => {
      this.progress.max = this.audio.duration;
      this.audio.playbackRate = Number(this.rate.value);
      if (this.pending != null) this.seek(this.pending);
      this.pending = null;
      this.paint();
    };
    this.audio.ontimeupdate = () => {
      if (this.panel.hidden || this.pending != null) return;
      this.paint();
      if (!this.audio.paused && Math.floor(this.audio.currentTime) !== this.lastSaved) this.save();
    };
    this.audio.onplay = this.audio.onpause = () => {
      this.syncPlayback();
      if (this.audio.paused && !this.panel.hidden && this.pending == null) this.save();
    };
    this.audio.onplaying = () => { this.status.textContent = ''; };
    this.audio.onwaiting = () => { this.status.textContent = '불러오는 중'; };
    this.audio.onerror = () => { this.status.textContent = '음성 로드 실패 · 대본 이용 가능'; };
    this.audio.onended = () => {
      if (this.enabled('auto') && this.index + 1 < this.slides.length) this.move(1,true);
      else {
        this.save();
        this.status.textContent = '해설 끝';
        this.clearHighlight();
      }
    };
    window.addEventListener('pagehide', () => this.save());
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this.panel);
  }
  get height() { return this.panel.hidden ? 0 : this.panel.offsetHeight; }
  fit() {
    document.body.style.setProperty('--lesson-height',this.height+'px');
    this.deck.fit();
  }
  enabled(name) { return this.btn(name).getAttribute('aria-pressed') === 'true'; }
  toggle(name,value) {
    this.btn(name).setAttribute('aria-pressed',value);
    if (name === 'captions') this.caption.hidden = !value;
  }
  current() {
    return this.deck.presenting() ? this.deck.cur : Math.max(0,this.slides.indexOf(this.deck.active?.slide));
  }
  updateButtons() {
    for (const b of this.openers) {
      const here = !this.panel.hidden && this.index === this.current();
      b.textContent = here ? '해설 닫기' : '▶ 해설 듣기';
      b.setAttribute('aria-expanded', String(!this.panel.hidden));
    }
  }
  save() {
    if (this.panel.hidden || this.pending != null || this.index < 0) return;
    const time = this.audio.currentTime;
    this.lastSaved = Math.floor(time);
    this.saved = {id:this.slides[this.index].id,time:this.audio.ended ? 0 : time,
      rate:this.rate.value,auto:this.enabled('auto'),captions:this.enabled('captions')};
    try { localStorage.setItem(this.key,JSON.stringify(this.saved)); } catch {}
  }
  load(i, playing, position) {
    if (!this.tracks[i]) return;
    const opening = this.panel.hidden;
    if (opening) {
      const index = this.slides.findIndex(s => s.id === this.saved?.id);
      this.resume = index >= 0 && index !== i ? {index,time:this.saved.time} : null;
      if (index === i && position == null) position = this.saved.time;
    }
    if (this.resume?.index === i) this.resume = null;
    this.btn('resume').hidden = !this.resume;
    if (this.resume) this.btn('resume').textContent = (this.resume.index+1)+'장 이어 듣기';
    this.audio.pause();
    this.clearHighlight();
    this.panel.hidden = false;
    this.index = i;
    this.cue = -1;
    this.pending = position || 0;
    this.lastSaved = -1;
    const track = this.tracks[i];
    const number = String(i+1).padStart(2,'0');
    this.find('small').textContent = 'AI 음성  '+ number+' / '+this.slides.length;
    this.find('strong').textContent = this.slides[i].dataset.screenLabel.slice(3);
    this.btn('prev').disabled = i === 0;
    this.btn('next').disabled = i === this.slides.length-1;
    this.progress.max = track.duration;
    this.list.replaceChildren(...track.lines.map(([start,text]) => {
      const b = document.createElement('button');
      b.dataset.cue = start;
      const time = document.createElement('time');
      time.textContent = this.time(start);
      b.append(time,document.createTextNode(text));
      return b;
    }));
    this.audio.src = this.base + number + '.ogg';
    this.audio.playbackRate = Number(this.rate.value);
    this.status.textContent = '';
    this.paint();
    this.fit();
    this.updateButtons();
    if (playing) this.play();
    this.syncPlayback();
  }
  syncPlayback() {
    const paused = this.audio.paused;
    this.btn('play').textContent = paused ? '▶' : 'Ⅱ';
    this.btn('play').setAttribute('aria-label',paused ? '재생' : '일시정지');
  }
  async play() {
    try { await this.audio.play(); }
    catch (e) {
      this.syncPlayback();
      if (e.name === 'NotAllowedError') this.status.textContent = '재생 버튼을 눌러 시작';
      else if (e.name !== 'AbortError') this.status.textContent = '재생 불가 · 대본 이용 가능';
    }
  }
  close() {
    this.save();
    this.audio.pause();
    this.panel.hidden = this.script.hidden = true;
    this.panel.querySelectorAll('[data-l=script]').forEach(el => el.setAttribute('aria-expanded','false'));
    this.clearHighlight();
    this.updateButtons();
    this.fit();
  }
  seek(seconds) {
    const t = Math.min(Math.max(0,seconds),Number(this.progress.max));
    if (this.audio.readyState) {
      this.pending = null;
      this.audio.currentTime = t;
      this.save();
    } else this.pending = t;
    this.paint();
  }
  locate() {
    if (this.deck.presenting()) {
      if (this.deck.cur !== this.index) this.deck.go(this.index);
    } else this.slides[this.index].scrollIntoView({behavior:'instant',block:'start'});
  }
  slideChanged(i) {
    if (this.panel.hidden) return;
    if (this.index !== i) this.load(i,!this.audio.paused,0);
    this.updateButtons();
  }
  move(delta,playing = !this.audio.paused) {
    const next = this.index+delta;
    if (!this.tracks[next]) return;
    this.load(next,playing,0);
    this.locate();
  }
  time(t) { return Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0'); }
  paint() {
    const track = this.tracks[this.index];
    if (!track) return;
    const t = this.pending ?? this.audio.currentTime;
    this.progress.value = t;
    this.progress.setAttribute('aria-valuetext',this.time(t));
    this.find('.lecture-time span').textContent = this.time(t);
    this.find('.lecture-time span:last-child').textContent = this.time(Number(this.progress.max));
    const cue = Math.max(0,track.lines.findLastIndex(line => line[0] <= t));
    if (cue === this.cue) return;
    this.cue = cue;
    this.caption.textContent = track.lines[cue][1];
    this.list.querySelector('[aria-current]')?.removeAttribute('aria-current');
    this.list.children[cue].setAttribute('aria-current','true');
    this.follow();
    this.clearHighlight();
    const selector = track.lines[cue][2];
    if (!selector) return;
    this.focus = this.slides[this.index].querySelectorAll(selector);
    this.focus.forEach(el => el.classList.add('lecture-focus'));
  }
  clearHighlight() {
    this.focus?.forEach(el => el.classList.remove('lecture-focus'));
    this.focus = null;
  }
  follow() {
    if (this.script.hidden) return;
    const line = this.list.children[this.cue];
    if (line) this.list.scrollTop = line.offsetTop - this.list.clientHeight/3;
  }
};
