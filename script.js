/**
 * NorthPeak Digital — Main Script
 * Modular vanilla JavaScript for navigation, animations, stats, and form validation.
 */

(function () {
  'use strict';

  /* ========================================
     DOM References
     ======================================== */

  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('section[id]');
  const revealElements = document.querySelectorAll('.reveal');
  const statNumbers = document.querySelectorAll('.stat__number');
  const contactForm = document.getElementById('contact-form');

  /* ========================================
     Navigation Module
     ======================================== */

  const Navigation = {
    init() {
      this.bindScrollEvents();
      this.bindNavLinks();
      this.bindHamburger();
    },

    bindScrollEvents() {
      window.addEventListener('scroll', () => {
        this.toggleHeaderShadow();
        this.updateActiveLink();
      }, { passive: true });

      this.toggleHeaderShadow();
      this.updateActiveLink();
    },

    toggleHeaderShadow() {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    },

    updateActiveLink() {
      const scrollPos = window.scrollY + header.offsetHeight + 100;

      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          navLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === sectionId) {
              link.classList.add('active');
            }
          });
        }
      });
    },

    bindNavLinks() {
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
          const targetId = anchor.getAttribute('href');
          if (targetId === '#') return;

          const target = document.querySelector(targetId);
          if (!target) return;

          e.preventDefault();
          this.closeMobileMenu();
          target.scrollIntoView({ behavior: 'smooth' });
        });
      });
    },

    bindHamburger() {
      hamburger.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
      });

      document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && !hamburger.contains(e.target) && nav.classList.contains('open')) {
          this.closeMobileMenu();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
          this.closeMobileMenu();
          hamburger.focus();
        }
      });
    },

    closeMobileMenu() {
      nav.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  };

  /* ========================================
     Scroll Reveal Module
     ======================================== */

  const ScrollReveal = {
    init() {
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        revealElements.forEach((el) => observer.observe(el));
      } else {
        revealElements.forEach((el) => el.classList.add('visible'));
      }
    }
  };

  /* ========================================
     Stats Counter Module
     ======================================== */

  const StatsCounter = {
    animated: false,

    init() {
      if (!statNumbers.length) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !this.animated) {
              this.animated = true;
              this.animateAll();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.5 }
      );

      const statsSection = document.querySelector('.stats');
      if (statsSection) observer.observe(statsSection);
    },

    animateAll() {
      statNumbers.forEach((el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        this.animateValue(el, 0, target, 2000);
      });
    },

    animateValue(element, start, end, duration) {
      const startTime = performance.now();

      const step = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + (end - start) * eased);

        element.textContent = current;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          element.textContent = end;
        }
      };

      requestAnimationFrame(step);
    }
  };

  /* ========================================
     Form Validation Module
     ======================================== */

  const FormValidator = {
    fields: {
      fullName: {
        input: document.getElementById('full-name'),
        error: document.getElementById('full-name-error'),
        validate(value) {
          if (!value.trim()) return 'Full name is required.';
          if (value.trim().length < 2) return 'Name must be at least 2 characters.';
          return '';
        }
      },
      email: {
        input: document.getElementById('email'),
        error: document.getElementById('email-error'),
        validate(value) {
          if (!value.trim()) return 'Email is required.';
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value.trim())) return 'Please enter a valid email address.';
          return '';
        }
      },
      subject: {
        input: document.getElementById('subject'),
        error: document.getElementById('subject-error'),
        validate(value) {
          if (!value.trim()) return 'Subject is required.';
          if (value.trim().length < 3) return 'Subject must be at least 3 characters.';
          return '';
        }
      },
      message: {
        input: document.getElementById('message'),
        error: document.getElementById('message-error'),
        validate(value) {
          if (!value.trim()) return 'Message is required.';
          if (value.trim().length < 10) return 'Message must be at least 10 characters.';
          return '';
        }
      }
    },

    successEl: document.getElementById('form-success'),
    errorEl: document.getElementById('form-error'),

    init() {
      if (!contactForm) return;

      contactForm.addEventListener('submit', (e) => this.handleSubmit(e));

      Object.values(this.fields).forEach((field) => {
        field.input.addEventListener('blur', () => this.validateField(field));
        field.input.addEventListener('input', () => {
          if (field.input.classList.contains('error')) {
            this.validateField(field);
          }
        });
      });
    },

    validateField(field) {
      const errorMessage = field.validate(field.input.value);

      if (errorMessage) {
        field.input.classList.add('error');
        field.input.setAttribute('aria-invalid', 'true');
        field.error.textContent = errorMessage;
        return false;
      }

      field.input.classList.remove('error');
      field.input.setAttribute('aria-invalid', 'false');
      field.error.textContent = '';
      return true;
    },

    validateAll() {
      let isValid = true;

      Object.values(this.fields).forEach((field) => {
        if (!this.validateField(field)) {
          isValid = false;
        }
      });

      return isValid;
    },

    hideMessages() {
      this.successEl.hidden = true;
      this.errorEl.hidden = true;
    },

    showSuccess() {
      this.hideMessages();
      this.successEl.hidden = false;
      contactForm.reset();

      Object.values(this.fields).forEach((field) => {
        field.input.classList.remove('error');
        field.input.setAttribute('aria-invalid', 'false');
        field.error.textContent = '';
      });
    },

    showError() {
      this.hideMessages();
      this.errorEl.hidden = false;
    },

    handleSubmit(e) {
      e.preventDefault();
      this.hideMessages();

      if (this.validateAll()) {
        this.showSuccess();
      } else {
        this.showError();

        const firstInvalid = contactForm.querySelector('.error');
        if (firstInvalid) firstInvalid.focus();
      }
    }
  };

  /* ========================================
     Initialize
     ======================================== */

  document.addEventListener('DOMContentLoaded', () => {
    Navigation.init();
    ScrollReveal.init();
    StatsCounter.init();
    FormValidator.init();

    document.querySelectorAll('.hero .reveal').forEach((el) => {
      el.classList.add('visible');
    });
  });
})();
