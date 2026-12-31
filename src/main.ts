import './style.css';

type Part = 'hair' | 'eyes' | 'skin' | 'lips' | 'shape';
type Look = Record<Part, number>;
const defaults: Look = { hair: 0, eyes: 0, skin: 1, lips: 0, shape: 0 };
const data: Record<Part, { title: string; subtitle: string; items: { name: string; color?: string; kind?: string }[] }> = {
  hair: { title: 'Find your signature hair', subtitle: 'A good hair day, every day.', items: ['Romantic waves','Soft layers','Big curls','Side sweep','Sleek & chic','Playful bob'].map((name,i)=>({name,kind:['waves','layers','curls','sweep','sleek','bob'][i]})) },
  eyes: { title: 'Choose your eye colour', subtitle: 'A little sparkle changes everything.', items: ['Ocean blue','Hazel','Emerald','Smoky grey','Amethyst','Deep brown'].map((name,i)=>({name,color:['#5687b4','#98734c','#5d9275','#78818d','#9475a9','#49352f'][i]})) },
  skin: { title: 'Your natural glow', subtitle: 'Every shade, every kind of beautiful.', items: ['Porcelain','Warm peach','Golden beige','Sun kissed','Cocoa','Rose beige'].map((name,i)=>({name,color:['#f6d8c9','#e9bda5','#d5a17e','#b97d5d','#895b47','#edc5b7'][i]})) },
  lips: { title: 'Pick your lip colour', subtitle: 'The finishing touch.', items: ['Rosewater','Cherry red','Peach nude','Berry','Petal pink','Terracotta'].map((name,i)=>({name,color:['#cf7181','#b84352','#d88d7d','#98475f','#df9ba4','#a95e4d'][i]})) },
  shape: { title: 'Choose your lip style', subtitle: 'Your smile, your rules.', items: ['Natural','Full','Cupid’s bow','Soft smile'].map((name,i)=>({name,kind:['natural','full','cupid','smile'][i]})) }
};
const hairColors=['#38221f','#704332','#b4774b','#d7b17b','#e5d7c7','#9c526b'];
const hairShapes=[
  'M95 244C52 206 64 105 99 66 135 25 209 34 244 80c32 44 22 123-8 163l-25-30H121z',
  'M96 242C63 192 70 95 111 56c39-34 103-19 131 22 28 43 18 119-5 159l-30-25H121z',
  'M94 244C48 205 58 99 98 62c41-42 115-34 151 10 37 47 22 126-10 166l-24-30H120z',
  'M95 240C61 191 68 93 108 57c40-37 104-22 132 18 29 44 20 116-5 160l-28-27H120z',
  'M98 239C66 188 73 93 111 56c39-36 102-24 130 18 28 45 17 112-6 159l-28-26H120z',
  'M95 214C65 161 77 77 118 50c42-27 93-9 120 25 29 38 20 105-7 139l-24-21H120z'
];
const state = readLook();
let active: Part = 'hair';
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
<div class="shell">
<header class="topbar"><a class="brand" href="#" aria-label="Модницы home">модницы<span>✳</span></a><div class="top-note"><i></i> YOUR LITTLE WORLD OF STYLE</div><button class="sound" aria-label="Sound coming soon">♫</button></header>
<main id="home" class="home screen">
<section class="intro"><div class="eyebrow"><i></i> A FASHION PLAYGROUND</div><h1>Style is<br><em>your story.</em></h1><p>Find your look, make it yours, and let a little magic into the everyday.</p><button class="primary" id="play">Start your story <b>↗</b></button><div class="intro-foot">01 / A NEW BEGINNING <span>MADE FOR THE LOVE OF STYLE</span></div></section>
<section class="hero-stage"><div class="halo"></div><div class="orbit"></div><span class="spark s1">✳</span><span class="spark s2">✦</span><span class="sticker">YOUR<br>STYLE<br>NOTES</span><div class="hero-doll" id="hero-doll"></div><div class="stage-foot">THE MAIN CHARACTER <span>✧</span></div></section>
<div class="home-footer">МОДНИЦЫ — A LITTLE MORE YOU <span>SCROLL LESS. PLAY MORE.</span></div>
</main>
<main id="creator" class="creator screen hidden">
<header class="creator-head"><button class="back" id="back">← <span>BACK</span></button><div><div class="eyebrow center">LET'S MAKE HER YOU</div><h2>Meet your <em>alter ego.</em></h2><p>Little details. Big personality.</p></div><div class="step">YOUR LOOK <b>01</b><span> / 01</span></div></header>
<div class="workspace">
<section class="preview"><div class="preview-top">LIVE PREVIEW <i></i></div><div class="preview-halo"></div><div class="preview-doll" id="preview-doll"></div><div class="preview-caption">THE ORIGINAL YOU<small>ONE OF A KIND, ALWAYS.</small></div><span class="preview-spark">✳</span></section>
<section class="studio"><div class="studio-title"><div><small>THE BEAUTY STUDIO</small><h3>Make it yours<span>.</span></h3></div><span>CUSTOMIZE / 05</span></div>
<nav class="tabs" id="tabs" aria-label="Character features">
<button class="tab active" data-part="hair"><b>〰</b>Hair</button><button class="tab" data-part="eyes"><b>◉</b>Eyes</button><button class="tab" data-part="skin"><b>◌</b>Skin</button><button class="tab" data-part="lips"><b>♡</b>Lips</button><button class="tab" data-part="shape"><b>⌣</b>Shape</button>
</nav><div class="options-head"><div><h4 id="option-title"></h4><p id="option-subtitle"></p></div><span id="option-count"></span></div><div class="options" id="options"></div>
<footer class="studio-footer"><button class="reset" id="reset">↺ &nbsp; START OVER</button><button class="primary save" id="save">Save my look <b>→</b></button></footer></section>
</div><div class="creator-footer">YOUR LOOK IS SAVED AUTOMATICALLY ON THIS DEVICE <span>✧</span></div>
</main><div class="toast" id="toast" role="status" aria-live="polite"></div></div>`;
function readLook():Look{try{const v=JSON.parse(localStorage.getItem('modnici-look')||'null') as Partial<Look>|null;if(v)return Object.fromEntries((Object.keys(defaults) as Part[]).map(k=>[k,Number.isInteger(v[k])&&v[k]!>=0&&v[k]!<data[k].items.length?v[k]:defaults[k]])) as Look;}catch{}return {...defaults};}
function persist(){try{localStorage.setItem('modnici-look',JSON.stringify(state));}catch{}}
function doll():string{
 return `<svg class="doll mannequin" viewBox="0 0 340 720" role="img" aria-label="Plain unstyled female mannequin" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="mannequin-skin" x1="0" y1="0" x2="1" y2="0.15"><stop stop-color="#d9ad91"/><stop offset=".48" stop-color="#f0cfb5"/><stop offset="1" stop-color="#c99479"/></linearGradient>
  <linearGradient id="mannequin-shadow" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#b98269"/><stop offset=".48" stop-color="#f0cdb3"/><stop offset="1" stop-color="#c38d72"/></linearGradient>
 </defs>
 <ellipse cx="170" cy="700" rx="72" ry="8" fill="#805260" opacity=".10"/>
 <!-- Legs -->
 <path d="M133 452 C130 510 128 574 130 635 L125 679 Q124 690 136 691 L157 691 Q165 688 162 678 L166 632 L177 526 L181 452Z" fill="url(#mannequin-skin)"/>
 <path d="M179 452 C184 510 193 571 193 632 L188 678 Q186 690 198 691 L219 691 Q229 688 224 678 L218 631 L210 526 L207 452Z" fill="url(#mannequin-shadow)"/>
 <!-- Feet -->
 <path d="M126 677 Q140 672 159 679 L171 694 Q173 700 164 701 L127 701 Q115 697 126 677Z" fill="#d5a78d"/>
 <path d="M189 678 Q204 672 221 679 L237 695 Q239 701 227 701 L190 701 Q180 697 189 678Z" fill="#c99479"/>
 <!-- Arms, relaxed and undecorated -->
 <path d="M119 260 C98 270 91 293 88 324 L72 407 Q69 425 81 430 Q94 434 99 416 L122 344 L139 291Z" fill="url(#mannequin-shadow)"/>
 <path d="M218 260 C239 270 247 293 252 324 L271 407 Q275 424 263 430 Q250 434 244 416 L220 344 L201 291Z" fill="url(#mannequin-skin)"/>
 <path d="M72 407 Q65 421 73 435 Q79 445 88 437 L98 420 Q101 409 91 405Z" fill="#d8ad92"/>
 <path d="M271 407 Q279 421 270 435 Q264 445 255 437 L245 420 Q242 409 252 405Z" fill="#d2a187"/>
 <!-- Torso: plain, no clothing or ornament -->
 <path d="M133 253 Q151 264 170 264 Q189 264 207 253 C222 268 230 289 232 318 L222 385 Q216 421 220 466 Q170 488 120 466 Q124 421 118 385 L108 318 C110 289 118 268 133 253Z" fill="url(#mannequin-skin)"/>
 <path d="M133 253 Q151 264 170 264 Q189 264 207 253" fill="none" stroke="#bd8c73" stroke-width="1.5" opacity=".55"/>
 <!-- Neck -->
 <path d="M148 207 L148 267 Q170 282 192 267 L192 207Z" fill="url(#mannequin-skin)"/>
 <!-- Simple blank head with a subtle nose; no hair, makeup, eyes, or lips -->
 <path d="M170 62 C132 62 111 94 113 145 C114 190 137 222 170 228 C203 222 226 190 227 145 C229 94 208 62 170 62Z" fill="url(#mannequin-skin)"/>
 <path d="M170 145 L165 174 Q170 179 176 174" fill="none" stroke="#bd8b73" stroke-width="2" stroke-linecap="round" opacity=".7"/>
 </svg>`;
}
function renderDolls(){document.querySelector('#hero-doll')!.innerHTML=doll();document.querySelector('#preview-doll')!.innerHTML=doll();}
function renderOptions(){
 const d=data[active];document.querySelectorAll<HTMLButtonElement>('[data-part]').forEach(b=>{const on=b.dataset.part===active;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 document.querySelector('#option-title')!.textContent=d.title;document.querySelector('#option-subtitle')!.textContent=d.subtitle;document.querySelector('#option-count')!.textContent=`${String(state[active]+1).padStart(2,'0')} / ${String(d.items.length).padStart(2,'0')}`;
 const grid=document.querySelector<HTMLDivElement>('#options')!;
 grid.innerHTML=d.items.map((item,i)=>{const visual=active==='hair'?'<span class="hair-chip"><i></i></span>':active==='shape'?'<span class="lip-chip" style="--chip:'+data.lips.items[state.lips].color+'"></span>':'<span class="colour-chip" style="--chip:'+item.color+'"></span>';return `<button class="option ${state[active]===i?'selected':''}" data-index="${i}" aria-pressed="${state[active]===i}">${visual}<span>${item.name}</span><b>✓</b></button>`;}).join('');
 grid.querySelectorAll<HTMLButtonElement>('[data-index]').forEach(b=>b.addEventListener('click',()=>{state[active]=Number(b.dataset.index);persist();renderOptions();renderDolls();}));
}
function notify(message:string){const t=document.querySelector('#toast')!;t.textContent=message;t.classList.add('show');window.setTimeout(()=>t.classList.remove('show'),2400);}
function screen(name:'home'|'creator'){document.querySelector('#home')!.classList.toggle('hidden',name!=='home');document.querySelector('#creator')!.classList.toggle('hidden',name!=='creator');if(name==='creator'){renderOptions();renderDolls();}window.scrollTo({top:0,behavior:'instant'});}
document.querySelector('#play')!.addEventListener('click',()=>screen('creator'));
document.querySelector('#back')!.addEventListener('click',()=>screen('home'));
document.querySelector('#tabs')!.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-part]');if(b){active=b.dataset.part as Part;renderOptions();}});
document.querySelector('#reset')!.addEventListener('click',()=>{Object.assign(state,defaults);persist();renderOptions();renderDolls();notify('A fresh canvas. Make it yours!');});
document.querySelector('#save')!.addEventListener('click',()=>{persist();notify('Your look is saved. Your story is just beginning!');});
document.querySelector('.sound')!.addEventListener('click',()=>notify('A little soundtrack is coming soon.'));
renderOptions();renderDolls();
