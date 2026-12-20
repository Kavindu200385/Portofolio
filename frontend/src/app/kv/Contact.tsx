import { useEffect, useRef, useState } from "react";
import type { PortfolioData } from "../data/portfolioData";
import { Skeleton, SmartLink } from "./ui";
import { realLink, whatsappLink } from "./viewModel";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // No clipboard API (plain http) or permission refused.
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function Contact({ data, pending }: { data: PortfolioData; pending: boolean }) {
  const { contact, about } = data;
  const [toast, setToast] = useState<{ text: string; show: boolean }>({ text: "", show: false });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const email = contact.email.trim();
  const words = contact.heading.trim().split(/\s+/);
  const lastWord = words.pop();
  const buttons = [
    ["WhatsApp", whatsappLink(contact.whatsapp)],
    ["LinkedIn", realLink(contact.linkedin) || realLink(about.linkedinLink)],
    ["GitHub", realLink(contact.github)],
    ["Email", email && `mailto:${email}`],
  ].filter(([, href]) => href);

  const copy = async () => {
    const ok = await copyText(email);
    setToast({ text: ok ? "Email copied" : "Couldn't copy the email", show: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 1800);
  };

  return (
    <section className="sec contact" id="contact">
      <div className="wrap">
        <p className="eyebrow mid rv">Contact</p>
        {pending ? (
          <div style={{ display: "grid", placeItems: "center", marginTop: 24 }}>
            <Skeleton heights={[140, 26, 26, 52]} width="640px" />
          </div>
        ) : (
          <>
            <h2 className="rv" style={{ marginTop: 14 }}>{words.join(" ")} <em>{lastWord}</em></h2>
            {contact.description && <p className="sub rv">{contact.description}</p>}
            {email && (
              <div className="mail rv">
                <a href={`mailto:${email}`}>{email}</a>
                <button type="button" className="btn out sm" onClick={copy} aria-label="Copy email">Copy</button>
              </div>
            )}
            <div className="soc rv">
              {buttons.map(([label, href], i) => (
                <SmartLink key={label} className={i === 0 ? "btn pri" : "btn out"} href={href}>{label}</SmartLink>
              ))}
            </div>
            {contact.phone && <p className="phone rv">{contact.phone} · Sri Lanka</p>}
          </>
        )}
      </div>
      <div className={toast.show ? "toast show" : "toast"} role="status">{toast.text}</div>
    </section>
  );
}
