const sculpture=document.getElementById('turntable');
const rotate=document.getElementById('angle');
const tilt=document.getElementById('tilt');
const play=document.getElementById('play');
let rotation=0,elevation=13,frame=0;

function updateDial(input,value){
  input.value=Math.round(value);
  input.setAttribute('aria-valuetext',input.value+' degrees');
  input.parentElement.style.setProperty('--bearing',(-135+270*input.value/input.max)+'deg');
  document.getElementById(input.id+'-value').textContent=input.value+'°';
}
function draw(yaw,pitch){
  rotation=yaw;elevation=pitch;
  updateDial(rotate,yaw);updateDial(tilt,pitch);
  sculpture.innerHTML=renderBuild(yaw,sculptureBricks.length,pitch);
  sculpture.setAttribute('aria-label','Sculpture rotated '+rotate.value+' degrees and tilted '+tilt.value+' degrees');
}
function stop(){
  cancelAnimationFrame(frame);frame=0;
  if(rotation===90&&elevation===1)play.textContent='Turn back';
  else play.textContent=rotation%360===0&&elevation===13?'Play quarter-turn':'Show reveal';
}
function manualView(){
  draw(Number(rotate.value),Number(tilt.value));stop();
}
// The native range inputs handle keyboard and assistive technology interaction.
// Pointer positions follow the same 270-degree arc as the physical dial markings.
for(const input of [rotate,tilt]){
  input.addEventListener('input',manualView);
  function point(event){
    const box=input.getBoundingClientRect();
    const dx=event.clientX-box.left-box.width/2,dy=event.clientY-box.top-box.height/2;
    if(Math.hypot(dx,dy)<4)return;
    const bearing=Math.max(-135,Math.min(135,Math.atan2(dx,-dy)*180/Math.PI));
    input.value=Math.round(Number(input.max)*(bearing+135)/270);
    manualView();
  }
  input.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    event.preventDefault();input.focus();input.setPointerCapture(event.pointerId);point(event);
  });
  input.addEventListener('pointermove',event=>{
    if(input.hasPointerCapture(event.pointerId))point(event);
  });
}
document.getElementById('top').addEventListener('click',()=>{draw(90,90);stop()});
play.addEventListener('click',()=>{
  if(frame){stop();return}
  const reverse=rotation===90&&elevation===1;
  const target=reverse?0:90,pitch=reverse?13:1;
  const start=rotation,initialPitch=elevation;
  const travel=((target-start+540)%360)-180;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){draw(target,pitch);stop();return}
  const time=performance.now(),duration=1900;
  play.textContent='Pause turn';
  function tick(now){
    const t=Math.min(1,(now-time)/duration);
    const progress=t*t*(3-2*t);
    if(t===1){draw(target,pitch);stop();return}
    draw((start+travel*progress+360)%360,initialPitch+(pitch-initialPitch)*progress);
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
});
document.getElementById('front').innerHTML=renderBuild(90,sculptureBricks.length,1);
document.getElementById('front').setAttribute('aria-label',layout.message+' spelled by brick shapes');
document.getElementById('description').textContent='The letters connect to the studded plates on both tiers.';
document.getElementById('digits').innerHTML='<b>3.</b>'+Array.from(birthdayDigits,n=>'<span style="--digit-color:'+pieces[n].hex+'">'+n+'</span>').join('');
draw(0,13);
