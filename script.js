/* =====================================================
   SANEWAL ENGENHARIA — script.js
   Interações: menu mobile, scroll suave, contadores,
   validação de formulário, back-to-top, reveal on scroll
   ===================================================== */

(function () {
  'use strict';

  /* ---------- MENU MOBILE ---------- */
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav__link');

  function closeMenu() {
    nav.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menu');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    navLinks.forEach((link) => link.addEventListener('click', closeMenu));

    // Fecha menu ao clicar fora
    document.addEventListener('click', (e) => {
      if (
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ---------- HEADER SCROLL ---------- */
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    const scrollY = window.scrollY;
    if (header) header.classList.toggle('header--scrolled', scrollY > 20);
    if (backToTop) backToTop.classList.toggle('show', scrollY > 500);
    highlightNavLink();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- BACK TO TOP ---------- */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- NAV LINK ATIVO (scroll spy) ---------- */
  const sections = document.querySelectorAll('section[id]');

  function highlightNavLink() {
    const scrollPos = window.scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const link = document.querySelector(`.nav__link[href="#${section.id}"]`);
      if (!link) return;
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  /* ---------- CONTADORES ANIMADOS ---------- */
  function animateCounter(el) {
    const target = parseInt(el.dataset.counter, 10) || 0;
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easing out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  const counters = document.querySelectorAll('[data-counter]');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealTargets = document.querySelectorAll(
    '.section__head, .card, .feature, .step, .sobre__text, .sobre__info, .contato__info, .contato__form, .privacy'
  );
  revealTargets.forEach((el) => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));

  /* ---------- FORMULÁRIO DE CONTATO ---------- */
  const form = document.getElementById('contatoForm');
  const feedback = document.getElementById('formFeedback');

  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = 'form__feedback show ' + type;
    setTimeout(() => {
      feedback.classList.remove('show');
    }, 6000);
  }

  // Máscara de telefone
  const telInput = document.getElementById('telefone');
  if (telInput) {
    telInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 10) {
        v = v.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      } else if (v.length > 6) {
        v = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
      } else if (v.length > 2) {
        v = v.replace(/(\d{2})(\d{0,5})/, '($1) $2');
      }
      e.target.value = v;
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const telefone = form.telefone.value.trim();
      const mensagem = form.mensagem.value.trim();

      // Validações
      if (nome.length < 3) {
        showFeedback('⚠️ Por favor, informe seu nome completo.', 'error');
        form.nome.focus();
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showFeedback('⚠️ Por favor, informe um e-mail válido.', 'error');
        form.email.focus();
        return;
      }

      if (telefone.replace(/\D/g, '').length < 10) {
        showFeedback('⚠️ Por favor, informe um telefone válido com DDD.', 'error');
        form.telefone.focus();
        return;
      }

      if (mensagem.length < 10) {
        showFeedback('⚠️ A mensagem deve conter ao menos 10 caracteres.', 'error');
        form.mensagem.focus();
        return;
      }

      // Simulação de envio (substitua por fetch para seu backend/API)
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '⏳ Enviando...';

      setTimeout(() => {
        showFeedback(
          '✅ Mensagem enviada com sucesso! Entraremos em contato em breve.',
          'success'
        );
        form.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;

        // 💡 Aqui você pode integrar com:
        // - Formspree (https://formspree.io)
        // - EmailJS (https://www.emailjs.com)
        // - API própria (fetch POST)
        // - WhatsApp Business API
      }, 1400);
    });
  }

  /* ---------- ANO NO FOOTER ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- SCROLL SUAVE PARA LINKS INTERNOS (fallback) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
