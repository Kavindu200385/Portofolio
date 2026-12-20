import { Fragment, useRef, type PointerEvent } from "react";
import type { PortfolioData } from "../data/portfolioData";
import { hasFinePointer, prefersReducedMotion, useCountUp } from "./hooks";
import { Arrow, Skeleton, SmartLink, useImageFailed, vars } from "./ui";
import { buildStats, latestEducation, ownerName, realLink, skillGroups, type Stat } from "./viewModel";

const TITLE = ["Reliable", "first,", "then", "beautiful."];

/** Paragraph whose words light up as it scrolls; the scroll loop toggles `.l` on each word. */
function HighlightText({ text }: { text: string }) {
  return (
    <p className="hl">
      {text.trim().split(/\s+/).map((word, i) => (
        <Fragment key={i}>{i > 0 && " "}<span className="w">{word}</span></Fragment>
      ))}
    </p>
  );
}

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLElement>(null);
  const value = useCountUp(ref, to);
  return <b ref={ref}>{value}{suffix}</b>;
}

function StatCard({ stat, index }: { stat: Stat; index: number }) {
  return (
    <div className="stat rv" style={vars({ "--d": `${index * 0.08}s` })}>
      {stat.count != null ? <CountUp to={stat.count} suffix={stat.suffix ?? ""} /> : <b>{stat.text}</b>}
      <span>{stat.label}</span>
    </div>
  );
}

function Portrait({ data }: { data: PortfolioData }) {
  const picRef = useRef<HTMLDivElement>(null);
  const photo = data.about.profilePhoto.trim();
  const { failed, onError } = useImageFailed(photo);
  const education = latestEducation(data);
  const title = data.about.credentialTitle.trim() || education?.degree;
  const subtitle = data.about.credentialSubtitle.trim() || education?.institutionName;
  const floating = skillGroups(data.skills).slice(0, 3).map((g) => g.skills[0].name);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const pic = picRef.current;
    if (!pic || !hasFinePointer() || prefersReducedMotion()) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    pic.style.transition = "clip-path 1.5s var(--ease), transform .3s ease-out";
    pic.style.transform = `perspective(1000px) rotateY(${(x * 9).toFixed(2)}deg) rotateX(${(y * -9).toFixed(2)}deg)`;
  };

  return (
    <div
      className="picwrap rv2"
      onPointerMove={tilt}
      onPointerLeave={() => { if (picRef.current) picRef.current.style.transform = ""; }}
    >
      <div className="halo" aria-hidden="true" />
      <div className="pic" ref={picRef}>
        {!failed && <img src={photo} alt={`Portrait of ${ownerName(data)}`} loading="lazy" onError={onError} />}
        {(title || subtitle) && (
          <div className="badge">{title && <b>{title}</b>}{subtitle && <span>{subtitle}</span>}</div>
        )}
      </div>
      {floating.map((name, i) => (
        <span key={name} className={`fch ${"abc"[i]}`} style={vars({ "--k": i })} aria-hidden="true">{name}</span>
      ))}
    </div>
  );
}

export function About({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const { about } = data;
  const badges = about.badges.filter((b) => b.label.trim());
  const quote = about.pullQuote.trim().replace(/^["“]|["”]$/g, "");
  const resume = realLink(about.resumeLink);
  const linkedin = realLink(about.linkedinLink);
  const stats = buildStats(data);

  return (
    <section className="sec" id="about">
      <div className="wrap">
        <p className="eyebrow rv">About</p>
        <h2 className="t split rv2" aria-label={TITLE.join(" ")}>
          {TITLE.map((word, i) => (
            <Fragment key={word}>
              {i > 0 && " "}
              <span className="mw" style={vars({ "--k": i })} aria-hidden="true">
                <span>{word === "then" ? <em>{word}</em> : word}</span>
              </span>
            </Fragment>
          ))}
        </h2>
        {pending ? (
          <div className="about">
            <Skeleton heights={[460]} />
            <Skeleton heights={[26, 26, 26, 26, 26, 26, 48]} />
          </div>
        ) : (
          <>
            <div className="about">
              <Portrait data={data} />
              <div>
                {about.paragraphs.filter((p) => p.trim()).map((p, i) => <HighlightText key={i} text={p} />)}
                {quote && <blockquote className="rv">“{quote}”</blockquote>}
                {badges.length > 0 && (
                  <div className="chips pop rv2">
                    {badges.map((b, i) => (
                      <span key={b.id || b.label} className="chip" style={vars({ "--k": i })}>
                        {b.emoji && <span aria-hidden="true">{b.emoji} </span>}{b.label}
                      </span>
                    ))}
                  </div>
                )}
                <div className="cta rv">
                  {resume && (
                    <SmartLink className="btn pri" href={resume}>Download resume <Arrow>↓</Arrow></SmartLink>
                  )}
                  <SmartLink className="btn out" href="#experience">My journey <Arrow>→</Arrow></SmartLink>
                  {linkedin && <SmartLink className="btn out" href={linkedin}>LinkedIn <Arrow>↗</Arrow></SmartLink>}
                </div>
              </div>
            </div>
            <div className="stats" style={vars({ "--n": stats.length || 1 })}>
              {stats.map((s, i) => <StatCard key={s.label} stat={s} index={i} />)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
