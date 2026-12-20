import type { PortfolioData } from "../data/portfolioData";
import { Timeline } from "./Timeline";
import { Skeleton } from "./ui";
import { dateRange, sortedExperience } from "./viewModel";

export function Experience({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const entries = sortedExperience(data).map((e) => ({
    id: e.id,
    when: dateRange(e),
    title: e.role,
    org: e.companyName,
    logo: e.logo,
    description: e.description,
  }));
  return (
    <section className="sec" id="experience">
      <div className="wrap jgrid">
        <div className="jstick">
          <p className="eyebrow rv">Experience</p>
          <h2 className="t rv">My <em>journey</em></h2>
          <p className="sub rv">From retail floor to production servers.</p>
        </div>
        <div>{pending ? <Skeleton heights={[120, 120, 120]} /> : <Timeline entries={entries} />}</div>
      </div>
    </section>
  );
}
