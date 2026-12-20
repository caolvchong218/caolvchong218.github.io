(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const trail = Array.from(document.querySelectorAll('#trail a'));
  const sections = trail.map(link => byId(link.hash.slice(1)));
  const proof = byId('proof');
  function showSection(index) {
    sections.forEach((section, i) => {
      section.hidden = index !== i;
      if (i === index) trail[i].setAttribute('aria-current', 'step');
      else trail[i].removeAttribute('aria-current');
    });
  }
  function selectFromLocation(scroll) {
    const index = trail.findIndex(link => link.hash === location.hash);
    showSection(Math.max(0,index));
    if (scroll && index >= 0) document.querySelector('.paper').scrollIntoView({block:'start'});
  }
  selectFromLocation(Boolean(location.hash));
  window.addEventListener('hashchange', () => selectFromLocation(true));
  proof.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const a = event.target.closest('a[href^="#"]');
    if (!a) return;
    const index = trail.findIndex(link => link.hash === a.hash);
    if (index < 0) return;
    event.preventDefault();
    const paper = document.querySelector('.paper');
    const before = paper.getBoundingClientRect().top;
    showSection(index);
    if (location.hash !== a.hash) {
      try { history.pushState(null,'',a.hash); } catch { location.hash = a.hash; }
    }
    if (a.classList.contains('next')) {
      const heading = sections[index].querySelector('h4');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
    const offset = paper.getBoundingClientRect().top - before;
    if (Math.abs(offset)>1) window.scrollBy(0,offset);
    if (before < -1 || before > window.innerHeight * .5) paper.scrollIntoView({block:'start'});
  });

  const copy = byId('copy-mail');
  const email = document.querySelector('.email');
  const note = byId('copy-note');
  let clear;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(clear);
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      note.textContent = '邮箱地址已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      note.textContent = '已选中邮箱地址，请手动复制';
    }
    clear = setTimeout(() => { note.textContent = ''; },3000);
  });
})();
