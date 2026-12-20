import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigationType } from "react-router";
import { usePortfolioData, type PortfolioData } from "../data/portfolioData";
import { useReveal, useScrollLoop } from "./hooks";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { sectionId } from "./viewModel";
import "../../styles/kv.css";

/** Stop showing skeletons after this long and use the built-in content; late API data still replaces it. */
const FALLBACK_AFTER_MS = 10_000;

export type KvState = { data: PortfolioData; pending: boolean; heroPending: boolean };

/** Public page chrome: ambient background, progress bar, nav, footer and the shared motion hooks. */
export function KvShell({ children }: { children: (state: KvState) => ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { data, loading, heroLoaded } = usePortfolioData();
  const [gaveUp, setGaveUp] = useState(false);
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const t = setTimeout(() => setGaveUp(true), FALLBACK_AFTER_MS);
    return () => clearTimeout(t);
  }, []);

  const pending = loading && !gaveUp;
  const heroPending = !heroLoaded && !gaveUp;

  useReveal(rootRef);
  useScrollLoop(rootRef);

  useEffect(() => {
    if (!hash && navigationType === "PUSH") window.scrollTo({ top: 0, behavior: "instant" });
    // Only when arriving on the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Arriving with a #section: section heights are only final once the data is in, so jump then.
  // Clicks within the page are plain anchors, which the browser scrolls itself.
  useEffect(() => {
    if (!hash || pending) return;
    let settled = false;
    const settle = () => { settled = true; };
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    inputs.forEach((t) => window.addEventListener(t, settle, { passive: true }));
    const jump = () => document.getElementById(sectionId(hash))?.scrollIntoView({ behavior: "instant" });
    const raf = requestAnimationFrame(() => {
      jump();
      // Web fonts change text heights when they arrive; re-align unless the visitor has taken over.
      void document.fonts.ready.then(() => {
        if (!settled) jump();
        settle();
      });
    });
    return () => {
      settle();
      cancelAnimationFrame(raf);
      inputs.forEach((t) => window.removeEventListener(t, settle));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  return (
    <div className="kv" ref={rootRef}>
      <div className="amb" aria-hidden="true"><i /><i /><i /></div>
      <div className="glow" aria-hidden="true" />
      <div className="bar" aria-hidden="true" />
      <Nav resumeLink={data.about.resumeLink} pending={pending} />
      <main id="top">{children({ data, pending, heroPending })}</main>
      <Footer data={data} pending={pending} />
    </div>
  );
}
