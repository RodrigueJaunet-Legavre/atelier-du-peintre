/* ═══════════════════════════════════════════════════════════
   EFFETS VISUELS — L'Atelier du Peintre
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── 1. CURSEUR PERSONNALISÉ ─────────────────────────────── */
  const cursorDot    = document.createElement('div');
  const cursorRing   = document.createElement('div');
  cursorDot.className  = 'cursor-dot';
  cursorRing.className = 'cursor-ring';
  document.body.appendChild(cursorDot);
  document.body.appendChild(cursorRing);

  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  // Ring suit avec du lag (lerp)
  function animateCursor() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Agrandir le ring au survol des éléments interactifs
  document.querySelectorAll('a, button, .galerie__item, .galerie-apercu__item, .service-bloc').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('cursor-ring--hover'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('cursor-ring--hover'));
  });

  // Masquer quand la souris quitte la fenêtre
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity  = '0';
    cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity  = '1';
    cursorRing.style.opacity = '1';
  });


  /* ── 2. BARRE DE PROGRESSION AU SCROLL ───────────────────── */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    const pct      = total > 0 ? (scrolled / total) * 100 : 0;
    progressBar.style.width = pct + '%';
  }, { passive: true });


  /* ── 3. PARALLAXE HERO ───────────────────────────────────── */
  const heroBg = document.getElementById('heroBg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      heroBg.style.transform = `translateY(${y * 0.38}px) scale(1.05)`;
    }, { passive: true });
  }


  /* ── 4. ANIMATION DU TITRE HERO ──────────────────────────── */
  const heroH1 = document.querySelector('.hero h1');
  if (heroH1) {
    const html = heroH1.innerHTML;
    // Wrap chaque mot (hors balises <br> et <em>)
    heroH1.innerHTML = html.replace(/(<[^>]+>)|([^\s<]+)/g, (match, tag, word) => {
      if (tag) return tag;
      return `<span class="hero-word"><span class="hero-word__inner">${word}</span></span>`;
    });
    // Stagger l'animation
    heroH1.querySelectorAll('.hero-word').forEach((w, i) => {
      w.style.transitionDelay = `${0.1 + i * 0.08}s`;
    });
    // Déclencher après un court délai
    requestAnimationFrame(() => {
      setTimeout(() => heroH1.classList.add('h1-revealed'), 80);
    });
  }


  /* ── 5. COMPTEURS ANIMÉS ─────────────────────────────────── */
  function animateCounter(el, target, suffix, duration) {
    const start = performance.now();
    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = (value > 999 ? '+' + value.toLocaleString('fr') : (suffix === '+' ? '+' + value : value)) + (suffix && suffix !== '+' ? suffix : '');
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = (suffix === '+' ? '+' + target.toLocaleString('fr') : target + suffix);
    }
    requestAnimationFrame(update);
  }

  // Observer pour lancer les compteurs quand ils entrent en vue
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const text = el.getAttribute('data-count');
      if (!text) return;
      const num    = parseInt(text.replace(/\D/g, ''), 10);
      const suffix = text.replace(/[\d]/g, '');
      animateCounter(el, num, suffix, 1800);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.intro__detail-item strong').forEach(el => {
    // Extraire la valeur et préparer pour l'animation
    const text = el.textContent.trim();
    el.setAttribute('data-count', text);
    el.textContent = '0';
    counterObserver.observe(el);
  });


  /* ── 6. BOUTONS MAGNÉTIQUES ──────────────────────────────── */
  document.querySelectorAll('.btn--or, .btn--contour').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect   = btn.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) * 0.28;
      const dy     = (e.clientY - cy) * 0.28;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.transition = 'transform 0.4s cubic-bezier(0.23,1,0.32,1)';
      setTimeout(() => { btn.style.transition = ''; }, 400);
    });
  });


  /* ── 7. TRANSITIONS DE PAGE ──────────────────────────────── */
  document.body.classList.add('page-enter');
  requestAnimationFrame(() => {
    setTimeout(() => document.body.classList.remove('page-enter'), 20);
  });

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(() => { window.location.href = href; }, 380);
    });
  });


  /* ── 8. TILT 3D SUR LES CARTES DE GALERIE ───────────────── */
  document.querySelectorAll('.galerie__item, .galerie-apercu__item, .card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const cx    = rect.left + rect.width  / 2;
      const cy    = rect.top  + rect.height / 2;
      const dx    = (e.clientX - cx) / (rect.width  / 2);
      const dy    = (e.clientY - cy) / (rect.height / 2);
      const tiltX = dy * -6;
      const tiltY = dx *  6;
      card.style.transform    = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
      card.style.transition   = 'transform 0.1s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.23,1,0.32,1)';
    });
  });


  /* ── 9. REVEAL DES IMAGES (sweep doré) ───────────────────── */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('img-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.service-bloc__img, .intro__img img, .why__visual-img').forEach(img => {
    img.closest('.service-bloc, .intro__img, .why__visual')?.classList.add('img-reveal-wrap');
    img.classList.add('img-reveal');
    revealObserver.observe(img);
  });

})();
