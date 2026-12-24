const AR='<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="f-r"/></marker></defs>';
const T=(x,y,s,c='',a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="lb ${c}">${s}</text>`;
const B=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const A=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="s-r" stroke-width="3" marker-end="url(#ah)"/>`;

const homeDiagram=()=>{
  const S=158,cx=210,cy=317,TY=.55,H=95,K=.28,N=34,f=n=>n.toFixed(1),
  Z=(x,y)=>.55*(1-y)+.25*(1-x)+.1*Math.sin(3*x+1.3*y)-.95*Math.exp(-((x+.5)**2/.03+(y-.72)**2/.04))-.45*Math.exp(-((x-.5)**2/.1+(y-.25)**2/.07))+.28*Math.exp(-((x-.05)**2/.04+(y-.5)**2/.12))+.3*Math.exp(-((x-1)**2/.05+y*y/.1)),
  Q=(x,y)=>[cx+S*(x+K*y),cy+S*TY*y-H*Z(x,y)],
  G=[...Array(N+1)].map((_,j)=>[...Array(N+1)].map((_,i)=>{const x=-1+2*i/N,y=-1+2*j/N;return[...Q(x,y),Z(x,y)]}));
  let g=T(210,36,'the way down is rarely a straight line','lr');
  for(let j=0;j<N;j++){let q='',s=[[],[],[],[],[],[]];
    for(let i=0;i<N;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],e=G[j+1][i],
      p=`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}L${f(e[0])} ${f(e[1])}Z`;
      q+=p;const z=(a[2]+b[2]+c[2]+e[2])/4;s[Math.round(Math.min(.55,Math.max(0,(.5-z)*.7))/.11)].push(p)}
    g+=`<path d="${q}" class="f-p"/>`+s.map((v,k)=>k&&v.length?`<path d="${v.join('')}" class="f-r" fill-opacity="${(k*.11).toFixed(2)}"/>`:'').join('')+`<path d="${q}" fill="none" class="s-r" stroke-width=".9" stroke-linejoin="round"/>`}
  const V=[[.78,-.75],[.65,-.45],[.4,-.25],[.2,.05],[.05,.4],[-.1,.5],[-.5,.72]],
  cr=(p0,p1,p2,p3,t)=>p1.map((_,i)=>.5*(2*p1[i]+(p2[i]-p0[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t*t+(3*p1[i]-p0[i]-3*p2[i]+p3[i])*t**3)),
  W=[...Array(11)].map((_,k)=>{const u=k/10*(V.length-1),i=Math.min(V.length-2,Math.floor(u));return cr(V[Math.max(0,i-1)],V[i],V[i+1],V[Math.min(V.length-1,i+2)],u-i)}),pl=[];
  for(let k=0;k<10;k++)for(let s=0;s<8;s++){const t=s/8;pl.push(Q(W[k][0]+(W[k+1][0]-W[k][0])*t,W[k][1]+(W[k+1][1]-W[k][1])*t))}
  pl.push(Q(...W[10]));
  const sp=(Pt,n)=>[...Array(n+1)].map((_,k)=>{const u=k/n*(Pt.length-1),i=Math.min(Pt.length-2,Math.floor(u));return Q(...cr(Pt[Math.max(0,i-1)],Pt[i],Pt[i+1],Pt[Math.min(Pt.length-1,i+2)],u-i))});
  const gh=Pt=>{const n=10,Wp=[...Array(n+1)].map((_,k)=>{const u=k/n*(Pt.length-1),i=Math.min(Pt.length-2,Math.floor(u));return cr(Pt[Math.max(0,i-1)],Pt[i],Pt[i+1],Pt[Math.min(Pt.length-1,i+2)],u-i)}),dt=Wp.map(w=>Q(...w));let lp=dt[0];
    return `<g opacity=".3"><polyline points="${sp(Pt,80).map(p=>p.map(f).join(',')).join(' ')}" fill="none" class="s-i" stroke-width="2.4" stroke-linejoin="round"/>`+dt.map(([x,y],k)=>{if(k&&k<n&&(Math.hypot(x-lp[0],y-lp[1])<12||Math.hypot(x-dt[n][0],y-dt[n][1])<12))return'';lp=[x,y];return`<circle cx="${f(x)}" cy="${f(y)}" r="${k?4:6}" class="f-i"/>`}).join('')+'</g>'};
  [[[.85,-.5],[.95,-.1],[.8,.3],[.95,.6],[.9,.9]],[[-.85,-.85],[-.6,-.65],[-.35,-.55],[-.05,-.5],[.15,-.35],[.38,-.05],[.55,.15],[.5,.27]]].forEach(Pt=>g+=gh(Pt));
  g+=`<polyline points="${pl.map(p=>p.map(f).join(',')).join(' ')}" fill="none" class="s-i" stroke-width="2.4" stroke-linejoin="round"/>`;
  const D=W.map(w=>Q(...w));
  let lp=D[0];D.forEach(([x,y],k)=>{if(k&&k<10&&(Math.hypot(x-lp[0],y-lp[1])<12||Math.hypot(x-D[10][0],y-D[10][1])<12))return;lp=[x,y];g+=`<circle cx="${f(x)}" cy="${f(y)}" r="${k==10?3.5:k?4:6}" class="${k==10?'f-r s-i':'f-i'}" stroke-width="2"/>`});
  return `<svg viewBox="0 14 420 430" role="img" aria-label="3D loss surface with a path of gradient descent steps">${g}</svg>`;
};

const PL=(d,w,c='',o='')=>`<path d="${d}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${c?`class="${c}"`:'style="stroke:var(--paper)"'} ${o}/>`;
const diagrams={
  about:()=>{
    const hd=(t,x,y,r,s,rt)=>{
      const c=rt?'f-r':'f-p',bc='fill="rgba(0,0,0,0.55)"',ic='fill="rgba(0,0,0,0.28)"',sc='stroke="rgba(0,0,0,0.35)"';
      let b='';
      if(t===0)b=`<path d="M-15,1C-15,-9 15,-9 15,1C16,11 9,14 0,14C-9,14 -16,11 -15,1Z" class="${c}"/><path d="M-11,-1C-11,-6 11,-6 11,-1C9,3 -9,3 -11,-1Z" ${ic}/><circle cx="0" cy="6" r="2.2" ${bc}/>`;
      else if(t===1)b=`<path d="M-14,-2C-14,-6 14,-6 14,-2C15,4 10,6 0,6C-10,6 -15,4 -14,-2Z" class="${c}"/><path d="M-10,-2.5L10,-2.5" stroke-width="1.6" fill="none" ${sc}/><circle cx="0" cy="2.5" r="1.7" ${bc}/>`;
      else if(t===2)b=`<path d="M-17,2C-18,-11 18,-11 17,2C15,13 -15,13 -17,2Z" class="${c}"/><path d="M-11,-4C-7,-8 7,-8 11,-4" stroke-width="1.6" fill="none" ${sc}/><circle cx="0" cy="3.5" r="2.2" ${bc}/>`;
      else if(t===3)b=`<path d="M-6,-14C2,-14 7,-10 6,-3C5,2 7,8 4,14C-3,14 -6,10 -5,2C-5,-4 -8,-10 -6,-14Z" class="${c}"/><path d="M-2,-10C0,-7.5 .8,-4.5 .6,-1" stroke-width="1.6" fill="none" ${sc}/><circle cx=".4" cy="6" r="2" ${bc}/>`;
      else if(t===4)b=`<path d="M-14,1C-14,-8 14,-8 14,2C13,11 -13,11 -14,1Z" class="${c}"/><circle cx="-4.5" cy="-0.5" r="3.2" ${bc}/><circle cx="4.5" cy="-0.5" r="3.2" ${bc}/><circle cx="0" cy="6" r="1.8" ${bc}/>`;
      else if(t===5)b=`<path d="M-8,-1L0,-6L8,-1L6,4L-6,4Z" class="${c}"/><path d="M-3.6,-2L3.6,-2" stroke-width="1.1" fill="none" ${sc}/><circle cx="0" cy="1.5" r="1.3" ${bc}/>`;
      else b=`<path d="M-22,0C-22,-11 22,-11 22,0C23,13 14,16 0,16C-14,16 -23,13 -22,0Z" class="${c}"/><path d="M-17,-2C-17,-8 17,-8 17,-2C13,4 -13,4 -17,-2Z" ${ic}/><circle cx="-7" cy="7" r="2.2" ${bc}/><circle cx="7" cy="7" r="2.2" ${bc}/>`;
      return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"${rt?'':' opacity=".55"'}>${b}</g>`;
    };
    const R=[[170,470,5,5,1.1],[240,470,5,-8,1.1],[180,375,1,12,1.2],[240,330,3,-20,1.25],[200,280,4,8,1.2],[265,235,1,-25,1.25],[215,190,2,-5,1.3],[230,122,6,0,1.25]];
    const H=[[115,430,0,10,0.9],[300,455,1,-15,1.0],[120,350,3,25,1.1],[305,380,2,-10,1.1],[290,290,4,15,1.0],[125,240,1,-10,1.0],[150,150,2,10,1.2],[310,190,0,-20,1.1],[300,125,1,5,1.0],[160,320,5,-5,0.9]];
    return T(210,36,'every route is solved one hold at a time','lr')+
      `<polygon points="70,500 60,420 80,330 62,250 90,170 76,110 150,90 260,100 340,84 352,170 336,260 356,350 340,430 352,500" class="f-i"/>`+
      `<rect x="30" y="500" width="360" height="20" class="f-i" fill-opacity=".5"/>`+
      H.map(([x,y,t,r,s])=>hd(t,x,y,r,s,false)).join('')+
      R.map(([x,y,t,r,s])=>hd(t,x,y,r,s,true)).join('');
  },
  experience:()=>{const bar=(y,l,w,c)=>T(40,y,l,'','start')+B(40,y+12,w,30,c);
    return T(210,36,'one parallel call replaces three in a row','lr')+bar(120,'median latency, before: 3.8 s',340,'f-i')+B(150,132,4,30,'f-p')+B(262,132,4,30,'f-p')+['97','210','323'].map(x=>T(x,152,'classifier','lw')).join('')+bar(210,'after: 0.14 s',13,'f-r')+bar(310,'worst case, before: 7.9 s',340,'f-i')+bar(400,'after: 0.32 s',14,'f-r')+T(210,488,'about 29x faster at the median,')+T(210,512,'with 93.9% recall kept across 6 intents')},
  education:()=>{
    const P=[[3,60],[5,160],[4,260],[1,360]].map(([n,x])=>Array.from({length:n},(_,i)=>[x,270+(i-(n-1)/2)*72])),path=[P[0][1],P[1][1],P[2][2],P[3][0]];
    const dot=([x,y],c,r=17)=>`<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
    let g=T(210,36,'every layer learns from the one before','lr');
    for(let k=0;k<3;k++)P[k].forEach(a=>P[k+1].forEach(b=>g+=PL(`M${a}L${b}`,1.3,'s-i','stroke-opacity=".5"')));
    g+=PL('M'+path.join('L'),5,'s-r')+P.flat().map(p=>path.includes(p)?dot(p,'f-r',p===P[3][0]?30:17):dot(p,'f-i')).join('')+T(360,275,'B.Sc.','lw');
    return g+T(60,484,'elementary')+T(160,484,'high school')+T(260,484,'college')+T(360,484,'2027','lr')},
  technologies:()=>{
    const tool=(x,r,k)=>`<g transform="translate(${x} 290) rotate(${r})">${k}</g>`,teeth=Array.from({length:8},(_,i)=>`L${137-i*13} 5L${130-i*13} 15`).join('');
    return T(210,36,'one handle, a tool for every job','lr')+
      tool(126,-112,'<path d="M0 -17H104C134 -17 152 -4 162 17H0Z" class="f-i"/>'+PL('M60 -8H92',3))+
      tool(294,-66,'<path d="M0 -10H84V10H0Z" class="f-i"/><circle cx="116" cy="0" r="38" class="f-i"/><circle cx="116" cy="0" r="26" class="f-p"/>'+PL('M103 -8C107 -14 113 -16 119 -16',3,'s-i'))+
      tool(126,114,`<path d="M0 -15H140Q150 -15 150 -5V15H143${teeth}L0 15Z" class="f-i"/>`)+
      tool(294,64,'<path d="M0 -14H66V-3C66 6 84 6 84 -3V-14H112L130 -9H152V9H130L112 14H0Z" class="f-i"/>')+
      '<rect x="84" y="254" width="252" height="72" rx="36" class="f-r"/>'+PL('M150 290H270',3)+'<circle cx="126" cy="290" r="8" class="f-p"/><circle cx="294" cy="290" r="8" class="f-p"/>'+
      T(98,112,'languages & tools')+T(336,112,'llms & testing')+T(80,476,'ml & data')+T(346,476,'web & cloud')},
  'auto-checkout':()=>{let g=T(210,36,'every item in frame is converted into a total','lr');
    g+=`<rect x="40" y="66" width="340" height="172" fill="none" class="s-i" stroke-width="2.2"/><path d="M52 90V78H64M368 90V78H356M52 214V226H64M368 214V226H356" fill="none" class="s-i" stroke-width="2" stroke-opacity=".45"/>`;
    g+=B(88,120,24,6,'f-i')+`<polygon points="78,142 88,126 112,126 122,142" class="f-i"/>`+B(78,142,44,68,'f-i')+B(83,156,34,24,'f-p')+B(89,163,22,4,'f-i')+B(92,171,16,3,'f-i')+`<rect x="64" y="112" width="72" height="106" fill="none" class="s-r" stroke-width="2.2"/>`+B(64,94,54,18,'f-r')+T(91,107,'carton','lw xs');
    g+=B(201,116,18,10,'f-i')+B(203,126,14,16,'f-i')+`<polygon points="203,142 217,142 229,158 191,158" class="f-i"/>`+B(191,158,38,52,'f-i')+B(196,170,28,24,'f-p')+B(201,177,18,4,'f-i')+B(203,185,14,3,'f-i')+`<rect x="174" y="108" width="72" height="110" fill="none" class="s-r" stroke-width="2.2"/>`+B(174,90,52,18,'f-r')+T(200,103,'bottle','lw xs');
    g+=B(294,148,52,4,'f-i')+B(296,152,48,54,'f-i')+B(294,206,52,4,'f-i')+B(301,164,38,28,'f-p')+B(307,172,26,4,'f-i')+B(311,180,18,3,'f-i')+`<rect x="284" y="138" width="72" height="80" fill="none" class="s-r" stroke-width="2.2"/>`+B(284,120,40,18,'f-r')+T(304,133,'can','lw xs');
    g+=A(210,240,210,258)+B(40,262,340,38,'f-r')+T(210,286,'YOLO11-s  ·  FastAPI','lw')+A(120,302,120,318)+A(300,302,300,318);
    const panel=x=>`<rect x="${x}" y="350" width="160" height="150" fill="none" class="s-i" stroke-width="2.2"/>`+B(x,462,160,38,'f-i');
    g+=T(120,342,'the shopper sees')+T(300,342,'the manager sees')+panel(40)+panel(220);
    [['carton','$3.50',380],['bottle','$2.25',410],['can','$1.75',440]].forEach(([k,v,y])=>g+=T(54,y,k,'','start')+T(186,y,v,'','end'));
    g+=T(54,486,'live total','lw','start')+T(186,486,'$7.50','lw','end');
    g+='<circle cx="239" cy="373" r="5" class="f-r"/>'+T(252,378,'kiosk online','','start')+[22,34,28,46,38,56,42].map((h,i)=>B(234+i*19.5,450-h,15,h,i===5?'f-r':'f-i')).join('');
    return g+T(234,486,'to review','lw','start')+T(366,486,'3','lw','end')+T(210,532,'deployed on GCP with Docker and Terraform')},
  'bmo-inkling':()=>{let g=T(210,36,'a base model is tuned into a character','lr');
    g+=B(28,72,140,42,'f-i')+T(98,98,'inkling-2-base','lw')+A(170,93,190,93)+B(194,72,96,42,'f-r')+T(242,98,'SFT LoRA','lw')+A(292,93,312,93)+B(316,72,76,42,'f-r')+T(354,98,'DPO','lw');
    g+=`<path d="M354 116V146H108V178" fill="none" class="s-r" stroke-width="3" stroke-linejoin="miter" marker-end="url(#ah)"/>`;
    g+=B(28,184,160,226,'f-i')+B(42,200,132,86,'f-p')+`<circle cx="82" cy="236" r="4.5" class="f-i"/><circle cx="134" cy="236" r="4.5" class="f-i"/><path d="M97 241Q108 254 119 241" fill="none" class="s-i" stroke-width="3.2" stroke-linecap="round"/>`;
    g+=B(46,302,80,7,'f-p')+`<circle cx="156" cy="305.5" r="5.5" class="f-r"/>`+B(48,344,34,10,'f-p')+B(60,332,10,34,'f-p')+B(46,386,18,6,'f-p')+B(70,386,18,6,'f-p')+`<polygon points="136,330 124,350 148,350" class="f-p"/><circle cx="122" cy="372" r="6" class="f-p"/><circle cx="156" cy="370" r="13" class="f-r"/>`;
    g+=`<rect x="216" y="184" width="176" height="44" fill="none" class="s-i" stroke-width="2.2"/>`+T(304,211,'hey BMO!');
    g+=`<g opacity=".45"><rect x="216" y="246" width="176" height="64" fill="none" class="s-i" stroke-width="2" stroke-dasharray="6 5"/>`+T(304,274,'Hello! How can I','sm')+T(304,294,'assist you today?','sm')+`</g><g opacity=".55"><line x1="376" y1="254" x2="384" y2="262" class="s-i" stroke-width="2"/><line x1="384" y1="254" x2="376" y2="262" class="s-i" stroke-width="2"/></g>`;
    g+=B(216,328,176,82,'f-r')+`<polygon points="216,360 202,369 216,378" class="f-r"/>`+T(304,354,'Yay! Who wants','lw sm')+T(304,374,'to play video','lw sm')+T(304,394,'games?!','lw sm');
    return g+T(210,464,'interactive web frontend to chat')+T(210,488,'and test character accuracy')},
  'financial-news-agent':()=>{
    const by=(x,y,n,s)=>`<text x="${x}" y="${y}" class="lb"><tspan class="lr">${n}</tspan>&#160; ${s}</text>`;
    const man=(x,c)=>`<circle cx="${x}" cy="374" r="13" class="${c}"/><path d="M${x-24} 424C${x-24} 382 ${x+24} 382 ${x+24} 424Z" class="${c}"/>`;
    return T(210,36,'a question is converted into a researched answer','lr')+B(68,78,300,418,'f-i')+`<rect x="58" y="68" width="300" height="418" class="f-p s-i" stroke-width="2.4"/>`+
      `<text x="208" y="112" text-anchor="middle" class="lb" style="font-size:22px">why is my stock down?</text>`+B(78,130,260,4,'f-i')+
      PL('M80 156V256H194',2.4,'s-i')+PL('M90 176L112 190L130 180L152 214L168 206L190 240',4.5,'s-r')+by(80,284,1,'price')+
      [118,118,118,118,118,70].map((w,i)=>B(222,158+i*17,w,7,'f-i')).join('')+by(222,284,2,'news')+
      [[84,40],[108,62],[132,52],[156,84],[180,34]].map(([x,h],i)=>B(x,424-h,16,h,i==4?'f-r':'f-i')).join('')+by(80,454,3,'financials')+
      man(250,'f-i')+man(312,'f-r')+by(222,454,4,'insiders');
  },
  'vision-transformer-research':()=>{
    const grid=[-3,-2,-1,0,1,2,3].map(i=>`M${190+i*28} 80V300M80 ${190+i*28}H300`).join('');
    return T(210,36,'models are tested until one can be trusted','lr')+PL('M272 272L340 340',26,'s-i')+`<circle cx="190" cy="190" r="108" class="f-p"/>`+
      `<path d="M150 134C176 112 204 132 226 138C254 146 262 178 248 204C240 224 236 250 204 254C180 258 172 240 152 234C126 226 118 200 128 178C134 162 134 146 150 134Z" class="f-r"/><path d="M160 158C176 146 194 154 204 166C216 178 220 194 206 204C194 214 182 206 170 204C152 200 146 188 150 174C152 166 154 162 160 158Z" class="f-i"/>`+
      `<clipPath id="lens"><circle cx="190" cy="190" r="108"/></clipPath><path d="${grid}" clip-path="url(#lens)" fill="none" style="stroke:var(--paper)" stroke-width="2"/><path d="${grid}" clip-path="url(#lens)" fill="none" class="s-i" stroke-width="1" stroke-opacity=".3"/>`+
      `<circle cx="190" cy="190" r="108" fill="none" class="s-i" stroke-width="14"/>`+
      T(210,412,'DINOv2, ViT, SwinV2, ResNet, YOLO')+T(210,446,'about 92% sensitivity','lr')+T(210,468,'at a clinically relevant threshold')+T(210,496,'906 quality-controlled cases')},
  'temperature-modelling':()=>T(210,36,'history is converted into a prediction','lr')+
    [['f-i',27,47],['f-p',22,42]].map(([c,w,r])=>`<rect x="${308-w}" y="${102-w}" width="${2*w}" height="330" rx="${w}" class="${c}"/><circle cx="308" cy="412" r="${r}" class="${c}"/>`).join('')+
    `<circle cx="308" cy="412" r="32" class="f-r"/>`+B(298,190,20,210,'f-r')+[110,150,190,230,270,310,350].map(y=>PL(`M346 ${y}H${y%80==30?372:362}`,3,'s-i')).join('')+
    PL('M44 312C66 312 70 236 94 236S122 330 146 330S174 214 198 214C214 214 216 236 226 232',5,'s-i')+PL('M226 232C240 226 246 190 276 190',5,'s-r','stroke-dasharray="0 11"')+
    T(44,360,'history','','start')+T(236,172,'prediction','lr')+T(210,500,'R² 0.991  ·  MAE 0.71'),
  lotwatch:()=>{
    const lot=[1,0,1,1,0],X=i=>50+i*64;
    let g=T(210,36,'every spot is converted into a yes or no','lr')+T(50,76,'the lot','','start')+PL('M50 88H370'+[0,1,2,3,4,5].map(i=>`M${X(i)} 88V196`).join(''),2.4,'s-i')+T(50,232,'just the edges','','start')+B(50,244,320,112,'f-i')+T(50,392,'taken?','','start');
    lot.forEach((v,i)=>{const x=X(i)+32;
      if(v)g+=B(x-22,106,44,70,'f-r')+B(x-15,118,30,19,'f-p')+PL(`M${x-22} 265h44v70h-44ZM${x-15} 277h30v19h-30Z`,2.4);
      g+=`<rect x="${X(i)+3}" y="404" width="58" height="38" class="${v?'f-r s-r':'f-p s-i'}" stroke-width="2.4"/>`+T(x,428,v?'yes':'no',v?'lw':'')});
    return g+T(210,486,'3 of 5 spaces taken')}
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
  if (current !== 0 || !window.matchMedia('(min-width:821px)').matches) return;
  const space = getComputedStyle(column);
  const room = window.innerHeight - parseFloat(space.paddingTop) - parseFloat(space.paddingBottom);
  const fits = () => spreads[0].getBoundingClientRect().height <= window.innerHeight + 1;
  // Text can wrap differently once shrunk, so step down until it really fits.
  for (let scale = Math.min(1, room / body.getBoundingClientRect().height); !fits() && scale > .7; scale -= .01) body.style.zoom = scale;
  root.classList.toggle('fixed', fits());
}

function render(index, focus = false) {
  spreads.forEach((page, i) => { page.hidden = i !== index; });
  const page = spreads[index];
  const illustration = page.querySelector('.illustration');
  if (!illustration.hasChildNodes()) {
    const markup = index
      ? '<svg viewBox="0 0 420 560" role="img" aria-label="Diagram: ' + page.querySelector('h2').textContent + '">' + AR + diagrams[page.id]() + '</svg>'
      : homeDiagram();
    const markerId = 'arrow-' + page.id;
    illustration.innerHTML = markup.replaceAll('id="ah"', 'id="' + markerId + '"').replaceAll('url(#ah)', 'url(#' + markerId + ')');
  }
  current = index;
  fitHome();
  // Start the incoming chapter at zero opacity before beginning its fade-in.
  if (book.classList.contains('out')) void page.offsetWidth;
  book.classList.remove('out');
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
