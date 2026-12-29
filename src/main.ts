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
function doll(id:string):string{
 const skin=data.skin.items[state.skin].color!,eye=data.eyes.items[state.eyes].color!,lip=data.lips.items[state.lips].color!,hair=hairColors[state.hair],mouths=['M143 205Q160 198 177 205Q160 218 143 205Z','M138 204Q160 195 182 204Q160 230 138 204Z','M140 205Q151 196 160 204Q169 196 180 205Q160 225 140 205Z','M141 204Q160 217 179 204Q160 227 141 204Z'];
 const hairSide=state.hair===2||state.hair===0?'<path d="M96 117q-38 37-34 96-1 25-17 42 36 8 56-40m139-98q38 37 34 96 1 25 17 42-36 8-56-40"/>':'';
 return `<svg class="doll" viewBox="0 0 340 720" role="img" aria-label="Your fashion character" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="${id}s" x2="1" y2=".2"><stop stop-color="${skin}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="#9a604c" stop-opacity=".14"/></linearGradient>
 <linearGradient id="${id}h"><stop stop-color="#211513"/><stop offset=".5" stop-color="${hair}"/><stop offset="1" stop-color="#241613"/></linearGradient>
 <pattern id="${id}p" width="28" height="30" patternUnits="userSpaceOnUse"><path d="M14 4C7 0 4 8 12 14 4 19 10 26 15 20 21 26 26 18 18 14 26 7 20 0 14 4Z" fill="#ffe0bf"/><circle cx="15" cy="14" r="2.5" fill="#a74740"/></pattern></defs>
 <ellipse cx="170" cy="698" rx="67" ry="8" fill="#805260" opacity=".14"/>
 <g fill="url(#${id}h)" stroke="#271714" stroke-width="2.2" stroke-linejoin="round"><path d="${hairShapes[state.hair]}"/>${hairSide}</g>
 <path d="M145 238v43q17 17 34 0v-43" fill="url(#${id}s)"/>
 <path d="M139 486c-8 55-5 115 3 165l-7 28h22l13-87 12-104zM180 489c8 53 15 111 10 162l-8 28h23l15-34c4-56-2-113-10-160z" fill="url(#${id}s)"/>
 <path d="M133 672q12-6 24 2l12 17q-15 9-38 0zM184 672q12-6 22 1l15 17q-15 9-39 0z" fill="#d78f91"/>
 <path d="M124 276q34-15 70 0l17 65 18 166q-57 27-124 0l17-166z" fill="#f05b50" stroke="#c53f40" stroke-width="2"/>
 <path d="M124 280q34 18 70 0l-8 54q-28 13-55 0z" fill="#ff9b7f"/><path d="M157 290l13 9-13 9 13 9-13 9 13 9" fill="none" stroke="#39252a" stroke-width="3"/>
 <path d="M130 353q32 13 61 0l17 147q-49 19-101 0z" fill="url(#${id}p)"/><path d="M123 494q48 17 98 0" fill="none" stroke="#ffc1a2" stroke-width="3"/>
 <path d="M125 292q-17 10-22 43l-15 71q-4 13 7 17 10 1 14-13l25-64m75-53q20 12 29 37l33 58q8 13-2 20-10 6-18-7l-43-53-17-41" fill="url(#${id}s)" stroke="#bd866f" stroke-width="1"/>
 <path d="M247 402q-20 2-30 20-5 9 5 14 10 3 20-8l17-13" fill="url(#${id}s)"/>
 <ellipse cx="162" cy="158" rx="54" ry="73" fill="url(#${id}s)"/><ellipse cx="126" cy="183" rx="12" ry="6" fill="#e98e8b" opacity=".3"/><ellipse cx="198" cy="183" rx="12" ry="6" fill="#e98e8b" opacity=".3"/>
 <path d="M115 151q17-13 35 0-17 19-35 0m38 0q17-13 35 0-17 19-35 0" fill="#fff"/><ellipse cx="133" cy="151" rx="7" ry="9" fill="${eye}"/><ellipse cx="172" cy="151" rx="7" ry="9" fill="${eye}"/><circle cx="134" cy="152" r="3.6" fill="#211c23"/><circle cx="173" cy="152" r="3.6" fill="#211c23"/><circle cx="136" cy="148" r="2.3" fill="#fff"/><circle cx="175" cy="148" r="2.3" fill="#fff"/>
 <path d="M114 145q19-14 37-2m20 0q18-12 38 2" fill="none" stroke="#50342e" stroke-width="3.5" stroke-linecap="round"/><path d="M160 157l-5 23q5 4 11 0" fill="none" stroke="#b77c68" stroke-width="1.8"/><path d="${mouths[state.shape]}" fill="${lip}" stroke="#a34e58" stroke-width="1.2"/>
 <path d="M109 118c-3-46 23-82 62-83 48-2 72 42 61 91-12-20-25-28-39-29-20 15-53 19-84 21z" fill="url(#${id}h)" stroke="#281816" stroke-width="2"/><path d="M110 124c12-38 41-48 64-43 19 4 34-3 47-16-4 31-28 49-54 54-24 5-42-1-57 5z" fill="${hair}" stroke="#281816" stroke-width="2"/>
 <path d="M107 165q-13 4-4 19 11 8 15-3m90-16q13 4 4 19-11 8-15-3" fill="none" stroke="#e4bd76" stroke-width="3"/><path d="M119 75q18-29 42-29m28 0q19 8 27 29" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4"/>
 </svg>`;
}
function renderDolls(){document.querySelector('#hero-doll')!.innerHTML=doll('hero');document.querySelector('#preview-doll')!.innerHTML=doll('preview');}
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
