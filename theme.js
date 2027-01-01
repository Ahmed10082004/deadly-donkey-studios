(() => {
  const storageKey = 'dds-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let preference;

  function readPreference() {
    try {
      const value = localStorage.getItem(storageKey);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function syncTheme(button) {
    root.dataset.theme = preference ?? (systemTheme.matches ? 'dark' : 'light');
    if (button) {
      const next = root.dataset.theme === 'dark' ? 'Light' : 'Dark';
      button.querySelector('[data-theme-label]').textContent = `${next} mode`;
    }
  }

  preference = readPreference();
  syncTheme();

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    syncTheme(button);
    button.hidden = false;

    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // The switch still works for this page when storage is unavailable.
      }
      syncTheme(button);
    });

    systemTheme.addEventListener('change', () => syncTheme(button));
    window.addEventListener('storage', (event) => {
      if (event.key === storageKey || event.key === null) {
        preference = readPreference();
        syncTheme(button);
      }
    });
  });
})();
