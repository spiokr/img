// @ts-nocheck
/* SENTA7 페르소나 생성기(제복 고르기)의 화면과 동작.
   작가가 시안에서 확정한 모양을 그대로 옮긴 파일이라 손으로 고치지 않는다.
   사이트 스타일과 섞이지 않게 그림자 DOM 안에 그린다. */
const CSS = ":host{\n  display:block;\n  color-scheme:dark;\n  --background:oklch(0.197 0.032 264.5); --card:oklch(0.243 0.042 266); --raised:oklch(0.285 0.048 266);\n  --text:oklch(0.9 0.012 250); --foreground:oklch(0.968 0.004 236.5); --muted:oklch(0.8 0.022 250);\n  --teal:oklch(0.795 0.126 184.6); --sand:oklch(0.79 0.09 79.9); --kr-red:oklch(0.6 0.19 27);\n  --border:oklch(0.815 0.021 250 / 18%);\n  --primary:var(--teal); --lamp:oklch(0.955 0.012 240); --lamp-edge:oklch(0.52 0.06 262);\n  --ease:cubic-bezier(0.22,1,0.36,1);\n}\n[data-side=\"karuda\"]{--primary:var(--sand); --lamp:oklch(0.95 0.018 80); --lamp-edge:oklch(0.45 0.05 50)}\n*{box-sizing:border-box}\n:host{color:var(--text);font-size:16px;line-height:1.7;-webkit-font-smoothing:antialiased;word-break:keep-all;overflow-wrap:anywhere;text-align:left}\nh1,h2,p,dl,dd,dt,ul{margin:0;padding:0}\nbutton{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}\n:focus-visible{outline:2px solid var(--primary);outline-offset:2px;border-radius:6px}\n\n.pg{display:grid;gap:14px;text-align:left}\n.pg[hidden]{display:none}\n.pg-head{display:grid;gap:10px}\n.pg-title h1{font-size:14px;font-weight:500;color:var(--primary);line-height:1.5;transition:color .4s}\n.pg-title p{font-size:14px;color:var(--muted);line-height:1.5}\n/* 시스템 음성 줄 */\n.sys{display:flex;align-items:flex-start;gap:10px;min-height:calc(3.2em + 26px);padding:12px 14px;border:1px solid var(--border);border-radius:12px;background:var(--card);font-size:16px;line-height:1.6;color:var(--foreground)}\n.sys-mark{flex:none;width:10px;height:10px;margin-top:8px;border-radius:50%;background:var(--primary);position:relative;transition:background-color .4s}\n/* 말하는 동안에만 번진다 */\n.sys.talk .sys-mark::after{content:\"\";position:absolute;inset:0;border-radius:50%;border:2px solid var(--primary);animation:ping 1.1s ease-out infinite}\n@keyframes ping{from{opacity:.8;scale:1}to{opacity:0;scale:2.6}}\n.caret{display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-0.16em;background:var(--primary);animation:blink 1s steps(1) infinite}\n@keyframes blink{50%{opacity:0}}\n\n.pg-body{display:grid;gap:14px;grid-template-areas:\"tabs\" \"stage\" \"tiles\" \"info\"}\n.tabs{grid-area:tabs}.stage{grid-area:stage}.tiles-wrap{grid-area:tiles}.info{grid-area:info}\n\n/* 소속 고르기 */\n.tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;background:var(--card);border-radius:14px}\n.tabs button{height:44px;border:0;border-radius:10px;background:none;color:var(--muted);font-size:15px;transition:background-color .25s,color .25s,transform .12s}\n.tabs button:active{transform:scale(.97)}\n.tabs button[aria-selected=\"true\"]{background:var(--primary);color:var(--background);font-weight:700}\n\n/* 무대 */\n.stage{position:relative;isolation:isolate;overflow:hidden;container-type:size;height:clamp(380px,50svh,540px);border-radius:16px;background:var(--background);border:1px solid var(--border)}\n.lamp{position:absolute;inset:0;z-index:0;\n  background:linear-gradient(in oklab to right,var(--background) 0%,var(--lamp-edge) 21%,var(--lamp) 41%,var(--lamp) 59%,var(--lamp-edge) 79%,var(--background) 100%)}\n.lamp::after{content:\"\";position:absolute;inset:0;background:linear-gradient(to bottom,oklch(0.197 0.032 264.5 / 55%) 0%,transparent 14%,transparent 80%,oklch(0.197 0.032 264.5 / 40%) 100%)}\n.fig{position:absolute;inset:0;z-index:1;mix-blend-mode:multiply;background-repeat:no-repeat;background-size:auto 82%;background-position:50% 16.7%;opacity:0;transition:opacity .4s ease;pointer-events:none;--hw:28.04cqh;\n  -webkit-mask-image:linear-gradient(to right,transparent calc(50% - var(--hw)),#000 calc(50% - var(--hw) + 30px),#000 calc(50% + var(--hw) - 30px),transparent calc(50% + var(--hw)));mask-image:linear-gradient(to right,transparent calc(50% - var(--hw)),#000 calc(50% - var(--hw) + 30px),#000 calc(50% + var(--hw) - 30px),transparent calc(50% + var(--hw)))}\n.fig.on{opacity:1}\n/* 발판 고리 */\n.ring{position:absolute;z-index:2;left:50%;bottom:calc(15% - 30px);width:min(64%,300px);aspect-ratio:300/54;translate:-50% 0;pointer-events:none}\n.ring path{fill:none;stroke:var(--primary);stroke-width:2;stroke-linecap:round;transition:stroke .4s}\n.ring .dash{stroke-dasharray:3 9;opacity:.75;animation:ring-run 9s linear infinite}\n@keyframes ring-run{to{stroke-dashoffset:-240}}\n/* 불러오는 순간의 훑는 빛 */\n.scan{position:absolute;z-index:3;inset-inline:0;top:0;height:22%;pointer-events:none;opacity:0;background:linear-gradient(to bottom,transparent,color-mix(in oklab,var(--primary) 55%,transparent) 88%,var(--primary) 100%)}\n.stage.load .scan{animation:scan .62s var(--ease)}\n@keyframes scan{0%{opacity:.9;transform:translateY(-100%)}100%{opacity:0;transform:translateY(460%)}}\n/* 모서리 표시 */\n.corner{position:absolute;z-index:3;width:18px;height:18px;border:2px solid var(--primary);opacity:.7;pointer-events:none;transition:border-color .4s}\n.corner.a{left:10px;top:10px;border-right:0;border-bottom:0;border-radius:6px 0 0 0}\n.corner.b{right:10px;top:10px;border-left:0;border-bottom:0;border-radius:0 6px 0 0}\n.corner.c{left:10px;bottom:10px;border-right:0;border-top:0;border-radius:0 0 0 6px}\n.corner.d{right:10px;bottom:10px;border-left:0;border-top:0;border-radius:0 0 6px 0}\n/* 이전·다음 */\n.nav{position:absolute;z-index:4;top:46%;translate:0 -50%;display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid var(--border);border-radius:50%;background:oklch(0.197 0.032 264.5 / 70%);color:var(--foreground);backdrop-filter:blur(6px);transition:border-color .2s,color .2s,transform .12s}\n.nav svg{width:20px;height:20px}\n.nav:hover{border-color:var(--primary);color:var(--primary)}\n.nav:active{transform:scale(.92)}\n.nav.prev{left:10px}.nav.next{right:10px}\n/* 남성·여성 */\n.sex{position:absolute;z-index:4;left:50%;bottom:12px;translate:-50% 0;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:oklch(0.197 0.032 264.5 / 82%);backdrop-filter:blur(8px);border:1px solid var(--border)}\n.sex button{min-width:74px;height:38px;padding-inline:14px;border:0;border-radius:999px;background:none;color:var(--muted);font-size:15px;transition:background-color .25s,color .25s}\n.sex button[aria-pressed=\"true\"]{background:var(--primary);color:var(--background);font-weight:700}\n\n/* 제복 고르기 */\n.tiles-wrap{min-width:0}\n.tiles{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;margin-inline:-16px;padding:6px 16px 4px;scroll-padding-inline:16px;cursor:grab}\n.tiles::-webkit-scrollbar{display:none}\n.tiles[data-drag=\"true\"]{cursor:grabbing;scroll-snap-type:none;user-select:none}\n.tile{flex:0 0 104px;display:grid;gap:6px;padding:0;border:0;background:none;text-align:center;scroll-snap-align:start;transition:transform .3s var(--ease)}\n.tile-pic{position:relative;display:block;aspect-ratio:104/150;border-radius:12px;overflow:hidden;border:2px solid transparent;background-color:var(--card);background-size:215% auto;background-position:50% 9%;background-repeat:no-repeat;filter:grayscale(.92) brightness(.6) contrast(1.05);transition:filter .35s,border-color .25s,box-shadow .3s}\n.tile-no{position:absolute;left:5px;top:5px;min-width:26px;padding:0 6px;border-radius:999px;background:oklch(0.197 0.032 264.5 / 78%);font-size:14px;line-height:22px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--foreground)}\n.tile-name{display:block;font-size:14px;line-height:1.35;color:var(--muted);transition:color .25s}\n.tile:hover .tile-pic{filter:grayscale(.4) brightness(.82)}\n.tile[aria-pressed=\"true\"]{transform:translateY(-4px)}\n.tile[aria-pressed=\"true\"] .tile-pic{filter:none;border-color:var(--primary);box-shadow:0 8px 22px oklch(0 0 0 / 45%);outline:4px solid color-mix(in oklab,var(--primary) 22%,transparent)}\n.tile[aria-pressed=\"true\"] .tile-name{color:var(--foreground);font-weight:600}\n.tile:active{transform:scale(.97)}\n\n/* 정보 */\n.info{display:grid;gap:16px;align-content:start;min-width:0}\n.info-head{display:grid;gap:2px}\n.info-no{font-size:15px;font-weight:700;color:var(--primary);font-variant-numeric:tabular-nums;transition:color .4s}\n.info-head h2{font-size:clamp(22px,1vw + 18px,28px);font-weight:700;line-height:1.3;color:var(--foreground)}\n.info-side{font-size:15px;color:var(--muted)}\n.facts{display:grid;gap:10px}\n.facts div{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:baseline;padding-top:10px;border-top:1px solid var(--border)}\n.facts dt{font-size:14px;color:var(--primary);transition:color .4s}\n.facts dd{color:var(--text)}\n.heads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n.heads li{list-style:none;display:grid;padding:8px 4px;border-radius:12px;background:var(--card);text-align:center}\n.heads strong{font-size:20px;line-height:1.3;color:var(--primary);font-variant-numeric:tabular-nums;transition:color .4s}\n.heads span{font-size:14px;color:var(--muted)}\n.prompt{display:grid;gap:10px;padding:14px 16px 16px;border-radius:14px;background:var(--card)}\n.prompt h3{margin:0;font-size:15px;font-weight:600;color:var(--foreground)}\n.prompt p{font-size:15px;line-height:1.65;color:var(--text);user-select:all;overflow-wrap:anywhere;word-break:normal}\n.prompt p .k{color:var(--primary)}\n.sw{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:0;border:0;background:none;text-align:left;font-size:15px;color:var(--text)}\n.sw i{position:relative;flex:none;width:46px;height:28px;border-radius:999px;background:var(--raised);border:1px solid var(--border);transition:background-color .25s}\n.sw i::after{content:\"\";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:var(--muted);transition:transform .25s var(--ease),background-color .25s}\n.sw[aria-checked=\"true\"] i{background:color-mix(in oklab,var(--primary) 35%,var(--raised))}\n.sw[aria-checked=\"true\"] i::after{transform:translateX(18px);background:var(--primary)}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding-inline:18px;border:1px solid var(--border);border-radius:10px;background:transparent;color:var(--foreground);font-size:15px;font-weight:500;white-space:nowrap;transition:background-color .18s,border-color .18s,color .18s,transform .12s}\n.btn:active{transform:scale(.97)}\n.btn-main{background:var(--primary);border-color:var(--primary);color:var(--background);font-weight:700}\n.btn-line{border-color:color-mix(in oklab,var(--primary) 50%,transparent);color:var(--primary)}\n.btn svg{width:17px;height:17px}\n.btn-sm{height:40px;padding-inline:14px;font-size:14px;color:var(--muted)}\n.swap{animation:swap .3s var(--ease)}\n@keyframes swap{from{opacity:0;transform:translateY(8px)}}\n\n\n/* ---------- 은은하게 계속 움직이는 배경 ---------- */\n.pg{position:relative;isolation:isolate}\n.pg::before,.pg::after{content:\"\";position:absolute;z-index:-1;inset:-6% 0;pointer-events:none;will-change:transform;transition:opacity 1.6s ease}\n.pg:not(.lit)::before,.pg:not(.lit)::after{opacity:0}\n.pg::before{background:radial-gradient(38% 34% at 28% 30%,color-mix(in oklab,var(--primary) 17%,transparent),transparent 70%);animation:glow-a 26s ease-in-out infinite alternate;transition:background .6s}\n.pg::after{background:radial-gradient(44% 40% at 76% 72%,oklch(0.42 0.13 285 / 24%),transparent 70%);animation:glow-b 34s ease-in-out infinite alternate}\n[data-side=\"karuda\"].pg::after{background:radial-gradient(44% 40% at 76% 72%,oklch(0.45 0.14 25 / 20%),transparent 70%)}\n@keyframes glow-a{to{transform:translate3d(9%,7%,0) scale(1.18)}}\n@keyframes glow-b{to{transform:translate3d(-10%,-8%,0) scale(1.12)}}\n/* 무대 안: 숨 쉬는 빛과 떠오르는 빛가루 */\n.glow{position:absolute;z-index:0;inset:0;pointer-events:none;background:radial-gradient(42% 46% at 50% 40%,oklch(1 0 0 / 55%),transparent 72%);opacity:.15;animation:breathe 6.5s ease-in-out infinite alternate}\n@keyframes breathe{to{opacity:.7}}\n.motes{position:absolute;z-index:2;inset:0;overflow:hidden;pointer-events:none}\n.motes i{position:absolute;left:var(--x);bottom:-8px;width:calc(var(--s,4px) * 2.6);height:calc(var(--s,4px) * 2.6);border-radius:50%;background:radial-gradient(circle,oklch(1 0 0 / 95%) 0 18%,color-mix(in oklab,var(--primary) 60%,transparent) 38%,transparent 70%);opacity:0;animation:mote var(--t,11s) linear var(--d,0s) infinite}\n@keyframes mote{0%{opacity:0;transform:translate3d(0,0,0)}12%{opacity:.75}80%{opacity:.5}100%{opacity:0;transform:translate3d(var(--w,14px),-104cqh,0)}}\n\n/* ---------- 열릴 때 ---------- */\n/* 줄이 멈춰 서는 자리가 흔들리지 않게, 칸 자체가 아니라 안의 그림과 이름을 움직인다 */\n.tile-pic,.tile-name{animation:deal .46s var(--ease) calc(var(--base,0s) + var(--i,0) * 48ms) backwards}\n@keyframes deal{from{opacity:0;translate:30px 12px;rotate:7deg;scale:.86}}\n.tile-pic::after{content:\"\";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 32%,oklch(1 0 0 / 75%) 50%,transparent 68%);translate:-140% 0}\n.pg.intro .tile-pic::after{animation:glint .75s ease-out calc(1.35s + var(--i,0) * 60ms) both}\n@keyframes glint{to{translate:140% 0}}\n.shine{position:absolute;z-index:5;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 38%,oklch(1 0 0 / 60%) 50%,transparent 62%);translate:-130% 0}\n.pg.intro .shine{animation:glint .9s ease-out 1.25s both}\n.pg.intro .lamp{animation:lamp-on .8s var(--ease) .28s both}\n@keyframes lamp-on{from{clip-path:inset(0 49.6% 0 49.6%);filter:brightness(2.2)}60%{filter:brightness(1.25)}to{clip-path:inset(0 0 0 0);filter:none}}\n.pg.intro .fig.on{animation:fig-in .6s ease .7s backwards}\n@keyframes fig-in{from{opacity:0}}\n.pg.intro .corner{animation:corner-in .5s var(--ease) .6s backwards}\n@keyframes corner-in{from{opacity:0;scale:.3}}\n.pg.intro .ring{animation:ring-in .7s var(--ease) .8s backwards}\n@keyframes ring-in{from{opacity:0;scale:.2 1}}\n.pg.intro .sex,.pg.intro .nav{animation:fade-up .45s var(--ease) 1.15s backwards}\n.pg.intro .tabs{animation:fade-up .45s var(--ease) .6s backwards}\n.pg.intro .sys{animation:fade-up .45s var(--ease) .5s backwards}\n.pg.intro .stage{animation:stage-on 1s ease both}\n@keyframes stage-on{from{background-color:#000;border-color:transparent}}\n.pg.intro .glow,.pg.intro .motes{animation:fig-in .8s ease 1s backwards}\n.pg.intro .info{animation:fade-up .55s var(--ease) 1.3s backwards}\n@keyframes fade-up{from{opacity:0;translate:0 12px}}\n.sparks{position:absolute;z-index:5;inset:0;pointer-events:none}\n.sparks i{position:absolute;left:var(--x);top:var(--y);width:var(--s,14px);height:var(--s,14px);background:#eafffb;filter:drop-shadow(0 0 6px var(--primary));clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);opacity:0}\n.pg.intro .sparks i{animation:spark-pop .8s ease-out var(--d,1s) both}\n@keyframes spark-pop{0%{opacity:0;scale:.2;rotate:0deg}40%{opacity:1;scale:1.15;rotate:40deg}100%{opacity:0;scale:.5;rotate:90deg}}\n\n@media (min-width:980px){\n  .pg{gap:18px}\n  .sys{min-height:calc(1.6em + 26px)}\n  .pg-body{grid-template-columns:minmax(0,340px) minmax(0,1fr) 348px;grid-template-rows:auto 1fr;gap:16px 24px;grid-template-areas:\"info stage tabs\" \"info stage tiles\"}\n  .stage{height:clamp(520px,calc(100svh - 250px),740px)}\n  .tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 10px;overflow:visible;margin:0;padding:4px 0 0;cursor:auto}\n  .tile{flex:none}\n  .tile-pic{aspect-ratio:1/1.04;background-size:190% auto;background-position:50% 10%}\n  .info{padding-top:4px}\n}\n\n/* ---------- 「처음」 화면 맨 아래 구역 (시안용 바탕) ---------- */\n/* 까만 화면 → 버튼을 누르면 그 자리에서 열린다 */\n.pgwrap{margin:0 calc(-1 * var(--gut,16px));padding:16px var(--gut,16px);background:transparent}\n.pgwrap.opening{animation:black-out 1.5s ease both}\n@keyframes black-out{0%,22%{background-color:#000}100%{background-color:transparent}}\n.curtain{display:grid;place-items:center;height:clamp(360px,62svh,560px);background:#000;border-radius:16px}\n.curtain[hidden]{display:none}\n.curtain .btn-main{position:relative;overflow:hidden;height:48px;padding-inline:24px;font-size:16px}\n.curtain .btn-main::after{content:\"\";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,oklch(1 0 0 / 40%) 50%,transparent 60%);translate:-120% 0;animation:btn-sheen 5s ease-in-out infinite;pointer-events:none}\n@keyframes btn-sheen{0%,65%{translate:-120% 0}100%{translate:120% 0}}\n@media (min-width:980px){.pgwrap{margin-inline:0;padding:20px;border-radius:18px}}\n@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}";

const HTML = "<div class=\"pgwrap\" id=\"wrap\">\n<div class=\"curtain\" id=\"curtain\"><button class=\"btn btn-main\" type=\"button\" id=\"openBtn\">페르소나용 가이드 열기</button></div>\n<div class=\"pg\" id=\"pg\" data-side=\"senta\" hidden>\n  <header class=\"pg-head\">\n    <p class=\"sys\" aria-live=\"polite\"><span class=\"sys-mark\" aria-hidden=\"true\"></span><span><span id=\"sys\"></span><i class=\"caret\" aria-hidden=\"true\"></i></span></p>\n  </header>\n\n  <div class=\"pg-body\">\n    <div class=\"tabs\" role=\"tablist\" aria-label=\"소속\">\n      <button role=\"tab\" data-side=\"senta\" aria-selected=\"true\">센타7지부</button>\n      <button role=\"tab\" data-side=\"karuda\" aria-selected=\"false\">카루다국</button>\n    </div>\n\n    <section class=\"stage\" id=\"stage\" aria-label=\"제복\">\n      <div class=\"lamp\"></div>\n      <div class=\"glow\"></div>\n      <div class=\"fig on\" id=\"imgA\" role=\"img\" aria-label=\"특수작전부 센티넬 남성 제복\"></div><div class=\"fig\" id=\"imgB\" role=\"img\" aria-label=\"\"></div>\n      <svg class=\"ring\" viewBox=\"0 0 300 54\" aria-hidden=\"true\"><path d=\"M4 8 A146 42 0 0 0 296 8\"/><path class=\"dash\" d=\"M30 6 A120 30 0 0 0 270 6\"/></svg>\n      <div class=\"motes\" aria-hidden=\"true\"><i style=\"--x:22%;--t:12s;--d:0s;--s:3px\"></i><i style=\"--x:36%;--t:9s;--d:2.5s;--w:-10px\"></i><i style=\"--x:48%;--t:14s;--d:5s;--s:3px;--w:20px\"></i><i style=\"--x:58%;--t:10s;--d:1.2s\"></i><i style=\"--x:67%;--t:13s;--d:6.5s;--s:5px;--w:-16px\"></i><i style=\"--x:78%;--t:11s;--d:3.6s;--s:3px\"></i><i style=\"--x:30%;--t:15s;--d:8s;--w:8px\"></i><i style=\"--x:71%;--t:9.5s;--d:9.2s;--s:3px;--w:-6px\"></i></div>\n      <div class=\"scan\"></div>\n      <div class=\"shine\"></div>\n      <div class=\"sparks\" aria-hidden=\"true\"><i style=\"--x:14%;--y:16%;--d:1s;--s:18px\"></i><i style=\"--x:80%;--y:11%;--d:1.12s\"></i><i style=\"--x:88%;--y:44%;--d:1.26s;--s:11px\"></i><i style=\"--x:9%;--y:58%;--d:1.2s;--s:12px\"></i><i style=\"--x:72%;--y:74%;--d:1.38s;--s:16px\"></i><i style=\"--x:24%;--y:82%;--d:1.48s;--s:10px\"></i><i style=\"--x:50%;--y:6%;--d:1.34s;--s:12px\"></i></div>\n      <i class=\"corner a\"></i><i class=\"corner b\"></i><i class=\"corner c\"></i><i class=\"corner d\"></i>\n      <button class=\"nav prev\" type=\"button\" id=\"prev\" aria-label=\"이전 제복\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 5l-7 7 7 7\"/></svg></button>\n      <button class=\"nav next\" type=\"button\" id=\"next\" aria-label=\"다음 제복\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5l7 7-7 7\"/></svg></button>\n      <div class=\"sex\" role=\"group\" aria-label=\"성별\">\n        <button data-sex=\"m\" aria-pressed=\"true\">남성</button>\n        <button data-sex=\"f\" aria-pressed=\"false\">여성</button>\n      </div>\n    </section>\n\n    <div class=\"tiles-wrap\"><div class=\"tiles\" id=\"tiles\" role=\"group\" aria-label=\"제복 고르기\"></div></div>\n\n    <section class=\"info\" id=\"info\" aria-live=\"polite\"></section>\n  </div>\n</div>\n</div>";

export function mountPersona(host, CDN, RAW) {
"use strict";
var root=host.shadowRoot||host.attachShadow({mode:"open"});
root.innerHTML="<style>"+CSS+"</style>"+HTML;
host.removeAttribute("style");
var ac=new AbortController(),sig={signal:ac.signal},timers=[];
function later(fn,ms){var t=setTimeout(fn,ms);timers.push(t);return t}
/* 사이트 좌우 여백만큼 바깥으로 넓힌다 */
function gut(){var w=host.closest(".wrap");host.style.setProperty("--gut",((w&&parseFloat(getComputedStyle(w).paddingLeft))||16)+"px")}
gut();window.addEventListener("resize",gut,sig);
var KINA="thin translucent teal glass wristband on left wrist";
var U=[
 {n:"01",side:"senta",name:"특수작전부 센티넬",tile:"특수작전부 센티넬",dept:"특수작전부",job:"대테러·인질·접경 작전·카루다 대응",like:"특수부대 같은 곳",place:"본관 11~12층",head:"부장 이사벨 피어스",count:[26,12,180],
  p:"slim fit tailored military combat uniform, white fitted hip-length stand collar uniform jacket with hidden placket, teal piping, black epaulettes, black leather chest harness over jacket, black tactical war belt, slim black trousers, black gloves, black combat boots"},
 {n:"02",side:"senta",name:"특수작전부 작전관·통신관",tile:"작전관·통신관",dept:"특수작전부",job:"대테러·인질·접경 작전·카루다 대응",like:"특수부대 같은 곳",place:"본관 11~12층",head:"부장 이사벨 피어스",count:[26,12,180],
  p:"dark charcoal operator jacket with teal piping, black stand collar shirt, headset around neck, black tactical belt with radio pouch, slim black trousers, black boots"},
 {n:"03",side:"senta",name:"가이드",tile:"가이드",dept:"가이드관리부",job:"모든 가이드의 관리 소속. 근무표와 MATCH 검사",place:"본관 9층",head:"부장 리디아",
  p:"white short guide coat with teal piping, black high collar shirt, teal armband on left arm, white uniform trousers, black ankle boots"},
 {n:"04",side:"senta",name:"치안부 순찰 요원",tile:"치안부 순찰",dept:"치안부",job:"순찰·능력범죄·일반사건·지부 경비",like:"경찰 같은 곳",place:"본관 7층",head:"부장 로웰 그랜트",count:[92,28,650],
  p:"navy blue patrol uniform shirt with teal piping, patrol cap, black tactical belt, handcuffs on belt, navy blue uniform trousers, black boots"},
 {n:"05",side:"senta",name:"재난구조부 구조 요원",tile:"재난구조부",dept:"재난구조부",job:"화재·붕괴·실종·재난",like:"소방·구조대 같은 곳",place:"본관 8층",head:"부장 요한 레스",count:[38,12,310],
  p:"orange rescue uniform jacket with teal piping and reflective stripes, black fitted shirt, rescue harness, black gloves, black cargo trousers, black rescue boots"},
 {n:"06",side:"senta",name:"의료연구부 의사",tile:"의사",dept:"의료연구부",job:"치료·재활·복귀심사·가이딩",place:"의료동",head:"부장 윌렘 모건",count:[18,18,760],
  p:"white doctor coat worn open over teal scrubs, id badge clipped on chest pocket, teal scrub trousers, white sneakers"},
 {n:"07",side:"senta",name:"의료연구부 연구원",tile:"연구원",dept:"의료연구부",job:"WINGS·KINA 연구",place:"의료동 8층 연구실",head:"연구실장 주디스 오스본",count:[18,18,760],
  p:"fitted long white lab coat worn open, dark green collared shirt, teal armband on sleeve, black trousers, black shoes"},
 {n:"08",side:"senta",name:"정보수사부 수사관·관제",tile:"정보수사부",dept:"정보수사부",job:"수사·분석·상황실",place:"본관 5~6층, 상황실 13~15층",head:"부장 펠릭스 린",count:[12,4,280],
  p:"dark grey shirt with teal tie, short sleeve control room vest, headset around neck, id badge on lanyard, black slacks, black shoes"},
 {n:"09",side:"senta",name:"센티넬관리부",tile:"센티넬관리부",dept:"센티넬관리부",job:"모든 센티넬의 관리 소속",place:"본관 10층",head:"부장 오드윈",
  p:"old fashioned white uniform jacket with teal piping worn open, dark uniform shirt, military peaked cap, black trousers, black boots"},
 {n:"10",side:"senta",name:"감찰실 감찰관",tile:"감찰관",dept:"감찰실",place:"본관 4층",head:"실장 길버트 프로스트",
  p:"black inspector uniform with teal piping, long black coat, black gloves, silver badge on chest, black trousers, black shoes"},
 {n:"11",side:"senta",name:"장벽 수비대",tile:"장벽 수비대",dept:"국경 장벽 수비대",job:"카루다국과 맞닿은 국경 장벽 수비",place:"장벽 지휘소·초소",head:"대장 게일런",
  p:"white uniform long coat with teal piping, black leather chest harness over coat, black tactical belt, black trousers, black gloves, black combat boots"},
 {n:"12",side:"senta",name:"간부 정복",tile:"간부 정복",dept:"센타7지부 간부",place:"본관 20~21층",
  p:"white formal dress uniform with teal piping, long white coat draped over shoulders, black leather gloves, white dress trousers, black dress shoes"},
 {n:"13",side:"karuda",name:"군 정복",tile:"군 정복",dept:"카루다국 군",
  p:"dark charcoal military dress uniform with red piping, heavy greatcoat with fur collar draped over shoulders, black gloves, dark charcoal trousers, black boots"},
 {n:"14",side:"karuda",name:"전략실",tile:"전략실",dept:"카루다국 전략실",head:"전략실장 시르빌",
  p:"black high collar long coat, small red pin on collar, black gloves, black trousers, black shoes"},
 {n:"15",side:"karuda",name:"군의관",tile:"군의관",dept:"카루다국 군",
  p:"white military doctor coat fitted at the waist with plain solid red armband, thin medical gloves, dark uniform trousers, black boots"},
 {n:"16",side:"karuda",name:"1~3부대 전투원 · 특수부대 가르드",tile:"전투원·가르드",dept:"카루다국 전투부대 · 특수부대 가르드",job:"전투부대 3개와 9인 특수부대",
  p:"knee-length sand colored hooded cloak with red cords, hood down, dark combat shirt, black gloves, combat knife on belt, dark cargo trousers, black combat boots"},
 {n:"17",side:"karuda",name:"가이드",tile:"가이드",dept:"카루다국",
  p:"white high collar long uniform robe, red sash belt, red cord bracelet on wrist, white trousers, white shoes"}
];
var SIDE={senta:{label:"센타7지부",count:"열두 벌"},karuda:{label:"카루다국",count:"다섯 벌"}};
var $=function(id){return root.getElementById(id)};
var S={side:"senta",sex:"m",id:"01",front:"A",band:true};
var BG={"01_f":[222,222,221],"01_m":[232,227,206],"02_f":[213,217,223],"02_m":[209,217,213],"03_f":[212,213,215],"03_m":[227,229,230],"04_f":[229,229,231],"04_m":[219,218,221],"05_f":[226,225,228],"05_m":[225,226,225],"06_f":[231,232,235],"06_m":[233,233,233],"07_f":[225,227,229],"07_m":[222,223,228],"08_f":[231,231,231],"08_m":[218,218,220],"09_f":[227,229,229],"09_m":[218,222,226],"10_f":[235,236,231],"10_m":[222,222,224],"11_f":[228,229,227],"11_m":[224,226,228],"12_f":[230,232,234],"12_m":[225,227,228],"13_f":[220,221,222],"13_m":[235,236,233],"14_f":[230,228,226],"14_m":[214,208,204],"15_f":[200,200,199],"15_m":[229,231,231],"16_f":[221,223,224],"16_m":[221,222,223],"17_f":[235,236,237],"17_m":[231,231,229]};
var GOAL={senta:[205,214,226],karuda:[226,214,198]};
/* 그림마다 배경 회색이 조금씩 달라서, 조명 색으로 맞춰 준다 (그림 파일은 그대로) */
function lamp(u,sex){var b=BG[u.n+"_"+sex],g=GOAL[u.side];return "rgb("+g.map(function(v,i){return Math.min(255,Math.round(v/(b[i]/255)))}).join(" ")+")"}
var pg=$("pg"),stage=$("stage"),tiles=$("tiles"),info=$("info");
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function file(u,sex){return "u"+u.n+"_"+sex+".webp"}
/* 그림 주소: jsDelivr 먼저, 안 되면 raw.githubusercontent */
var got={};
function load(path,cb){if(got[path]){cb(got[path]);return}var i=new Image(),alt=false;i.onload=function(){got[path]=i.src;cb(i.src)};i.onerror=function(){if(alt){cb(i.src);return}alt=true;i.src=RAW+path};i.src=CDN+path}
function tileBg(p,u,sex){load("t/"+file(u,sex),function(url){p.style.backgroundImage="url("+url+")"})}
function cur(){return U.filter(function(u){return u.n===S.id})[0]}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}

/* 시스템 음성: 한 글자씩 */
var sayT=null;
function say(text){
  var box=$("sys"),line=box.closest(".sys");clearInterval(sayT);
  if(still){box.textContent=text;return}
  var i=0;box.textContent="";line.classList.add("talk");
  sayT=setInterval(function(){i++;box.textContent=text.slice(0,i);if(i>=text.length){clearInterval(sayT);line.classList.remove("talk")}},22);
}

function paintFig(box,u,sex,url){var b=BG[u.n+"_"+sex];box.style.backgroundColor="rgb("+b.join(" ")+")";box.style.backgroundImage="url("+url+")";box.setAttribute("aria-label",u.name+" "+(sex==="m"?"남성":"여성")+" 제복")}
var want=0;
function showFigure(){
  var u=cur(),sex=S.sex,my=++want,f=file(u,sex),shown=false;
  function put(url){
    var next=S.front==="A"?"B":"A",a=$("img"+S.front),b=$("img"+next);
    paintFig(b,u,sex,url);a.classList.remove("on");b.classList.add("on");S.front=next;
    stage.style.setProperty("--lamp",lamp(u,sex));shown=true;
  }
  if(got[f])put(got[f]);
  else{
    /* 무손실 그림은 무거워서 늦게 온다. 제복 칸용 작은 사본을 먼저 깔고, 큰 그림이 오면 그 위에 얹는다 */
    load("t/"+f,function(s){if(my!==want||shown)return;put(s)});
    load(f,function(url){if(my!==want)return;if(shown){var c=$("img"+S.front);c.style.backgroundImage="url("+url+"),"+c.style.backgroundImage}else put(url)});
  }
  stage.classList.remove("load");void stage.offsetWidth;stage.classList.add("load");
  /* 다음 제복 그림을 미리 받아 둔다 (데이터 절약 모드에서는 받지 않는다) */
  if(!(navigator.connection&&navigator.connection.saveData)){var L=U.filter(function(x){return x.side===S.side}),i=L.map(function(x){return x.n}).indexOf(S.id);load(file(L[(i+1)%L.length],sex),function(){})}
}

function drawTiles(){
  tiles.textContent="";
  U.filter(function(u){return u.side===S.side}).forEach(function(u,ix){
    var b=el("button","tile");b.type="button";b.dataset.id=u.n;b.style.setProperty("--i",ix);b.setAttribute("aria-pressed",u.n===S.id);
    var p=el("span","tile-pic");tileBg(p,u,S.sex);
    p.appendChild(el("span","tile-no",u.n));b.appendChild(p);b.appendChild(el("span","tile-name",u.tile));
    b.onclick=function(){if(moved)return;pick(u.n)};
    tiles.appendChild(b);
  });
  tiles.scrollLeft=0;
}
function markTiles(){[].forEach.call(tiles.children,function(b){b.setAttribute("aria-pressed",b.dataset.id===S.id)})}

function copyBtn(label,text,done){
  var b=el("button","btn "+(done.main?"btn-main":"btn-line"));b.type="button";
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  var t=el("span",null,label);b.appendChild(t);
  b.onclick=function(){
    var ok=function(){t.textContent="복사했어요";say(done.say);later(function(){t.textContent=label},1800)};
    var v=typeof text==="function"?text():text;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(ok,function(){fallback(v);ok()});else{fallback(v);ok()}
  };
  return b;
}
function fallback(text){var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(e){}ta.remove()}

function drawInfo(){
  var u=cur();info.textContent="";info.classList.remove("swap");void info.offsetWidth;info.classList.add("swap");
  var h=el("div","info-head");h.appendChild(el("span","info-no",u.n));h.appendChild(el("h2",null,u.name));h.appendChild(el("p","info-side",u.dept.indexOf(SIDE[u.side].label)===0?u.dept:SIDE[u.side].label+" "+u.dept));
  info.appendChild(h);
  var rows=[];if(u.job)rows.push(["하는 일",u.job+(u.like?". "+u.like:"")]);if(u.place)rows.push(["자리",u.place]);if(u.head)rows.push(["책임자",u.head]);
  if(rows.length){var dl=el("dl","facts");rows.forEach(function(r){var d=el("div");d.appendChild(el("dt",null,r[0]));d.appendChild(el("dd",null,r[1]));dl.appendChild(d)});info.appendChild(dl)}
  if(u.count){var ul=el("ul","heads");[["센티넬",u.count[0]],["가이드",u.count[1]],["일반직",u.count[2]]].forEach(function(c){var li=el("li");li.appendChild(el("strong",null,c[1]+"명"));li.appendChild(el("span",null,c[0]));ul.appendChild(li)});info.appendChild(ul)}
  var p=el("div","prompt");p.appendChild(el("h3",null,"옷 문구"));var t=el("p");t.lang="en";p.appendChild(t);
  var band=u.side==="senta";
  function text(){return u.p+(band&&S.band?", "+KINA:"")}
  function paint(){t.textContent=u.p;if(band&&S.band){t.appendChild(document.createTextNode(", "));t.appendChild(el("span","k",KINA))}}
  paint();
  if(band){
    var sw=el("button","sw");sw.type="button";sw.setAttribute("role","switch");sw.setAttribute("aria-checked",S.band);
    sw.appendChild(el("span",null,"KINA 손목 밴드 문구 함께 넣기"));sw.appendChild(el("i"));
    sw.onclick=function(){S.band=!S.band;sw.setAttribute("aria-checked",S.band);paint();say(S.band?"KINA 손목 밴드 문구를 더했습니다. 센타 요원은 모두 착용합니다.":"KINA 손목 밴드 문구를 뺐습니다.")};
    p.appendChild(sw);
  }
  var cb=copyBtn("옷 문구 복사",text,{main:true,say:"옷 문구를 복사했습니다. 그림 프롬프트 뒤에 붙여 넣으십시오."});
  p.appendChild(cb);info.appendChild(p);
}

function pick(id){if(id===S.id)return;S.id=id;markTiles();showFigure();drawInfo();say(cur().name+" 제복을 불러왔습니다.");
  var b=tiles.querySelector('[data-id="'+id+'"]');if(b&&tiles.scrollWidth>tiles.clientWidth)tiles.scrollTo({left:b.offsetLeft-tiles.offsetLeft-(tiles.clientWidth-b.offsetWidth)/2,behavior:still?"auto":"smooth"})}
function step(d){var L=U.filter(function(u){return u.side===S.side}),i=L.map(function(u){return u.n}).indexOf(S.id);pick(L[(i+d+L.length)%L.length].n)}
$("prev").onclick=function(){step(-1)};$("next").onclick=function(){step(1)};
window.addEventListener("keydown",function(e){if(!opened||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||document.querySelector("dialog[open],[aria-modal=true]"))return;var r=stage.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-80)return;if(e.key==="ArrowRight"){step(1);e.preventDefault()}else if(e.key==="ArrowLeft"){step(-1);e.preventDefault()}},sig);
function setSide(side){
  if(side===S.side)return;S.side=side;pg.dataset.side=side;
  [].forEach.call(root.querySelectorAll(".tabs button"),function(b){b.setAttribute("aria-selected",b.dataset.side===side)});
  S.id=U.filter(function(u){return u.side===side})[0].n;
  drawTiles();showFigure();drawInfo();say(SIDE[side].label+" 제복 "+SIDE[side].count+"을 불러왔습니다.");
}
function setSex(sex){
  if(sex===S.sex)return;S.sex=sex;
  [].forEach.call(root.querySelectorAll(".sex button"),function(b){b.setAttribute("aria-pressed",b.dataset.sex===sex)});
  [].forEach.call(tiles.children,function(b){var u=U.filter(function(x){return x.n===b.dataset.id})[0];tileBg(b.firstChild,u,sex)});
  showFigure();say((sex==="m"?"남성":"여성")+" 제복으로 바꿨습니다. 옷 문구는 같습니다.");
}
[].forEach.call(root.querySelectorAll(".tabs button"),function(b){b.onclick=function(){setSide(b.dataset.side)}});
[].forEach.call(root.querySelectorAll(".sex button"),function(b){b.onclick=function(){setSex(b.dataset.sex)}});

/* 가로 줄: 마우스로 끌기 (터치는 원래 밀림) */
var moved=false;
(function(box){
  var down=false,sx=0,sl=0;
  box.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse"||box.scrollWidth<=box.clientWidth)return;down=true;moved=false;sx=e.clientX;sl=box.scrollLeft});
  window.addEventListener("pointermove",function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5){moved=true;box.dataset.drag="true"}if(moved)box.scrollLeft=sl-dx},sig);
  window.addEventListener("pointerup",function(){if(!down)return;down=false;box.dataset.drag="false";later(function(){moved=false},0)},sig);
})(tiles);

var introT=[];
function open(){
  introT.forEach(clearTimeout);introT=[];clearInterval(sayT);$("sys").textContent="";
  pg.classList.remove("intro");tiles.style.setProperty("--base",still?"0s":".72s");
  drawTiles();drawInfo();void pg.offsetWidth;pg.classList.add("intro");
  introT.push(later(function(){pg.classList.add("lit")},still?0:1000));
  introT.push(later(function(){say("어서 오세요. 페르소나 생성기입니다. 소속과 제복을 골라 주십시오.")},still?0:1100));
  introT.push(later(function(){pg.classList.remove("intro");tiles.style.setProperty("--base","0s")},3000));
}
(function(){var u=cur(),f=file(u,S.sex),box=$("imgA"),big=false;load("t/"+f,function(s){if(!want&&!big)paintFig(box,u,S.sex,s)});load(f,function(url){if(!want){big=true;paintFig(box,u,S.sex,url)}})})();
/* 버튼을 누르기 전에 첫 줄 그림을 미리 받아 둔다 */
U.forEach(function(u){if(u.side===S.side)load("t/"+file(u,S.sex),function(){})});
stage.style.setProperty("--lamp",lamp(cur(),S.sex));
var wrap=$("wrap"),curtain=$("curtain"),opened=false;
function reveal(){
  if(opened)return;opened=true;
  curtain.hidden=true;pg.hidden=false;wrap.classList.add("opening");
  open();later(function(){wrap.classList.remove("opening")},1700);
}
$("openBtn").onclick=reveal;
if(location.hash==="#persona"){var go=function(){(document.getElementById("persona")||host).scrollIntoView({block:"start"})};go();later(go,700);reveal()}
return function(){ac.abort();timers.forEach(clearTimeout);introT.forEach(clearTimeout);clearInterval(sayT);root.innerHTML=""};
}
