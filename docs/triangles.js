// Coordinates from the manuscripts, rounded only for display.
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
  function seven() {
    const a = Math.PI / 7;
    const r = .5 / Math.sin(a);
    const tip = r * Math.cos(a) - H;
    const point = (length, angle) => [length * Math.cos(angle), length * Math.sin(angle)];
    const rim = Array.from({length: 7}, (_, i) => point(r, Math.PI/2 + (2*i-1)*a));
    return {r, pieces: rim.map((v, i) => [
      v, rim[(i+1)%7], point(tip, Math.PI/2 + 2*i*a)
    ])};
  }
  function eight() {
    // Unique positive root of 18x³ + 5x² + 8x - 4 = 0.
    let lo = .33968, hi = .33970;
    for (let i = 0; i < 40; i++) {
      const x = (lo + hi) / 2;
      if (((18*x + 5)*x + 8)*x < 4) lo = x;
      else hi = x;
    }
    const d = H * (lo + hi) / 2, L = Math.hypot(1, d), b = H + d;
    const r = Math.hypot(b, .5);
    const P = [0,d], M = [.5,d], T = [.5,b], E = [1,d], A = [0,d-H];
    const Q = [d/L,-d*d/L], D = [0,-L];
    const lower = [(b-.5*d)/L,(-b*d-.5)/L];
    const upper = [(b+.5*d)/L,(-b*d+.5)/L];
    const mirror = ([x,y]) => [-x,y];
    return {r, pieces: [
      [Q,lower,D], [mirror(Q),mirror(lower),D],
      [mirror(Q),mirror(lower),mirror(upper)], [Q,lower,upper],
      [A,M,mirror(M)], [P,T,mirror(T)], [P,T,E], [P,mirror(T),mirror(E)]
    ], colors: ['jade','jade','sky','sky','clay','sky','jade','jade']};
  }
  const configurations = new Map([[3,three],[4,four],[7,seven],[8,eight]]);
  function contacts({r, pieces}) {
    const points = [];
    for (const [x,y] of pieces.flat()) {
      if (Math.abs(Math.hypot(x,y) - r) > 1e-9) continue;
      if (!points.some(([u,v]) => Math.hypot(x-u,y-v) < 1e-9)) points.push([x,y]);
    }
    return points;
  }
  function add(name, attrs) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    drawing.append(element);
  }
  let model;
  function resize() {
    // Zero is the reference radius. Each tick changes it by 0.0007.
    const delta = Number(slider.value);
    const r = model.r + delta * .0007;
    const text = r.toFixed(6);
    const length = r * 100 / Math.SQRT2;
    diagram.querySelector('.disk-outline').setAttribute('r', r*100);
    diagram.querySelector('.disk-radius').setAttribute('d', 'M0 0L' + length + ' -' + length);
    lab.querySelector('#disk-value').value = text;
    slider.setAttribute('aria-valuetext', '半径 ' + text);
    lab.classList.toggle('outside', delta < 0);
    const count = model.contacts.length;
    note.textContent = delta < 0 ? count + ' 个红点露在圆外。向右拖动，试着把它们都装进去。'
      : delta > 0 ? '还留有空隙。向左拖，试试能缩到多小。'
      : model.pieces.length === 8 ? '橙色块不触圆，外围七块有 6 个触圆点。'
      : model.pieces.length === 7 ? '圆周上的 7 个点，每个都由两块三角形共用。'
      : count + ' 个顶点恰好落在圆上。拖动滑块试试。';
  }
  function select(n) {
    model = configurations.get(n)();
    model.contacts = contacts(model);
    for (const button of buttons) button.setAttribute('aria-pressed', String(+button.dataset.count === n));
    diagram.setAttribute('aria-label', n + ' 个单位等边三角形，' + model.contacts.length + ' 个圆周接触点。空心点为圆心，虚线为半径。');
    const half = Math.max(112, Math.ceil(100 * model.r + 13));
    diagram.setAttribute('viewBox', [-half,-half,2*half,2*half].join(' '));
    drawing.replaceChildren();
    model.pieces.forEach((points,i) => add('polygon', {
      points: points.map(([x,y]) => [100*x,100*y].join(',')).join(' '),
      class: model.colors ? model.colors[i] : ['jade','sky','clay','slate'][i%4]
    }));
    for (const [x,y] of model.contacts) add('circle', {cx:100*x,cy:100*y,r:2.6});
    slider.value = 0;
    resize();
  }
  for (const button of buttons) button.addEventListener('click', () => {
    const n = +button.dataset.count;
    select(n);
    const url = new URL(location.href);
    if (url.hash && url.hash !== '#triangles') return;
    if (n === 4) url.searchParams.delete('n');
    else url.searchParams.set('n', n);
    url.hash = 'triangles';
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      history.replaceState(history.state, '', url);
    }
  });
  slider.addEventListener('input', resize);
  lab.querySelector('#disk-reset').addEventListener('click', () => { slider.value = 0; resize(); });
  const requested = Number(new URLSearchParams(location.search).get('n'));
  select(configurations.has(requested) ? requested : 4);
  for (const el of lab.querySelectorAll('[hidden]')) el.removeAttribute('hidden');
})();
