const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileMenu.addEventListener("click", (event) => {
        if (event.target.tagName === "A") {
            mobileMenu.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

const header = document.querySelector(".site-header, #mainNav");
const revealItems = document.querySelectorAll(
    ".section-heading, .quick-feature, .feature-card, .color-comparison, .editorial-copy, .benefit-item, .timeline-step, .editorial-item, .implementation-card, .quote-card, .review-form, #frase h2, #features .text-center"
);
const parallaxItems = document.querySelectorAll(
    ".product-image, .bike-stage img, .editorial-image img, .card-image, .masthead img, #features img"
);
const timeline = document.querySelector(".timeline");
const timelineSteps = document.querySelectorAll(".timeline-step");
const colorComparison = document.querySelector(".color-comparison");
const colorBike = document.querySelector("#color-bike");
const swatches = document.querySelectorAll(".swatch");
const editorialCarousel = document.querySelector(".editorial-grid");
const carouselButtons = document.querySelectorAll(".carousel-arrow");

revealItems.forEach((item) => item.classList.add("reveal"));

if (reduceMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    timelineSteps.forEach((step) => step.classList.add("is-active"));
} else {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.16,
            rootMargin: "0px 0px -8% 0px",
        }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
}

function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
}

function updateParallax() {
    if (reduceMotion) return;

    const viewportCenter = window.innerHeight / 2;

    parallaxItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const itemCenter = rect.top + rect.height / 2;
        const offset = Math.max(-18, Math.min(18, (viewportCenter - itemCenter) * 0.035));
        item.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`);
    });
}

function updateTimeline(progress) {
    if (!timeline) return;

    timelineSteps.forEach((step, index) => {
        const threshold = index / timelineSteps.length;
        step.classList.toggle("is-active", progress >= threshold);

        if (index < timelineSteps.length) {
            const segmentStart = index / timelineSteps.length;
            const segmentEnd = (index + 1) / timelineSteps.length;
            const segmentProgress = Math.max(0, Math.min(1, (progress - segmentStart) / (segmentEnd - segmentStart)));
            step.style.setProperty("--step-progress", segmentProgress.toFixed(3));
        }
    });
}

if (timeline) {
    timeline.addEventListener("mousemove", (e) => {
        const rect = timeline.getBoundingClientRect();
        let progress = 0;
        if (window.innerWidth >= 1024) {
            progress = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        } else {
            progress = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        }
        updateTimeline(progress);
    });
    timeline.addEventListener("mouseleave", () => {
        updateTimeline(0);
    });
}

let ticking = false;

function onScroll() {
    if (ticking) return;

    window.requestAnimationFrame(() => {
        updateHeaderState();
        updateParallax();
        ticking = false;
    });

    ticking = true;
}

swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
        swatches.forEach((item) => item.classList.remove("active"));
        swatch.classList.add("active");

        if (colorBike && swatch.dataset.image) {
            colorBike.src = swatch.dataset.image;
            colorBike.alt = swatch.dataset.label || colorBike.alt;
        }

        if (colorComparison && swatch.dataset.color) {
            colorComparison.style.setProperty("--active-color", swatch.dataset.color);
        }

        if (!colorComparison || reduceMotion) return;

        colorComparison.classList.add("is-changing");
        window.setTimeout(() => {
            colorComparison.classList.remove("is-changing");
        }, 600);
    });
});

carouselButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (!editorialCarousel) return;

        const direction = Number(button.dataset.carouselDir || 1);
        const card = editorialCarousel.querySelector(".editorial-item");
        const gap = window.innerWidth <= 1023 ? 12 : 16;
        
        if (window.innerWidth <= 680) {
            const current = editorialCarousel.querySelector(".editorial-item.is-centered");
            if (current) {
                const siblings = Array.from(editorialCarousel.querySelectorAll(".editorial-item"));
                const currentIndex = siblings.indexOf(current);
                const nextIndex = currentIndex + direction;
                if (siblings[nextIndex]) {
                    siblings[nextIndex].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
                }
            }
            return;
        }

        const itemsToScroll = window.innerWidth <= 1023 ? 2 : 3;
        const distance = card ? (card.getBoundingClientRect().width + gap) * itemsToScroll : 340 * itemsToScroll;

        editorialCarousel.scrollBy({
            left: direction * distance,
            behavior: reduceMotion ? "auto" : "smooth",
        });
    });
});

updateHeaderState();
updateParallax();
if (colorComparison) {
    const activeSwatch = document.querySelector(".swatch.active");
    if (activeSwatch?.dataset.color) {
        colorComparison.style.setProperty("--active-color", activeSwatch.dataset.color);
    }
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

const editorialItems = document.querySelectorAll(".editorial-item");
if (editorialCarousel && editorialItems.length > 0) {
    const carouselObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    editorialItems.forEach(item => item.classList.remove("is-centered"));
                    entry.target.classList.add("is-centered");
                }
            });
        },
        {
            root: editorialCarousel,
            threshold: 0.6,
        }
    );
    editorialItems.forEach((item) => carouselObserver.observe(item));
}

/* ==========================================================================
   LIFESTYLE CAROUSEL
   ========================================================================== */
const initLifestyleCarousel = () => {
    const section = document.querySelector(".lifestyle-carousel-section");
    if (!section) return;

    const slides = Array.from(section.querySelectorAll(".lifestyle-slide"));
    const dots = Array.from(section.querySelectorAll(".carousel-dot"));
    if (slides.length === 0) return;

    let currentIndex = 0;
    let timer = null;
    const interval = 5000; // 5 seconds per slide

    const goToSlide = (index) => {
        // Remove active class from all
        slides.forEach(slide => slide.classList.remove("active"));
        dots.forEach(dot => dot.classList.remove("active"));

        // Wrap around logic for infinite loop
        currentIndex = (index + slides.length) % slides.length;

        // Add active class to target
        // Note: CSS handles the transitions and respects prefers-reduced-motion
        slides[currentIndex].classList.add("active");
        if (dots[currentIndex]) {
            dots[currentIndex].classList.add("active");
        }
    };

    const nextSlide = () => {
        goToSlide(currentIndex + 1);
    };

    const startTimer = () => {
        stopTimer();
        timer = setInterval(nextSlide, interval);
    };

    const stopTimer = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    };

    // Controls
    dots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
            goToSlide(index);
            startTimer(); // Restart timer
        });
    });

    // Initialize
    goToSlide(0);
    startTimer();
};

initLifestyleCarousel();
