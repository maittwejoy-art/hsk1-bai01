'use strict';
/* ===== Dùng chung cho các màn ===== */
function head(title, zh, py, desc) {
  return '<header class="head"><h1>' + title + '</h1>' + (zh ? '<p class="sub"><span class="zh" lang="zh-Hans">' + zh + '</span><span class="py">' + (py || '') + '</span></p>' : '') + (desc ? '<p class="lead">' + desc + '</p>' : '') + '</header>';
}
function dockHtml(src) { return '<div class="dock"><img id="mascot" src="' + src + '" alt="Gấu trúc mascot của Tiếng Trung Thư Mẫn"></div>'; }
function setMascot(src) {
  const m = $('#mascot'); if (!m) return;
  if (m.getAttribute('src') !== src) m.setAttribute('src', src);
  if (!reduceMotion()) { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
}
const MASCOT = { chao: 'Toan_khoa/mascot-chao.png', vui: 'Toan_khoa/mascot-vui.png', cod: 'Toan_khoa/mascot-codong.png', nghi: 'Toan_khoa/mascot-nghi.png' };

/* ===== Game ghép đôi dùng cho Màn 10 (câu 7) và Màn 12 ===== */
function PairGame(host, pairs, o) {
  o = o || {}; let sel = null, matched = 0, moves = 0;
  const L = shuffle(pairs), R = shuffle(pairs);
  host.innerHTML = '<div class="game"><div class="gcol">' + L.map(p => '<button class="gbtn z" data-id="' + p.id + '" data-s="L" lang="zh-Hans">' + p.zh + '</button>').join('') + '</div><div class="gcol">' + R.map(p => '<button class="gbtn" data-id="' + p.id + '" data-s="R">' + p.vi + '</button>').join('') + '</div></div>';
  host.onclick = e => {
    const b = e.target.closest('.gbtn'); if (!b || b.classList.contains('gone') || b.classList.contains('good')) return;
    if (b.dataset.s === 'L') {
      $$('.gbtn[data-s="L"]', host).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b;
      if (o.onPick) o.onPick(b.dataset.id); return;
    }
    if (!sel) { toast('Chọn chữ Hán trước, rồi chọn nghĩa tiếng Việt.'); return; }
    moves++;
    if (sel.dataset.id === b.dataset.id) {
      const a = sel; sel = null; a.classList.remove('sel'); a.classList.add('good'); b.classList.add('good'); SFX.ok(); matched++;
      setTimeout(() => { a.classList.add('gone'); b.classList.add('gone'); }, reduceMotion() ? 0 : 500);
      if (o.onMove) o.onMove(moves, pairs.length - matched);
      if (matched === pairs.length && o.onDone) setTimeout(() => o.onDone(moves), reduceMotion() ? 0 : 600);
    } else {
      const a = sel; sel = null; a.classList.remove('sel'); SFX.no();
      [a, b].forEach(x => { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 350); });
      if (o.onWrong) o.onWrong(); if (o.onMove) o.onMove(moves, pairs.length - matched);
    }
  };
}

/* ===== Bộ làm bài trắc nghiệm có phản hồi và làm lại ===== */
function Quiz(host, cfg) {
  const qs = cfg.questions; let i = 0; let st = { right: 0, wrong: [] };
  const bar = () => '<div class="qhead"><span>Câu ' + (i + 1) + '/' + qs.length + '</span><div class="bar2" aria-hidden="true"><i style="width:' + (i / qs.length * 100) + '%"></i></div></div>';
  const state = s => { if (cfg.onState) cfg.onState(s); };
  const fb = () => $('.fb', host);
  function say(cls, html) { const f = fb(); f.className = 'fb ' + cls; f.innerHTML = html; }
  function nextBtn() {
    const last = i === qs.length - 1;
    $('.qfoot', host).insertAdjacentHTML('beforeend', '<button class="btn primary" data-n>' + (last ? (cfg.score ? 'Xem kết quả' : 'Hoàn thành') : 'Tiếp tục') + '</button>');
    const n = $('[data-n]', host); n.onclick = () => { i++; draw(); }; n.focus({ preventScroll: true });
  }
  function won(q) {
    q._done = true; if (q._att === 0) st.right++; else if (st.wrong.indexOf(q) < 0) st.wrong.push(q);
    SFX.ok(); state('right');
    say('ok', 'Chính xác!' + (cfg.rightExtra ? '<span class="more">' + cfg.rightExtra(q) + '</span>' : '')); nextBtn();
  }
  function revealed(q) {
    q._done = true; if (st.wrong.indexOf(q) < 0) st.wrong.push(q); state('wrong');
    say('no', 'Đáp án đúng đã được tô xanh.<span class="more">' + (q.why || '') + '</span>' + (cfg.rightExtra ? '<span class="more">' + cfg.rightExtra(q) + '</span>' : '')); nextBtn();
  }
  function wrongFx(q) {
    q._att++; SFX.no(); state('wrong'); if (cfg.onWrong) cfg.onWrong(q);
    if (cfg.pyHintAt && q.line && q._att >= cfg.pyHintAt && !$('[data-hint]', host)) {
      $('.qfoot', host).insertAdjacentHTML('afterbegin', '<button class="btn soft" data-hint>Gợi ý pinyin</button>');
      $('[data-hint]', host).onclick = e => { e.currentTarget.outerHTML = '<span class="chip">Pinyin: <span class="pyx">' + q.line.py + '</span></span>'; };
    }
  }
  function hintText(q) { return (cfg.hintAt && q._att >= cfg.hintAt && q.hint) ? q.hint : ''; }

  function drawMC(q, body) {
    const opts = q.shuffle ? shuffle(q.o) : q.o;
    body.innerHTML = '<div class="opts">' + opts.map((o, k) => '<button class="opt" data-k="' + k + '"' + (cfg.gated && cfg.gated() ? ' aria-disabled="true"' : '') + '><span class="mk" aria-hidden="true"></span><span class="ot' + (q.zhOpts ? ' z' : '') + '"' + (q.zhOpts ? ' lang="zh-Hans"' : '') + '>' + o.t + '</span>' + (o.s ? '<span class="os py">' + o.s + '</span>' : '') + '</button>').join('') + '</div>';
    $$('.opt', body).forEach(b => b.onclick = () => {
      if (cfg.gated && cfg.gated()) { if (cfg.onGate) cfg.onGate(); return; }
      if (q._done || b.disabled) return;
      const o = opts[+b.dataset.k];
      if (o.ok) { b.classList.add('ok'); $$('.opt', body).forEach(x => x.disabled = true); won(q); return; }
      b.classList.add('no', 'shake'); b.disabled = true; setTimeout(() => b.classList.remove('shake'), 350);
      wrongFx(q);
      if (cfg.revealAt && q._att >= cfg.revealAt) {
        $$('.opt', body).forEach((x, k) => { x.disabled = true; if (opts[k].ok) x.classList.add('ok'); }); revealed(q);
      } else {
        const h = hintText(q); say('no', 'Chưa đúng. Chọn lại nhé.' + (h ? '<span class="more">' + h + '</span>' : ''));
      }
    });
  }

  function drawOrder(q, body) {
    let bank = shuffle(q.tiles.map((t, idx) => ({ t, idx }))), sel = [], locked = false;
    const render = () => {
      body.innerHTML = '<div class="tray" aria-label="Câu của bạn">' + (sel.length ? sel.map(x => '<button class="tile on" data-i="' + x.idx + '" data-w="t" lang="zh-Hans">' + x.t + '</button>').join('') : '<span class="muted">Chạm các mảnh bên dưới theo thứ tự</span>') + (q._done ? '<span class="zh endmark">！</span>' : '') + '</div><div class="bank">' + bank.map(x => '<button class="tile" data-i="' + x.idx + '" data-w="b" lang="zh-Hans">' + x.t + '</button>').join('') + '</div>';
      $$('.tile', body).forEach(b => b.onclick = () => {
        if (q._done || locked) return; const idx = +b.dataset.i;
        if (b.dataset.w === 'b') { const x = bank.find(y => y.idx === idx); bank = bank.filter(y => y !== x); sel.push(x); }
        else { const x = sel.find(y => y.idx === idx); sel = sel.filter(y => y !== x); bank.push(x); }
        render(); if (sel.length === q.tiles.length) check();
      });
    };
    const check = () => {
      if (sel.every((x, k) => x.t === q.tiles[k])) { q._done = true; render(); $$('.tile', body).forEach(x => x.disabled = true); won(q); return; }
      locked = true; const tr = $('.tray', body); tr.classList.add('shake'); wrongFx(q);
      const reveal = cfg.revealAt && q._att >= cfg.revealAt;
      setTimeout(() => {
        tr.classList.remove('shake');
        if (reveal) { sel = q.tiles.map((t, idx) => ({ t, idx })); bank = []; q._done = true; render(); $$('.tile', body).forEach(x => x.disabled = true); revealed(q); }
        else { bank = bank.concat(sel); sel = []; locked = false; render(); const h = hintText(q); say('no', 'Chưa đúng. Thử sắp xếp lại nhé.' + (h ? '<span class="more">' + h + '</span>' : '')); }
      }, reduceMotion() ? 0 : 450);
    };
    render();
  }

  function drawPair(q, body) {
    PairGame(body, q.pairs, {
      onWrong: () => { wrongFx(q); say('no', 'Chưa khớp. Cặp vừa chọn đã bỏ chọn, thử lại nhé.'); },
      onDone: () => won(q)
    });
  }

  function draw() {
    if (i >= qs.length) { finish(); return; }
    const q = qs[i]; q._att = 0; q._done = false; state('idle');
    host.innerHTML = bar() + (cfg.header ? cfg.header(q, i) : '') + '<h2 class="qtext">' + q.q + '</h2><div class="qbody"></div><div class="fb" role="status" aria-live="polite"></div><div class="qfoot"></div>';
    const body = $('.qbody', host);
    if (q.type === 'order') drawOrder(q, body); else if (q.type === 'pair') drawPair(q, body); else drawMC(q, body);
  }
  function finish() {
    if (cfg.doneId) markDone(cfg.doneId);
    const n = qs.length; const all = st.right === n; state(all ? 'right' : 'wrong');
    if (cfg.score) SFX.done(); else SFX.ok();
    host.innerHTML = '<div class="result"><img src="' + (all || !cfg.score ? MASCOT.vui : MASCOT.cod) + '" alt="">' +
      (cfg.score ? '<h2>' + st.right + '/' + n + ' câu đúng ngay lần đầu</h2><p class="muted">' + (all ? 'Tuyệt vời! Bạn nắm chắc phần này.' : 'Xem lại các câu dưới đây rồi làm lại để nhớ chắc hơn.') + '</p>' + (st.wrong.length ? '<div class="wrongs">' + st.wrong.map(q => '<div><b>' + q.q + '</b><br>Đáp án: <span lang="zh-Hans">' + q.ans + '</span>' + (q.why ? '<br><span class="muted">' + q.why + '</span>' : '') + '</div>').join('') + '</div>' : '') : '<h2>Khởi động xong!</h2><p class="muted">Bạn đã sẵn sàng học từ mới.</p>') +
      '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn soft" data-re>Làm lại</button><button class="btn primary" data-nx>' + cfg.nextLabel + '</button></div></div>';
    $('[data-re]', host).onclick = () => { i = 0; st = { right: 0, wrong: [] }; if (cfg.onRestart) cfg.onRestart(); draw(); };
    $('[data-nx]', host).onclick = () => go(cur + 1);
  }
  draw();
}

/* ===== Màn 1: Mở bài ===== */
function S1(sh) {
  sh.innerHTML = '<div class="hero"><div class="hero-txt">' +
    '<p class="lessonno"><span>Bài 1</span><span class="kz" lang="zh-Hans">第一课</span></p>' +
    '<h1 class="zh-title" lang="zh-Hans">AI小语，你好！</h1>' +
    '<p class="py big">AI Xiǎoyǔ, nǐ hǎo!</p><p class="vi-title">Xin chào, AI Tiểu Ngữ!</p>' +
    '<div class="goals"><h2>Mục tiêu bài học</h2><ul><li><span>Nghe hiểu và dùng được câu chào hỏi, cảm ơn, tạm biệt lịch sự.</span></li><li><span>Biết dùng <span class="zh" lang="zh-Hans">您</span> khi nói với người lớn tuổi hoặc người cần tôn trọng.</span></li></ul></div>' +
    '<div class="row"><button class="btn primary big" data-act="start">Bắt đầu học</button>' + trackBtn('d1', '01-1', 'Nghe lời chào') + '</div></div>' +
    '<figure class="hero-art"><img class="scene" src="Bai_01/L1-office-greeting.webp" alt="Cô Vương ngồi ở bàn làm việc vẫy tay chào Tiểu Ngữ trong văn phòng"><figcaption>Cô Vương (bên trái) chào AI Tiểu Ngữ (bên phải).</figcaption><img class="mascot wave" src="Toan_khoa/mascot-chao.png" alt="Gấu trúc mascot vẫy tay chào"></figure></div>';
  $('[data-act="start"]', sh).onclick = () => go(1);
}

/* ===== Màn 2: Khởi động =====
   Phần 1: ghép 3 ảnh tình huống với câu chào phù hợp. Phần 2: 3 câu trắc nghiệm.
   Trạm chỉ sáng "đã hoàn thành" khi học viên làm xong cả hai phần. */
const MATCH_SCENES = [
  { id: 'office', img: 'Bai_01/L1-office-greeting.webp', alt: 'Văn phòng: cô Vương chào Tiểu Ngữ', name: 'Chào ở văn phòng' },
  { id: 'class', img: 'Bai_01/L1-class-greeting.webp', alt: 'Lớp học: cô Vương chào cả lớp', name: 'Chào cả lớp' },
  { id: 'bye', img: 'Bai_01/L1-thanks-bye.webp', alt: 'Cuối giờ: cảm ơn và tạm biệt', name: 'Cảm ơn và tạm biệt' }
];
const MATCH_PHRASES = [
  { id: 'office', zh: 'AI小语，你好！' },
  { id: 'class', zh: '大家好！' },
  { id: 'bye', zh: '谢谢！老师，再见！' }
];
function S2(sh) {
  sh.innerHTML = head('Khởi động: bạn sẽ nói gì?', '热身', 'rèshēn · khởi động') + '<div id="s2host"></div>';
  const host = $('#s2host', sh);
  function phaseMatch() {
    let selS = null, selP = null, ok = 0;
    host.innerHTML = '<h2>1. Ghép tình huống với câu chào</h2><p class="muted" style="margin-top:6px">Chạm một ảnh, rồi chạm câu chào phù hợp (hoặc ngược lại).</p>' +
      '<div class="match">' + shuffle(MATCH_SCENES).map(c => '<button class="scn" data-id="' + c.id + '" aria-label="' + c.name + '"><img src="' + c.img + '" alt="' + c.alt + '"><span class="slot">' + c.name + ': chạm để ghép</span></button>').join('') + '</div>' +
      '<div class="phr" role="group" aria-label="Các câu chào">' + shuffle(MATCH_PHRASES).map(p => '<button class="tile" data-id="' + p.id + '" lang="zh-Hans">' + p.zh + '</button>').join('') + '</div><div class="fb" role="status" aria-live="polite"></div><div class="qfoot"></div>';
    const fb = $('.fb', host);
    const attempt = () => {
      if (!selS || !selP) return;
      const S = selS, P = selP; selS = selP = null; S.classList.remove('sel'); P.classList.remove('sel');
      if (S.dataset.id === P.dataset.id) {
        S.classList.add('good'); S.disabled = true; P.classList.add('used'); P.disabled = true; ok++; SFX.ok();
        $('.slot', S).innerHTML = '<span class="zh" lang="zh-Hans">' + MATCH_PHRASES.find(p => p.id === P.dataset.id).zh + '</span>';
        fb.className = 'fb ok'; fb.textContent = 'Đúng rồi!';
        if (ok === MATCH_SCENES.length) {
          fb.textContent = 'Chính xác! Bạn đã ghép đúng cả 3 tình huống.';
          $('.qfoot', host).innerHTML = '<button class="btn primary" data-n>Sang 3 câu hỏi</button>';
          const n = $('[data-n]', host); n.onclick = phaseQuiz; n.focus({ preventScroll: true });
        }
      } else {
        SFX.no(); fb.className = 'fb no'; fb.textContent = 'Chưa khớp. Nhìn lại người nói và tình huống rồi chọn lại nhé.';
        [S, P].forEach(x => { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 350); });
      }
    };
    $$('.scn', host).forEach(b => b.onclick = () => { if (b.disabled) return; if (selS) selS.classList.remove('sel'); selS = b; b.classList.add('sel'); attempt(); });
    $$('.phr .tile', host).forEach(b => b.onclick = () => { if (b.disabled) return; if (selP) selP.classList.remove('sel'); selP = b; b.classList.add('sel'); attempt(); });
  }
  function phaseQuiz() {
    host.innerHTML = '<div class="qlayout"><div class="qtop"></div><div class="qmain" id="qhost"></div>' + dockHtml(MASCOT.chao) + '</div>';
    Quiz($('#qhost', host), {
      questions: Q_WARM, score: false, nextLabel: 'Sang phần Từ mới', doneId: 'khoi-dong',
      header: q => '<img class="scene-sm" src="' + q.img + '" alt="' + q.alt + '">',
      onState: s => setMascot(s === 'right' ? MASCOT.vui : s === 'wrong' ? MASCOT.cod : MASCOT.chao),
      rightExtra: q => segBtn('q2:' + q.ans, q.aud[0], q.aud[1], q.aud[2], 'Nghe câu đúng')
    });
  }
  phaseMatch();
}

/* ===== Màn 3: Từ mới ===== */
function cardHtml(w) {
  return '<div class="fcw' + '' + '" data-w="' + w.id + '"><button class="fc" aria-pressed="false" aria-label="Thẻ ' + w.zh + ' ' + w.py + '. Bấm để lật xem nghĩa"><span class="face front"><span class="big" lang="zh-Hans">' + w.zh + '</span><span class="py">' + w.py + '</span></span><span class="face back"><span class="vi' + (w.vi.length > 30 ? ' long' : '') + '">' + w.vi + '</span><span class="pos">' + w.pos + '</span>' + (w.note ? '<span class="note">' + w.note + '</span>' : '') + '</span></button>' + segPlay('w:' + w.id, w.file, w.seg[0][0], w.seg[0][1], 'Nghe ' + w.zh) + '</div>';
}
function S3(sh) {
  const grp = g => { const G = GROUPS[g], ws = WORDS.filter(w => w.g === g); return '<section class="group" id="grp' + g + '"><div class="group-h"><h2>' + G.title + ' · ' + ws.length + ' từ</h2>' + trackBtn(G.key, G.file, 'Nghe nhóm') + '</div><div class="progress-line" aria-hidden="true"><i id="pl' + g + '"></i></div><div class="cards">' + ws.map(cardHtml).join('') + '</div></section>'; };
  sh.innerHTML = head('Từ mới', '生词', 'shēngcí · thẻ từ mới', 'Bấm thẻ để lật xem nghĩa. Bấm “Nghe nhóm” để nghe từng bài khoá.') +
    '<div class="tools"><button class="btn primary audio-btn" data-act="chain" data-pk="all" aria-pressed="false"><span class="l-play">' + ICON_PLAY + '<span>Nghe cả bảng</span></span><span class="l-stop">' + ICON_STOP + '<span>Dừng</span></span></button><button class="btn soft" data-act="flipall">Lật hết</button><button class="btn soft" data-act="unflip">Úp hết</button>' + pyBtn() + '</div>' +
    grp(1) + grp(2) + grp(3);
  /* mọi thẻ cao bằng nhau: lấy chiều cao tự nhiên lớn nhất của cả màn */
  const equalize = () => { const cs = $$('.cards', sh); cs.forEach(c => { c.style.gridAutoRows = 'auto'; }); const h = Math.max(...$$('.fcw', sh).map(c => c.getBoundingClientRect().height)); cs.forEach(c => { c.style.gridAutoRows = Math.ceil(h) + 'px'; }); };
  requestAnimationFrame(equalize); setTimeout(equalize, 400); if (document.fonts) document.fonts.ready.then(equalize);
  window.addEventListener('resize', equalize); CLEAN.push(() => window.removeEventListener('resize', equalize));
  const flip = (c, v) => { const on = v == null ? !c.classList.contains('on') : v; c.classList.toggle('on', on === true); $('.fc', c).setAttribute('aria-pressed', on === true ? 'true' : 'false'); };
  sh.addEventListener('click', e => {
    const fc = e.target.closest('.fc');
    if (fc) { flip(fc.parentElement); SFX.flip(); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'flipall') { $$('.fcw', sh).forEach(c => flip(c, true)); SFX.flip(); }
    if (a.dataset.act === 'unflip') { $$('.fcw', sh).forEach(c => flip(c, false)); SFX.flip(); }
    if (a.dataset.act === 'chain') { if (AUDIO.isPlaying('all')) { AUDIO.stop('user'); return; } chain(1); }
  });
  /* Nghe cả bảng: phát g1→g2→g3, chỉ nút "Nghe cả bảng" (mark = 'all') đổi sang "Dừng" */
  function chain(g) {
    if (g > 3) return; const G = GROUPS[g];
    AUDIO.play(G.key, G.file, { mark: 'all', onEnd: why => { if (why === 'ended') chain(g + 1); } });
  }
  [1, 2, 3].forEach(g => {
    const ws = WORDS.filter(w => w.g === g), box = $('#grp' + g, sh);
    AUDIO.hook(GROUPS[g].key, {
      onTick: (t, d) => {
        box.classList.add('now'); $('#pl' + g, sh).style.width = (d ? Math.min(100, t / d * 100) : 0) + '%';
        /* tô sáng thẻ chỉ ở chế độ kiểm tra (mốc chưa xác minh). Loa của thẻ giữ trạng thái riêng. */
        if (CFG.verify) ws.forEach(w => { const c = $('.fcw[data-w="' + w.id + '"]', sh); c.classList.toggle('cardnow', w.seg.some(s => t >= s[0] - 0.05 && t <= s[1] + 0.1)); });
      },
      onEnd: () => { box.classList.remove('now'); $('#pl' + g, sh).style.width = '0'; $$('.cardnow', box).forEach(c => c.classList.remove('cardnow')); }
    });
  });
}

/* ===== Màn 4: Chữ Hán (tuỳ chọn) ===== */
function S4(sh) {
  const COLORS = [['#3a2f46', 'Bút tím đậm'], ['#4f6636', 'Bút xanh lá'], ['#6a4a96', 'Bút tím'], ['#b84a44', 'Bút đỏ']];
  sh.innerHTML = head('Chữ Hán: 好 và 们', '汉字', 'hànzì · chữ Hán') +
    '<div class="hz-grid">' + HANZI.map((h, k) => '<div class="hz" data-k="' + k + '"><div class="hz-stage"><div class="hz-char" lang="zh-Hans">' + h.zh + '</div><div class="parts">' + h.parts.map((p, j) => (j ? '<span class="plus">+</span>' : '') + '<div class="part"><span class="zh" lang="zh-Hans">' + p[0] + '</span><small>' + p[1] + ' · ' + p[2] + '</small></div>').join('') + '</div></div>' +
      '<h3><span lang="zh-Hans">' + h.zh + '</span> <span class="py">' + h.py + '</span> · ' + h.strokes + ' nét</h3><p class="muted"><b>Mẹo nhớ:</b> ' + h.tip + '</p>' +
      '<div class="row" style="margin-top:10px"><button class="btn soft" data-act="split">Tách chữ</button><button class="btn soft" data-act="try" data-z="' + h.zh + '">Viết thử</button>' + segPlay('hz:' + k, h.file, h.seg[0], h.seg[1], 'Nghe ' + h.zh) + '</div></div>').join('') + '</div>' +
    '<div class="board-wrap"><h2>Bảng trắng: viết thử</h2><div class="row" style="margin:8px 0">' + COLORS.map((c, k) => '<button class="pen" data-c="' + c[0] + '" aria-pressed="' + (k === 0) + '" aria-label="' + c[1] + '" style="background:' + c[0] + '"></button>').join('') + '<button class="btn soft" data-act="ghost">Chữ mẫu: bật</button><button class="btn soft" data-act="clear">Xoá bảng</button><button class="btn soft" data-act="replay">Phát lại nét</button></div><div class="board"><div class="ghost" id="ghost" lang="zh-Hans">好</div><div id="hw" aria-hidden="true"></div><canvas id="cv" aria-label="Bảng trắng, dùng ngón tay hoặc chuột để viết"></canvas></div></div>';
  const cv = $('#cv', sh), ctx = cv.getContext('2d'); let color = COLORS[0][0], draw = false, W0 = 0;
  const size = () => { const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (Math.round(r.width) === W0) return; W0 = Math.round(r.width); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 7; };
  size(); const onR = () => size(); window.addEventListener('resize', onR); CLEAN.push(() => window.removeEventListener('resize', onR));
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { draw = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } const [x, y] = pt(e); ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke(); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (!draw) return; const [x, y] = pt(e); ctx.lineTo(x, y); ctx.stroke(); e.preventDefault(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { draw = false; }));
  /* Hoạt hình thứ tự nét: dùng thư viện Hanzi Writer + dữ liệu nét (cần mạng); không có mạng thì chỉ hiện chữ mẫu mờ */
  let curZ = HANZI[0].zh, writer = null, wz = null;
  function loadHW() {
    if (window.HanziWriter) return Promise.resolve();
    return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
  }
  function strokes(z) {
    curZ = z; const g = $('#ghost', sh); g.textContent = z;
    loadHW().then(() => {
      const box = $('#hw', sh), sz = Math.min(box.clientHeight, box.clientWidth) || 220;
      if (!writer || wz !== z) {
        box.innerHTML = ''; wz = z;
        writer = HanziWriter.create(box, z, { width: sz, height: sz, padding: 12, showOutline: true, outlineColor: '#ddd5e8', strokeColor: '#3a2f46', radicalColor: '#6a4a96', strokeAnimationSpeed: 0.9, delayBetweenStrokes: 350,
          onLoadCharDataError: () => { g.style.opacity = 1; toast('Chưa tải được dữ liệu nét của chữ này. Cần có mạng.'); } });
      }
      g.style.opacity = 0; writer.animateCharacter();
    }).catch(() => { g.style.opacity = 1; toast('Cần có mạng để xem hoạt hình thứ tự nét. Bạn vẫn có thể viết theo chữ mẫu mờ.'); });
  }
  sh.addEventListener('click', e => {
    const pen = e.target.closest('.pen'); if (pen) { color = pen.dataset.c; $$('.pen', sh).forEach(p => p.setAttribute('aria-pressed', p === pen)); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'split') { const hz = a.closest('.hz'), on = hz.classList.toggle('split'); a.textContent = on ? 'Ghép lại' : 'Tách chữ'; SFX.flip(); }
    if (a.dataset.act === 'try') { strokes(a.dataset.z); $('.board', sh).scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }); }
    if (a.dataset.act === 'replay') strokes(curZ);
    if (a.dataset.act === 'clear') ctx.clearRect(0, 0, cv.width, cv.height);
    if (a.dataset.act === 'ghost') { const g = $('#ghost', sh), on = g.style.display === 'none'; g.style.display = on ? '' : 'none'; a.textContent = on ? 'Chữ mẫu: bật' : 'Chữ mẫu: tắt'; }
  });
}

/* ===== Màn 5: Mẫu câu ===== */
function S5(sh) {
  const rowHtml = (r, extra) => '<div class="prow" data-id="' + r.id + '">' + (r.file && !r.none ? segPlay('p:' + r.id, r.file, r.seg[0], r.seg[1], 'Nghe ' + (r.zh || r.res)) : ttsPlay('p:' + r.id, r.res, 'Nghe ' + r.res)) + '<button class="t" data-act="row">' + extra + '</button></div>';
  sh.innerHTML = head('Mẫu câu', '句型', 'jùxíng · chào theo người nghe') +
    '<div class="tools"><button class="btn soft" data-act="guess">Nói với ai? (ẩn nghĩa)</button>' + pyBtn() + '</div>' +
    '<h2 style="margin:6px 0 10px">Chào theo người nghe</h2><div class="pat" id="pat1">' + PAT1.map(r => rowHtml(r, '<span class="zh" lang="zh-Hans">' + r.zh + '</span><span class="py">' + r.py + '</span><span class="vi">' + r.vi + '</span>' + (r.note ? '<span class="note">' + r.note + '</span>' : ''))).join('') + '</div>' +
    '<h2 style="margin:6px 0 10px">Thêm <span class="zh" lang="zh-Hans">们</span> để chỉ số nhiều</h2><div class="pat" id="pat2">' + PAT2.map(r => rowHtml(r, '<span class="men-row"><span class="zh" style="font-size:32px" lang="zh-Hans">' + r.base + '</span><span class="plus" aria-hidden="true"> + </span><span class="zh flyin" style="font-size:32px" lang="zh-Hans">们</span><span class="eq" aria-hidden="true">→</span><span class="res" lang="zh-Hans">' + r.res + '</span></span><span class="py">' + r.py + '</span><span class="vi">' + r.vi + '</span>' + '')).join('') + '</div>';
  $$('#pat2 .flyin', sh).forEach((f, k) => { f.style.animationDelay = (k * 0.25) + 's'; });
  const p1 = $('#pat1', sh);
  sh.addEventListener('click', e => {
    const g = e.target.closest('[data-act="guess"]');
    if (g) { const on = p1.classList.toggle('guess'); $$('.prow', p1).forEach(r => r.classList.remove('rev')); g.textContent = on ? 'Hiện nghĩa tất cả' : 'Nói với ai? (ẩn nghĩa)'; return; }
    const t = e.target.closest('[data-act="row"]'); if (!t) return;
    const row = t.parentElement; $$('.prow', sh).forEach(r => r.classList.remove('sel')); row.classList.add('sel');
    if (row.closest('#pat1')) row.classList.toggle('rev');
    const f = $('.flyin', row); if (f && !reduceMotion()) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; }
    if (CFG.verify) { const pb = $('[data-aud="seg"]', row); if (pb) pb.click(); }
  });
}

'use strict';
/* ===== Màn 6, 7, 8: Hội thoại ===== */
function dialogScreen(d) {
  return function (sh) {
    const lineHtml = (l, i) => {
      const R = ROLES[l.r];
      const zh = l.nin ? l.zh.replace('您', '<button class="nin" data-act="nin" aria-expanded="false" aria-controls="ninNote" lang="zh-Hans">您</button>') : l.zh;
      return '<div class="line' + (i % 2 ? ' r' : '') + '" data-i="' + i + '"><div class="avw"><div class="av"><img src="' + R.img + '" alt="' + R.alt + '"></div><div class="who">' + R.zh + '<br>' + R.vi + '</div></div>' +
        '<div class="bub" data-act="bub"><div class="cnt"><div class="zrow"><div class="z" lang="zh-Hans">' + zh + '</div>' + segPlay(d.id + ':' + i, d.file, l.seg[0], l.seg[1], 'Nghe lượt ' + (i + 1)) + '</div><div class="py">' + l.py + '</div><div class="vi">' + l.vi + '</div></div></div></div>';
    };
    sh.innerHTML = head(d.title, d.zh, d.py, d.sub) +
      '<div class="two"><img class="scene-big" src="' + d.scene + '" alt="' + d.alt + '"><div class="dcol vi-off" data-vi-scope>' +
      '<div class="tools">' + trackBtn(d.key, d.file, 'Nghe cả bài') + viBtn(false, 'Ẩn nghĩa', 'Hiện nghĩa') + pyBtn() + '<button class="btn soft" data-act="roleplay" aria-pressed="false">Đóng vai</button></div>' +
      '<div class="progress-line" aria-hidden="true"><i id="dprog"></i></div>' +
      '<div id="rolebox"></div><div class="dlg">' + d.lines.map(lineHtml).join('') + '</div>' +
      (d.id === 'd2' ? '<div class="tip" id="ninNote" hidden><b>您</b> là cách nói kính trọng của <b>你</b>. Dùng với thầy cô, người lớn tuổi.</div>' : '') + '</div></div>';
    const rows = $$('.line', sh);
    AUDIO.hook(d.key, {
      onTick: (t, dur) => {
        $('#dprog', sh).style.width = (dur ? Math.min(100, t / dur * 100) : 0) + '%';
        if (CFG.verify) d.lines.forEach((l, i) => rows[i].classList.toggle('on', t >= l.seg[0] - 0.1 && t <= l.seg[1] + 0.15));
      },
      onEnd: () => { $('#dprog', sh).style.width = '0'; rows.forEach(r => r.classList.remove('on')); }
    });
    const clearMine = () => rows.forEach(r => r.classList.remove('mine'));
    sh.addEventListener('click', e => {
      if (e.target.closest('[data-aud]')) return;   /* bấm loa không kích hoạt bong bóng */
      const nin = e.target.closest('[data-act="nin"]');
      if (nin) { const note = $('#ninNote', sh), open = note.hidden; note.hidden = !open; nin.setAttribute('aria-expanded', open); }
      const a = e.target.closest('[data-act]'); if (!a) return;
      const act = a.dataset.act;
      if (act === 'bub') {
        const row = a.closest('.line');
        if (row.classList.contains('mine')) { row.classList.remove('mine'); return; }
        rows.forEach(r => r.classList.remove('on')); row.classList.add('on');
        if (CFG.verify) { const pb = $('[data-aud="seg"]', row); if (pb && !AUDIO.isPlaying(pb.dataset.pk)) pb.click(); }
      }
      if (act === 'roleplay') {
        const box = $('#rolebox', sh);
        if (box.innerHTML) { box.innerHTML = ''; clearMine(); a.setAttribute('aria-pressed', 'false'); return; }
        a.setAttribute('aria-pressed', 'true');
        box.innerHTML = '<div class="rolebox"><b>Chọn vai của bạn, lời của vai đó sẽ bị làm mờ:</b><div class="row">' + d.roles.map(r => '<button class="btn soft" data-act="role" data-r="' + r + '" aria-pressed="false">' + ROLES[r].zh + ' (' + ROLES[r].vi + ')</button>').join('') + '</div><div class="row"><button class="btn primary" data-act="answers">Xem đáp án</button><button class="btn soft" data-act="exit">Thoát đóng vai</button></div><p class="muted">' + (CFG.verify ? 'Chạm lời của bạn kia để nghe, nói lượt của bạn rồi chạm vào chỗ làm mờ để xem.' : 'Phát riêng lời của bạn kia: Cần đối chiếu (bật “Kiểm tra audio” để thử). Hãy bấm “Nghe cả bài” trước, rồi tự nói lượt của bạn.') + '</p></div>';
      }
      if (act === 'role') { $$('[data-act="role"]', sh).forEach(b => b.setAttribute('aria-pressed', b === a)); rows.forEach((r, i) => r.classList.toggle('mine', d.lines[i].r === a.dataset.r)); }
      if (act === 'answers') clearMine();
      if (act === 'exit') { $('#rolebox', sh).innerHTML = ''; clearMine(); $('[data-act="roleplay"]', sh).setAttribute('aria-pressed', 'false'); }
    });
  };
}

/* ===== Màn 9: Luyện nghe (cần cắt từng câu, nên chờ xác minh timestamp) ===== */
function S9(sh) {
  sh.innerHTML = head('Luyện nghe', '听力', 'tīnglì · luyện nghe', 'Nghe rồi chọn đáp án. Chữ Hán, pinyin và nghĩa chỉ hiện sau khi bạn trả lời xong.') +
    '<div class="qlayout"><div class="qtop"></div><div class="qmain" id="qhost"></div>' + dockHtml(MASCOT.nghi) + '</div>';
  const g = $('[data-act="enableverify"]', sh); if (g) g.onclick = () => setVerify(true);
  Quiz($('#qhost', sh), {
    questions: Q_LISTEN.map(q => Object.assign({}, q)), score: true, nextLabel: 'Sang phần Luyện tập', pyHintAt: 1, revealAt: 3, doneId: 'luyen-nghe',
    header: (q, i) => '<div class="listen">' + segBtn('l9:' + i + ':n', q.aud[0], q.aud[1], q.aud[2], 'Nghe') + segBtn('l9:' + i + ':r', q.aud[0], q.aud[1], q.aud[2], 'Nghe lại') + segBtn('l9:' + i + ':s', q.aud[0], q.aud[1], q.aud[2], 'Nghe chậm', 0.75) + '</div>',
    rightExtra: q => '<span class="revealcard"><span class="zh" lang="zh-Hans">' + q.line.zh + '</span> <span class="py">' + q.line.py + '</span><br>' + q.line.vi + '</span>',
    onState: s => setMascot(s === 'right' ? MASCOT.vui : s === 'wrong' ? MASCOT.cod : MASCOT.nghi)
  });
}

/* ===== Màn 10: Luyện tập ===== */
function S10(sh) {
  sh.innerHTML = head('Luyện tập', '练习', 'liànxí · bài tập') + '<div class="qlayout"><div class="qtop"></div><div class="qmain" id="qhost"></div>' + dockHtml(MASCOT.vui) + '</div>';
  PROG.quizErr = 0;
  Quiz($('#qhost', sh), {
    questions: Q_PRACTICE.map(q => Object.assign({}, q)), score: true, hintAt: 2, revealAt: 3, nextLabel: 'Sang phần Văn hoá', doneId: 'luyen-tap',
    onWrong: () => { PROG.quizErr++; }, onRestart: () => { PROG.quizErr = 0; },
    onState: s => setMascot(s === 'wrong' ? MASCOT.cod : MASCOT.vui)
  });
}

/* ===== Màn 11: Văn hoá và phát âm ===== */
function S11(sh) {
  const T = TWISTER;
  sh.innerHTML = head('Văn hoá và phát âm', '文化', 'wénhuà · văn hoá') +
    '<div class="cul"><div class="card sage"><h2>Khi nào dùng <span class="zh" lang="zh-Hans">您</span>?</h2><p style="margin-top:6px"><span class="zh" lang="zh-Hans">您</span> là cách nói kính trọng của <span class="zh" lang="zh-Hans">你</span>. Chọn từ nào là tuỳ người đối diện.</p><div class="ex"><div><span class="zh" lang="zh-Hans">老师，您好！</span> <span class="py">Lǎoshī, nín hǎo!</span><br><span class="muted">Nói với cô giáo</span></div><div><span class="zh" lang="zh-Hans">你好！</span> <span class="py">Nǐ hǎo!</span><br><span class="muted">Nói với bạn cùng tuổi</span></div></div></div>' +
    '<div class="card vi-off" data-vi-scope><h2>Câu xoắn lưỡi</h2><img class="tw-img" src="Bai_01/L1-horse-flax.webp" alt="Chú ngựa đứng cạnh ruộng cây gai bên đồng cỏ">' +
    '<div class="row">' + trackBtn('tw', T.file, 'Nghe mẫu') + trackBtn('tw-slow', T.file, 'Nghe chậm 0.75×', 0.75) + viBtn(false, 'Ẩn nghĩa', 'Hiện nghĩa') + '</div>' +
    '<div id="twl">' + T.lines.map((l, i) => '<div class="tw-line" data-i="' + i + '"><div class="tx"><div class="zrow"><div class="z" lang="zh-Hans">' + l.zh + '</div>' + segPlay('tw:' + i, T.file, l.seg[0][0], l.seg[1][1], 'Nghe câu ' + (i + 1)) + '</div><div class="py">' + l.py + '</div><div class="vi">' + l.vi + '</div></div></div>').join('') + '</div>' +
    '</div></div>' +
    '<div class="card" style="margin-top:18px"><h2>Bốn thanh điệu</h2><p class="muted">Câu xoắn lưỡi trên là bài tập thanh điệu rất hay: mā, má, mǎ, mà.</p><div class="tones"><div class="tone"><b>mā</b><small>ngang</small></div><div class="tone"><b>má</b><small>lên</small></div><div class="tone"><b>mǎ</b><small>xuống rồi lên</small></div><div class="tone"><b>mà</b><small>xuống</small></div></div></div>';
  const lines = $$('.tw-line', sh);
  const hk = {
    onTick: t => { if (CFG.verify) T.lines.forEach((l, i) => lines[i].classList.toggle('on', [l.seg, l.seg2].some(r => t >= r[0][0] - 0.1 && t <= r[1][1] + 0.15))); },
    onEnd: () => lines.forEach(l => l.classList.remove('on'))
  };
  AUDIO.hook('tw', hk); AUDIO.hook('tw-slow', hk);
}

/* ===== Màn 12: Game ghép từ và tổng kết ===== */
function S12(sh) {
  sh.innerHTML = head('Game ghép từ và tổng kết', '游戏', 'yóuxì · trò chơi') +
    '<div class="gstat"><span class="chip" id="mv">Lượt: 0</span><span class="chip ok" id="left">Còn ' + GAME_PAIRS.length + ' cặp</span><button class="btn soft" data-act="again">Chơi lại</button><button class="btn soft" data-act="skip">Xem tổng kết luôn</button></div>' +
    '<p class="muted" style="margin:0 0 10px">Chọn một chữ Hán, rồi chọn nghĩa tiếng Việt tương ứng.</p><div id="gamehost"></div><div id="sumhost" aria-live="polite"></div>';
  const host = $('#gamehost', sh), sum = $('#sumhost', sh);
  function showSummary(celebrate) {
    sum.innerHTML = '<div class="summary"><img src="' + MASCOT.cod + '" alt="Gấu trúc mascot cổ vũ"><div><h2>Tổng kết: ba điều cần nhớ</h2><ol><li><span class="zh" lang="zh-Hans">你好</span> chào thân mật, <span class="zh" lang="zh-Hans">您好</span> chào kính trọng.</li><li><span class="zh" lang="zh-Hans">谢谢</span> – <span class="zh" lang="zh-Hans">不客气</span>: cảm ơn và đáp lại.</li><li><span class="zh" lang="zh-Hans">再见</span> khi chia tay.</li></ol><div class="row" style="margin-top:12px"><button class="btn soft" data-act="weak">Ôn lại phần yếu</button><button class="btn primary" data-act="finish">Hoàn thành bài</button></div></div></div>';
    if (celebrate) { confetti(); SFX.done(); }
    sum.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'nearest' });
  }
  function newGame() {
    sum.innerHTML = ''; PROG.gameErr = 0; $('#mv', sh).textContent = 'Lượt: 0'; $('#left', sh).textContent = 'Còn ' + GAME_PAIRS.length + ' cặp';
    PairGame(host, GAME_PAIRS, {
      onPick: id => { const w = W[id]; AUDIO.play('gm:' + id, w.file, { start: w.seg[0][0], end: w.seg[0][1], pad: true }); },
      onWrong: () => { PROG.gameErr++; },
      onMove: (m, left) => { $('#mv', sh).textContent = 'Lượt: ' + m; $('#left', sh).textContent = 'Còn ' + left + ' cặp'; },
      onDone: m => { markDone('game'); $('#mv', sh).textContent = 'Xong sau ' + m + ' lượt'; showSummary(true); }
    });
  }
  newGame();
  sh.addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'again') newGame();
    if (a.dataset.act === 'skip') showSummary(false);
    if (a.dataset.act === 'finish') finishLesson();
    if (a.dataset.act === 'weak') {
      const to = PROG.quizErr > PROG.gameErr ? 'luyen-tap' : (PROG.gameErr > 0 ? 'tu-moi' : null);
      if (!to) { toast('Bạn chưa có phần yếu nào. Tuyệt vời!'); return; }
      go(idxOf(to));
    }
  });
}

const SCREENS = [
  { id: 'mo-bai', name: 'Mở bài', render: S1 },
  { id: 'khoi-dong', name: 'Khởi động', render: S2 },
  { id: 'tu-moi', name: 'Từ mới', render: S3 },
  { id: 'chu-han', name: 'Chữ Hán', render: S4, optional: true },
  { id: 'mau-cau', name: 'Mẫu câu', render: S5 },
  { id: 'hoi-thoai-1', name: 'Hội thoại 1', render: dialogScreen(DIALOGS[0]) },
  { id: 'hoi-thoai-2', name: 'Hội thoại 2', render: dialogScreen(DIALOGS[1]) },
  { id: 'hoi-thoai-3', name: 'Hội thoại 3', render: dialogScreen(DIALOGS[2]) },
  { id: 'luyen-nghe', name: 'Luyện nghe', render: S9 },
  { id: 'luyen-tap', name: 'Luyện tập', render: S10 },
  { id: 'van-hoa', name: 'Văn hoá', render: S11 },
  { id: 'game', name: 'Game', render: S12 }
];
initShell();
