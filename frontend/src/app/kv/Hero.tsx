import { useCallback, useState } from "react";
import type { HeroData, PortfolioData } from "../data/portfolioData";
import { prefersReducedMotion } from "./hooks";
import { Arrow, Skeleton, SmartLink, vars } from "./ui";
import { realLink } from "./viewModel";

const POSTER = "/media/hero.jpg";

function HeroMedia({ hero }: { hero: HeroData }) {
  const [failedVideo, setFailedVideo] = useState("");
  const [still] = useState(prefersReducedMotion);
  // React sets `muted` only as a property; iOS wants the attribute too before it will autoplay.
  const prepare = useCallback((video: HTMLVideoElement | null) => {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
  }, []);

  if (still) return <img src={POSTER} alt="" />;
  if (!hero.heroVideo || failedVideo === hero.heroVideo) return <img src={hero.heroPhoto || POSTER} alt="" />;
  return (
    <video
      key={hero.heroVideo}
      ref={prepare}
      src={hero.heroVideo}
      poster={POSTER}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      onError={() => setFailedVideo(hero.heroVideo)}
    />
  );
}

export function Hero({ data, pending, heroPending }: { data: PortfolioData; pending: boolean; heroPending: boolean }) {
  const { hero } = data;
  const [name, ...rest] = hero.heading.split("\n").map((l) => l.trim()).filter(Boolean);
  const role = rest.join(" ");
  const current = pending ? undefined : data.experiences.find((e) => e.present);
  const cta1 = realLink(hero.cta1Link);
  const cta2 = realLink(hero.cta2Link);

  return (
    <section className="hero" id="hero">
      <div className="hv">{heroPending ? <img src={POSTER} alt="" /> : <HeroMedia hero={hero} />}</div>
      <div className="hshade" />
      <div className="hcopy">
        {heroPending ? (
          <Skeleton heights={[18, 84, 70, 24, 48]} width="560px" />
        ) : (
          <>
            <p className="eyebrow rv">Colombo · Sri Lanka</p>
            <h1 className="rv" style={vars({ "--d": ".1s" })}>
              {name}
              {role && <span className="l2">{role}</span>}
            </h1>
            {hero.subHeading && <p className="lead rv" style={vars({ "--d": ".2s" })}>{hero.subHeading}</p>}
            <div className="cta rv" style={vars({ "--d": ".3s" })}>
              {cta1 && hero.cta1Label && (
                <SmartLink className="btn pri" href={cta1}>{hero.cta1Label} <Arrow>↓</Arrow></SmartLink>
              )}
              {cta2 && hero.cta2Label && <SmartLink className="btn out" href={cta2}>{hero.cta2Label}</SmartLink>}
            </div>
          </>
        )}
      </div>
      {current && (
        <div className="now rv" style={vars({ "--d": ".5s" })}>
          <span className="dot" />
          <div>
            <small>Currently</small>
            <b>{[current.role, current.companyName].filter(Boolean).join(", ")}</b>
          </div>
        </div>
      )}
      <div className="scroll" aria-hidden="true" />
    </section>
  );
}
