(function () {
  const $ = (id) => document.getElementById(id);
  const subjects = window.SUBJECTS || [];
  const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

  let subject = subjects[0];
  let opts = { part: 'all', type: 'all', num: 20, mode: 'practice' };
  let quiz = null; // { items:[{q, order, chosen}], cur, submitted }

  // ---------- tiện ích ----------
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function show(id) {
    ['setup', 'quiz', 'result'].forEach((s) => $(s).classList.toggle('hidden', s !== id));
    window.scrollTo(0, 0);
  }
  function isCorrect(it) {
    if (it.chosen == null) return false;
    return it.q.type === 'tf' ? it.chosen === it.q.answer : it.order[it.chosen] === it.q.answer;
  }
  // Đáp án kiểu "Tất cả đều đúng" luôn giữ nguyên vị trí khi trộn
  const PINNED = /^tất cả (đều|các ý|các đáp án)|^cả [a-d] và|^không có đáp án/i;
  function makeOrder(q) {
    const idx = q.options.map((_, i) => i);
    const free = shuffle(idx.filter((i) => !PINNED.test(q.options[i])));
    return idx.map((i) => (PINNED.test(q.options[i]) ? i : free.shift()));
  }
  // Câu có hình đi kèm từng đáp án (số hình = số đáp án): hình được trộn theo đáp án
  function figsLinked(q) {
    return q.type === 'mc' && q.figs && q.figs.length === q.options.length;
  }
  const HINH_RE = /^Hình \d+/;
  // Nội dung đáp án ở vị trí hiển thị pos (đánh số lại "Hình n" theo thứ tự mới)
  function optText(it, pos) {
    const t = it.q.options[it.order[pos]];
    return figsLinked(it.q) && HINH_RE.test(t) ? t.replace(HINH_RE, 'Hình ' + (pos + 1)) : t;
  }
  // Hình vẽ của câu hỏi (SVG tạo sẵn trong data/figs.js)
  function figsHtml(it) {
    const q = it.q;
    if (!q.figs) return '';
    const list = figsLinked(q) && it.order
      ? it.order.map((oi, pos) => {
          const f = q.figs[oi];
          return { svg: f.svg, label: HINH_RE.test(f.label) ? f.label.replace(HINH_RE, 'Hình ' + (pos + 1)) : f.label };
        })
      : q.figs;
    return list.map((f) => `<figure><div class="fig">${f.svg}</div><figcaption>${esc(f.label)}</figcaption></figure>`).join('');
  }
  function correctText(it) {
    const q = it.q;
    if (q.type === 'tf') return q.answer ? 'Đúng' : 'Sai';
    const pos = it.order.indexOf(q.answer);
    return KEYS[pos] + '. ' + optText(it, pos);
  }
  function chosenText(it) {
    if (it.chosen == null) return '(bỏ trống)';
    return it.q.type === 'tf' ? (it.chosen ? 'Đúng' : 'Sai') : KEYS[it.chosen] + '. ' + optText(it, it.chosen);
  }

  // ---------- Tabs ----------
  function renderTabs() {
    $('tabs').innerHTML = '';
    subjects.forEach((s) => {
      const b = document.createElement('button');
      b.textContent = s.name;
      b.className = s === subject ? 'on' : '';
      b.onclick = () => { subject = s; opts.part = 'all'; renderTabs(); renderSetup(); show('setup'); };
      $('tabs').appendChild(b);
    });
  }

  // ---------- Màn hình chọn đề ----------
  function chipGroup(id, key, parse) {
    $(id).querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        $(id).querySelectorAll('button').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        opts[key] = parse ? parse(b.dataset.v) : b.dataset.v;
        updateCount();
      };
    });
  }
  function pool() {
    return subject.questions.filter((q) =>
      (opts.part === 'all' || q.part === opts.part) && (opts.type === 'all' || q.type === opts.type));
  }
  function updateCount() {
    const n = pool().length;
    const mc = pool().filter((q) => q.type === 'mc').length;
    $('setup-count').textContent = `Ngân hàng có ${n} câu (${mc} câu chọn đáp án, ${n - mc} câu Đúng/Sai).`;
    $('btn-start').disabled = n === 0;
  }
  function renderSetup() {
    $('setup-title').textContent = 'Môn ' + subject.name;
    updateCount();
    renderHistory();
  }
  chipGroup('opt-num', 'num', Number);

  // ---------- Làm bài ----------
  function startQuiz(questions) {
    quiz = {
      items: questions.map((q) => ({
        q,
        order: q.type === 'mc' ? makeOrder(q) : null,
        chosen: null,
      })),
      cur: 0,
      submitted: false,
      mode: opts.mode,
    };
    show('quiz');
    renderQuestion();
  }
  $('btn-start').onclick = () => startQuiz(shuffle(pool()).slice(0, opts.num));

  function renderQuestion() {
    const it = quiz.items[quiz.cur];
    const q = it.q;
    const total = quiz.items.length;
    const locked = quiz.submitted || (quiz.mode === 'practice' && it.chosen != null);
    const reveal = locked;

    $('q-index').textContent = `Câu ${quiz.cur + 1}/${total}`;
    $('q-topic').textContent = (subject.parts[q.part] || '') + ' • ' + q.topic;
    const answered = quiz.items.filter((x) => x.chosen != null).length;
    $('q-score').textContent = quiz.mode === 'practice'
      ? `Đúng: ${quiz.items.filter(isCorrect).length}/${answered}`
      : `Đã làm: ${answered}/${total}`;
    $('q-progress').style.width = (answered / total * 100) + '%';

    $('q-text').innerHTML = q.type === 'tf'
      ? `<span class="tf-label">Nhận định sau Đúng hay Sai?</span>${esc(q.q)}`
      : esc(q.q);

    $('q-figs').innerHTML = figsHtml(it);

    const box = $('q-options');
    box.innerHTML = '';
    box.className = q.type === 'tf' ? 'tf' : '';
    const choices = q.type === 'tf'
      ? [[true, 'Đúng'], [false, 'Sai']]
      : it.order.map((oi, i) => [i, optText(it, i)]);

    choices.forEach(([val, text], i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = q.type === 'tf' ? esc(text) : `<span class="key">${KEYS[i]}</span><span>${esc(text)}</span>`;
      const isRight = q.type === 'tf' ? val === q.answer : it.order[val] === q.answer;
      if (it.chosen === val) b.classList.add('chosen');
      if (reveal) {
        if (isRight) b.classList.add('correct');
        else if (it.chosen === val) b.classList.add('wrong');
        b.disabled = true;
      }
      b.onclick = () => { it.chosen = val; renderQuestion(); };
      box.appendChild(b);
    });

    const fb = $('q-feedback');
    if (reveal) {
      const ok = isCorrect(it);
      fb.className = ok ? 'ok' : 'bad';
      fb.innerHTML = (ok ? '✔ Chính xác!' : `✘ Chưa đúng. Đáp án: <b>${esc(correctText(it))}</b>`) +
        (q.explain ? `<br>💡 ${esc(q.explain)}` : '');
    } else fb.className = 'hidden';

    $('btn-prev').disabled = quiz.cur === 0;
    const last = quiz.cur === total - 1;
    $('btn-next').classList.toggle('hidden', last);
    $('btn-submit').classList.toggle('hidden', !last && !quiz.submitted);
    $('btn-submit').textContent = quiz.submitted ? 'Xem kết quả' : 'Nộp bài';
    if (last) $('btn-submit').classList.remove('hidden');

    renderPalette();
  }

  function renderPalette() {
    const p = $('palette');
    p.innerHTML = '';
    quiz.items.forEach((it, i) => {
      const b = document.createElement('button');
      b.textContent = i + 1;
      const reveal = quiz.submitted || (quiz.mode === 'practice' && it.chosen != null);
      if (it.chosen != null) b.classList.add(reveal ? (isCorrect(it) ? 'ok' : 'bad') : 'done');
      else if (quiz.submitted) b.classList.add('bad');
      if (i === quiz.cur) b.classList.add('cur');
      b.onclick = () => { quiz.cur = i; renderQuestion(); };
      p.appendChild(b);
    });
  }

  $('btn-prev').onclick = () => { if (quiz.cur > 0) { quiz.cur--; renderQuestion(); } };
  $('btn-next').onclick = () => { if (quiz.cur < quiz.items.length - 1) { quiz.cur++; renderQuestion(); } };
  $('btn-submit').onclick = () => {
    if (!quiz.submitted) {
      const blank = quiz.items.filter((x) => x.chosen == null).length;
      if (blank && !confirm(`Còn ${blank} câu chưa làm. Vẫn nộp bài?`)) return;
      quiz.submitted = true;
      saveHistory();
    }
    renderResult();
  };
  $('btn-quit').onclick = () => {
    if (!quiz.submitted && quiz.items.some((x) => x.chosen != null) && !confirm('Thoát sẽ mất bài đang làm. Tiếp tục?')) return;
    renderSetup();
    show('setup');
  };

  // Phím tắt: A-D / 1-4 chọn đáp án, Đ/S, mũi tên chuyển câu
  document.addEventListener('keydown', (e) => {
    if ($('quiz').classList.contains('hidden')) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowright') { if (!$('btn-next').classList.contains('hidden')) $('btn-next').click(); }
    else if (k === 'arrowleft') $('btn-prev').click();
    else {
      const opts = $('q-options').querySelectorAll('.opt');
      let idx = 'abcd'.indexOf(k);
      if (idx < 0) idx = '1234'.indexOf(k);
      if (quiz.items[quiz.cur].q.type === 'tf') { if (k === 'đ' || k === 'd') idx = 0; if (k === 's') idx = 1; }
      if (idx >= 0 && opts[idx] && !opts[idx].disabled) opts[idx].click();
    }
  });

  // ---------- Kết quả ----------
  function renderResult() {
    const total = quiz.items.length;
    const right = quiz.items.filter(isCorrect).length;
    const score10 = Math.round(right / total * 100) / 10;
    $('r-score').textContent = `${score10} điểm`;
    $('r-detail').textContent = `Đúng ${right}/${total} câu.`;
    const wrong = quiz.items.filter((x) => !isCorrect(x));
    $('btn-retry-wrong').classList.toggle('hidden', wrong.length === 0);
    $('r-wrong-title').textContent = wrong.length ? `Các câu cần xem lại (${wrong.length})` : 'Tuyệt vời! Không sai câu nào 🎉';
    $('r-wrong').innerHTML = wrong.map((it) => `
      <div class="wrong-item">
        <div><b>${esc(it.q.q)}</b></div>
        ${it.q.figs ? `<div class="figs small">${figsHtml(it)}</div>` : ''}
        <div class="ans-bad">Em chọn: ${esc(chosenText(it))}</div>
        <div class="ans-ok">Đáp án đúng: ${esc(correctText(it))}</div>
        ${it.q.explain ? `<div class="muted">💡 ${esc(it.q.explain)}</div>` : ''}
      </div>`).join('');
    $('btn-retry-wrong').onclick = () => startQuiz(shuffle(wrong.map((x) => x.q)));
    show('result');
  }
  $('btn-new').onclick = () => { renderSetup(); show('setup'); };

  // ---------- Lịch sử điểm (lưu trên máy) ----------
  const HKEY = 'kthk-history';
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch { return []; }
  }
  function saveHistory() {
    const total = quiz.items.length;
    const right = quiz.items.filter(isCorrect).length;
    const h = loadHistory();
    h.unshift({ s: subject.id, t: new Date().toLocaleString('vi-VN'), r: right, n: total });
    localStorage.setItem(HKEY, JSON.stringify(h.slice(0, 50)));
  }
  function renderHistory() {
    const h = loadHistory().filter((x) => x.s === subject.id).slice(0, 8);
    $('history').innerHTML = h.length ? `<h3>Các lần kiểm tra gần đây</h3><table>
      <tr><th>Thời gian</th><th>Số câu đúng</th><th>Điểm</th></tr>
      ${h.map((x) => `<tr><td>${esc(x.t)}</td><td>${x.r}/${x.n}</td><td>${Math.round(x.r / x.n * 100) / 10}</td></tr>`).join('')}
      </table>` : '';
  }

  renderTabs();
  renderSetup();
})();
