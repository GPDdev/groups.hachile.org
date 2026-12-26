const more = document.querySelector('.more');
const menu = document.querySelector('#more');
function toggleMenu(open) {
  menu.hidden = !open;
  more.setAttribute('aria-expanded', String(open));
}
const timers = new WeakMap();
const notice = document.querySelector('#notice');
document.addEventListener('click', async event => {
  toggleMenu(more.contains(event.target) && menu.hidden);
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const value = button.dataset.copy;
  try {
    await navigator.clipboard.writeText(value);
    clearTimeout(timers.get(button));
    button.classList.add('success');
    button.querySelector('.done').hidden = false;
    notice.textContent = '已复制 ' + value;
    timers.set(button, setTimeout(() => {
      button.classList.remove('success');
      button.querySelector('.done').hidden = true;
    }, 1900));
  } catch {
    const modal = document.querySelector('#manual');
    const input = modal.querySelector('input');
    input.value = value;
    modal.showModal();
    input.focus();
    input.select();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) { toggleMenu(false); more.focus(); }
});
const search = document.querySelector('#group-search');
if (search) {
  const directory = document.querySelector('#directory');
  const dock = document.querySelector('.dock');
  const panels = document.querySelectorAll('.overview, .extras');
  const categories = Array.from(document.querySelectorAll('.category'));
  const clear = document.querySelector('.clear');
  const tools = document.querySelector('.tools');
  const filters = Array.from(tools.querySelectorAll('button'));
  const hiddenCount = document.querySelector('[data-hidden-count]');
  const count = document.querySelector('#search-count');
  const about = document.querySelector('#about');
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/(\d)群/g, (_, n) => '零一二三四五六七八九'[n] + '群');
  const groups = Array.from(directory.querySelectorAll('.group'), row => {
    const name = row.querySelector('h3').textContent;
    const info = row.querySelector('p')?.textContent || '';
    const number = row.querySelector('[data-copy]')?.dataset.copy || '';
    const alias = name.includes('AI大模型') ? [
      'AI' + (name.match(/[二三四五]群/)?.[0] || '主群'),
      'AI' + info, info.includes('学术') ? 'AI学术群' : '',
      info.includes('内部') ? 'AI校内群 同济校内' : '',
      info.includes('商业') ? 'AI推广群' : ''
    ].join(' ') : '';
    return {row, type:row.closest('.category').id, text:normalize([name,info,number,alias].join(' '))};
  });
  const total = groups.length + Number(hiddenCount.dataset.hiddenCount);
  let type = 'all';
  const isFiltered = () => Boolean(search.value.trim()) || type !== 'all';
  function updateTools() {
    const nearDirectory = directory.getBoundingClientRect().top - tools.offsetHeight < 158;
    tools.hidden = !isFiltered() && !nearDirectory;
  }
  function render() {
    const words = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const filtered = isFiltered();
    document.body.classList.toggle('searching',filtered);
    panels.forEach(panel => panel.hidden = filtered);
    document.querySelectorAll('.quick, kbd').forEach(node => node.hidden = filtered);
    clear.hidden = !filtered;
    hiddenCount.hidden = filtered;
    directory.querySelector('.directory-note').hidden = filtered;
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.type === type)));
    let matches = 0;
    for (const entry of groups) {
      entry.row.hidden = (type !== 'all' && type !== entry.type) || !words.every(word => entry.text.includes(word));
      if (!entry.row.hidden) matches++;
    }
    for (const category of categories) {
      const n = category.querySelectorAll('.group:not([hidden])').length;
      category.hidden = n === 0;
      category.querySelector('.cat span').textContent = n + ' 个';
    }
    document.querySelector('#empty').hidden = matches > 0;
    directory.querySelector('h2').textContent = filtered ? '筛选结果' : 'QQ 群目录';
    count.textContent = filtered ? '找到 ' + matches + ' 个群' : '共 ' + total + ' 个 QQ 群，公开展示 ' + groups.length + ' 个';
    updateTools();
  }
  function showResults() {
    dock.scrollIntoView({block:'start'});
    if (!isFiltered()) directory.scrollIntoView({block:'start'});
    updateTools();
  }
  function reset() {
    type = 'all';
    search.value = '';
    render();
    showResults();
    search.focus({preventScroll:true});
  }
  clear.addEventListener('click',reset);
  document.querySelector('#reset').addEventListener('click',reset);
  search.addEventListener('input', () => {
    const wasActive = document.body.classList.contains('searching');
    render();
    if (wasActive !== isFiltered() || dock.getBoundingClientRect().top < 1) showResults();
  });
  search.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') { showResults(); search.blur(); }
    if (event.key === 'Escape') { event.preventDefault(); reset(); }
  });
  for (const btn of document.querySelectorAll('[data-query]')) btn.addEventListener('click', () => {
    search.value = btn.dataset.query; type = 'all'; render(); showResults();
  });
  filters.forEach(btn => btn.addEventListener('click', () => {
    type = btn.dataset.type;
    render(); showResults();
  }));
  function visit(hash) {
    if (hash === '#about') about.open = true;
    if (hash && document.getElementById(hash.slice(1))) {
      if (isFiltered()) { type = 'all'; search.value = ''; render(); }
      document.getElementById(hash.slice(1)).scrollIntoView();
      updateTools();
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== link.hash || location.search) {
      const destination = new URL(location.href);
      destination.search = '';
      destination.hash = link.hash;
      history.pushState(null, '', destination);
    }
    visit(link.hash);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.target.matches('input,textarea') || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
    event.preventDefault(); search.focus(); search.select();
  });
  function loadPage() {
    const query = new URLSearchParams(location.search).get('q');
    type = 'all'; search.value = query || ''; render();
    if (query) showResults(); else visit(location.hash);
  }
  window.addEventListener('popstate', loadPage);
  window.addEventListener('scroll',updateTools,{passive:true});
  window.addEventListener('resize',updateTools);
  loadPage();
}
