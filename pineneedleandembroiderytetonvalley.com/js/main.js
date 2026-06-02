/* ==========================================================================
   Pine Needle Embroidery & Print
   Main JavaScript - Technical Control & Motion Orchestration
   ========================================================================== */

// --- Execute Theme Initializer IMMEDIATELY to prevent FOUC (Flash of Unstyled Color) ---
(function() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
})();

document.addEventListener('DOMContentLoaded', () => {

  // --- Theme Switcher Toggle ---
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
    });
  }

  // --- Navbar scroll effect ---
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // --- Mobile nav toggle ---
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
      document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu on link click
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Active nav link on scroll ---
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const updateActiveLink = () => {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };
  window.addEventListener('scroll', updateActiveLink, { passive: true });

  // --- FAQ Accordion ---
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const wasActive = item.classList.contains('active');

      // Close all accordion items
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

      // Toggle clicked item
      if (!wasActive) {
        item.classList.add('active');
      }
    });
  });

  // --- Gallery & Lightbox Functionality ---
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('.lightbox-img') : null;
  const photoItems = document.querySelectorAll('.photo-item');
  const images = Array.from(photoItems).map(item => item.querySelector('img').src);
  let currentIndex = 0;

  const openLightbox = (index) => {
    if (!lightbox || !lightboxImg) return;
    currentIndex = index;
    lightboxImg.src = images[currentIndex];
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  };

  const showPrev = () => {
    if (!lightboxImg) return;
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    lightboxImg.src = images[currentIndex];
  };

  const showNext = () => {
    if (!lightboxImg) return;
    currentIndex = (currentIndex + 1) % images.length;
    lightboxImg.src = images[currentIndex];
  };

  photoItems.forEach(item => {
    item.addEventListener('click', () => {
      openLightbox(parseInt(item.dataset.index));
    });
  });

  // --- Apparel Category Click → Lightbox ---
  let categoryImages = [];
  const openCategoryLightbox = (imgs, startIndex = 0) => {
    if (!lightbox || !lightboxImg) return;
    categoryImages = imgs;
    currentIndex = startIndex;
    lightboxImg.src = categoryImages[currentIndex];
    lightbox.classList.add('active');
    lightbox.dataset.mode = 'category';
    document.body.style.overflow = 'hidden';
  };

  document.querySelectorAll('.apparel-card').forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const imgs = (card.dataset.images || '').split('|').filter(Boolean);
      if (imgs.length) openCategoryLightbox(imgs);
    });
  });

  if (lightbox) {
    // Unified prev navigation — handles both category gallery and photo gallery
    lightbox.querySelector('.lightbox-prev').addEventListener('click', (e) => {
      e.stopPropagation();
      if (lightbox.dataset.mode === 'category' && categoryImages.length) {
        currentIndex = (currentIndex - 1 + categoryImages.length) % categoryImages.length;
        lightboxImg.src = categoryImages[currentIndex];
      } else {
        showPrev();
      }
    });

    // Unified next navigation — handles both category gallery and photo gallery
    lightbox.querySelector('.lightbox-next').addEventListener('click', (e) => {
      e.stopPropagation();
      if (lightbox.dataset.mode === 'category' && categoryImages.length) {
        currentIndex = (currentIndex + 1) % categoryImages.length;
        lightboxImg.src = categoryImages[currentIndex];
      } else {
        showNext();
      }
    });

    // Reset category mode when closing
    lightbox.querySelector('.lightbox-close').addEventListener('click', () => {
      lightbox.dataset.mode = '';
      categoryImages = [];
      closeLightbox();
    });

    // Keyboard navigation handlers
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') {
        if (lightbox.dataset.mode === 'category' && categoryImages.length) {
          currentIndex = (currentIndex - 1 + categoryImages.length) % categoryImages.length;
          lightboxImg.src = categoryImages[currentIndex];
        } else {
          showPrev();
        }
      }
      if (e.key === 'ArrowRight') {
        if (lightbox.dataset.mode === 'category' && categoryImages.length) {
          currentIndex = (currentIndex + 1) % categoryImages.length;
          lightboxImg.src = categoryImages[currentIndex];
        } else {
          showNext();
        }
      }
    });

    // Close on overlay background click
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // --- Advanced Scroll Reveal & Cascades ---
  const animateElements = document.querySelectorAll(
    '.method-card, .apparel-card, .highlight-card, .contact-card, .faq-item, .story-photo, .story-bio, .video-card, .photo-item'
  );

  animateElements.forEach(el => el.classList.add('fade-in'));

  // Stagger reveal animation timings across parent structures
  const revealGroups = new Set();
  animateElements.forEach(el => revealGroups.add(el.parentElement));
  revealGroups.forEach(parent => {
    parent.querySelectorAll(':scope > .fade-in').forEach((el, i) => {
      el.style.transitionDelay = `${(i % 6) * 80}ms`;
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  animateElements.forEach(el => observer.observe(el));

  // --- Quote Form File Upload list preview ---
  const fileInput = document.getElementById('files');
  const fileList = document.getElementById('fileList');
  if (fileInput && fileList) {
    fileInput.addEventListener('change', () => {
      fileList.innerHTML = '';
      Array.from(fileInput.files).forEach(file => {
        const item = document.createElement('div');
        item.className = 'file-item';
        const sizeKB = (file.size / 1024).toFixed(1);
        const sizeStr = file.size > 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
        item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><span>${file.name}</span><small>${sizeStr}</small>`;
        fileList.appendChild(item);
      });
    });
  }

  // --- Form submission handler via Web3Forms ---
  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    const MAX_BYTES = 25 * 1024 * 1024;

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (fileInput && fileInput.files.length > 0) {
        for (const file of fileInput.files) {
          if (file.size > MAX_BYTES) {
            alert('"' + file.name + '" is too large (' + (file.size/1024/1024).toFixed(1) + ' MB). Each file must be under 25 MB.');
            return;
          }
        }
      }

      const btn = quoteForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;

      try {
        const formData = new FormData(quoteForm);
        formData.append('access_key', '399fa42a-5458-4b84-a166-d78f18814184');
        if (!formData.get('subject')) {
          formData.append('subject', 'Quote Request from ' + (formData.get('name') || 'website'));
        }

        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData });
        const data = await res.json();

        if (data.success) {
          quoteForm.innerHTML = '<div style="text-align:center; padding:48px 24px;">'
            + '<h3 style="font-family: var(--font-heading); font-size: 1.75rem; color: var(--color-primary-dark); margin-bottom: 12px;">Thank you!</h3>'
            + '<p style="color: var(--color-text-light); font-size: 1.0625rem; max-width:520px; margin:0 auto;">'
            + 'Your quote request was sent successfully. We will reply within 1–2 business days.'
            + '</p></div>';
          quoteForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          btn.textContent = 'Send failed — try again';
          btn.disabled = false;
          btn.style.background = '#c43c3c';
          alert("Something went wrong sending your quote. Please try again, or call us directly at (208) 354-7648.");
        }
      } catch (err) {
        btn.textContent = 'Network error — try again';
        btn.disabled = false;
        btn.style.background = '#c43c3c';
        alert("Network problem — please check your connection and try again, or call us at (208) 354-7648.");
      }
    });
  }
});