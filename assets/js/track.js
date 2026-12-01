/* Anonymous analytics: PostHog (cookieless) + Vercel Web Analytics and Speed Insights.
   Off for automation, for browsers that opted out, and when ?optout=1 has been visited. */
(function () {
  'use strict';
  var KEY = 'ak_notrack';
  var PH_TOKEN = 'phc_nFwmkD2SQQATdjnUR3NFpyeAyUxVz3YAzaahZzm43vQ6';
  var PH_HOST = 'https://eu.i.posthog.com';
  var PH_ASSETS = 'https://eu-assets.i.posthog.com';

  function store(op, v) { try { return op === 'get' ? localStorage.getItem(KEY) : op === 'set' ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) { return null; } }
  function automated() {
    var ua = navigator.userAgent || '';
    return navigator.webdriver === true || /HeadlessChrome|Playwright|Puppeteer|PhantomJS|Lighthouse|bot|crawl|spider|slurp/i.test(ua);
  }
  function toast(msg) {
    var t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;padding:10px 16px;border-radius:999px;background:#0E1B2E;color:#fff;font:500 13px/1.2 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  /* decide: returns true when tracking may run */
  function allowed(search, auto, flag) {
    if (auto) return false;
    var q = new URLSearchParams(search);
    if (q.get('optout') === '1') return false;
    if (q.get('optin') === '1') return true;
    return flag !== '1';
  }
  window.__akTrackGate = allowed; /* exposed for a unit check */

  var search = location.search;
  var q = new URLSearchParams(search);
  if (q.get('optout') === '1' || q.get('optin') === '1') {
    var out = q.get('optout') === '1';
    if (out) store('set', '1'); else store('del');
    q.delete('optout'); q.delete('optin');
    var clean = location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash;
    try { history.replaceState(null, '', clean); } catch (e) { /* ignore */ }
    var say = function () { toast(out ? 'Tracking off on this browser' : 'Tracking on again on this browser'); };
    if (document.body) say(); else document.addEventListener('DOMContentLoaded', say);
  }
  if (!allowed(search, automated(), store('get'))) return;

  /* ---- Vercel (cookieless) */
  function addScript(src, attrs) {
    var s = document.createElement('script');
    s.defer = true; s.src = src;
    for (var k in attrs || {}) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s);
  }
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
  addScript('/_vercel/insights/script.js');
  addScript('/_vercel/speed-insights/script.js');

  /* ---- PostHog */
  var queue = [], ready = false;
  function track(name, props) {
    if (ready) window.posthog.capture(name, props); else queue.push([name, props]);
  }
  var ph = document.createElement('script');
  ph.async = true; ph.src = PH_ASSETS + '/static/array.js';
  ph.onload = function () {
    if (!window.posthog || !window.posthog.init) return;
    window.posthog.init(PH_TOKEN, {
      api_host: PH_HOST,
      cookieless_mode: 'always',
      persistence: 'memory',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      capture_heatmaps: true,
      capture_dead_clicks: true,
      capture_exceptions: true,
      disable_session_recording: false,
      session_recording: { maskAllInputs: true },
      person_profiles: 'identified_only'
    });
    window.posthog.register({ site: 'aadityakalwani.com' });
    ready = true;
    queue.forEach(function (e) { window.posthog.capture(e[0], e[1]); });
    queue = [];
  };
  document.head.appendChild(ph);

  /* ---- custom events */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (a) {
      var href = a.getAttribute('href') || '';
      if (/\.pdf(\?|$)/i.test(href) && /cv/i.test(href)) track('cv_download', { href: href });
      if (/^mailto:/i.test(href)) track('outbound_click', { target: 'email' });
      else if (/^https?:/i.test(href) && a.hostname !== location.hostname) {
        track('outbound_click', { target: a.hostname.replace(/^www\./, ''), href: href });
      }
    }
    var b = e.target.closest && e.target.closest('button');
    if (b && (b.classList.contains('replay') || b.classList.contains('ph-btn') || b.classList.contains('fp-replay'))) track('replay_click');
  }, true);

  var marks = [25, 50, 75, 100], hit = {};
  function depth() {
    var d = document.documentElement, max = d.scrollHeight - innerHeight;
    if (max <= 0) return;
    var pct = Math.round(scrollY / max * 100);
    marks.forEach(function (m) { if (pct >= m && !hit[m]) { hit[m] = 1; track('scroll_depth', { percent: m }); } });
  }
  addEventListener('scroll', depth, { passive: true });

  var seen = {};
  function watchChapters() {
    var top = document.querySelector('.ph-chapter-top');
    var els = document.querySelectorAll('.ph-ch');
    if (!els.length) return false;
    var obs = new MutationObserver(function () {
      document.querySelectorAll('.ph-ch.is-on').forEach(function (c) {
        var n = (c.querySelector('.ph-chn') || {}).textContent;
        if (n && !seen[n]) { seen[n] = 1; track('chapter_view', { chapter: n }); }
      });
    });
    els.forEach(function (c) { obs.observe(c, { attributes: true, attributeFilter: ['class'] }); });
    return true;
  }
  var tries = 0, iv = setInterval(function () { if (watchChapters() || ++tries > 40) clearInterval(iv); }, 500);
})();
