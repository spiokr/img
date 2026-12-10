import { createFileRoute } from "@tanstack/react-router";
import { useState, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
import { Dots, G, Logo, Page, Rows, Sec } from "@/components/s7";
import { pageHead } from "@/lib/chapters";
import { contactNotes, contacts, costs, energyAfter, gradeNotes, gradeRates, grades, guideTypes, levels, recovery, wingsFacts } from "@/lib/s7";

export const Route = createFileRoute("/rules")({
  head: () => pageHead("가이딩", "가이딩 에너지가 차고 줄어드는 규칙. 회복 계산기, 게이지 단계, 접촉 단계별 가이딩량", "item_kina", "/rules"), component: Rules,
});

function levelOf(v: number) { return levels.find(l => v >= l.from && v <= l.to) ?? levels[0]; }

function Calculator() {
  const [now, setNow] = useState(60);
  const [spent, setSpent] = useState(10);
  const [rate, setRate] = useState(98.2);
  const after = energyAfter(now, spent, rate);
  const fields = [
    { title: "센티넬의 지금 에너지", value: now, set: setNow, min: 0, max: 100, step: 1 },
    { title: "가이드가 쓴 양", value: spent, set: setSpent, min: 1, max: 20, step: 1 },
    { title: "두 사람의 매칭률", value: rate, set: setRate, min: 0, max: 100, step: 0.1 },
  ];
  return <div className="calc">
    <div className="calc-in">{fields.map(f => <label key={f.title}><span>{f.title}<b>{f.value}%</b></span>
      <input type="range" min={f.min} max={f.max} step={f.step} value={f.value} onChange={e => f.set(Number(e.target.value))} /></label>)}</div>
    <div className="calc-out">
      <p className="calc-num" aria-live="polite"><span>{now}%</span><i aria-hidden>→</i><strong>{after}%</strong></p>
      <div className="bar" role="meter" aria-label="가이딩 뒤 에너지" aria-valuemin={0} aria-valuemax={100} aria-valuenow={after}><span className="bar-was" style={{ width: `${now}%` }} /><span className="bar-now" style={{ width: `${after}%` }} /></div>
      <p className="calc-note">+{recovery(spent, rate)}% 회복 · {levelOf(after).key} 구간</p>
      <button type="button" className="btn btn-line" onClick={() => { setNow(60); setSpent(10); setRate(98.2); }}><RotateCcw aria-hidden />에녹과 마키아 예시로 되돌리기</button>
    </div>
  </div>;
}

function Gauge() {
  const [at, setAt] = useState(0);
  const l = levels[at] ?? levels[0];
  return <div className="gauge">
    <div className="gauge-bar" role="tablist" aria-label="게이지 단계">
      {levels.map((x, i) => <button key={x.key} type="button" role="tab" aria-selected={i === at} className={`seg seg-${i}`} style={{ "--w": Math.max(x.to - x.from + 1, 9) } as CSSProperties} onClick={() => setAt(i)}><span>{x.key}</span></button>)}
    </div>
    <div className="gauge-info" key={l.key} role="tabpanel"><strong>{l.key}</strong><span className="gauge-range">{l.range}</span><p>{l.text}</p></div>
  </div>;
}

function Rules() {
  return <Page title="가이딩" note="몰라도 플레이할 수 있어요. 궁금할 때만 펼쳐 보세요">
    <Sec id="energy" title="가이딩 에너지">
      <div className="duo">
        <div className="stack">
          <p><G t="가이드가 ‘가이딩하겠다’고 마음먹었을 때만 찬다. 손을 잡거나 키스만 해서는 차지 않는다" skip={["가이드", "가이딩"]} /></p>
          <p>줄어드는 것도 센티넬이 능력을 쓸 때뿐이라, 다치거나 지쳐도 그대로다</p>
          <p className="formula">찬 양 = 가이드가 쓴 양 × 매칭률</p>
        </div>
        <Calculator />
      </div>
    </Sec>
    <Sec id="gauge" title="에너지가 떨어지면" lede="단계를 눌러 보세요">
      <Gauge />
    </Sec>
    <div className="duo-sec">
      <Sec id="cost" title="능력을 쓰면 줄어드는 양">
        <Rows head={["능력 사용", "소모량"]} rows={costs} />
        <p className="mini-title">등급이 낮을수록 더 많이 든다</p>
        <ul className="rates">{gradeRates.map(([g, r]) => <li key={g}><strong>{g}급</strong><span>{r}</span></li>)}</ul>
      </Sec>
      <Sec id="contact" title="접촉 단계별 가이딩량">
        <table className="rows contact">
          <thead><tr><th scope="col">단계</th><th scope="col">여럿에게</th><th scope="col">1인형</th></tr></thead>
          <tbody>{contacts.map(c => <tr key={c.key}>
            <th scope="row"><b>{c.key}</b>{c.name}</th>
            <td><span className="meter" style={{ "--v": c.many } as CSSProperties} />{c.many}%</td>
            <td>{c.one === null ? "-" : <><span className="meter strong" style={{ "--v": c.one } as CSSProperties} />{c.one}%</>}</td>
          </tr>)}</tbody>
        </table>
        <Dots items={contactNotes} />
      </Sec>
    </div>
    <div className="duo-sec">
      <Sec id="grade" title="센티넬 등급">
        <Rows rows={grades.map(([g, t]) => [`${g}급`, t])} />
        <Dots items={gradeNotes} />
      </Sec>
      <Sec id="types" title="가이드 유형" lede="가이드에게는 등급이 없다">
        <Rows rows={guideTypes} />
      </Sec>
    </div>
    <Sec id="wings" title="WINGS" lede="센티넬용 응급 주사">
      <Logo name="wings" alt="WINGS" w={1176} h={1165} className="mark" />
      <div className="narrow"><Rows rows={wingsFacts} /></div>
    </Sec>
  </Page>;
}
