const carousel = document.querySelector('.ventures-carousel');
const isArabicVentures = document.documentElement.lang === 'ar';

if (carousel) {
    const ventureImages = [...carousel.querySelectorAll('img[src]')];
    const serviceWorker = navigator.serviceWorker;
    const cacheRegistration = serviceWorker?.register(new URL('../ventures-cache.js', import.meta.url))
        .catch(() => null);

    const preloadImages = () => {
        for (const image of ventureImages) image.loading = 'eager';

        if (cacheRegistration && !serviceWorker.controller) {
            const sources = [...new Set(ventureImages.map(image => image.src))];
            cacheRegistration
                .then(registration => registration && serviceWorker.ready)
                .then(registration => registration?.active?.postMessage({ type: 'cache-venture-images', sources }))
                .catch(() => {});
        }
    };

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            preloadImages();
        }, { rootMargin: '800px 0px' });
        observer.observe(carousel.closest('#ventures') || carousel);
    } else {
        preloadImages();
    }

    const slides = [...carousel.querySelectorAll('[data-venture-slide]')];
    const selectors = [...carousel.querySelectorAll('[data-venture-go]')];
    const previous = carousel.querySelector('.venture-arrow--prev');
    const next = carousel.querySelector('.venture-arrow--next');
    const slidesContainer = carousel.querySelector('.ventures-slides');
    const carouselFooter = carousel.querySelector('.venture-carousel-footer');
    const study = carousel.querySelector('#venture-case-study');
    const studyTriggers = [...carousel.querySelectorAll('[data-open-venture-study]')];
    const studyPanels = [...carousel.querySelectorAll('[data-study-panel]')];
    const studyClose = study?.querySelector('[data-close-venture-study]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeIndex = 0;
    let cleanupTimer;
    let studyHideTimer;
    let pointerStart;
    let activeTrigger = studyTriggers[0];

    const positionStudyReveal = () => {
        const frame = carousel.getBoundingClientRect();
        const circle = activeTrigger.querySelector('span:last-child').getBoundingClientRect();
        const x = circle.left + circle.width / 2 - frame.left;
        const y = circle.top + circle.height / 2 - frame.top;
        const radius = Math.max(
            Math.hypot(x, y),
            Math.hypot(frame.width - x, y),
            Math.hypot(x, frame.height - y),
            Math.hypot(frame.width - x, frame.height - y),
        ) + 4;
        study.style.setProperty('--study-x', `${x}px`);
        study.style.setProperty('--study-y', `${y}px`);
        study.style.setProperty('--study-radius', `${radius}px`);
    };

    const closeStudy = (returnToCarousel = false, immediate = false) => {
        if (!study || study.hidden) return;
        clearTimeout(studyHideTimer);
        positionStudyReveal();
        carousel.classList.remove('is-study-open');
        activeTrigger.setAttribute('aria-expanded', 'false');
        const finish = () => {
            study.hidden = true;
            slidesContainer.inert = false;
            carouselFooter.inert = false;
            if (returnToCarousel) activeTrigger.focus({ preventScroll: true });
        };
        if (immediate || reducedMotion.matches) finish();
        else studyHideTimer = window.setTimeout(finish, 720);
    };

    const show = (requestedIndex, direction) => {
        const targetIndex = (requestedIndex + slides.length) % slides.length;
        if (targetIndex === activeIndex) return;
        closeStudy(false, true);

        const outgoing = slides[activeIndex];
        const incoming = slides[targetIndex];
        const travel = direction || (targetIndex > activeIndex ? 1 : -1);

        clearTimeout(cleanupTimer);
        slides.forEach((slide) => {
            if (slide !== outgoing && slide !== incoming) {
                slide.classList.remove('is-active', 'is-leaving', 'is-preparing');
                slide.setAttribute('aria-hidden', 'true');
            }
        });

        incoming.style.setProperty('--slide-offset', travel > 0 ? '7%' : '-7%');
        outgoing.style.setProperty('--slide-exit', travel > 0 ? '-7%' : '7%');
        incoming.classList.remove('is-leaving');
        incoming.classList.add('is-preparing');
        incoming.setAttribute('aria-hidden', 'false');

        // Let the incoming scene take its starting position before animating in.
        incoming.getBoundingClientRect();
        outgoing.classList.remove('is-active');
        outgoing.classList.add('is-leaving');
        outgoing.setAttribute('aria-hidden', 'true');
        incoming.classList.remove('is-preparing');
        incoming.classList.add('is-active');

        activeIndex = targetIndex;
        selectors.forEach((button, index) => {
            const selected = index === activeIndex;
            button.classList.toggle('is-active', selected);
            if (selected) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        });

        if (reducedMotion.matches) {
            outgoing.classList.remove('is-leaving');
        } else {
            cleanupTimer = window.setTimeout(() => outgoing.classList.remove('is-leaving'), 850);
        }
    };

    previous.addEventListener('click', () => show(activeIndex - 1, -1));
    next.addEventListener('click', () => show(activeIndex + 1, 1));

    selectors.forEach((button) => {
        button.addEventListener('click', () => {
            const target = Number(button.dataset.ventureGo);
            show(target, target > activeIndex ? 1 : -1);
        });
    });

    if (study && studyTriggers.length && studyClose) {
        studyTriggers.forEach((trigger) => trigger.addEventListener('click', () => {
            const index = Number(trigger.dataset.ventureIndex);
            activeTrigger = trigger;
            studyPanels.forEach((panel) => { panel.hidden = Number(panel.dataset.studyPanel) !== index; });
            study.dataset.project = String(index);
            const projectLabel = slides[index].getAttribute('aria-label');
            study.setAttribute('aria-label', isArabicVentures ? `تفاصيل ${projectLabel}` : `${projectLabel} details`);
            study.querySelector('.venture-study-bar > span').textContent = isArabicVentures
                ? `المشروع 0${index + 1} / نبذة`
                : `PROJECT 0${index + 1} / PROFILE`;
            positionStudyReveal();
            study.hidden = false;
            study.getBoundingClientRect();
            carousel.classList.add('is-study-open');
            trigger.setAttribute('aria-expanded', 'true');
            slidesContainer.inert = true;
            carouselFooter.inert = true;
            studyClose.focus({ preventScroll: true });
        }));
        studyClose.addEventListener('click', () => closeStudy(true));
        study.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeStudy(true);
        });
    }

    carousel.addEventListener('keydown', (event) => {
        if (study && !study.hidden) return;
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            show(activeIndex - 1, -1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            show(activeIndex + 1, 1);
        }
    });

    carousel.addEventListener('pointerdown', (event) => {
        if (study && !study.hidden) return;
        if (event.target.closest('button')) return;
        pointerStart = { x: event.clientX, y: event.clientY };
    });
    carousel.addEventListener('pointerup', (event) => {
        if (study && !study.hidden) return;
        if (!pointerStart) return;
        const deltaX = event.clientX - pointerStart.x;
        const deltaY = event.clientY - pointerStart.y;
        pointerStart = undefined;
        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
            show(activeIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
        }
    });
    carousel.addEventListener('pointercancel', () => { pointerStart = undefined; });
}
