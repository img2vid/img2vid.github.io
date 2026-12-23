(() => {
  const doc = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem('img2vid.theme'); } catch {}
  function apply(){
    const dark = choice ? choice === 'dark' : system.matches;
    doc.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    button.title = button.getAttribute('aria-label');
    button.innerHTML = '<svg class="ic" viewBox="0 0 24 24">' + (dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>'
      : '<path d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z"/>') + '</svg>';
  }
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelector('[data-theme-toggle]').addEventListener('click', () => {
      choice = doc.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('img2vid.theme', choice); } catch {}
      apply();
    });
  });
  system.addEventListener?.('change',apply);
})();
