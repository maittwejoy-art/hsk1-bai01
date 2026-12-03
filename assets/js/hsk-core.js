'use strict';
/* =====================================================================
   HSK – Tiếng Trung Thư Mẫn · lõi dùng chung cho cả khóa
   (audio, điều hướng/bản đồ trạm, tiện ích). Dữ liệu và màn học của từng bài
   nằm ở bai01-data.js và bai01-screens.js.
   ===================================================================== */

/* ===== Tiện ích ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICON_PLAY = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
const PROG = { quizErr: 0, gameErr: 0 };
const PENDING_MSG = 'Đoạn này được cắt theo mốc thời gian suy ra từ khoảng lặng nên còn ở trạng thái “Cần đối chiếu”. Để nghe thử: bấm “Kiểm tra audio” ở góc trên (hoặc mở index.html?verify=1). Muốn nghe ngay, dùng nút “Nghe nhóm / Nghe cả bài” (MP3 nguyên track).';
const NO_TTS_MSG = 'Thiết bị này chưa có giọng đọc tiếng Trung Quan thoại, nên chưa nghe được bằng giọng máy. Hãy cài giọng “Chinese (Mandarin)” trong cài đặt giọng nói của thiết bị rồi thử lại, hoặc nghe 同学们 / 你们 để so sánh.';

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), msg.length > 120 ? 8000 : 4000);
}

/* Bọc mọi cụm chữ Hán trong <span lang="zh-Hans"> để CSS áp đúng font từng phần */
const CJK_RE = /[⺀-〿㐀-鿿豈-﫿＀-￯]+/g;
const CJK_TEST = /[⺀-〿㐀-鿿豈-﫿＀-￯]/;
function langWrap(root) {
  if (!root || root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => {
      const p = n.parentElement;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(p.tagName) || p.closest('[lang="zh-Hans"]')) return NodeFilter.FILTER_REJECT;
      return CJK_TEST.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue, frag = document.createDocumentFragment(); let last = 0;
    s.replace(CJK_RE, (m, i) => {
      if (i > last) frag.append(s.slice(last, i));
      const sp = document.createElement('span'); sp.lang = 'zh-Hans'; sp.textContent = m; frag.append(sp); last = i + m.length; return m;
    });
    if (last < s.length) frag.append(s.slice(last));
    n.replaceWith(frag);
  });
}
function watchLang() {
  const mo = new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType === 1) langWrap(n); else if (n.nodeType === 3 && n.parentElement) langWrap(n.parentElement);
  })));
  ['#screen', '#toast', '#dlg-menu', '#dlg-audio', '#dlg-done'].forEach(s => { const e = $(s); if (e) mo.observe(e, { childList: true, subtree: true }); });
}

/* ===== Âm thanh hiệu ứng (tạo bằng trình duyệt, không cần file) ===== */
const SFX = (() => {
  let ctx = null, on = true;
  const c = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(f, t0, d, type, vol) {
    const x = c(); if (!x) return;
    const o = x.createOscillator(), g = x.createGain(), t = x.currentTime + t0;
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.06, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + d + 0.03);
  }
  return {
    get on() { return on; }, set on(v) { on = v; },
    ok() { if (on) { tone(660, 0, 0.14); tone(880, 0.1, 0.2); } },
    no() { if (on) tone(220, 0, 0.2, 'triangle', 0.06); },
    flip() { if (on) tone(520, 0, 0.06, 'triangle', 0.035); },
    done() { if (on) [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.28)); }
  };
})();

/* ===== Audio: MỘT clip đang phát tại một thời điểm =====
   - key  : khóa nội bộ của clip (gắn hooks tiến độ, ví dụ 'g1', 'd1').
   - mark : khóa của NÚT được đổi sang trạng thái "đang phát" (mặc định = key).
            Nghe cả bảng phát lần lượt g1→g2→g3 nhưng chỉ nút 'all' sáng lên.
   - Nguồn phát: MP3 nguyên track, đoạn cắt theo timestamp, hoặc giọng máy (speechSynthesis). */
const AUDIO = (() => {
  const els = {}; let active = null; let hooks = {};
  const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;

  function el(file) {
    let a = els[file];
    if (!a) {
      a = new Audio(); a.preload = 'auto'; a.src = 'audio/' + file + '.mp3';
      a.addEventListener('error', () => { if (active && active.el === a) { stop('error'); toast('Không tải được audio/' + file + '.mp3. Kiểm tra thư mục audio cạnh index.html (đúng tên, đúng chữ hoa/thường).'); } });
      els[file] = a;
    }
    return a;
  }
  /* Đồng bộ class "playing" + aria-pressed: chỉ nút có data-pk trùng khóa đang phát mới là true */
  function mark() {
    const k = active ? (active.mark || active.key) : null;
    $$('[data-pk]').forEach(b => {
      const on = k !== null && b.dataset.pk === k;
      b.classList.toggle('playing', on === true);
      b.setAttribute('aria-pressed', on === true ? 'true' : 'false');
    });
  }
  function stop(reason) {
    if (!active) return;
    const a = active; active = null;               /* xóa trạng thái trước khi gọi hook */
    clearTimeout(a.raf); a.raf = 0;               /* dừng bộ theo dõi tiến trình của clip */
    if (a.tts) { try { synth.cancel(); } catch (e) { /* bỏ qua */ } }
    else {
      a.el.onended = null;
      try { a.el.pause(); } catch (e) { /* bỏ qua */ }
      a.el.playbackRate = 1;
    }
    mark();
    const h = hooks[a.key]; if (h && h.onEnd) h.onEnd(reason || 'stop');
    if (a.onEnd) a.onEnd(reason || 'stop');
  }
  function tick() {
    const a = active; if (!a || a.tts) return;
    const t = a.el.currentTime, h = hooks[a.key];
    if (h && h.onTick) h.onTick(t, a.el.duration);
    if (a.end != null && t >= a.end) { stop('ended'); return; }
    a.raf = setTimeout(tick, 40);               /* ~25 lần/giây; không phụ thuộc requestAnimationFrame */
  }
  function play(key, file, o) {
    o = o || {}; stop('switch');
    const e = el(file);
    let s = o.start == null ? 0 : o.start, en = o.end == null ? null : o.end;
    if (o.pad) { s = Math.max(0, s - 0.1); if (en != null) en += 0.1; }
    e.playbackRate = o.rate || 1;
    try { e.preservesPitch = true; e.webkitPreservesPitch = true; } catch (x) { /* bỏ qua */ }
    const a = { key, mark: o.mark, el: e, end: en, onEnd: o.onEnd, raf: 0 }; active = a;
    const go = () => {
      if (active !== a) return;                    /* đã bị clip khác thay thế */
      try { e.currentTime = s; } catch (x) { /* bỏ qua */ }
      const p = e.play();
      if (p && p.catch) p.catch(() => { if (active === a) { stop('error'); toast('Không phát được âm thanh. Bấm lại để thử, hoặc kiểm tra file audio/' + file + '.mp3.'); } });
      tick();
    };
    e.onended = () => { if (active === a) stop('ended'); };
    if (e.readyState < 1 && s > 0) { e.addEventListener('loadedmetadata', go, { once: true }); e.load(); } else go();
    mark();
  }
  /* Giọng máy Quan thoại cho mục chưa có đoạn gốc (ví dụ 学生们) */
  function pickVoice() {
    const vs = synth ? synth.getVoices() : [];
    return vs.find(v => /^zh[-_]cn/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang) || /cmn/i.test(v.lang)) || null;
  }
  function speak(key, text) {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { toast(NO_TTS_MSG); return; }
    const begin = v => {
      if (!v) { toast(NO_TTS_MSG); return; }
      stop('switch');
      const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.85;
      const a = { key, tts: true, raf: 0 }; active = a;
      u.onend = () => { if (active === a) stop('ended'); };
      u.onerror = () => { if (active === a) stop('error'); };
      mark(); synth.speak(u);
    };
    const v = pickVoice();
    if (v || synth.getVoices().length) { begin(v); return; }
    let done = false; const retry = () => { if (!done) { done = true; begin(pickVoice()); } };
    synth.addEventListener('voiceschanged', retry, { once: true }); setTimeout(retry, 800);
  }
  return {
    play, speak, stop,
    isPlaying: k => !!active && (active.mark || active.key) === k,
    anyPlaying: () => !!active,
    hook: (k, h) => { hooks[k] = h; },
    clearHooks: () => { hooks = {}; }
  };
})();

/* ===== Nút nghe (đánh dấu bằng data-aud: track | seg | tts | none) =====
   track: MP3 nguyên track, phát được ở chế độ học.
   seg  : đoạn cắt theo timestamp – "Cần đối chiếu", chỉ phát ở chế độ Kiểm tra audio.
   tts  : giọng máy Quan thoại.   none: chưa có audio. */
function segPlay(k, file, s, e, label) {
  return '<button class="play sm" data-aud="seg" data-pk="' + k + '" data-file="' + file + '" data-s="' + s + '" data-e="' + e + '" aria-label="' + label + ' (đoạn cắt, mốc còn cần đối chiếu)' + '" title="' + 'Đoạn cắt – mốc còn cần đối chiếu' + '" aria-pressed="false">' + ICON_PLAY + '</button>';
}
function ttsPlay(k, text, label) {
  return '<button class="play sm tts" data-aud="tts" data-pk="' + k + '" data-text="' + text + '" aria-label="' + label + ' (giọng máy)" title="Giọng máy Quan thoại" aria-pressed="false">' + ICON_PLAY + '</button>';
}
function noPlay(label) {
  return '<button class="play sm noaudio" data-aud="none" aria-label="' + label + '" title="' + label + '">' + ICON_PLAY + '</button>';
}
function trackBtn(k, file, label, rate, cls) {
  return '<button class="btn soft audio-btn ' + (cls || '') + '" data-aud="track" data-pk="' + k + '" data-file="' + file + '"' + (rate ? ' data-rate="' + rate + '"' : '') + ' aria-pressed="false"><span class="l-play">' + ICON_PLAY + '<span>' + label + '</span></span><span class="l-stop">' + ICON_STOP + '<span>Dừng</span></span></button>';
}
function segBtn(k, file, s, e, label, rate) {
  return '<button class="btn soft audio-btn" data-aud="seg" data-pk="' + k + '" data-file="' + file + '" data-s="' + s + '" data-e="' + e + '"' + (rate ? ' data-rate="' + rate + '"' : '') + ' aria-pressed="false"><span class="l-play">' + ICON_PLAY + '<span>' + label + '</span></span><span class="l-stop">' + ICON_STOP + '<span>Dừng</span></span></button>';
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-aud]'); if (!b) return;
  const kind = b.dataset.aud, k = b.dataset.pk, file = b.dataset.file;
  if (kind === 'vseg') return;                       /* nút trong hộp Kiểm tra audio: xử lý ở initShell */
  if (kind === 'none') { toast('Mục này chưa có audio riêng.'); return; }
  if (AUDIO.isPlaying(k)) { AUDIO.stop('user'); return; }
  if (kind === 'tts') { AUDIO.speak(k, b.dataset.text); return; }
  const rate = parseFloat(b.dataset.rate) || 1;
  if (kind === 'track') AUDIO.play(k, file, { rate });
  else AUDIO.play(k, file, { start: +b.dataset.s, end: +b.dataset.e, pad: true, rate });
});

/* Nút ẩn/hiện pinyin dùng chung, nhớ lựa chọn khi sang màn khác */
function pyBtn() {
  const hidden = document.body.classList.contains('hide-py');
  return '<button class="btn soft" data-act="py">' + (hidden ? 'Hiện pinyin' : 'Ẩn pinyin') + '</button>';
}
function viBtn(on, labelOn, labelOff) {
  return '<button class="btn soft" data-act="vi" data-on="' + labelOn + '" data-off="' + labelOff + '">' + (on ? labelOn : labelOff) + '</button>';
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act="py"]');
  if (b) {
    const h = document.body.classList.toggle('hide-py');
    $$('[data-act="py"]').forEach(x => { x.textContent = h ? 'Hiện pinyin' : 'Ẩn pinyin'; });
    return;
  }
  const v = ev.target.closest('[data-act="vi"]');
  if (v) {
    const scope = v.closest('[data-vi-scope]') || $('[data-vi-scope]'); if (!scope) return;
    const off = scope.classList.toggle('vi-off');
    v.textContent = off ? v.dataset.off : v.dataset.on;
  }
});

/* ===== Pháo giấy ===== */
let confettiRaf = 0;
function confetti() {
  if (reduceMotion()) return;
  const c = $('#confetti'); c.hidden = false; c.width = innerWidth; c.height = innerHeight;
  const x = c.getContext('2d'); const cols = ['#8a9c6c', '#b79bd6', '#e2b552', '#f1b7b4', '#4f6636', '#6a4a96'];
  const ps = Array.from({ length: 130 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.4, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 6 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now(); cancelAnimationFrame(confettiRaf);
  (function frame(t) {
    const dt = t - t0; x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (dt < 2600) confettiRaf = requestAnimationFrame(frame); else { x.clearRect(0, 0, c.width, c.height); c.hidden = true; }
  })(t0);
}

/* ===== Điều hướng và bản đồ trạm =====
   Mỗi trạm có 3 trạng thái: đang học (cur) · đã xem (seen) · đã hoàn thành bài tập (done).
   "done" chỉ được đặt bằng markDone(id) khi học viên thực sự làm xong bài tập. */
let LIST = [], cur = 0; const visited = new Set(), DONE = new Set(); let CLEAN = [];
function buildList() { LIST = SCREENS.filter(s => CFG.screen4 || !s.optional); }
const idxOf = id => LIST.findIndex(s => s.id === id);
function markDone(id) { if (!DONE.has(id)) { DONE.add(id); if (LIST.length) updateChrome(); } }

function buildChrome() {
  $('#stations').innerHTML = '<span class="train" id="train" aria-hidden="true"><img src="assets/img/panda-train.webp" alt="" draggable="false"></span>' + LIST.map((s, i) =>
    '<li><button class="st" data-go="' + i + '" aria-label="Màn ' + (i + 1) + ': ' + s.name + '"><span class="dot">' + (i + 1) + '</span></button><em data-go="' + i + '">' + s.name + '</em></li>').join('');
}
function stState(i) { const d = DONE.has(LIST[i].id); return i === cur ? (d ? 'đang học, đã hoàn thành bài tập' : 'đang học') : d ? 'đã hoàn thành bài tập' : visited.has(i) ? 'đã xem' : 'chưa học'; }
function updateChrome() {
  const n = LIST.length;
  $$('#stations .st').forEach((b, i) => {
    b.classList.toggle('cur', i === cur);
    b.classList.toggle('done', DONE.has(LIST[i].id));
    b.classList.toggle('seen', i !== cur && !DONE.has(LIST[i].id) && visited.has(i));
    b.setAttribute('aria-label', 'Màn ' + (i + 1) + ': ' + LIST[i].name + ' (' + stState(i) + ')');
    b.title = LIST[i].name + ' · ' + stState(i);
    if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    b.parentElement.classList.toggle('on', i === cur);
  });
  $('#stations').style.setProperty('--k', cur); $('#stations').style.setProperty('--n', n);
  $('#barmid').textContent = 'Màn ' + (cur + 1) + '/' + n + ' · ' + LIST[cur].name;
  $('#prev').disabled = cur === 0; $('#prev').setAttribute('aria-disabled', cur === 0);
  $('#next').innerHTML = cur === n - 1 ? 'Hoàn thành' : 'Tiếp <span aria-hidden="true">›</span>';
  document.title = 'Màn ' + (cur + 1) + ': ' + LIST[cur].name + ' · Bài 1 · Tiếng Trung Thư Mẫn';
  revealStation();
}
/* Cuộn riêng thanh trạm để trạm hiện tại luôn nằm giữa vùng nhìn thấy (không cuộn cả trang) */
function revealStation() {
  const rail = $('#rail'), li = $$('#stations li')[cur]; if (!rail || !li) return;
  const r = rail.getBoundingClientRect(), l = li.getBoundingClientRect();
  rail.scrollLeft = Math.max(0, rail.scrollLeft + (l.left - r.left) - (r.width - l.width) / 2);
}
function go(i) {
  i = Math.max(0, Math.min(LIST.length - 1, i));
  AUDIO.stop('nav'); AUDIO.clearHooks(); CLEAN.forEach(f => { try { f(); } catch (e) { /* bỏ qua */ } }); CLEAN = [];
  cancelAnimationFrame(confettiRaf); const cf = $('#confetti'); if (cf) cf.hidden = true;
  const prev = cur; cur = i; visited.add(prev); visited.add(i);
  const sh = document.createElement('section'); sh.className = 'sheet' + (reduceMotion() ? '' : ' enter'); sh.dataset.screen = LIST[i].id;
  const root = $('#screen'); root.innerHTML = ''; root.appendChild(sh);
  LIST[i].render(sh);
  updateChrome(); window.scrollTo(0, 0);
  const h = $('h1', sh); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function setVerify(on) {
  CFG.verify = !!on; $('#ribbon').hidden = !CFG.verify;
  const t = $('#vtoggle'); if (t) t.setAttribute('aria-pressed', CFG.verify);
  go(cur);
}
function openDlg(id, html) {
  const d = $('#' + id); d.innerHTML = '<div class="dlg-in">' + html + '</div>';
  if (!d.open) d.showModal(); return d;
}

function menuHtml() {
  return '<div class="row" style="justify-content:space-between"><h2>Danh sách màn</h2><button class="btn soft" data-close>Đóng</button></div>' +
    '<p class="legend"><span>● Đang học</span><span>● Đã xem</span><span>✓ Đã hoàn thành bài tập (chỉ khi làm xong)</span></p>' +
    '<ul class="mlist">' + LIST.map((s, i) => '<li><button data-go="' + i + '"' + (i === cur ? ' aria-current="true"' : '') + '><span class="n">' + (i + 1) + '</span>' + s.name + '<span class="s">' + stState(i) + '</span></button></li>').join('') + '</ul>';
}

function audioDlgHtml() {
  const files = ['01-1', '01-2', '01-3', '01-4', '01-5', '01-6', '01-7'];
  return '<div class="row" style="justify-content:space-between"><h2>Kiểm tra audio Bài 1</h2><button class="btn soft" data-close>Đóng</button></div>' +
    '<p class="muted">Các mốc thời gian dưới đây suy ra từ khoảng lặng trong file, nên đang ở trạng thái <b>Cần đối chiếu</b>. Bấm ▶ để nghe từng đoạn, tick ô đầu dòng khi nghe đúng nội dung ghi bên cạnh.</p>' +
    '<label class="sw"><input type="checkbox" id="vsw"' + (CFG.verify ? ' checked' : '') + '> Bật nghe từng từ, từng câu và tô sáng theo audio trong bài (đang chờ xác minh)</label>' +
    '<div class="row" style="margin:8px 0"><b>Nghe cả track (MP3 nguyên file):</b> ' + files.map(f => trackBtn('vt-' + f, f, f)).join(' ') + '</div>' +
    '<p id="vcount" class="chip">Đã đối chiếu 0/' + VERIFY_ROWS.length + ' đoạn</p>' +
    '<table class="vt"><thead><tr><th>Đúng</th><th>File, giây</th><th>Nội dung dự đoán</th><th class="use">Dùng ở</th><th>Nghe</th></tr></thead><tbody>' +
    VERIFY_ROWS.map((r, i) => '<tr><td><input type="checkbox" class="vok" aria-label="Đã nghe, khớp ' + r.text + '"></td><td>' + r.file + ' · ' + r.a.toFixed(2) + '–' + r.b.toFixed(2) + '</td><td class="zh">' + r.text + '</td><td class="use">' + r.use + '</td><td><button class="play sm" data-aud="vseg" data-pk="vs-' + i + '" data-file="' + r.file + '" data-s="' + r.a + '" data-e="' + r.b + '" aria-label="Nghe ' + r.text + '" aria-pressed="false">' + ICON_PLAY + '</button></td></tr>').join('') + '</tbody></table>';
}

function initShell() {
  buildList(); buildChrome(); watchLang();
  $('#prev').onclick = () => go(cur - 1);
  $('#next').onclick = () => { if (cur === LIST.length - 1) finishLesson(); else go(cur + 1); };
  $('#sfxbtn').onclick = e => { SFX.on = !SFX.on; e.currentTarget.setAttribute('aria-pressed', SFX.on); e.currentTarget.querySelector('.tl').textContent = SFX.on ? 'Âm hiệu ứng: bật' : 'Âm hiệu ứng: tắt'; if (SFX.on) SFX.ok(); };
  $('#vtoggle').onclick = () => { const d = openDlg('dlg-audio', audioDlgHtml()); bindAudioDlg(d); };
  $('#ribbonoff').onclick = () => setVerify(false);
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) { const d = g.closest('dialog'); if (d) d.close(); go(+g.dataset.go); return; }
    if (e.target.closest('[data-menu]')) { openDlg('dlg-menu', menuHtml()); return; }
    if (e.target.closest('[data-close]')) { const d = e.target.closest('dialog'); if (d) d.close(); return; }
    const vs = e.target.closest('[data-aud="vseg"]');
    if (vs) { const k = vs.dataset.pk; if (AUDIO.isPlaying(k)) AUDIO.stop('user'); else AUDIO.play(k, vs.dataset.file, { start: +vs.dataset.s, end: +vs.dataset.e, pad: true }); }
  });
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => AUDIO.stop('dialog'));
  });
  window.addEventListener('resize', () => { if (LIST.length) revealStation(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) AUDIO.stop('hidden'); });
  if (new URLSearchParams(location.search).get('verify') === '1') { CFG.verify = true; $('#ribbon').hidden = false; $('#vtoggle').setAttribute('aria-pressed', 'true'); }
  go(0);
}
function bindAudioDlg(d) {
  const sw = $('#vsw', d); if (sw) sw.onchange = () => setVerify(sw.checked);
  const upd = () => { const n = $$('.vok', d).filter(x => x.checked).length; $('#vcount', d).textContent = 'Đã đối chiếu ' + n + '/' + VERIFY_ROWS.length + ' đoạn'; };
  $$('.vok', d).forEach(x => x.onchange = upd);
}
function finishLesson() {
  SFX.done();
  const d = openDlg('dlg-done', '<div style="text-align:center"><img src="Toan_khoa/mascot-vui.png" alt="Gấu trúc mascot vui mừng" style="width:150px;margin:0 auto"><h2 style="font-size:26px;margin:6px 0">Bạn đã hoàn thành Bài 1!</h2><p class="muted">AI小语，你好！ Bạn đã học xong lời chào, cảm ơn và tạm biệt.</p><div class="row" style="justify-content:center;margin-top:16px"><button class="btn soft" data-go="0">Học lại từ đầu</button><button class="btn primary" data-close>Đóng</button></div></div>');
  d.setAttribute('aria-label', 'Hoàn thành bài');
}
