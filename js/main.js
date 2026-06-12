/* ============================================================
   NickMa — Personal Homepage
   main.js:深浅色切换 / 页脚年份 / 滚动浮现动效
   无任何依赖,所有功能均为渐进增强,无 JS 时页面仍可用。
   ============================================================ */

(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- 1. 深浅色主题切换 ---------- */
  var THEME_KEY = 'theme';
  var toggle = document.getElementById('theme-toggle');

  function systemPrefersDark() {
    return window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function currentTheme() {
    // 手动设置过则以记忆为准,否则跟随系统
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* 隐私模式下忽略 */ }
    if (saved === 'dark' || saved === 'light') return saved;
    return systemPrefersDark() ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* 忽略 */ }
    }
    if (toggle) {
      toggle.setAttribute(
        'aria-label',
        theme === 'dark' ? '切换为浅色模式' : '切换为深色模式'
      );
    }
  }

  // 初始化:仅当用户曾手动选择时才写入 data-theme,
  // 否则交给 CSS 的 prefers-color-scheme 自动处理。
  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      applyTheme(savedTheme, false);
    }
  } catch (e) { /* 忽略 */ }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  // 用户未手动设置时,跟随系统深浅色实时变化
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* 忽略 */ }
      if (saved !== 'dark' && saved !== 'light') {
        // 移除手动属性,让 CSS 自动跟随
        root.removeAttribute('data-theme');
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange); // 旧浏览器兼容
  }

  /* ---------- 2. 页脚年份自动更新 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- 3. 滚动浮现动效(.reveal → .is-visible) ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reveals.length) {
    if (!('IntersectionObserver' in window) || reducedMotion) {
      // 不支持或用户偏好减少动效:直接全部显示
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target); // 只浮现一次
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
      );
      reveals.forEach(function (el) { observer.observe(el); });
    }
  }
})();
