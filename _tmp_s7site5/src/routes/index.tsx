import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Card, Dots, Logo, Pic, Rows, Sec, Switcher, TeapotButton } from "@/components/s7";
import { pageHead } from "@/lib/chapters";
import { basics, contactSteps, guideTypes, leads, s7Query, scene, work } from "@/lib/s7";

export const Route = createFileRoute("/")({
  head: () => pageHead("처음", "2176년, 센티넬과 가이드가 일하는 센타7지부. 에녹 : SENTA7의 세계관 안내서", "bg_city", "/"), component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(s7Query);
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <Pic className="hero-pic" src={scene("bg_city")} alt="해 질 녘 아르덴 시와 강" w={1280} h={717} priority />
      <div className="hero-text">
        <h1 id="hero-title"><Logo name="senta7_title" alt="SENTA7" w={1021} h={322} className="hero-logo" /></h1>
        <p>2176년, 센티넬과 가이드가 일하는 곳</p>
        <p>센티넬관리국 센타7지부</p>
        <Link to="/people" className="btn btn-main hero-btn">{data.people.length || 67}명의 인물 보기<ArrowRight aria-hidden /></Link>
      </div>
    </section>
    <div className="wrap">
      <Sec title={work.title} lede={work.line} center>
        <div className="work">
          <Pic src={scene("hero_toothbrush.png")} alt="욕실에서 나란히 양치하는 마키아와 에녹" w={1216} h={832} />
          <p className="work-caption">{work.caption[0]}<br />{work.caption[1]}</p>
          <div className="btn-row center"><TeapotButton /><Link to="/start" className="btn">작품 소개 보기<ArrowRight aria-hidden /></Link></div>
        </div>
      </Sec>
      <Sec title="먼저 알아 둘 세 가지" center>
        <Switcher label="먼저 알아 둘 세 가지" cols={3} items={basics.map(b => ({
          key: b.key,
          node: <Card pic={<Pic src={scene(b.image)} alt={b.alt} w={b.w} h={b.h} ratio="3/2" />} title={b.key} sub={b.def}>
            <Dots items={b.points} />
            {b.key === "가이드" && <>
              <ol className="steps" aria-label="손잡기보다 포옹, 포옹보다 키스, 키스보다 SEX가 많이 찬다">{contactSteps.map((s, i) => <li key={s} style={{ "--k": i } as CSSProperties}><span />{s}</li>)}</ol>
              <Rows rows={guideTypes} className="tight" />
            </>}
          </Card>,
        }))} />
      </Sec>
      <Sec title="에녹 : SENTA7의 세 사람" center>
        <Switcher label="에녹 : SENTA7의 세 사람" cols={3} items={leads.map(l => {
          const p = data.people.find(x => x.name === l.name);
          const first = p?.images[0];
          return {
            key: l.name,
            node: <Card pic={first ? <Pic src={data.imageBase + first} alt={l.name} ratio="4/5" focus={p?.focus ?? null} /> : <div className="pic empty" />} title={l.name} sub={l.basic}>
              <Dots items={l.points} />
              <Link to="/people" search={{ person: l.name }} className="btn btn-line">프로필 보기<ArrowRight aria-hidden /></Link>
            </Card>,
          };
        })} />
      </Sec>
    </div>
  </>;
}
