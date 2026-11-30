const galleryImages = [
  { src:'images/image_0.jpg', alt:'Curved rural driveway pour', category:'Residential' },
  { src:'images/image_1.jpeg', alt:'Driveway apron finish beside home', category:'Residential' },
  { src:'images/image_2.jpg', alt:'Backyard concrete path along fence line', category:'Residential' },
  { src:'images/image_3.jpg', alt:'Large backyard slab pour', category:'Residential' },
  { src:'images/image_4.jpg', alt:'Commercial building entrance footpath', category:'Commercial' },
  { src:'images/image_5.jpg', alt:'Commercial forecourt pour between buildings', category:'Commercial' },
  { src:'images/image_6.jpg', alt:'Exposed aggregate footpath along boundary fence', category:'Infrastructure' },
  { src:'images/image_7.jpg', alt:'Covered walkway with exposed aggregate finish', category:'Commercial' },
  { src:'images/image_8.jpg', alt:'Interior slab finish', category:'Commercial' },
  { src:'images/image_9.jpg', alt:'Curving pathway along fence line', category:'Infrastructure' },
  { src:'images/image_10.jpg', alt:'Commercial precinct pathway with garden bed', category:'Commercial' },
  { src:'images/image_11.jpg', alt:'Accessibility tactile paving detail', category:'Infrastructure' },
];

const page = {
  nav: document.getElementById('mainNav'),
  navToggle: document.getElementById('navToggle'),
  mobileMenu: document.getElementById('mobileMenu'),
  galleryGrid: document.getElementById('galleryGrid'),

  closeMobileMenu() {
    page.navToggle.classList.remove('open');
    page.mobileMenu.classList.remove('open');
    page.navToggle.setAttribute('aria-expanded', 'false');
    page.mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  },

  openLightbox(item, trigger) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', `${item.category}: ${item.alt}`);
    box.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="Close image">&times;</button>
      <img src="${item.src}" alt="${item.alt}">
      <div class="lightbox-cap">${item.category} — ${item.alt}</div>
    `;
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => box.classList.add('show'));

    const close = () => {
      box.classList.remove('show');
      setTimeout(() => box.remove(), 300);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      trigger?.focus();
    };
    const onKey = event => { if (event.key === 'Escape') close(); };

    box.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    box.querySelector('.lightbox-close').focus();
  },

  // Grid uses 900px thumbnails; the lightbox still opens the full-size original.
  thumbFor(src) {
    return src.replace('images/', 'images/thumbs/').replace(/\.jpe?g$/, '.jpg');
  },

  initCertificate() {
    const button = document.getElementById('certButton');
    if (!button) return;
    button.addEventListener('click', () => page.openLightbox({
      src: 'images/certificate.jpg',
      alt: 'Certificate of Incorporation, MS Concrete Limited',
      category: 'Registered company',
    }, button));
  },

  initQuoteForm() {
    const form = document.getElementById('quote');
    if (!form) return;
    const status = document.getElementById('qfStatus');
    const rules = [
      { id: 'qfName', message: 'Enter your name so we know who to ask for.' },
      { id: 'qfPhone', message: 'Enter a phone number so we can arrange the site visit.', test: v => v.replace(/\D/g, '').length >= 7 },
      { id: 'qfService', message: 'Choose the type of work, or pick "Something else / not sure".' },
    ];

    const check = rule => {
      const field = document.getElementById(rule.id);
      const value = field.value.trim();
      const ok = value !== '' && (!rule.test || rule.test(value));
      field.setAttribute('aria-invalid', String(!ok));
      document.getElementById(`${rule.id}Error`).textContent = ok ? '' : rule.message;
      return ok;
    };

    rules.forEach(rule => {
      const field = document.getElementById(rule.id);
      const recheck = () => { if (field.getAttribute('aria-invalid') === 'true') check(rule); };
      field.addEventListener('input', recheck);
      field.addEventListener('change', recheck);
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      const failed = rules.filter(rule => !check(rule));
      if (failed.length) {
        status.textContent = '';
        document.getElementById(failed[0].id).focus();
        return;
      }

      const data = new FormData(form);
      const get = key => String(data.get(key) || '').trim();
      const subject = `Quote request: ${get('service')}${get('suburb') ? ` in ${get('suburb')}` : ''}`;
      const body = [
        'Hi Serafin,',
        '',
        "I'd like a quote for some concrete work.",
        '',
        `Name: ${get('name')}`,
        `Phone: ${get('phone')}`,
        `Type of work: ${get('service')}`,
        `Suburb: ${get('suburb') || 'Not given'}`,
        '',
        'About the job:',
        get('details') || 'Not given',
      ].join('\n');

      window.location.href = `mailto:serafinsosmena01@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.innerHTML = 'Your email app should now be open with your request filled in. Press send and it goes straight to Serafin. '
        + 'If nothing opened, email <a href="mailto:serafinsosmena01@gmail.com">serafinsosmena01@gmail.com</a> or call <a href="tel:+6421348330">02 134 8330</a>.';
      status.focus();
    });
  },

  // Show the call / quote bar once the hero is passed, and hide it at the form itself.
  initMobileCta() {
    const bar = document.getElementById('mobileCta');
    const hero = document.getElementById('top');
    const contact = document.getElementById('contact');
    if (!bar || !hero || !contact || !('IntersectionObserver' in window)) return;
    const state = { heroVisible: true, contactVisible: false };
    const update = () => bar.classList.toggle('show', !state.heroVisible && !state.contactVisible);
    new IntersectionObserver(([entry]) => { state.heroVisible = entry.isIntersecting; update(); }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(([entry]) => { state.contactVisible = entry.isIntersecting; update(); }, { threshold: 0.05 }).observe(contact);
  },

  initGallery() {
    page.galleryGrid.innerHTML = galleryImages.map((item, index) => `
      <button class="gallery-item reveal delay-${(index % 4) + 1}" type="button" aria-label="View ${item.category} project: ${item.alt}">
        <img src="${page.thumbFor(item.src)}" alt="${item.alt}" loading="lazy" decoding="async">
        <span class="gallery-overlay"></span>
        <span class="gallery-cat">${item.category}</span>
      </button>
    `).join('');

    page.galleryGrid.addEventListener('click', event => {
      const item = event.target.closest('.gallery-item');
      if (!item) return;
      page.openLightbox(galleryImages[[...page.galleryGrid.children].indexOf(item)], item);
    });
  },

  // Projects: a pinned stage whose "camera" zooms in on the first job, then hands off
  // from one project to the next as you scroll (wide shot -> close-up -> tilt away).
  initProjectsScroll() {
    const track = document.getElementById('projectsTrack');
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stage = track.querySelector('.projects-grid');
    const cards = [...stage.querySelectorAll('.proj-card')];
    const n = cards.length;
    if (n < 2) return;

    cards.forEach(card => {
      card.classList.remove('reveal', 'delay-1', 'delay-2', 'delay-3', 'delay-4');
      card.querySelector('img').loading = 'eager';
    });
    track.style.setProperty('--proj-count', n);
    track.classList.add('is-scrolly');

    const progress = document.createElement('div');
    progress.className = 'proj-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<b>01</b><div class="proj-progress-bar"><span></span></div><span>' + String(n).padStart(2, '0') + '</span>';
    stage.appendChild(progress);
    const counter = progress.querySelector('b');
    const bar = progress.querySelector('.proj-progress-bar span');

    const parts = cards.map(card => ({
      card,
      img: card.querySelector('img'),
      info: card.querySelector('.proj-info'),
    }));
    const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    // Each project owns one viewport of scroll: hold, hand off to the next, hold.
    const handoff = (s, i) => ease(clamp((s - (i - 1) - 0.3) / 0.55));

    let ticking = false;
    const render = () => {
      ticking = false;
      const vh = window.innerHeight;
      const rect = track.getBoundingClientRect();
      if (rect.bottom < -vh || rect.top > vh * 1.5) return;

      const intro = ease(clamp(1 - rect.top / vh));                 // stage sliding into view
      const p = clamp(-rect.top / Math.max(1, rect.height - vh));    // pinned progress
      const s = p * (n - 1);

      parts.forEach(({ card, img, info }, i) => {
        const enter = i === 0 ? 1 : handoff(s, i);
        const exit = i === n - 1 ? 0 : handoff(s, i + 1);
        const drift = clamp(s - i + 1, 0, 2) / 2;                     // slow dolly while on screen

        if (i === 0) {
          const k = 1 - intro;
          card.style.clipPath = `inset(${k * 14}% ${k * 9}% ${k * 6}% ${k * 9}% round ${k * 28}px)`;
        } else {
          card.style.clipPath = enter >= 1 ? 'none' : `inset(${(1 - enter) * 100}% 0 0 0)`;
        }
        card.style.visibility = enter <= 0 ? 'hidden' : 'visible';
        card.style.transform = exit > 0
          ? `translate3d(0, ${-exit * 6}%, 0) scale(${1 - exit * 0.1}) rotateX(${exit * 10}deg)`
          : 'none';
        card.style.setProperty('--dim', (exit * 0.7).toFixed(3));

        const zoom = (i === 0 ? 1.22 - 0.16 * intro : 1.06 + 0.2 * (1 - enter)) - 0.05 * drift;
        img.style.transform = `translate3d(0, ${(1 - enter) * 8 - drift * 2}%, 0) scale(${zoom.toFixed(4)})`;

        const textIn = i === 0 ? clamp((intro - 0.55) / 0.45) : clamp((enter - 0.5) / 0.5);
        info.style.opacity = (textIn * (1 - clamp(exit * 2))).toFixed(3);
        info.style.transform = `translate3d(0, ${(1 - textIn) * 40}px, 0)`;
      });

      const active = Math.min(n - 1, Math.round(s));
      counter.textContent = String(active + 1).padStart(2, '0');
      bar.style.transform = `scaleX(${((s + 1) / n).toFixed(4)})`;
      progress.style.opacity = clamp((intro - 0.6) / 0.4).toFixed(3);
    };
    const request = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(render); }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    render();
  },

  init() {
    page.initProjectsScroll();
    page.initGallery();
    page.initCertificate();
    page.initQuoteForm();
    page.initMobileCta();
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
    window.addEventListener('scroll', () => {
      page.nav.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });

    page.navToggle.addEventListener('click', () => {
      const isOpen = page.mobileMenu.classList.toggle('open');
      page.navToggle.classList.toggle('open', isOpen);
      page.navToggle.setAttribute('aria-expanded', String(isOpen));
      page.mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    page.mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', page.closeMobileMenu);
    });
    document.getElementById('mobileMenuClose').addEventListener('click', page.closeMobileMenu);
    page.mobileMenu.addEventListener('click', event => {
      if (event.target === page.mobileMenu) page.closeMobileMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && page.mobileMenu.classList.contains('open')) {
        page.closeMobileMenu();
        page.navToggle.focus();
      }
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('vis');
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  },
};

page.init();
