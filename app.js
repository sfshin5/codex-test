const root = document.documentElement;

const themeToggle = document.querySelector('.theme-toggle');
const nav = document.querySelector('.nav');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

const revealItems = document.querySelectorAll('.reveal');

const carouselTrack = document.querySelector('.carousel-track');
const carouselPrev = document.querySelector('[data-carousel="prev"]');
const carouselNext = document.querySelector('[data-carousel="next"]');
const carouselDots = document.querySelector('.carousel-dots');

const toast = document.querySelector('.toast');
const toastMessage = document.querySelector('.toast-message');
const toastClose = document.querySelector('.toast-close');

const form = document.querySelector('.contact-form');
const yearEl = document.querySelector('#year');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let carouselIndex = 0;
let carouselTimer = null;

/* ---------------------------
 * Theme
 * --------------------------- */
const setTheme = (mode) => {
  if (mode === 'dark') {
    root.setAttribute('data-theme', 'dark');
    themeToggle?.setAttribute('aria-pressed', 'true');
    themeToggle?.setAttribute('aria-label', 'ライトモードに切り替え');
  } else {
    root.removeAttribute('data-theme');
    themeToggle?.setAttribute('aria-pressed', 'false');
    themeToggle?.setAttribute('aria-label', 'ダークモードに切り替え');
  }
  localStorage.setItem('theme', mode);
};

const storedTheme = localStorage.getItem('theme');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
setTheme(storedTheme ?? systemTheme);

themeToggle?.addEventListener('click', () => {
  const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
});

/* ---------------------------
 * Mobile nav
 * --------------------------- */
const closeNav = () => {
  navMenu?.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
};

navToggle?.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navMenu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeNav();
});

document.addEventListener('click', (event) => {
  // 外側クリックで閉じる（モバイル用）
  if (!navMenu?.classList.contains('open')) return;
  if (nav?.contains(event.target)) return;
  closeNav();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeNav();
    hideToast();
  }
});

// 画面を広げたらメニュー状態をリセット
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeNav();
});

/* ---------------------------
 * Reveal on scroll
 * --------------------------- */
if (prefersReducedMotion) {
  revealItems.forEach((el) => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  revealItems.forEach((item) => observer.observe(item));
}

/* ---------------------------
 * Carousel
 * --------------------------- */
const getSlides = () => (carouselTrack ? Array.from(carouselTrack.querySelectorAll('[data-slide]')) : []);
const updateDots = () => {
  if (!carouselDots) return;
  const dots = Array.from(carouselDots.querySelectorAll('.dot-btn'));
  dots.forEach((btn, idx) => btn.setAttribute('aria-current', String(idx === carouselIndex)));
};

const buildDots = () => {
  if (!carouselDots) return;
  const slides = getSlides();
  carouselDots.innerHTML = '';
  slides.forEach((_, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dot-btn';
    btn.setAttribute('aria-label', `スライド ${idx + 1} を表示`);
    btn.setAttribute('aria-current', String(idx === carouselIndex));
    btn.addEventListener('click', () => {
      stopCarousel();
      scrollToIndex(idx);
      startCarousel();
    });
    carouselDots.appendChild(btn);
  });
};

const scrollToIndex = (index) => {
  if (!carouselTrack) return;
  const slides = getSlides();
  if (slides.length === 0) return;

  const safeIndex = (index + slides.length) % slides.length;
  carouselIndex = safeIndex;

  const target = slides[safeIndex];
  carouselTrack.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
  updateDots();
};

const nextSlide = () => scrollToIndex(carouselIndex + 1);
const prevSlide = () => scrollToIndex(carouselIndex - 1);

const startCarousel = () => {
  if (prefersReducedMotion) return;
  stopCarousel();
  carouselTimer = setInterval(nextSlide, 5000);
};

const stopCarousel = () => {
  if (carouselTimer) clearInterval(carouselTimer);
  carouselTimer = null;
};

carouselNext?.addEventListener('click', () => {
  stopCarousel();
  nextSlide();
  startCarousel();
});

carouselPrev?.addEventListener('click', () => {
  stopCarousel();
  prevSlide();
  startCarousel();
});

carouselTrack?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    stopCarousel();
    nextSlide();
    startCarousel();
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    stopCarousel();
    prevSlide();
    startCarousel();
  }
});

// hover / focus で停止
carouselTrack?.addEventListener('mouseenter', stopCarousel);
carouselTrack?.addEventListener('mouseleave', startCarousel);
carouselTrack?.addEventListener('focusin', stopCarousel);
carouselTrack?.addEventListener('focusout', startCarousel);

// 手動スクロールでも現在スライドを追従
let scrollRaf = null;
carouselTrack?.addEventListener('scroll', () => {
  if (!carouselTrack) return;
  if (scrollRaf) cancelAnimationFrame(scrollRaf);
  scrollRaf = requestAnimationFrame(() => {
    const slides = getSlides();
    if (slides.length === 0) return;
    const left = carouselTrack.scrollLeft;

    let nearestIdx = 0;
    let nearestDist = Infinity;
    slides.forEach((slide, idx) => {
      const dist = Math.abs(slide.offsetLeft - left);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = idx;
      }
    });

    carouselIndex = nearestIdx;
    updateDots();
  });
});

if (carouselTrack) {
  buildDots();
  updateDots();
  startCarousel();
}

/* ---------------------------
 * Toast
 * --------------------------- */
let toastTimeout = null;

const hideToast = () => {
  if (!toast) return;
  toast.classList.remove('show', 'success', 'error');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = null;
};

const showToast = (message, type = 'success') => {
  if (!toast || !toastMessage) return;
  toastMessage.textContent = message;
  toast.classList.remove('success', 'error');
  toast.classList.add(type === 'error' ? 'error' : 'success');
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(hideToast, 2600);
};

toastClose?.addEventListener('click', hideToast);
toast?.addEventListener('click', hideToast);

/* ---------------------------
 * Form validation (field-level + a11y)
 * --------------------------- */
const fields = {
  name: {
    el: document.querySelector('#name'),
    error: document.querySelector('#name-error'),
    validate: (v) => (v.trim().length >= 1 ? '' : 'お名前を入力してください。'),
  },
  email: {
    el: document.querySelector('#email'),
    error: document.querySelector('#email-error'),
    validate: (v) => {
      const s = v.trim();
      if (!s) return 'メールアドレスを入力してください。';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return 'メールアドレスの形式が正しくありません。';
      return '';
    },
  },
  message: {
    el: document.querySelector('#message'),
    error: document.querySelector('#message-error'),
    validate: (v) => (v.trim().length >= 5 ? '' : '内容を5文字以上で入力してください。'),
  },
};

const setFieldError = (key, msg) => {
  const f = fields[key];
  if (!f?.el || !f?.error) return;

  f.error.textContent = msg;
  const invalid = Boolean(msg);
  f.el.setAttribute('aria-invalid', String(invalid));
};

const validateAll = () => {
  let firstInvalid = null;

  Object.keys(fields).forEach((key) => {
    const f = fields[key];
    if (!f?.el) return;
    const msg = f.validate(String(f.el.value ?? ''));
    setFieldError(key, msg);
    if (msg && !firstInvalid) firstInvalid = f.el;
  });

  return firstInvalid;
};

Object.keys(fields).forEach((key) => {
  const f = fields[key];
  if (!f?.el) return;
  f.el.addEventListener('input', () => {
    const msg = f.validate(String(f.el.value ?? ''));
    setFieldError(key, msg);
  });
  f.el.addEventListener('blur', () => {
    const msg = f.validate(String(f.el.value ?? ''));
    setFieldError(key, msg);
  });
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();

  const firstInvalid = validateAll();
  if (firstInvalid) {
    firstInvalid.focus();
    showToast('入力内容をご確認ください。', 'error');
    return;
  }

  form.reset();
  Object.keys(fields).forEach((k) => setFieldError(k, ''));
  showToast('送信が完了しました。担当者よりご連絡します。', 'success');
});

/* ---------------------------
 * Ripple (pointer + keyboard)
 * --------------------------- */
const rippleTargets = document.querySelectorAll('.ripple');

const triggerRipple = (el, x, y) => {
  el.style.setProperty('--ripple-x', `${x}px`);
  el.style.setProperty('--ripple-y', `${y}px`);
  el.classList.remove('active');
  void el.offsetWidth;
  el.classList.add('active');
};

rippleTargets.forEach((el) => {
  el.addEventListener('pointerdown', (event) => {
    const rect = el.getBoundingClientRect();
    triggerRipple(el, event.clientX - rect.left, event.clientY - rect.top);
  });

  el.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const rect = el.getBoundingClientRect();
    triggerRipple(el, rect.width / 2, rect.height / 2);
  });
});

/* ---------------------------
 * Misc
 * --------------------------- */
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
