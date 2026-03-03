document.addEventListener('DOMContentLoaded', () => {
    // Hero Carousel Logic
    const carouselTrack = document.getElementById('carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    const prevBtn = document.getElementById('prev-slide');
    const nextBtn = document.getElementById('next-slide');

    const realSlidesCount = document.querySelectorAll('.carousel-slide:not([data-index^="clone"])').length;
    let currentSlide = 1; // Start at the first real slide because slide 0 is a clone
    const SLIDE_INTERVAL = 3000;
    let slideInterval;
    let isTransitioning = false;

    // Initialize position
    if (carouselTrack) {
        carouselTrack.style.transition = 'none';
        carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    function showSlide(index, animate = true) {
        if (!carouselTrack || slides.length === 0) return;
        if (isTransitioning && animate) return;

        isTransitioning = animate;

        if (animate) {
            carouselTrack.style.transition = 'transform 0.7s ease-in-out';
        } else {
            carouselTrack.style.transition = 'none';
        }

        carouselTrack.style.transform = `translateX(-${index * 100}%)`;
        currentSlide = index;

        // Update dots - offset by 1 because of clone at start
        const dotIndex = (index - 1 + realSlidesCount) % realSlidesCount;
        dots.forEach((d, i) => {
            if (i === dotIndex) {
                d.classList.add('w-8', 'bg-primary');
                d.classList.remove('w-2', 'bg-muted-foreground/40');
            } else {
                d.classList.remove('w-8', 'bg-primary');
                d.classList.add('w-2', 'bg-muted-foreground/40');
            }
        });

        if (animate) {
            // Wait for transition to end
            setTimeout(() => {
                isTransitioning = false;
                checkWrap();
            }, 700);
        } else {
            // Immediate transition, usually for jumps
            checkWrap();
        }
    }

    function checkWrap() {
        if (currentSlide === 0) {
            // At clone of last slide -> jump to real last slide
            showSlide(realSlidesCount, false);
        } else if (currentSlide === realSlidesCount + 1) {
            // At clone of first slide -> jump to real first slide
            showSlide(1, false);
        }
    }

    function resetInterval() {
        if (slideInterval) clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, SLIDE_INTERVAL);
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    if (slides.length > 0) {
        resetInterval();

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                resetInterval();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                resetInterval();
            });
        }

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                showSlide(i + 1); // +1 because index 0 is a clone
                resetInterval();
            });
        });
    }

    // Filtering Logic
    const searchInput = document.getElementById('search-input');
    const categoryBtns = document.querySelectorAll('.category-btn');
    const toolCards = document.querySelectorAll('.tool-card');
    const noResults = document.getElementById('no-results');
    const categoryTitle = document.getElementById('category-title');
    const toolsCount = document.getElementById('tools-count');

    let currentCategory = 'all';
    let currentSearch = '';

    function filterTools() {
        let visibleCount = 0;
        const query = currentSearch.toLowerCase().trim();

        toolCards.forEach(card => {
            const categories = JSON.parse(card.getAttribute('data-categories'));
            const name = card.getAttribute('data-name');
            const description = card.getAttribute('data-description');

            const matchesCategory = currentCategory === 'all' || categories.includes(currentCategory);
            const matchesSearch = !query ||
                name.includes(query) ||
                description.includes(query) ||
                categories.some(c => c.toLowerCase().includes(query));

            if (matchesCategory && matchesSearch) {
                card.classList.remove('hidden');
                visibleCount++;
            } else {
                card.classList.add('hidden');
            }
        });

        noResults.classList.toggle('hidden', visibleCount > 0);
        toolsCount.textContent = `(${visibleCount} tools)`;
    }

    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        filterTools();
    });

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => {
                b.classList.remove('bg-primary', 'text-primary-foreground', 'border-primary');
                b.classList.add('text-muted-foreground');
            });
            btn.classList.add('bg-primary', 'text-primary-foreground', 'border-primary');
            btn.classList.remove('text-muted-foreground');

            currentCategory = btn.getAttribute('data-category');
            categoryTitle.textContent = currentCategory === 'all' ? 'All Tools' : currentCategory;
            filterTools();
        });
    });

    // Scroll Reveal Logic
    const revealElements = document.querySelectorAll('.tool-card, #tools, #categories');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => {
        el.classList.add('reveal-hidden');
        revealObserver.observe(el);
    });

    // Enhanced Spotlight Logic
    document.addEventListener('mousemove', (e) => {
        const body = document.body;
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        body.style.setProperty('--spotlight-x', `${x}%`);
        body.style.setProperty('--spotlight-y', `${y}%`);
    });
});
