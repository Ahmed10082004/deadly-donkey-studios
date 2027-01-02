(() => {
  const searchItems = [
    { title: 'Donkee’s Adventure', url: 'games.html', keywords: 'game platformer steam windows android screenshots gallery carrots' },
    { title: 'Games', url: './#games', keywords: 'catalogue releases' },
    { title: 'Our company', url: './#studio', keywords: 'about deadly donkey studios independent' },
    { title: 'Founder', url: './#founder', keywords: 'ahmed mehmood developer' },
    { title: 'Mission', url: './#mission', keywords: 'studio goals games' },
    { title: 'Vision', url: './#vision', keywords: 'studio goals future' },
    { title: 'Contact', url: './#contact', keywords: 'studio email instagram contact@deadlydonkeystudios.com' },
    { title: 'Policies', url: 'policies.html', keywords: 'studio policies' },
    { title: 'Privacy policy', url: 'policies.html#privacy-policy', keywords: 'android data safety ads no ads support contact' },
    { title: 'AI policy', url: 'policies.html#ai-policy', keywords: 'artificial intelligence creative tools development' },
    { title: 'Terms of Use', url: 'policies.html#terms-of-use', keywords: 'website site rules' },
    { title: 'Copyright & Intellectual Property Policy', url: 'policies.html#copyright-policy', keywords: 'ip music logo artwork rights permission' },
    { title: 'Refund Policy', url: 'policies.html#refund-policy', keywords: 'purchase steam android google play refund consumer' },
    { title: 'End User Licence Agreement (EULA)', url: 'policies.html#eula', keywords: 'license game rules end user licence software' },
  ];

  function normalize(value) {
    return value.toLowerCase().replace(/[’']/g, '').trim();
  }

  function setupSearch(form) {
    const field = form.querySelector('input');
    const results = form.querySelector('.search-results');
    const list = results.querySelector('ul');
    const message = results.querySelector('[role=status]');

    function showResults() {
      const query = normalize(field.value);
      results.hidden = !query;
      if (!query) return;

      const terms = query.split(/\s+/);
      const matches = searchItems.filter(({ title, keywords }) => {
        const text = normalize(`${title} ${keywords}`);
        return terms.every(term => text.includes(term));
      });
      matches.sort((first, second) =>
        Number(normalize(second.title).startsWith(query)) - Number(normalize(first.title).startsWith(query)));

      list.replaceChildren(...matches.map(({ title, url }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = url;
        link.textContent = title;
        item.append(link);
        return item;
      }));
      message.textContent = matches.length ? '' : 'No results. Try “Donkee” or “privacy”.';
    }

    field.addEventListener('input', showResults);
    field.addEventListener('focus', showResults);
    form.addEventListener('submit', event => {
      event.preventDefault();
      showResults();
      if (!results.hidden) list.querySelector('a')?.click();
    });
    form.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        field.focus();
        results.hidden = true;
      }
      if (event.key === 'ArrowDown' && event.target === field && !results.hidden) {
        event.preventDefault();
        list.querySelector('a')?.focus();
      }
    });
    list.addEventListener('click', () => { results.hidden = true; });
    document.addEventListener('click', event => {
      if (!form.contains(event.target)) results.hidden = true;
    });
    form.addEventListener('focusout', event => {
      if (!form.contains(event.relatedTarget)) results.hidden = true;
    });
    form.hidden = false;
  }

  function setupCarousel(carousel) {
    const slides = [
      { image: 'donkees-adventure.png', alt: 'Donkee and three carrots beside a red barn with the Donkee’s Adventure title' },
      { image: 'donkee-forest.png?v=2', alt: 'Donkee jumping over spikes in the forest' },
      { image: 'donkee-snow.png?v=2', alt: 'Donkee on a snowy mountainside' },
    ];
    const image = carousel.querySelector('[data-feature-image]');
    const controls = carousel.querySelector('[data-carousel-controls]');
    const status = carousel.querySelector('[data-carousel-status]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let requestedIndex = 0;
    let requestNumber = 0;
    let timer;
    let fade;

    function canRotate() {
      return !document.hidden && !reduceMotion.matches && !carousel.matches(':focus-within');
    }

    function scheduleRotation() {
      timer = setTimeout(() => {
        if (canRotate()) showSlide(1);
        else scheduleRotation();
      }, 6500);
    }

    async function showSlide(direction, manual = false) {
      clearTimeout(timer);
      const request = ++requestNumber;
      requestedIndex = (requestedIndex + direction + slides.length) % slides.length;
      const destination = requestedIndex;
      const slide = slides[destination];

      try {
        if (destination === index) return;
        await new Promise((resolve, reject) => {
          const preload = new Image();
          preload.onload = resolve;
          preload.onerror = reject;
          preload.src = slide.image;
        });
        if (request !== requestNumber || (!manual && !canRotate())) return;

        image.src = slide.image;
        image.alt = slide.alt;
        index = destination;
        fade?.cancel();
        if (!reduceMotion.matches) {
          fade = image.animate([{ opacity: .82 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
        }
        if (manual) status.textContent = `Image ${index + 1} of ${slides.length}. ${slide.alt}`;
      } catch {
        // Keep the current image if the next one cannot load.
      } finally {
        if (request === requestNumber) {
          requestedIndex = index;
          scheduleRotation();
        }
      }
    }

    controls.querySelector('[data-carousel-previous]').addEventListener('click', () => showSlide(-1, true));
    controls.querySelector('[data-carousel-next]').addEventListener('click', () => showSlide(1, true));
    controls.hidden = false;
    scheduleRotation();
  }

  function setupSectionNav(nav) {
    const links = nav.querySelectorAll('a');
    function syncCurrent() {
      const hash = location.hash;
      const section = hash === '#games' ? '#games'
        : ['#contact', '#instagram-contact'].includes(hash) ? '#contact'
        : ['#studio', '#founder', '#mission', '#vision'].includes(hash) ? '#studio' : '#top';

      links.forEach(link => {
        if (link.getAttribute('href') === section) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('hashchange', syncCurrent);
    syncCurrent();
  }

  function setupTrailer(trailer) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .25) return;
      observer.disconnect();
      trailer.play().catch(() => {});
    }, { threshold: .25 });
    trailer.addEventListener('play', () => observer.disconnect(), { once: true });
    observer.observe(trailer);
  }

  function setupScreenshotViewer(gallery, dialog) {
    if (typeof dialog.showModal !== 'function') return;

    const enlarged = dialog.querySelector('img');
    let opener;

    gallery.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      enlarged.alt = link.querySelector('img').alt;
      enlarged.src = link.href;
      dialog.showModal();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  }

  function forwardOldPrivacyLink() {
    if (location.hash === '#privacy-policy') {
      location.replace('policies.html#privacy-policy');
    }
  }

  const search = document.querySelector('[data-site-search]');
  const carousel = document.querySelector('[data-carousel]');
  const sections = document.querySelector('[data-section-nav]');
  const trailer = document.querySelector('[data-game-trailer]');
  const screenshotGallery = document.querySelector('[data-screenshot-gallery]');
  const screenshotDialog = document.querySelector('[data-screenshot-dialog]');
  if (search) setupSearch(search);
  if (carousel) setupCarousel(carousel);
  if (sections) setupSectionNav(sections);
  if (trailer) setupTrailer(trailer);
  if (screenshotGallery && screenshotDialog) {
    setupScreenshotViewer(screenshotGallery, screenshotDialog);
    forwardOldPrivacyLink();
    window.addEventListener('hashchange', forwardOldPrivacyLink);
  }
})();
