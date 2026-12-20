import { useEffect, useState } from "react";
import { Arrow, SmartLink } from "./ui";
import { realLink } from "./viewModel";

const LINKS = [
  ["About", "#about"],
  ["Work", "#work"],
  ["Experience", "#experience"],
  ["Education", "#education"],
  ["Skills", "#skills"],
  ["Contact", "#contact"],
] as const;

export function Nav({ resumeLink, pending }: { resumeLink: string; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const resume = realLink(resumeLink);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="nav">
        <SmartLink className="logo" href="#top"><i aria-hidden="true">K</i>KaviCode</SmartLink>
        <nav className="links" aria-label="Main">
          {LINKS.map(([label, href]) => <SmartLink key={href} href={href}>{label}</SmartLink>)}
        </nav>
        <div className="navr">
          {pending ? (
            // Holds the button's space so the links don't shift when it appears.
            <span className="btn pri sm hide-m" style={{ visibility: "hidden" }}>Resume ↓</span>
          ) : resume && (
            <SmartLink className="btn pri sm hide-m" href={resume}>Resume <Arrow>↓</Arrow></SmartLink>
          )}
          <button
            type="button"
            className="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </header>
      {open && (
        <nav className="mnav" aria-label="Mobile">
          {LINKS.map(([label, href]) => (
            <SmartLink key={href} href={href} onClick={() => setOpen(false)}>{label}</SmartLink>
          ))}
        </nav>
      )}
    </>
  );
}
