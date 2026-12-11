import { queryOptions } from "@tanstack/react-query";

/* ------------------------------------------------------------------ */
/* addresses                                                            */
/* ------------------------------------------------------------------ */
export const teapotUrl = "https://teapotchat.com/character/ykEZyTSBv8vsPZ59VX2D";
export const soramUrl = "https://litt.ly/soram_";
const repo = "https://cdn.jsdelivr.net/gh/spiokr/img";
export const sceneBase = `${repo}@main/senga/`;
export const logoBase = `${repo}@c674a38/senga/logo_t/`;
export const scene = (file: string) => `${sceneBase}${file.includes(".") ? file : `${file}.webp`}`;
export const logo = (name: string) => `${logoBase}${name}.svg`;
/** jsDelivr gh address → raw.githubusercontent address (used when the first host fails) */
export function fallbackUrl(url: string) {
  return url.replace(/^https:\/\/cdn\.jsdelivr\.net\/gh\/([^/]+)\/([^/@]+)@([^/]+)\//, "https://raw.githubusercontent.com/$1/$2/$3/");
}
const dataUrls = [`${repo}@main/senga/data/senta7.json`, "https://raw.githubusercontent.com/spiokr/img/main/senga/data/senta7.json"];

/* ------------------------------------------------------------------ */
/* people                                                               */
/* ------------------------------------------------------------------ */
export type Field = { label: string; value: string };
export type Person = {
  name: string; en: string; zh: string; ja: string;
  group: string; side: Side;
  basic: string; role: string; intro: string;
  fields: Field[]; relations: [string, string][]; tags: string[];
  images: string[]; sizes: [number, number][]; focus: [number, number] | null;
};
export type S7 = { imageBase: string; people: Person[]; cities: [string, string, string][]; glossary: Record<string, string> };

export const sides = ["센티나 연합국", "센타7지부", "아르덴 시", "카루다"] as const;
export type Side = (typeof sides)[number];
/** Display order follows the chain of command: nation and SENTA headquarters, branch command, then each unit. Never group people by their role in one story. */
export const groupOrder: [string, Side, string][] = [
  ["센타·정부", "센티나 연합국", "정부 · 센타 본부"],
  ["간부", "센타7지부", "간부"],
  ["특수작전부 1팀", "센타7지부", "특수작전부 1팀"],
  ["특수작전부 2팀", "센타7지부", "특수작전부 2팀"],
  ["가이드관리부·의료동", "센타7지부", "가이드관리부 · 의료동"],
  ["치안부·재난구조부", "센타7지부", "치안부 · 재난구조부"],
  ["장벽·기술·관제·감찰", "센타7지부", "장벽 · 기술 · 관제 · 감찰"],
  ["지부 밖 사람들", "아르덴 시", "아르덴 시 사람들"],
  ["카루다 지도부", "카루다", "카루다 지도부"],
  ["카루다 가르드", "카루다", "가르드"],
  ["카루다 전투부대", "카루다", "카루다 전투부대"],
];
/** Card job titles that the data does not carry in a short form */
const roleFix: Record<string, string> = {
  에녹: "특수작전부 2팀 팀장", 타린: "특수작전부 1팀 · 재활 중", 마키아: "에녹 전담 가이드",
  웨시: "가르드 교란조", 량: "가르드 교란조", 군트: "가르드 방어", 에스카: "가르드 정찰",
  예딘: "2부대장", 다슈: "3부대장", 샤울라: "1부대 선봉", 하말: "2부대 관측 · 저격", 사비크: "3부대 침투조", 엘나스: "2부대 공중 강습조장",
};
/** Sentences that must never reach the page */
const hidden: Record<string, RegExp> = { 차태건: /능력/, 테오: /능력/, 니코: /후각/, 나정오: /알려져/ };

const str = (v: unknown) => (typeof v === "string" ? v : "");
function sentences(text: string) {
  const out: string[] = [];
  let depth = 0, cur = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    cur += c;
    if (c === "(") depth++;
    if (c === ")") depth = Math.max(0, depth - 1);
    if (c === "." && depth === 0 && (i === text.length - 1 || text.charAt(i + 1) === " ")) { out.push(cur.trim()); cur = ""; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function parseBody(name: string, body: string) {
  const rx = hidden[name];
  const fields: Field[] = [];
  const relations: [string, string][] = [];
  const tags: string[] = [];
  let section = "";
  for (const raw of body.split("\n")) {
    const head = /^\*\*(.+)\*\*$/.exec(raw.trim());
    if (head) { section = (head[1] ?? "").trim(); continue; }
    const line = raw.trim().replace(/\(공개용\)/g, "").replace(/\*\*/g, "");
    if (!line || line === "---" || /[([]\s*비밀|비밀\s*[)\]]/.test(line)) continue;
    const m = /^- ([^:：=]{1,14})[:：]\s*(.+)$/.exec(line);
    // "- 당신 = 연인 / 마키아 = ..." under a 관계 heading has no label of its own
    const bare = !m && section === "관계" && line.startsWith("- ") ? line.slice(2) : "";
    if (!m && !bare) continue;
    const label = m ? (m[1] ?? "").trim() : "관계";
    let value = (m ? (m[2] ?? "") : bare).trim();
    if (rx) value = sentences(value).filter(s => !rx.test(s)).join(" ");
    value = value.replace(/\s*태그\s*((?:#\S+\s*)+)$/, (_, t: string) => { tags.push(...t.trim().split(/\s+/)); return ""; }).trim();
    if (!value) continue;
    if (label === "태그") { tags.push(...value.split(/\s+/).filter(t => t.startsWith("#"))); continue; }
    if (label === "관계") {
      for (const part of value.split(" / ")) {
        const at = part.indexOf(" = ");
        relations.push(at > 0 ? [part.slice(0, at).trim(), part.slice(at + 3).trim()] : ["", part.trim()]);
      }
      continue;
    }
    fields.push({ label, value });
  }
  return { fields, relations, tags: tags.map(t => t.replace(/^#/, "")) };
}

export function normalize(raw: unknown): S7 {
  const r = (raw ?? {}) as Record<string, unknown>;
  const sideOf = new Map(groupOrder.map(([g, s]) => [g, s]));
  const people = (Array.isArray(r["people"]) ? (r["people"] as unknown[]) : []).map((p): Person => {
    const o = (p ?? {}) as Record<string, unknown>;
    const name = str(o["name"]);
    const group = str(o["group"]);
    const line = str(o["line"]).split("|").map(s => s.trim());
    const summary = str(o["summary"]).split("|").map(s => s.trim());
    const body = parseBody(name, str(o["body"]));
    if (!body.fields.length && summary[1]) body.fields.push({ label: "인물 정보", value: summary[1] });
    const f = o["focus"];
    const focus = Array.isArray(f) && f.length === 2 && f.every(n => typeof n === "number") ? ([f[0], f[1]] as [number, number]) : null;
    return {
      name, en: str(o["en"]), zh: str(o["zh"]), ja: str(o["ja"]), group, side: sideOf.get(group) ?? "아르덴 시",
      basic: line[0] || summary[0] || "", role: roleFix[name] ?? line[1] ?? "", intro: line.length > 2 ? (line[2] ?? "") : "",
      ...body,
      images: Array.isArray(o["images"]) ? (o["images"] as unknown[]).filter((x): x is string => typeof x === "string") : [],
      sizes: Array.isArray(o["wh"]) ? (o["wh"] as unknown[]).map(x => (Array.isArray(x) && typeof x[0] === "number" && typeof x[1] === "number" && x[1] > 0 ? [x[0], x[1]] : [832, 1216]) as [number, number]) : [],
      focus,
    };
  }).filter(p => p.name);
  const rank = new Map(groupOrder.map(([g], i) => [g, i]));
  people.sort((a, b) => (rank.get(a.group) ?? 99) - (rank.get(b.group) ?? 99));
  const cities = (Array.isArray(r["cities"]) ? (r["cities"] as unknown[]) : []).filter((c): c is unknown[] => Array.isArray(c)).map(c => [str(c[0]), str(c[1]), str(c[2])] as [string, string, string]);
  const g = (r["glossary"] ?? {}) as Record<string, unknown>;
  const glossary = Object.fromEntries(Object.entries(g).filter((e): e is [string, string] => typeof e[1] === "string"));
  return { imageBase: str(r["imageBase"]), people, cities, glossary };
}
async function load(): Promise<S7> {
  for (const url of dataUrls) {
    try { const res = await fetch(url); if (res.ok) return normalize(await res.json()); } catch { /* next host */ }
  }
  return { imageBase: "", people: [], cities: [], glossary: {} };
}
export const s7Query = queryOptions({ queryKey: ["s7"], queryFn: load, staleTime: Infinity });

/** Photo rows for a profile: a landscape picture takes the full width, portraits sit two to a row, a leftover portrait is centred. */
export type ShotRow = { kind: "wide" | "pair" | "solo"; items: { file: string; index: number; w: number; h: number }[] };
export function shotRows(images: string[], sizes: [number, number][]): ShotRow[] {
  const rows: ShotRow[] = [];
  let waiting: ShotRow["items"][number] | null = null;
  images.forEach((file, index) => {
    const [w, h] = sizes[index] ?? [832, 1216];
    const item = { file, index, w, h };
    if (w / h >= 1.15) rows.push({ kind: "wide", items: [item] });
    else if (waiting) { rows.push({ kind: "pair", items: [waiting, item] }); waiting = null; }
    else waiting = item;
  });
  if (waiting) rows.push({ kind: "solo", items: [waiting] });
  return rows;
}

export function searchPeople(people: Person[], side: string, query: string) {
  const q = query.trim().toLowerCase();
  return people.filter(p => (side === "전체" || p.side === side) && (!q || `${p.name} ${p.en} ${p.zh} ${p.ja} ${p.role} ${p.group}`.toLowerCase().includes(q)));
}

/* ------------------------------------------------------------------ */
/* images                                                               */
/* ------------------------------------------------------------------ */
/**
 * object-position that brings the face (focus, 0–100 % of the picture) to the middle of the box
 * across and `at` of the way down. w/h is the picture, box is the box's width/height ratio.
 */
export function facePosition(w: number, h: number, box: number, focus: readonly [number, number] | null, at = 0.36) {
  if (!focus) return w > h ? "50% 28%" : "50% 16%";
  const own = w / h;
  const iw = own >= box ? own / box : 1;       // picture width in box widths
  const ih = own >= box ? 1 : box / own;       // picture height in box heights
  const axis = (f: number, target: number, len: number) => (len - 1 < 1e-6 ? 50 : Math.round(Math.min(1, Math.max(0, ((f / 100) * len - target) / (len - 1))) * 1000) / 10);
  return `${axis(focus[0], 0.5, iw)}% ${axis(focus[1], at, ih)}%`;
}

/* ------------------------------------------------------------------ */
/* glossary                                                             */
/* ------------------------------------------------------------------ */
export type GlossPart = string | { term: string; desc: string };
/** First appearance of each glossary word in a text, longest words first */
export function glossParts(text: string, glossary: Record<string, string>, skip: readonly string[] = []): GlossPart[] {
  const terms = Object.keys(glossary).filter(t => !skip.includes(t)).sort((a, b) => b.length - a.length);
  if (!terms.length) return [text];
  const rx = new RegExp(terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
  const used = new Set<string>();
  const parts: GlossPart[] = [];
  let last = 0;
  for (const m of text.matchAll(rx)) {
    const t = m[0], at = m.index ?? 0;
    if (used.has(t)) continue;
    used.add(t);
    if (at > last) parts.push(text.slice(last, at));
    parts.push({ term: t, desc: glossary[t] ?? "" });
    last = at + t.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/* ------------------------------------------------------------------ */
/* copy: home                                                           */
/* ------------------------------------------------------------------ */
export const work = {
  title: "에녹 : SENTA7",
  line: "내 센티넬 애인이 98.2% 매칭 가이드와 동거를 시작했다",
  caption: ["당신의 연인 에녹의 칫솔", "그 옆에 생긴 또 하나의 칫솔"],
  lede: "당신의 남자친구 ‘에녹’에게 새로운 가이드 ‘마키아’가 생겼다",
};
export const basics = [
  {
    key: "센티넬", image: "guide_tarin_power2.png", w: 1216, h: 832, alt: "푸른 불꽃을 다루는 센티넬",
    def: "60년 전부터 나타난 신인류",
    points: [
      "사람마다 다른 초능력을 가졌고, 군사적으로 쓸모가 클수록 높게 평가받는다",
      "센티나 연합국의 센티넬은 모두 센티넬관리국 ‘센타’ 소속이다",
      "능력을 쓸수록 가이딩 에너지가 줄어든다",
      "가이딩 에너지는 식사와 수면으로도 차지만 아주 느리고, 바닥나면 목숨이 위험해서 센티넬은 보통 가이드와 페어로 움직인다",
    ],
  },
  {
    key: "가이드", image: "guiding.webp", w: 960, h: 657, alt: "센티넬의 손을 잡고 가이딩하는 가이드",
    def: "센티넬의 가이딩 에너지를 채워 주는 사람",
    points: [
      "주로 몸이 닿는 방식으로 가이딩하지만, 가이드에게 ‘가이딩하겠다’는 의지가 없으면 아무리 닿아도 소용없다",
      "닿는 면적이 넓을수록 많이 찬다",
      "가이드는 등급 없이 세 유형으로 나뉜다",
    ],
  },
  {
    key: "KINA", image: "item_kina.webp", w: 800, h: 800, alt: "손목에 차는 청록색 KINA 밴드",
    def: "손목시계형 AI 비서",
    points: ["센타 소속이면 누구나 24시간 차는 필수 기기", "가이딩 에너지 확인, 전화, 출동 호출이 모두 여기로 온다"],
  },
] as const;
export const contactSteps = ["손잡기", "포옹", "키스", "SEX"] as const;
export const guideTypes = [
  ["방사형", "닿지 않고도 여럿에게, 아주 드묾"],
  ["다인형", "닿은 여럿에게 한꺼번에, 가이딩실의 주력"],
  ["1인형", "한 명에게 집중해 가장 많이 넘김"],
] as const;
export const leads = [
  { name: "에녹", basic: "36세 · 205cm · A급 센티넬", points: ["당신의 남자친구", "A급 센티넬", "특수작전부 2팀 팀장"] },
  { name: "마키아", basic: "28세 · 178cm · 가이드", points: ["에녹 전담 새 가이드", "에녹과 궁합(매칭률) 98.2%", "에녹의 동거인", "센티넬 ‘타린’의 연인"] },
  { name: "타린", basic: "33세 · 212cm · B급 센티넬", points: ["가이드 마키아의 연인", "현재 부상으로 재활치료 중", "에녹의 후배"] },
] as const;

/* ------------------------------------------------------------------ */
/* copy: world                                                          */
/* ------------------------------------------------------------------ */
export const districts = [
  ["센트럴", "초고층 업무지구. 홀로그램 광고와 드론 배송등이 밤하늘을 채운다"],
  ["구시가", "오래된 석조 건물과 돌길. 옛 방벽은 전망대가 됐고 주말마다 벼룩시장이 선다"],
  ["강변", "산책로와 트램, 카페가 이어지는 리버사이드. 센타7지부는 강 건너편에 있다"],
  ["야시장 거리", "길거리 음식과 오락실, 홀로 네컷 부스가 모인 상점가"],
  ["동부 산업구역", "공장과 창고, 화물역이 모인 곳"],
] as const;
export const branchStats = [["상주 인원", 2740, "명"], ["센티넬", 186, "명"], ["가이드", 74, "명"]] as const;
export const places = [
  { key: "로비", image: "bg_lobby", text: "본관 1층. 민원 창구와 카페가 있다" },
  { key: "상황실", image: "bg_control", text: "본관 13~15층. 벽 전체가 아르덴 시 지도다" },
  { key: "옥상", image: "bg_rooftop", text: "수직이착륙기가 뜨고 내리는 이착륙장 2면" },
  { key: "가이딩실", image: "bg_guidingroom", text: "의료동 4층. 방음이 되는 작은 방 8개" },
  { key: "BLOCK-6", image: "bg_block6", text: "훈련동 안에 지은 도시 한 블록. 축구장 두 개 크기" },
  { key: "관사", image: "bg_quarters", text: "생활동 A동 11층. 에녹과 마키아가 같이 산다" },
] as const;
export const floors = [
  ["16~21층", "행정 · 교육 · 부장 집무실 · 지부장실"], ["13~15층", "상황실"], ["11~12층", "특수작전부 (2팀 사무실은 12층 창가)"],
  ["9~10층", "가이드관리부 · 센티넬관리부"], ["5~8층", "정보수사부 · 치안부 · 재난구조부"], ["4층", "감찰실"],
  ["2~3층", "브리핑실 · 대회의실"], ["1층", "로비 · 민원 · 카페"], ["지하", "장비고 · WINGS 보관소 · 차량기지 · 비상벙커"],
] as const;
export const shops = [
  { key: "MORROW", kind: "24시간 다이너", image: "bg_morrow", w: 1280, h: 717, text: "지부 정문에서 걸어서 7분. 새벽이면 야간조 요원들이 전투복 차림으로 졸고 있다" },
  { key: "BLUE HOUR", kind: "강변 바", image: "bg_bluehour", w: 932, h: 524, text: "푸른 조명만 낮게 켜 둔 조용한 바. 오래된 재즈가 흐른다" },
  { key: "NANA", kind: "국숫집", image: "bg_nana", w: 1280, h: 717, text: "카운터 여덟 자리가 전부인 국수 · 밥집. 나나 할머니가 국자를 든 채 안부를 묻는다" },
  { key: "SALT & IRON", kind: "고깃집", image: "bg_saltiron", w: 1280, h: 717, text: "철판 연기가 자욱한 큰 고깃집. 부서 회식은 늘 여기서 한다" },
] as const;
export const timeline = [
  ["2116", "첫 센티넬이 나타남"], ["2126", "전설의 특공팀 「문백」 활약"],
  ["2130~40", "능력 범죄와 폭주 사고가 늘고, 가이드를 억지로 부리던 시절"],
  ["2140", "매칭률 검사가 생기고 센타가 자리 잡음. 가이드 동의권과 면허도 이때"],
  ["2146", "카루다 독립"], ["2176", "지금. 센티넬과 가이드는 사회 제도의 일부"],
] as const;
export const salaries = [["S급", "20억~40억"], ["A급", "3억~6억"], ["B급", "1억 5천~2억 5천"], ["C급", "8천~1억 2천"], ["D급 이하", "5천~7천"]] as const;
export const leadSalaries = [["에녹", "약 5억 5천"], ["마키아", "9호봉, 약 2억 8,700만"], ["타린", "약 1억 8천 + 부상 보상금"]] as const;
export const payNotes = [
  "출동수당은 1회 30만~500만, 부상 보상금은 따로 나온다",
  "가이드는 호봉제. 1호봉 4,800만에서 30호봉 1억 1,760만까지",
  "전담 가이드는 담당 센티넬 연봉의 40%, 공용 가이드는 건당 수당을 받는다",
] as const;

/* ------------------------------------------------------------------ */
/* copy: guiding                                                        */
/* ------------------------------------------------------------------ */
export const recovery = (spent: number, rate: number) => Math.round(spent * (rate / 100) * 10) / 10;
export const energyAfter = (now: number, spent: number, rate: number) => Math.min(100, Math.round((now + recovery(spent, rate)) * 10) / 10);
export const levels = [
  { key: "안정", range: "71~100%", from: 71, to: 100, text: "평소 상태" },
  { key: "주의", range: "41~70%", from: 41, to: 70, text: "피로가 쌓인다" },
  { key: "위험", range: "21~40%", from: 21, to: 40, text: "두통이 오고 감각이 예민해진다" },
  { key: "위급", range: "1~20%", from: 1, to: 20, text: "폭주할 위험이 있다" },
  { key: "BLACK", range: "0%", from: 0, to: 0, text: "그 자리에서 쓰러진다" },
] as const;
export const costs = [["가볍게 쓰면", "-1~2%"], ["일반 전투", "-3~5%"], ["고출력", "-6~10%"], ["한계 출력", "-11~20%"]] as const;
export const gradeRates = [["S", "×0.5"], ["A", "×1"], ["B", "×1.5"], ["C", "×1.8"], ["D", "×2"]] as const;
export const contacts = [
  { key: "L0", name: "닿지 않음", many: 2, one: null },
  { key: "L1", name: "손잡기", many: 3, one: 4 },
  { key: "L2", name: "포옹 · 키스", many: 6, one: 8 },
  { key: "L3", name: "긴 전신 밀착", many: 10, one: 13 },
  { key: "L4", name: "SEX", many: 15, one: 20 },
] as const;
export const contactNotes = [
  "한 번에 넘길 수 있는 최대치. L0은 방사형 가이드만 할 수 있다",
  "L4는 가이딩용 콘돔을 쓸 때의 수치이고, 일반 콘돔을 쓰면 L3로 떨어진다",
  "이 세계는 남성도 임신할 수 있어서 남남이든 남녀든 피임은 누구나 챙긴다",
] as const;
export const grades = [["S", "센타 전체에 12명뿐인 수장급"], ["A", "정예부대의 주력"], ["B", "숙련 요원"], ["C", "보조 전투 · 구조"], ["D", "능력에 맞는 국가공무원"]] as const;
export const gradeNotes = [
  "센티넬은 능력이 생기면 몸이 크게 자라 대개 180~250cm, 가이드는 일반인 체격 그대로다",
  "C · D급은 보통 잠과 고열량 식사로 회복하고, B · C급은 사내 가이드에게 가이딩을 받는다",
] as const;
export const wingsFacts = [["효과", "놓자마자 가이딩 에너지 +20%"], ["간격", "6시간 간격, 하루 2번까지"], ["주의", "남용하면 중독되고, BLACK 상태에는 듣지 않는다"]] as const;

/* ------------------------------------------------------------------ */
/* copy: work page                                                      */
/* ------------------------------------------------------------------ */
export const relations = [
  { a: "당신", b: "에녹", mark: "♥", text: "연인" },
  { a: "에녹", b: "마키아", mark: "·", text: "센티넬과 전담 가이드, 동거인. 매칭률 98.2%" },
  { a: "마키아", b: "타린", mark: "♥", text: "연인" },
  { a: "에녹", b: "타린", mark: "·", text: "특수작전부 선후배" },
] as const;
export const intros = [
  { title: "이사하는 날", text: "마키아가 에녹의 관사로 들어오는 날, 당신의 KINA로 타린 배정 알림이 옵니다", note: "가이드나 센티넬로만 시작" },
  { title: "석 달 뒤 · 현관 앞", text: "연락이 끊긴 마키아를 찾아 타린이 집까지 왔고, 셋이 다투는 와중에 당신이 들어섭니다", note: "" },
  { title: "크리스마스 야시장", text: "아르덴 시 야시장에서 에녹과 마키아가 이미 범인과 싸우고 있습니다", note: "" },
  { title: "한 달 뒤 · 거실 소파", text: "집에 들어서니 훈련을 마친 에녹과 마키아가 거실에서 가이딩 중입니다", note: "수위가 높은 장면으로 시작" },
  { title: "자유 도입부", text: "시작 장면을 직접 정합니다", note: "" },
] as const;
export const personas = [
  ["가이드 연인", "에녹의 연인이자 센타7지부 가이드", "도입부 1·2·3번"],
  ["센티넬 연인", "에녹의 연인이자 센타7지부 센티넬", "도입부 1·2·3번"],
  ["일반인 연인", "능력이 없는 에녹의 연인", "도입부 2·3번"],
  ["전입 온 요원", "오늘 센타7지부로 전입 와서 세 사람을 처음 만나는 요원", "도입부 5번"],
] as const;
export const keywordGroups = [
  { title: "전용", items: [
    ["!검색 단어", "모르는 단어를 KINA로 찾아봅니다"], ["!교대", "지금 이 자리에 없는 인물이 같은 시각에 무엇을 하는지 봅니다"],
    ["!사건", "지금 장면에 출동 사건이 하나 생깁니다"], ["!가이딩", "지금 장면에서 바로 가이딩을 시작합니다"],
    ["!윙즈 이름", "그 인물에게 응급 주사 WINGS를 놓습니다"], ["!훈련", "훈련동 BLOCK-6에서 훈련을 한 판 합니다"],
    ["!풀문", "지금 상황에 대한 SNS 반응을 봅니다"], ["!회식", "부서 회식 장면으로 넘어갑니다"],
  ] },
  { title: "시스템", items: [
    ["!수치", "등장인물 모두의 가이딩 에너지를 한 번에 확인합니다"], ["!기록", "지금까지의 이야기를 정리해 줍니다"],
    ["!깡", "캐릭터가 이상해졌을 때 원래 모습으로 되돌립니다"], ["!재배치", "자세나 위치가 꼬였을 때 다시 정리합니다"],
    ["!하드리밋", "유저노트에 적어 둔 NG를 다시 되새깁니다"], ["포커스:이름", "그 인물에게만 집중해서 이야기를 이어 갑니다"],
  ] },
  { title: "편의", items: [
    ["!진행", "이야기를 다음 장면으로 넘깁니다"], ["!뭐해", "내가 없는 동안 캐릭터가 보낸 일상을 보여 줍니다"],
    ["!해봐", "AI가 내 대사와 행동까지 이어서 진행합니다"], ["!저수위", "장면의 수위를 낮춥니다"], ["!고수위", "장면의 수위를 올립니다"],
  ] },
  { title: "훔쳐보기", items: [
    ["!속마음", "캐릭터의 일기를 엿봅니다"], ["!검색기록", "캐릭터의 KINA 검색 기록을 봅니다"], ["!쇼핑", "캐릭터의 드론배송 구매 목록을 봅니다"],
    ["!훔쳐보기", "캐릭터의 KINA 화면을 몰래 들여다봅니다"], ["!관음", "다른 커플의 밤을 엿봅니다"],
  ] },
  { title: "이벤트", items: [
    ["!데이트", "아르덴 시 데이트 코스 세 곳을 추천받습니다"], ["!네컷사진", "홀로 네컷 부스에서 함께 사진을 찍습니다"],
    ["!꿈", "캐릭터가 꾼 꿈을 보여 줍니다"], ["!야벤트", "야한 돌발 이벤트가 일어납니다"], ["!못방", "나갈 수 없는 방에 함께 갇힙니다"],
    ["!뿅뿅", "취한 듯 헤롱헤롱한 상태가 됩니다"], ["!스토커", "스토커 DM 사건이 일어납니다"], ["!플레이", "플레이를 시작합니다"],
  ] },
] as const;
