/*
 * theme.js: picks light or dark before the first paint, so the page never flashes the
 * wrong colours. It loads in <head> and blocks rendering on purpose, so keep it tiny.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var theme = null;
  try { theme = localStorage.getItem('portfolio-theme'); } catch (e) { /* storage blocked */ }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  root.setAttribute('data-theme', theme);

  // "js" lets the CSS hide things that main.js will reveal. If main.js never arrives,
  // take it back so nothing stays hidden.
  root.classList.add('js');
  setTimeout(function () {
    if (!root.classList.contains('ready')) root.classList.remove('js');
  }, 4000);
})();
