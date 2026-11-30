(() => {
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let chosen;
  try {
    const saved = localStorage.getItem('alor-pothe-theme');
    if (saved === 'light' || saved === 'dark') chosen = saved;
  } catch {}

  function apply() {
    const theme = chosen ?? (system.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    document.querySelector('.theme-control')?.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelector('.theme-control').addEventListener('click', () => {
      chosen = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('alor-pothe-theme', chosen); } catch {}
      apply();
    });
  });
})();
