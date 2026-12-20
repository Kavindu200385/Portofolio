import { Logo } from "./Logo";

export type TimelineEntry = {
  id: string;
  when: string;
  title: string;
  org: string;
  logo: string;
  description: string;
  tag?: string;
};

/** Vertical line that fills on scroll (see useScrollLoop), with one dot per entry. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <div className="tl">
      <div className="fill" />
      {entries.map((e) => (
        <div key={e.id} className="ti rv">
          <div className="when">
            {e.when}
            {e.tag && <span className="chip">{e.tag}</span>}
          </div>
          <h3>{e.title}</h3>
          <div className="org"><Logo logo={e.logo} />{e.org}</div>
          {e.description.trim() && <p>{e.description.trim()}</p>}
        </div>
      ))}
    </div>
  );
}
