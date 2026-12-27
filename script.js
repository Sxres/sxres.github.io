const T=(x,y,s,c='',a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="lb ${c}">${s}</text>`;
const B=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;

// The loss surface on the contents page, seen from above and to one side, and the way down it.
const loss=(()=>{
  const S=158,cx=210,cy=317,TY=.55,H=95,lean=.28,N=28,
  Z=(x,y)=>.55*(1-y)+.25*(1-x)+.1*Math.sin(3*x+1.3*y)-.95*Math.exp(-((x+.5)**2/.03+(y-.72)**2/.04))-.45*Math.exp(-((x-.5)**2/.1+(y-.25)**2/.07))+.28*Math.exp(-((x-.05)**2/.04+(y-.5)**2/.12))+.3*Math.exp(-((x-1)**2/.05+y*y/.1)),
  Q=(x,y)=>[cx+S*(x+lean*y),cy+S*TY*y-H*Z(x,y)],
  G=[...Array(N+1)].map((_,j)=>[...Array(N+1)].map((_,i)=>{const x=-1+2*i/N,y=-1+2*j/N;return[...Q(x,y),Z(x,y)]})),
  cr=(p0,p1,p2,p3,t)=>p1.map((_,i)=>.5*(2*p1[i]+(p2[i]-p0[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t*t+(3*p1[i]-p0[i]-3*p2[i]+p3[i])*t**3)),
  // n+1 even steps along a smooth route through the given places.
  route=(V,n)=>[...Array(n+1)].map((_,k)=>{const u=k/n*(V.length-1),i=Math.min(V.length-2,Math.floor(u));return cr(V[Math.max(0,i-1)],V[i],V[i+1],V[Math.min(V.length-1,i+2)],u-i)}),
  f=p=>p[0].toFixed(1)+' '+p[1].toFixed(1);
  // The grid, one strip of squares at a time from far to near, so each strip hides what is behind it.
  // A strip is its own shape, some hatching where it is steep, and its lines, drawn twice like everything else.
  const grid=take=>{
    const [first,second]=[0,1].map(again=>{
      const line=(name,at)=>[...Array(N+1)].map((_,n)=>{
        const r=dice(name+n,take+again*97),bend=[...Array(N/4+2)].map(()=>r()),
          p=[...Array(N+1)].map((_,k)=>{const u=k%4/4,b=k>>2,off=(.8+.5*again)*(bend[b]+(bend[b+1]-bend[b])*u*u*(3-2*u)),[x,y]=at(n,k);return name=='row'?[x,y+off]:[x+off,y]}),
          past=(a,b)=>{const q=(1.6+1.4*r())/Math.hypot(a[0]-b[0],a[1]-b[1]);return[a[0]+(a[0]-b[0])*q,a[1]+(a[1]-b[1])*q]};
        p[0]=past(p[0],p[1]);p[N]=past(p[N],p[N-1]);return p});
      return{rows:line('row',(n,k)=>G[n][k]),cols:line('col',(n,k)=>G[k][n])}});
    const pen=({rows,cols},j)=>'M'+rows[j].map(f).join('L')+cols.map(c=>`M${f(c[j])}L${f(c[j+1])}`).join('')+(j==N-1?'M'+rows[N].map(f).join('L'):'');
    return[...Array(N)].map((_,j)=>{
      const r=dice('hatch'+j,take),at=(a,b,u)=>[a[0]+(b[0]-a[0])*u+.5*r(),a[1]+(b[1]-a[1])*u+.5*r()];let shape='',hatch='';
      for(let i=0;i<N;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],e=G[j+1][i],deep=(.5-(a[2]+b[2]+c[2]+e[2])/4)*.7;
        shape+=`M${f(a)}L${f(b)}L${f(c)}L${f(e)}Z`;
        // Closer together the deeper it gets, and more of them where the squares are stretched.
        const n=deep>.09?Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])*(.1+.42*Math.min(.5,deep))):0;
        for(let q=1;q<=n;q++){const u=2*(q-.5)/n;hatch+=u<=1?`M${f(at(a,b,u))}L${f(at(a,e,u))}`:`M${f(at(b,c,u-1))}L${f(at(e,c,u-1))}`}}
      return{shape,hatch,first:pen(first,j),second:pen(second,j)}})};
  return{Q,route,grid}})();

const homeDiagram=()=>{
  const{Q,route,grid}=loss,pen=(d,w,o)=>`<path d="${d}" class="mesh s-r" fill="none" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`,
    line=(V,c)=>K('S '+route(V,30).map(p=>Q(...p).map(v=>v.toFixed(1)).join(' ')).join(' '),c,2.4),
    // Steps that would touch the one before, or the last one, are left out.
    steps=V=>{const p=route(V,10).map(q=>Q(...q)),apart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])>=12;let last=p[0];return p.map(([x,y],k)=>({x:+x.toFixed(1),y:+y.toFixed(1),k})).filter(({x,y,k})=>{const keep=!k||k==10||apart([x,y],last)&&apart([x,y],p[10]);if(keep)last=[x,y];return keep})},
    down=[[.78,-.75],[.65,-.45],[.4,-.25],[.2,.05],[.05,.4],[-.1,.5],[-.5,.72]];
  let g=T(210,36,'the way down is rarely a straight line','lr')+grid(0).map(s=>`<path d="${s.shape}" class="f-p"/>`+pen(s.hatch,.8,.55)+pen(s.first,1,1)+pen(s.second,.6,.5)).join('');
  [[[.85,-.5],[.95,-.1],[.8,.3],[.95,.6],[.9,.9]],[[-.85,-.85],[-.6,-.65],[-.35,-.55],[-.05,-.5],[.15,-.35],[.38,-.05],[.55,.15],[.5,.27]]].forEach(V=>g+='<g opacity=".3">'+line(V)+steps(V).map(({x,y,k})=>dot(x,y,k?4:6)).join('')+'</g>');
  g+=line(down,'s-i descent live')+steps(down).map(({x,y,k})=>`<g class="step" data-k="${k}" data-x="${x}" data-y="${y}">${k==10?dot(x,y,3.5,'s-r')+K(`O ${x} ${y} 5.5`,'s-i',1.8):dot(x,y,k?4:6)}</g>`).join('');
  return `<svg viewBox="0 14 420 430" role="img" aria-label="3D loss surface with a path of gradient descent steps">${g}</svg>`;
};

const PL=(d,w,c='',o='')=>`<path d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${c?`class="${c}"`:'style="stroke:var(--paper)"'} ${o}/>`;
// Random numbers from -1 to 1 that always come out the same for the same name and take.
const dice=(name,take)=>{let seed=take*7919;for(const c of name)seed=Math.imul(seed^c.charCodeAt(0),16777619);
  return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2147483648-1}};
// The rough pen every drawing is made with: lines wander, overshoot their corners, and come out a little
// different for every take. Shapes are L x y x y… (a line), P x y x y… (a closed shape), O x y r (a circle) and
// S x y x y… (one smooth curve). part draws only the start of the line.
const rough=(shape,take=0,loose=1,part=1)=>{
  const r=dice(shape,take),[kind,...rest]=shape.split(' '),v=rest.map(Number),pts=[];
  let lines=[];
  if(kind=='O'){const[x,y,R]=v,n=Math.max(9,Math.round(R*.9)),from=r()*Math.PI,turn=Math.PI*2*(1.05+.05*r()),drift=loose*r();
    lines=[[...Array(n+1)].map((_,i)=>{const q=R+loose*.55*r()+drift*(i/n-.5),w=from+turn*i/n;return[x+q*Math.cos(w),y+q*Math.sin(w)]})]}
  else{for(let i=0;i<v.length;i+=2)pts.push([v[i],v[i+1]]);
    if(kind=='S')lines=[pts.map(([x,y])=>[x+loose*.5*r(),y+loose*.5*r()])];
    else{if(kind=='P')pts.push(pts[0]);
      lines=pts.slice(1).map(([X,Y],i)=>{const[x,y]=pts[i],len=Math.hypot(X-x,Y-y),u=(X-x)/len,w=(Y-y)/len,past=()=>Math.min(3.4,len*.07)*loose*(.55+.45*r()),
        a=-past(),b=len+past(),n=Math.max(2,Math.round(len/26)),small=Math.min(1,len/40)*loose,bow=1.1*small*r();
        return[...Array(n+1)].map((_,k)=>{const at=a+(b-a)*k/n,off=.75*small*r()+bow*Math.sin(Math.PI*k/n);return[x+u*at-w*off,y+w*at+u*off]})})}}
  if(part<1){let left=part*lines.reduce((sum,l)=>sum+l.slice(1).reduce((q,p,i)=>q+Math.hypot(p[0]-l[i][0],p[1]-l[i][1]),0),0);
    lines=lines.map(l=>{const kept=[l[0]];for(let i=1;i<l.length&&left>0;i++){const[p,q]=[l[i-1],l[i]],d=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.min(1,left/d);kept.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]);left-=d}return kept}).filter(l=>l.length>1)}
  const f=p=>p[0].toFixed(1)+' '+p[1].toFixed(1),mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
  return lines.map(l=>'M'+f(l[0])+(l.length<3?'L'+f(l[1]):l.slice(1,-1).map((p,i)=>'Q'+f(p)+' '+f(i==l.length-3?l.at(-1):mid(p,l[i+2]))).join(''))).join('')};
const box=(x,y,w,h)=>`P ${x} ${y} ${x+w} ${y} ${x+w} ${y+h} ${x} ${y+h}`;
// Every line is drawn twice, the second time fainter and thinner.
const K=(shape,c='s-i',w=2.1,o='')=>[[w,1,0],[w*.5,.5,1]].map(([q,op,again])=>`<path class="rough ${c}" data-shape="${shape}" data-again="${again}" d="${rough(shape,again*97,1+again*.7)}" fill="none" stroke-width="${q.toFixed(2)}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`).join('');
const KA=(x,y,X,Y)=>{const d=Math.hypot(X-x,Y-y),u=(X-x)/d,w=(Y-y)/d;return K(`L ${x} ${y} ${X} ${Y}`,'s-r',2.4)+K(`L ${X-7*u+5.5*w} ${Y-7*w-5.5*u} ${X} ${Y} ${X-7*u-5.5*w} ${Y-7*w+5.5*u}`,'s-r',2.4)};
const scribble=(x,y,w,h)=>K('S '+[...Array(Math.round(h/4)+1)].map((_,i,a)=>`${i%2?x+w:x} ${(y+h*i/(a.length-1)).toFixed(1)}`).join(' '),'s-r',1.7);
const dot=(x,y,r,c='s-i')=>K(`O ${x} ${y} ${r/2}`,c,r);
const xy=p=>p.map(q=>q.map(v=>+v.toFixed(1)).join(' ')).join(' ');
// Points along a curve written as an SVG path of M and C, and the curve as a shape for the pen. A closed one runs on past its start.
const along=(d,n=6)=>{const v=d.match(/-?[\d.]+/g).map(Number),pts=[v.slice(0,2)];
  for(let i=2;i<v.length;i+=6){const from=pts.at(-1);for(let k=1;k<=n;k++){const t=k/n,u=1-t;pts.push([0,1].map(a=>u**3*from[a]+3*u*u*t*v[i+a]+3*u*t*t*v[i+2+a]+t**3*v[i+4+a]))}}
  return pts};
const curve=(d,n)=>{const p=along(d,n);return'S '+xy(d.endsWith('Z')?[...p,p[1],p[2]]:p)};
const ring=(x,y,r,from=0,to=360)=>[...Array(17)].map((_,i)=>{const a=(from+(to-from)*i/16)*Math.PI/180;return[x+r*Math.cos(a),y+r*Math.sin(a)]});
const sides=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
// Fills an outline the way a pen would, with one zigzag from end to end. slant is the direction of its strokes.
const shade=(pts,gap=6,c='s-r',w=1.6,slant=-.9)=>{
  const cos=Math.cos(slant),sin=Math.sin(slant),q=pts.map(([x,y])=>[x*cos+y*sin,y*cos-x*sin]),ys=q.map(p=>p[1]),zig=[];
  for(let y=Math.min(...ys)+gap*.6,k=0;y<Math.max(...ys)-gap*.3;y+=gap/2,k++){
    const xs=q.flatMap(([x,b],i)=>{const[X,B]=q[(i+1)%q.length];return b>y!=B>y?[x+(y-b)/(B-b)*(X-x)]:[]}),x=k%2?Math.max(...xs)-2:Math.min(...xs)+2,p=[x*cos-y*sin,x*sin+y*cos];
    zig.push(p,p)}
  return K('S '+xy(zig),c,w)};
// Auto-Checkout's groceries, standing on y 210 and centred on x 0, and the same with a detection box round them.
// The one the model is unsure of went by too fast: it trails ghosts and speed lines.
const goods=(name,w=1.9)=>({
  carton:()=>K(box(-12,119,24,7),'s-i',w)+K('L -12 126 -22 142 -22 210 22 210 22 142 12 126','s-i',w)+K('L -22 142 22 142','s-i',w*.8)+K(box(-15,157,30,24),'s-i',w*.8)+K('L -9 165 9 165','s-i',w*.8)+K('L -6 173 6 173','s-i',w*.8),
  bottle:()=>K(box(-9,115,18,10),'s-i',w)+K('L -7 126 -7 142 -19 159 -19 210 19 210 19 159 7 142 7 126','s-i',w)+K(box(-13,171,26,24),'s-i',w*.8)+K('L -8 179 8 179','s-i',w*.8)+K('L -5 187 5 187','s-i',w*.8),
  ghost:()=>K('L -26 210 -26 204 -23 204 -23 153 -26 153 -26 147 26 147','s-i',w)+K('L -26 210 26 210','s-i',w),
  can:()=>K(box(-26,147,52,6),'s-i',w)+K('L -23 154 -23 204','s-i',w)+K('L 23 154 23 204','s-i',w)+K(box(-26,204,52,6),'s-i',w)+K(box(-17,165,34,26),'s-i',w*.8)+K('L -11 174 11 174','s-i',w*.8)+K('L -8 182 8 182','s-i',w*.8)
})[name]();
const spotted=(name,label,top,w,unsure)=>(unsure?`<g opacity=".25" transform="translate(-18 0)">${goods('ghost')}</g><g opacity=".5" transform="translate(-9 0)">${goods('ghost')}</g>`+[160,178,196].map(y=>K(`L ${y==178?-86:-76} ${y} -54 ${y}`,'s-i',1.8)).join('')+`<g opacity=".8">${goods(name)}</g>`:goods(name))+
  `<g class="box">${K(box(-36,top,72,218-top),'s-r',2.1,unsure?'stroke-dasharray="7 5"':'')}${K(box(-36,top-19,w,19),'s-r',1.8)}${T(-36+w/2,top-5,label,'lr xs')}</g>`;
const checkoutFrame=()=>K(box(40,66,340,172))+'<g opacity=".5">'+['52 90 52 78 64 78','368 90 368 78 356 78','52 214 52 226 64 226','368 214 368 226 356 226'].map(p=>K('L '+p,'s-i',1.8)).join('')+'</g>';
const checkoutPanels=()=>KA(210,241,210,257)+K(box(40,262,340,38),'s-r',2.4)+T(210,286,'YOLO11-s  ·  FastAPI','lr')+KA(120,303,120,318)+KA(300,303,300,318)+T(120,342,'the shopper sees')+T(300,342,'the manager sees')+[40,220].map(x=>K(box(x,350,160,150))+K(`L ${x} 462 ${x+160} 462`)).join('');
const checkoutSales=()=>'<circle cx="239" cy="373" r="5" class="f-r"/>'+T(252,378,'kiosk online','','start')+[22,34,28,46,38,56,42].map((h,i)=>K(box(234+i*19.5,450-h,14,h),i==5?'s-r':'s-i',1.8)+(i==5?scribble(236.5+i*19.5,454-h,9,h-8):'')).join('');
// The skin lesion and the glass over it.
const lesion='M150 134C176 112 204 132 226 138C254 146 262 178 248 204C240 224 236 250 204 254C180 258 172 240 152 234C126 226 118 200 128 178C134 162 134 146 150 134Z',core='M160 158C176 146 194 154 204 166C216 178 220 194 206 204C194 214 182 206 170 204C152 200 146 188 150 174C152 166 154 162 160 158Z';
const skin=(w=2.2,gap=10)=>K(curve(lesion),'s-r',w)+shade(along(lesion),gap,'s-r',w*.75)+`<path d="${core}" class="f-p"/>`+K(curve(core),'s-i',w)+shade(along(core),gap*.7,'s-i',w*.75);
const patches=()=>'<g opacity=".4">'+[-3,-2,-1,0,1,2,3].map(i=>K(`L ${190+i*28} 84 ${190+i*28} 296`,'s-i',1.5)+K(`L 84 ${190+i*28} 296 ${190+i*28}`,'s-i',1.5)).join('')+'</g>';
const glass=inside=>PL('M272 272L340 340',26)+K('L 280 262 349 331','s-i',2.5)+K('L 262 280 331 349','s-i',2.5)+K('S '+xy(ring(340,340,13,-48,138)),'s-i',2.5)+K('L 291 273 273 291','s-i',2)+K('L 300 288 330 318','s-i',1.6)+
  `<circle cx="190" cy="190" r="115" class="f-p"/><clipPath id="lens"><circle cx="190" cy="190" r="101"/></clipPath><g clip-path="url(#lens)">${inside}</g>`+K('O 190 190 115','s-i',2.7)+K('O 190 190 101.5','s-i',2.2);
const findings=()=>T(210,446,'about 95% sensitivity','lr')+T(210,468,'about 47% specificity')+T(210,496,'906 quality-controlled cases');
// LotWatch: the cars are shaded, and the edge view keeps only their outlines.
const car=(x,y,shaded)=>{
  const body=[...ring(x+12,y+11,10,-90,0).filter((_,i)=>i%4==0),[x+23,y+35],...ring(x+13,y+61,9,0,90).filter((_,i)=>i%4==0),[x,y+71],...ring(x-13,y+61,9,90,180).filter((_,i)=>i%4==0),[x-23,y+35],...ring(x-12,y+11,10,180,270).filter((_,i)=>i%4==0),[x,y]],
    front=[[x-16,y+27],[x-12,y+19],[x+12,y+19],[x+16,y+27],[x+12,y+34],[x-12,y+34]],back=[[x-11,y+54],[x+11,y+54],[x+15,y+61],[x-15,y+61]],
    wheels=[[-26,12],[26,12],[-26,46],[26,46]].map(([a,b])=>K(`L ${x+a} ${y+b} ${x+a} ${y+b+12}`,'s-i',3)).join('');
  return(shaded?wheels+shade(body,8,'s-i',1.4):'')+K('S '+xy([...body,...body.slice(0,2)]),'s-i',2.2)+[front,back].map(w=>`<path d="M${w.join('L')}Z" class="f-p"/>`+K('P '+xy(w),'s-i',1.8)).join('')};
const spaces=[0,1,2,3,4].map(i=>50+i*64);
const lotLines=()=>K('L 50 88 370 88','s-i',2.3)+[...spaces,370].map(x=>K(`L ${x} 88 ${x} 196`,'s-i',2.3)).join('');
const answer=(x,yes)=>`<g class="answer">${K(box(x+3,404,58,38),yes?'s-r':'s-i',2.2)}</g>`+T(x+32,428,yes?'yes':'no','reading'+(yes?' lr':''));
// The temperature so far, and where it goes next.
const past='M44 312C66 312 70 236 94 236C118 236 122 330 146 330C170 330 174 214 198 214C214 214 216 236 226 232',forecast='M226 232C240 226 246 190 276 190';
const diagrams={
  about:()=>{
    const curves=['M-15,1C-15,-9 15,-9 15,1C16,11 9,14 0,14C-9,14 -16,11 -15,1Z','M-14,-2C-14,-6 14,-6 14,-2C15,4 10,6 0,6C-10,6 -15,4 -14,-2Z','M-17,2C-18,-11 18,-11 17,2C15,13 -15,13 -17,2Z','M-6,-14C2,-14 7,-10 6,-3C5,2 7,8 4,14C-3,14 -6,10 -5,2C-5,-4 -8,-10 -6,-14Z','M-14,1C-14,-8 14,-8 14,2C13,11 -13,11 -14,1Z','','M-22,0C-22,-11 22,-11 22,0C23,13 14,16 0,16C-14,16 -23,13 -22,0Z'],
      pin=[[-8,-1],[0,-6],[8,-1],[6,4],[-6,4]],bolt=(x,y,r=1.8)=>K(`O ${x} ${y} ${r}`,'s-i',1.4),line=shape=>K(shape,'s-i',1.4),
      detail=[()=>line(curve('M-11,-1C-11,-6 11,-6 11,-1C9,3 -9,3 -11,-1Z',4))+bolt(0,8),()=>line('L -10 -2 10 -2')+bolt(0,2.5),()=>line(curve('M-11,-4C-7,-8 7,-8 11,-4',4))+bolt(0,3.5),()=>line(curve('M-2,-10C0,-7.5 .8,-4.5 .6,-1',4))+bolt(.4,6),()=>bolt(-4.5,-.5,3)+bolt(4.5,-.5,3)+bolt(0,6,1.5),()=>'',()=>line(curve('M-17,-2C-17,-8 17,-8 17,-2C13,4 -13,4 -17,-2Z',5))+bolt(-7,9)+bolt(7,9)];
    const hold=([x,y,t,r,s],lit)=>`<g class="${lit?'hold':''}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"${lit?'':' opacity=".5"'}><path d="${curves[t]||'M'+pin.join('L')+'Z'}" class="f-p"/>${lit?'<g class="lit">'+shade(curves[t]?along(curves[t]):pin,t==5?4:5)+'</g>':''}${(K(curves[t]?curve(curves[t]):'P '+xy(pin),'s-i',1.9)+detail[t]()).replaceAll('s-i',lit?'s-r':'s-i')}</g>`;
    const R=[[170,470,5,5,1.35],[240,470,5,-8,1.35],[180,375,1,12,1.3],[240,330,3,-20,1.3],[200,280,4,8,1.3],[265,235,1,-25,1.3],[215,190,2,-5,1.3],[230,122,6,0,1.25]];
    const H=[[115,430,0,10,0.95],[300,455,1,-15,1.05],[120,350,3,25,1.1],[305,380,2,-10,1.1],[290,290,4,15,1.0],[125,240,1,-10,1.05],[150,150,2,10,1.2],[310,190,0,-20,1.1],[300,125,1,5,1.0],[160,320,5,-5,1.1]];
    return T(210,36,'every route is solved one hold at a time','lr')+
      K('P 70 500 60 420 80 330 62 250 90 170 76 110 150 90 260 100 340 84 352 170 336 260 356 350 340 430 352 500','s-i',2.6)+
      // The wall's panels meet in seams.
      '<g opacity=".32">'+['L 90 170 352 170','L 62 250 336 260','L 80 330 356 350','L 60 420 340 430','L 150 90 158 170','L 262 171 256 256','L 146 254 152 334','L 262 344 256 427','L 142 423 146 499'].map(l=>K(l,'s-i',1.6)).join('')+'</g>'+
      K(box(30,501,360,20),'s-i',2.3)+'<g opacity=".6">'+shade(sides(30,501,360,20),13,'s-i',1.5)+'</g>'+
      H.map(h=>hold(h)).join('')+R.map(h=>hold(h,true)).join('');
  },
  experience:()=>{
    // A bar's long sides and its filling are drawn along with the clock, and its end moves with them.
    const bar=(y,l,w,c,inside='')=>`<g class="run" data-w="${w}">`+T(40,y,l,'','start')+K(`L 40 ${y+12} 40 ${y+42}`,c,2.3)+K(`L 40 ${y+12} ${40+w} ${y+12}`,c+' live',2.3)+K(`L 40 ${y+42} ${40+w} ${y+42}`,c+' live',2.3)+(inside||shade(sides(40,y+12,w,30),w<20?7:9,c+' live',1.6,-1.15))+`<g class="stop">${K(`L ${40+w} ${y+12} ${40+w} ${y+42}`,c,2.3)}</g></g>`;
    return T(210,36,'one parallel call replaces three in a row','lr')+
      bar(120,'median latency, before: 3.8 s',340,'s-i',[97,210,323].map((x,i)=>`<g class="call" data-x="${x}">${T(x,152,'classifier')}${i<2?K(`L ${x+56} 132 ${x+56} 162`,'s-i',2.3):''}</g>`).join(''))+bar(210,'after: 0.14 s',13,'s-r')+
      bar(310,'worst case, before: 7.9 s',340,'s-i')+bar(400,'after: 0.32 s',14,'s-r')+T(210,488,'about 29x faster at the median,','result')+T(210,512,'with 93.9% recall kept across 6 intents','result')},
  education:()=>{
    const P=[[3,60],[5,160],[4,260],[1,360]].map(([n,x])=>Array.from({length:n},(_,i)=>[x,270+(i-(n-1)/2)*72])),path=[P[0][1],P[1][1],P[2][2],P[3][0]];
    const node=p=>{const[x,y]=p,on=path.includes(p),last=p===P[3][0],r=last?30:17;return`<circle cx="${x}" cy="${y}" r="${r}" class="f-p"/><g class="node" data-x="${x}" data-y="${y}">${K(`O ${x} ${y} ${r}`,on?'s-r':'s-i',2.4)}${on&&!last?shade(ring(x,y,r-2),6):''}</g>`};
    let g=T(210,36,'every layer learns from the one before','lr');
    for(let k=0;k<3;k++)g+='<g class="edges" opacity=".5">'+P[k].map(a=>P[k+1].map(b=>K(`L ${a.join(' ')} ${b.join(' ')}`,'s-i',1.3,'pathLength="1"')).join('')).join('')+'</g>';
    g+=[0,1,2].map(k=>'<g class="signal">'+K(`L ${path[k].join(' ')} ${path[k+1].join(' ')}`,'s-r',4.2,'pathLength="1"')+'</g>').join('')+P.map(l=>'<g class="layer">'+l.map(node).join('')+'</g>').join('')+T(360,275,'B.Sc.','lr degree');
    return g+T(60,484,'elementary','stage')+T(160,484,'high school','stage')+T(260,484,'college','stage')+T(360,484,'2027','lr stage')},
  technologies:()=>{
    const tool=(x,r,back,lines)=>`<g class="tool" data-x="${x}" data-r="${r}" transform="translate(${x} 290) rotate(${r})"><path d="${back}" class="f-p"/>${lines}</g>`,teeth=Array.from({length:8},(_,i)=>[[137-i*13,5],[130-i*13,15]]).flat(),
      grip=(x,from,to)=>'S '+xy(ring(x,290,36,from,to));
    return T(210,36,'one handle, a tool for every job','lr')+
      tool(126,-112,'M0 -17H104C134 -17 152 -4 162 17H0Z',K('L 0 -17 104 -17','s-i',2.4)+K(curve('M102 -17C134 -17 152 -4 162 17'),'s-i',2.4)+K('L 162 17 0 17','s-i',2.4)+K('L 60 -8 92 -8','s-i',2)+'<g opacity=".6">'+K('L 44 9 140 9','s-i',1.4)+'</g>')+
      tool(294,-66,'M0 -10H78A38 38 0 1 1 78 10H0Z',K('L 0 -10 78 -10','s-i',2.4)+K('L 0 10 78 10','s-i',2.4)+K('O 116 0 38','s-i',2.4)+K('O 116 0 27','s-i',2.1)+K(curve('M103 -8C107 -14 113 -16 119 -16'),'s-i',2))+
      tool(126,114,'M0 -15H140Q150 -15 150 -5V15H0Z',K('L 0 -15 141 -15','s-i',2.4)+K(curve('M140 -15C146 -15 150 -11 150 -5'),'s-i',2.4)+K('L 150 -5 150 15 143 15','s-i',2.4)+K('L '+xy([[143,15],...teeth]),'s-i',2)+K('L 39 15 0 15','s-i',2.4)+'<g opacity=".6">'+K('L 44 -6 132 -6','s-i',1.4)+'</g>')+
      tool(294,64,'M0 -14H66V-3C66 6 84 6 84 -3V-14H112L130 -9H152V9H130L112 14H0Z',K('L 0 -14 66 -14 66 -3','s-i',2.4)+K(curve('M66 -4C66 6 84 6 84 -4'),'s-i',2.4)+K('L 84 -3 84 -14 112 -14 130 -9 152 -9 152 9 130 9 112 14 0 14','s-i',2.4)+K('L 130 -9 130 9','s-i',1.6))+
      '<rect x="84" y="254" width="252" height="72" rx="36" class="f-p"/><g opacity=".75">'+shade([...ring(120,290,33,90,270),...ring(300,290,33,-90,90)],12,'s-r',1.8)+'</g>'+
      K('L 119 254 301 254','s-r',2.8)+K('L 119 326 301 326','s-r',2.8)+K(grip(120,268,92),'s-r',2.8)+K(grip(300,-88,88),'s-r',2.8)+
      [126,294].map(x=>`<circle cx="${x}" cy="290" r="9" class="f-p"/>`+K(`O ${x} 290 8.5`,'s-r',2.2)).join('')+
      T(98,112,'languages &amp; tools','tag')+T(336,112,'llms &amp; testing','tag')+T(80,476,'ml &amp; data','tag')+T(346,476,'web &amp; cloud','tag')},
  'auto-checkout':()=>{
    let g=T(210,36,'every item in frame is converted into a total','lr')+checkoutFrame();
    [[100,'carton','carton',110,54],[210,'bottle','bottle',106,52],[320,'can','can',138,40]].forEach(([x,...item])=>g+=`<g transform="translate(${x} 0)">${spotted(...item)}</g>`);
    g+=checkoutPanels();
    [['carton','$3.50',380],['bottle','$2.25',410],['can','$1.75',440]].forEach(([k,v,y])=>g+=T(54,y,k,'','start')+T(186,y,v,'','end'));
    g+=T(54,486,'live total','','start')+T(186,486,'$7.50','','end')+checkoutSales();
    return g+T(234,486,'to review','','start')+T(366,486,'3','','end')+T(210,532,'deployed on GCP with Docker and Terraform')},
  'bmo-inkling':()=>{
    let g=T(210,36,'a base model is tuned into a character','lr');
    g+=K(box(28,72,140,42))+T(98,98,'inkling-2-mini')+'<g class="tune">'+KA(173,93,189,93)+K(box(194,72,96,42),'s-r')+T(242,98,'SFT LoRA','lr')+'</g><g class="tune">'+KA(295,93,311,93)+K(box(316,72,76,42),'s-r')+T(354,98,'DPO','lr')+'</g>';
    g+=K('L 354 119 354 146 108 146 108 177','s-r feed live',2.4)+'<g class="tip">'+K('L 101 169 108 177 115 169','s-r',2.4)+'</g>';
    g+=K(box(28,184,160,226),'s-i',2.5)+K(box(42,200,132,86))+'<circle cx="82" cy="236" r="4.5" class="f-i eye"/><circle cx="134" cy="236" r="4.5" class="f-i eye"/><path d="'+rough('S 97 241 102 245.5 108 247.5 114 245.5 119 241')+'" fill="none" class="s-i mouth" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
    g+=K(box(46,302,80,8),'s-i',1.8)+'<circle cx="156" cy="306" r="5" class="f-r"/>'+K('P 60 331 71 331 71 343 83 343 83 354 71 354 71 366 60 366 60 354 48 354 48 343 60 343','s-i',1.8)+K(box(46,386,18,6),'s-i',1.6)+K(box(70,386,18,6),'s-i',1.6)+K('P 136 329 149 350 123 350','s-i',1.8)+K('O 122 373 6.5','s-i',1.8)+K('O 156 370 14','s-r')+K('S 146 366 153 359 149 372 163 360 151 379 167 366 158 381 168 373','s-r',1.7);
    g+=K(box(216,184,176,44))+T(304,211,'hey BMO!','ask');
    g+='<g class="generic" opacity=".45">'+K(box(216,246,176,64),'s-i',1.9,'stroke-dasharray="8 6"')+T(304,274,'Hello! How can I','sm')+T(304,294,'assist you today?','sm')+'</g><g class="cross" opacity=".9">'+K('L 373 252 385 264')+K('L 385 252 373 264')+'</g>';
    g+='<g class="reply">'+K('L 216 362 216 328 392 328 392 410 216 410 216 377 202 369 216 362','s-r',2.4)+T(304,354,'Yay! Who wants','lr sm say')+T(304,374,'to play video','lr sm say')+T(304,394,'games?!','lr sm say')+'</g>';
    return g+T(210,464,'interactive web frontend to chat')+T(210,488,'and test character accuracy')},
  'financial-news-agent':()=>{
    const by=(x,y,n,s)=>`<text x="${x}" y="${y}" class="lb source"><tspan class="lr">${n}</tspan>&#160; ${s}</text>`,
      person=(x,c)=>`<g class="man">${K(`O ${x} 374 13`,c,2.2)}${K(curve(`M${x-24} 424C${x-24} 382 ${x+24} 382 ${x+24} 424`),c,2.2)}${K(`L ${x-24} 424 ${x+24} 424`,c,2.2)}${c=='s-r'?shade(along(`M${x-24} 424C${x-24} 382 ${x+24} 382 ${x+24} 424`),7):''}</g>`,
      // A line of news is a squiggle, like handwriting seen from too far away.
      wire=(w,y,i)=>K('S '+xy([...Array(Math.round(w/4))].map((_,k)=>[222+k*4,y+[-3,2.4,-1,3,-2.4,.6,2.8][(k*3+i*2+(k*k>>2))%7]])),'s-i wire live',1.7);
    return T(210,36,'a question is converted into a researched answer','lr')+
      shade(sides(358,78,10,418),9,'s-i',1.5)+shade(sides(68,486,290,10),9,'s-i',1.5)+K('L 360 78 368 78 368 496 68 496 68 488','s-i',2.1)+K(box(58,68,300,418),'s-i',2.5)+
      `<text x="208" y="112" text-anchor="middle" class="lb ask" style="font-size:22px">why is my stock down?</text>`+K('L 78 131 338 131','s-i',2.6)+
      K('L 80 156 80 256 194 256','s-i',2.2)+K('L 90 176 112 190 130 180 152 214 168 206 190 240','s-r quote live',3.2)+by(80,284,1,'price')+
      [118,118,118,118,118,70].map((w,i)=>wire(w,162+i*17,i)).join('')+by(222,284,2,'news')+
      K('L 80 424 198 424','s-i',2)+[[84,40],[108,62],[132,52],[156,84],[180,34]].map(([x,h],i)=>{const c=i==4?'s-r':'s-i';return`<g class="bar" data-h="${h}">${K(`L ${x} 424 ${x} ${424-h}`,c+' live',2)}${K(`L ${x+16} 424 ${x+16} ${424-h}`,c+' live',2)}${i==4?shade(sides(x,424-h,16,h),6,c+' live',1.5,2.5):''}<g class="lid">${K(`L ${x} ${424-h} ${x+16} ${424-h}`,c,2)}</g></g>`}).join('')+by(80,454,3,'financials')+
      person(250,'s-i')+person(312,'s-r')+by(222,454,4,'insiders');
  },
  'vision-transformer-research':()=>T(210,36,'models are tested until one can be trusted','lr')+glass(skin()+patches())+T(210,412,'DINOv2, ViT, SwinV2, ResNet, YOLO')+findings(),
  'temperature-modelling':()=>T(210,36,'history is converted into a prediction','lr')+
    K('L 284 374 284 101','s-i',2.6)+K('L 332 101 332 374','s-i',2.6)+K('S '+xy(ring(308,102,24,178,362)),'s-i',2.6)+K('S '+xy(ring(308,412,45,-59,239)),'s-i',2.6)+
    K('O 308 412 32','s-r',2.3)+shade(ring(308,412,30),8,'s-r',1.9)+
    '<g class="mercury">'+K('L 298 381 298 190','s-r live',2.2)+K('L 318 381 318 190','s-r live',2.2)+shade(sides(298,190,20,191),8,'s-r live',1.8,2.5)+'<g class="level">'+K('L 298 190 318 190','s-r',2.2)+'</g></g>'+
    [110,150,190,230,270,310,350].map(y=>K(`L 346 ${y} ${y%80==30?372:362} ${y}`,'s-i',2.2)).join('')+
    '<g class="past">'+K(curve(past),'s-i',3)+'</g><g class="future">'+K(curve(forecast),'s-r',3.2,'stroke-dasharray="5 8"')+'</g>'+
    T(44,360,'history','','start')+T(236,172,'prediction','lr guess')+T(210,500,'R² 0.991  ·  MAE 0.71','score'),
  lotwatch:()=>{
    const lot=[1,1,0,1,0],cars=(y,shaded)=>lot.map((v,i)=>v?car(spaces[i]+32,y,shaded):'').join('');
    return T(210,36,'every spot is converted into a yes or no','lr')+T(50,76,'the lot','','start')+lotLines()+cars(106,true)+
      T(50,232,'just the edges','','start')+K(box(50,244,320,112),'s-i',2.3)+cars(265)+
      T(50,392,'taken?','','start')+lot.map((v,i)=>answer(spaces[i],v)).join('')+T(210,486,'3 of 5 spaces taken')}
};

// The HTML is the source of chapter content. JavaScript only enhances its presentation.
const book = document.getElementById('bk');
const spreads = [...book.querySelectorAll('.spread')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = -1;
let busy = false;

function pageFromHash() {
  return Math.max(0, spreads.findIndex(page => '#' + page.id === location.hash));
}

// On laptops and desktops the home page is one fixed screen: shrink the text if the window is short,
// then turn scrolling off, but only once everything fits.
function fitHome() {
  const root = document.documentElement, column = spreads[0].querySelector('.left'), body = column.firstElementChild;
  root.classList.remove('fixed');
  body.style.zoom = '';
  column.style.removeProperty('--fit');
  if (current !== 0 || !window.matchMedia('(min-width:821px)').matches) return;
  const space = getComputedStyle(column);
  const room = window.innerHeight - parseFloat(space.paddingTop) - parseFloat(space.paddingBottom);
  const fits = () => spreads[0].getBoundingClientRect().height <= window.innerHeight + 1;
  // Text can wrap differently once shrunk, so step down until it really fits.
  for (let scale = Math.min(1, room / body.getBoundingClientRect().height); !fits() && scale > .7; scale -= .01) {
    body.style.zoom = scale;
    column.style.setProperty('--fit', scale);
  }
  root.classList.toggle('fixed', fits());
}

function chapterPlate(page) {
  const art = !reducedMotion.matches && moving[page.id]?.markup || diagrams[page.id];
  return '<svg viewBox="0 0 420 560" role="img" aria-label="Diagram: ' + page.querySelector('h2').textContent + '">' + art() + '</svg>';
}

// Pointing at a chapter in the contents fades its plate in on the facing page. Each plate is its own layer,
// so moving down the list cross-fades from one to the next.
let peekTimer, peeked, wanted;

function fadePeeks() {
  spreads[0].querySelectorAll('.peek').forEach(layer => {
    layer.classList.remove('in');
    setTimeout(() => layer.remove(), 600);
  });
}

function showPeek(page) {
  if (page === peeked) return;
  peeked = page;
  fadePeeks();
  const layer = document.createElement('div');
  layer.className = 'peek';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = chapterPlate(page);
  spreads[0].querySelector('.right').append(layer);
  playPlate(layer, page.id, true);
  void layer.offsetWidth;
  layer.classList.add('in');
  spreads[0].classList.add('peeking');
}

function hidePeek() {
  clearTimeout(peekTimer);
  wanted = undefined;
  if (!peeked) return;
  peeked = undefined;
  stopPlate();
  fadePeeks();
  spreads[0].classList.remove('peeking');
}

// A short wait, so sweeping the pointer across the list doesn't set off every plate on the way.
function wantPeek(page, delay) {
  if (page === wanted) return;
  wanted = page;
  clearTimeout(peekTimer);
  peekTimer = setTimeout(() => page ? showPeek(page) : hidePeek(), delay);
}

const chapterOf = link => spreads.find(page => '#' + page.id === link.hash);
const wide = window.matchMedia('(min-width:821px)');
spreads[0].addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !wide.matches || busy) return;
  const link = event.target.closest('.toc a');
  if (link) wantPeek(chapterOf(link), 80);
  else if (!event.target.closest('.toc')) wantPeek(undefined, 250);
});
spreads[0].addEventListener('focusin', event => {
  if (wide.matches && event.target.matches('.toc a:focus-visible')) wantPeek(chapterOf(event.target), 80);
});

function render(index, focus = false) {
  spreads.forEach((page, i) => { page.hidden = i !== index; });
  const page = spreads[index];
  const illustration = page.querySelector('.illustration');
  if (!illustration.hasChildNodes()) {
    illustration.innerHTML = index ? chapterPlate(page) : homeDiagram();
  }
  current = index;
  fitHome();
  // Start the incoming chapter at zero opacity before beginning its fade-in.
  if (book.classList.contains('out')) void page.offsetWidth;
  book.classList.remove('out');
  hidePeek();
  if (index) spreads[0].querySelectorAll('.peek').forEach(layer => layer.remove());
  playPlate(illustration, page.id);
  if (focus) {
    window.scrollTo({top: 0, behavior: 'instant'});
    page.querySelector('h1, h2').focus({preventScroll: true});
  }
}

function go(index) {
  if (busy || index === current) return;
  if (reducedMotion.matches) {
    render(index, true);
  } else {
    busy = true;
    // Hold the preview still while the page turns, so the chapter picks up exactly where it was.
    clearTimeout(peekTimer);
    if (peeked) stopPlate();
    book.classList.add('out');
    setTimeout(() => {
      render(index, true);
      setTimeout(() => {
        busy = false;
        // Keep browser history in sync if it changed during the page turn.
        if (pageFromHash() !== current) go(pageFromHash());
      }, 380);
    }, 380);
  }
}

function navigate(index) {
  if (busy || index === current) return;
  const hash = '#' + spreads[index].id;
  if (location.hash !== hash) history.pushState(null, '', hash);
  go(index);
}

book.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const index = spreads.findIndex(page => '#' + page.id === link.hash);
  if (index < 0) return;
  event.preventDefault();
  navigate(index);
});

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
  let index;
  if (event.key === 'Escape') index = 0;
  else if (event.key === 'ArrowRight' && current < spreads.length - 1) index = current + 1;
  else if (event.key === 'ArrowLeft' && current > 0) index = current - 1;
  if (index === undefined) return;
  event.preventDefault();
  navigate(index);
});

window.addEventListener('popstate', () => go(pageFromHash()));
window.addEventListener('hashchange', () => go(pageFromHash()));
render(pageFromHash());
book.classList.add('enhanced');
fitHome();
window.addEventListener('resize', fitHome);
document.fonts?.ready.then(fitHome);
