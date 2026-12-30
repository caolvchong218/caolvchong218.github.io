(() => {
  'use strict';
  const example = document.querySelector('.representatives');
  const vertices = [...example.querySelectorAll('.vertex')];
  const marks = [...example.querySelectorAll('[data-group]')];
  const groups = new Set(marks.map(el => el.dataset.group));
  const note = document.getElementById('group-note');
  const clear = document.getElementById('clear-group');
  function render() {
    const selected = vertices.filter(v => v.getAttribute('aria-pressed') === 'true');
    const covered = new Set([...groups].filter(group =>
      selected.some(v => group.includes(v.dataset.person))));
    for (const mark of marks) mark.classList.toggle('represented', covered.has(mark.dataset.group));
    const total = selected.length;
    const done = covered.size === groups.size;
    clear.disabled = total === 0;
    example.classList.toggle('solved', done && total === 3);
    if (!total) note.textContent = '点字母选人。两个三角形和下方三条边各算一个圈子。';
    else if (!done) note.textContent = '选了 ' + total + ' 人，已有 ' + covered.size + ' / 5 个圈子有代表。';
    else if (total === 3) note.textContent = '3 人代表了全部 5 个圈子，已经最少了！';
    else note.textContent = '选了 ' + total + ' 人，5 个圈子都齐了。还能再少吗？';
  }
  for (const button of vertices) {
    button.disabled = false;
    button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      render();
    });
  }
  clear.hidden = false;
  clear.addEventListener('click', () => {
    for (const button of vertices) button.setAttribute('aria-pressed', 'false');
    render();
    vertices[0].focus({preventScroll:true});
  });
  render();

  function openNote() {
    const item = document.getElementById(location.hash.slice(1));
    if (!item || !item.matches('.math-shelf details')) return;
    item.open = true;
    requestAnimationFrame(() => item.scrollIntoView({block:'start'}));
  }
  openNote();
  window.addEventListener('hashchange', openNote);
})();
