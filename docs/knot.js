(() => {
  'use strict';
  const canvas = document.querySelector('#knot');
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) {
    const image = new Image();
    image.src = './knot.png';
    image.alt = '三叶结';
    canvas.replaceWith(image);
    return;
  }
  const {PI,cos,sin,hypot,round,max,min} = Math;
  const tau = 2*PI;
  const controls = [...document.querySelectorAll('[data-q]')];
  const names = {3:'三叶结',5:'五叶结',7:'T(2, 7)'};
  let q = 3, yaw = 0, pitch = 0, mesh, frame = 0;
  // Put the starting view in model space so all input uses screen axes.
  const tilt = -.1, turn = 1.85;
  function initial(x,y,z) {
    const ax=x*cos(tilt)+z*sin(tilt);
    return [ax*cos(turn)-y*sin(turn), ax*sin(turn)+y*cos(turn), z*cos(tilt)-x*sin(tilt)];
  }
  const normalize = ([x,y,z]) => {
    const len = hypot(x,y,z);
    return [x/len,y/len,z/len];
  };
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];

  // A tube around a T(2,q) curve. The torus normal is perpendicular
  // to the knot tangent and gives a periodic frame without a seam.
  function geometry() {
    const m = {3:192,5:240,7:280}[q], n = 28;
    const R = 1.32, r = .73, radius = {3:.31,5:.221,7:.169}[q];
    const points = [];
    const faces = [];
    for (let i=0;i<m;i++) {
      const t = tau*i/m, u = 2*t, v = q*t;
      const a = R+r*cos(v), b = -q*r*sin(v);
      const x = a*cos(u), y = a*sin(u), z = r*sin(v);
      const T = normalize([b*cos(u)-2*y, b*sin(u)+2*x, r*q*cos(v)]);
      const N = [cos(u)*cos(v),sin(u)*cos(v),sin(v)];
      const B = cross(T,N);
      for (let j=0;j<n;j++) {
        const theta = tau*j/n, c = cos(theta), s = sin(theta);
        const nx=c*N[0]+s*B[0], ny=c*N[1]+s*B[1], nz=c*N[2]+s*B[2];
        points.push([...initial(x+nx*radius,y+ny*radius,z+nz*radius),...initial(nx,ny,nz)]);
        const k=(i+1)%m, l=(j+1)%n;
        faces.push([i*n+j,k*n+j,k*n+l,i*n+l,0,0,0,i%2===0,j%2===0]);
      }
    }
    return {points,faces,screen:points.map(()=>new Float32Array(6))};
  }
  const palette = Array.from({length:120}, (_,i)=>{
    const t=i/119;
    const table = [[9,30,111],[17,64,193],[41,100,226],[99,154,250],[170,205,255],[226,241,255]];
    const j=min(table.length-2,Math.floor(t*(table.length-1)));
    const r=t*(table.length-1)-j;
    return 'rgb('+table[j].map((c,k)=>round(c+(table[j+1][k]-c)*r)).join(',')+')';
  });
  function draw(){
    frame=0;
    const box=canvas.getBoundingClientRect(), dpr=min(2.3,window.devicePixelRatio||1);
    if (!box.width||!box.height) return;
    const w=round(box.width*dpr), h=round(box.height*dpr);
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    ctx.clearRect(0,0,w,h);
    const {points,screen,faces}=mesh;
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    function rotate(src,p,k) {
      const x=src[k], y=src[k+1],z=src[k+2];
      const a=x*cy+z*sy,b=z*cy-x*sy,c=y*cp-b*sp;
      p[k]=a; p[k+1]=-c; p[k+2]=y*sp+b*cp;
    }
    for (let i=0;i<points.length;i++) {
      const p=screen[i];
      rotate(points[i],p,0); rotate(points[i],p,3);
      left=min(left,p[0]); right=max(right,p[0]); top=min(top,p[1]);bottom=max(bottom,p[1]);
    }
    const scale=min(.94*w/(right-left),.935*h/(bottom-top),min(w,h)*.251);
    const dx=(w-(left+right)*scale)/2,dy=(h-(bottom+top)*scale)/2;
    for (const p of screen) {p[0]=dx+p[0]*scale;p[1]=dy+p[1]*scale;}
    const visible=[];
    for (const f of faces) {
      const a=screen[f[0]],b=screen[f[1]],c=screen[f[2]],d=screen[f[3]];
      const nz=(a[5]+b[5]+c[5]+d[5])*.25;
      if(nz<-.05) continue;
      const nx=(a[3]+b[3]+c[3]+d[3])*.25,ny=(a[4]+b[4]+c[4]+d[4])*.25;
      f[4]=(a[2]+b[2]+c[2]+d[2])*.25;
      const light=-.35*nx-.64*ny+.665*nz;
      f[5]=round(119*min(1,max(0,.24+.56*light+.105*f[4]+.125*nz)));
      f[6]=nz;
      visible.push(f);
    }
    visible.sort((a,b)=>a[4]-b[4]);
    ctx.lineJoin='round';
    const ink='rgba(9,46,145,.66)',mid='rgba(12,61,173,.33)';
    const wt=max(.85,scale*.008);
    for (const f of visible) {
      const a=screen[f[0]],b=screen[f[1]],c=screen[f[2]],d=screen[f[3]];
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=palette[f[5]];
      ctx.lineWidth=1.05;ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(d[0],d[1]);
      ctx.strokeStyle=f[7]?ink:mid;ctx.lineWidth=(f[7] ? .77 : .47)*wt;ctx.stroke();
      if(f[8]){
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
        ctx.strokeStyle=f[6]<.28?ink:mid;ctx.lineWidth=.66*wt;ctx.stroke();
      }
    }
  }
  function redraw() {if (!frame) frame=requestAnimationFrame(draw);}
  function reset() {
    pitch = 0; yaw = 0;
    redraw();
  }
  function choose(next) {
    q=next;mesh=geometry();
    for (const b of controls) b.setAttribute('aria-pressed',String(Number(b.dataset.q)===q));
    document.getElementById('knot-title').textContent=names[q];
    document.getElementById('turns').textContent=String(q);
    canvas.setAttribute('aria-label',names[q]+'，T(2,'+q+')。拖动或用方向键旋转，按 Home 复位。');
    reset();
  }
  canvas.hidden=false;
  document.querySelector('.knot-controls').hidden=false;
  document.querySelector('#knot-help .interactive').hidden=false;
  for (const b of controls) b.addEventListener('click',()=>choose(Number(b.dataset.q)));
  document.getElementById('reset').addEventListener('click',reset);
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{
    if (drag || !e.isPrimary || e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    const k=5/canvas.clientWidth;
    yaw+=k*dx;
    pitch+=k*dy;
    drag.x=e.clientX;drag.y=e.clientY;redraw();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(name,e=>{if(e.pointerId===drag?.id)drag=null;});
  }
  canvas.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey) return;
    const step=e.shiftKey ? .5 : .18;
    switch(e.key){
      case 'ArrowLeft': yaw-=step; break;
      case 'ArrowRight': yaw+=step; break;
      case 'ArrowUp': pitch-=step; break;
      case 'ArrowDown': pitch+=step; break;
      case 'Home': reset(); break;
      default:return;
    }
    e.preventDefault();redraw();
  });
  choose(q);
  if (typeof ResizeObserver!=='undefined') new ResizeObserver(redraw).observe(canvas);
  window.addEventListener('resize',redraw,{passive:true});
})();
