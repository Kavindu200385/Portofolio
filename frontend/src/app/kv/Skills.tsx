import type { PortfolioData } from "../data/portfolioData";
import { Skeleton, vars } from "./ui";
import { skillGroups } from "./viewModel";

/** The row slides by half its width, so each half must repeat names until it is wider than the screen. */
const MIN_ROW_NAMES = 14;

function MarqueeRow({ names, reverse }: { names: string[]; reverse?: boolean }) {
  const repeats = Math.max(1, Math.ceil(MIN_ROW_NAMES / names.length));
  const half = Array.from({ length: repeats }, () => names).flat();
  return (
    <div className={reverse ? "mrow r" : "mrow"}>
      {[...half, ...half].map((n, i) => <span key={i}>{n}</span>)}
    </div>
  );
}

export function Skills({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const groups = skillGroups(data.skills);
  const names = data.skills.map((s) => s.name);
  return (
    <section className="sec" id="skills">
      <div className="wrap">
        <p className="eyebrow rv">Capabilities</p>
        <h2 className="t rv">Tools &amp; <em>technologies</em></h2>
        {pending ? (
          <div className="groups">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} heights={[220]} />)}
          </div>
        ) : (
          <>
            <div className="groups" style={vars({ "--n": groups.length || 1 })}>
              {groups.map((g, i) => (
                <div
                  key={g.name}
                  className="grp rv"
                  data-n={String(i + 1).padStart(2, "0")}
                  style={vars({ "--d": `${i * 0.08}s` })}
                >
                  <h3>{g.name}</h3>
                  <small>{g.tagline}</small>
                  <div className="chips">
                    {g.skills.map((s) => (
                      <span key={s.id} className="chip" title={s.shortDescription || undefined}>{s.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {names.length > 0 && (
              <div className="marq rv" aria-hidden="true">
                <MarqueeRow names={names} />
                <MarqueeRow names={[...names].reverse()} reverse />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
