import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, Count, Dots, Fold, G, Logo, Page, Pic, Rows, Sec, Switcher } from "@/components/s7";
import { pageHead } from "@/lib/chapters";
import { branchStats, districts, floors, leadSalaries, payNotes, places, s7Query, salaries, scene, shops, timeline } from "@/lib/s7";

export const Route = createFileRoute("/world")({
  head: () => pageHead("세계", "센티나 연합국과 아르덴 시, 센타7지부의 시설과 단골 가게, 국경 너머 카루다", "bg_city", "/world"), component: World,
});

function Districts() {
  const [at, setAt] = useState(0);
  const d = districts[at] ?? districts[0];
  return <div className="pick">
    <div className="chips" role="tablist" aria-label="아르덴 시의 구역">
      {districts.map(([name], i) => <button key={name} type="button" role="tab" className="chip" aria-selected={i === at} onClick={() => setAt(i)}>{name}</button>)}
    </div>
    <p className="pick-text" key={d[0]} role="tabpanel"><strong>{d[0]}</strong>{d[1]}</p>
  </div>;
}

function World() {
  const { data } = useSuspenseQuery(s7Query);
  return <Page title="세계" note="에녹 : SENTA7의 무대, 2176년의 센티나 연합국">
    <Sec id="sentina" title="센티나 연합국" lede="일곱 시가 연합한 국가">
      <div className="duo">
        <Logo name="sentina_flag" alt="센티나 연합국 국기" w={2496} h={1664} className="flag duo-pic" />
        <table className="rows cities">
          <thead><tr><th scope="col">도시</th><th scope="col">위치</th><th scope="col">센타 지부</th></tr></thead>
          <tbody>{data.cities.map(([name, where, branch]) => { const here = name.startsWith("아르덴"); return <tr key={name} className={here ? "here" : ""}>
            <th scope="row">{name.replace("市", " 시")}</th><td>{where}</td><td>{branch}{here && <span className="tag">이야기의 무대</span>}</td>
          </tr>; })}</tbody>
        </table>
      </div>
    </Sec>

    <Sec id="ardent" title="아르덴 시" lede="센티나 연합국 남쪽 끝, 인구 약 620만의 제2도시">
      <div className="duo">
        <figure className="fig duo-pic"><Pic src={scene("bg_tram")} alt="해 질 녘 아르덴 강변을 달리는 트램과 하늘의 배송 드론" w={1280} h={717} /><figcaption>아르덴 강변을 달리는 트램</figcaption></figure>
        <div className="stack">
          <p><G t="아르덴 강이 도시를 가르고, 강 동쪽 기슭에 센타7지부가 있다" skip={["센타"]} /></p>
          <p><G t="남쪽으로는 카루다와 국경을 맞대고 있다. 두 나라가 각자 세운 장벽 두 겹에 A~D급 센티넬이 늘 배치돼 있다" /></p>
          <Districts />
        </div>
      </div>
    </Sec>

    <Sec id="senta" title="센타7지부" lede="센티넬과 가이드가 일하는 곳">
      <Logo name="senta7_title" alt="SENTA 7" w={1021} h={322} className="mark-wide" />
      <p className="lead-text mid"><G t="센티넬관리국 ‘센타’는 센티넬과 가이드의 등록 · 의료 · 배치를 맡는 국제기관이다. 지부는 1지부부터 7지부까지 있고, 그중 7지부가 아르덴 시에 있다" skip={["센타"]} /></p>
      <ul className="stats">{branchStats.map(([label, n, unit]) => <li key={label}><strong><Count to={n} suffix={unit} /></strong><span>{label}</span></li>)}</ul>
      <Switcher label="센타7지부의 장소" cols={3} items={places.map(p => ({
        key: p.key,
        node: <Card pic={<Pic src={scene(p.image)} alt={`${p.key} 풍경`} w={1280} h={717} />} title={p.key}><p>{p.text}</p></Card>,
      }))} />
      <Fold title="센타7지부 본관 층별 안내"><Rows head={["층", "있는 곳"]} rows={floors} /></Fold>
    </Sec>

    <Sec id="shops" title="센타 직원들의 단골 가게" className="one-line">
      <Switcher label="단골 가게" cols={4} items={shops.map(s => ({
        key: s.key,
        node: <Card pic={<Pic src={scene(s.image)} alt={`${s.key} 가게 안`} w={s.w} h={s.h} ratio="16/10" />} title={s.key} sub={s.kind}><p>{s.text}</p></Card>,
      }))} />
    </Sec>

    <Sec id="karuda" title="카루다" lede="아르덴 남쪽 국경 너머의 나라" className="sand">
      <Logo name="karuda_flag_full" alt="카루다 국기" w={2496} h={1664} className="flag small" />
      <p className="lead-text mid">두 겹의 장벽을 사이에 두고 센티나 연합국과 마주 보고 있다. 30년 전쯤 독립한 뒤로 줄곧 같은 총수가 나라를 이끈다</p>
      <figure className="fig mid"><Pic src={scene("bg_karuda")} alt="서치라이트가 켜진 카루다 쪽 국경 장벽과 철조망" w={1280} h={717} /><figcaption>카루다 쪽에서 본 국경 장벽</figcaption></figure>
      <p className="lead-text mid"><strong className="hl">가르드</strong> 카루다의 9인 정예 부대</p>
    </Sec>

    <Sec id="more" title="더 자세한 기록">
      <Fold title="센티넬과 가이드의 60년 연표"><ol className="years">{timeline.map(([y, t]) => <li key={y}><strong>{y}</strong><span>{t}</span></li>)}</ol></Fold>
      <Fold title="센티넬과 가이드의 급여">
        <p className="fold-note">지금 우리 돈 가치 기준</p>
        <Rows head={["센티넬 등급", "연봉"]} rows={salaries} />
        <Dots items={payNotes} />
        <Rows head={["세 사람", "연봉"]} rows={leadSalaries} />
      </Fold>
    </Sec>
  </Page>;
}
