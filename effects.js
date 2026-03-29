/* ═══════════════════════════════════════════════════════════
   EFFETS VISUELS — L'Atelier du Peintre
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const isMobile = () => window.innerWidth <= 768 || ('ontouchstart' in window);

  /* ── 1. CURSEUR PERSONNALISÉ (desktop uniquement) ────────── */
  if (window.matchMedia('(hover: hover)').matches) {
    const cursorDot  = document.createElement('div');
    const cursorRing = document.createElement('div');
    cursorDot.className  = 'cursor-dot';
    cursorRing.className = 'cursor-ring';
    document.body.appendChild(cursorDot);
    document.body.appendChild(cursorRing);

    let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px,${mouseY}px)`;
    });

    (function animateCursor() {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      cursorRing.style.transform = `translate(${ringX}px,${ringY}px)`;
      requestAnimationFrame(animateCursor);
    })();

    document.querySelectorAll('a, button, .galerie__item, .galerie-apercu__item, .service-bloc').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('cursor-ring--hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('cursor-ring--hover'));
    });

    document.addEventListener('mouseleave', () => { cursorDot.style.opacity = '0'; cursorRing.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursorDot.style.opacity = '1'; cursorRing.style.opacity = '0.6'; });
  }


  /* ── 2. BARRE DE PROGRESSION ─────────────────────────────── */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    progressBar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });


  /* ── 3. PARALLAXE ────────────────────────────────────────── */
  const heroBg = document.getElementById('heroBg');
  // Images de section en parallaxe légère
  const parallaxImgs = document.querySelectorAll('.service-bloc__img, .why__visual-img, .intro__img img');

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const sy = window.scrollY;
      // Hero
      if (heroBg) {
        heroBg.style.transform = `translateY(${sy * 0.38}px) scale(1.05)`;
      }
      // Section images (parallaxe douce)
      parallaxImgs.forEach(img => {
        const rect = img.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const offset = (window.innerHeight / 2 - center) * 0.08;
        img.style.transform = `translateY(${offset}px) scale(1.02)`;
      });
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });


  /* ── 4. ANIMATION TITRE HERO ─────────────────────────────── */
  const heroH1 = document.querySelector('.hero h1');
  if (heroH1) {
    heroH1.innerHTML = heroH1.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, word) =>
      tag ? tag : `<span class="hero-word"><span class="hero-word__inner">${word}</span></span>`
    );
    heroH1.querySelectorAll('.hero-word').forEach((w, i) => {
      w.style.transitionDelay = `${0.08 + i * 0.075}s`;
    });
    requestAnimationFrame(() => setTimeout(() => heroH1.classList.add('h1-revealed'), 60));
  }


  /* ── 5. COMPTEURS ANIMÉS ─────────────────────────────────── */
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      const raw    = target.getAttribute('data-count');
      const num    = parseInt(raw.replace(/\D/g, ''), 10);
      const suffix = raw.replace(/[\d,]/g, '');
      const start  = performance.now();
      const dur    = 1600;
      (function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        const e = 1 - Math.pow(1 - p, 3);
        const v = Math.round(e * num);
        target.textContent = (suffix === '+' ? '+' + v.toLocaleString('fr') : v + suffix);
        if (p < 1) requestAnimationFrame(tick);
        else target.textContent = (suffix === '+' ? '+' + num.toLocaleString('fr') : num + suffix);
      })(start);
      counterObs.unobserve(target);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.intro__detail-item strong').forEach(el => {
    el.setAttribute('data-count', el.textContent.trim());
    el.textContent = '0';
    counterObs.observe(el);
  });


  /* ── 6. BOUTONS MAGNÉTIQUES (desktop) ────────────────────── */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.btn--or, .btn--contour').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r  = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width  / 2)) * 0.28;
        const dy = (e.clientY - (r.top  + r.height / 2)) * 0.28;
        btn.style.transform = `translate(${dx}px,${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transition = 'transform 0.45s cubic-bezier(0.23,1,0.32,1)';
        btn.style.transform  = '';
        setTimeout(() => { btn.style.transition = ''; }, 450);
      });
    });
  }


  /* ── 7. EFFET RIPPLE SUR LES BOUTONS ─────────────────────── */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('pointerdown', (e) => {
      const r    = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 1.6;
      const x    = e.clientX - r.left - size / 2;
      const y    = e.clientY - r.top  - size / 2;
      const rip  = document.createElement('span');
      rip.className = 'ripple';
      rip.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
      btn.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove());
    });
  });


  /* ── 8. HAMBURGER ANIMÉ ──────────────────────────────────── */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    // Remplace le listener existant en retirant les anciens
    const newBtn = hamburger.cloneNode(true);
    hamburger.parentNode.replaceChild(newBtn, hamburger);
    newBtn.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      newBtn.classList.toggle('open', open);
      newBtn.setAttribute('aria-expanded', open);
    });
    // Fermer en cliquant à l'extérieur
    document.addEventListener('click', (e) => {
      if (!newBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('open');
        newBtn.classList.remove('open');
      }
    });
  }


  /* ── 9. LIGHTBOX AVEC SWIPE ──────────────────────────────── */
  // Collecter toutes les images de galerie
  const galleryImages = Array.from(
    document.querySelectorAll('.galerie__item img, .galerie-apercu__item img')
  );

  if (galleryImages.length > 0) {
    // Créer le lightbox
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <button class="lightbox__close" aria-label="Fermer">✕</button>
      <button class="lightbox__btn lightbox__prev" aria-label="Précédent">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <img class="lightbox__img" src="" alt="" />
      <button class="lightbox__btn lightbox__next" aria-label="Suivant">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
      <div class="lightbox__caption"></div>
      <div class="lightbox__counter"></div>
    `;
    document.body.appendChild(lb);

    const lbImg     = lb.querySelector('.lightbox__img');
    const lbCaption = lb.querySelector('.lightbox__caption');
    const lbCounter = lb.querySelector('.lightbox__counter');
    let current = 0;

    // Filtrer pour ne montrer que les images visibles (filtre galerie)
    function getVisibleImages() {
      return galleryImages.filter(img => {
        const item = img.closest('.galerie__item');
        return !item || !item.classList.contains('hidden');
      });
    }

    function openLightbox(idx) {
      const visible = getVisibleImages();
      if (!visible.length) return;
      current = Math.max(0, Math.min(idx, visible.length - 1));
      const img = visible[current];
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      // Caption depuis le overlay h3
      const h3 = img.closest('.galerie__item, .galerie-apercu__item')?.querySelector('h3, span');
      lbCaption.textContent = h3 ? h3.textContent : '';
      lbCounter.textContent = `${current + 1} / ${visible.length}`;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    function navigate(dir) {
      const visible = getVisibleImages();
      current = (current + dir + visible.length) % visible.length;
      lbImg.style.opacity = '0';
      lbImg.style.transform = `scale(0.93) translateX(${dir * -30}px)`;
      setTimeout(() => {
        lbImg.src = visible[current].src;
        lbImg.alt = visible[current].alt;
        const h3 = visible[current].closest('.galerie__item, .galerie-apercu__item')?.querySelector('h3, span');
        lbCaption.textContent = h3 ? h3.textContent : '';
        lbCounter.textContent = `${current + 1} / ${visible.length}`;
        lbImg.style.opacity = '1';
        lbImg.style.transform = 'scale(1) translateX(0)';
      }, 200);
    }

    lbImg.style.transition = 'opacity 0.2s ease, transform 0.3s cubic-bezier(0.23,1,0.32,1)';

    // Ouvrir au clic/tap
    galleryImages.forEach((img, i) => {
      const wrap = img.closest('.galerie__item, .galerie-apercu__item');
      if (!wrap) return;
      wrap.style.cursor = 'zoom-in';
      wrap.addEventListener('click', (e) => {
        e.preventDefault();
        const visible = getVisibleImages();
        const idx = visible.indexOf(img);
        if (idx >= 0) openLightbox(idx);
      });
    });

    lb.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
    lb.querySelector('.lightbox__prev').addEventListener('click', () => navigate(-1));
    lb.querySelector('.lightbox__next').addEventListener('click', () => navigate(+1));

    // Clavier
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape')     closeLightbox();
      if (e.key === 'ArrowLeft')  navigate(-1);
      if (e.key === 'ArrowRight') navigate(+1);
    });

    // Clic fond pour fermer
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    // Swipe tactile dans le lightbox
    let lbTouchX = 0;
    lb.addEventListener('touchstart', (e) => { lbTouchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend',   (e) => {
      const dx = e.changedTouches[0].clientX - lbTouchX;
      if (Math.abs(dx) > 45) navigate(dx < 0 ? 1 : -1);
    });
  }


  /* ── 10. TRANSITIONS DE PAGE ──────────────────────────────── */
  document.body.classList.add('page-enter');
  requestAnimationFrame(() => setTimeout(() => document.body.classList.remove('page-enter'), 20));

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(() => { window.location.href = href; }, 380);
    });
  });


  /* ── 11. TILT 3D (desktop uniquement) ───────────────────── */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.galerie__item, .galerie-apercu__item, .card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r  = card.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
        const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
        card.style.transform  = `perspective(600px) rotateX(${dy * -6}deg) rotateY(${dx * 6}deg) translateY(-4px)`;
        card.style.transition = 'transform 0.1s ease';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s cubic-bezier(0.23,1,0.32,1)';
        card.style.transform  = '';
      });
    });
  }


  /* ── 12. REVEAL IMAGE + FADE-UP ──────────────────────────── */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) { target.classList.add('img-revealed'); revealObs.unobserve(target); }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.service-bloc__img, .intro__img img, .why__visual-img').forEach(img => {
    img.classList.add('img-reveal');
    revealObs.observe(img);
  });

  const fadeObs = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) { target.classList.add('visible'); fadeObs.unobserve(target); }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.fade-up').forEach(el => fadeObs.observe(el));

})();
