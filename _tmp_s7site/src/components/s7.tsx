import { Link, useRouterState } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Activity, ChevronDown, House, Map, MessageCircle, Play, Users, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { facePosition, fallbackUrl, glossParts, logo, s7Query, teapotUrl } from "@/lib/s7";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ------------------------------------------------------------------ */
/* pictures                                                             */
/* ------------------------------------------------------------------ */
type PicProps = {
  src: string; alt: string;
  /** Size of the source file. Portrait cuts may leave these out: the real size is measured on load */
  w?: number; h?: number;
  /** Box shape as "4/5". Without it the box keeps the picture's own shape (nothing is cut) */
  ratio?: string;
  /** Face centre in % of the picture. Pass null for "a person, face unknown" */
  focus?: readonly [number, number] | null;
  /** How far down the box the face should sit, 0–1 */
  at?: number;
  priority?: boolean; className?: string; children?: ReactNode;
};
/** A raster picture that is never drawn wider than its source and never cuts a known face */
export function Pic({ src, alt, w = 832, h = 1216, ratio, focus, at, priority, className = "", children }: PicProps) {
  const [url, setUrl] = useState(src);
  const [nat, setNat] = useState<[number, number]>([w, h]);
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { setUrl(src); setReady(false); setNat([w, h]); }, [src, w, h]);
  const done = (el: HTMLImageElement) => { if (el.naturalWidth) { setNat([el.naturalWidth, el.naturalHeight]); setReady(true); } };
  useEffect(() => { const el = ref.current; if (el?.complete) done(el); }, [url]);
  const [a, b] = (ratio ?? "").split("/").map(Number);
  const box = a && b ? a / b : nat[0] / nat[1];
  const style: CSSProperties = { aspectRatio: String(box), maxWidth: Math.floor(Math.min(nat[0], nat[1] * box)) };
  return <div className={`pic ${className}`} style={style} data-ready={ready}>
    <img ref={ref} src={url} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async"
      style={focus !== undefined ? { objectPosition: facePosition(nat[0], nat[1], box, focus, at) } : undefined}
      onLoad={e => done(e.currentTarget)} onError={() => { const next = fallbackUrl(url); if (next !== url) setUrl(next); }} />
    {children}
  </div>;
}
export function Logo({ name, alt, w, h, className = "" }: { name: string; alt: string; w: number; h: number; className?: string }) {
  const first = logo(name);
  const [url, setUrl] = useState(first);
  return <img className={`logo ${className}`} src={url} alt={alt} width={w} height={h} decoding="async" onError={() => { const next = fallbackUrl(url); if (next !== url) setUrl(next); }} />;
}

/* ------------------------------------------------------------------ */
/* motion                                                               */
/* ------------------------------------------------------------------ */
/** Fades its children up the first time they scroll into view */
export function Rise({ children, className = "", delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "section" | "li" | "article" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { el.dataset["in"] = "1"; return; }
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { el.dataset["in"] = "1"; io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={`rise ${className}`} style={delay ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}>{children}</Tag>;
}
/** Counts up to `to` once it is on screen */
export function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => { const k = Math.min(1, (t - t0) / 900); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref} className="count">{n.toLocaleString("ko-KR")}{suffix}</span>;
}

/* ------------------------------------------------------------------ */
/* glossary                                                             */
/* ------------------------------------------------------------------ */
type Tip = { term: string; desc: string; x: number; top: number; bottom: number };
const GlossCtx = createContext<{ glossary: Record<string, string>; show: (term: string, desc: string, el: HTMLElement) => void; hide: () => void }>({ glossary: {}, show: () => undefined, hide: () => undefined });
function GlossLayer({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(s7Query);
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<CSSProperties>({ left: 0, top: 0, visibility: "hidden" });
  const show = useCallback((term: string, desc: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setTip(t => (t && t.term === term && Math.abs(t.top - r.top) < 2 ? null : { term, desc, x: r.left + r.width / 2, top: r.top, bottom: r.bottom }));
  }, []);
  const hide = useCallback(() => setTip(null), []);
  // keep the card inside the screen: clamp sideways, flip above the word when there is no room below
  useIsoLayoutEffect(() => {
    const el = box.current;
    if (!tip || !el) return;
    const pad = 12, w = el.offsetWidth, h = el.offsetHeight;
    const left = Math.min(Math.max(pad, tip.x - w / 2), window.innerWidth - w - pad);
    const below = tip.bottom + 8;
    const top = below + h > window.innerHeight - 84 ? Math.max(pad, tip.top - h - 8) : below;
    setPos({ left, top, visibility: "visible" });
  }, [tip]);
  useEffect(() => {
    if (!tip) return;
    const close = (e: Event) => { const t = e.target as HTMLElement | null; if (t?.closest?.(".gl, .gl-tip")) return; setTip(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setTip(null); };
    const scroll = () => setTip(null);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", key); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", scroll); };
  }, [tip]);
  return <GlossCtx.Provider value={{ glossary: data.glossary, show, hide }}>
    {children}
    {tip && <div ref={box} className="gl-tip" role="status" style={pos} key={tip.term + tip.top}>
      <strong>{tip.term}</strong><p>{tip.desc}</p>
    </div>}
  </GlossCtx.Provider>;
}
/** Text whose glossary words can be tapped (or hovered) for a short explanation */
export function G({ t, skip }: { t: string; skip?: readonly string[] }) {
  const { glossary, show, hide } = useContext(GlossCtx);
  return <>{glossParts(t, glossary, skip).map((p, i) => typeof p === "string" ? p : <button key={i} type="button" className="gl" aria-label={`${p.term} 뜻 보기`}
    onClick={e => show(p.term, p.desc, e.currentTarget)}
    onPointerEnter={e => { if (e.pointerType === "mouse") show(p.term, p.desc, e.currentTarget); }}
    onPointerLeave={e => { if (e.pointerType === "mouse") hide(); }}>{p.term}</button>)}</>;
}

/* ------------------------------------------------------------------ */
/* building blocks                                                      */
/* ------------------------------------------------------------------ */
export function Page({ title, note, children, wide = false }: { title: string; note?: ReactNode; children: ReactNode; wide?: boolean }) {
  return <div className={`wrap page ${wide ? "wide" : ""}`}>
    <header className="page-head"><h1>{title}</h1>{note && <p className="page-note">{note}</p>}</header>
    {children}
  </div>;
}
export function Sec({ id, title, lede, children, center = false, className = "" }: { id?: string; title: string; lede?: ReactNode; children: ReactNode; center?: boolean; className?: string }) {
  return <Rise as="section" className={`sec ${center ? "center" : ""} ${className}`}>
    <div id={id} className="sec-anchor" />
    <h2 className="sec-title">{title}</h2>
    {lede && <p className="sec-lede">{lede}</p>}
    {children}
  </Rise>;
}
export function Dots({ items, gloss = false, skip }: { items: readonly string[]; gloss?: boolean; skip?: readonly string[] }) {
  return <ul className="dots">{items.map(t => <li key={t}>{gloss ? <G t={t} {...(skip ? { skip } : {})} /> : t}</li>)}</ul>;
}
/** A two- or three-column table that stays a table on phones */
export function Rows({ head, rows, className = "" }: { head?: readonly string[]; rows: readonly (readonly ReactNode[])[]; className?: string }) {
  return <table className={`rows ${className}`}>
    {head && <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>}
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table>;
}
/** Folded block with a title that says what is inside */
export function Fold({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return <details className="fold" open={open}>
    <summary><span>{title}</span><ChevronDown aria-hidden className="fold-arrow" /></summary>
    <div className="fold-body">{children}</div>
  </details>;
}

type SwitchItem = { key: string; label?: string; node: ReactNode };
/**
 * Phones: name chips on top, one large panel below (tap a chip or swipe the panel).
 * Wide screens: every panel side by side, no chips.
 */
export function Switcher({ items, label, cols = 3 }: { items: readonly SwitchItem[]; label: string; cols?: 2 | 3 | 4 }) {
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  const touch = useRef<[number, number] | null>(null);
  const go = (i: number) => { const n = (i + items.length) % items.length; setDir(n >= at ? 1 : -1); setAt(n); };
  return <div className={`sw sw-${cols}`}>
    <div className="sw-tabs" role="tablist" aria-label={label}>
      {items.map((it, i) => <button key={it.key} type="button" role="tab" className="chip" aria-selected={i === at} onClick={() => go(i)}>{it.label ?? it.key}</button>)}
    </div>
    <div className="sw-panels" style={{ "--dx": `${dir * 14}px` } as CSSProperties}
      onTouchStart={e => { const t = e.touches[0]; touch.current = t ? [t.clientX, t.clientY] : null; }}
      onTouchEnd={e => { const s = touch.current, t = e.changedTouches[0]; touch.current = null; if (!s || !t) return; const dx = t.clientX - s[0], dy = t.clientY - s[1]; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(at + (dx < 0 ? 1 : -1)); }}>
      {items.map((it, i) => <div key={it.key} role="tabpanel" className="sw-panel" data-on={i === at}>{it.node}</div>)}
    </div>
    <div className="sw-dots" aria-hidden>{items.map((it, i) => <i key={it.key} data-on={i === at} />)}</div>
  </div>;
}
/** One card: picture on top, title and text underneath. Text never sits on the picture */
export function Card({ pic, title, sub, children, className = "" }: { pic: ReactNode; title?: ReactNode; sub?: ReactNode; children?: ReactNode; className?: string }) {
  return <article className={`card ${className}`}>
    {pic}
    <div className="card-body">
      {title && <h3 className="card-title">{title}</h3>}
      {sub && <p className="card-sub">{sub}</p>}
      {children}
    </div>
  </article>;
}
export function TeapotButton({ children = "티팟에서 대화하기", className = "" }: { children?: ReactNode; className?: string }) {
  return <a className={`btn btn-main ${className}`} href={teapotUrl} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden />{children}</a>;
}

/* ------------------------------------------------------------------ */
/* shell                                                                */
/* ------------------------------------------------------------------ */
const tabs = [
  { to: "/", title: "처음", Icon: House }, { to: "/world", title: "세계", Icon: Map }, { to: "/rules", title: "가이딩", Icon: Activity },
  { to: "/people", title: "인물", Icon: Users }, { to: "/start", title: "작품", Icon: Play },
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: s => s.location.pathname });
  const active = tabs.findIndex(t => t.to === path);
  return <GlossLayer>
    <div className="shell">
      <a href="#main" className="skip">본문으로</a>
      <header className="top"><div className="top-in">
        <Link to="/" className="brand" aria-label="SENTA7 처음으로"><Logo name="senta7_title" alt="SENTA 7" w={1021} h={322} className="brand-logo" /></Link>
        <TeapotButton className="btn-sm"><span className="long">티팟에서 </span>대화하기</TeapotButton>
      </div></header>
      <main id="main" key={path} className="main">{children}</main>
      <p className="credit"><a href="https://litt.ly/soram_" target="_blank" rel="noopener noreferrer">made by SORAM</a></p>
      <nav aria-label="페이지 메뉴" className="dock" style={{ "--i": Math.max(0, active), "--n": tabs.length } as CSSProperties}>
        {active >= 0 && <span className="dock-pill" aria-hidden />}
        {tabs.map(({ to, title, Icon }) => <Link key={to} to={to} activeOptions={{ exact: true, includeSearch: false }} activeProps={{ className: "on", "aria-current": "page" }}
          onClick={() => { if (to === path) window.scrollTo({ top: 0, behavior: "smooth" }); }}><Icon aria-hidden /><span>{title}</span></Link>)}
      </nav>
    </div>
  </GlossLayer>;
}
export { X as CloseIcon };
