'use strict';

const $ = id => document.getElementById(id),
  all = (s, p = document) => Array.from(p.querySelectorAll(s)),
  body = document.body;
const paths = {
  down: 'M6 9l6 6 6-6',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  screen: 'M3 4h18v13H3zM12 17v4M8 21h8',
  panel: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M15 3v18',
  close: 'M6 6l12 12M18 6 6 18',
  upload: 'M12 16V3m-6 6 6-6 6 6M3 15v5h18v-5',
  pen: 'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM14 6l4 4M4 16l4 4',
  erase: 'M3 13 14 2l8 8-11 11H8l-5-5q-1-1 0-3M8 8l8 8M10 21h12',
  select: 'M4 3l16 10-7 1-4 7z',
  text: 'M4 7V4h16v3M12 4v16M8 20h8',
  line: 'M4 20 20 4M9 4h11v11',
  undo: 'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  redo: 'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
  trash: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
  reset: 'M3 10a9 9 0 1 1 1 7M3 4v6h6',
  prev: 'M6 5v14M18 5 8 12l10 7Z',
  next: 'M18 5v14M6 5l10 7-10 7Z',
  play: 'M7 4v16l12-8Z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  traverse: 'M2 7h5v5H2zM10 7h5v5h-5zM18 7h4v5h-4zM3 17h17m-3-3 3 3-3 3',
  insert: 'M4 3h16v18H4zM7 12h10M12 7v10',
  delete: 'M4 3h16v18H4zM7 12h10',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  binary: 'M12 3v6M5 15V9h14v6M2 15h6v6H2zM16 15h6v6h-6z',
  sort: 'M3 6h8M3 12h6M3 18h4M17 3v17m-4-4 4 4 4-4',
  check: 'M4 12l5 5L20 6',
  edit: 'M3 6h18M3 18h18M8 3v6M16 15v6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
};

function icon(k, n = 19) {
  return '<svg width="' + n + '" height="' + n + '" viewBox="0 0 24 24" fill="' + (['play', 'pause', 'prev', 'next'].includes(k) ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[k] + '"/></svg>';
}
all('[data-i]').forEach(n => n.outerHTML = icon(n.dataset.i));
all('button[title]').forEach(b => b.setAttribute('aria-label', b.title));
let tid;

function toast(s) {
  $('toast').textContent = s;
  $('toast').hidden = false;
  clearTimeout(tid);
  tid = setTimeout(() => $('toast').hidden = true, 2700);
}

function art(t) {
  const cube = (x, y, c, w = 16) => '<g transform="translate(' + x + ' ' + y + ') scale(' + w / 16 + ')"><path d="M0 6 7 1h16v16l-7 5H0Z" fill="' + c + '"/><path d="M0 6h16l7-5H7Z" fill="white" fill-opacity=".48"/><path d="M16 6v16l7-5V1Z" fill="black" fill-opacity=".13"/></g>';
  const data = {
    Block: cube(3, 2, '#ff9062', 19),
    Array: [1, 10, 19].map(x => cube(x, 9, '#b5b5fb', 8.6)).join(''),
    Pointer: '<path d="M16 29 5 16h7V4h8v12h7Z" fill="#b6e1c5"/>',
    Address: '<path d="M2 10 11 4h19v21H11L2 17Z" fill="#f9d981"/><circle cx="10" cy="14" r="2" fill="white"/><path d="M16 11h9m-9 6h6"/>',
    Variable: '<rect x="3" y="4" width="26" height="24" rx="4" fill="#b9d5fa"/><path d="M10 11q3-3 6 5t6 5M10 21q2 2 6-5t6-5" stroke-width="2.3"/>',
    Arrow: '<path d="M3 25Q4 8 19 8V3l10 9-10 9v-6Q8 15 3 25Z" fill="#f8a7ba"/>',
    Stack: [17, 10, 3].map(y => '<rect x="7" y="' + y + '" width="18" height="8" rx="1" fill="#b5b5fb"/>').join('')
  };
  return '<svg viewBox="0 0 32 32" width="30" height="30" stroke="#292925" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.55">' + data[t === 'Queue' ? 'Array' : t] + '</svg>';
}
let subject = 'Arrays',
  unit = 'Unit 1',
  a = [12, 7, 19, 31, 8, 24],
  op = 'search',
  target = 31,
  index = 2,
  value = 15,
  speed = 1,
  pos = 2,
  steps = [],
  timer = null,
  depth = true,
  enabled = true,
  selected = null,
  tool = 'select',
  color = '#283dbe',
  strokes = [],
  items = [],
  past = [],
  future = [],
  modelBox = [],
  picked = -1,
  angle = 0.28;
const names = {
  traverse: 'Traversal',
  insert: 'Insertion',
  delete: 'Deletion',
  search: 'Linear search',
  binary: 'Binary search',
  sort: 'Bubble sort',
  push: 'Push',
  pop: 'Pop',
  enqueue: 'Enqueue',
  dequeue: 'Dequeue',
  peek: 'Peek'
};
const ops = () => subject === 'Arrays' ? ['traverse', 'insert', 'delete', 'search', 'binary', 'sort'] : subject === 'Stacks' ? ['push', 'pop', 'peek'] : ['enqueue', 'dequeue', 'peek'];
const plus = () => ['insert', 'push', 'enqueue'].includes(op),
  minus = () => ['delete', 'pop', 'dequeue'].includes(op),
  searching = () => ['search', 'binary'].includes(op);
const cap = () => subject === 'Stacks' ? 6 : 10,
  clamp = (x, l, h) => Math.min(h, Math.max(x, l));

function build() {
  steps = createSteps({
    values: a,
    operation: op,
    target,
    index,
    value,
    subject
  });
}

function stop() {
  clearTimeout(timer);
  timer = null;
  $('play').innerHTML = icon('play', 17);
  $('play').title = 'Play';
  $('play').setAttribute('aria-label', 'Play');
}

function move(k) {
  let last = pos,
    old = steps[pos],
    boxes = modelBox.slice();
  pos = clamp(k, 0, steps.length - 1);
  picked = -1;
  deselect();
  frame();
  if (!old || last === pos || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const f = steps[pos],
    used = new Set(),
    duration = 320 / Math.max(1, speed);
  all('.block', $('model')).forEach((g, i) => {
    let j = f.a[i] === old.a[i] ? i : old.a.findIndex((v, z) => v === f.a[i] && !used.has(z) && old.a[z] !== f.a[z]);
    if (j < 0 || !boxes[j]) {
      g.animate([{
        opacity: 0
      }, {
        opacity: 1
      }], {
        duration
      });
      return;
    }
    used.add(j);
    let x = boxes[j].x - modelBox[i].x,
      y = boxes[j].y - modelBox[i].y;
    if (!x && !y) return;
    g.animate([{
      transform: 'translate(' + x + 'px,' + y + 'px)'
    }, {
      transform: 'translate(' + x / 2 + 'px,' + (y / 2 + (op === 'sort' && x ? Math.sign(x) * 24 : 0)) + 'px)'
    }, {
      transform: 'translate(0,0)'
    }], {
      duration,
      easing: 'ease-in-out'
    });
  });
}

function play() {
  if (timer) {
    stop();
    return;
  }
  if (pos === steps.length - 1) move(0);
  $('play').innerHTML = icon('pause', 17);
  $('play').title = 'Pause';
  $('play').setAttribute('aria-label', 'Pause');
  function tick() {
    move(pos + 1);
    if (pos === steps.length - 1) stop();else timer = setTimeout(tick, 1250 / speed);
  }
  timer = setTimeout(tick, 1250 / speed);
}
$('play').onclick = play;
for (let [id, f] of [['reset', () => 0], ['prev', () => pos - 1], ['next', () => pos + 1]]) $(id).onclick = () => {
  stop();
  move(f());
};
$('speed').onclick = () => {
  speed = {
    1: 1.5,
    1.5: 2,
    2: 0.5,
    0.5: 1
  }[speed];
  $('speed').textContent = speed + '×';
};
// Transport controls and the diagram always read from the same step.

function frame() {
  const f = steps[pos];
  if (!f) return;
  $('count').textContent = pos + 1 + ' / ' + steps.length;
  $('prev').disabled = !pos;
  $('next').disabled = pos === steps.length - 1;
  $('play').disabled = steps.length === 1;
  let len = Math.min(steps.length, 9);
  $('track').innerHTML = Array.from({
    length: len
  }, (_, i) => {
    let k = len === 1 ? 0 : Math.round(i * (steps.length - 1) / (len - 1));
    return '<button title="Step ' + (k + 1) + '" aria-label="Step ' + (k + 1) + '" class="' + (Math.round(pos * (len - 1) / Math.max(1, steps.length - 1)) === i ? 'here' : k < pos ? 'done' : '') + '" data-n="' + k + '"></button>';
  }).join('');
  all('button', $('track')).forEach(b => b.onclick = () => {
    stop();
    move(+b.dataset.n);
  });
  $('explain').innerHTML = '<div class="label">Step ' + (pos + 1) + '</div><code></code><p></p>' + (op === 'search' || op === 'traverse' ? '<div class="key"><b></b>Visited<b></b>Current</div>' : '');
  $('explain').querySelector('code').textContent = f.code;
  $('explain').querySelector('p').textContent = f.desc;
  drawModel();
}

function rebuild(keep = false) {
  stop();
  picked = -1;
  deselect();
  index = clamp(index, 0, Math.max(0, a.length - (op === 'delete' ? 1 : 0)));
  build();
  pos = keep ? Math.min(pos, steps.length - 1) : 0;
  $('lesson').textContent = names[op];
  $('subtitle').innerHTML = op === 'search' ? 'Find the first occurrence of <strong>' + target + '</strong>' : op === 'binary' ? 'Find <strong>' + target + '</strong> in a sorted copy' : op === 'traverse' ? 'Visit each element in order' : op === 'sort' ? 'Compare and swap adjacent values' : plus() ? 'Add <strong>' + value + '</strong>' + (op === 'insert' ? ' at index ' + index : '') : minus() ? op === 'delete' ? 'Remove the value at index ' + index : 'Remove the next value' : 'Read the next value';
  $('modes').innerHTML = ops().map(k => '<button data-mode="' + k + '" class="' + (op === k ? 'active' : '') + '">' + icon(paths[k] ? k : ['push', 'enqueue'].includes(k) ? 'insert' : k === 'peek' ? 'search' : 'delete') + names[k] + (op === k ? icon('check', 17) : '') + '</button>').join('');
  all('button', $('modes')).forEach(b => b.onclick = () => {
    op = b.dataset.mode;
    if (op !== 'search') items = items.filter(it => it.type !== 'Sketch');
    toggle(true);
    rebuild();
    if (innerWidth <= 855) body.classList.add('fold');
  });
  $('settings').innerHTML = '';
  function field(label, v, min, max, set) {
    let wrap = document.createElement('label');
    wrap.className = 'field';
    wrap.innerHTML = label + '<span class="num"><button aria-label="Decrease ' + label + '">−</button><input aria-label="' + label + '" type="number" step="1" min="' + min + '" max="' + max + '" value="' + v + '"><button aria-label="Increase ' + label + '">+</button></span>';
    const input = wrap.querySelector('input'),
      [dec, inc] = all('button', wrap);
    function apply(x) {
      if (Number.isInteger(x)) {
        set(clamp(x, min, max));
        rebuild();
      } else input.value = v;
    }
    dec.onclick = e => {
      e.preventDefault();
      apply(v - 1);
    };
    inc.onclick = e => {
      e.preventDefault();
      apply(v + 1);
    };
    input.onchange = () => apply(input.valueAsNumber);
    input.onkeydown = e => {
      if (e.key === 'Enter') input.blur();
    };
    $('settings').append(wrap);
  }
  if (searching()) field('Target value', target, -999, 999, v => target = v);
  if (op === 'insert' || op === 'delete') field('Index', index, 0, Math.max(0, a.length - (op === 'delete' ? 1 : 0)), v => index = v);
  if (plus()) field('Value', value, -999, 999, v => value = v);
  if (minus() && a.length || plus() && a.length < cap() || op === 'sort') {
    const apply = document.createElement('button');
    apply.className = 'apply';
    apply.textContent = 'Apply result';
    apply.onclick = () => {
      remember();
      a = steps.at(-1).a.slice();
      op = ops()[0] === 'traverse' ? 'traverse' : 'peek';
      rebuild();
      toast('Model updated');
    };
    $('settings').append(apply);
  }
  frame();
}
// Project the block faces into SVG coordinates at the current viewport size.

function drawModel() {
  const svg = $('model'),
    W = svg.clientWidth,
    H = svg.clientHeight;
  if (!W || !H || !steps.length) return;
  const f = steps[pos],
    n = f.a.length,
    vertical = subject === 'Stacks',
    space = Math.min((W - 12) / (n + .25), 128, H / 2.12),
    w = vertical ? Math.min(W * .33, 154) : space * .79,
    h = vertical ? Math.min((H - 15) / Math.max(1, n) * .72, 50) : space * .78,
    d = depth ? Math.min(w * .204, h * .50) : 0,
    dx = d * Math.cos(angle),
    dy = d * Math.sin(angle + .43),
    x0 = (W - space * (n - 1) - dx) / 2,
    y0 = H * .54 - h * .5 + dy * .35;
  const ink = '#292b27',
    lw = clamp(w / 52, 1.3, 2.15),
    font = clamp(w * .345, 13, 39);
  const path = (p, c, stroke = ink, t = lw) => '<path d="' + p + '" fill="' + c + '" stroke="' + stroke + '" stroke-width="' + t + '" stroke-linejoin="round" stroke-linecap="round"/>';
  const txt = (x, y, t, size, col = ink, style = '') => '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + col + '" style="font-size:' + size + 'px;' + style + '">' + t + '</text>';
  let out = '',
    pointer = '';
  modelBox = [];
  if (!n) out = txt(W / 2, H / 2, 'Drop a block here', 19, '#656661');
  f.a.forEach((v, i) => {
    let active = i === f.i || i === f.pair,
      seen = f.seen.includes(i),
      x = vertical ? W / 2 : x0 + i * space,
      y = vertical ? H * .5 + (n * .5 - i - .5) * h / .72 - h / 2 : y0 - (active ? Math.min(10, h * .1) : 0);
    let l = x - w / 2,
      r = x + w / 2;
    const c = v === null ? ['#fff', '#fff', '#fff'] : active ? f.hit ? ['#a7e7bb', '#d2f8dc', '#6dbe91'] : ['#ff9568', '#ffc6a4', '#e86736'] : seen ? ['#c3c3fb', '#e0dfff', '#9394d9'] : ['#f8f8f3', '#fff', '#d4d5d0'];
    modelBox.push({
      x,
      y,
      w,
      h
    });
    out += '<g class="block" data-index="' + i + '" role="button" aria-label="Index ' + i + ', ' + (v ?? 'empty') + '" tabindex="0">';
    if (d) out += path('M' + l + ' ' + (y + h + 4) + 'h' + w + 'l' + dx + ' ' + -dy + 'v-4H' + l + 'Z', '#20221c15', 'none') + path('M' + l + ' ' + y + 'l' + dx + ' ' + -dy + 'h' + w + 'l' + -dx + ' ' + dy + 'Z', c[1]) + path('M' + r + ' ' + y + 'l' + dx + ' ' + -dy + 'v' + h + 'l' + -dx + ' ' + dy + 'Z', c[2]);
    out += '<rect class="front" x="' + l + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c[0] + '" stroke="' + (picked === i ? '#3854c9' : ink) + '" stroke-width="' + (picked === i ? 3 : lw) + '" rx="1.6" ' + (v === null ? 'stroke-dasharray="4 4"' : '') + '/>';
    const fs = Math.min(font, h * .62, w * 1.42 / Math.max(1, String(v).length));
    out += txt(x, y + h * .51 + fs * .33, v ?? '', fs, ink, 'font-weight:600;letter-spacing:-.04em;');
    const ix = vertical ? l - 34 : x,
      iy = vertical ? y + h * .65 : y0 + h + clamp(h * .43, 22, 36);
    out += txt(ix, iy, '[' + i + ']', clamp(w * .18, 12, 18), active ? '#b43f16' : '#61625f', 'font-family:Consolas,monospace;font-weight:' + (active ? 650 : 400)) + '</g>';
    if (i === f.i) {
      let ty = y - dy - 8,
        tx = x + dx * .5,
        tag = vertical ? 'top' : subject === 'Queues' ? i === 0 ? 'front' : 'rear' : f.tag || 'i';
      if (vertical) pointer = txt(r + dx + 42, y + h * .65, tag, 15, '#ad3e1d', 'font-weight:600') + path('M' + (r + dx + 24) + ' ' + (y + h / 2) + 'h-16m6-5-6 5 6 5', 'none', '#c84b1d', 2);else {
        let size = clamp(space * .18, 14, 21),
          ph = clamp(ty - 19, 12, 34);
        pointer = txt(tx, ty - ph - 7, tag + ' = ' + i, size, '#b63b12', 'font:italic 600 ' + size + 'px Georgia,serif') + path('M' + tx + ' ' + (ty - ph) + 'v' + ph + 'm-6-7 6 7 6-7', 'none', '#d55020', 2.4);
      }
    }
  });
  svg.innerHTML = out + pointer;
  svg.setAttribute('aria-label', subject + ': ' + f.a.join(', ') + '. ' + f.desc);
  all('.block', svg).forEach(g => {
    g.onpointerdown = e => startBlock(e, +g.dataset.index);
    g.onkeydown = e => {
      if (e.key === 'Enter') editBlock(+g.dataset.index);
    };
  });
}

function switchDepth(v) {
  depth = v;
  $('flat').classList.toggle('selected', !v);
  $('solid').classList.toggle('selected', v);
  drawModel();
}
$('flat').onclick = () => switchDepth(false);
$('solid').onclick = () => switchDepth(true);

function toggle(v) {
  enabled = v;
  body.classList.toggle('off', !v);
  $('switch').setAttribute('aria-checked', v);
  $('explain').hidden = $('settings').hidden = !v;
  stop();
  deselect();
  renderInk();
  drawModel();
}
$('switch').onclick = () => toggle(!enabled);
$('hidepanel').onclick = () => body.classList.add('fold');
$('showpanel').onclick = () => body.classList.remove('fold');
if (innerWidth <= 855) body.classList.add('fold');
$('present').onclick = async () => {
  let on = body.classList.toggle('focus');
  $('present').querySelector('span').textContent = on ? 'Exit' : 'Present';
  $('present').title = on ? 'Exit presentation' : 'Present';
  try {
    if (on) await document.documentElement.requestFullscreen();else if (document.fullscreenElement) await document.exitFullscreen();
  } catch {}
};

function exitFocus() {
  body.classList.remove('focus');
  $('present').querySelector('span').textContent = 'Present';
  $('present').title = 'Present';
}
document.onfullscreenchange = () => {
  if (!document.fullscreenElement) exitFocus();
};

function drag(e, move, end) {
  const id = e.pointerId;
  const go = t => {
      if (t.pointerId === id) move(t);
    },
    up = t => {
      if (t.pointerId !== id) return;
      window.removeEventListener('pointermove', go);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      end(t);
    };
  window.addEventListener('pointermove', go);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
$('split').onpointerdown = e => {
  let b = document.querySelector('main').getBoundingClientRect();
  drag(e, t => {
    body.style.setProperty('--split', clamp((t.clientY - b.top) / b.height * 100, Math.min(77, 270 / b.height * 100), 84) + '%');
  }, () => {});
};
$('help').onclick = () => {
  stop();
  $('guide').showModal();
};

function ask(title, hint, initial, cb) {
  stop();
  $('edtitle').textContent = title;
  $('edhint').textContent = hint;
  $('entry').value = initial;
  $('err').textContent = '';
  $('editor').showModal();
  $('entry').select();
  $('editform').onsubmit = e => {
    e.preventDefault();
    let err = cb($('entry').value.trim());
    if (typeof err === 'string' && err) {
      $('err').textContent = err;
      return;
    }
    $('editor').close();
  };
}
$('cancel').onclick = () => $('editor').close();

function nearest(x, y) {
  let b = $('model').getBoundingClientRect();
  return modelBox.map((m, i) => ({
    i,
    d: Math.hypot(x - b.left - m.x, y - b.top - m.y - m.h / 2)
  })).sort((a, b) => a.d - b.d)[0]?.i ?? 0;
}
const numok = s => /^-?\d{1,3}$/.test(s),
  bad = 'Enter an integer from −999 to 999.';

function editBlock(i) {
  if (op === 'binary' || (op === 'sort' || minus() || plus()) && pos > 0) return editData();
  if (!Number.isInteger(a[i])) return;
  ask('Edit block ' + i, 'Change the starting value at index ' + i + '.', a[i], s => {
    if (!numok(s)) return bad;
    remember();
    a[i] = +s;
    rebuild();
  });
}

function startBlock(e, i) {
  if (tool !== 'select') return;
  e.preventDefault();
  stop();
  deselect();
  if (op === 'binary' || (op === 'sort' || minus() || plus()) && pos > 0 || i >= a.length) {
    toast('Edit the starting values with Edit data.');
    return;
  }
  let moved = false;
  const old = angle;
  drag(e, t => {
    if (Math.hypot(t.clientX - e.clientX, t.clientY - e.clientY) > 7) moved = true;
    if (depth && subject !== 'Stacks') {
      angle = clamp(old + (e.clientY - t.clientY) / 70, -.23, 1.1);
      drawModel();
    }
  }, t => {
    if (moved) {
      const j = nearest(t.clientX, t.clientY);
      if (j !== i && j < a.length) {
        remember();
        a.splice(j, 0, a.splice(i, 1)[0]);
        rebuild();
      }
      return;
    }
    picked = i;
    drawModel();
    menu(t.clientX, t.clientY);
  });
}

function editData() {
  ask('Edit ' + subject.toLowerCase(), 'Enter up to ' + cap() + ' integers separated by commas.', a.join(', '), s => {
    const l = s.split(/[,\s]+/);
    if (l.length > cap() || !l.every(numok)) return 'Use 1–' + cap() + ' whole numbers between −999 and 999.';
    remember();
    a = l.map(Number);
    toggle(true);
    rebuild();
  });
}

function shelf() {
  $('shelf').innerHTML = '<div class="label">' + icon('grid', 16) + 'Elements</div>' + ['Block', subject === 'Stacks' ? 'Stack' : subject === 'Queues' ? 'Queue' : 'Array', 'Pointer', 'Address', 'Variable', 'Arrow'].map(t => '<button data-type="' + t + '" title="Drag or tap to add ' + t.toLowerCase() + '">' + art(t) + t + '</button>').join('') + '<button class="editing">' + icon('edit') + 'Edit data</button>';
  $('shelf').querySelector('.editing').onclick = editData;
  all('[data-type]').forEach(b => {
    b.onpointerdown = e => {
      if (e.button !== 0) return;
      let ghost;
      drag(e, t => {
        if (!ghost && Math.hypot(t.clientX - e.clientX, t.clientY - e.clientY) > 6) {
          ghost = b.cloneNode(true);
          ghost.className = 'dragghost';
          body.append(ghost);
        }
        if (ghost) {
          ghost.style.left = t.clientX + 'px';
          ghost.style.top = t.clientY + 'px';
        }
      }, t => {
        if (ghost) {
          ghost.remove();
          let p = document.elementFromPoint(t.clientX, t.clientY)?.closest('.paper');
          if (p) drop(b.dataset.type, p, t.clientX, t.clientY);
        } else if (t.type === 'pointerup') drop(b.dataset.type);
      });
    };
    b.onclick = e => {
      if (e.detail === 0) drop(b.dataset.type);
    };
  });
}

function drop(type, p, x, y) {
  const noPoint = !p;
  p = p || $(enabled ? 'scene' : 'pad');
  if (type === 'Array' || type === 'Stack' || type === 'Queue') {
    editData();
    return;
  }
  if (type === 'Block') {
    if (a.length >= cap()) return toast('This view fits ' + cap() + ' blocks. Remove a block first.');
    const k = noPoint || p.id === 'pad' || x > model.getBoundingClientRect().left + (modelBox.at(-1)?.x || 0) + 25 ? a.length : Math.min(a.length, nearest(x, y));
    ask('Add block', 'Insert a value at index ' + k + '.', 25, s => {
      if (!numok(s)) return bad;
      remember();
      a.splice(k, 0, +s);
      op = subject === 'Arrays' ? 'traverse' : 'peek';
      toggle(true);
      rebuild();
      if (subject === 'Arrays') move(k);
    });
    return;
  }
  const r = p.getBoundingClientRect(),
    px = noPoint ? .65 : (x - r.left) / r.width,
    py = noPoint ? .23 : (y - r.top) / r.height;
  if (type === 'Variable' || type === 'Address') {
    ask('Add ' + type.toLowerCase(), 'Enter a label to place on the board.', type === 'Address' ? '0x1000' : 'x = 5', s => {
      if (!s) return 'Enter a label.';
      addItem(p, px, py, 'Text', s);
    });
  } else addItem(p, px, py, type, '');
}

function remember() {
  past.push(JSON.stringify({
    a,
    items,
    strokes
  }));
  if (past.length > 65) past.shift();
  future = [];
  buttons();
}

function travel(from, to) {
  if (!from.length) return;
  to.push(JSON.stringify({
    a,
    items,
    strokes
  }));
  let s = JSON.parse(from.pop()),
    changed = String(a) !== String(s.a);
  a = s.a;
  items = s.items;
  strokes = s.strokes;
  deselect();
  renderInk();
  buttons();
  if (changed) rebuild();
}

function buttons() {
  $('undo').disabled = !past.length;
  $('redo').disabled = !future.length;
}

function menu(x, y) {
  const m = $('objectmenu'),
    b = document.querySelector('main').getBoundingClientRect();
  m.hidden = false;
  $('edit').hidden = selected !== null && items[selected]?.type !== 'Text';
  m.style.left = clamp(x - b.left - 40, 3, b.width - 95) + 'px';
  m.style.top = clamp(y - b.top - 73, 3, b.height - 53) + 'px';
}

function deselect() {
  selected = null;
  $('objectmenu').hidden = true;
  all('.chosen').forEach(el => el.classList.remove('chosen'));
  if (picked !== -1) {
    picked = -1;
    drawModel();
  }
}

function remove() {
  if (selected !== null) {
    remember();
    items.splice(selected, 1);
    deselect();
    renderInk();
  } else if (picked !== -1) {
    remember();
    a.splice(picked, 1);
    rebuild();
  }
}
$('remove').onclick = remove;
$('edit').onclick = () => {
  if (picked !== -1) return editBlock(picked);
  let it = items[selected];
  if (it) ask('Edit text', '', it.text, s => {
    if (!s) return 'Enter text.';
    remember();
    it.text = s;
    deselect();
    renderInk();
  });
};

function addItem(p, x, y, type, text) {
  remember();
  items.push({
    p: p.id,
    x,
    y,
    type,
    text,
    color
  });
  setTool('select');
  renderInk();
}
const tools = {
  select: 'Select',
  pen: 'Pen',
  erase: 'Eraser',
  text: 'Text',
  line: 'Arrow',
  undo: 'Undo',
  redo: 'Redo'
};
$('rail').innerHTML = Object.keys(tools).map(k => (k === 'undo' ? '<hr>' : '') + '<button id="' + k + '" title="' + tools[k] + '" aria-label="' + tools[k] + '">' + icon(k, 20) + '</button>' + (k === 'line' ? '<button id="palette" title="Ink colour" aria-label="Ink colour"><i class="ink"></i></button>' : '')).join('');

function setTool(k) {
  tool = k;
  deselect();
  $('colours').hidden = true;
  all('.paper').forEach(p => p.classList.toggle('draw', k !== 'select'));
  all('#rail button').forEach(b => b.classList.toggle('picked', b.id === k));
}
Object.keys(tools).forEach(k => $(k).onclick = () => setTool(k));
$('undo').onclick = () => travel(past, future);
$('redo').onclick = () => travel(future, past);
$('palette').onclick = () => $('colours').hidden = !$('colours').hidden;

function swatches() {
  $('palette').firstChild.style.background = color;
  $('colours').innerHTML = ['#252623', '#283dbe', '#c63521', '#078356', '#973eb8'].map((c, i) => '<button title="' + ['Black', 'Blue', 'Red', 'Green', 'Purple'][i] + '" class="' + (c === color ? 'on' : '') + '"><i class="ink" style="background:' + c + '"></i></button>').join('');
  all('button', $('colours')).forEach((b, i) => b.onclick = () => {
    color = ['#252623', '#283dbe', '#c63521', '#078356', '#973eb8'][i];
    swatches();
    if (tool === 'select' || tool === 'erase') setTool('pen');
    $('colours').hidden = true;
  });
}
const starter = '<svg viewBox="0 0 340 70" width="340" height="70" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14q-1 23 6 32 4-4 11-23-2 15 2 22 9-12 15-35M48 29c-8-5-15 19-4 16 7-2 11-18 4-16m4 5 7-3m-2 14 5-16-1 8q6-11 12-9m15 1c-4-5-15 1-11 6l7 5c4 5-8 9-13 4m31-26c-4 10-11 35 1 24m-10-12 17-3M136 30c-6-8-16 10-10 14q3 3 13-3m15-11c-8-6-18 14-11 15q5 0 11-14-3 17 4 12m16-14c-4-6-15 1-10 5l6 5c4 6-7 9-13 5m21-6c17-4 9-17 2-5s3 16 13 8M207 36q16-6 37-2m-9-7 10 7-12 7M277 18c-15-1-24 30-8 27 14-3 22-31 7-27M299 10q-19 22-8 42m6-9 4-15-1 10c8-16 16-11 11 1l-1 4m9-30q14 21-2 39"/><path d="M285 6C245 5 229 60 278 60c58 2 80-52 24-56q-25-1-40 12" stroke-width="1.9"/></svg>';
items = [{
  p: 'pad',
  type: 'Sketch',
  x: .35,
  y: .54,
  color: '#2c43b7'
}];

function renderInk() {
  all('.item').forEach(n => n.remove());
  items.forEach((it, k) => {
    let p = $(it.p),
      n = document.createElement('div');
    n.className = 'item';
    n.style.color = it.color;
    if (it.type === 'Sketch') {
      n.innerHTML = starter;
      n.style.width = 'min(53%,340px)';
    } else if (it.type === 'Text') {
      n.textContent = it.text;
      n.style.whiteSpace = 'pre-wrap';
      n.style.overflowWrap = 'anywhere';
    } else n.innerHTML = '<svg width="84" height="54" viewBox="0 0 84 54" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + (it.type === 'Pointer' ? 'M41 4v45M30 37l11 12 11-12' : 'M5 48Q14 9 77 10m-13-7 14 7-11 12') + '"/></svg>';
    p.append(n);
    function locate() {
      let w = n.offsetWidth / 2,
        h = n.offsetHeight / 2;
      n.style.left = clamp(it.x * p.clientWidth, w, p.clientWidth - w) + 'px';
      n.style.top = clamp(it.y * p.clientHeight, h, p.clientHeight - h) + 'px';
    }
    locate();
    n.onpointerdown = e => {
      if (tool !== 'select') return;
      e.preventDefault();
      e.stopPropagation();
      deselect();
      selected = k;
      n.classList.add('chosen');
      let x = it.x,
        y = it.y,
        recorded = false;
      drag(e, t => {
        if (!recorded) {
          remember();
          recorded = true;
        }
        it.x = clamp(x + (t.clientX - e.clientX) / p.clientWidth, 0, 1);
        it.y = clamp(y + (t.clientY - e.clientY) / p.clientHeight, 0, 1);
        locate();
      }, t => menu(t.clientX, t.clientY));
    };
  });
  paint();
}
// Store ink in relative coordinates so it survives resizes.

function paint() {
  all('.paper').forEach(p => {
    const c = p.querySelector('canvas'),
      w = p.clientWidth,
      h = p.clientHeight,
      d = Math.min(devicePixelRatio, 2);
    if (!w || !h) return;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes.filter(s => s.p === p.id).forEach(s => {
      ctx.globalCompositeOperation = s.type === 'erase' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.type === 'erase' ? 26 : 2.8;
      ctx.beginPath();
      s.pts.forEach(([x, y], i) => i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h));
      if (s.type === 'line' && s.pts.length > 1) {
        let [[x, y], [u, v]] = s.pts,
          ang = Math.atan2((v - y) * h, (u - x) * w);
        for (let k of [-.55, .55]) {
          ctx.moveTo(u * w, v * h);
          ctx.lineTo(u * w - 13 * Math.cos(ang + k), v * h - 13 * Math.sin(ang + k));
        }
      }
      ctx.stroke();
    });
  });
}
all('.paper').forEach(p => {
  const c = document.createElement('canvas');
  c.setAttribute('aria-label', p.id === 'pad' ? 'Class notes' : 'Draw on the model');
  p.append(c);
  c.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    deselect();
    $('colours').hidden = true;
    const r = p.getBoundingClientRect(),
      pt = t => [(t.clientX - r.left) / r.width, (t.clientY - r.top) / r.height],
      xy = pt(e);
    if (tool === 'text') {
      ask('Write on board', 'Enter a short note.', '', s => {
        if (!s) return 'Enter a note.';
        addItem(p, ...xy, 'Text', s);
      });
      return;
    }
    if (p.id === 'scene') stop();
    remember();
    let s = {
      p: p.id,
      type: tool,
      color,
      pts: [xy, [xy[0] + .0001, xy[1]]]
    };
    strokes.push(s);
    paint();
    drag(e, t => {
      if (!t.isPrimary) return;
      if (s.type === 'line') s.pts[1] = pt(t);else s.pts.push(pt(t));
      paint();
    }, () => {});
  };
});
$('clear').onclick = () => {
  remember();
  items = items.filter(it => it.p !== 'pad');
  strokes = strokes.filter(s => s.p !== 'pad');
  deselect();
  renderInk();
  toast('Notes cleared · Undo to restore');
};
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#objectmenu,.item,.block')) deselect();
  if (!e.target.closest('#palette,#colours')) $('colours').hidden = true;
});
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,dialog')) return;
  if (e.key === 'Escape') {
    deselect();
    setTool('select');
    exitFocus();
  }
  if (e.key === 'Delete') remove();
  if (e.ctrlKey && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    (e.shiftKey ? $('redo') : $('undo')).click();
  }
  if (e.code === 'Space' && e.target === body && enabled) {
    e.preventDefault();
    $('play').click();
  }
  if (enabled && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    stop();
    move(pos + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
// Keep each unit's working data and handwriting separate while the board is open.
const notebooks = new Map();

function openLesson(name, u) {
  if (subject === name && unit === u) return;
  notebooks.set(unit + '|' + subject, {
    a,
    op,
    items,
    strokes,
    past,
    future,
    target,
    index,
    value,
    pos
  });
  const saved = notebooks.get(u + '|' + name);
  subject = name;
  unit = u;
  if (saved) ({
    a,
    op,
    items,
    strokes,
    past,
    future,
    target,
    index,
    value,
    pos
  } = saved);else {
    a = name === 'Arrays' ? [12, 7, 19, 31, 8, 24] : [8, 14, 21, 35];
    op = name === 'Arrays' ? 'search' : 'peek';
    past = [];
    future = [];
    items = [];
    strokes = [];
    pos = 0;
    target = 31;
    value = 15;
    index = 2;
  }
  buttons();
  $('topic').innerHTML = name + icon('down');
  $('unit').textContent = u;
  setTool('select');
  shelf();
  toggle(true);
  rebuild(true);
}

function topics() {
  const text = $('outline').value,
    parts = text.split(/(?=\b(?:unit|module)\s*[-.:]?\s*(?:\d+|[IVX]+)\b)/gi),
    found = [];
  const keys = {
    'Arrays': /\barrays?\b|\b(?:linear|binary) search|\bsorting\b/i,
    'Stacks': /\bstacks?\b/i,
    'Queues': /\bqueues?\b/i,
    'Linked lists': /linked lists?/i,
    'Trees': /\btrees?\b/i,
    'Graphs': /\bgraphs?\b/i,
    'Hashing': /\bhashing\b/i,
    'Recursion': /\brecursion\b/i
  };
  $('topics').replaceChildren();
  let count = 0;
  parts.forEach(part => {
    const u = part.match(/^(?:unit|module)\s*[-.:]?\s*(?:\d+|[IVX]+)\b/i)?.[0] || 'Unit 1';
    const group = document.createElement('div'),
      lbl = document.createElement('div');
    lbl.className = 'label';
    lbl.textContent = u;
    group.append(lbl);
    for (const [name, re] of Object.entries(keys)) {
      if (!re.test(part) || found.includes(u + name)) continue;
      found.push(u + name);
      let b = document.createElement('button');
      b.textContent = name;
      const ok = ['Arrays', 'Stacks', 'Queues'].includes(name);
      if (!ok) {
        b.disabled = true;
        b.title = 'Model not included in this prototype';
      } else {
        count++;
        b.onclick = () => {
          openLesson(name, u);
          $('syll').close();
        };
      }
      group.append(b);
    }
    if (group.children.length > 1) $('topics').append(group);
  });
  $('result').textContent = found.length ? found.length + ' topics · ' + count + ' interactive' : 'No DSA topics found. Try Arrays, Stacks or Queues.';
}
$('extract').onclick = topics;
for (let id of ['syllabus', 'course', 'unit', 'topic']) $(id).onclick = () => {
  stop();
  topics();
  $('syll').showModal();
};
$('file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  if (file.size > 15000000) {
    $('result').textContent = 'Please select a file under 15 MB.';
    return;
  }
  $('filename').textContent = file.name.slice(0, 44);
  $('result').textContent = 'Reading…';
  try {
    let text = '';
    if (/\.pdf$/i.test(file.name)) {
      const base = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
      const pdf = await import(base + 'pdf.min.mjs');
      pdf.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
      const doc = await pdf.getDocument({
        data: await file.arrayBuffer(),
        isEvalSupported: false
      }).promise;
      for (let i = 1; i <= doc.numPages; i++) {
        const p = await doc.getPage(i);
        text += (await p.getTextContent()).items.map(x => x.str).join(' ') + '\n';
      }
      await doc.destroy();
    } else text = await file.text();
    if (!text.trim()) throw Error();
    $('outline').value = text;
    topics();
  } catch {
    $('result').textContent = 'Could not read the file. Paste its text or use TXT.';
  }
};
shelf();
swatches();
setTool('select');
buttons();
rebuild(true);
renderInk();
const ro = new ResizeObserver(() => {
  drawModel();
  renderInk();
});
ro.observe($('scene'));
ro.observe($('pad'));
