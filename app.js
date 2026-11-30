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

  init() {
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
