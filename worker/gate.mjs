import { client } from "./unlock-ui.mjs"
export const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#09152b"/><path fill="#ffdb94" d="M32 8Q34 30 54 32Q34 34 32 56Q30 34 10 32Q30 30 32 8"/></svg>'

export const gate = nonce => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>A little world for you</title>
<meta property="og:title" content="A little world for you">
<meta property="og:description" content="A small surprise awaits under the stars.">
<meta name="theme-color" content="#071126"><link rel="icon" href="/favicon.svg">
<style nonce="${nonce}">
@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}::view-transition-group(root){animation-duration:.85s}}
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;color:#fff2db;text-align:center;font:16px/1.55 system-ui;background:
radial-gradient(ellipse at 50% 19%,#46527a66,transparent 42%),
radial-gradient(ellipse at 10% 100%,#68335466,transparent 44%),
radial-gradient(ellipse at 90% 75%,#18456866,transparent 53%),#040b1e}
canvas{position:fixed;inset:0;pointer-events:none;width:100%;height:100%;z-index:2}
#sky{z-index:0}
main{position:relative;width:min(92vw,460px);padding:24px 0}
#lock{width:clamp(110px,21svh,190px);margin:auto;filter:drop-shadow(0 0 25px #ffb84955)}
svg{display:block;overflow:visible;animation:drift 5s ease-in-out infinite}
#arch{transform-origin:82px 56px}
#glint{animation:shine 5s ease-in-out infinite}
@keyframes shine{0%,48%{transform:translateX(-110px)}80%,100%{transform:translateX(110px)}}
@keyframes drift{50%{transform:translateY(-6px) rotate(1deg)}}
h1{font:italic 400 clamp(34px,6svh,54px)/1.15 Georgia,serif;margin:14px 0}
h1 span{color:#ffb9bd}
p{color:#e4e6f2;margin:0 auto 22px;max-width:36ch;text-wrap:balance}
h2{font:400 23px Georgia,serif;color:#ffe0a1;margin:0 0 13px}
#date{position:relative;display:grid;grid-template-columns:25% 45% 30%;max-width:370px;margin:auto;--row:clamp(44px,6svh,53px)}
#date:before{content:"";position:absolute;top:33.333%;height:33.333%;width:100%;border-block:1px solid #fdd78a77;background:linear-gradient(90deg,transparent,#ffd18a1c 45%,transparent);pointer-events:none}
.wheel{height:calc(3 * var(--row));overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;padding-block:var(--row);mask-image:linear-gradient(transparent,#000 32% 68%,transparent);cursor:pointer;font:19px/var(--row) Georgia,serif;color:#b0b9d2;font-variant-numeric:tabular-nums}
.wheel::-webkit-scrollbar{display:none}
.wheel div{height:var(--row);scroll-snap-align:center;user-select:none;transition:color .2s,transform .2s}
.wheel .picked{color:#ffe4af;transform:scale(1.12);text-shadow:0 0 16px #ffc55966}
small{display:block;font-size:13px;color:#c3ccdf;margin:6px 0 18px}
button{border:1px solid #ffdfae;border-radius:40px;background:linear-gradient(110deg,#fff0c9,#ffc677,#ffadc1,#ffe4a5);background-size:260%;color:#361d15;padding:16px 30px;font:600 18px Georgia;cursor:pointer;transition:background-position .55s,transform .4s,box-shadow .4s;width:min(100%,290px)}
button:enabled:hover{background-position:right;transform:translateY(-4px);box-shadow:0 10px 36px #ffae753d}
button:active{scale:.96}
:focus-visible{outline:2px solid #ffb9c4;outline-offset:3px}
output{display:block;color:#ffc0cd;min-height:3em;margin-top:12px}
#note{position:fixed;inset:0;display:grid;place-content:center;padding:5vw;opacity:0;pointer-events:none;font:italic clamp(30px,5vw,56px) Georgia;text-shadow:0 0 28px #e9ad65}
@media(max-height:730px){main{padding:12px 0}#lock{width:96px}p,h1{margin:8px auto}small{margin-bottom:10px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
#lock{position:relative}
#lock:before{content:'';position:absolute;inset:-20%;background:radial-gradient(#ffd17f33,transparent 68%);animation:breathe 3s infinite}
@keyframes breathe{0%,100%{opacity:.5;scale:.91}42%{opacity:1;scale:1.08}}
@keyframes glimmer{from{background-position:100%}to{background-position:0%}}
.wheel .picked{background:linear-gradient(100deg,#ffda95 35%,white 50%,#ffda95 65%) 0/300% 100%;background-clip:text;color:transparent;animation:glimmer .65s ease-out}
#portal{position:fixed;inset:0;pointer-events:none;opacity:0;background:#071125 center 40%/max(200vw,215vh) auto no-repeat;z-index:1}
#note{z-index:3}
#light{position:fixed;inset:0;opacity:0;pointer-events:none;z-index:2;background:radial-gradient(closest-side,#fffbe5,#ffc46088 22%,transparent 80%)}
#cinema{display:none}
@media(prefers-reduced-motion:reduce){#cinema:not([hidden]){display:inline-block;cursor:pointer;font-size:14px;color:#ffe4af;padding:6px}}
</style></head><body>
<canvas id="sky" aria-hidden="true"></canvas>
<main><div id="lock">
<svg viewBox="0 0 140 140" aria-hidden="true">
<defs>
<linearGradient id="gold" x2=".85" y2=".55">
<stop stop-color="#874322"/><stop offset=".19" stop-color="#ffda83"/><stop offset=".36" stop-color="#fff8d7"/><stop offset=".55" stop-color="#d99842"/><stop offset=".83" stop-color="#ffdf92"/><stop offset="1" stop-color="#aa5422"/></linearGradient>
<radialGradient id="enamel" cx=".32" cy=".2" r=".9"><stop stop-color="#ffc7ad"/><stop offset=".32" stop-color="#c45063"/><stop offset=".76" stop-color="#721a3b"/><stop offset="1" stop-color="#340d26"/></radialGradient>
<path id="heart" d="M70 119C56 109 22 86 22 64A27 27 0 0 1 70 47A27 27 0 0 1 118 64C118 86 84 109 70 119Z"/>
<clipPath id="cut"><use href="#heart"/></clipPath>
<g id="vine" fill="none" stroke="#ffe09b" stroke-width="1.1"><path d="M62 99Q26 69 41 54Q50 46 55 57Q56 65 48 62Q45 58 50 57M42 78Q38 67 51 69Q49 77 42 78M53 90Q46 77 57 76Q60 84 53 90"/></g>
</defs>
<circle cx="70" cy="70" r="68" stroke="#ffdf9855" stroke-dasharray="1 4" fill="none"/>
<path id="arch" d="M49 54V34a21 21 0 0 1 42 0v22" stroke="url(#gold)" stroke-width="10" fill="none" stroke-linecap="round"/>
<use href="#heart" fill="url(#enamel)" stroke="url(#gold)" stroke-width="7"/>
<use href="#vine"/><use href="#vine" transform="translate(140 0) scale(-1 1)"/>
<path d="M67 74a7 7 0 1 1 6 0l3 15H64Z" fill="#210d21" stroke="#ffda8d" stroke-width="2"/>
<g clip-path="url(#cut)"><path id="glint" d="M60 0L10 140" stroke="#fff8dd" stroke-width="15" opacity=".24"/></g>
</svg></div>
<section>
<h1>Hey, <span>My Love…</span> ❤️</h1>
<p>Before you enter our little world, there’s one little thing I want to ask you…</p>
<form><h2>When did we become us?</h2>
<div id="date">${['Day','Month','Year'].map(label=>'<div class="wheel" role="spinbutton" tabindex="0" aria-label="'+label+'"></div>').join('')}</div>
<small>Swipe, scroll or tap to choose a date</small>
<button>Unlock our world ♡</button>
</form><label id="cinema"><input type="checkbox" id="full"> Play cinematic effects</label><output aria-live="polite"></output>
</section></main>
<div id="portal"></div><div id="light"></div><div id="note" role="status"></div><canvas id="fx" aria-hidden="true"></canvas>
<script nonce="${nonce}">${client}</script></body></html>`
