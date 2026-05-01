/* ============================================================
   BIRTHDAY WEBSITE — SCRIPT.JS  (v2)
   ✅ Music fixed (user-gesture unlock + AudioContext resume)
   ✅ Photos float freely & randomly all over the screen
   ✅ Click anywhere → firework + flower burst at cursor
   ============================================================ */

'use strict';

const $      = id  => document.getElementById(id);
const rand   = (a,b) => Math.random()*(b-a)+a;
const randInt= (a,b) => Math.floor(rand(a,b));
const pick   = arr  => arr[randInt(0,arr.length)];

/* ============================================================
   PRELOADER
   ============================================================ */
window.addEventListener('load', () => {
  document.querySelectorAll('.fade-in-up').forEach(el=>el.classList.add('visible'));
  setTimeout(()=>$('preloader').classList.add('hidden'), 1600);
  setTimeout(spawnParticles, 2000);
  initScrollReveal();
});

/* ============================================================
   FLOATING BACKGROUND PARTICLES
   ============================================================ */
const PARTICLE_SET = ['❤️','💕','✨','🌸','💫','⭐','🌺','💖','🌷','✦'];

function spawnParticles() {
  const c = $('floatingParticles');
  for (let i=0; i<32; i++) {
    const el = document.createElement('span');
    el.className='particle';
    el.textContent=pick(PARTICLE_SET);
    el.style.cssText=`
      left:${rand(0,100)}%;
      font-size:${rand(0.8,1.7)}rem;
      animation-duration:${rand(10,24)}s;
      animation-delay:${rand(0,12)}s;
      filter:drop-shadow(0 0 4px rgba(249,168,201,0.7));
    `;
    c.appendChild(el);
  }
}

/* ============================================================
   PHOTO MEMORIES — freely roam all over the screen via JS
   ============================================================ */
const PHOTOS = [
  { src:'picture1.jpg', label:'💕 Always together' },
  { src:'picture2.jpg', label:'🌸 Our favourite moment' },
  { src:'picture3.jpg', label:'✨ Pure happiness' },
  { src:'picture4.jpg', label:'💖 Golden days' },
  { src:'picture5.jpg', label:'🌺 You & me' },
  { src:'picture6.jpg', label:'⭐ Forever memories' },
];
const FALLBACK_EMOJI = ['📸','💕','✨','🌸','💫','💖'];
const cardStates = [];

function initPhotos() {
  const container = $('photosContainer');

  PHOTOS.forEach((photo, i) => {
    const card = document.createElement('div');
    card.className = 'photo-card';

    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.label;
    img.loading = 'lazy';
    img.onerror = () => {
      img.style.display='none';
      card.style.background='linear-gradient(135deg,rgba(249,168,201,.5),rgba(212,184,224,.5))';
      const ph=document.createElement('div');
      ph.style.cssText='height:150px;display:flex;align-items:center;justify-content:center;font-size:2.4rem;';
      ph.textContent=FALLBACK_EMOJI[i];
      card.insertBefore(ph,card.firstChild);
    };

    const lbl = document.createElement('div');
    lbl.className='photo-label';
    lbl.textContent=photo.label;

    card.appendChild(img);
    card.appendChild(lbl);
    container.appendChild(card);

    // Random start position anywhere in the container (as %)
    const startX = rand(1, 78);
    const startY = rand(2, 68);
    card.style.left = startX+'%';
    card.style.top  = startY+'%';

    cardStates.push({
      el: card,
      x: startX, y: startY,
      vx: rand(-0.014, 0.014),
      vy: rand(-0.010, 0.010),
      rot: rand(-9, 9),
      rotSpd: rand(-0.05, 0.05),
      wobble: rand(0, Math.PI*2),
      wobbleSpd: rand(0.008, 0.02),
    });
  });

  requestAnimationFrame(floatCards);
}

function floatCards() {
  const cW = $('photosContainer').offsetWidth  || window.innerWidth;
  const cH = $('photosContainer').offsetHeight || 800;
  const cardWpct = (210/cW)*100;
  const cardHpct = (290/cH)*100;

  cardStates.forEach(s => {
    s.wobble += s.wobbleSpd;
    s.x += s.vx + Math.sin(s.wobble)*0.009;
    s.y += s.vy + Math.cos(s.wobble*0.7)*0.007;
    s.rot += s.rotSpd;

    // Bounce off edges
    if (s.x < 0)            { s.x=0;            s.vx*=-1; }
    if (s.x > 100-cardWpct) { s.x=100-cardWpct; s.vx*=-1; }
    if (s.y < 0)            { s.y=0;            s.vy*=-1; }
    if (s.y > 100-cardHpct) { s.y=100-cardHpct; s.vy*=-1; }
    if (Math.abs(s.rot)>12) s.rotSpd*=-1;

    s.el.style.left      = s.x+'%';
    s.el.style.top       = s.y+'%';
    s.el.style.transform = `rotate(${s.rot}deg)`;
  });

  requestAnimationFrame(floatCards);
}

window.addEventListener('DOMContentLoaded', initPhotos);

/* ============================================================
   CANVAS SETUP
   ============================================================ */
const fwCanvas   = $('fireworksCanvas');
const fwCtx      = fwCanvas.getContext('2d');
const confCanvas = $('confettiCanvas');
const confCtx    = confCanvas.getContext('2d');

function resizeCanvases() {
  fwCanvas.width=confCanvas.width=window.innerWidth;
  fwCanvas.height=confCanvas.height=window.innerHeight;
}
window.addEventListener('resize', resizeCanvases);
resizeCanvases();

/* ============================================================
   FIREWORKS ENGINE
   ============================================================ */
let fwParticles = [];
let fireworksOn = false;

const FW_COLORS = [
  '#f9a8c9','#e8668a','#d4b8e0','#d4a853','#f5d98a',
  '#ffffff','#f7c5a0','#ff6b9d','#c77dff','#ffdd00','#00e5ff',
];

class FWParticle {
  constructor(x,y,color){
    this.x=x; this.y=y;
    const a=rand(0,Math.PI*2), s=rand(3,11);
    this.vx=Math.cos(a)*s; this.vy=Math.sin(a)*s;
    this.alpha=1; this.color=color;
    this.size=rand(2,5); this.decay=rand(0.013,0.024);
    this.trail=[];
  }
  update(){
    this.trail.push({x:this.x,y:this.y});
    if(this.trail.length>6) this.trail.shift();
    this.vx*=0.97; this.vy*=0.97; this.vy+=0.18;
    this.x+=this.vx; this.y+=this.vy;
    this.alpha-=this.decay;
  }
  draw(ctx){
    this.trail.forEach((p,i)=>{
      ctx.globalAlpha=(i/this.trail.length)*this.alpha*0.5;
      ctx.fillStyle=this.color;
      ctx.beginPath(); ctx.arc(p.x,p.y,this.size*.5,0,Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha=this.alpha;
    ctx.fillStyle=this.color;
    ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
}

function burstFirework(x,y){
  const color=pick(FW_COLORS);
  for(let i=0;i<randInt(80,130);i++) fwParticles.push(new FWParticle(x,y,color));
}

function fwLoop(){
  fwCtx.clearRect(0,0,fwCanvas.width,fwCanvas.height);
  fwParticles=fwParticles.filter(p=>p.alpha>0.02);
  fwParticles.forEach(p=>{ p.update(); p.draw(fwCtx); });
  requestAnimationFrame(fwLoop);
}
// Always run the FW loop (lightweight when empty)
fwLoop();

function startAutoFireworks(){
  let count=0;
  function launch(){
    if(count++>=28) return;
    burstFirework(rand(fwCanvas.width*.1,fwCanvas.width*.9),
                  rand(fwCanvas.height*.05,fwCanvas.height*.55));
    setTimeout(launch, rand(300,800));
  }
  launch();
  setTimeout(launch,180);
  setTimeout(launch,420);
}

/* ============================================================
   FLOWER BURST
   ============================================================ */
const FLOWER_EMOJIS = ['🌸','🌺','🌼','🌷','🌻','💐','🌹','🪷','🏵️'];

class FlowerPetal {
  constructor(x,y){
    this.x=x; this.y=y;
    const a=rand(0,Math.PI*2), s=rand(2,7);
    this.vx=Math.cos(a)*s; this.vy=Math.sin(a)*s;
    this.emoji=pick(FLOWER_EMOJIS);
    this.size=rand(18,34);
    this.alpha=1; this.decay=rand(0.016,0.03);
    this.rot=rand(0,360); this.rotSpd=rand(-7,7);
  }
  update(){
    this.vx*=0.96; this.vy*=0.96; this.vy+=0.1;
    this.x+=this.vx; this.y+=this.vy;
    this.rot+=this.rotSpd; this.alpha-=this.decay;
  }
  draw(ctx){
    ctx.save();
    ctx.globalAlpha=Math.max(0,this.alpha);
    ctx.font=`${this.size}px serif`;
    ctx.translate(this.x,this.y);
    ctx.rotate(this.rot*Math.PI/180);
    ctx.fillText(this.emoji,-this.size/2,-this.size/2);
    ctx.restore();
  }
}

let flowerPetals=[];

function burstFlowers(x,y){
  for(let i=0;i<randInt(10,20);i++) flowerPetals.push(new FlowerPetal(x,y));
}

/* ============================================================
   CONFETTI ENGINE  (shares confCtx with flowers)
   ============================================================ */
let confPieces=[];
let confActive=false;

const CONF_COLORS=['#f9a8c9','#e8668a','#d4b8e0','#d4a853','#f5d98a','#f7c5a0','#fff','#ff6b9d','#c77dff','#ffd700'];

class ConfPiece {
  constructor(init=false){
    this.x=rand(0,confCanvas.width);
    this.y=init?rand(-200,confCanvas.height):rand(-60,-10);
    this.w=rand(6,14); this.h=rand(4,10);
    this.color=pick(CONF_COLORS);
    this.vx=rand(-1.5,1.5); this.vy=rand(2.5,5.5);
    this.vr=rand(-0.08,0.08); this.rot=rand(0,Math.PI*2);
    this.alpha=1; this.osc=rand(0,Math.PI*2); this.oscSpd=rand(0.03,0.07);
  }
  update(){
    this.osc+=this.oscSpd;
    this.x+=this.vx+Math.sin(this.osc)*1.2; this.y+=this.vy; this.rot+=this.vr;
    if(this.y>confCanvas.height+20){ this.x=rand(0,confCanvas.width); this.y=rand(-60,-10); }
  }
  draw(ctx){
    ctx.save(); ctx.globalAlpha=this.alpha;
    ctx.translate(this.x,this.y); ctx.rotate(this.rot);
    ctx.fillStyle=this.color;
    ctx.fillRect(-this.w/2,-this.h/2,this.w,this.h);
    ctx.restore();
  }
}

// Unified confetti+flower loop
function confFlowerLoop(){
  confCtx.clearRect(0,0,confCanvas.width,confCanvas.height);
  if(confActive) confPieces.forEach(p=>{ p.update(); p.draw(confCtx); });
  flowerPetals=flowerPetals.filter(p=>p.alpha>0);
  flowerPetals.forEach(p=>{ p.update(); p.draw(confCtx); });
  requestAnimationFrame(confFlowerLoop);
}
confFlowerLoop();

function startConfetti(){
  confActive=true;
  confPieces=Array.from({length:200},(_,i)=>new ConfPiece(i<80));
  setTimeout(()=>{
    const fade=()=>{
      confPieces.forEach(p=>p.alpha=Math.max(0,p.alpha-0.003));
      if(confPieces.some(p=>p.alpha>0)) requestAnimationFrame(fade);
      else confActive=false;
    };
    fade();
  },16000);
}

/* ============================================================
   MUSIC  — robust user-gesture unlock
   ============================================================ */
const audio    = $('bgMusic');
const musicBtn = $('musicToggle');
let musicPlaying=false;

function playMusic(){
  // Attempt to resume AudioContext (Chrome policy)
  try{
    const ACtx=window.AudioContext||window.webkitAudioContext;
    if(ACtx){ const tmp=new ACtx(); tmp.resume().then(()=>tmp.close()).catch(()=>{}); }
  }catch(e){}

  audio.currentTime=0;
  audio.volume=0;
  audio.muted=false;

  audio.play().then(()=>{
    musicPlaying=true;
    musicBtn.classList.add('playing');
    let vol=0;
    const fi=setInterval(()=>{
      vol=Math.min(vol+0.03,0.72);
      audio.volume=vol;
      if(vol>=0.72) clearInterval(fi);
    },80);
  }).catch(err=>{
    console.warn('Autoplay blocked:',err);
    showMusicHint();
  });
}

function showMusicHint(){
  if(document.querySelector('.music-hint')) return;
  const h=document.createElement('div');
  h.className='music-hint';
  h.innerHTML='🎵 Tap <b>♪</b> button to play music';
  document.body.appendChild(h);
  setTimeout(()=>h.remove(),5000);
}

musicBtn.addEventListener('click',()=>{
  if(musicPlaying){ audio.pause(); musicPlaying=false; musicBtn.classList.remove('playing'); }
  else playMusic();
});

/* ============================================================
   SURPRISE BUTTON
   ============================================================ */
const surpriseBtn  = $('surpriseBtn');
const overlay      = $('surpriseOverlay');
const closeBtn     = $('closeOverlay');
let surpriseTriggered=false;

surpriseBtn.addEventListener('click',()=>{
  if(surpriseTriggered) return;
  surpriseTriggered=true;

  // ① Music — this click IS the user gesture
  playMusic();

  // ② Auto fireworks
  startAutoFireworks();

  // ③ Confetti
  setTimeout(startConfetti,350);

  // ④ Flower burst at button
  const r=surpriseBtn.getBoundingClientRect();
  setTimeout(()=>burstFlowers(r.left+r.width/2,r.top+r.height/2),120);
  setTimeout(()=>burstFlowers(r.left+r.width/2,r.top+r.height/2),450);

  // ⑤ Wish card
  setTimeout(()=>{
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden','false');
  },900);
});

closeBtn.addEventListener('click',()=>{
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden','true');
  setTimeout(()=>$('memories').scrollIntoView({behavior:'smooth',block:'start'}),400);
});
overlay.addEventListener('click',e=>{ if(e.target===overlay) closeBtn.click(); });

/* ============================================================
   CLICK ANYWHERE → firework + flower burst
   ============================================================ */
document.addEventListener('click',e=>{
  if(e.target.closest('button,.photo-card,#surpriseOverlay,#preloader')) return;
  burstFirework(e.clientX,e.clientY);
  burstFlowers(e.clientX,e.clientY);
});

/* ============================================================
   PARALLAX
   ============================================================ */
document.addEventListener('mousemove',e=>{
  const pb=$('parallaxBg');
  if(!pb) return;
  pb.style.transform=`translate(${(e.clientX/window.innerWidth-.5)*14}px,${(e.clientY/window.innerHeight-.5)*10}px)`;
});

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
function initScrollReveal(){
  document.querySelectorAll('.section-intro,.quote-inner,.footer-section').forEach(el=>el.classList.add('reveal'));
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); obs.unobserve(en.target); } });
  },{threshold:0.12});
  document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
}

/* ============================================================
   HERO FADE-IN SAFETY NET
   ============================================================ */
document.addEventListener('DOMContentLoaded',()=>{
  setTimeout(()=>document.querySelectorAll('.fade-in-up').forEach(el=>el.classList.add('visible')),1900);
});
