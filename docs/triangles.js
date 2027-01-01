// Exact configurations from the two manuscripts, rounded only for display.
(() => {
  const lab = document.querySelector('.disk-lab');
  if (!lab) return;
  const diagram = lab.querySelector('#disk-diagram');
  const drawing = diagram.querySelector('.disk-pieces');
  const slider = lab.querySelector('#disk-size');
  const buttons = [...lab.querySelectorAll('[data-count]')];
  const note = lab.querySelector('#disk-note');
  const H = Math.sqrt(3) / 2;
  function three() {
    const q = 5 - 2 * Math.sqrt(6), t = H*q, r = H+t;
    const P = [-q/2,t], Q = [.5-q/2,t-H];
    const A = [0,r], B = [-.5-q/2,t-H], C = [1-q/2,t];
    return {r, pieces: [[A,[-.5,t],[.5,t]], [B,P,Q], [C,P,Q]]};
  }
  function four() {
    // The root of w^4 + 30 w^2 - 72 w + 9 in (0.13, 0.14).
    const w = .13229695665527, q = w*(1-w)/(3-w);
    const u = H*q, t = H*w, v = w/2-q, r = H+t;
    const P = [u,-q/2], Q = [u-H,.5-q/2];
    return {r, pieces: [
      [[r,0],[t,.5],[t,-.5]], [[t,v-1],[t,v],[t-H,v-.5]],
      [[u,1-q/2],P,Q], [[u-H,-.5-q/2],P,Q]
    ]};
  }
  function add(name, attrs) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    drawing.append(element);
  }
  let model;
  function resize() {
    // Zero is the exact optimum. Each tick changes the radius by 0.0007.
    const delta = Number(slider.value);
    const r = model.r + delta * .0007;
    const text = r.toFixed(6);
    const length = r * 100 / Math.SQRT2;
    diagram.querySelector('.disk-outline').setAttribute('r', r*100);
    diagram.querySelector('.disk-radius').setAttribute('d', 'M0 0L' + length + ' -' + length);
    lab.querySelector('#disk-value').value = text;
    slider.setAttribute('aria-valuetext', '半径 ' + text);
    lab.classList.toggle('outside', delta < 0);
    const n = model.pieces.length;
    note.textContent = delta < 0 ? n + ' 个红点露在圆外。换个摆法也装不下。'
      : delta > 0 ? '还留有空隙。向左拖，试试能缩到多小。'
      : n + ' 个顶点恰好落在圆上。拖动滑块试试。';
  }
  function select(n) {
    model = n === 3 ? three() : four();
    for (const button of buttons) button.setAttribute('aria-pressed', String(+button.dataset.count === n));
    diagram.setAttribute('aria-label', n + ' 个单位等边三角形的最优摆法。空心点为圆心，虚线为半径。');
    drawing.replaceChildren();
    model.pieces.forEach((points,i) => add('polygon', {
      points: points.map(([x,y]) => [100*x,100*y].join(',')).join(' '),
      class:['jade','sky','clay','slate'][i]
    }));
    for (const [[x,y]] of model.pieces) add('circle', {cx:100*x,cy:100*y,r:2.6});
    slider.value = 0;
    resize();
  }
  for (const button of buttons) button.addEventListener('click', () => select(+button.dataset.count));
  slider.addEventListener('input', resize);
  lab.querySelector('#disk-reset').addEventListener('click', () => { slider.value = 0; resize(); });
  select(4);
  for (const el of lab.querySelectorAll('[hidden]')) el.removeAttribute('hidden');
})();
