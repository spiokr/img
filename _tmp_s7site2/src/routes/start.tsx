import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { Page, Pic, Sec, TeapotButton } from "@/components/s7";
import { pageHead } from "@/lib/chapters";
import { intros, keywordGroups, personas, relations, scene, soramUrl, work } from "@/lib/s7";

export const Route = createFileRoute("/start")({
  head: () => pageHead("작품", "에녹 : SENTA7 작품 소개. 네 사람의 관계, 다섯 가지 도입부, 채팅 키워드", "hero_toothbrush.png", "/start"), component: Start,
});

const otherWorks = [
  { name: "만귀록", href: "https://mangwirok.lovable.app/", src: "https://cdn.jsdelivr.net/gh/spiokr/img@main/mangwi/site/bg_hero.jpg", w: 1200, h: 960, alt: "달이 뜬 만귀국의 궁궐" },
  { name: "CLUB KINK", href: "https://club-kink.lovable.app/", src: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/lovp_42rwrbhn0q91q8dsdfbyad0jvz/a444c56412724c9c7e6d87f14296d757_1796633926341.png", w: 1920, h: 1080, alt: "붉은 커튼이 드리운 CLUB KINK" },
];

function Keywords() {
  const [picked, setPicked] = useState<{ word: string; text: string; ok: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  async function pick(word: string, text: string) {
    let ok = true;
    try { await navigator.clipboard.writeText(word); } catch { ok = false; }
    setPicked({ word, text, ok });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPicked(p => (p && p.word === word ? { ...p, ok: false } : p)), 1600);
  }
  return <div className="kw">
    <div className="kw-now" role="status" aria-live="polite" data-on={!!picked}>
      {picked ? <><strong>{picked.word}</strong><span>{picked.text}</span>{picked.ok && <em><Check aria-hidden />복사했어요</em>}</> : <span>키워드를 누르면 설명이 여기에 뜨고, 바로 복사돼요</span>}
    </div>
    {keywordGroups.map(g => <div key={g.title} className="kw-group">
      <h3>{g.title}</h3>
      <div className="chips">{g.items.map(([word, text]) => <button key={word} type="button" className="chip kw-chip" aria-pressed={picked?.word === word} onClick={() => void pick(word, text)}>{word}<Copy aria-hidden /></button>)}</div>
    </div>)}
  </div>;
}

function Start() {
  return <Page title="작품" note="티팟에서 만나는 캐릭터 채팅">
    <div className="duo-sec flip">
    <Sec id="work" title={work.title} lede={work.lede}>
      <div className="work">
        <Pic src={scene("hero_toothbrush.png")} alt="욕실에서 나란히 양치하는 마키아와 에녹" w={1216} h={832} priority />
        <p className="work-caption">{work.caption[0]}<br />{work.caption[1]}</p>
        <div className="btn-row"><TeapotButton /></div>
      </div>
    </Sec>

    <Sec id="relation" title="네 사람의 관계">
      <ul className="links">{relations.map((r, i) => <li key={i} style={{ animationDelay: `${i * 70}ms` }}>
        <span className="links-pair"><b>{r.a}</b><i data-love={r.mark === "♥"}>{r.mark === "♥" ? "♥" : "↔"}</i><b>{r.b}</b></span>
        <span className="links-text">{r.text}</span>
      </li>)}</ul>
      <p className="sec-foot">당신과 마키아, 당신과 타린의 관계는 이야기에서 자유롭게 정해집니다</p>
      <div className="btn-row"><Link to="/people" className="btn">세 사람 프로필 보기<ArrowRight aria-hidden /></Link></div>
    </Sec>
    </div>

    <Sec id="intro" title="도입부 고르기" lede="다섯 가지 시작 장면 가운데 하나를 고릅니다">
      <ol className="intros">{intros.map((p, i) => <li key={p.title}>
        <b className="intros-no">{i + 1}</b>
        <div><h3>{p.title}{p.note && <em>{p.note}</em>}</h3><p>{p.text}</p></div>
      </li>)}</ol>
    </Sec>

    <Sec id="persona" title="나는 누구로 시작할까" lede="페르소나 프리셋에서 고를 수 있어요">
      <ul className="trio">{personas.map(([name, text, fit]) => <li key={name}><strong>{name}</strong><span>{text}</span><em>{fit}</em></li>)}</ul>
      <p className="sec-foot">프리셋을 고른 뒤 이름 칸을 내 이름으로 바꿔 주세요</p>
    </Sec>

    <Sec id="keywords" title="채팅 키워드" lede="채팅창에 그대로 입력하면 됩니다">
      <Keywords />
    </Sec>

    <Sec id="others" title="제작자의 다른 대표작">
      <div className="others">{otherWorks.map(w => <a key={w.name} href={w.href} target="_blank" rel="noopener noreferrer" className="other">
        <Pic src={w.src} alt={w.alt} w={w.w} h={w.h} ratio="16/9" />
        <span>{w.name}<ArrowRight aria-hidden /></span>
      </a>)}</div>
      <a className="btn btn-line" href={soramUrl} target="_blank" rel="noopener noreferrer">SORAM의 다른 캐릭터 보러 가기<ArrowRight aria-hidden /></a>
    </Sec>
  </Page>;
}
