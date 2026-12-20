import { KvShell } from "./kv/KvShell";
import { ProjectBox } from "./kv/Work";
import { Arrow, Skeleton, SmartLink } from "./kv/ui";
import { sortedProjects } from "./kv/viewModel";

export default function ProjectsPage() {
  return (
    <KvShell>
      {({ data, pending }) => (
        <section className="sec page" id="all-projects">
          <div className="wrap">
            <p className="eyebrow rv">Portfolio</p>
            <h1 className="rv">All projects</h1>
            <div className="boxes">
              {pending
                ? [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} heights={[400]} />)
                : sortedProjects(data.projects).map((p, i) => <ProjectBox key={p.id} project={p} index={i} />)}
            </div>
            <div className="cta end rv">
              <SmartLink className="btn out" href="/">Back to home <Arrow>→</Arrow></SmartLink>
            </div>
          </div>
        </section>
      )}
    </KvShell>
  );
}
