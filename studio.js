(() => {
  const searchItems = [
    { title: 'Donkee’s Adventure', url: 'games.html', keywords: 'game platformer steam windows android screenshots gallery carrots' },
    { title: 'Games', url: './#games', keywords: 'catalogue releases' },
    { title: 'Our company', url: './#studio', keywords: 'about deadly donkey studios independent' },
    { title: 'Founder', url: './#founder', keywords: 'ahmed mehmood developer' },
    { title: 'Mission', url: './#mission', keywords: 'studio goals games' },
    { title: 'Vision', url: './#vision', keywords: 'studio goals future' },
    { title: 'Donkee’s Adventure privacy policy', url: 'games.html#privacy-policy', keywords: 'android data safety ads no ads support contact' },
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
    const donkee = {
      title: 'Donkee’s Adventure',
      image: 'donkees-adventure.png',
      alt: 'Donkee and three carrots beside a red barn with the Donkee’s Adventure title',
      url: 'games.html',
    };
    const slides = [donkee, donkee, donkee];

    const artwork = carousel.querySelector('.carousel-art');
    const image = carousel.querySelector('[data-feature-image]');
    const title = carousel.querySelector('[data-feature-title]');
    const link = carousel.querySelector('[data-feature-link]');
    const controls = carousel.querySelector('[data-carousel-controls]');
    const pagination = carousel.querySelector('[data-carousel-dots]');
    const toggle = carousel.querySelector('[data-carousel-toggle]');
    const playbackIcon = toggle.querySelector('[data-playback-icon]');
    const status = carousel.querySelector('[data-carousel-status]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let playing = !reduceMotion.matches;
    let pointerInside = false;
    let focusInside = false;
    let timer;

    const dots = slides.map((slide, position) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show slide ${position + 1} of ${slides.length}`);
      dot.addEventListener('click', () => showSlide(position, true));
      return dot;
    });
    pagination.append(...dots);

    function updatePlayback() {
      clearInterval(timer);
      toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      playbackIcon.textContent = playing ? 'Ⅱ' : '▶';
      if (playing && !pointerInside && !focusInside && !document.hidden) {
        timer = setInterval(() => showSlide(index + 1), 6500);
      }
    }

    function showSlide(next, announce = false) {
      const previous = index;
      index = (next + slides.length) % slides.length;
      const slide = slides[index];
      if (image.getAttribute('src') !== slide.image) image.src = slide.image;
      image.alt = slide.alt;
      title.textContent = slide.title;
      link.href = slide.url;
      artwork.style.setProperty('--featured-art', `url('${slide.image}')`);
      dots.forEach((dot, position) => {
        if (position === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (previous !== index && !reduceMotion.matches) {
        image.animate([{ opacity: .78 }, { opacity: 1 }], { duration: 380 });
      }
      if (announce) status.textContent = `Slide ${index + 1} of ${slides.length}: ${slide.title}`;
    }

    controls.querySelectorAll('[data-slide-step]').forEach(button => {
      button.addEventListener('click', () => showSlide(index + Number(button.dataset.slideStep), true));
    });
    toggle.addEventListener('click', () => {
      playing = !playing;
      updatePlayback();
    });
    carousel.addEventListener('pointerenter', event => {
      pointerInside = event.pointerType !== 'touch';
      updatePlayback();
    });
    carousel.addEventListener('pointerleave', () => {
      pointerInside = false;
      updatePlayback();
    });
    carousel.addEventListener('focusin', () => {
      focusInside = true;
      updatePlayback();
    });
    carousel.addEventListener('focusout', event => {
      focusInside = carousel.contains(event.relatedTarget);
      updatePlayback();
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) playing = false;
      updatePlayback();
    });
    document.addEventListener('visibilitychange', updatePlayback);

    pagination.hidden = false;
    controls.hidden = false;
    showSlide(0);
    updatePlayback();
  }

  function setupSectionNav(nav) {
    const links = nav.querySelectorAll('a');
    function syncCurrent() {
      const hash = location.hash;
      const section = hash === '#games' ? '#games'
        : ['#studio', '#founder', '#mission', '#vision'].includes(hash) ? '#studio' : '#top';

      links.forEach(link => {
        if (link.getAttribute('href') === section) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('hashchange', syncCurrent);
    syncCurrent();
  }

  const search = document.querySelector('[data-site-search]');
  const carousel = document.querySelector('[data-carousel]');
  const sections = document.querySelector('[data-section-nav]');
  if (search) setupSearch(search);
  if (carousel) setupCarousel(carousel);
  if (sections) setupSectionNav(sections);
})();
