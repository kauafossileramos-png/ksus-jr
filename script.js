(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- progresso salvo (só neste navegador) ---------- */
const KEY='rouli-v1';
let P={unlocked:1,stars:{},best:{},sound:true};
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&typeof r==='object')P=Object.assign(P,r)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};

/* ---------- conteúdo ---------- */
const WORLDS=[
  {key:'add',sym:'+',name:'Fossa Fedida',op:'Adição',blurb:'Junte os montinhos antes que as moscas cheguem.',ops:['add']},
  {key:'sub',sym:'−',name:'Cano Entupido',op:'Subtração',blurb:'Desentupa o cano tirando o que sobra.',ops:['sub']},
  {key:'mul',sym:'×',name:'Lixão Radioativo',op:'Multiplicação',blurb:'Aqui tudo se multiplica, principalmente o fedor.',ops:['mul']},
  {key:'div',sym:'÷',name:'Estação de Tratamento',op:'Divisão',blurb:'Reparta tudo em partes iguais, sem sobrar nada.',ops:['div']},
  {key:'mix',sym:'?',name:'Esgoto Geral',op:'Todas as operações',blurb:'A grande descarga final: as quatro operações misturadas.',ops:['add','sub','mul','div'],steps:12}
];
const LEVELS=['Cheirinho leve','Fedido','Radioativo'];
const OK_MSG=['Plop! Acertou!','Que cheiro bom de acerto!','Rouli está orgulhoso!','Fluiu liso!','Cocô de ouro!','Mandou bem, sem enrolação!'];
const NO_MSG=['Ih, deu ruim. Que fedor!','Tá cheirando a erro…','Rouli escorregou na casca de banana!','Opa, entupiu o cano!','As moscas gostaram disso…'];

/* ---------- gerador de questões por operação e nível (1 a 3) ---------- */
const GEN={
  add(t){
    let a,b;
    if(t===1){a=rand(1,9);b=rand(1,9)}else if(t===2){a=rand(10,60);b=rand(6,39)}else{a=rand(150,500);b=rand(45,399)}
    const ans=a+b;
    return {sym:'+',a,b,ans,
      hint:`Some as unidades primeiro, depois as dezenas${t===3?' e as centenas':''}. Passou de 9? Então "vai um".`,
      near:[ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,Math.abs(a-b)]};
  },
  sub(t){
    let a,b;
    if(t===1){a=rand(6,18);b=rand(1,a-1)}else if(t===2){a=rand(30,99);b=rand(11,a-5)}else{a=rand(250,900);b=rand(85,a-40)}
    const ans=a-b;
    return {sym:'−',a,b,ans,
      hint:`Pense assim: quanto falta de ${b} para chegar em ${a}? ${b} + ? = ${a}.`,
      near:[ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,a+b]};
  },
  mul(t){
    let a,b;
    if(t===1){a=rand(2,5);b=rand(2,10)}else if(t===2){a=rand(3,9);b=rand(3,10)}else{a=rand(6,12);b=rand(6,12)}
    const ans=a*b;
    return {sym:'×',a,b,ans,
      hint:`${a} × ${b} é somar o número ${b}, ${a} vezes.`,
      near:[a*(b+1),a*(b-1),(a+1)*b,(a-1)*b,a+b,ans+10,ans-10]};
  },
  div(t){
    let b,q;
    if(t===1){b=rand(2,5);q=rand(2,10)}else if(t===2){b=rand(3,9);q=rand(3,10)}else{b=rand(6,12);q=rand(6,15)}
    const a=b*q;
    return {sym:'÷',a,b,ans:q,
      hint:`Pense na multiplicação: ${b} × ? = ${a}. A resposta é ${q}.`,
      near:[q+1,q-1,q+2,q-2,b,q*2,Math.max(0,q-3)]};
  }
};
function makeQuestion(op,t){const q=GEN[op](t);q.op=op;q.key=`${q.a}${q.sym}${q.b}`;return q}
function makeOptions(q){
  const s=new Set();
  for(const n of shuffle(q.near.filter(n=>Number.isFinite(n)&&n>=0&&n!==q.ans))){if(s.size>=3)break;s.add(n)}
  for(let k=1;s.size<3;k++){const n=q.ans+(k%2?k:-k);if(n>=0&&n!==q.ans)s.add(n)}
  return shuffle([q.ans,...s]);
}

/* ---------- desenhos ---------- */
const ROULI=(mood='idle')=>`<svg class="rouli" data-mood="${mood}" viewBox="0 -26 120 150" role="img" aria-label="Rouli, o cocô" xmlns="http://www.w3.org/2000/svg">
<g class="stink" fill="none" stroke="#9be22d" stroke-width="3" stroke-linecap="round"><path d="M40 4 q-7-6 0-12 q7-6 0-12"/><path d="M82 2 q-7-6 0-12 q7-6 0-12"/></g>
<g fill="#94602d" stroke="#4e2f12" stroke-width="3.5" stroke-linejoin="round">
<path d="M10 96 C10 80 30 70 60 70 C90 70 110 80 110 96 C110 111 90 117 60 117 C30 117 10 111 10 96Z"/>
<path d="M22 72 C22 56 38 48 60 48 C82 48 98 56 98 72 C98 79 82 82 60 82 C38 82 22 79 22 72Z"/>
<path d="M34 52 C34 38 46 31 60 31 C74 31 86 38 86 52 C86 58 74 61 60 61 C46 61 34 58 34 52Z"/>
<path d="M60 33 C49 29 51 14 63 9 C65 20 75 24 70 34Z"/></g>
<g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"><path d="M18 96 q4-10 14-12"/><path d="M32 66 q3-8 12-10"/></g>
<ellipse cx="29" cy="104" rx="5" ry="3" fill="#d98a6a" opacity=".5"/><ellipse cx="91" cy="104" rx="5" ry="3" fill="#d98a6a" opacity=".5"/>
<g class="eyes-o"><circle cx="43" cy="93" r="9" fill="#fff" stroke="#4e2f12" stroke-width="2"/><circle cx="77" cy="93" r="9" fill="#fff" stroke="#4e2f12" stroke-width="2"/>
<circle cx="45" cy="94" r="4.5" fill="#2a1608"/><circle cx="79" cy="94" r="4.5" fill="#2a1608"/><circle cx="46.6" cy="92.2" r="1.6" fill="#fff"/><circle cx="80.6" cy="92.2" r="1.6" fill="#fff"/></g>
<g class="eyes-x" stroke="#2a1608" stroke-width="3" stroke-linecap="round"><path d="M38 88l10 10M48 88l-10 10M72 88l10 10M82 88l-10 10"/></g>
<g class="brow" stroke="#2a1608" stroke-width="3" stroke-linecap="round"><path d="M32 84L51 79"/><path d="M88 84L69 79"/></g>
<path class="m m-idle" d="M52 106 Q60 112 68 106" fill="none" stroke="#2a1608" stroke-width="3" stroke-linecap="round"/>
<g class="m m-happy"><path d="M48 103 Q60 121 72 103Z" fill="#2a1608" stroke="#2a1608" stroke-width="3" stroke-linejoin="round"/><ellipse cx="60" cy="111" rx="5" ry="3" fill="#e0607a"/></g>
<path class="m m-sad" d="M51 112 Q60 103 69 112" fill="none" stroke="#2a1608" stroke-width="3" stroke-linecap="round"/>
<path class="m m-worry" d="M48 108 q4-5 8 0 t8 0 t8 0" fill="none" stroke="#2a1608" stroke-width="3" stroke-linecap="round"/>
</svg>`;
const FLY=`<svg viewBox="0 0 36 28" aria-hidden="true"><ellipse class="wing" cx="14" cy="8" rx="8" ry="5" fill="#cfe8ff" opacity=".65"/><ellipse class="wing" cx="23" cy="7" rx="8" ry="5" fill="#cfe8ff" opacity=".65"/><ellipse cx="17" cy="17" rx="9" ry="6" fill="#1b1b1b" stroke="#7d8c66" stroke-width="1"/><circle cx="28" cy="16" r="5" fill="#1b1b1b" stroke="#7d8c66" stroke-width="1"/><circle cx="30" cy="14.5" r="1.8" fill="#ff4d4d"/><circle cx="30.5" cy="17.5" r="1.4" fill="#ff4d4d"/></svg>`;
const TOILET=`<svg viewBox="0 0 80 92" role="img" aria-label="Vaso Dourado"><rect x="16" y="4" width="48" height="30" rx="6" fill="#f2c14e" stroke="#a9741a" stroke-width="3"/><circle cx="56" cy="13" r="3" fill="#fff6d0"/><path d="M6 38H74C74 62 62 76 40 78C18 76 6 62 6 38Z" fill="#f2c14e" stroke="#a9741a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="40" cy="40" rx="30" ry="6" fill="#46c6e8" stroke="#a9741a" stroke-width="3"/><rect x="28" y="76" width="24" height="14" rx="3" fill="#f2c14e" stroke="#a9741a" stroke-width="3"/><path d="M12 46 q4 14 14 20" fill="none" stroke="#fff6d0" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`;
const STAR=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}" aria-hidden="true"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z"/></svg>`;
const starRow=n=>[1,2,3].map(i=>STAR(i<=n)).join('');
const LOCK=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke-width="2"/></svg>`;
const ROLL=lost=>`<svg viewBox="0 0 28 28" class="${lost?'lost':''}" role="img" aria-label="${lost?'vida perdida':'vida'}"><circle cx="14" cy="14" r="11" fill="#eef2e4" stroke="#a6b392" stroke-width="2"/><circle cx="14" cy="14" r="4" fill="#12160e"/><path d="M14 10a4 4 0 0 0-4 4" fill="none" stroke="#a6b392" stroke-width="1.5"/></svg>`;

/* ---------- sons (Web Audio, sem arquivos) ---------- */
let AC=null;
function ac(){
  if(!P.sound)return null;
  try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return null}
  return AC;
}
function tone(f0,f1,dur,type,vol,delay=0){
  const c=ac();if(!c)return;const t=c.currentTime+delay;
  const o=c.createOscillator(),g=c.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.05);
}
const sPlop=()=>{tone(520,170,.14,'sine',.3);tone(700,260,.1,'sine',.15,.08)};
function sFart(){
  const c=ac();if(!c)return;const t=c.currentTime;
  const o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter(),g=c.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(48,t+.5);
  l.frequency.value=32;lg.gain.value=18;l.connect(lg);lg.connect(o.frequency);
  f.type='lowpass';f.frequency.value=420;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.55);
  o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);l.start(t);o.stop(t+.6);l.stop(t+.6);
}
function sFlush(){
  const c=ac();if(!c)return;const t=c.currentTime,len=Math.floor(c.sampleRate*1.4);
  const buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource();s.buffer=buf;
  const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=1.2;
  b.frequency.setValueAtTime(300,t);b.frequency.exponentialRampToValueAtTime(1800,t+.6);b.frequency.exponentialRampToValueAtTime(200,t+1.3);
  const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+1.35);
  s.connect(b);b.connect(g);g.connect(c.destination);s.start(t);
}
const sWin=()=>[523,659,784,1047].forEach((f,i)=>tone(f,f*1.002,.22,'triangle',.25,1.2+i*.13));
const sUp=()=>{tone(440,440,.1,'square',.12);tone(660,660,.16,'square',.12,.1)};

/* ---------- efeitos visuais ---------- */
function burst(el,glyph,n){
  if(reduce||!el)return;
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/3,fx=$('#fx');
  for(let i=0;i<n;i++){
    const s=document.createElement('span');s.className='fxp';s.textContent=glyph;s.style.left=cx+'px';s.style.top=cy+'px';fx.appendChild(s);
    const ang=-Math.PI/2+(Math.random()-.5)*2.4,d=60+Math.random()*90;
    s.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},
      {transform:`translate(calc(-50% + ${Math.cos(ang)*d}px),calc(-50% + ${Math.sin(ang)*d}px)) scale(${1+Math.random()*.6}) rotate(${(Math.random()-.5)*120}deg)`,opacity:0}],
      {duration:700+Math.random()*400,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).onfinish=()=>s.remove();
  }
}
function floatText(el,text){
  if(reduce||!el)return;
  const r=el.getBoundingClientRect(),s=document.createElement('span');s.className='fxt';s.textContent=text;
  s.style.left=(r.left+r.width/2)+'px';s.style.top=r.top+'px';$('#fx').appendChild(s);
  s.animate([{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-38px)',opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'}).onfinish=()=>s.remove();
}
const hop=()=>{const e=$('#rw svg');if(e&&!reduce)e.animate([{transform:'translateY(0)'},{transform:'translateY(-28px) scale(1.06,.94)'},{transform:'translateY(0)'}],{duration:420,easing:'ease-out'})};
const shake=()=>{const e=$('#rw svg');if(e&&!reduce)e.animate([{transform:'translateX(0)'},{transform:'translateX(-9px) rotate(-6deg)'},{transform:'translateX(9px) rotate(6deg)'},{transform:'translateX(-6px)'},{transform:'translateX(0)'}],{duration:420})};

/* ---------- estado do jogo ---------- */
let S=null,GID=0,cur='menu';
const mult=()=>S.streak>=6?3:S.streak>=3?2:1;
const later=(fn,ms)=>{const g=S&&S.gid;setTimeout(()=>{if(S&&S.gid===g)fn()},ms)};
const setMood=m=>{const e=$('#rw .rouli');if(e)e.dataset.mood=m};
const idleMood=()=>S.lives===1?'worried':'idle';

function show(name){
  cur=name;
  ['menu','game','result'].forEach(n=>{$('#'+n).hidden=n!==name});
  $('#btnMenu').hidden=name==='menu';
  $('#brand').hidden=name!=='menu';
  if(name==='menu')renderMenu();
  window.scrollTo(0,0);
}

function renderMenu(){
  $('#heroRouli').innerHTML=ROULI('happy');
  $('#worlds').innerHTML=WORLDS.map((w,i)=>{
    const open=i<P.unlocked,st=P.stars[w.key]||0,best=P.best[w.key]||0;
    return `<button class="wcard${w.key==='mix'?' wide':''}${open?'':' locked'}" data-i="${i}"${open?'':' disabled'}>
      <span class="sym" aria-hidden="true">${w.sym}</span>
      <span class="wn">${w.name}</span>
      <span class="wo">${w.op}</span>
      <span class="wb">${w.blurb}</span>
      <span class="wf">${open
        ?`<span class="stars" role="img" aria-label="${st} de 3 estrelas">${starRow(st)}</span><span>${best?'Recorde '+best:'Sem recorde'}</span>`
        :`<span class="lock">${LOCK}Vença ${WORLDS[i-1].name} para abrir</span>`}</span>
    </button>`;
  }).join('');
  $$('#worlds .wcard:not(.locked)').forEach(b=>b.onclick=()=>startGame(+b.dataset.i));
}

function startGame(i){
  const w=WORLDS[i];
  S={gid:++GID,i,w,steps:w.steps||10,step:0,lives:3,score:0,streak:0,bestStreak:0,tier:1,maxTier:1,tierRun:0,wrongRow:0,
     asked:0,correct:0,stats:{add:[0,0],sub:[0,0],mul:[0,0],div:[0,0]},missed:[],lastKey:'',locked:true,over:false,q:null,t0:0};
  show('game');
  $('#gWorld').textContent=w.name;
  $('#track').innerHTML=`<div class="floor"></div>${Array.from({length:S.steps},(_,k)=>`<i class="mark" data-i="${k+1}" style="--p:${(k+1)/S.steps}"></i>`).join('')}<div class="toilet">${TOILET}</div><div class="flies" id="flies"></div><div class="rw" id="rw">${ROULI('idle')}</div>`;
  fb('','Responda rápido para ganhar pontos extras.','Use os botões ou as teclas 1 a 4.');
  hud();
  nextQuestion();
}

function hud(){
  $('#score').textContent=S.score;
  $('#combo').textContent='x'+mult();
  $('#stepTxt').textContent=`Passo ${S.step}/${S.steps}`;
  const lv=$('#gLevel');lv.textContent=LEVELS[S.tier-1];lv.className='pill t'+S.tier;
  $('#lives').innerHTML=[0,1,2].map(k=>ROLL(k>=S.lives)).join('');
  const tr=$('#track');tr.style.setProperty('--p',S.step/S.steps);
  $$('.mark',tr).forEach(m=>m.classList.toggle('done',+m.dataset.i<=S.step));
  const fl=$('#flies');fl.style.setProperty('--gap',[-10,34,70,120][S.lives]+'px');
  const nf=[9,5,3,2][S.lives];
  if(fl.childElementCount!==nf)fl.innerHTML=Array.from({length:nf},(_,k)=>`<span class="fly" style="--x:${(k*13)%40}px;--y:${(k*17)%46}px;--d:${(k*.23).toFixed(2)}s">${FLY}</span>`).join('');
}

function fb(kind,msg,hint,showCont){
  const f=$('#fb');f.className='fb'+(kind?' '+kind:'');
  $('#fbMsg').textContent=msg;$('#fbHint').textContent=hint;
  $('#cont').hidden=!showCont;
}

function nextQuestion(){
  if(S.over)return;
  let q,n=0;
  do{q=makeQuestion(pick(S.w.ops),S.tier);n++}while(q.key===S.lastKey&&n<10);
  S.q=q;S.lastKey=q.key;S.locked=false;
  $('#qText').textContent=`${q.a} ${q.sym} ${q.b} = ?`;
  $('#answers').innerHTML=makeOptions(q).map((v,k)=>`<button class="ans" data-v="${v}"><span class="k" aria-hidden="true">${k+1}</span>${v}</button>`).join('');
  $$('#answers .ans').forEach(b=>b.onclick=()=>answer(+b.dataset.v,b));
  fb('','Qual é o resultado?','Use os botões ou as teclas 1 a 4.');
  setMood(idleMood());
  const bar=$('#bar');bar.style.transition='none';bar.style.width='100%';void bar.offsetWidth;
  bar.style.transition='width 10s linear';bar.style.width='0%';
  S.t0=performance.now();
}

function answer(v,btn){
  if(!S||S.locked||S.over)return;
  S.locked=true;
  const q=S.q,ok=v===q.ans,dt=performance.now()-S.t0;
  const bar=$('#bar'),pw=bar.parentElement.getBoundingClientRect().width||1,cw=bar.getBoundingClientRect().width;
  bar.style.transition='none';bar.style.width=(cw/pw*100)+'%';
  S.asked++;S.stats[q.op][1]++;
  $$('#answers .ans').forEach(b=>{
    b.disabled=true;
    if(+b.dataset.v===q.ans)b.classList.add('ok');
    else if(b===btn)b.classList.add('no');
    else b.classList.add('dim');
  });
  const rouli=$('#rw svg');
  if(ok){
    S.correct++;S.stats[q.op][0]++;S.streak++;S.bestStreak=Math.max(S.bestStreak,S.streak);S.tierRun++;S.wrongRow=0;
    const gain=10*S.tier*mult()+Math.max(0,Math.round(5*(1-dt/10000)));
    S.score+=gain;S.step=Math.min(S.steps,S.step+1);
    let msg=pick(OK_MSG)+` +${gain}`,hint=S.streak>=3?`Sequência de ${S.streak}: combo x${mult()}!`:'';
    if(S.tierRun>=3&&S.tier<3){S.tier++;S.maxTier=Math.max(S.maxTier,S.tier);S.tierRun=0;hint=`Subiu de nível: ${LEVELS[S.tier-1]}!`;sUp()}
    fb('ok',msg,hint);
    setMood('happy');hop();sPlop();burst(rouli,'💩',6);floatText($('#score'),'+'+gain);
    hud();
    if(S.step>=S.steps){later(win,700)}else{later(()=>{if(!S.over)nextQuestion()},1100)}
  }else{
    S.streak=0;S.tierRun=0;S.wrongRow++;S.lives--;S.step=Math.max(0,S.step-1);
    if(!S.missed.some(m=>m.key===q.key))S.missed.push({key:q.key,text:`${q.a} ${q.sym} ${q.b} = ${q.ans}`});
    let hint=q.hint;
    if(S.wrongRow>=2&&S.tier>1){S.tier--;S.wrongRow=0;hint+=` Vamos com calma: nível ${LEVELS[S.tier-1]}.`}
    fb('no',`${pick(NO_MSG)} A resposta certa é ${q.ans}.`,hint,S.lives>0);
    setMood('sad');shake();sFart();burst(rouli,'💨',4);
    hud();
    if(S.lives<=0){S.over=true;later(lose,900)}else{$('#cont').focus({preventScroll:true})}
  }
}

function win(){
  S.over=true;setMood('win');sFlush();sWin();
  const e=$('#rw svg');
  if(e&&!reduce)e.animate([{transform:'translate(0,0) rotate(0) scale(1)'},{transform:'translate(34px,-22px) rotate(200deg) scale(.8)',offset:.5},{transform:'translate(64px,12px) rotate(760deg) scale(0)'}],{duration:1200,easing:'ease-in',fill:'forwards'});
  const key=S.w.key;
  P.stars[key]=Math.max(P.stars[key]||0,S.lives);
  P.best[key]=Math.max(P.best[key]||0,S.score);
  if(S.i+1>=P.unlocked)P.unlocked=Math.min(WORLDS.length,S.i+2);
  save();
  later(()=>showResult(true),1700);
}
function lose(){
  setMood('dizzy');sFart();
  P.best[S.w.key]=Math.max(P.best[S.w.key]||0,S.score);save();
  later(()=>showResult(false),1500);
}

function showResult(won){
  const acc=S.asked?Math.round(S.correct/S.asked*100):0,stars=won?S.lives:0;
  const names={add:'Adição',sub:'Subtração',mul:'Multiplicação',div:'Divisão'};
  const perOp=S.w.ops.length>1?Object.keys(S.stats).filter(k=>S.stats[k][1]).map(k=>`<div class="stat"><span class="lbl">${names[k]}</span><strong>${S.stats[k][0]}/${S.stats[k][1]}</strong></div>`).join(''):'';
  const title=won?(stars===3?'Descarga perfeita!':stars===2?'Rouli chegou ao Vaso Dourado!':'Por pouco! Cheirou a tragédia.'):'As moscas pegaram o Rouli!';
  const sub=won?(stars===3?'Nenhuma vida perdida no caminho.':'O caminho foi sujo, mas ele chegou lá.'):'Revise as contas abaixo e tente de novo.';
  const hasNext=won&&S.i<WORLDS.length-1;
  $('#result').innerHTML=`<div class="res">
    <div class="res-top"><div class="pic">${ROULI(won?'win':'dizzy')}</div>
      <div><p class="eyebrow">${S.w.name}</p><h2>${title}</h2><p class="lead" style="margin-top:8px">${sub}</p>
      <div class="stars" role="img" aria-label="${stars} de 3 estrelas" style="margin-top:12px">${starRow(stars)}</div></div></div>
    <div class="facts">
      <div class="stat"><span class="lbl">Pontos</span><strong>${S.score}</strong></div>
      <div class="stat"><span class="lbl">Acertos</span><strong>${S.correct}/${S.asked}</strong></div>
      <div class="stat"><span class="lbl">Precisão</span><strong>${acc}%</strong></div>
      <div class="stat"><span class="lbl">Maior sequência</span><strong>${S.bestStreak}</strong></div>
      <div class="stat"><span class="lbl">Nível máximo</span><strong>${LEVELS[S.maxTier-1]}</strong></div>
      ${perOp}
    </div>
    ${S.missed.length?`<div class="review"><h3>Revise estas contas</h3><ul>${S.missed.slice(0,8).map(m=>`<li>${m.text}</li>`).join('')}</ul></div>`:''}
    <div class="actions">
      ${hasNext?'<button class="btn" id="rNext">Próximo esgoto</button>':''}
      <button class="btn${hasNext?' ghost':''}" id="rAgain">Jogar de novo</button>
      <button class="btn ghost" id="rMenu">Menu</button>
    </div></div>`;
  const i=S.i;
  show('result');
  const n=$('#rNext');if(n)n.onclick=()=>startGame(i+1);
  $('#rAgain').onclick=()=>startGame(i);
  $('#rMenu').onclick=()=>{S=null;show('menu')};
  (n||$('#rAgain')).focus({preventScroll:true});
}

/* ---------- controles ---------- */
$('#cont').onclick=()=>{if(S&&!S.over&&S.locked)nextQuestion()};
$('#btnMenu').onclick=()=>{S=null;show('menu')};
$('#btnUnlock').onclick=()=>{P.unlocked=WORLDS.length;save();renderMenu()};
const snd=$('#btnSound');
const paintSound=()=>{snd.textContent='Som: '+(P.sound?'ligado':'desligado');snd.setAttribute('aria-pressed',String(P.sound))};
snd.onclick=()=>{P.sound=!P.sound;save();paintSound();if(P.sound)sPlop()};
paintSound();
document.addEventListener('keydown',e=>{
  if(cur!=='game'||!S||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^[1-4]$/.test(e.key)){const b=$$('#answers .ans')[+e.key-1];if(b&&!b.disabled)b.click()}
});

show('menu');
})();
