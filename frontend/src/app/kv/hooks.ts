import { useEffect, useState, type RefObject } from "react";

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const hasFinePointer = () => window.matchMedia("(hover:hover) and (pointer:fine)").matches;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const REVEAL: IntersectionObserverInit = { threshold: 0.12, rootMargin: "0px 0px -5% 0px" };

/** Adds `in` to every .rv / .rv2 as it enters the screen, including ones rendered after data loads. */
export function useReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }, REVEAL);
    const observe = (scope: Element) => {
      if (scope.matches(".rv,.rv2")) io.observe(scope);
      scope.querySelectorAll(".rv,.rv2").forEach((el) => io.observe(el));
    };
    observe(root);
    const added = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && observe(n));
    });
    added.observe(root, { childList: true, subtree: true });
    return () => {
      added.disconnect();
      io.disconnect();
    };
  }, [rootRef]);
}

/** Counts from 0 to `to` the first time the element is seen. */
export function useCountUp(ref: RefObject<HTMLElement | null>, to: number): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? to : 0));
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setValue(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const k = clamp((now - start) / 1500, 0, 1);
        setValue(Math.round(to * (1 - Math.pow(1 - k, 4))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, REVEAL);
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, to]);
  return value;
}

function tryPlay(video: HTMLVideoElement) {
  video.muted = true;
  video.play().catch(() => {
    /* autoplay refused: retried on the next gesture */
  });
}

/**
 * One rAF loop for every scroll- and mouse-linked effect, ported from the static design.
 * Elements are looked up by class through live collections, so sections may mount at any time.
 */
export function useScrollLoop(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const still = prefersReducedMotion();
    const fine = hasFinePointer() && !still;

    const live = (cls: string) => root.getElementsByClassName(cls) as HTMLCollectionOf<HTMLElement>;
    const navs = live("nav");
    const bars = live("bar");
    const glows = live("glow");
    const heroes = live("hv");
    const copies = live("hcopy");
    const portraits = live("pic");
    const cards = live("pc");
    const shots = live("shot");
    const paragraphs = live("hl");
    const timelines = live("tl");
    const sections = live("sec");
    const menus = live("links");
    const litWords = new WeakMap<Element, number>();

    let vh = window.innerHeight;
    let wide = window.innerWidth > 1000;
    let smoothY = window.scrollY;
    let gx = 0;
    let gy = 0;
    let targetX = 0;
    let targetY = 0;
    let lastPlayTry = 0;
    let raf = 0;

    const onResize = () => {
      vh = window.innerHeight;
      wide = window.innerWidth > 1000;
    };
    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (fine && glows[0]) glows[0].style.opacity = "1";
    };
    const heroVideo = () => heroes[0]?.querySelector("video") ?? null;
    const onGesture = () => {
      const video = heroVideo();
      if (video?.paused && window.scrollY < vh) tryPlay(video);
    };

    const hero = (now: number) => {
      const hv = heroes[0];
      if (!hv) return;
      const hp = clamp(smoothY / vh, 0, 1.2);
      if (!still) {
        hv.style.transform = `translate3d(0,${(smoothY * 0.22).toFixed(1)}px,0) scale(${(1 + hp * 0.06).toFixed(4)})`;
        hv.style.opacity = clamp(1 - hp * 0.9, 0, 1).toFixed(3);
        const copy = copies[0];
        if (copy) {
          copy.style.transform = `translate3d(0,${(-smoothY * 0.12).toFixed(1)}px,0)`;
          copy.style.opacity = clamp(1 - hp * 1.3, 0, 1).toFixed(3);
        }
      }
      const video = heroVideo();
      if (!video) return;
      const want = hp < 1.05 && !document.hidden;
      if (want && video.paused && now - lastPlayTry > 1000) {
        lastPlayTry = now;
        tryPlay(video);
      } else if (!want && !video.paused) {
        video.pause();
      }
    };

    /** Shifts the image inside its frame according to the frame's distance from mid-screen. */
    const drift = (frames: HTMLCollectionOf<HTMLElement>, factor: number) => {
      for (const el of frames) {
        const img = el.querySelector("img");
        if (!img) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) continue;
        img.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * factor).toFixed(1)}px,0)`;
      }
    };

    const stackedCards = () => {
      for (let i = 0; i < cards.length; i++) {
        const inner = cards[i].firstElementChild as HTMLElement | null;
        if (!inner) continue;
        const next = cards[i + 1];
        if (!wide || !next) {
          inner.style.transform = "";
          inner.style.filter = "";
          continue;
        }
        const top = 88 + i * 16;
        const p = clamp((vh * 0.9 - next.getBoundingClientRect().top) / (vh * 0.9 - top - 40), 0, 1);
        inner.style.transform = `scale(${(1 - p * 0.055).toFixed(4)})`;
        inner.style.filter = `brightness(${(1 - p * 0.4).toFixed(3)})`;
      }
    };

    const highlightWords = () => {
      for (const el of paragraphs) {
        const words = el.children;
        const r = el.getBoundingClientRect();
        const p = still ? 1 : clamp((vh * 0.88 - r.top) / (vh * 0.42 + r.height * 0.5), 0, 1);
        const lit = Math.round(p * words.length);
        if (litWords.get(el) === lit) continue;
        litWords.set(el, lit);
        for (let i = 0; i < words.length; i++) words[i].classList.toggle("l", i < lit);
      }
    };

    const activeLink = () => {
      let active = "";
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (s.id && r.top < vh * 0.4 && r.bottom > vh * 0.4) active = s.id;
      }
      const links = menus[0]?.children ?? [];
      for (const a of links) {
        a.classList.toggle("on", !!active && !!a.getAttribute("href")?.endsWith(`#${active}`));
      }
    };

    const frame = (now: number) => {
      const y = window.scrollY;
      smoothY = still ? y : lerp(smoothY, y, 0.12);
      const max = Math.max(document.documentElement.scrollHeight - vh, 1);
      if (bars[0]) bars[0].style.transform = `scaleX(${(y / max).toFixed(4)})`;
      navs[0]?.classList.toggle("solid", y > 30);

      hero(now);
      if (!still) {
        drift(portraits, -0.05);
        drift(shots, -0.035);
        stackedCards();
      }
      highlightWords();
      for (const tl of timelines) {
        const r = tl.getBoundingClientRect();
        tl.style.setProperty("--tp", clamp((vh * 0.6 - r.top) / r.height, 0, 1).toFixed(3));
      }
      activeLink();
      if (fine && glows[0]) {
        gx = lerp(gx, targetX, 0.08);
        gy = lerp(gy, targetY, 0.08);
        glows[0].style.transform = `translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0)`;
      }
      raf = requestAnimationFrame(frame);
    };

    // Phones may refuse autoplay until the visitor interacts.
    const gestures = ["touchstart", "touchend", "pointerdown", "click", "scroll", "keydown"] as const;
    window.addEventListener("resize", onResize);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    gestures.forEach((g) => window.addEventListener(g, onGesture, { passive: true }));
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointermove", onPointerMove);
      gestures.forEach((g) => window.removeEventListener(g, onGesture));
    };
  }, [rootRef]);
}
