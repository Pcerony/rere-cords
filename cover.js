(() => {
    const hero = document.getElementById('hero');
    const slides = [...hero.querySelectorAll('[data-cover-slide]')];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let current = 0;
    let timer;

    function show(index) {
        slides[current].hidden = true;
        current = (index + slides.length) % slides.length;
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

    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
    }, { threshold: 0.5 }).observe(hero);
    schedule();
})();
