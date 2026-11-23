(() => {
    const hero = document.getElementById('hero');
    const slides = [...hero.querySelectorAll('[data-cover-slide]')];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let current = 0;
    let timer;
    let englishRound = false;
    let selectedLanguage = 'en';
    const copy = [...hero.querySelectorAll('[data-cover-slide] [data-i18n]')];
    let localCopy = [];
    let englishCopy = [];

    function renderRound() {
        const strings = englishRound ? englishCopy : localCopy;
        copy.forEach((element, index) => { element.innerHTML = strings[index]; });
        for (const slide of slides) {
            slide.lang = englishRound ? 'en' : document.documentElement.lang;
            slide.dir = englishRound ? 'ltr' : document.documentElement.dir;
        }
    }

    function show(index) {
        slides[current].hidden = true;
        current = (index + slides.length) % slides.length;
        if (current === 0 && selectedLanguage !== 'en') {
            englishRound = !englishRound;
            renderRound();
        }
        slides[current].hidden = false;
    }

    function schedule() {
        clearTimeout(timer);
        if (!motion.matches && visible && !document.hidden) {
            timer = setTimeout(() => {
                show(current + 1);
                schedule();
            }, 8000);
        }
    }

    document.addEventListener('rerecord:language', ({ detail }) => {
        selectedLanguage = detail.language;
        localCopy = copy.map(element => element.innerHTML);
        englishCopy = copy.map(element => detail.english(element.dataset.i18n) ?? element.innerHTML);
        englishRound = false;
        slides[current].hidden = true;
        current = 0;
        renderRound();
        slides[current].hidden = false;
        schedule();
    });
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
    }, { threshold: 0.5 }).observe(hero);
    schedule();
})();
