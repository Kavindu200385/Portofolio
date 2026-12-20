import { useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { sectionId } from "./viewModel";

/** Style object that may carry CSS custom properties such as --d or --k. */
export const vars = (v: Record<`--${string}`, string | number>) => v as CSSProperties;

/** Stored links can be a section anchor, a site route, a file or a full URL. */
export function SmartLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const { pathname } = useLocation();
  const shared = { className, onClick };
  if (href.startsWith("#")) {
    const hash = `#${sectionId(href)}`;
    if (pathname === "/") return <a href={hash} {...shared}>{children}</a>;
    return <Link to={`/${hash}`} {...shared}>{children}</Link>;
  }
  if (href === "/" || /^\/(projects|#)/.test(href)) return <Link to={href} {...shared}>{children}</Link>;
  if (/^(mailto|tel):/i.test(href)) return <a href={href} {...shared}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...shared}>
      {children}
    </a>
  );
}

export function Arrow({ children }: { children: string }) {
  return <span className="ar" aria-hidden="true">{children}</span>;
}

export function Skeleton({ heights, width = "100%" }: { heights: number[]; width?: string }) {
  return (
    <div style={{ width, maxWidth: "100%" }} role="status" aria-label="Loading">
      {heights.map((height, i) => (
        <span key={i} className="sk" style={{ height, width: i % 3 === 2 ? "70%" : "100%" }} />
      ))}
    </div>
  );
}

/** Tracks a failed image by its URL, so a new URL from the API gets a fresh try. */
export function useImageFailed(src: string) {
  const [failedSrc, setFailedSrc] = useState("");
  return { failed: !src || failedSrc === src, onError: () => setFailedSrc(src) };
}
