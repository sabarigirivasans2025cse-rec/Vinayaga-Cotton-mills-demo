document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section[id]');
    const backToTopBtn = document.getElementById('back-to-top');

    // Navbar scroll styling, active link highlight, and back-to-top visibility
    const handleScroll = () => {
        const scrollY = window.scrollY;
        if (scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle('visible', scrollY > 520);
        }

        // Active nav link highlighting
        let currentId = 'home';
        sections.forEach(section => {
            const top = section.offsetTop - 130;
            if (scrollY >= top) {
                currentId = section.getAttribute('id');
            }
        });

        navLinksItems.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#') && !link.classList.contains('btn')) {
                link.classList.toggle('active-link', href === `#${currentId}`);
            }
        });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Mobile Menu Toggle
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', String(isOpen));
            const icon = hamburger.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars', !isOpen);
                icon.classList.toggle('fa-times', isOpen);
            }
        });

        navLinksItems.forEach(item => {
            item.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                const icon = hamburger.querySelector('i');
                if (icon) {
                    icon.classList.add('fa-bars');
                    icon.classList.remove('fa-times');
                }
            });
        });
    }

    // Back to top button
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Scroll Reveal Animations
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-bottom');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        revealElements.forEach(el => el.classList.add('active'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.06,
            rootMargin: '0px 0px 20px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));

        // Immediately reveal any element already passed during fast/anchor scrolling
        const revealPassed = () => {
            revealElements.forEach(el => {
                if (!el.classList.contains('active') && el.getBoundingClientRect().top < window.innerHeight * 0.96) {
                    el.classList.add('active');
                    revealObserver.unobserve(el);
                }
            });
        };
        window.addEventListener('scroll', revealPassed, { passive: true });
        revealPassed();
    }

    // Animated KPI Counters
    const counterEls = document.querySelectorAll('.stat-number[data-target]');
    const animateCounter = el => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1200;
        const start = performance.now();

        const step = now => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = current.toLocaleString('en-IN') + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    };

    if (counterEls.length > 0) {
        if (prefersReducedMotion) {
            counterEls.forEach(el => {
                const target = parseInt(el.getAttribute('data-target'), 10);
                const suffix = el.getAttribute('data-suffix') || '';
                el.textContent = target.toLocaleString('en-IN') + suffix;
            });
        } else {
            const counterObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            counterEls.forEach(el => counterObserver.observe(el));
        }
    }

    // Subtle, Short Cotton Field -> Bursting Boll Scroll Transition (NO black screen / long pin)
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
        gsap.registerPlugin(ScrollTrigger);

        const mm = gsap.matchMedia();

        // Desktop: quick, silky 480px pinned crossfade with zero empty black space
        mm.add('(min-width: 769px)', () => {
            const heroTl = gsap.timeline({
                scrollTrigger: {
                    trigger: '#home',
                    start: 'top top',
                    end: '+=480',
                    scrub: 0.6,
                    pin: true,
                    anticipatePin: 1
                }
            });

            heroTl
                .to('.hero-progress-bar', { width: '100%', ease: 'none', duration: 1 }, 0)
                .to('.hero-content', { opacity: 0, y: -28, duration: 0.42, ease: 'power2.out' }, 0.04)
                .to('.hero-scroll-indicator', { opacity: 0, duration: 0.25 }, 0)
                .to('#real-plant-closed', { scale: 1.09, duration: 1, ease: 'none' }, 0)
                .to('#real-plant-open', { opacity: 1, scale: 1, duration: 0.65, ease: 'power1.inOut' }, 0.18)
                .fromTo(
                    '#anim-text',
                    { opacity: 0, y: 20 },
                    { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
                    0.46
                );
        });

        // Mobile: light unpinned parallax crossfade so scrolling always feels effortless
        mm.add('(max-width: 768px)', () => {
            gsap.to('#real-plant-open', {
                opacity: 0.65,
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#home',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                }
            });
        });

        // Process Timeline Progress Line
        const timelineProgress = document.querySelector('.timeline-progress');
        if (timelineProgress) {
            gsap.to(timelineProgress, {
                height: '100%',
                ease: 'none',
                scrollTrigger: {
                    trigger: '.process-timeline',
                    start: 'top 72%',
                    end: 'bottom 68%',
                    scrub: 0.5
                }
            });
        }
    }

    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const trigger = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!trigger || !answer) return;

        trigger.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            faqItems.forEach(other => {
                other.classList.remove('open');
                const otherBtn = other.querySelector('.faq-question');
                const otherAns = other.querySelector('.faq-answer');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                if (otherAns) otherAns.style.maxHeight = null;
            });

            if (!isOpen) {
                item.classList.add('open');
                trigger.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = `${answer.scrollHeight}px`;
            }
        });
    });

    // Product "Inquire" buttons pre-fill the quote form dropdown
    const inquireBtns = document.querySelectorAll('[data-inquire-grade]');
    const gradeSelect = document.getElementById('quote-grade');
    inquireBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const grade = btn.getAttribute('data-inquire-grade');
            if (gradeSelect && grade) {
                gradeSelect.value = grade;
            }
        });
    });

    // Contact / Quote Form Handling
    const quoteForm = document.getElementById('quote-form');
    const formSuccess = document.getElementById('form-success');
    const resetFormBtn = document.getElementById('reset-form-btn');

    if (quoteForm && formSuccess) {
        quoteForm.addEventListener('submit', event => {
            event.preventDefault();
            if (!quoteForm.checkValidity()) {
                quoteForm.reportValidity();
                return;
            }

            const submitName = document.getElementById('quote-name').value.trim();
            const successNameEl = document.getElementById('success-name');
            if (successNameEl && submitName) {
                successNameEl.textContent = submitName;
            }

            quoteForm.style.display = 'none';
            formSuccess.classList.add('visible');
            quoteForm.reset();
        });

        if (resetFormBtn) {
            resetFormBtn.addEventListener('click', () => {
                formSuccess.classList.remove('visible');
                quoteForm.style.display = 'block';
            });
        }
    }
});
