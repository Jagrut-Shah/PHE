/* Northline Heating & Cooling — Lightweight progressive JS */
(function () {
  'use strict';

  /* 1. Sticky header border on scroll */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Mobile navigation drawer */
  var menuBtn = document.querySelector('.menu-toggle');
  var drawer = document.querySelector('.mobile-drawer');
  if (menuBtn && drawer) {
    var iconOpen = menuBtn.querySelector('.icon-open');
    var iconClose = menuBtn.querySelector('.icon-close');

    var setDrawer = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
      if (iconOpen && iconClose) {
        iconOpen.style.display = open ? 'none' : 'block';
        iconClose.style.display = open ? 'block' : 'none';
      }
    };

    menuBtn.addEventListener('click', function () {
      var isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setDrawer(!isOpen);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawer(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setDrawer(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960 && menuBtn.getAttribute('aria-expanded') === 'true') {
        setDrawer(false);
      }
    });
  }

  /* 3. Subtle fade-up reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* 4. FAQ Accordion */
  var faqButtons = document.querySelectorAll('.faq-trigger');
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;

      /* Close sibling items for calm rhythm */
      faqButtons.forEach(function (other) {
        if (other !== btn && other.getAttribute('aria-expanded') === 'true') {
          var otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          other.setAttribute('aria-expanded', 'false');
          if (otherPanel) {
            otherPanel.style.maxHeight = null;
          }
        }
      });

      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if (!expanded) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = null;
      }
    });
  });

  window.addEventListener('resize', function () {
    faqButtons.forEach(function (btn) {
      if (btn.getAttribute('aria-expanded') === 'true') {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (panel) panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* 5. Accessible Quote & Contact Form Validation + Calm Confirmation */
  var forms = document.querySelectorAll('form[data-northline-form]');
  forms.forEach(function (form) {
    var card = form.closest('.form-card');
    var successBox = card ? card.querySelector('.form-success') : null;
    var phoneInput = form.querySelector('input[type="tel"]');
    var emailInput = form.querySelector('input[type="email"]');

    var setFieldError = function (input, msg) {
      var field = input.closest('.form-field');
      var err = field ? field.querySelector('.form-error') : null;
      if (!field) return;
      if (msg) {
        field.classList.add('has-error');
        input.setAttribute('aria-invalid', 'true');
        if (err) err.textContent = msg;
      } else {
        field.classList.remove('has-error');
        input.removeAttribute('aria-invalid');
        if (err) err.textContent = '';
      }
    };

    var validatePhone = function (val) {
      var digits = val.replace(/\D/g, '');
      return digits.length >= 7;
    };

    var validateEmail = function (val) {
      if (!val.trim()) return true; /* optional */
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    };

    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        if (phoneInput.closest('.form-field').classList.contains('has-error')) {
          if (validatePhone(phoneInput.value)) {
            setFieldError(phoneInput, '');
          }
        }
      });
    }

    if (emailInput) {
      emailInput.addEventListener('input', function () {
        if (emailInput.closest('.form-field').classList.contains('has-error')) {
          if (validateEmail(emailInput.value)) {
            setFieldError(emailInput, '');
          }
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      var firstInvalid = null;

      if (phoneInput) {
        if (!phoneInput.value.trim()) {
          setFieldError(phoneInput, 'Please enter a phone number');
          valid = false;
          firstInvalid = firstInvalid || phoneInput;
        } else if (!validatePhone(phoneInput.value)) {
          setFieldError(phoneInput, 'Please enter a valid phone number');
          valid = false;
          firstInvalid = firstInvalid || phoneInput;
        } else {
          setFieldError(phoneInput, '');
        }
      }

      if (emailInput && !validateEmail(emailInput.value)) {
        setFieldError(emailInput, 'Please enter a valid email address');
        valid = false;
        firstInvalid = firstInvalid || emailInput;
      }

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      /* Replace form with calm confirmation state */
      form.style.display = 'none';
      var intro = card ? card.querySelectorAll('.form-card__title, .form-card__sub') : [];
      intro.forEach(function (el) { el.style.display = 'none'; });

      if (successBox) {
        successBox.classList.add('is-visible');
        successBox.setAttribute('tabindex', '-1');
        successBox.focus();
      }
    });
  });
})();
