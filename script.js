(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* sticky nav */
  const nav = $('#nav');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 24) nav.classList.add('is-scrolled');
      else nav.classList.remove('is-scrolled');
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* mobile menu */
  const toggle = $('#navToggle');
  const mobile = $('#navMobile');
  if (toggle && mobile) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      if (open) { mobile.hidden = false; document.body.style.overflow = 'hidden'; }
      else { mobile.hidden = true; document.body.style.overflow = ''; }
    };
    toggle.addEventListener('click', () =>
      setOpen(toggle.getAttribute('aria-expanded') !== 'true')
    );
    $$('a', mobile).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* footer year */
  const y = $('#year');
  if (y) y.textContent = new Date().getFullYear();

  /* video autoplay kick */
  const reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('video[autoplay]').forEach((v) => {
    if (reducedMotion) {
      v.autoplay = false; v.pause(); v.removeAttribute('autoplay'); return;
    }
    v.muted = true;
    v.setAttribute('muted', '');
    const tryPlay = () => v.play().catch(() => {});
    if (v.readyState >= 2) tryPlay();
    else v.addEventListener('loadeddata', tryPlay, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && v.paused) tryPlay();
    });
  });

  /* scroll-reveal */
  const reveals = new Set($$('.reveal'));
  const reveal = (el) => {
    if (el.classList.contains('is-visible')) return;
    const delay = parseInt(el.dataset.revDelay || '0', 10);
    setTimeout(() => el.classList.add('is-visible'), delay);
    reveals.delete(el);
  };
  const checkReveals = () => {
    const vh = window.innerHeight;
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) reveal(el);
    });
  };
  requestAnimationFrame(checkReveals);
  document.addEventListener('scroll', checkReveals, { passive: true });
  window.addEventListener('resize', checkReveals);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && reveal(e.target)),
      { threshold: 0.05 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* sticky mobile CTA visibility */
  const sticky = $('#stickyCta');
  const trialSec = $('#trial');
  if (sticky && trialSec) {
    const heroH = () => (document.querySelector('.hero')?.offsetHeight || 600);
    const updateSticky = () => {
      const past = window.scrollY > heroH() * 0.6;
      const trialTop = trialSec.getBoundingClientRect().top;
      const inTrial = trialTop < window.innerHeight && trialSec.getBoundingClientRect().bottom > 0;
      sticky.classList.toggle('is-visible', past && !inTrial);
    };
    document.addEventListener('scroll', updateSticky, { passive: true });
    window.addEventListener('resize', updateSticky);
    updateSticky();
  }
})();
