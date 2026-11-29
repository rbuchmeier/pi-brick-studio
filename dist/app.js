const $ = id => document.getElementById(id);
const shade = (hex,k) => 'rgb('+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).join(',')+')';

// Project each stud from its grid position so the illustration follows the part dimensions.
function illustrate({w,l,hex,digit,lowerRowLength=l}, large=false) {
  const x=17,y=8,h=digit===0||digit===9?7:21;
  const a=l*x,b=w*x;
  const totalWidth=a+b, totalHeight=Math.max(l+1,lowerRowLength+w)*y+h;
  const width=large?totalWidth+38:Math.max(112,totalWidth+22);
  const height=large?totalHeight+31:Math.max(76,totalHeight+20);
  const left=(a-b-width)/2, top=(totalHeight-height)/2-3;
  const face=(points,k)=>'<polygon points="'+points+'" fill="'+shade(hex,k)+'" stroke="'+shade(hex,k*.84)+'" stroke-width=".8" stroke-linejoin="round"/>';
  let art='<ellipse cx="'+(a-b)/2+'" cy="'+(totalHeight-1)+'" rx="'+(totalWidth*.44)+'" ry="4.5" fill="black" opacity=".075"/>';
  const corners = lowerRowLength<l
    ? [[0,0],[l,0],[l,1],[lowerRowLength,1],[lowerRowLength,w],[0,w]]
    : [[0,0],[l,0],[l,w],[0,w]];
  const project=([col,row])=>[(col-row)*x,(col+row)*y];
  const bottom=([px,py])=>[px,py+h];
  for(let n=0;n<corners.length;n++){
    const from=corners[n],to=corners[(n+1)%corners.length];
    if(to[1]<=from[1] && to[0]>=from[0])continue;
    const start=project(from),end=project(to);
    art+=face([start,end,bottom(end),bottom(start)].join(' '),to[1]>from[1]?.74:.91);
  }
  art+=face(corners.map(project).join(' '),1.05);
  if(digit) for(let i=0;i<l;i++) for(let j=0;j<w;j++){
    if(j>0 && i>=lowerRowLength)continue;
    const cx=(i-j)*x,cy=(i+j+1)*y;
    art+='<g transform="translate('+cx+' '+cy+')"><path d="M-7 -4 H7 V0 A7 3.5 0 0 1 -7 0Z" fill="'+shade(hex,.83)+'"/><ellipse cy="-4" rx="7" ry="3.5" fill="'+shade(hex,1.09)+'" stroke="'+shade(hex,.96)+'" stroke-width=".8"/></g>';
  }
  return '<svg aria-hidden="true" viewBox="'+[left,top,width,height].join(' ')+'">'+art+'</svg>';
}
function card(p,interactive){
  const el=document.createElement(interactive?'button':'div');
  el.className='card';
  el.innerHTML='<span class="tilehead"><span class="num">'+p.digit+'</span><span class="swatch" style="background:'+p.hex+'"></span></span><span class="drawing">'+illustrate(p)+'</span><span class="name">'+p.name+'</span><span class="dim">'+p.color.toUpperCase()+'</span>';
  if(interactive) el.onclick=()=>select(p);
  return el;
}
function select(p){
  $('model').innerHTML=illustrate(p,true);
  $('modelname').textContent='DIGIT '+p.digit+'  /  '+p.name.toUpperCase();
  [...$('cards').children].forEach((c,i)=>c.setAttribute('aria-pressed',String(i===p.digit)));
}
pieces.forEach(p=>$('cards').append(card(p,true)));
for(const [digit,variants] of options){
  const group=document.createElement('fieldset');
  const legend=document.createElement('legend');
  legend.textContent='Digit '+digit;
  group.append(legend);
  const choices=variants.map(piece=>{
    const button=card(piece,true);
    button.setAttribute('aria-pressed',String(piece===pieces[digit]));
    button.onclick=()=>{
      pieces[digit]=piece;
      $('cards').children[digit].replaceWith(card(piece,true));
      choices.forEach((choice,i)=>choice.setAttribute('aria-pressed',String(variants[i]===piece)));
      select(piece);
    };
    group.append(button);
    return button;
  });
  $('variants').append(group);
}
select(pieces[5]);
// ---- Build game -----------------------------------------------------------
const sequence=birthdayDigits;
let turnFrame=0, active=false, count=0, hintLevel=0, hintStreak=0;
// Players build looking straight down at the decks; the finish tips the view
// a quarter-turn down to the front, where the letters line up.
const TOP_TILT=90, FRONT_TILT=1, FACING=90;
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function showGameModel(tilt=TOP_TILT,ghost=false){
  const svg=$('game-model');
  svg.innerHTML=renderBuild(FACING,ghost?count+1:count,tilt);
  if(ghost)markHint(svg,svg.querySelector('[data-brick="'+count+'"]'));
  svg.setAttribute('aria-label',tilt===FRONT_TILT?layout.message+' in bricks':count+' bricks placed, seen from above');
}
// Pulsing gold rings around the hinted brick, so even a flat chalk tile is easy to find.
function markHint(svg,brick){
  brick.classList.add('ghost');
  const box=brick.getBBox(), pad=4, ns='http://www.w3.org/2000/svg';
  const beacon=document.createElementNS(ns,'g');
  beacon.setAttribute('class','beacon');beacon.setAttribute('aria-hidden','true');
  for(const cls of ['halo','ring','ripple']){
    const r=document.createElementNS(ns,'rect');
    r.setAttribute('class',cls);
    r.setAttribute('x',box.x-pad);r.setAttribute('y',box.y-pad);
    r.setAttribute('width',box.width+2*pad);r.setAttribute('height',box.height+2*pad);
    r.setAttribute('rx',4);
    beacon.append(r);
  }
  svg.append(beacon,brick);
}
function revealMessage(){
  const finish=()=>{
    showGameModel(FRONT_TILT);
    $('build').classList.add('complete');
    say(layout.message+'!','win');
    $('pad').hidden=true;$('finale').hidden=false;
  };
  if(reducedMotion()){finish();return}
  const startTime=performance.now()+450;
  function turn(now){
    const progress=Math.max(0,Math.min(1,(now-startTime)/1800));
    if(progress===1){finish();return}
    if(progress>0)showGameModel(TOP_TILT+(FRONT_TILT-TOP_TILT)*progress*progress*(3-2*progress));
    turnFrame=requestAnimationFrame(turn);
  }
  turnFrame=requestAnimationFrame(turn);
}
// A hand carries each accepted brick in from off-stage, sets it on its spot,
// opens its fingers, and withdraws. Drawn in the overhead view's SVG units.
const SKIN='#e3ad86',SKIN_EDGE='#a8734f',NAIL='#f4d3bb',SLEEVE='#3a5b86',CUFF='#2b476b';
let placeFrame=0,placing=null;
function handMarkup(grip,reach,rotation){
  const half=grip/2, f=8, palm=Math.max(half+f,19), root=palm-5;
  const bend=rotation===0?1:-1;
  const finger=(cls,x0,tipX,curl)=>{
    const d='M'+x0+','+(-reach+4)+' Q'+(x0+curl)+','+(-reach*.45)+' '+tipX+',0';
    return '<g class="'+cls+'"><path d="'+d+'" stroke="'+SKIN_EDGE+'" stroke-width="'+(f+2)+'" stroke-linecap="round" fill="none"/>'
      +'<path d="'+d+'" stroke="'+SKIN+'" stroke-width="'+f+'" stroke-linecap="round" fill="none"/>'
      +'<ellipse cx="'+tipX+'" cy="-1.5" rx="2.6" ry="2" fill="'+NAIL+'"/></g>';
  };
  const arm='M0,'+(-reach-6)+' C0,'+(-reach-50)+' '+(bend*36)+','+(-reach-95)+' '+(bend*110)+','+(-reach-230);
  return '<g class="hand" pointer-events="none" aria-hidden="true"><g transform="rotate('+rotation+')">'
    +'<path d="'+arm+'" stroke="'+SKIN_EDGE+'" stroke-width="26" stroke-linecap="round" fill="none"/>'
    +'<path d="'+arm+'" stroke="'+SKIN+'" stroke-width="24" stroke-linecap="round" fill="none"/>'
    +'<path d="M0,'+(-reach-30)+' C0,'+(-reach-60)+' '+(bend*36)+','+(-reach-95)+' '+(bend*110)+','+(-reach-230)+'" stroke="'+SLEEVE+'" stroke-width="32" stroke-linecap="round" fill="none"/>'
    +'<path d="M-15,'+(-reach-30)+' h30" stroke="'+CUFF+'" stroke-width="6" stroke-linecap="round"/>'
    +finger('middle',root-1,half+f/2-4,3)
    +'<ellipse cx="0" cy="'+(-reach)+'" rx="'+palm+'" ry="14" fill="'+SKIN+'" stroke="'+SKIN_EDGE+'" stroke-width="1"/>'
    +finger('thumb',-root,-half-f/2+1.5,-7)
    +finger('index',root,half+f/2-1.5,7)
    +'</g></g>';
}
function placeBrick(index,done){
  cancelPlacement();
  const svg=$('game-model'), brick=svg.querySelector('[data-brick="'+index+'"]');
  if(!brick||window.matchMedia('(prefers-reduced-motion: reduce)').matches){if(done)done();return}
  const box=brick.getBBox(), cx=box.x+box.width/2, cy=box.y+box.height/2;
  // Pinch across the narrower side, near the end closest to the incoming hand.
  const fromTop=box.width<=box.height;
  const grip=fromTop?box.width:box.height, long=fromTop?box.height:box.width;
  const inset=Math.min(long/2,9), reach=inset+28;
  const gx=fromTop?cx:box.x+box.width-inset, gy=fromTop?box.y+inset:cy;
  const ns='http://www.w3.org/2000/svg', shadow=document.createElementNS(ns,'rect');
  for(const [k,v] of Object.entries({x:box.x,y:box.y,width:box.width,height:box.height,rx:2,fill:'#000'}))shadow.setAttribute(k,v);
  svg.append(shadow,brick);
  svg.insertAdjacentHTML('beforeend','<g transform="translate('+gx+' '+gy+')">'+handMarkup(grip,reach,fromTop?0:90)+'</g>');
  const hand=svg.lastElementChild, move=hand.querySelector('.hand');
  const thumb=hand.querySelector('.thumb'), pointer=hand.querySelector('.index'), middle=hand.querySelector('.middle');
  const half=grip/2, root=Math.max(half+8,19)-5; // matches handMarkup
  placing={done,finish(){cancelPlacement();showGameModel();if(done)done()},frame(t){
    const clamp=v=>Math.max(0,Math.min(1,v)), out=v=>1-(1-v)**3;
    const carry=out(clamp(t/.5)), lift=1-carry;
    const press=t>.5&&t<.62?1-.05*Math.sin(Math.PI*(t-.5)/.12):1;
    const scale=(1+.32*lift)*press, dx=78*lift, dy=-118*lift;
    brick.setAttribute('transform','translate('+(dx+cx)+' '+(dy+cy)+') scale('+scale+') translate('+(-cx)+' '+(-cy)+')');
    shadow.setAttribute('transform','translate('+(9*lift)+' '+(7*lift)+')');
    shadow.setAttribute('opacity',(.1+.25*carry)*(t<.55?1:0));
    const open=22*out(clamp((t-.58)/.12));
    thumb.setAttribute('transform','rotate('+open+' '+(-root)+' '+(-reach+4)+')');
    pointer.setAttribute('transform','rotate('+(-open)+' '+root+' '+(-reach+4)+')');
    middle.setAttribute('transform','rotate('+(-open*.6)+' '+(root-2)+' '+(-reach+4)+')');
    const away=clamp((t-.68)/.32)**2;
    const hx=dx+90*away, hy=dy-140*away;
    move.setAttribute('transform','translate('+hx+' '+hy+') scale('+(1+.18*lift+.12*away)+')');
    move.setAttribute('opacity',1-away);
  }};
  placing.frame(0);
  const begin=performance.now(), duration=950;
  function tick(now){
    const t=Math.min(1,(now-begin)/duration);
    if(t===1){placing.finish();return}
    placing.frame(t);placeFrame=requestAnimationFrame(tick);
  }
  placeFrame=requestAnimationFrame(tick);
}
function cancelPlacement(){cancelAnimationFrame(placeFrame);placeFrame=0;placing=null}
function say(text,tone=''){const f=$('feedback');f.textContent=text;f.dataset.tone=tone}
function replay(el,cls){el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls)}
function renderSequence(){
  const typed=sequence.slice(0,count);
  $('seq').innerHTML='<b>3</b>'+(active?'<b>.</b>':'')
    +Array.from(typed,n=>'<span style="--c:'+pieces[n].hex+'">'+n+'</span>').join('')
    +(count<sequence.length?'<i class="caret"></i>':'');
  $('seq').setAttribute('aria-label','3'+(active?'.':'')+typed);
}
function updateCounter(){
  const left=sequence.length-count;
  $('remaining').textContent=left;
  $('remaining-label').textContent=left===1?'brick to go':'bricks to go';
  $('progress-bar').style.width=(100*count/sequence.length)+'%';
}
function controls(){
  const done=count===sequence.length;
  for(const key of $('pad').children){
    if(key.dataset.key==='.'){key.hidden=active;continue}
    if(key.dataset.key==='back'){key.disabled=!active||done;continue}
    key.disabled=(key.dataset.key!=='h'&&!active)||done;
  }
}
function start(){
  if(active)return;
  active=true;renderSequence();controls();
  say('First digit after the decimal point?');
}
function enter(n){
  if(!active||count===sequence.length)return;
  hintStreak=0;
  if(n!==sequence[count]){
    say('Not quite. Try again, or press H for a hint.','miss');
    replay($('seq'),'miss');
    const key=$('pad').querySelector('[data-key="'+n+'"]');
    if(key)replay(key,'miss');
    return;
  }
  count++;hintLevel=0;
  renderSequence();updateCounter();showGameModel();controls();
  say(count===sequence.length?'Last brick. Watch it tip up.':'');
  placeBrick(count-1,count===sequence.length?revealMessage:null);
}
// First press outlines where the next brick goes (count its studs);
// a second press names the digit.
function hint(){
  if(count===sequence.length)return;
  // Asking for help before the decimal point fills it in for the player.
  if(!active){active=true;renderSequence();controls()}
  hintStreak++;
  // Three hints in a row: offer to jump straight to the final brick.
  if(hintStreak>=3&&count<sequence.length-1){hintStreak=0;$('skip-dialog').returnValue='';$('skip-dialog').showModal();return}
  cancelPlacement();
  hintLevel=Math.min(2,hintLevel+1);
  showGameModel(TOP_TILT,true);
  say(hintLevel===1?'Count the studs on the glowing brick.':'The next digit is '+sequence[count]+'.','hint');
}
// Backspace lifts the most recent brick off; with none left it takes back the
// decimal point. A finished build stays finished.
function undo(){
  if(!active||count===sequence.length)return;
  cancelPlacement();hintLevel=0;hintStreak=0;
  if(count===0){
    active=false;renderSequence();controls();showGameModel();
    say('Press . to begin');return;
  }
  count--;
  renderSequence();updateCounter();showGameModel();controls();
  say(count===0?'First digit after the decimal point?':'');
}
function skipToLast(){
  cancelPlacement();
  count=sequence.length-1;hintLevel=0;hintStreak=0;
  renderSequence();updateCounter();showGameModel();controls();
  say('One brick to go. What is the last digit?');
}
$('skip-dialog').addEventListener('close',()=>{if($('skip-dialog').returnValue==='skip')skipToLast()});
// ---- After the reveal: drag to inspect, or start over -----------------------
let inspecting=false, view={yaw:FACING,pitch:FRONT_TILT}, drag=null;
function drawInspect(){
  const svg=$('game-model');
  svg.innerHTML=renderBuild(view.yaw,sequence.length,view.pitch);
  svg.setAttribute('aria-label','Sculpture turned '+Math.round(view.yaw)+' degrees and tilted '+Math.round(view.pitch)+' degrees');
}
function setInspecting(on){
  inspecting=on;
  $('build').classList.toggle('inspecting',on);
  const svg=$('game-model');
  if(on){svg.tabIndex=0;svg.focus({preventScroll:true})}else svg.removeAttribute('tabindex');
  $('inspect').textContent=on?'Show the message':'Inspect the sculpture';
  say(on?'Drag to turn it. Arrow keys work too.':layout.message+'!',on?'':'win');
}
// Ease back to the front view, where the letters line up.
function faceFront(){
  cancelAnimationFrame(turnFrame);
  const from={...view}, travel=((FACING-from.yaw)%360+540)%360-180;
  const settle=()=>{view={yaw:FACING,pitch:FRONT_TILT};drawInspect();setInspecting(false)};
  if(reducedMotion()){settle();return}
  const begin=performance.now();
  function step(now){
    const t=Math.min(1,(now-begin)/700), e=t*t*(3-2*t);
    if(t===1){settle();return}
    view={yaw:from.yaw+travel*e,pitch:from.pitch+(FRONT_TILT-from.pitch)*e};
    drawInspect();turnFrame=requestAnimationFrame(step);
  }
  turnFrame=requestAnimationFrame(step);
}
function turnBy(dYaw,dPitch){
  view.yaw=((view.yaw+dYaw)%360+360)%360;
  view.pitch=Math.max(0,Math.min(90,view.pitch+dPitch));
  drawInspect();
}
$('inspect').onclick=()=>inspecting?faceFront():setInspecting(true);
$('game-model').addEventListener('pointerdown',e=>{
  if(!inspecting||e.button!==0)return;
  cancelAnimationFrame(turnFrame);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  $('game-model').setPointerCapture(e.pointerId);
  $('build').classList.add('dragging');
});
$('game-model').addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  // Scale by the drawing's width so a full-width drag is about one full turn.
  const per=360/$('game-model').getBoundingClientRect().width;
  turnBy(-(e.clientX-drag.x)*per,(e.clientY-drag.y)*per*.6);
  drag.x=e.clientX;drag.y=e.clientY;
});
for(const type of ['pointerup','pointercancel'])$('game-model').addEventListener(type,()=>{drag=null;$('build').classList.remove('dragging')});
$('game-model').addEventListener('keydown',e=>{
  if(!inspecting)return;
  const step={ArrowLeft:[8,0],ArrowRight:[-8,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];
  if(step){turnBy(...step);e.preventDefault()}
});
function restart(){
  cancelAnimationFrame(turnFrame);cancelPlacement();
  inspecting=false;drag=null;view={yaw:FACING,pitch:FRONT_TILT};
  $('build').classList.remove('complete','inspecting','dragging');
  $('game-model').removeAttribute('tabindex');
  active=false;count=0;hintLevel=0;hintStreak=0;
  $('pad').hidden=false;$('finale').hidden=true;
  showGameModel();renderSequence();updateCounter();controls();
  say('Press . to begin');
}
$('restart').onclick=restart;
function buildPad(){
  const keys=[['.','.'],...pieces.map(p=>[String(p.digit),String(p.digit),p.hex]),['back','⌫'],['h','Hint']];
  for(const [key,label,hex] of keys){
    const b=document.createElement('button');
    b.type='button';b.className='key'+(key==='.'?' dot':key==='h'?' hint':key==='back'?' back':'');
    b.dataset.key=key;
    b.innerHTML=key==='h'?'Hint <kbd>H</kbd>':label;
    if(key==='.')b.setAttribute('aria-label','Decimal point, start');
    if(key==='back')b.setAttribute('aria-label','Backspace, remove last brick');
    if(hex)b.style.setProperty('--c',hex);
    b.onclick=()=>key==='.'?start():key==='h'?hint():key==='back'?undo():enter(key);
    $('pad').append(b);
  }
}
function route(){
  const build=location.hash!=='#library';
  document.body.classList.toggle('build-mode',build);
  $('library').hidden=build;$('build').hidden=!build;
  $('liblink').removeAttribute('aria-current');$('buildlink').removeAttribute('aria-current');
  $(build?'buildlink':'liblink').setAttribute('aria-current','page');
  window.scrollTo(0,0);
}
document.addEventListener('keydown',e=>{
  if($('build').hidden||$('skip-dialog').open||e.ctrlKey||e.metaKey||e.altKey||(e.repeat&&e.key!=='Backspace'))return;
  if(e.key==='.'){start();e.preventDefault()}
  else if(/^\d$/.test(e.key))enter(e.key);
  else if(e.key==='h'||e.key==='H')hint();
  else if(e.key==='Backspace'){undo();e.preventDefault()}
});
buildPad();showGameModel();renderSequence();updateCounter();controls();
say('Press . to begin');
window.addEventListener('hashchange',route);route();
