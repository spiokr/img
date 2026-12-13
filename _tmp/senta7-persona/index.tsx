import { useEffect, useRef } from "react";
import { mountPersona } from "./core";

/** 제복 그림: 깃 spiokr/img의 senga/uniform (큰 그림은 무손실, t/ 아래는 제복 칸용 520px) */
const REV = "3ce46585ab06076b2a25ebd6b909dd581c865d18";
const CDN = `https://cdn.jsdelivr.net/gh/spiokr/img@${REV}/senga/uniform/`;
const RAW = `https://raw.githubusercontent.com/spiokr/img/${REV}/senga/uniform/`;

/** 페르소나 생성기(제복 고르기). 까만 화면의 버튼을 누르면 그 자리에서 열린다. 화면과 동작은 core.ts에 있다. */
export function PersonaGenerator() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => (host.current ? mountPersona(host.current, CDN, RAW) : undefined), []);
  return <div ref={host} style={{ minHeight: "clamp(360px, 62svh, 560px)", background: "#000", borderRadius: 16 }} />;
}
