/* Chef Baby's viral motion layer
   Tools: GSAP + ScrollTrigger + SplitText (gsap.com, free standard license)
          canvas-confetti (github.com/catdad/canvas-confetti, ISC)
   Native fallback: page remains fully usable if libraries fail to load. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.documentElement.classList.add('js-motion');

  /* ---------- ambient heart / sparkle / steam particles ---------- */
  var canvas = document.getElementById('fxCanvas');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, parts = [], raf = 0, running = true;
    var glyphs = ['♥', '✦', '·', '♥', '✦'];
    var colors = ['rgba(255,46,154,', 'rgba(232,121,249,', 'rgba(168,85,247,', 'rgba(255,183,224,'];
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(seed) {
      return {
        x: Math.random() * W,
        y: seed ? Math.random() * H : H + 30,
        s: 8 + Math.random() * 18,
        v: 0.25 + Math.random() * 0.75,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.004 + Math.random() * 0.012,
        glyph: glyphs[(Math.random() * glyphs.length) | 0],
        color: colors[(Math.random() * colors.length) | 0],
        alpha: 0.10 + Math.random() * 0.30
      };
    }
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.v; p.sway += p.swaySpeed;
        var x = p.x + Math.sin(p.sway) * 22;
        ctx.font = p.s + 'px Karla, sans-serif';
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.shadowColor = p.color + '0.8)';
        ctx.shadowBlur = 12;
        ctx.fillText(p.glyph, x, p.y);
        if (p.y < -40) parts[i] = spawn(false);
      }
      raf = requestAnimationFrame(tick);
    }
    resize();
    var count = window.innerWidth < 700 ? 20 : 38;
    for (var i = 0; i < count; i++) parts.push(spawn(true));
    tick();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) tick(); else cancelAnimationFrame(raf);
    });
  }

  /* ---------- cursor aurora (desktop only) ---------- */
  var glow = document.getElementById('cursorGlow');
  if (glow && finePointer && !reduce) {
    var gx = innerWidth / 2, gy = innerHeight / 3, tx = gx, ty = gy;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function moveGlow() {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      glow.style.transform = 'translate(' + (gx - 260) + 'px,' + (gy - 260) + 'px)';
      requestAnimationFrame(moveGlow);
    })();
  } else if (glow) { glow.remove(); }

  /* ---------- scroll progress ---------- */
  var bar = document.getElementById('scrollProgress');
  function progress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  }
  addEventListener('scroll', progress, { passive: true }); progress();

  /* ---------- confetti hearts on add-to-order ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-add]');
    if (!btn || reduce || typeof confetti !== 'function') return;
    var r = btn.getBoundingClientRect();
    var origin = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight };
    var heart = confetti.shapeFromText ? confetti.shapeFromText({ text: '♥', scalar: 1.6 }) : 'circle';
    var spark = confetti.shapeFromText ? confetti.shapeFromText({ text: '✦', scalar: 1.4 }) : 'star';
    confetti({
      particleCount: 34, spread: 72, startVelocity: 34, gravity: 0.75, scalar: 1.05,
      ticks: 130, origin: origin, shapes: [heart, spark, 'circle'],
      colors: ['#ff2e9a', '#e879f9', '#a855f7', '#ffffff'], disableForReducedMotion: true, zIndex: 90
    });
    var count = document.getElementById('cartCount');
    if (count && window.gsap) gsap.fromTo(count, { scale: 1.9, rotate: -14 }, { scale: 1, rotate: 0, duration: 0.55, ease: 'elastic.out(1,0.45)' });
  });

  if (reduce || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  /* ---------- hero entrance: neon sign flickers on, headline punches in ---------- */
  var heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .from('.topbar', { y: -70, autoAlpha: 0, duration: 0.7 })
    .from('.neon-sign', { autoAlpha: 0, scale: 0.92, filter: 'brightness(0.2)', duration: 0.25 }, '-=0.25')
    .to('.neon-sign', { autoAlpha: 1, scale: 1, filter: 'brightness(1.7)', duration: 0.12 })
    .to('.neon-sign', { filter: 'brightness(0.45)', duration: 0.08 })
    .to('.neon-sign', { filter: 'brightness(1.35)', duration: 0.1 })
    .to('.neon-sign', { filter: 'brightness(1)', duration: 0.35 })
    .from('.hero .pill', { y: 24, autoAlpha: 0, duration: 0.55 }, '-=0.35');

  if (window.SplitText) {
    var split = new SplitText('.hero h1', { type: 'words,chars' });
    heroTl.from(split.chars, {
      yPercent: 115, rotateX: -70, autoAlpha: 0, duration: 0.55,
      stagger: 0.011, ease: 'back.out(1.7)'
    }, '-=0.25');
  } else {
    heroTl.from('.hero h1', { y: 44, autoAlpha: 0, duration: 0.8 }, '-=0.25');
  }
  heroTl
    .from('.hero .lede, .hero-cta, .hero-notes, .hero-story-link', { y: 28, autoAlpha: 0, stagger: 0.1, duration: 0.65 }, '-=0.35')
    .from('.hero-main', { x: 90, rotate: 3, autoAlpha: 0, scale: 0.94, duration: 0.8, ease: 'back.out(1.35)' }, '-=1.05')
    .from('.hero-side', { x: 110, y: 50, rotate: 7, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, '-=0.55')
    .from('.deal-card', { y: 60, rotate: -6, autoAlpha: 0, scale: 0.8, duration: 0.65, ease: 'elastic.out(1,0.55)' }, '-=0.4')
    .from('.badge-sticker', { scale: 0, rotate: -160, autoAlpha: 0, duration: 0.85, ease: 'elastic.out(1,0.5)' }, '-=0.45');

  /* idle float + occasional neon buzz */
  gsap.to('.hero-side', { y: -12, rotate: -1.2, duration: 2.6, delay: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.deal-card', { y: -8, rotate: -1, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.9 });
  gsap.fromTo('.badge-sticker img', { rotation: -7 }, { rotation: 7, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  (function buzz() {
    gsap.timeline({ onComplete: function () { gsap.delayedCall(3.5 + Math.random() * 4, buzz); } })
      .to('.neon-sign', { filter: 'brightness(0.55)', duration: 0.05 })
      .to('.neon-sign', { filter: 'brightness(1.45)', duration: 0.07 })
      .to('.neon-sign', { filter: 'brightness(1)', duration: 0.25 });
  })();

  /* ---------- parallax ---------- */
  gsap.to('.hero-main', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
  gsap.to('.hero-side', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
  gsap.fromTo('.about-frame img', { scale: 1.12, yPercent: -4 }, {
    scale: 1.12, yPercent: 4, ease: 'none',
    scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 0.7 }
  });
  gsap.fromTo('#catering img', { scale: 1.1 }, {
    scale: 1.02, ease: 'none',
    scrollTrigger: { trigger: '#catering', start: 'top bottom', end: 'center center', scrub: 0.7 }
  });

  /* ---------- scroll reveals ---------- */
  var revealTargets = '.sec-head, .card, .step, .story-chapter, .about-quote, #catering > .wrap > div, details, .cta, .drop-strip .wrap > div';
  gsap.utils.toArray(revealTargets).forEach(function (el, i) {
    gsap.from(el, {
      y: 54, autoAlpha: 0, scale: 0.97, duration: 0.85, ease: 'power3.out',
      delay: (i % 3) * 0.07,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  gsap.utils.toArray('.sec-head h2, .about-copy h2, #catering h2, .cta h2').forEach(function (h) {
    gsap.from(h, {
      scale: 0.9, filter: 'brightness(0.4)', duration: 0.9, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: h, start: 'top 86%', once: true }
    });
  });

  /* ---------- velocity marquee ---------- */
  var track = document.querySelector('.marquee-track');
  if (track) {
    track.style.animation = 'none';
    var marquee = gsap.to(track, { xPercent: -50, repeat: -1, duration: 18, ease: 'none' });
    ScrollTrigger.create({
      onUpdate: function (self) {
        var v = gsap.utils.clamp(1, 5, 1 + Math.abs(self.getVelocity()) / 900);
        gsap.to(marquee, { timeScale: v, duration: 0.25, overwrite: true });
        gsap.to(marquee, { timeScale: 1, duration: 1.1, delay: 0.3, overwrite: false });
      }
    });
  }

  /* ---------- magnetic buttons + 3D tilt cards (desktop) ---------- */
  if (finePointer) {
    document.querySelectorAll('.btn, .cart-btn, .add-btn').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.16, y: (e.clientY - r.top - r.height / 2) * 0.22, duration: 0.35 });
      });
      btn.addEventListener('pointerleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1,0.4)' });
      });
    });
    document.querySelectorAll('.card, .step').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        gsap.to(card, { rotateY: (px - 0.5) * 9, rotateX: (0.5 - py) * 9, y: -8, transformPerspective: 850, duration: 0.4 });
      });
      card.addEventListener('pointerleave', function () {
        gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,0.55)' });
      });
    });
  }
})();
