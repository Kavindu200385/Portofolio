import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let rafCallback: ((time: number) => void) | null = null;

export function initSmoothScroll(): { destroy: () => void } {
  if (lenisInstance) {
    if (rafCallback) gsap.ticker.remove(rafCallback);
    lenisInstance.destroy();
    lenisInstance = null;
    rafCallback = null;
  }

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
  });

  lenis.on("scroll", ScrollTrigger.update);

  const raf = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  rafCallback = raf;

  return {
    destroy: () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (lenisInstance === lenis) {
        lenisInstance = null;
        rafCallback = null;
      }
    },
  };
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}
