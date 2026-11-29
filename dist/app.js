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
const sequence=birthdayDigits;
let turnFrame=0;
function showGameModel(angle){
  $('game-model').innerHTML=renderBuild(angle,count);
  $('game-model').setAttribute('aria-label',angle===90?layout.message+' in bricks':count+' bricks placed');
}
function revealMessage(){
  const finish=()=>{showGameModel(90);$('feedback').textContent=layout.message+'!';};
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
  const startTime=performance.now()+450;
  function turn(now){
    const progress=Math.max(0,Math.min(1,(now-startTime)/1800));
    if(progress===1){finish();return}
    if(progress>0)showGameModel(90*progress*progress*(3-2*progress));
    turnFrame=requestAnimationFrame(turn);
  }
  turnFrame=requestAnimationFrame(turn);
}
let active=false, count=0;
function controls(){
  $('start').hidden=active;
  $('reset').hidden=!active;
  [...$('pad').children].forEach(b=>b.disabled=!active||count===sequence.length);
}
function reset(){
  cancelAnimationFrame(turnFrame);active=false; count=0; showGameModel(0); $('seq').textContent='3';
  $('prompt').textContent='Enter '+sequence.length+' decimal digits of π to build the surprise.';
  $('feedback').textContent='';controls();
}
function start(){
  active=true;$('seq').textContent='3.';$('feedback').textContent='First digit after the decimal?';controls();
}
function enter(n){
  if(!active||count===sequence.length)return;
  if(n!==sequence[count]){$('feedback').textContent='Try again. The next digit is '+sequence[count]+'.';return;}
  count++;$('seq').textContent+=n;showGameModel(0);
  $('feedback').textContent=count===sequence.length?'Build complete. Watch it turn.':count+' '+(count===1?'brick':'bricks')+' placed.';controls();
  if(count===sequence.length)revealMessage();
}
pieces.forEach(p=>{let b=document.createElement('button');b.className='key';b.textContent=p.digit;b.onclick=()=>enter(String(p.digit));$('pad').append(b)});
$('start').onclick=start;$('reset').onclick=reset;
function route(){
  const build=location.hash==='#build';
  $('library').hidden=build;$('build').hidden=!build;
  $('liblink').removeAttribute('aria-current');$('buildlink').removeAttribute('aria-current');
  $(build?'buildlink':'liblink').setAttribute('aria-current','page');
}
document.addEventListener('keydown',e=>{
  if($('build').hidden||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(e.key==='.'&&!active)start();
  if(/^\d$/.test(e.key))enter(e.key);
});
window.addEventListener('hashchange',route);reset();route();
