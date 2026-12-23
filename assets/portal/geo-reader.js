(() => {
  const key = 'lyzbcy.blog.hide-geo';
  window.blogGeoReader = (checkbox, refresh) => {
    try { checkbox.checked = localStorage.getItem(key) === '1'; } catch (_) {}
    checkbox.addEventListener('change', () => {
      try { localStorage.setItem(key, checkbox.checked ? '1' : '0'); } catch (_) {}
      refresh();
    });
    return () => checkbox.checked;
  };
})();
