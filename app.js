const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const revealItems = document.querySelectorAll('.reveal');
const carouselTrack = document.querySelector('.carousel-track');
const carouselPrev = document.querySelector('[data-carousel="prev"]');
const carouselNext = document.querySelector('[data-carousel="next"]');
const toast = document.querySelector('.toast');
const form = document.querySelector('.contact-form');
let carouselIndex = 0;

const setTheme = (mode) => {
  if (mode === 'dark') {
    root.setAttribute('data-theme', 'dark');
    themeToggle?.setAttribute('aria-pressed', 'true');
  } else {
    root.removeAttribute('data-theme');
    themeToggle?.setAttribute('aria-pressed', 'false');
  }
  localStorage.setItem('theme', mode);
};

const storedTheme = localStorage.getItem('theme') || 'light';
setTheme(storedTheme);

themeToggle?.addEventListener('click', () => {
  const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
});

navToggle?.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navMenu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealItems.forEach((item) => observer.observe(item));

const scrollToIndex = (index) => {
  if (!carouselTrack) return;
  const cards = Array.from(carouselTrack.children);
  const safeIndex = (index + cards.length) % cards.length;
  carouselIndex = safeIndex;
  const card = cards[safeIndex];
  carouselTrack.scrollTo({ left: card.offsetLeft, behavior: 'smooth' });
};

const nextSlide = () => scrollToIndex(carouselIndex + 1);
const prevSlide = () => scrollToIndex(carouselIndex - 1);

let carouselTimer = null;
const startCarousel = () => {
  carouselTimer = setInterval(nextSlide, 5000);
};

const stopCarousel = () => {
  clearInterval(carouselTimer);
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
    nextSlide();
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    prevSlide();
  }
});

carouselTrack?.addEventListener('mouseenter', stopCarousel);
carouselTrack?.addEventListener('mouseleave', startCarousel);
startCarousel();

const showToast = (message, type = 'success') => {
  if (!toast) return;
  toast.textContent = message;
  toast.style.borderColor = type === 'error' ? '#f87171' : 'var(--accent)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
};

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const message = String(formData.get('message') || '').trim();

  if (!name || !email || !message || !email.includes('@')) {
    showToast('入力内容をご確認ください。', 'error');
    return;
  }

  form.reset();
  showToast('送信が完了しました。担当者よりご連絡します。');
});

const rippleButtons = document.querySelectorAll('.ripple');

rippleButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    button.style.setProperty('--ripple-x', `${x}px`);
    button.style.setProperty('--ripple-y', `${y}px`);
    button.classList.remove('active');
    void button.offsetWidth;
    button.classList.add('active');
  });
});
