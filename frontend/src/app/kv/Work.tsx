import type { PortfolioData, ProjectItem } from "../data/portfolioData";
import { Arrow, Skeleton, SmartLink, useImageFailed, vars } from "./ui";
import { projectKind, realLink, splitProjects } from "./viewModel";

function Chips({ items, max }: { items: string[]; max: number }) {
  if (items.length === 0) return null;
  return (
    <div className="chips">
      {items.slice(0, max).map((t) => <span key={t} className="chip">{t}</span>)}
    </div>
  );
}

function ProjectDetails({ project }: { project: ProjectItem }) {
  const text = project.longDescription.trim();
  const extra = (project.extraImages ?? []).filter(Boolean);
  if (!text && extra.length === 0) return null;
  return (
    <details>
      <summary>More details</summary>
      <div>
        {text && <p>{text}</p>}
        {extra.length > 0 && (
          <div className="thumbs">
            {extra.map((src, i) => (
              <SmartLink key={src} href={src}>
                <img src={src} alt={`${project.name} screenshot ${i + 2}`} loading="lazy" />
              </SmartLink>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}

function ProjectLinks({ project }: { project: ProjectItem }) {
  const live = realLink(project.liveDemoLink);
  const github = realLink(project.githubLink);
  return (
    <div className="cta">
      {live && <SmartLink className="btn pri sm" href={live}>Live demo <Arrow>↗</Arrow></SmartLink>}
      {github ? (
        <SmartLink className="btn out sm" href={github}>GitHub <Arrow>↗</Arrow></SmartLink>
      ) : (
        <span className="priv">Private repository</span>
      )}
    </div>
  );
}

/** Wide card used in the stacked section on the home page. */
function ProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const { failed, onError } = useImageFailed(project.thumbnail.trim());
  return (
    <article className="pc" style={vars({ "--i": index })}>
      <div className={failed ? "pci noshot" : "pci"}>
        <div className="tx">
          <span className="pn">{String(index + 1).padStart(2, "0")} · {projectKind(project)}</span>
          <h3>{project.name}</h3>
          <p className="sd">{project.shortDescription}</p>
          <Chips items={project.techStack} max={7} />
          <ProjectDetails project={project} />
          <ProjectLinks project={project} />
        </div>
        {!failed && (
          <div className="shot">
            <img src={project.thumbnail} alt={`${project.name} screenshot`} loading="lazy" onError={onError} />
          </div>
        )}
      </div>
    </article>
  );
}

/** Small box used in the grid on /projects. */
export function ProjectBox({ project, index }: { project: ProjectItem; index: number }) {
  const { failed, onError } = useImageFailed(project.thumbnail.trim());
  return (
    <article className="pbox rv" style={vars({ "--d": `${(index % 3) * 0.08}s` })}>
      <div className="shot">
        {failed ? (
          <span className="noimg" aria-hidden="true">{project.name.charAt(0)}</span>
        ) : (
          <img src={project.thumbnail} alt={`${project.name} screenshot`} loading="lazy" onError={onError} />
        )}
      </div>
      <div className="pbody">
        <span className="pn">{projectKind(project)}</span>
        <h3>{project.name}</h3>
        <p className="sd">{project.shortDescription}</p>
        <Chips items={project.techStack} max={4} />
        <ProjectDetails project={project} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

function MiniCard({ project, index }: { project: ProjectItem; index: number }) {
  const link = realLink(project.liveDemoLink) || realLink(project.githubLink);
  const body = (
    <>
      <small>{projectKind(project)}</small>
      <h4>{project.name}{link && " ↗"}</h4>
      <p>{project.shortDescription}</p>
    </>
  );
  return (
    <div className="rv" style={vars({ "--d": `${index * 0.08}s` })}>
      {link ? <SmartLink className="mini" href={link}>{body}</SmartLink> : <div className="mini">{body}</div>}
    </div>
  );
}

export function Work({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const { stack, more } = splitProjects(data.projects);
  return (
    <section className="sec" id="work">
      <div className="wrap">
        <p className="eyebrow rv">Portfolio</p>
        <h2 className="t rv">Selected <em>work</em></h2>
        <p className="sub rv">Projects I led or built with a team, from e-commerce to internal business systems.</p>
        {pending ? (
          <div className="stack"><Skeleton heights={[460, 460]} /></div>
        ) : (
          <>
            <div className="stack">
              {stack.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
            </div>
            {more.length > 0 && (
              <>
                <div className="more">
                  {more.map((p, i) => <MiniCard key={p.id} project={p} index={i} />)}
                </div>
                <div className="cta end rv">
                  <SmartLink className="btn out" href="/projects">All projects <Arrow>→</Arrow></SmartLink>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
