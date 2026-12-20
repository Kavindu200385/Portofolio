import type { PortfolioData } from "../data/portfolioData";
import { Timeline } from "./Timeline";
import { Skeleton } from "./ui";
import { dateRange, honoursClass, sortedEducation } from "./viewModel";

/** Mirrors Experience: the timeline runs down the left side and the heading sits on the right. */
export function Education({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const entries = sortedEducation(data).map((e) => ({
    id: e.id,
    when: dateRange(e),
    title: e.degree,
    org: e.institutionName,
    tag: honoursClass(e.description) && `${honoursClass(e.description)} Honours`,
    logo: e.logo,
    description: e.description,
  }));
  return (
    <section className="sec" id="education">
      <div className="wrap jgrid rev">
        <div className="jstick">
          <p className="eyebrow rv">Education</p>
          <h2 className="t rv">Academic <em>background</em></h2>
        </div>
        <div>{pending ? <Skeleton heights={[120, 120, 120]} /> : <Timeline entries={entries} />}</div>
      </div>
    </section>
  );
}
