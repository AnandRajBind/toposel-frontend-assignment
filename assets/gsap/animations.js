/*
  Toposel Premium GSAP Motion System
  - Hero fade and product entrance
  - Scroll-triggered reveals
  - Premium text animation
  - Button hover micro-interactions
  - Smooth easing and motion restraint
  - Cleanup-friendly and performance-conscious
*/

(() => {
  const CONFIG = {
    selectors: {
      hero: '.hero',
      heroEyebrow: '.hero__eyebrow',
      heroTitle: '.hero__title',
      heroDescription: '.hero__description',
      heroActions: '.hero__actions',
      heroMedia: '.hero__media',
      heroProductStage: '.hero__product-stage',
      sectionHeadings: '.section-heading__title, .cta__title',
      sectionEyebrows: '.section-heading__eyebrow, .cta__eyebrow',
      revealItems: '.benefit-card, .ingredient-card, .testimonial-card, .product-story__aside, .experience__stage',
      buttons: '.button, .site-header__cta, .site-footer__link',
      immersiveStage: '.experience__stage',
      productCards: '.benefit-card, .ingredient-card',
      textBlocks: '.hero__description, .product-story__text, .cta__text, .testimonial-card__quote, .section-heading__description',
    },
    motion: {
      duration: {
        fast: 0.45,
        base: 0.7,
        slow: 1.05,
      },
      distance: {
        sm: 14,
        md: 24,
        lg: 42,
      },
      stagger: 0.08,
      hoverScale: 1.02,
      tapScale: 0.985,
      revealStart: 'top 84%',
      revealEase: 'power3.out',
      heroEase: 'power4.out',
      productEase: 'expo.out',
      buttonEase: 'power2.out',
    },
    thresholds: {
      lazy: 0.12,
      loadMargin: '220px 0px',
    },
  };

  const runtime = {
    gsap: null,
    ScrollTrigger: null,
    instance: null,
    observers: [],
    listeners: [],
    context: null,
    reducedMotionQuery: null,
    reducedMotionHandler: null,
  };

  function getGlobalGSAP() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger || (gsap && gsap.ScrollTrigger);

    if (!gsap) {
      return null;
    }

    if (ScrollTrigger && typeof gsap.registerPlugin === 'function') {
      gsap.registerPlugin(ScrollTrigger);
    }

    return {
      gsap,
      ScrollTrigger,
    };
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setInitialStates(gsap, root) {
    const hero = root.querySelector(CONFIG.selectors.hero);
    const heroTitle = root.querySelector(CONFIG.selectors.heroTitle);
    const heroEyebrow = root.querySelector(CONFIG.selectors.heroEyebrow);
    const heroDescription = root.querySelector(CONFIG.selectors.heroDescription);
    const heroActions = root.querySelector(CONFIG.selectors.heroActions);
    const heroMedia = root.querySelector(CONFIG.selectors.heroMedia);
    const productStage = root.querySelector(CONFIG.selectors.heroProductStage);

    gsap.set([heroEyebrow, heroTitle, heroDescription, heroActions], {
      autoAlpha: 0,
      y: CONFIG.motion.distance.sm,
    });

    gsap.set(heroMedia, {
      autoAlpha: 0,
      y: CONFIG.motion.distance.lg,
      scale: 0.96,
    });

    if (productStage) {
      gsap.set(productStage, {
        rotateX: 10,
        rotateY: -8,
        scale: 0.94,
        transformPerspective: 1200,
      });
    }

    const revealItems = root.querySelectorAll(CONFIG.selectors.revealItems);
    gsap.set(revealItems, {
      autoAlpha: 0,
      y: CONFIG.motion.distance.md,
    });
  }

  function splitWordsForAnimation(gsap, element) {
    if (!element || element.dataset.gsapSplit === 'true') {
      return null;
    }

    const text = element.textContent || '';
    const trimmed = text.trim();

    if (!trimmed) {
      return null;
    }

    const words = trimmed.split(/\s+/);
    const label = trimmed;

    element.setAttribute('aria-label', label);
    element.dataset.gsapSplit = 'true';
    element.innerHTML = words
      .map((word) => {
        return `<span class="gsap-word"><span class="gsap-word__inner">${escapeHtml(word)}</span></span>`;
      })
      .join(' ');

    const wordElements = Array.from(element.querySelectorAll('.gsap-word'));
    gsap.set(wordElements, {
      display: 'inline-block',
      overflow: 'hidden',
      verticalAlign: 'bottom',
    });

    gsap.set(element.querySelectorAll('.gsap-word__inner'), {
      display: 'inline-block',
      yPercent: 110,
      willChange: 'transform',
    });

    return wordElements;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function animateTextBlocks(gsap, root) {
    const textBlocks = root.querySelectorAll(CONFIG.selectors.sectionHeadings);
    textBlocks.forEach((element) => {
      const words = splitWordsForAnimation(gsap, element);
      if (!words) {
        return;
      }

      const inner = element.querySelectorAll('.gsap-word__inner');
      gsap.fromTo(
        inner,
        {
          yPercent: 110,
          autoAlpha: 0,
        },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: CONFIG.motion.duration.slow,
          ease: CONFIG.motion.heroEase,
          stagger: 0.03,
          delay: 0.02,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: element,
            start: CONFIG.motion.revealStart,
            once: true,
          },
        },
      );
    });
  }

  function animateHero(gsap, root) {
    const timeline = gsap.timeline({
      defaults: {
        ease: CONFIG.motion.heroEase,
      },
    });

    const heroEyebrow = root.querySelector(CONFIG.selectors.heroEyebrow);
    const heroTitle = root.querySelector(CONFIG.selectors.heroTitle);
    const heroDescription = root.querySelector(CONFIG.selectors.heroDescription);
    const heroActions = root.querySelector(CONFIG.selectors.heroActions);
    const heroMedia = root.querySelector(CONFIG.selectors.heroMedia);
    const productStage = root.querySelector(CONFIG.selectors.heroProductStage);

    if (heroTitle) {
      splitWordsForAnimation(gsap, heroTitle);
    }

    timeline
      .to(heroEyebrow, {
        autoAlpha: 1,
        y: 0,
        duration: CONFIG.motion.duration.fast,
      })
      .fromTo(
        heroTitle,
        {
          autoAlpha: 0,
          y: CONFIG.motion.distance.md,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: CONFIG.motion.duration.slow,
        },
        '-=0.1',
      )
      .to(heroDescription, {
        autoAlpha: 1,
        y: 0,
        duration: CONFIG.motion.duration.base,
      }, '-=0.45')
      .fromTo(
        heroActions,
        {
          autoAlpha: 0,
          y: CONFIG.motion.distance.sm,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: CONFIG.motion.duration.base,
        },
        '-=0.3',
      )
      .to(heroMedia, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: CONFIG.motion.duration.slow,
      }, '-=0.8');

    if (productStage) {
      timeline.to(productStage, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: CONFIG.motion.duration.slow,
        ease: CONFIG.motion.productEase,
      }, '-=0.8');
    }
  }

  function animateScrollReveals(gsap, root, ScrollTrigger) {
    const revealItems = gsap.utils.toArray(root.querySelectorAll(CONFIG.selectors.revealItems));

    revealItems.forEach((element, index) => {
      const isStage = element.matches(CONFIG.selectors.immersiveStage);
      const isCard = element.matches(CONFIG.selectors.productCards);
      const offset = isStage ? CONFIG.motion.distance.lg : isCard ? CONFIG.motion.distance.md : CONFIG.motion.distance.sm;
      const scale = isStage ? 0.975 : 0.985;

      gsap.fromTo(
        element,
        {
          autoAlpha: 0,
          y: offset,
          scale,
          filter: 'blur(6px)',
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: CONFIG.motion.duration.slow,
          ease: CONFIG.motion.revealEase,
          delay: Math.min(index * 0.03, 0.18),
          scrollTrigger: ScrollTrigger
            ? {
                trigger: element,
                start: CONFIG.motion.revealStart,
                end: 'top 20%',
                once: true,
                invalidateOnRefresh: true,
              }
            : undefined,
        },
      );
    });
  }

  function createButtonMotion(gsap, element) {
    if (element.dataset.gsapBound === 'true') {
      return;
    }

    element.dataset.gsapBound = 'true';

    const enter = () => {
      gsap.to(element, {
        scale: CONFIG.motion.hoverScale,
        y: -1,
        duration: CONFIG.motion.duration.fast,
        ease: CONFIG.motion.buttonEase,
        overwrite: 'auto',
      });
    };

    const leave = () => {
      gsap.to(element, {
        scale: 1,
        y: 0,
        duration: CONFIG.motion.duration.fast,
        ease: CONFIG.motion.buttonEase,
        overwrite: 'auto',
      });
    };

    const press = () => {
      gsap.to(element, {
        scale: CONFIG.motion.tapScale,
        duration: 0.12,
        overwrite: 'auto',
      });
    };

    const release = () => {
      gsap.to(element, {
        scale: CONFIG.motion.hoverScale,
        duration: 0.16,
        overwrite: 'auto',
      });
    };

    element.addEventListener('mouseenter', enter);
    element.addEventListener('mouseleave', leave);
    element.addEventListener('focus', enter);
    element.addEventListener('blur', leave);
    element.addEventListener('pointerdown', press);
    element.addEventListener('pointerup', release);
    element.addEventListener('pointercancel', leave);
    element.addEventListener('pointerleave', leave);

    runtime.listeners.push({ element, enter, leave, press, release });
  }

  function bindButtonMicroInteractions(gsap, root) {
    const buttons = root.querySelectorAll(CONFIG.selectors.buttons);
    buttons.forEach((button) => createButtonMotion(gsap, button));
  }

  function setupImmersiveParallax(gsap, root) {
    const productStage = root.querySelector(CONFIG.selectors.heroProductStage);
    const immersiveStage = root.querySelector(CONFIG.selectors.immersiveStage);

    if (productStage) {
      gsap.to(productStage, {
        y: -8,
        rotationZ: 0.5,
        duration: 5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }

    if (immersiveStage) {
      gsap.to(immersiveStage, {
        boxShadow: '0 24px 54px rgba(13, 22, 35, 0.16)',
        duration: 4,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }
  }

  function createMotionObserver(gsap, root) {
    if (typeof IntersectionObserver === 'undefined') {
      return null;
    }

    const main = root.querySelector('.site-main') || root.body || root.documentElement;
    const observer = new IntersectionObserver(
      (entries, io) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting) {
          return;
        }

        io.disconnect();
        initializeAnimations(gsap, root);
      },
      {
        threshold: CONFIG.thresholds.lazy,
        rootMargin: CONFIG.thresholds.loadMargin,
      },
    );

    observer.observe(main);
    return observer;
  }

  function initializeAnimations(gsap, root) {
    if (runtime.instance) {
      return runtime.instance;
    }

    const ScrollTrigger = runtime.ScrollTrigger || gsap.ScrollTrigger || window.ScrollTrigger;
    runtime.gsap = gsap;
    runtime.ScrollTrigger = ScrollTrigger || null;

    runtime.context = typeof gsap.context === 'function'
      ? gsap.context(() => {
          if (prefersReducedMotion()) {
            gsap.set(
              [
                root.querySelector(CONFIG.selectors.heroEyebrow),
                root.querySelector(CONFIG.selectors.heroTitle),
                root.querySelector(CONFIG.selectors.heroDescription),
                root.querySelector(CONFIG.selectors.heroActions),
                root.querySelector(CONFIG.selectors.heroMedia),
                ...Array.from(root.querySelectorAll(CONFIG.selectors.revealItems)),
              ].filter(Boolean),
              { clearProps: 'all', autoAlpha: 1, y: 0, scale: 1, filter: 'none' },
            );

            return;
          }

          setInitialStates(gsap, root);
          animateHero(gsap, root);
          animateScrollReveals(gsap, root, ScrollTrigger);
          animateTextBlocks(gsap, root);
          bindButtonMicroInteractions(gsap, root);
          setupImmersiveParallax(gsap, root);
        }, root)
      : null;

    const resizeRefresh = () => {
      if (runtime.ScrollTrigger && typeof runtime.ScrollTrigger.refresh === 'function') {
        runtime.ScrollTrigger.refresh();
      }
    };

    window.addEventListener('resize', resizeRefresh, { passive: true });
    runtime.listeners.push({ element: window, resizeRefresh });

    runtime.instance = {
      destroy: destroyAnimations,
      refresh: resizeRefresh,
    };

    return runtime.instance;
  }

  function destroyAnimations() {
    runtime.listeners.forEach((entry) => {
      if (entry.element === window) {
        window.removeEventListener('resize', entry.resizeRefresh);
        return;
      }

      entry.element.removeEventListener('mouseenter', entry.enter);
      entry.element.removeEventListener('mouseleave', entry.leave);
      entry.element.removeEventListener('focus', entry.enter);
      entry.element.removeEventListener('blur', entry.leave);
      entry.element.removeEventListener('pointerdown', entry.press);
      entry.element.removeEventListener('pointerup', entry.release);
      entry.element.removeEventListener('pointercancel', entry.leave);
      entry.element.removeEventListener('pointerleave', entry.leave);
    });

    runtime.listeners = [];

    runtime.observers.forEach((observer) => observer.disconnect());
    runtime.observers = [];

    if (runtime.context) {
      runtime.context.revert();
      runtime.context = null;
    }

    if (runtime.ScrollTrigger && typeof runtime.ScrollTrigger.refresh === 'function') {
      runtime.ScrollTrigger.refresh();
    }

    runtime.instance = null;
  }

  function boot() {
    const deps = getGlobalGSAP();

    if (!deps) {
      console.warn('[Toposel] GSAP is not available. Load gsap and ScrollTrigger before animations.js.');
      return;
    }

    const { gsap, ScrollTrigger } = deps;
    runtime.gsap = gsap;
    runtime.ScrollTrigger = ScrollTrigger;

    const root = document;

    if (prefersReducedMotion()) {
      initializeAnimations(gsap, root);
      return;
    }

    const observer = createMotionObserver(gsap, root);
    if (observer) {
      runtime.observers.push(observer);
      return;
    }

    initializeAnimations(gsap, root);
  }

  function handleReducedMotionChange() {
    const deps = runtime.gsap || getGlobalGSAP();
    if (!deps) {
      return;
    }

    destroyAnimations();
    initializeAnimations(deps.gsap, document);
  }

  function bindReducedMotionListener() {
    if (typeof window.matchMedia !== 'function') {
      return;
    }

    runtime.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    runtime.reducedMotionHandler = handleReducedMotionChange;

    if (typeof runtime.reducedMotionQuery.addEventListener === 'function') {
      runtime.reducedMotionQuery.addEventListener('change', runtime.reducedMotionHandler);
      return;
    }

    if (typeof runtime.reducedMotionQuery.addListener === 'function') {
      runtime.reducedMotionQuery.addListener(runtime.reducedMotionHandler);
    }
  }

  function exposePublicAPI() {
    window.ToposelMotion = {
      init: () => {
        const deps = runtime.gsap || getGlobalGSAP();
        if (!deps) {
          return null;
        }
        return initializeAnimations(deps.gsap, document);
      },
      refresh: () => {
        if (runtime.instance && typeof runtime.instance.refresh === 'function') {
          runtime.instance.refresh();
        }
      },
      destroy: () => {
        destroyAnimations();
      },
    };
  }

  function onReady() {
    bindReducedMotionListener();
    exposePublicAPI();
    boot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady, { once: true });
  } else {
    onReady();
  }
})();
