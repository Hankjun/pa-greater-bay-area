(() => {
  const root = document.documentElement;
  const key = 'af-theme';
  function apply(value) {
    const dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const btn = document.querySelector('#theme-switch');
    if (btn) {
      btn.textContent = dark ? '☀  浅色' : '☾  深色';
      btn.setAttribute('aria-label', '切换到' + (dark ? '浅色' : '深色') + '主题');
    }
  }
  let initial;
  try { initial = localStorage.getItem(key); } catch {}
  apply(initial);
  window.addEventListener('storage', e => { if (e.key === key) apply(e.newValue); });
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.createElement('button');
    btn.id = 'theme-switch';
    btn.className = 'small-button';
    document.querySelector('.header-inner').append(btn);
    apply(root.dataset.theme);
    btn.onclick = () => {
      apply(root.dataset.theme === 'light' ? 'dark' : 'light');
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    };
  });
})();