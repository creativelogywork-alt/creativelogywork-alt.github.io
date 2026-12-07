// Demo shell for the landing-page portfolio: bar (back · Web/Mobile tabs · get in touch) + the demo in an iframe.
// Adapted from the Omnify Lab showcase shell, restyled to match the portfolio (ink #1a1814, paper #f3f0e8, accent #e0582c, Geist).
//
// Each demos/<slug>/index.html is only this, the demo itself lives next to it (site.html):
//   <script src="../demo-bar.js" data-name="Elevate Coffee" data-src="site.html" data-view="web"></script>
//
// data-name  Project name (tab title + email subject).
// data-src   The demo page, relative to this folder. Default "site.html".
// data-view  Default view: "web" or "mobile". ?view=web|mobile in the URL overrides it.
//
// On a phone the tabs and the phone mockup are dropped and the demo fills the screen under the bar.
(function () {
  'use strict';
  var me = document.currentScript;
  var attr = function (n, d) { return (me && me.getAttribute(n)) || d; };
  var MAIL = 'creativelogy.work@gmail.com';
  var name = attr('data-name', 'Demo');
  var src = attr('data-src', 'site.html');
  var q = new URLSearchParams(location.search);
  var back = '#landing';
  var view = /^(web|mobile)$/.test(q.get('view') || '') ? q.get('view') : (attr('data-view', 'web') === 'mobile' ? 'mobile' : 'web');
  var t = { back: 'Back to portfolio', backS: 'Back', wa: 'Get in touch', waS: 'Contact', web: 'Web', mobile: 'Mobile',
    subj: 'About the ' + name + ' demo', msg: "Hi Khalifah, I just tried the " + name + " demo and I'd like to talk about a landing page." };
  if (!document.title) document.title = name + ' · Demo';

  var H = 60, PW = 390, PH = 844, BEZEL = 12;
  var css = [
    'html,body{margin:0;height:100%;overflow:hidden;background:#f3f0e8}',
    "#om-bar{position:fixed;left:0;right:0;top:0;z-index:2;height:" + H + "px;padding:env(safe-area-inset-top) max(16px,env(safe-area-inset-right)) 0 max(16px,env(safe-area-inset-left));box-sizing:content-box;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;background:#1a1814;color:#f3f0e8;font:500 14px/1 'Geist',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased}",
    '#om-bar a{display:inline-flex;align-items:center;gap:8px;text-decoration:none;white-space:nowrap;border-radius:999px;min-height:40px;box-sizing:border-box}',
    '#om-bar .om-back{color:#f3f0e8;padding:0 14px 0 10px;justify-self:start;border:1px solid rgba(243,240,232,.22)}#om-bar .om-back:hover{border-color:#f3f0e8}',
    '#om-bar .om-name{display:inline-flex;align-items:center;gap:10px;margin-left:12px;font-weight:500;color:rgba(243,240,232,.7);overflow:hidden;text-overflow:ellipsis}#om-bar .om-dot{width:8px;height:8px;border-radius:50%;background:#e0582c;flex:none}',
    '#om-bar .om-wa{justify-self:end;background:#e0582c;color:#1a1814;padding:0 18px}#om-bar .om-wa:hover{background:#f3f0e8}',
    '#om-tabs{display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(243,240,232,.08);border:1px solid rgba(243,240,232,.14)}',
    '#om-tabs button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:0 16px;height:34px;border-radius:999px;color:rgba(243,240,232,.7);font:500 13px/1 inherit;font-family:inherit}',
    '#om-tabs button:hover{color:#f3f0e8}#om-tabs button[aria-selected=true]{background:#e0582c;color:#1a1814}',
    '#om-tabs button:focus-visible,#om-bar a:focus-visible{outline:2px solid #e0582c;outline-offset:2px}',
    '#om-stage{position:fixed;left:0;right:0;bottom:0;top:calc(' + H + 'px + env(safe-area-inset-top));overflow:hidden}',
    '#om-phone{position:absolute;left:50%;top:50%;width:' + PW + 'px;height:' + PH + 'px;transform-origin:center center}',
    '#om-frame{display:block;border:0;width:100%;height:100%;background:#fff}',
    '.om-web #om-phone{position:static;width:100%;height:100%;transform:none!important}',
    '.om-mobile #om-stage{background:radial-gradient(120% 90% at 50% 0%,#f8f5ee 0%,#e6e0d2 100%)}',
    '.om-mobile #om-phone{border-radius:52px;padding:' + BEZEL + 'px;background:#1a1814;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 40px 90px -20px rgba(26,24,20,.45);box-sizing:content-box}',
    '.om-mobile #om-frame{border-radius:' + (52 - BEZEL) + 'px}',
    '.om-s{display:none}',
    '@media (max-width:899px){#om-bar .om-name{display:none}}',
    '@media (max-width:699px){#om-tabs{display:none}#om-bar{grid-template-columns:1fr 1fr}.om-l{display:none}.om-s{display:inline}}',
    '.om-phone #om-tabs{display:none}.om-phone #om-bar{grid-template-columns:1fr 1fr}.om-phone .om-l{display:none}.om-phone .om-s{display:inline}',
    '@media (prefers-reduced-motion:no-preference){#om-phone{transition:transform .25s cubic-bezier(.2,.8,.2,1)}}'
  ].join('\n');

  // Scrollbars inside the demo: thin with a transparent track on Web, none in the Mobile phone
  // (a real phone shows no scrollbar, and a classic one would eat ~15px of the 390px screen).
  var SB = {
    web: 'html,*{scrollbar-width:thin;scrollbar-color:rgba(128,128,128,.55) transparent}',
    mobile: 'html,body,*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}'
  };

  function icon(d) {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var I = {
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    web: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'
  };

  function mount() {
    var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400..600&display=swap'; document.head.appendChild(fl);
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var meta = document.querySelector('meta[name=viewport]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'viewport'; document.head.appendChild(meta); }
    meta.content = 'width=device-width, initial-scale=1, viewport-fit=cover';

    var bar = document.createElement('nav'); bar.id = 'om-bar'; bar.setAttribute('aria-label', 'Demo');
    var backA = document.createElement('a'); backA.className = 'om-back'; backA.href = '../../' + back;
    backA.innerHTML = icon(I.back) + '<span class="om-l">' + t.back + '</span><span class="om-s">' + t.backS + '</span>';
    var left = document.createElement('div'); left.style.cssText = 'display:flex;align-items:center;min-width:0;justify-self:start';
    var nm = document.createElement('span'); nm.className = 'om-name'; nm.innerHTML = '<span class="om-dot"></span>'; nm.appendChild(document.createTextNode(name));
    left.appendChild(backA); left.appendChild(nm);
    backA.addEventListener('click', function (e) {
      // Came from the portfolio on this site: go back so its scroll position is kept.
      try {
        if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
      } catch (err) {}
    });
    var tabs = document.createElement('div'); tabs.id = 'om-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'View');
    var btn = {};
    ['web', 'mobile'].forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
      b.innerHTML = icon(I[v]) + '<span>' + t[v] + '</span>';
      b.addEventListener('click', function () { setView(v, true); });
      tabs.appendChild(b); btn[v] = b;
    });
    var wa = document.createElement('a'); wa.className = 'om-wa';
    wa.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(t.subj) + '&body=' + encodeURIComponent(t.msg);
    wa.innerHTML = '<span class="om-l">' + t.wa + '</span><span class="om-s">' + t.waS + '</span>' + icon(I.go);
    bar.appendChild(left); bar.appendChild(tabs); bar.appendChild(wa);

    var stage = document.createElement('main'); stage.id = 'om-stage';
    var phone = document.createElement('div'); phone.id = 'om-phone';
    // A #section in the shell URL is passed on to the demo, e.g. showcase/rumah-senja/#reserve
    var frame = document.createElement('iframe'); frame.id = 'om-frame'; frame.title = name; frame.src = src + location.hash;
    frame.setAttribute('allow', 'autoplay; fullscreen; clipboard-write');
    phone.appendChild(frame); stage.appendChild(phone);
    function styleFrame() {
      try {
        var d = frame.contentDocument; if (!d || !d.head) return;
        var s = d.getElementById('om-sb');
        if (!s) { s = d.createElement('style'); s.id = 'om-sb'; d.head.appendChild(s); }
        s.textContent = SB[document.documentElement.classList.contains('om-mobile') ? 'mobile' : 'web'];
      } catch (e) {}
    }
    // Sideways rails (carousels, chip rows) that also overflow a little vertically become two-way
    // scrollers: a vertical swipe that starts on one scrolls the rail by those few pixels instead of
    // the page, so on a phone the page seems to need several tries. Such rails are locked to
    // sideways scrolling. Checked after load and again (debounced) when the demo's DOM changes.
    function guardRails() {
      var d, w;
      try { d = frame.contentDocument; w = d && d.defaultView; } catch (e) { return; }
      if (!d || !w || !d.body || !d.head) return;
      if (!d.getElementById('om-rail')) {
        var st = d.createElement('style'); st.id = 'om-rail';
        st.textContent = '[data-om-rail]{overflow-y:hidden!important}';
        d.head.appendChild(st);
      }
      var scan = function () {
        var all = d.body.getElementsByTagName('*');
        for (var i = 0; i < all.length; i++) {
          var e = all[i], cs = w.getComputedStyle(e), on = e.hasAttribute('data-om-rail');
          if (!/auto|scroll/.test(cs.overflowX) || (!on && !/auto|scroll/.test(cs.overflowY))) { if (on) e.removeAttribute('data-om-rail'); continue; }
          var xo = e.scrollWidth - e.clientWidth, yo = e.scrollHeight - e.clientHeight;
          var rail = xo > 8 && yo > 0 && yo < e.clientHeight * 0.25;
          if (rail !== on) { if (rail) e.setAttribute('data-om-rail', ''); else e.removeAttribute('data-om-rail'); }
        }
      };
      var t = 0, later = function () { clearTimeout(t); t = setTimeout(scan, 600); };
      later();
      w.addEventListener('load', later);
      if (w.MutationObserver) new w.MutationObserver(later).observe(d.body, { childList: true, subtree: true });
    }
    frame.addEventListener('load', styleFrame);
    frame.addEventListener('load', guardRails);
    document.body.appendChild(bar); document.body.appendChild(stage);

    var narrow = window.matchMedia('(max-width:699px)');
    var phoneUA = /iPhone|iPod|Android.+Mobile|Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(navigator.userAgent) ||
      !!(navigator.userAgentData && navigator.userAgentData.mobile);
    var coarse = window.matchMedia('(pointer:coarse)');
    function isPhone() {
      var short = Math.min(screen.width || 0, screen.height || 0) || Math.min(innerWidth, innerHeight);
      return narrow.matches || phoneUA || (coarse.matches && short < 600);
    }
    function fit() {
      if (!document.documentElement.classList.contains('om-mobile')) return;
      var w = stage.clientWidth - 32, h = stage.clientHeight - 40;
      var s = Math.min(1, w / (PW + 2 * BEZEL), h / (PH + 2 * BEZEL));
      phone.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
    }
    function setView(v, user) {
      var phone = isPhone();
      var eff = phone ? 'web' : v;   // a phone already shows the mobile layout: no mockup
      view = v;
      var root = document.documentElement;
      root.classList.toggle('om-phone', phone);
      root.classList.toggle('om-mobile', eff === 'mobile');
      root.classList.toggle('om-web', eff !== 'mobile');
      ['web', 'mobile'].forEach(function (k) { btn[k].setAttribute('aria-selected', String(k === v)); btn[k].tabIndex = k === v ? 0 : -1; });
      fit(); styleFrame();
      if (user) {
        var u = new URL(location.href); u.searchParams.set('view', v);
        history.replaceState(history.state, '', u.pathname + u.search + u.hash);
        btn[v].focus();
      }
    }
    tabs.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setView(view === 'web' ? 'mobile' : 'web', true); }
    });
    window.addEventListener('resize', function () { setView(view, false); });
    if (narrow.addEventListener) narrow.addEventListener('change', function () { setView(view, false); });
    setView(view, false);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
