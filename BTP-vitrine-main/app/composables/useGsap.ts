import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type AnimationTarget = string | Element | Element[] | NodeListOf<Element>;

type HoverTiltOptions = {
  duration?: number;
  ease?: string;
  glareSelector?: string;
  layerSelector?: string;
  moveX?: number;
  moveY?: number;
  rotateX?: number;
  rotateY?: number;
  scale?: number;
};

type MagneticOptions = {
  duration?: number;
  ease?: string;
  scale?: number;
  strength?: number;
};

export const useGsap = () => {
  const { $lenis } = useNuxtApp();
  const animations = new Set<{ kill: () => void }>();
  const cleanups = new Set<() => void>();

  const resolveElements = (target: AnimationTarget) => {
    if (typeof target === "string") {
      return Array.from(document.querySelectorAll(target));
    }

    if (target instanceof Element) {
      return [target];
    }

    return Array.from(target);
  };

  const registerAnimation = <T>(animation: T): T => {
    if (!animation) return animation;

    if (Array.isArray(animation)) {
      animation.forEach((item) => registerAnimation(item));
      return animation;
    }

    const candidate = animation as {
      kill?: () => void;
      scrollTrigger?: { kill?: () => void };
    };

    if (typeof candidate.kill === "function") {
      animations.add(candidate as { kill: () => void });
    }

    if (
      candidate.scrollTrigger &&
      typeof candidate.scrollTrigger.kill === "function"
    ) {
      animations.add(candidate.scrollTrigger as { kill: () => void });
    }

    return animation;
  };

  const registerCleanup = <T extends (() => void) | void>(cleanup: T) => {
    if (typeof cleanup === "function") {
      cleanups.add(cleanup);
    }

    return cleanup;
  };

  const clearAnimations = () => {
    animations.forEach((animation) => animation.kill());
    animations.clear();

    cleanups.forEach((cleanup) => cleanup());
    cleanups.clear();
  };

  if (getCurrentScope()) {
    onScopeDispose(clearAnimations);
  }

  const fadeInUp = (
    target: string | Element | Element[],
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      gsap.from(target, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        ...options,
      }),
    );
  };

  const staggerReveal = (
    target: string | Element | Element[],
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      gsap.from(target, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        ...options,
      }),
    );
  };

  const scrollReveal = (
    target: string | Element,
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      gsap.from(target, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: target as Element,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        ...options,
      }),
    );
  };

  const scrollRevealBatch = (
    target: string | Element | Element[],
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      ScrollTrigger.batch(target, {
        start: "top 85%",
        once: true,
        onEnter: (batch) => {
          registerAnimation(
            gsap.fromTo(
              batch,
              { y: 40, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                stagger: 0.15,
                ease: "power3.out",
                ...options,
              },
            ),
          );
        },
      }),
    );
  };

  const slideIn = (
    target: string | Element | Element[],
    direction: "left" | "right" | "top" | "bottom" = "left",
    options: gsap.TweenVars = {},
  ) => {
    const values = {
      left: { x: -100, y: 0 },
      right: { x: 100, y: 0 },
      top: { x: 0, y: -80 },
      bottom: { x: 0, y: 80 },
    };

    return registerAnimation(
      gsap.from(target, {
        x: values[direction].x,
        y: values[direction].y,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        ...options,
      }),
    );
  };

  const scaleReveal = (
    target: string | Element | Element[],
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      gsap.from(target, {
        scale: 0.95,
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        ...options,
      }),
    );
  };

  const pinSection = (
    target: string | Element,
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      gsap.to(target, {
        scrollTrigger: {
          trigger: target as Element,
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: true,
        },
        ...options,
      }),
    );
  };

  const parallax = (
    target: string | Element,
    speed = 0.5,
    options: gsap.TweenVars = {},
  ) => {
    return registerAnimation(
      gsap.to(target, {
        yPercent: -50 * speed,
        ease: "none",
        scrollTrigger: {
          trigger: target as Element,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
        ...options,
      }),
    );
  };

  const textReveal = (
    target: string | Element,
    options: gsap.TweenVars = {},
  ) => {
    const el =
      typeof target === "string" ? document.querySelector(target) : target;

    if (!el) return;

    const element = el as HTMLElement;
    const originalText = element.innerText.trim();

    if (!originalText || element.dataset.textRevealReady === "true") return;

    const words = originalText.split(/\s+/);
    element.dataset.textRevealReady = "true";
    element.innerHTML = words
      .map(
        (word) =>
          `<span class="word-wrap"><span class="word">${word}</span></span>`,
      )
      .join(" ");

    const wordNodes = element.querySelectorAll(".word");
    const wordWrapNodes = element.querySelectorAll(".word-wrap");

    gsap.set(wordWrapNodes, {
      display: "inline-block",
      overflow: "hidden",
      verticalAlign: "top",
    });

    gsap.set(wordNodes, {
      display: "inline-block",
      willChange: "transform, opacity",
    });

    return registerAnimation(
      gsap.from(wordNodes, {
        y: "100%",
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: "power3.out",
        immediateRender: false,
        clearProps: "transform,opacity,willChange",
        scrollTrigger: {
          trigger: element,
          start: "top 85%",
          toggleActions: "play none none none",
          once: true,
        },
        ...options,
      }),
    );
  };

  const countUp = (
    target: string | Element,
    endValue: number,
    options: gsap.TweenVars = {},
  ) => {
    const obj = { value: 0 };
    const el =
      typeof target === "string" ? document.querySelector(target) : target;

    return registerAnimation(
      gsap.to(obj, {
        value: endValue,
        duration: 2,
        ease: "power2.out",
        onUpdate: () => {
          if (el) {
            (el as HTMLElement).textContent = Math.round(obj.value).toString();
          }
        },
        scrollTrigger: {
          trigger: el as Element,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        ...options,
      }),
    );
  };

  const floating = (target: AnimationTarget, options: gsap.TweenVars = {}) => {
    const elements = resolveElements(target);

    return elements.map((element, index) =>
      registerAnimation(
        gsap.to(element, {
          y: options.y ?? gsap.utils.random(-18, -8),
          x: options.x ?? gsap.utils.random(-10, 10),
          rotation: options.rotation ?? gsap.utils.random(-5, 5),
          duration: options.duration ?? gsap.utils.random(2.8, 4.4),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: options.delay ?? index * 0.12,
          ...options,
        }),
      ),
    );
  };

  const hoverTilt = (
    target: AnimationTarget,
    options: HoverTiltOptions = {},
  ) => {
    const elements = resolveElements(target);

    if (!elements.length) return [];

    const {
      duration = 0.45,
      ease = "power3.out",
      glareSelector = "[data-tilt-glare]",
      layerSelector = "[data-tilt-layer]",
      moveX = 12,
      moveY = 8,
      rotateX = 9,
      rotateY = 11,
      scale = 1.025,
    } = options;

    const detachListeners = elements.map((element) => {
      const layers = element.querySelectorAll<HTMLElement>(layerSelector);
      const glare = element.querySelector<HTMLElement>(glareSelector);

      gsap.set(element, {
        transformPerspective: 1200,
        transformStyle: "preserve-3d",
        willChange: "transform",
      });

      if (glare) {
        gsap.set(glare, { opacity: 0 });
      }

      const handleMove = (event: Event) => {
        const mouseEvent = event as MouseEvent;
        const bounds = element.getBoundingClientRect();
        const offsetX = (mouseEvent.clientX - bounds.left) / bounds.width - 0.5;
        const offsetY = (mouseEvent.clientY - bounds.top) / bounds.height - 0.5;

        gsap.to(element, {
          rotationY: offsetX * rotateY * 2,
          rotationX: offsetY * rotateX * -2,
          x: offsetX * moveX,
          y: offsetY * moveY,
          scale,
          duration,
          ease,
          overwrite: true,
        });

        if (layers.length) {
          gsap.to(layers, {
            x: offsetX * moveX * -0.85,
            y: offsetY * moveY * -0.85,
            rotationY: offsetX * 8,
            rotationX: offsetY * -8,
            duration,
            ease,
            stagger: 0.02,
            overwrite: true,
          });
        }

        if (glare) {
          gsap.to(glare, {
            opacity: 1,
            xPercent: offsetX * 38,
            yPercent: offsetY * 38,
            duration: 0.28,
            overwrite: true,
          });
        }
      };

      const handleLeave = () => {
        gsap.to(element, {
          rotationX: 0,
          rotationY: 0,
          x: 0,
          y: 0,
          scale: 1,
          duration,
          ease,
          overwrite: true,
        });

        if (layers.length) {
          gsap.to(layers, {
            x: 0,
            y: 0,
            rotationX: 0,
            rotationY: 0,
            duration,
            ease,
            stagger: 0.02,
            overwrite: true,
          });
        }

        if (glare) {
          gsap.to(glare, {
            opacity: 0,
            xPercent: 0,
            yPercent: 0,
            duration: 0.28,
            overwrite: true,
          });
        }
      };

      element.addEventListener("mousemove", handleMove);
      element.addEventListener("mouseleave", handleLeave);
      element.addEventListener("touchend", handleLeave);

      return () => {
        element.removeEventListener("mousemove", handleMove);
        element.removeEventListener("mouseleave", handleLeave);
        element.removeEventListener("touchend", handleLeave);
        handleLeave();
      };
    });

    registerCleanup(() => {
      detachListeners.forEach((detach) => detach());
    });

    return detachListeners;
  };

  const magnetic = (target: AnimationTarget, options: MagneticOptions = {}) => {
    const elements = resolveElements(target);

    if (!elements.length) return [];

    const {
      duration = 0.35,
      ease = "power3.out",
      scale = 1.03,
      strength = 0.14,
    } = options;

    const detachListeners = elements.map((element) => {
      const handleMove = (event: Event) => {
        const mouseEvent = event as MouseEvent;
        const bounds = element.getBoundingClientRect();
        const offsetX = mouseEvent.clientX - (bounds.left + bounds.width / 2);
        const offsetY = mouseEvent.clientY - (bounds.top + bounds.height / 2);

        gsap.to(element, {
          x: offsetX * strength,
          y: offsetY * strength,
          scale,
          duration,
          ease,
          overwrite: true,
        });
      };

      const handleLeave = () => {
        gsap.to(element, {
          x: 0,
          y: 0,
          scale: 1,
          duration: duration + 0.1,
          ease,
          overwrite: true,
        });
      };

      element.addEventListener("mousemove", handleMove);
      element.addEventListener("mouseleave", handleLeave);
      element.addEventListener("touchend", handleLeave);

      return () => {
        element.removeEventListener("mousemove", handleMove);
        element.removeEventListener("mouseleave", handleLeave);
        element.removeEventListener("touchend", handleLeave);
        handleLeave();
      };
    });

    registerCleanup(() => {
      detachListeners.forEach((detach) => detach());
    });

    return detachListeners;
  };

  const scrollTo = (target: string | number) => {
    $lenis?.scrollTo(target, { duration: 1.5 });
  };

  return {
    gsap,
    ScrollTrigger,
    track: registerAnimation,
    fadeInUp,
    staggerReveal,
    scrollReveal,
    scrollRevealBatch,
    slideIn,
    scaleReveal,
    pinSection,
    parallax,
    textReveal,
    countUp,
    floating,
    hoverTilt,
    magnetic,
    scrollTo,
    clearAnimations,
  };
};
