// ============================================================
//  Saher Khateeb — CV interactions
// ============================================================
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Particle constellation hero ----------
  (function heroParticles() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, dpr, particles, raf;
    const mouse = { x: -9999, y: -9999 };

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function build() {
      size();
      const count = Math.min(120, Math.round((w * h) / 13000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 128) {
            ctx.strokeStyle = 'rgba(56, 189, 248, ' + (1 - d / 128) * 0.42 + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 160) {
          ctx.strokeStyle = 'rgba(125, 211, 252, ' + (1 - dm / 160) * 0.6 + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    canvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = mouse.y = -9999;
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 200);
    });

    build();
    if (reduceMotion) {
      draw();
      cancelAnimationFrame(raf); // single static frame
    } else {
      draw();
    }
  })();

  // ---------- Expandable timeline ----------
  document.querySelectorAll('.timeline-head').forEach((head) => {
    head.addEventListener('click', () => {
      const item = head.closest('.timeline-item');
      const open = item.classList.toggle('expanded');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // ---------- Scroll: progress bar, navbar, back-to-top ----------
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (navbar) navbar.classList.toggle('scrolled', y > 4);
    if (scrollProgress) {
      const doc = document.documentElement;
      const max = (doc.scrollHeight - doc.clientHeight) || 1;
      scrollProgress.style.width = ((y / max) * 100) + '%';
    }
    if (backToTop) backToTop.classList.toggle('visible', y > 400);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Mobile nav toggle ----------
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // ---------- Smooth scroll for in-page links ----------
  document.querySelectorAll('.nav-link, a.scroll-cue, .navbar-brand, .hero-buttons a[href^="#"]').forEach((link) => {
    link.addEventListener('click', function (event) {
      const href = this.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top: offset, behavior: 'smooth' });
      if (navMenu && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // ---------- Section reveal ----------
  const revealEls = document.querySelectorAll('.section-reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  // ---------- "Programming with AI" animation ----------
  // Plays once when it scrolls into view, then stays finished; Replay runs it again.
  const aiDemo = document.getElementById('aiDemo');
  if (aiDemo && !reduceMotion && 'IntersectionObserver' in window) {
    const replay = document.getElementById('aiReplay');
    const play = () => {
      aiDemo.classList.remove('is-playing');
      void aiDemo.offsetWidth; // restart the CSS animations
      aiDemo.classList.add('is-playing');
    };
    replay.hidden = false;
    replay.addEventListener('click', play);
    const demoIo = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        demoIo.disconnect();
        play();
      }
    }, { threshold: 0.5 });
    demoIo.observe(aiDemo);
  }

  // ---------- Scrollspy (active nav highlight) ----------
  const sectionIds = ['home', 'about', 'services', 'skills', 'portfolio', 'photoflow', 'ai', 'timeline', 'certifications', 'testimonials', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((l) => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  // ---------- Typing animation ----------
  const typedEl = document.getElementById('typed');
  if (typedEl) {
    const phrases = [
      'reliable backend services.',
      'cloud-native apps on AWS.',
      'APIs that don’t page you at 3am.',
      'full-stack features, hardware included.'
    ];
    let phraseIdx = 0, charIdx = 0, deleting = false;

    function tick() {
      const current = phrases[phraseIdx];
      if (!deleting) {
        typedEl.textContent = current.slice(0, ++charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
      } else {
        typedEl.textContent = current.slice(0, --charIdx);
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 70);
    }

    if (reduceMotion) {
      typedEl.textContent = phrases[0];
    } else {
      tick();
    }
  }

  // ---------- Portfolio filtering ----------
  const filterChips = document.querySelectorAll('.filter-chip');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filterChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;
      portfolioItems.forEach((item) => {
        const tags = (item.dataset.tags || '').split(' ');
        const show = filter === 'all' || tags.includes(filter);
        item.classList.toggle('hidden', !show);
      });
    });
  });

  // ---------- Contact form (posts to the existing Google Form) ----------
  // The form ID and entry IDs are public identifiers (they were already in the old
  // embed URL), not secrets. The Google Form has no Email or Phone field, so
  // both are appended to the message body.
  const CONTACT_FORM = {
    action: 'https://docs.google.com/forms/d/e/1FAIpQLSc49E1Q9X5Q1V6LjjVBBvUKpUtrctjGIMC_g3E5jtEEWKSxAQ/formResponse',
    entries: { name: 'entry.2005620554', subject: 'entry.1166974658', message: 'entry.839337160' },
    fallbackEmail: 'contact@saherkh.com'
  };
  const FORM_TEXT = {
    nameRequired: 'Please enter your name.',
    emailRequired: 'Please enter your email address.',
    emailInvalid: 'Please enter a valid email address.',
    phoneInvalid: 'Please enter a valid phone number, or leave it empty.',
    messageRequired: 'Please write a message.',
    messageShort: 'Your message is a bit short — please add a few more words (at least 10 characters).',
    sending: 'Sending…',
    send: 'Send message',
    success: 'Thank you! Your message was sent. I will get back to you soon.',
    error: 'Sorry, your message could not be sent. Please try again, or email ' + CONTACT_FORM.fallbackEmail + '.',
    fixErrors: 'Please fix the highlighted fields.'
  };
  const MIN_MESSAGE_LENGTH = 10;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_PATTERN = /^\+?[\d\s().-]{7,30}$/;
  const FIELDS = ['name', 'email', 'phone', 'message'];

  const formTemplate = document.getElementById('contactFormTemplate');
  let formCounter = 0;

  function validateContact(values) {
    const errors = {};
    if (!values.name) errors.name = FORM_TEXT.nameRequired;
    if (!values.email) errors.email = FORM_TEXT.emailRequired;
    else if (!EMAIL_PATTERN.test(values.email)) errors.email = FORM_TEXT.emailInvalid;
    if (values.phone && !PHONE_PATTERN.test(values.phone)) errors.phone = FORM_TEXT.phoneInvalid;
    if (!values.message) errors.message = FORM_TEXT.messageRequired;
    else if (values.message.length < MIN_MESSAGE_LENGTH) errors.message = FORM_TEXT.messageShort;
    return errors;
  }

  function setFieldError(form, field, message) {
    const input = form.elements[field];
    const err = document.getElementById(input.getAttribute('aria-describedby'));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    err.textContent = message || '';
    err.hidden = !message;
  }

  function setStatus(form, kind, text) {
    const status = form.querySelector('.form-status');
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
    status.textContent = text;
  }

  function postToGoogleForm(subject, values) {
    const body = new URLSearchParams();
    body.set(CONTACT_FORM.entries.name, values.name);
    body.set(CONTACT_FORM.entries.subject, subject);
    body.set(CONTACT_FORM.entries.message, values.message + '\n\n— Reply to: ' + values.email +
      (values.phone ? '\n— Phone: ' + values.phone : ''));
    // no-cors: Google Forms sends no CORS headers, so the response is opaque.
    // A resolved fetch means the request was sent; a network failure rejects.
    return fetch(CONTACT_FORM.action, { method: 'POST', mode: 'no-cors', body });
  }

  function mountContactForm(mount, getSubject, initialMessage) {
    if (!formTemplate || !mount) return null;
    const uid = 'cf' + (++formCounter);
    mount.innerHTML = formTemplate.innerHTML.replaceAll('__UID__', uid);
    const form = mount.querySelector('form');
    const button = form.querySelector('button[type="submit"]');
    const label = button.querySelector('.btn-label');
    if (initialMessage) form.elements.message.value = initialMessage;
    let sending = false;

    FIELDS.forEach((field) => {
      form.elements[field].addEventListener('input', () => setFieldError(form, field, ''));
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending) return;
      const values = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        message: form.elements.message.value.trim()
      };
      const errors = validateContact(values);
      FIELDS.forEach((field) => setFieldError(form, field, errors[field]));
      const firstInvalid = FIELDS.find((field) => errors[field]);
      if (firstInvalid) {
        setStatus(form, 'error', FORM_TEXT.fixErrors);
        form.elements[firstInvalid].focus();
        return;
      }

      // Honeypot: real visitors never see or fill this field. Pretend success, send nothing.
      if (form.elements.website.value) {
        setStatus(form, 'success', FORM_TEXT.success);
        return;
      }

      sending = true;
      button.disabled = true;
      label.textContent = FORM_TEXT.sending;
      setStatus(form, '', '');
      try {
        await postToGoogleForm(getSubject(), values);
        form.reset();
        setStatus(form, 'success', FORM_TEXT.success);
      } catch (err) {
        setStatus(form, 'error', FORM_TEXT.error);
      } finally {
        sending = false;
        button.disabled = false;
        label.textContent = FORM_TEXT.send;
      }
    });
    return form;
  }

  mountContactForm(document.querySelector('[data-form-mount="contact"]'), () => 'Website contact');

  // "Contact Saher" popup, opened from the certificate / recommendation cards
  const contactDialog = document.getElementById('contactDialog');
  if (contactDialog) {
    const dialogMount = contactDialog.querySelector('[data-form-mount="dialog"]');
    const dialogSub = document.getElementById('contactDialogSub');
    let currentSubject = '';

    document.querySelectorAll('[data-contact-request]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.dataset.contactRequest;
        currentSubject = 'More information: ' + item;
        dialogSub.textContent = 'Leave your details and I will get back to you about: ' + item + '.';
        mountContactForm(dialogMount, () => currentSubject,
          'Hi Saher, I would like more information about: ' + item + '.');
        contactDialog.showModal();
        contactDialog.querySelector('input[name="name"]').focus();
      });
    });

    contactDialog.querySelector('[data-dialog-close]').addEventListener('click', () => contactDialog.close());
    // Click on the dimmed backdrop (the dialog element itself) closes it
    contactDialog.addEventListener('click', (event) => {
      if (event.target === contactDialog) contactDialog.close();
    });
  }

  // ---------- Footer year ----------
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
