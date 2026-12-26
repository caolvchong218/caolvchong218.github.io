// Draw the same artwork in a static profile header and on an interactive home page.
const Artwork = (() => {
  'use strict';
  const {sin,cos,sqrt,PI,max,min,abs,floor}=Math;
  const TAU = 2*PI, N = 218;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  function surface(canvas) {
    const c=canvas.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    const k=min(canvas.width/600,canvas.height/500);
    c.setTransform(k,0,0,k,canvas.width/2-300*k,canvas.height/2-250*k);
    c.lineJoin='round'; c.lineCap='round';
    return c;
  }
  function line(c,points,fill=null,stroke=null,width=1,close=!!fill){
    c.beginPath();
    c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    if(close)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function disc(c,x,y,r,style){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=style;c.fill();
  }
  function grad(c,x,y,x2,y2,stops){
    const g=c.createLinearGradient(x,y,x2,y2);
    for(let [t,colour] of stops)g.addColorStop(t,colour);
    return g;
  }
  function shadow(c,x,y,rx,ry,opacity=.14){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(14,47,121,'+opacity+')');g.addColorStop(.58,'rgba(14,47,121,'+opacity*.52+')');
    g.addColorStop(1,'rgba(42,77,152,0)');
    disc(c,0,0,1,g);c.restore();
  }
  // A. The same 218 points in three arrangements. No library, texture or external assets.
  function digits(){
    const result=[];
    // Two rows of points along original, hand-drawn numerals. 2*(38+22+22+27) = 218.
    const lines=[
      ['M46 182 C72 84 221 114 181 201 C168 234 120 263 35 359 L177 359',38,false],
      ['M235 181 L309 130 L278 359',22,false],
      ['M468 125 C556 125 545 237 454 237 C370 237 378 125 468 125 Z',22,true],
      ['M454 254 C556 254 536 380 435 380 C331 380 351 254 454 254 Z',27,true]
    ];
    for(const [shape,n,closed] of lines){
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',shape);
      const length=path.getTotalLength();
      for(let i=0;i<n;i++){
        const at=i*length/(closed?n:n-1);
        const p=path.getPointAtLength(at),a=path.getPointAtLength(max(0,at-1)),b=path.getPointAtLength(min(length,at+1));
        const dx=b.x-a.x,dy=b.y-a.y,k=7.25/Math.hypot(dx,dy);
        for(const dir of [-1,1])result.push([p.x-292-dy*k*dir,p.y-250+dx*k*dir,.74-.14*dir,6.55]);
      }
    }
    return result;
  }
  function dots(kind=0) {
    if(kind===2)return digits();
    const list=[];
    for(let i=0;i<N;i++){
      const angle=i*PI*(3-sqrt(5))-.3;
      const t=(i+.5)/N;
      if(kind===0){
        const r=sqrt(t);
        const z=sqrt(1-r*r);
        list.push([r*cos(angle)*216,r*sin(angle)*216,z,9.15+3.55*z+.5*sin(angle*2)]);
      } else if(kind===1){
        // Shorten both outer rows equally (13 + 12×16 + 13).
        const row=i<13?0:1+floor((i-13)/16);
        const col=row===0?i:(i-13)%16, u=(col-((row===13||row===0)?6:7.5))/7.5, v=(row-6.5)/6.5;
        const ridge=sin(3.4*u+1.44*v+.4)*.89+cos(1.4*v-.2)*.22;
        list.push([u*181+v*73,(v*105-u*37)-ridge*68,.52+.28*v+.15*ridge,9.85+2.4*v]);
      }
    }
    return list;
  }
  const blend=(from,to,t)=>from.map((point,i)=>point.map((v,k)=>lerp(v,to[i][k],t)));
  function paintDots(canvas,list,rotation=0){
    const c=surface(canvas);
    shadow(c,306,478,145,17,.106);
    c.translate(300,244);
    const cr=cos(rotation),sr=sin(rotation);
    const points=list.map(([x,y,z,r])=>[x*cr-y*sr,x*sr+y*cr,z,r]);
    // Keep the outer beads clear of the canvas edge when the wide layouts rotate.
    let fit=1;
    for(const [x,y,z,r] of points)fit=min(fit,289/(abs(x)+r+2),235/(abs(y)+r+2));
    c.scale(fit,fit);
    points.sort((a,b)=>a[2]-b[2]);
    for (const [x,y,z,r] of points){
      const L=clamp((-x*.62-y*.86)/350 + .38*z+.29,0,1);
      const hue=216+14*(1-L);
      const col=(l,s=89)=>'hsl('+hue+','+s+'%,'+clamp(l,17,98)+'%)';
      const g=c.createRadialGradient(x-r*.42,y-r*.48,r*.06,x-r*.12,y-r*.1,r*1.15);
      g.addColorStop(0,col(61+30*L));g.addColorStop(.28,col(50+31*L,97));
      g.addColorStop(.65,col(35+27*L,91));g.addColorStop(.88,col(23+24*L,90));g.addColorStop(1,col(38+25*L,94));
      disc(c,x+.8,y+1.6,r+.25,'#22458217');disc(c,x,y,r,g);
      c.beginPath();c.arc(x,y,r*.83,3.62,4.32);
      c.lineWidth=r*.085;c.strokeStyle='rgba(255,255,255,'+(.28+.3*L)+')';c.stroke();
    }
  }

  // C. Strip k consists of exactly 2k+1 blocks, assigned by max(row,col)=k.
  function squares(canvas,n=5,open=1,selected=-1){
    const c=surface(canvas);
    // Rotate an orthographic camera from the spread isometric view to a true n×n overhead square.
    // At the overhead endpoint there are no residual side faces or skew.
    const f=clamp(open/.74), turn=f*f*(3-2*f);
    const incline=Math.acos(.536),theta=turn*PI/4, tilt=incline*turn;
    const scale=lerp(374,221*Math.SQRT2,turn)/n;
    const ux=scale*cos(theta),uy=scale*sin(theta)*cos(tilt);
    const vx=-scale*sin(theta),vy=scale*cos(theta)*cos(tilt);
    const h=40*5/n*sin(tilt)/sin(incline);
    const spread=open*22*5/n, skew=open*10*5/n;
    const base=(500-((uy+vy)*n+h+(n-1)*spread))/2-3;
    shadow(c,308,500-base-16,213,49,.14*turn);
    function center(i,j){
      const k=max(i,j);
      return [300+(i+.5-n/2)*ux+(j+.5-n/2)*vx+(k-(n-1)*.65)*skew,base+(i+.5)*uy+(j+.5)*vy+k*spread];
    }
    const blues=[
      ['#eef8ff','#b7dafa','#8dbbee','#76a9e7'],
      ['#d6edff','#97c9ff','#629bed','#457cd7'],
      ['#acdbff','#6ea9ff','#3e7dec','#285ed4'],
      ['#85bcff','#498cff','#2059df','#1546bd'],
      ['#5e9cfe','#2864f2','#113fc4','#0b2991'],
      ['#396efa','#143dd1','#0b2698','#061964'],
    ];
    const layers=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)layers.push({i,j,k:max(i,j)});
    layers.sort((a,b)=>a.k-b.k||(a.i+a.j)-(b.i+b.j));
    const at=(x,y,i,j)=>[x+(ux*i+vx*j)*.482,y+(uy*i+vy*j)*.482];
    const w=.482*(ux-vx),d=.482*(uy+vy);
    for(let {i,j,k} of layers){
      const [x,y]=center(i,j);
      const [lit,face,side,dark]=selected<0?blues[Math.round(k*5/(n-1))]:
           k===selected?blues[4]:['#edf4fc','#d8e6f7','#b4cbe7','#a0badd'];
      const top=at(x,y,-1,-1),left=at(x,y,-1,1),right=at(x,y,1,-1),front=at(x,y,1,1),
           lower=p=>[p[0],p[1]+h],lowL=lower(left),lowF=lower(front),lowR=lower(right);
      const L=grad(c,x-w,y,x,y+h,[[0,face],[1,side]]);
      const R=grad(c,x+w,y,x,y+h,[[0,side],[1,dark]]);
      if(h>.1){
        line(c,[left,front,lowF,lowL],L,'#19338c55',.8);
        line(c,[front,right,lowR,lowF],R,'#12297966',.8);
      }
      const sky=grad(c,x-w*.4,y-d,x+w*.4,y+d,[[0,lit],[1,face]]);
      line(c,[top,right,front,left],sky,'#ffffffd9',1.35);
      line(c,[lowL,left,front,lowF],null,'#deeeff8c',.85);
      line(c,[left,top,right].map(p=>[lerp(p[0],x,.06),lerp(p[1],y,.06)]),null,'#f3fcff88',.85);
    }
  }
  return {N,surface,line,disc,grad,shadow,dots,blend,paintDots,squares,clamp};
})();
