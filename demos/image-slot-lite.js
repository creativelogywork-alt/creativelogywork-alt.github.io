// <image-slot> for the published demos: a small, read-only stand-in for the design tool's
// image-slot.js (65 KB editor). That editor is the reason these demos were hard to scroll on
// phones: it puts `touch-action:none` on every photo (a finger swipe that starts on a photo never
// scrolls the page), and it shows no photo until a ~1.5 MB image-slots.state.json has downloaded.
//
// This version only displays the photo: no editor, no sidecar fetch, no pointer/touch/wheel
// handlers. Photos are lazy-loaded (`loading="eager"` on the slot loads at once) and decoded off
// the main thread.
//
// Attributes (same as the original): id, src, shape (rect | rounded | circle | pill), radius,
// mask (CSS clip-path), fit (cover | contain), credit, credit-href, alt, loading, fetchpriority.
//
// Optional page config, set before the slots render:
//   window.ImageSlotData = { base: 'slots/', ext: '.webp', views: { 'hero-main': [s, x, y] } }
//   base + id + ext is used when a slot has no src. views = the crop saved in the design tool:
//   scale s, centre offset x / y in % of the frame (same maths as image-slot.js).
(function () {
  'use strict';
  if (customElements.get('image-slot')) return;
  var CSS =
    ':host{display:block;position:relative;width:100%;height:100%;aspect-ratio:3/2}' +
    '.f{position:absolute;inset:0;overflow:hidden;background:rgba(127,127,127,.08)}' +
    'img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block;' +
    '-webkit-user-drag:none;opacity:0;transition:opacity .35s ease}' +
    'img.on{opacity:1}' +
    'img.v{max-width:none;transform:translate(-50%,-50%)}' +
    '.credit{position:absolute;left:6px;bottom:6px;max-width:calc(100% - 12px);padding:3px 7px;' +
    'border-radius:5px;background:rgba(0,0,0,.62);color:#fff;font:10px/1.2 system-ui,-apple-system,sans-serif;' +
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.credit a{color:inherit;text-decoration:none}.credit a:hover,.credit a:focus-visible{text-decoration:underline}' +
    '@media (prefers-reduced-motion:reduce){img{transition:none}}';
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (es) {
    es.forEach(function (e) { if (e.target._place) e.target._place(); });
  }) : null;

  function cfg() { return window.ImageSlotData || {}; }

  class ImageSlot extends HTMLElement {
    static get observedAttributes() {
      return ['src', 'shape', 'radius', 'mask', 'fit', 'credit', 'credit-href', 'alt', 'loading', 'fetchpriority'];
    }
    constructor() {
      super();
      var r = this.attachShadow({ mode: 'open' });
      r.innerHTML = '<style>' + CSS + '</style><div class="f" part="frame"><img part="image" alt="" draggable="false" decoding="async"><span class="credit" part="credit" hidden></span></div>';
      this._f = r.querySelector('.f');
      this._img = r.querySelector('img');
      this._credit = r.querySelector('.credit');
      var self = this;
      this._img.addEventListener('load', function () { self._img.classList.add('on'); self._place(); });
      this._img.addEventListener('error', function () { self._img.classList.remove('on'); });
    }
    connectedCallback() { this._render(); }
    disconnectedCallback() { if (ro) ro.unobserve(this); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }

    _view() {
      var v = (cfg().views || {})[this.id];
      return v && (v[0] !== 1 || v[1] || v[2]) ? v : null;
    }
    _render() {
      var c = cfg(), img = this._img;
      var src = this.getAttribute('src') || (c.base && this.id ? c.base + this.id + (c.ext || '.webp') : '');
      if (src.indexOf('{{') >= 0) src = '';   // unrendered page template, not a real URL yet
      img.alt = this.getAttribute('alt') || '';
      img.loading = this.getAttribute('loading') === 'eager' ? 'eager' : 'lazy';
      var fp = this.getAttribute('fetchpriority'); if (fp) img.setAttribute('fetchpriority', fp);
      if (src && img.getAttribute('src') !== src) {
        img.classList.remove('on');
        img.src = src;
        if (img.complete && img.naturalWidth) img.classList.add('on');
      }
      if (!src) img.removeAttribute('src');
      img.style.objectFit = (this.getAttribute('fit') || 'cover').toLowerCase() === 'contain' ? 'contain' : 'cover';

      var shape = (this.getAttribute('shape') || 'rounded').toLowerCase(), rad = '0';
      if (shape === 'circle') rad = '50%';
      else if (shape === 'pill') rad = '9999px';
      else if (shape === 'rounded') rad = (parseFloat(this.getAttribute('radius')) || 12) + 'px';
      this._f.style.borderRadius = rad;
      this._f.style.clipPath = this.getAttribute('mask') || '';

      var cr = (this.getAttribute('credit') || '').trim(), href = this.getAttribute('credit-href') || '';
      this._credit.hidden = !cr;
      this._credit.textContent = '';
      if (cr) {
        if (/^https?:\/\//i.test(href)) {
          var a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = cr;
          this._credit.appendChild(a);
        } else this._credit.textContent = cr;
      }
      if (ro) { if (this._view()) ro.observe(this); else ro.unobserve(this); }
      this._place();
    }
    // Saved crop: the image is cover-fitted, scaled by s, and its centre sits at (50 + x)%, (50 + y)%.
    _place() {
      var img = this._img, v = this._view();
      if (!v || !img.naturalWidth) { img.classList.remove('v'); img.style.left = img.style.top = img.style.width = img.style.height = ''; return; }
      var fw = this.clientWidth || 1, fh = this.clientHeight || 1, iw = img.naturalWidth, ih = img.naturalHeight;
      var contain = img.style.objectFit === 'contain';
      var base = contain ? Math.min(fw / iw, fh / ih) : Math.max(fw / iw, fh / ih);
      img.classList.add('v');
      img.style.width = (iw * base * v[0] / fw * 100) + '%';
      img.style.height = (ih * base * v[0] / fh * 100) + '%';
      img.style.left = (50 + v[1]) + '%';
      img.style.top = (50 + v[2]) + '%';
    }
  }
  customElements.define('image-slot', ImageSlot);
})();
