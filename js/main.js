/*
 * main.js: behaviour shared by every page of asmith-sec.github.io.
 * Plain JavaScript. No libraries, no tracking, no calls to other sites.
 *
 * Every page works without it. This adds the theme switch, the command menu
 * (Ctrl/Cmd + K), copy buttons, and the contact form's email draft.
 */
(function () {
  'use strict';

  const ME = {
    first: 'Anthony',
    last: 'Smith',
    title: 'Systems Engineer',
    email: 'alspsu@gmail.com',
    region: 'NJ',
    site: 'https://asmith-sec.github.io/',
    linkedin: 'https://www.linkedin.com/in/anthony-smith-6a453a89'
  };

  const root = document.documentElement;
  const $ = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const modKey = isMac ? '⌘' : 'Ctrl';

  // Build an element: el('button', { class: 'btn', 'aria-label': 'Close' }, 'Close')
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
    node.append(...children);
    return node;
  }

  // The markup passed in here is always one of the fixed icons below.
  function icon(paths, width) {
    const holder = document.createElement('div');
    holder.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="' + (width || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
    return holder.firstChild;
  }
  const ICONS = {
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    chain: '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    arrow: '<path d="M7 17L17 7M9 7h8v8"/>'
  };

  const isTyping = () => {
    const node = document.activeElement;
    return !!node && (/^(INPUT|TEXTAREA|SELECT)$/.test(node.tagName) || node.isContentEditable);
  };

  /* ── Toast and clipboard ───────────────────────────────── */

  const toast = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
  document.body.append(toast);
  let toastTimer;
  function say(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function copy(text, message) {
    if (!navigator.clipboard) { say('Copying is blocked here. Press ' + modKey + '+C instead.'); return Promise.resolve(false); }
    return navigator.clipboard.writeText(text).then(
      () => { say(message); return true; },
      () => { say('Copying is blocked here. Press ' + modKey + '+C instead.'); return false; }
    );
  }

  function flashCopied(button) {
    button.classList.add('is-copied');
    setTimeout(() => button.classList.remove('is-copied'), 1500);
  }

  /* ── Theme ─────────────────────────────────────────────── */

  const THEME_KEY = 'portfolio-theme';
  const storedTheme = () => { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } };
  const themeMeta = $('meta[name="theme-color"]');
  const favicon = $('link[rel="icon"][data-retint]');

  function paintTheme(theme) {
    root.setAttribute('data-theme', theme);
    const next = theme === 'dark' ? 'light' : 'dark';
    $$('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-label', 'Switch to ' + next + ' mode');
      if (button.hasAttribute('data-text')) button.textContent = next === 'light' ? 'Light mode' : 'Dark mode';
      else button.replaceChildren(icon(theme === 'dark' ? ICONS.moon : ICONS.sun));
    });

    const css = getComputedStyle(root);
    const colour = name => css.getPropertyValue(name).trim();
    if (themeMeta) themeMeta.content = colour('--color-bg');
    if (favicon) {
      const line = colour('--color-primary');
      favicon.href = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
        '<rect width="32" height="32" rx="7" fill="' + colour('--color-bg') + '"/>' +
        '<g fill="none" stroke="' + line + '" stroke-width="2" stroke-linecap="round">' +
        '<path d="M16 4L6 8.5V16c0 5.523 4.25 9.996 10 10.995C21.75 25.996 26 21.523 26 16V8.5L16 4z"/>' +
        '<path d="M16 10v3.5M16 18.5V22M10 16h3.5M18.5 16H22"/></g>' +
        '<circle cx="16" cy="16" r="2.5" fill="' + line + '"/></svg>');
    }
  }

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* storage blocked: lasts for this page only */ }
    paintTheme(next);
  }

  paintTheme(root.getAttribute('data-theme') || 'dark');
  $$('[data-theme-toggle]').forEach(button => button.addEventListener('click', toggleTheme));
  // Follow the operating system until the visitor picks a theme here.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
    if (!storedTheme()) paintTheme(event.matches ? 'dark' : 'light');
  });

  /* ── Navigation ────────────────────────────────────────── */

  const nav = $('#main-nav');
  const burger = $('#nav-hamburger');
  const mobileNav = $('#nav-mobile');

  if (burger && mobileNav) {
    const setMenu = open => {
      mobileNav.classList.toggle('is-open', open);
      burger.classList.toggle('is-active', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    };
    burger.addEventListener('click', () => setMenu(!mobileNav.classList.contains('is-open')));
    mobileNav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !mobileNav.classList.contains('is-open')) return;
      setMenu(false);
      burger.focus();
    });
    matchMedia('(min-width: 769px)').addEventListener('change', () => setMenu(false));
  }

  // Anchored headings stop just below the sticky nav, whatever its height is.
  if (nav) {
    const measure = () => root.style.setProperty('--nav-height', nav.offsetHeight + 'px');
    measure();
    addEventListener('resize', measure, { passive: true });
  }

  // Fetch a page when someone points at its link, so the click feels instant.
  const connection = navigator.connection;
  if (!connection || (!connection.saveData && !/2g/.test(connection.effectiveType || ''))) {
    const fetched = new Set([location.href]);
    const warm = event => {
      const link = event.currentTarget;
      const url = link.href.split('#')[0];
      if (link.origin !== location.origin || link.target === '_blank' || fetched.has(url)) return;
      fetched.add(url);
      document.head.append(el('link', { rel: 'prefetch', href: url }));
    };
    $$('.nav__links a, .btn-row a, .feature a').forEach(link => {
      link.addEventListener('mouseenter', warm, { passive: true });
      link.addEventListener('focus', warm, { passive: true });
    });
  }

  /* ── Scrolling ─────────────────────────────────────────── */

  const progress = el('div', { class: 'scroll-progress', 'aria-hidden': 'true' });
  const toTop = el('button', { type: 'button', class: 'back-to-top', 'aria-label': 'Back to top' }, icon(ICONS.up, 2.5));
  document.body.append(progress, toTop);
  toTop.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: lessMotion ? 'auto' : 'smooth' });
    const skip = $('.skip-link');
    if (skip) skip.focus({ preventScroll: true });
  });

  const onScroll = [];
  let scheduled = false;
  const runScroll = () => { scheduled = false; onScroll.forEach(fn => fn()); };
  const scheduleScroll = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(runScroll); } };
  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', scheduleScroll, { passive: true });
  onScroll.push(() => {
    const room = root.scrollHeight - root.clientHeight;
    progress.style.transform = 'scaleX(' + (room > 0 ? Math.min(1, scrollY / room) : 0) + ')';
    toTop.classList.toggle('is-visible', scrollY > 600);
    if (nav) nav.classList.toggle('nav--scrolled', scrollY > 8);
  });

  // Reveal sections as they come into view.
  const fades = $$('.fade-in');
  if (lessMotion || !('IntersectionObserver' in window)) {
    fades.forEach(node => node.classList.add('visible'));
  } else {
    const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      watcher.unobserve(entry.target);
    }), { rootMargin: '0px 0px -20px 0px' });
    fades.forEach(node => watcher.observe(node));
    addEventListener('beforeprint', () => fades.forEach(node => node.classList.add('visible')));
  }

  /* ── Links ─────────────────────────────────────────────── */

  // Off-site links open in a new tab, and say so.
  $$('a[href^="http"]').forEach(link => {
    if (link.origin === location.origin) return;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (!link.closest('.badge-side, .footer__links, .nav')) {
      const arrow = icon(ICONS.arrow, 2.5);
      arrow.setAttribute('class', 'ext-icon');
      link.append(arrow);
    }
    link.append(el('span', { class: 'visually-hidden' }, ' (opens in a new tab)'));
  });

  const nameOf = node => (node.dataset.name || node.textContent).replace(/\s+/g, ' ').trim();

  // Headings with an id get a small button that copies a link to them.
  const linkable = $$('[data-linkable][id], [id] [data-linkable]').map(heading => ({
    heading: heading,
    id: heading.id || heading.closest('[id]').id,
    name: nameOf(heading)
  }));
  linkable.forEach(item => {
    item.heading.dataset.name = item.name;
    const button = el('button', { type: 'button', class: 'share', 'aria-label': 'Copy link to ' + item.name, title: 'Copy link' }, icon(ICONS.chain));
    button.addEventListener('click', () => {
      copy(location.origin + location.pathname + '#' + item.id, 'Link copied').then(ok => { if (ok) flashCopied(button); });
    });
    item.heading.append(button);
  });

  function jumpTo(id) {
    if (location.hash === '#' + id) document.getElementById(id).scrollIntoView();
    else location.hash = id;      // the browser scrolls, and Back returns to where you were
  }

  /* ── Code samples ──────────────────────────────────────── */

  $$('.code--command').forEach(block => {
    const button = el('button', { type: 'button', class: 'copy-btn' }, 'Copy');
    button.addEventListener('click', () => {
      const source = $('pre', block).cloneNode(true);
      $$('.c-prompt', source).forEach(node => node.remove());
      // Copy it as one line: PowerShell doesn't understand a trailing backslash.
      const line = source.textContent.replace(/\s*\\\n\s*/g, ' ').trim();
      copy(line, 'Command copied').then(ok => { if (ok) flashCopied(button); });
    });
    $('.code__label', block).append(button);
  });

  // Sample output can be wider than a phone. Let the keyboard scroll it when it is.
  const outputs = $$('.code--output pre');
  if (outputs.length) {
    const update = () => outputs.forEach(pre => {
      if (pre.scrollWidth > pre.clientWidth + 1) pre.tabIndex = 0;
      else pre.removeAttribute('tabindex');
    });
    update();
    onScroll.push(update);
    if (document.fonts) document.fonts.ready.then(update);
  }

  /* ── Dialogs ───────────────────────────────────────────── */

  // Shared open/close for the command menu and the keyboard help.
  function makeDialog(label, extraClass) {
    const box = el('div', { class: 'dialog ' + extraClass, role: 'dialog', 'aria-modal': 'true', 'aria-label': label });
    const overlay = el('div', { class: 'overlay' }, box);
    let cameFrom = null;
    overlay.hidden = true;
    document.body.append(overlay);

    const isOpen = () => !overlay.hidden && overlay.classList.contains('is-open');
    function open(focusOn) {
      cameFrom = document.activeElement;
      overlay.hidden = false;
      void overlay.offsetWidth;               // restart the transition
      overlay.classList.add('is-open');
      focusOn.focus();
    }
    function close() {
      if (!isOpen()) return;
      overlay.classList.remove('is-open');
      setTimeout(() => { if (!overlay.classList.contains('is-open')) overlay.hidden = true; }, lessMotion ? 0 : 180);
      if (cameFrom && cameFrom.focus) cameFrom.focus({ preventScroll: true });
    }
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    overlay.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
      else if (event.key === 'Tab') event.preventDefault();   // each dialog has one thing to focus
    });
    return { box: box, open: open, close: close, isOpen: isOpen };
  }

  /* ── Command menu (Ctrl/Cmd + K, or /) ─────────────────── */

  const menu = makeDialog('Command menu', 'dialog--menu');
  const menuInput = el('input', {
    class: 'cmdk__input', type: 'text', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'cmdk-list',
    'aria-autocomplete': 'list', 'aria-label': 'Search pages and actions', placeholder: 'Jump to a page or action',
    autocomplete: 'off', spellcheck: 'false'
  });
  const menuList = el('ul', { class: 'cmdk__list', id: 'cmdk-list', role: 'listbox', 'aria-label': 'Results' });
  const key = name => el('kbd', {}, name);
  menu.box.append(
    el('div', { class: 'dialog__head' }, menuInput),
    menuList,
    el('div', { class: 'dialog__foot' },
      el('span', {}, key('↑'), ' ', key('↓'), ' move'),
      el('span', {}, key('Enter'), ' open'),
      el('span', {}, key('Esc'), ' close'))
  );

  let commands = [];
  let shown = [];
  let active = 0;

  function listCommands() {
    const list = $$('.nav__links a').map(link => ({ label: nameOf(link), kind: 'page', run: () => { location.href = link.href; } }));
    const openNew = href => () => window.open(href, '_blank', 'noopener');
    const resume = $('.nav a[href$=".pdf"]');
    if (resume) list.push({ label: 'Resume (PDF)', kind: 'file', words: 'cv', run: openNew(resume.href) });
    list.push(
      { label: 'GitHub profile', kind: 'link', run: openNew('https://github.com/asmith-sec') },
      { label: 'Continuous monitoring toolkit on GitHub', kind: 'link', words: 'conmon scripts code repo', run: openNew('https://github.com/asmith-sec/conmon-toolkit') },
      { label: 'LinkedIn profile', kind: 'link', run: openNew(ME.linkedin) },
      { label: 'Copy email address', kind: 'action', words: 'contact ' + ME.email, run: () => copy(ME.email, 'Copied ' + ME.email) },
      { label: 'Copy link to this page', kind: 'action', words: 'share url', run: () => copy(location.origin + location.pathname, 'Link copied') },
      { label: 'Switch light / dark mode', kind: 'action', words: 'theme', run: toggleTheme },
      { label: 'Print or save as PDF', kind: 'action', run: () => window.print() },
      { label: 'Keyboard shortcuts', kind: 'action', words: 'help', run: openHelp }
    );
    linkable.forEach(item => list.push({ label: item.name, kind: 'on this page', run: () => jumpTo(item.id) }));
    return list;
  }

  function setActive(index) {
    const items = $$('.cmdk__item', menuList);
    if (!items.length) return;
    active = (index + items.length) % items.length;
    items.forEach((item, i) => item.setAttribute('aria-selected', String(i === active)));
    menuInput.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  }

  function renderMenu() {
    const words = menuInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    shown = commands.filter(command => {
      const text = (command.label + ' ' + command.kind + ' ' + (command.words || '')).toLowerCase();
      return words.every(word => text.includes(word));
    });
    menuList.replaceChildren(...shown.map((command, i) => {
      const item = el('li', { class: 'cmdk__item', role: 'option', id: 'cmdk-' + i }, el('span', {}, command.label), el('span', {}, command.kind));
      item.addEventListener('click', () => runCommand(command));
      item.addEventListener('mousemove', () => { if (active !== i) setActive(i); });
      return item;
    }));
    if (shown.length) setActive(0);
    else {
      menuInput.removeAttribute('aria-activedescendant');
      menuList.append(el('li', { class: 'cmdk__empty' }, 'No matches'));
    }
  }

  function runCommand(command) { menu.close(); command.run(); }

  function openMenu() {
    commands = listCommands();
    menuInput.value = '';
    renderMenu();
    menu.open(menuInput);
  }

  menuInput.addEventListener('input', renderMenu);
  menuInput.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(active + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive(active - 1); }
    else if (event.key === 'Enter' && shown[active]) { event.preventDefault(); runCommand(shown[active]); }
  });

  // A small "Ctrl K" chip in the nav, for people with a mouse and a keyboard.
  const actions = $('.nav__actions');
  if (actions && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const chip = el('button', { type: 'button', class: 'cmdk-hint', 'aria-label': modKey + ' K, open command menu', title: 'Command menu' }, key(modKey), ' ', key('K'));
    chip.addEventListener('click', openMenu);
    actions.prepend(chip);
  }

  /* ── Keyboard help (?) ─────────────────────────────────── */

  const help = makeDialog('Keyboard shortcuts', 'dialog--help');
  const closeHelp = el('button', { type: 'button', class: 'dialog__close', 'aria-label': 'Close keyboard shortcuts' }, key('Esc'));
  closeHelp.addEventListener('click', help.close);
  help.box.append(
    el('div', { class: 'dialog__head' }, 'Keyboard shortcuts', closeHelp),
    el('dl', { class: 'help__rows' }, ...[
      [[modKey, 'K'], 'Open the command menu'],
      [['/'], 'Open the command menu'],
      [['[', ']'], 'Previous or next section'],
      [['?'], 'Show this list'],
      [['Esc'], 'Close a menu']
    ].map(([keys, text]) => el('div', {}, el('dt', {}, ...keys.map(key)), el('dd', {}, text))))
  );
  function openHelp() { help.open(closeHelp); }

  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      help.close();
      if (menu.isOpen()) menu.close(); else openMenu();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || isTyping() || menu.isOpen() || help.isOpen()) return;
    if (event.key === '/') { event.preventDefault(); openMenu(); }
    else if (event.key === '?') { event.preventDefault(); openHelp(); }
    else if (event.key === ']') stepSection(1);
    else if (event.key === '[') stepSection(-1);
  });

  /* ── Section rail ──────────────────────────────────────── */

  const sections = linkable.filter(item => item.heading.matches('.section-header__title, .case__title, .tool__name'));
  let current = 0;
  let railLinks = [];

  if (sections.length >= 3) {
    railLinks = sections.map(item => el('a', { href: '#' + item.id, 'aria-label': item.name }, el('span', { 'aria-hidden': 'true' }, item.name)));
    document.body.append(el('nav', { class: 'section-nav', 'aria-label': 'On this page' },
      el('ol', {}, ...railLinks.map(link => el('li', {}, link)))));
    onScroll.push(() => {
      const line = innerHeight * 0.3;
      const atEnd = scrollY + innerHeight >= root.scrollHeight - 4;
      const passed = sections.filter(item => item.heading.getBoundingClientRect().top <= line).length;
      current = atEnd ? sections.length - 1 : Math.max(0, passed - 1);
      railLinks.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }

  function stepSection(step) {
    if (!railLinks.length) return;
    const next = Math.min(sections.length - 1, Math.max(0, current + step));
    jumpTo(sections[next].id);
  }

  /* ── Contact page ──────────────────────────────────────── */

  $$('[data-copy]').forEach(button => button.addEventListener('click', () => {
    copy(button.dataset.copy, 'Copied ' + button.dataset.copy).then(ok => { if (ok) flashCopied(button); });
  }));

  // There is no server behind this site, so the form writes an email draft and hands it
  // to the visitor's own mail app. It never claims the message was sent.
  const form = $('#contact-form');
  if (form) {
    const fields = { name: $('#name'), email: $('#email'), subject: $('#subject'), message: $('#message') };
    const result = $('#form-result');

    const problemWith = {
      name: value => value ? '' : 'Please enter your name.',
      email: value => !value ? 'Please enter your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'That email address looks incomplete.',
      message: value => value ? '' : 'Please add a short message.'
    };

    function showProblem(input, text) {
      const old = $('.field-error', input.parentNode);
      if (old) old.remove();
      if (!text) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', input.id + '-error');
      input.after(el('p', { class: 'field-error', id: input.id + '-error' }, text));
    }

    function draft() {
      const value = name => fields[name].value.trim();
      return {
        subject: value('subject') || 'Message from your portfolio site',
        body: value('message') + '\n\n' + value('name') + '\n' + value('email')
      };
    }

    Object.keys(problemWith).forEach(name => fields[name].addEventListener('input', () => showProblem(fields[name], '')));

    form.addEventListener('submit', event => {
      event.preventDefault();
      let firstProblem = null;
      Object.keys(problemWith).forEach(name => {
        const text = problemWith[name](fields[name].value.trim());
        showProblem(fields[name], text);
        if (text && !firstProblem) firstProblem = fields[name];
      });
      if (firstProblem) { result.hidden = true; firstProblem.focus(); return; }

      const mail = draft();
      result.hidden = false;
      location.href = 'mailto:' + ME.email + '?subject=' + encodeURIComponent(mail.subject) + '&body=' + encodeURIComponent(mail.body.replace(/\n/g, '\r\n'));
    });

    $('#copy-message').addEventListener('click', () => {
      const mail = draft();
      copy('To: ' + ME.email + '\nSubject: ' + mail.subject + '\n\n' + mail.body, 'Message copied');
    });
  }

  // A contact card that phones and Outlook can import.
  const cardButton = $('#save-contact');
  if (cardButton) {
    cardButton.hidden = false;
    cardButton.addEventListener('click', () => {
      const card = [
        'BEGIN:VCARD', 'VERSION:3.0',
        'N:' + ME.last + ';' + ME.first + ';;;',
        'FN:' + ME.first + ' ' + ME.last,
        'TITLE:' + ME.title,
        'EMAIL;TYPE=INTERNET,PREF:' + ME.email,
        'ADR;TYPE=WORK:;;;;' + ME.region + ';;',
        'URL:' + ME.site,
        'X-SOCIALPROFILE;TYPE=linkedin:' + ME.linkedin,
        'END:VCARD', ''
      ].join('\r\n');
      const url = URL.createObjectURL(new Blob([card], { type: 'text/vcard;charset=utf-8' }));
      const link = el('a', { href: url, download: ME.first + '-' + ME.last + '.vcf' });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      say('Contact card downloaded');
    });
  }

  $$('[data-year]').forEach(node => { node.textContent = new Date().getFullYear(); });

  runScroll();
  root.classList.add('ready');
})();
