const toast = document.querySelector('#toast');
let toastTimer;

document.addEventListener('click', async (event) => {
  const button = event.target.closest('.copy-button');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    toast.textContent = '已复制到剪贴板';
  } catch {
    toast.textContent = `复制失败，请手动选择：${button.dataset.copy}`;
  }
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3000);
});

const search = document.querySelector('#group-search');
if (search) {
  const groups = [...document.querySelectorAll('.group')];
  const categories = [...document.querySelectorAll('.category')];
  const hiddenNotice = document.querySelector('[data-hidden-count]');
  const total = groups.length + Number(hiddenNotice.dataset.hiddenCount);

  function updateResults() {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const group of groups) {
      const matches = group.textContent.toLocaleLowerCase().includes(query);
      group.hidden = !matches;
      if (matches) visible++;
    }
    for (const category of categories) {
      category.hidden = !category.querySelector('.group:not([hidden])');
    }
    hiddenNotice.hidden = Boolean(query);
    document.querySelector('#search-count').textContent = query
      ? `找到 ${visible} 个群`
      : `共 ${total} 个群`;
  }
  search.addEventListener('input', updateResults);
  window.addEventListener('pageshow', updateResults);
  updateResults();
}
