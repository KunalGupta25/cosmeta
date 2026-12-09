document.addEventListener('DOMContentLoaded', function () {
    const home = document.querySelector('.cosmos-home');
    if (!home) {
        return;
    }

    const revealItems = document.querySelectorAll('.cosmos-reveal');
    const themeToggle = document.querySelector('.cosmos-theme-toggle');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if ('IntersectionObserver' in window && !reducedMotion.matches) {
        home.classList.add('has-motion');
        const revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.16 });

        revealItems.forEach(function (item) {
            revealObserver.observe(item);
        });
    } else {
        revealItems.forEach(function (item) {
            item.classList.add('is-visible');
        });
    }

    if (home && !reducedMotion.matches) {
        const hero = home.querySelector('.cosmos-hero');
        const orbitScene = home.querySelector('.cosmos-orbit-scene');
        const heroCopy = home.querySelector('.cosmos-hero__copy');
        const progressBar = home.querySelector('.cosmos-progress');
        const stageCounter = home.querySelector('.cosmos-hero__index');
        const constellation = home.querySelector('.cosmos-constellation');
        const ritualVisual = home.querySelector('.cosmos-ritual__visual');
        const stages = [
            hero,
            home.querySelector('#universe'),
            home.querySelector('#chapters'),
            home.querySelector('.cosmos-ritual'),
            home.querySelector('.cosmos-finale')
        ].filter(Boolean);
        let frameRequested = false;

        function updateScrollMotion() {
            frameRequested = false;
            const scrollTop = window.scrollY;
            const heroProgress = Math.min(scrollTop / Math.max(hero.offsetHeight, 1), 1);
            const pageTravel = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);

            progressBar.style.transform = 'scaleX(' + Math.min(scrollTop / pageTravel, 1) + ')';
            hero.style.setProperty('--sky-scroll-y', Math.min(scrollTop * 0.12, 110) + 'px');
            heroCopy.style.setProperty('--copy-scroll-y', -Math.min(scrollTop * 0.16, 105) + 'px');
            heroCopy.style.setProperty('--copy-scroll-opacity', String(1 - heroProgress * 0.68));
            orbitScene.style.setProperty('--scene-scroll-y', Math.min(scrollTop * 0.22, 160) + 'px');
            orbitScene.style.setProperty('--scene-scroll-rotation', heroProgress * 24 + 'deg');
            orbitScene.style.setProperty('--scene-scroll-scale', String(1 - heroProgress * 0.1));

            const readingPosition = scrollTop + window.innerHeight * 0.36;
            const activeStage = stages.reduce(function (activeIndex, stage, index) {
                return stage.getBoundingClientRect().top + scrollTop <= readingPosition ? index : activeIndex;
            }, 0);
            stageCounter.textContent = String(activeStage + 1).padStart(2, '0') + ' / ' +
                String(stages.length).padStart(2, '0');

            if (constellation) {
                const progress = Math.min(Math.max((window.innerHeight - constellation.getBoundingClientRect().top) /
                    (window.innerHeight + constellation.offsetHeight), 0), 1);
                constellation.style.setProperty('--constellation-scroll-rotation', (progress - 0.5) * 32 + 'deg');
            }

            if (ritualVisual) {
                const progress = Math.min(Math.max((window.innerHeight - ritualVisual.getBoundingClientRect().top) /
                    (window.innerHeight + ritualVisual.offsetHeight), 0), 1);
                ritualVisual.style.setProperty('--orbit-scroll-rotation', (progress - 0.5) * 54 + 'deg');
            }
        }

        window.addEventListener('scroll', function () {
            if (!frameRequested) {
                frameRequested = true;
                window.requestAnimationFrame(updateScrollMotion);
            }
        }, { passive: true });

        window.addEventListener('resize', updateScrollMotion);
        updateScrollMotion();

        hero.addEventListener('pointermove', function (event) {
            if (event.pointerType === 'touch') {
                return;
            }

            const bounds = hero.getBoundingClientRect();
            const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
            const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
            orbitScene.style.setProperty('--scene-tilt-x', (horizontal * 8).toFixed(2) + 'deg');
            orbitScene.style.setProperty('--scene-tilt-y', (vertical * -8).toFixed(2) + 'deg');
        });

        hero.addEventListener('pointerleave', function () {
            orbitScene.style.setProperty('--scene-tilt-x', '0deg');
            orbitScene.style.setProperty('--scene-tilt-y', '0deg');
        });

        home.querySelectorAll('.cosmos-chapter-card').forEach(function (card) {
            card.addEventListener('pointermove', function (event) {
                if (event.pointerType === 'touch') {
                    return;
                }

                const bounds = card.getBoundingClientRect();
                const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
                const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
                card.style.setProperty('--card-tilt-x', (horizontal * 7).toFixed(2) + 'deg');
                card.style.setProperty('--card-tilt-y', (vertical * -7).toFixed(2) + 'deg');
            });

            card.addEventListener('pointerleave', function () {
                card.style.setProperty('--card-tilt-x', '0deg');
                card.style.setProperty('--card-tilt-y', '0deg');
            });
        });
    }

    if (themeToggle) {
        const root = document.documentElement;
        const label = themeToggle.querySelector('.cosmos-theme-toggle__label');
        const icon = themeToggle.querySelector('.cosmos-theme-toggle__icon');

        function updateThemeControl() {
            const lightTheme = root.getAttribute('data-theme') === 'light' ||
                (root.getAttribute('data-theme') === 'system' && root.classList.contains('light-mode'));
            themeToggle.setAttribute('aria-pressed', String(lightTheme));
            themeToggle.setAttribute('aria-label', lightTheme ? 'Switch to dark theme' : 'Switch to light theme');
            label.textContent = lightTheme ? 'Dim the page' : 'Light the page';
            icon.textContent = lightTheme ? '☾' : '☼';
        }

        themeToggle.addEventListener('click', function () {
            const lightTheme = root.getAttribute('data-theme') === 'light' ||
                (root.getAttribute('data-theme') === 'system' && root.classList.contains('light-mode'));
            root.setAttribute('data-theme', lightTheme ? 'dark' : 'light');
            root.classList.toggle('light-mode', !lightTheme);
            root.classList.toggle('dark-mode', lightTheme);
            updateThemeControl();
        });

        updateThemeControl();
    }
});
