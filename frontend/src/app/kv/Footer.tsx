import type { PortfolioData } from "../data/portfolioData";
import { SmartLink } from "./ui";
import { ownerName, realLink } from "./viewModel";

export function Footer({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const name = ownerName(data);
  const github = realLink(data.contact.github);
  const linkedin = realLink(data.contact.linkedin) || realLink(data.about.linkedinLink);
  return (
    <footer>
      <span>© {new Date().getFullYear()} {name} · Designed and built by {name}</span>
      {!pending && (
        <nav aria-label="Footer">
          {github && <SmartLink href={github}>GitHub</SmartLink>}
          {linkedin && <SmartLink href={linkedin}>LinkedIn</SmartLink>}
        </nav>
      )}
    </footer>
  );
}
