(() => {
  'use strict';
  const el = id => document.getElementById(id), canvas = el('picture');
  function fallback(){
    const image = new Image();
    image.src = './dots.png';
    image.alt = '218 个蓝点排成圆盘';
    canvas.replaceWith(image);
  }
  if (!canvas.getContext('2d') || typeof Artwork==='undefined') return fallback();
  const modeButtons = [...document.querySelectorAll('[data-mode]')];
  const artButtons = [...document.querySelectorAll('[data-art]')];
  const less = el('less-block'), more = el('more-block'), toggle = el('compose');
  const sum = el('odd-sum'), hint = el('hint');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {dots,paintDots,blend,squares,clamp,N} = Artwork;
  let targets;
  try { targets=[dots(0),dots(1),dots(2)]; } catch { return fallback(); }
  if(!targets.every(layout=>layout.length===N && layout.every(row=>row.every(Number.isFinite))))return fallback();
  const labels=['圆盘','波浪','数字 218'];
  let art=location.hash==='#square'?'square':'points';
  let mode=0, model=targets[0], angle=0, open=1, spread=true, n=5, selected=-1;
  let frame=0, drag=null, ignoreNext=false;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
  function animate(ms, render){
    stop();
    if(reduce.matches){render(1);return;}
    const start=performance.now();
    function tick(time){
      const t=clamp((time-start)/ms);
      frame=0;
      render(.5-.5*Math.cos(Math.PI*t));
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function draw(){
    if(art==='points')paintDots(canvas,model,angle);
    else squares(canvas,n,open,selected);
  }
  function label(){
    if(art==='points'){
      canvas.setAttribute('aria-label',`218 个点组成${labels[mode]}，点按切换排列，左右拖动旋转`);
      hint.textContent='点一下换个排列，左右拖动可以旋转。';
    }else{
      canvas.setAttribute('aria-label',`${n*n} 块积木，${spread?'拼成 '+n+' 行 '+n+' 列的正方形':'分成 '+n+' 个大小为奇数的组'}`);
      toggle.textContent=spread?'拼起来':'拆开看';
      if(selected<0)hint.textContent=spread?'点一个奇数，看看是哪一组方块。':`${n} 行，每行 ${n} 块，一共 ${n*n} 块。`;
      else hint.textContent=selected===0?'第一组只有 1 块。':`这一组有 ${selected+1} + ${selected} = ${selected*2+1} 块，正好补齐两条边。`;
    }
  }
  function chooseMode(index, motion=true){
    mode=(index+targets.length)%targets.length;
    modeButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===mode)));
    const from=model, to=targets[mode], a=angle;
    label();
    const render=t=>{model=t===1?to:blend(from,to,t);angle=a*(1-t);draw();};
    stop();if (motion)animate(630,render);else render(1);
  }
  function mark(k){
    selected=selected===k?-1:k;
    for(const b of sum.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.index===selected));
    label();draw();
  }
  function levels(next) {
    stop();open=spread?1:0;
    n=clamp(next,2,7);selected=-1;
    less.disabled=n===2;more.disabled=n===7;
    sum.replaceChildren();
    for(let i=0;i<n;i++){
      const plus=document.createElement('span');plus.className='plus';plus.textContent='+';
      if(i)sum.append(plus);
      const b=document.createElement('button');b.type='button';b.dataset.index=String(i);
      b.textContent=String(2*i+1);
      b.setAttribute('aria-pressed','false');
      b.setAttribute('aria-label',`标出第 ${i+1} 组的 ${2*i+1} 块`);
      b.addEventListener('click',()=>mark(i));sum.append(b);
    }
    const eq=document.createElement('span');eq.className='plus';eq.textContent='=';
    const answer=document.createElement('span');answer.className='answer';
    answer.textContent=String(n);
    const power=document.createElement('sup');power.textContent='2';answer.append(power);
    sum.append(eq,answer);
    el('reason-example').textContent=`从 ${n-1} × ${n-1} 的正方形出发，在一边补上 ${n-1} 块，另一边再补 ${n} 块。多出来的 ${2*n-1} 块，正好把它变成 ${n} × ${n} 的正方形。`;
    label();draw();
  }
  function arrange(value){
    spread=value;
    const a=open,b=value?1:0;
    label();animate(700,t=>{open=a+(b-a)*t;draw();});
  }
  function setArt(next){
    stop();art=next;drag=null;ignoreNext=false;
    const points=art==='points';
    for(const b of artButtons)b.setAttribute('aria-pressed',String(b.dataset.art===next));
    el('dot-controls').hidden=!points;
    for(const id of ['block-controls','odd-sum','reason'])el(id).hidden=points;
    el('reason').open=false;
    if(points)chooseMode(mode,false);else levels(n);
  }
  function activate(back=false){
    if(art==='points')chooseMode(mode+(back?-1:1));else arrange(!spread);
  }
  artButtons.forEach(b=>b.addEventListener('click',()=>setArt(b.dataset.art)));
  modeButtons.forEach((b,i)=>b.addEventListener('click',()=>chooseMode(i)));
  less.addEventListener('click',()=>levels(n-1));
  more.addEventListener('click',()=>levels(n+1));
  toggle.addEventListener('click',()=>arrange(!spread));
  canvas.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    switch(e.key){
      case ' ':case 'Enter':case 'ArrowRight':activate();break;
      case 'ArrowLeft':activate(true);break;
      case 'ArrowUp':case 'ArrowDown':
        if(art==='square')levels(n+(e.key==='ArrowUp'?1:-1));
        else{stop();model=targets[mode];angle+=e.key==='ArrowUp' ? .15 : -.15;draw();}
        break;
      case 'Home':
        if(art==='points')chooseMode(0);else{spread=true;levels(5);}
        break;
      default:return;
    }
    e.preventDefault();
  });
  canvas.addEventListener('click',e=>{
    if(ignoreNext&&e.detail){ignoreNext=false;return;}
    activate();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    ignoreNext=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,start:open};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!ignoreNext && (Math.abs(dx)<6 || Math.abs(dx)<Math.abs(e.clientY-drag.y)))return;
    ignoreNext=true;stop();
    const distance=dx/canvas.clientWidth;
    if(art==='points'){model=targets[mode];angle=drag.angle+distance*4;}
    else open=clamp(drag.start+2*distance);
    draw();
  });
  const end=e=>{
    if(drag?.id!==e.pointerId)return;
    if(ignoreNext&&art==='square')arrange(open>=.5);
    drag=null;
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  function openLink(){
    if(location.hash!=='#square'&&location.hash!=='#points')return;
    setArt(location.hash.slice(1));
    if(el('sketch').getBoundingClientRect().bottom>innerHeight)
      el('sketch').scrollIntoView({block:'center'});
  }
  window.addEventListener('hashchange',openLink);
  canvas.hidden=false;el('underplot').hidden=false;hint.hidden=false;
  setArt(art);
  if(location.hash==='#square'||location.hash==='#points')requestAnimationFrame(openLink);
})();
