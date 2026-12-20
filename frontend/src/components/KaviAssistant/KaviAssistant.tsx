import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, type AvatarState } from './Avatar';
import { answer, DEFAULT_CHIPS, greeting, projectName, type Action, type Ctx, type Reply } from './brain';
import { defaultKnowledge, loadKnowledge, type KProject, type Knowledge } from './knowledge';
import './kavi-assistant.css';

interface Msg { id: number; who: 'bot' | 'me'; text: string; reply?: Reply; done?: boolean }
interface Props {
  /** Base URL of your API, e.g. import.meta.env.VITE_API_URL. Leave empty for same-origin. */
  apiBase?: string;
  /** Pass your own data to skip the API fetch. */
  knowledge?: Knowledge;
  /** Small bubble next to the launcher. Set to '' to hide. */
  teaser?: string;
  /** Open on first render. */
  defaultOpen?: boolean;
}

const bold = (t: string) =>
  t.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <React.Fragment key={i}>{p}</React.Fragment>));
/** The full-body launcher shrinks to a round face this long after the page loads; a refresh resets it. */
const MINI_AFTER_MS = 3 * 60 * 1000;

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Btn({ a, sm }: { a: Action; sm?: boolean }) {
  const ext = /^https?:/.test(a.href);
  return (
    <a className={`kva-btn ${a.kind === 'primary' ? 'primary' : ''} ${sm ? 'sm' : ''}`} href={a.href} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer' : undefined}>
      {a.label}{ext ? ' ↗' : ''}
    </a>
  );
}

function Card({ p }: { p: KProject }) {
  const acts: Action[] = [];
  if (p.live) acts.push({ label: 'Live', href: p.live, kind: 'primary' });
  if (p.github) acts.push({ label: 'Code', href: p.github });
  return (
    <div className="kva-card">
      <small>{/group|team/i.test(p.category) ? 'Team project' : 'Solo project'}</small>
      <h4>{projectName(p)}</h4>
      <p>{p.short || p.long}</p>
      <div className="kva-tech">{p.tech.slice(0, 4).map((t) => <span key={t}>{t}</span>)}</div>
      {acts.length > 0 && <div className="kva-act">{acts.map((a) => <Btn key={a.label} a={a} sm />)}</div>}
    </div>
  );
}

export function KaviAssistant({ apiBase = '', knowledge, teaser = 'Hi! Ask me about Kavindu’s **projects, skills or CV**.', defaultOpen = false }: Props) {
  const [k, setK] = useState<Knowledge>(knowledge ?? defaultKnowledge);
  const [open, setOpen] = useState(defaultOpen);
  const [closing, setClosing] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chips, setChips] = useState<string[]>(DEFAULT_CHIPS);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<AvatarState>('idle');
  const [teaserOn, setTeaserOn] = useState(false);
  const [idleWave, setIdleWave] = useState(false);
  const [mini, setMini] = useState(false);
  const ctx = useRef<Ctx>({});
  const idc = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { const t = window.setTimeout(fn, ms); timers.current.push(t); return t; };

  /* load live data once */
  useEffect(() => {
    if (knowledge) return;
    let live = true;
    loadKnowledge(apiBase).then((x) => live && setK(x)).catch(() => undefined);
    return () => { live = false; };
  }, [apiBase, knowledge]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const t = window.setTimeout(() => setMini(true), MINI_AFTER_MS);
    return () => clearTimeout(t);
  }, []);

  /* launcher life: teaser bubble + occasional wave */
  useEffect(() => {
    if (open || mini || !teaser) return;
    const a = window.setTimeout(() => setTeaserOn(true), 3200);
    const b = window.setTimeout(() => setTeaserOn(false), 11000);
    return () => { clearTimeout(a); clearTimeout(b); setTeaserOn(false); };
  }, [open, mini, teaser]);
  useEffect(() => {
    if (open || mini || reduced()) return;
    let off: number;
    const loop = () => {
      setIdleWave(true);
      off = window.setTimeout(() => { setIdleWave(false); next = window.setTimeout(loop, 7000 + Math.random() * 5000); }, 3700);
    };
    let next = window.setTimeout(loop, 1800);
    return () => { clearTimeout(next); clearTimeout(off); setIdleWave(false); };
  }, [open, mini]);

  /* scroll to bottom */
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, busy, chips]);

  /* stream a bot reply with a typing effect */
  const say = useCallback((reply: Reply, thinkMs = 650) => {
    setBusy(true); setState('think'); setChips([]);
    later(() => {
      const id = ++idc.current;
      const full = reply.text;
      setState('talk');
      setMsgs((m) => [...m, { id, who: 'bot', text: reduced() ? full : '', reply }]);
      const finish = () => {
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, text: full, done: true } : x)));
        setChips(reply.chips ?? DEFAULT_CHIPS); setBusy(false); setState('idle');
      };
      if (reduced()) return finish();
      let i = 0;
      const step = () => {
        i = Math.min(full.length, i + 2 + Math.floor(Math.random() * 3));
        setMsgs((m) => m.map((x) => (x.id === id ? { ...x, text: full.slice(0, i) } : x)));
        if (i >= full.length) finish(); else later(step, 16);
      };
      step();
    }, reduced() ? 0 : thinkMs);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openPanel = () => {
    setOpen(true); setTeaserOn(false); setState('wave');
    if (!msgs.length) {
      later(() => { setState('talk'); say(greeting(k), 350); }, 1500);
    } else later(() => setState('idle'), 1800);
    later(() => inputRef.current?.focus({ preventScroll: true }), 520);
  };
  const closePanel = () => {
    setClosing(true);
    later(() => { setOpen(false); setClosing(false); setState('idle'); }, 260);
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { id: ++idc.current, who: 'me', text: t }]);
    setInput('');
    const r = answer(t, k, ctx.current);
    if (r.cards?.length === 1) ctx.current.lastProject = r.cards[0].name;
    say(r);
  };

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && closePanel();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const first = useMemo(() => k.name.split(' ')[0], [k.name]);

  return (
    <div className="kva-root" data-kavi>
      {!open && (
        <button type="button" className={`kva-launch ${mini ? 'mini' : ''} ${idleWave ? 'kva-idlewave' : ''}`} onClick={openPanel} aria-label={`Open chat assistant to ask about ${first}`}>
          {teaser && <span className={`kva-bubble ${teaserOn ? 'on' : ''}`} aria-hidden>{bold(teaser)}</span>}
          <Avatar state="idle" view={mini ? 'bust' : 'full'} className={idleWave ? 'kva-idlewave' : ''} />
        </button>
      )}

      {open && (
        <section className={`kva-panel ${closing ? 'closing' : ''}`} role="dialog" aria-label="Chat with Kavi" aria-modal="false">
          <header className="kva-head">
            <div className="kva-stage"><Avatar state={state} view="bust" /></div>
            <div className="kva-ttl"><strong>Kavi</strong><span><i />{busy ? (state === 'think' ? 'Thinking…' : 'Typing…') : `${first}’s assistant`}</span></div>
            <button type="button" className="kva-x" onClick={closePanel} aria-label="Close chat">×</button>
          </header>

          <div className="kva-log" ref={logRef} role="log" aria-live="polite">
            {msgs.map((m) => (
              <React.Fragment key={m.id}>
                <div className={`kva-msg ${m.who}`}>
                  {bold(m.text)}{m.who === 'bot' && !m.done && <span className="kva-caret" aria-hidden />}
                </div>
                {m.who === 'bot' && m.done && (m.reply?.cards?.length || m.reply?.actions?.length) ? (
                  <div className="kva-extra">
                    {m.reply?.cards?.length ? <div className="kva-cards">{m.reply.cards.map((p) => <Card key={p.name} p={p} />)}</div> : null}
                    {m.reply?.actions?.length ? <div className="kva-act">{m.reply.actions.map((a) => <Btn key={a.label} a={a} />)}</div> : null}
                  </div>
                ) : null}
              </React.Fragment>
            ))}
            {busy && state === 'think' && <div className="kva-typing" aria-label="Kavi is thinking"><i /><i /><i /></div>}
          </div>

          {chips.length > 0 && (
            <div className="kva-chips">
              {chips.map((c, i) => <button type="button" key={c} className="kva-chip" style={{ animationDelay: `${i * 60}ms` }} onClick={() => send(c)}>{c}</button>)}
            </div>
          )}

          <form className="kva-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input ref={inputRef} className="kva-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Ask about ${first}…`} aria-label="Your question" maxLength={300} autoComplete="off" enterKeyHint="send" />
            <button type="submit" className="kva-send" disabled={busy || !input.trim()} aria-label="Send">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7Z" /></svg>
            </button>
          </form>
          <div className="kva-foot">Answers come from {first}’s portfolio data</div>
        </section>
      )}
    </div>
  );
}

export default KaviAssistant;
