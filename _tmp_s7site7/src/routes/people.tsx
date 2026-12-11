import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { z } from "zod";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { G, Page, Pic, Rise } from "@/components/s7";
import { pageHead } from "@/lib/chapters";
import { fallbackUrl, groupOrder, s7Query, searchPeople, shotRows, sides, type Person, type S7 } from "@/lib/s7";

export const Route = createFileRoute("/people")({
  validateSearch: z.object({ side: z.string().optional(), q: z.string().optional(), person: z.string().optional() }),
  head: () => pageHead("인물", "센티나 연합국과 센타7지부, 아르덴 시, 카루다의 인물을 소속과 직급 순으로 정리한 인물 목록", "tarin_a10.png", "/people"), component: People,
});

const langs = (p: Person) => [p.en, p.zh, p.ja].filter(Boolean).join(" · ");
const swipe = (dx: number, dy: number) => (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5 ? (dx < 0 ? 1 : -1) : 0);

function PersonCard({ p, data }: { p: Person; data: S7 }) {
  const first = p.images[0];
  return <Link to="." from={Route.fullPath} search={prev => ({ ...prev, person: p.name })} resetScroll={false} className="pcard">
    {first ? <Pic src={data.imageBase + first} alt="" ratio="3/4" focus={p.focus} /> : <div className="pic empty" style={{ aspectRatio: "3/4" }} />}
    <span className="pcard-body">
      <strong className="pcard-name">{p.name}</strong>
      {p.en && <span className="pcard-en">{p.en}</span>}
      <span className="pcard-role">{p.role}</span>
    </span>
  </Link>;
}

type Tab = "profile" | "relation" | "gallery";
function Lightbox({ files, base, name, at, setAt }: { files: string[]; base: string; name: string; at: number; setAt: (i: number | null) => void }) {
  const touch = useRef<[number, number] | null>(null);
  const step = (d: number) => setAt((at + d + files.length) % files.length);
  const stepRef = useRef(step); stepRef.current = step;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); setAt(null); }
      if (e.key === "ArrowLeft") { e.stopPropagation(); stepRef.current(-1); }
      if (e.key === "ArrowRight") { e.stopPropagation(); stepRef.current(1); }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [setAt]);
  const file = files[at];
  return <div className="lb" role="dialog" aria-modal="true" aria-label={`${name} 사진 크게 보기`} onClick={e => { if (e.target === e.currentTarget) setAt(null); }}
    onTouchStart={e => { const t = e.touches[0]; touch.current = t ? [t.clientX, t.clientY] : null; }}
    onTouchEnd={e => { const s = touch.current, t = e.changedTouches[0]; touch.current = null; if (s && t) { const d = swipe(t.clientX - s[0], t.clientY - s[1]); if (d) step(d); } }}>
    <div className="lb-top"><span>{at + 1} / {files.length}</span><button type="button" className="btn btn-sm" onClick={() => setAt(null)}><X aria-hidden />닫기</button></div>
    {file && <img key={file} className="lb-img" src={base + file} alt={`${name} 사진 ${at + 1}`} onError={e => { const el = e.currentTarget, next = fallbackUrl(el.src); if (next !== el.src) el.src = next; }} />}
    {files.length > 1 && <div className="lb-nav"><button type="button" className="btn" onClick={() => step(-1)}><ArrowLeft aria-hidden />이전 사진</button><button type="button" className="btn" onClick={() => step(1)}>다음 사진<ArrowRight aria-hidden /></button></div>}
  </div>;
}

function Detail({ p, list, data, go, close }: { p: Person; list: Person[]; data: S7; go: (name: string) => void; close: () => void }) {
  const [tab, setTab] = useState<Tab>("profile");
  const [shot, setShot] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const at = Math.max(0, list.findIndex(x => x.name === p.name));
  const step = (d: number) => { const t = list[(at + d + list.length) % list.length]; if (t && t.name !== p.name) go(t.name); };
  const stepRef = useRef(step); stepRef.current = step;
  const closeRef = useRef(close); closeRef.current = close;
  useEffect(() => { setTab("profile"); setShot(null); body.current?.scrollTo({ top: 0 }); }, [p.name]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "ArrowLeft") stepRef.current(-1);
      if (e.key === "ArrowRight") stepRef.current(1);
    };
    window.addEventListener("keydown", key);
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); html.style.overflow = was; };
  }, []);
  const names = data.people.map(x => x.name).filter(n => n !== p.name);
  const first = p.images[0];
  const tabs: [Tab, string, number][] = [["profile", "프로필", p.fields.length], ["relation", "관계", p.relations.length], ["gallery", "사진", p.images.length > 1 ? p.images.length : 0]];
  return createPortal(<div className="sheet-wrap" onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`${p.name} 프로필`}>
      <div className="sheet-bar">
        <button type="button" className="btn btn-sm" onClick={close}><X aria-hidden />닫기</button>
        <span className="sheet-count">{at + 1} / {list.length}</span>
        <span className="sheet-nav"><button type="button" className="btn btn-sm" onClick={() => step(-1)} aria-label="이전 인물"><ArrowLeft aria-hidden />이전</button><button type="button" className="btn btn-sm" onClick={() => step(1)} aria-label="다음 인물">다음<ArrowRight aria-hidden /></button></span>
      </div>
      <div className="sheet-body" ref={body} key={p.name}
        onTouchStart={e => { const t = e.touches[0]; touch.current = t ? [t.clientX, t.clientY] : null; }}
        onTouchEnd={e => { const s = touch.current, t = e.changedTouches[0]; touch.current = null; if (s && t && shot === null) { const d = swipe(t.clientX - s[0], t.clientY - s[1]); if (d) step(d); } }}>
        {first ? <Pic className="sheet-pic" src={data.imageBase + first} alt={p.name} ratio="4/5" focus={p.focus} priority /> : <div className="pic empty sheet-pic" style={{ aspectRatio: "4/5" }} />}
        <div className="sheet-head">
          <h2>{p.name}</h2>
          {langs(p) && <p className="sheet-langs">{langs(p)}</p>}
          <p className="sheet-role">{p.role}</p>
          {p.intro && <p className="sheet-intro">{p.intro}</p>}
          {p.basic && <p className="sheet-basic">{p.basic}</p>}
          {p.tags.length > 0 && <ul className="tags">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>}
        </div>
        <div className="seg-tabs" role="tablist" aria-label="인물 정보">
          {tabs.filter(t => t[2] > 0).map(([id, label, n]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}{id === "gallery" && <i>{n}</i>}</button>)}
        </div>
        <div className="sheet-pane" key={tab} role="tabpanel">
          {tab === "profile" && <dl className="facts">{p.fields.map((f, i) => <div key={i}><dt>{f.label}</dt><dd><G t={f.value} /></dd></div>)}</dl>}
          {tab === "relation" && <ul className="rels">{p.relations.map(([who, desc], i) => <li key={i}>
            {who && <strong>{who.split(/(·)/).map((part, j) => names.includes(part.trim()) ? <button key={j} type="button" className="rel-go" onClick={() => go(part.trim())}>{part.trim()}</button> : part)}</strong>}
            <span>{desc}</span></li>)}</ul>}
          {tab === "gallery" && <div className="shots">{shotRows(p.images, p.sizes).map(row => {
            const ratio = row.kind === "pair" ? Math.max(...row.items.map(x => x.w / x.h)) : row.items[0]!.w / row.items[0]!.h;
            return <div key={row.items[0]!.file} className={`shot-row shot-${row.kind}`}>{row.items.map(x => <button type="button" key={x.file} className="shot" aria-label={`${p.name} 사진 ${x.index + 1} 크게 보기`} onClick={() => setShot(x.index)}>
              <Pic src={data.imageBase + x.file} alt="" w={x.w} h={x.h} ratio={`${Math.round(ratio * 1000)}/1000`} focus={x.index === 0 ? p.focus : null} />
            </button>)}</div>;
          })}</div>}
        </div>
      </div>
    </div>
    {shot !== null && <Lightbox files={p.images} base={data.imageBase} name={p.name} at={shot} setAt={setShot} />}
  </div>, document.body);
}

function People() {
  const { side = "전체", q = "", person } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(s7Query);
  // the profile sheet is drawn into <body>, which only exists in the browser
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const shown = searchPeople(data.people, side, q);
  const open = person ? data.people.find(p => p.name === person) : undefined;
  const list = open && shown.some(p => p.name === open.name) ? shown : data.people;
  const set = (patch: { side?: string | undefined; q?: string | undefined; person?: string | undefined }, replace = true) => void navigate({ search: prev => ({ ...prev, ...patch }), replace, resetScroll: false });
  const groups = groupOrder.map(([g, s, label]) => ({ g, s, label, people: shown.filter(p => p.group === g) })).filter(x => x.people.length);
  return <Page title="인물" note={`모두 ${data.people.length}명. 카드를 누르면 프로필이 열려요`} wide>
    <div className="finder">
      <label className="search"><Search aria-hidden /><input type="search" value={q} placeholder="이름이나 직책으로 찾기" aria-label="인물 찾기" onChange={e => set({ q: e.target.value || undefined })} /></label>
      <div className="chips" role="group" aria-label="소속">
        {["전체", ...sides].map(s => <button key={s} type="button" className="chip" aria-pressed={s === side} onClick={() => set({ side: s === "전체" ? undefined : s })}>{s}<i>{s === "전체" ? data.people.length : data.people.filter(p => p.side === s).length}</i></button>)}
      </div>
    </div>
    {!shown.length && <p className="empty-note">{data.people.length ? "찾는 인물이 없어요. 다른 이름으로 찾아보세요" : "인물 정보를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요"}</p>}
    {sides.filter(s => groups.some(x => x.s === s)).map(s => <section key={s} className="side">
      <h2 className="side-title">{s}</h2>
      {groups.filter(x => x.s === s).map(x => <Rise key={x.g} className="group">
        <h3 className="group-title">{x.label}<i>{x.people.length}명</i></h3>
        <div className="pgrid">{x.people.map(p => <PersonCard key={p.name} p={p} data={data} />)}</div>
      </Rise>)}
    </section>)}
    {mounted && open && <Detail p={open} list={list} data={data} go={name => set({ person: name })} close={() => set({ person: undefined })} />}
  </Page>;
}
