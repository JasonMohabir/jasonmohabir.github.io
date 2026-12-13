// These figures use synthetic event histories. A single time parameter controls
// the genomic state, annotations and plotted values in each frame.
(() => {
  'use strict';
  const ink = '#142f38', teal = '#006e69', orange = '#bb471c', muted = '#465e67';
  const sky = '#e0efeb', rule = '#cfdbdc', rust = '#fae8da';
  const clamp = x => Math.max(0, Math.min(1, x));
  const label = (x,y,s,n=18,c=ink,a='start',w=400) =>
    `<text x="${x}" y="${y}" font-size="${n}" fill="${c}" text-anchor="${a}" font-weight="${w}">${s}</text>`;
  const line = (x,y,X,Y,c=rule,w=1,dash='') =>
    `<path d="M${x},${y}L${X},${Y}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  const dot = (x,y,r,c,edge='none',w=1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
  const box = (x,y,w,h,c,r=0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;

  // Generation, chromosome, x coordinate, template copy index.
  const copies = [[0,0,147],[0,1,345],[0,2,216],
    [20,1,172,0],[36,0,385,1],[39,2,419,1],[42,0,246,3],
    [45,1,411,4],[47,2,125,3],[50,1,233,6],[53,0,459,7],
    [56,2,304,1],[60,0,105,8],[85,1,292,11]];
  const chromosomeY = j => 103 + 49*j;
  const chartX = g => 63 + 4.7*g, chartY = n => 348-6.5*n;
  function burst(t) {
    const g = t*100, count = copies.filter(e=>e[0]<=g).length;
    let out = label(16,28,'Transposon burst',24,ink,'start',600)
      + label(544,28,`Generation ${Math.floor(g)}`,19,muted,'end')
      + box(17,49,12,15,teal,2)+label(36,62,'Original',17)
      + box(122,49,12,15,orange,2)+label(141,62,'New insertion',17)
      + label(544,62,`${count} copies`,20,ink,'end',600);
    [531,491,449].forEach((end,j)=>{
      const y=chromosomeY(j), cent=[306,261,179][j];
      out+=label(14,y+6,'Chr '+(j+1),16,muted);
      out+=line(65,y,end,y,'#879eaa',5);
      for(const [start,stop] of [[64,cent-4],[cent+4,end]]) {
        out+=box(start,y-7,stop-start,14,'#b6cbd3',6);
        for(let x=start+11;x<stop-7;x+=19)out+=line(x,y-6,x,y+6,'#dbe6ea',2);
      }
      out+=dot(cent,y,3.4,'#627f89');
    });
    for(const [born,row,x,source] of copies) {
      const y=chromosomeY(row);
      if (g>=born) {
        const c=born?orange:teal;
        out+=box(x-6,y-13,12,26,'white',2)+box(x-4.5,y-12,9,24,c,1);
        if (born) out+=line(x-3,y-7,x+3,y-7,'#ffe9d3',2);
        if(born && g-born<4) out+=`<g opacity="${1-(g-born)/4}">${dot(x,y,14+(g-born)*3,'none',c,2)}</g>`;
      } else if(born-g<5) {
        const [,srcRow,sx]=copies[source], sy=chromosomeY(srcRow);
        const u=1-(born-g)/5, v=1-u, mx=(x+sx)/2, my=Math.min(y,sy)-42;
        const X=v*v*sx+2*u*v*mx+u*u*x, Y=v*v*sy+2*u*v*my+u*u*y;
        out+=`<path d="M${sx},${sy}Q${mx},${my} ${x},${y}" fill="none" stroke="${orange}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".72"/>`;
        out+=dot(X,Y,5.4,orange,'white',1.6);
      }
    }
    out+=label(14,239,'TE copies',16,muted)+box(chartX(35),249,chartX(61)-chartX(35),99,rust)
      +label(chartX(48),240,'Burst',16,orange,'middle',600);
    for(const n of [0,5,10,15]) out+=line(63,chartY(n),533,chartY(n))+label(51,chartY(n)+5,n,16,muted,'end');
    for(const n of [0,20,40,60,80,100]) out+=label(chartX(n),369,n,16,muted,'middle');
    let path='M63 '+chartY(3);
    copies.slice(3,count).forEach(([born],i)=>{path+=' H'+chartX(born)+' V'+chartY(i+4);});
    path+=' H'+chartX(g);
    out+=`<path d="${path}" stroke="${teal}" stroke-width="3.5" stroke-linejoin="round" fill="none"/>`;
    out+=line(chartX(g),248,chartX(g),348,orange,1.5,'3 3')+dot(chartX(g),chartY(count),5.5,orange,'white',1.5);
    return [out+label(298,399,'Generation  →',18,ink,'middle'),`Generation ${Math.floor(g)}, ${count} TE copies`];
  }

  // Time increases into the past, in units of haploid effective size.
  const leaves = [105,199,293,387,481].map(x=>[x,0]);
  const tree = [...leaves,[152,.18,0,1],[434,.41,3,4],[222,.80,5,2],[328,1.56,7,6]];
  const yAt = age => 310-150*age;
  function yeast(x,y) {
    return `<g transform="translate(${x},${y})">
      <ellipse rx="15" ry="18" fill="#f0f8f5" stroke="${teal}" stroke-width="1.8"/>
      <ellipse rx="11" ry="14" fill="#c4e3d9" stroke="#66998c" stroke-width="1"/>
      <ellipse cx="12" cy="-11" rx="7" ry="8" fill="#d9eee6" stroke="${teal}" stroke-width="1.6"/>
      ${dot(-3,3,5,teal)}${dot(5,-4,2,'white')}</g>`;
  }
  function genealogy(t) {
    const age=t*1.56;
    const k=5-tree.slice(5).filter(node=>node[1]<=age).length;
    const pairs=k*(k-1)/2;
    let out=label(16,28,'Fungal ancestry',24,ink,'start',600)
      + label(544,28,k===1?'1 lineage':k+' lineages',20,teal,'end',600)
      + label(16,56,'Past ↑',17,muted)
      + label(544,56,k===1?'Common ancestor':pairs===1?'1 possible pair':pairs+' possible pairs',17,muted,'end');
    for(const v of [0,.4,.8,1.2,1.6]){
      out+=line(68,yAt(v),532,yAt(v),rule,1,'3 4')+label(57,yAt(v)+6,v.toFixed(1),16,muted,'end');
    }
    out+=`<g transform="translate(18,190) rotate(-90)">${label(0,0,'Time in units of Nₑ',16,muted,'middle')}</g>`;
    const yf=yAt(age);
    out+=line(67,yf,532,yf,'#cd8d67',1.6,'5 4');
    for(const [x,when,l,r] of tree.slice(5)) {
      for(const child of [l,r]){
        const [sx,start]=tree[child];
        const u=clamp((age-start)/(when-start));
        if(age<start)continue;
        const X=sx+(x-sx)*u,Y=yAt(start+(when-start)*u);
        out+=line(sx,yAt(start),X,Y,teal,3.5);
        if(age<when) out+=dot(X,Y,5.7,teal,'white',1.5);
      }
    }
    for(const [x,when] of tree.slice(5)){
      if(age<when)continue;
      out+=dot(x,yAt(when),6.8,orange,'white',1.7);
      if(age-when<.105)out+=`<g opacity="${1-(age-when)/.105}">${dot(x,yAt(when),8+125*(age-when),'none',orange,1.5)}</g>`;
    }
    leaves.forEach(([x],i)=>{
      out+=yeast(x,334)+label(x,374,'ABCDE'[i],17,ink,'middle',600);
    });
    out+=label(294,401,'Five isolates sampled today',17,muted,'middle');
    return [out,`${age.toFixed(2)} units into the past, ${k} ancestral ${k===1?'lineage':'lineages'}`];
  }

  // Three successive crosses. Intervals are half-open in chromosome coordinates.
  const palette=['#006e69','#73b8a2','#385686','#779ed1','#99513a','#df8a37','#924878','#bd8ac0'];
  const pedigree=[palette.map((c,i)=>[{lo:0,hi:1,id:i}])];
  for(const cuts of [[.11,.37,.67,.88],[.24,.76],[.53]]){
    const parents=pedigree[pedigree.length-1];
    pedigree.push(cuts.map((cut,i)=>[
      ...parents[i*2].map(s=>({...s,hi:Math.min(s.hi,cut)})),
      ...parents[i*2+1].map(s=>({...s,lo:Math.max(s.lo,cut)}))
    ].filter(s=>s.lo<s.hi)));
  }
  const smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
  function mosaic(t){
    const clock=3.45*t;
    let out=label(16,28,'Recombination',24,ink,'start',600)+
      label(544,28,'Generation '+Math.min(3,Math.floor(clock)),18,muted,'end');
    const widths=[53,105,201,380],ys=[79,163,247,331];
    const center=(row,i)=>280+(i-(pedigree[row].length-1)/2)*520/pedigree[row].length;
    const pos=(row,i,z)=>center(row,i)+widths[row]*(z-.5);
    // A ribbon carries only the part of the parental chromosome that is inherited.
    for(let row=1;row<=3;row++){
      const u=smooth((clock-row+1)/.93);
      if(!u)continue;
      pedigree[row].forEach((child,i)=>{
        for(const s of child){
          const parent=Math.floor(s.id/2**(row-1));
          const x1=pos(row-1,parent,s.lo),x2=pos(row-1,parent,s.hi);
          const X1=pos(row,i,s.lo),X2=pos(row,i,s.hi);
          const y=ys[row-1]+10,Y=ys[row]-10,mid=(y+Y)/2;
          const ribbon='M'+x1+' '+y+' C'+x1+' '+mid+' '+X1+' '+mid+' '+X1+' '+Y+
            ' H'+X2+' C'+X2+' '+mid+' '+x2+' '+mid+' '+x2+' '+y+' Z';
          const color=palette[s.id];
          out+='<path d="'+ribbon+'" fill="'+color+'" opacity=".18"/>';
          const f=u*u*(3-2*u),front=y+(Y-y)*(.5*(1-(1-u)**3+u**3));
          const start=x1+(X1-x1)*f,stop=x2+(X2-x2)*f;
          out+=line(start,front,stop,front,color,3);
        }
      });
    }
    pedigree.forEach((chromosomes,row)=>{
      const u=row===0?1:smooth((clock-row+.13)/.13);
      chromosomes.forEach((segments,i)=>{
        const y=ys[row],x=pos(row,i,0),w=widths[row];
        out+=box(x-1,y-11,w+2,22,'#e0e7e8',4);
        if(!u)return;
        out+='<g opacity="'+u+'">';
        for(const s of segments){
          const X=pos(row,i,s.lo),span=w*(s.hi-s.lo);
          out+=box(X,y-10,span,20,palette[s.id],1.5);
          if(row===0||row===3)out+=label(X+span/2,y+(row?33:-18),'ABCDEFGH'[s.id],17,ink,'middle',600);
          if(s.lo>0)out+=line(X,y-10,X,y+10,'#fff',1.5);
        }
        out+='</g>';
      });
    });
    const note=['Eight founder chromosomes','Four recombinant chromosomes','Two recombinant chromosomes','One chromosome, eight ancestral segments'][Math.min(3,Math.floor(clock))];
    return [out+label(280,400,note,18,ink,'middle'),note];
  }

  // Exact forward filtering for a two-state HMM, with equal prior probabilities.
  // Each entry indicates whether a window contains at least one mismatch.
  const observations='0001000000111011101100000100001110111000';
  const history=[];
  let p=.5;
  for(const symbol of observations){
    const prior=.94*p+.06*(1-p);
    const old=symbol==='1'?.72:.28, recent=symbol==='1'?.1:.9;
    p=old*prior/(old*prior+recent*(1-prior));
    history.push(p);
  }
  function filtering(t){
    const n=history.length, nSeen=Math.min(n,1+Math.floor(t*n)), i=nSeen-1;
    const probability=Math.round(100*history[i]), W=480/n;
    const X=j=>58+(j+.5)*W, Y=v=>330-142*v;
    let out=label(16,28,'Hidden Markov model',23,ink,'start',600)+label(544,28,'Window '+nSeen+' / '+n,17,muted,'end')
      +label(16,71,'DNA differences',18,ink,'start',600)
      +dot(353,65,5,orange)+label(365,71,'Present',16,muted)
      +dot(448,65,5,'#c1d2d7')+label(460,71,'Absent',16,muted);
    const cursor=X(i);
    out+=box(cursor-W/2,82,W,248,'#f9e9db',2);
    for(let j=0;j<n;j++){
      const diff=observations[j]==='1',x=X(j);
      out+=box(x-W/2+1,96,W-2,22,diff?orange:'#bdcfd3',1);
      if(diff)out+=line(x,100,x,114,'#ffdfc9',1.8);
    }
    out+=box(58+nSeen*W,93,480-nSeen*W,28,'#ffffffb5')
      +label(16,162,'Probability of older ancestry',18,ink,'start',600)
      +label(544,162,probability+'%',23,teal,'end',600);
    for(const v of [0,.5,1]){
      out+=line(58,Y(v),538,Y(v),rule,1,v===.5?'4 4':'none')+label(48,Y(v)+6,v.toFixed(1),16,muted,'end');
    }
    const coords=history.slice(0,nSeen).map((q,j)=>X(j)+','+Y(q)).join(' ');
    out+='<polygon points="'+X(0)+',330 '+coords+' '+cursor+',330" fill="'+sky+'"/>';
    out+='<polyline points="'+coords+'" fill="none" stroke="'+teal+'" stroke-width="3.4" stroke-linejoin="round"/>';
    out+=line(cursor,121,cursor,330,'#99512c',1.3,'4 4')+dot(cursor,Y(history[i]),6.5,teal,'white',2);
    for(const j of [1,10,20,30,40])out+=label(X(j-1),354,j,16,muted,'middle');
    out+=label(298,394,'Chromosome window  →',18,ink,'middle');
    return [out,'Window '+nSeen+', probability of older ancestry '+probability+' percent'];
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-evolution]').forEach(fig=>{
    const draw={burst,genealogy,mosaic,filtering}[fig.dataset.evolution];
    const svg=fig.querySelector('svg'), controls=fig.querySelector('.transport');
    const button=controls.querySelector('button'), slider=controls.querySelector('input');
    let progress=1, playing=!reduced.matches, visible=false, frame=0, previous=0;
    function render(value){
      progress=value;
      const [graphics,description]=draw(clamp(value));
      svg.innerHTML=graphics;
      slider.value=Math.round(clamp(value)*1000);
      slider.setAttribute('aria-valuetext',description);
    }
    function tick(now){
      if(!previous)previous=now;
      if(now-previous>=32) {
        const next=progress+Math.min(now-previous,125)/10500;
        render(next>=1.19?-.08:next);
        previous=now;
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      previous=0;
      button.textContent=playing?'Pause':'Play';
      button.setAttribute('aria-label',button.textContent+' '+fig.querySelector('figcaption strong').textContent);
      if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
    }
    button.addEventListener('click',()=>{
      playing=!playing;
      if(playing&&progress>=1)render(0);
      sync();
    });
    slider.addEventListener('input',()=>{playing=false;render(Number(slider.value)/1000);sync();});
    reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;render(1);sync();}});
    document.addEventListener('visibilitychange',sync);
    controls.hidden=false;
    render(1);
    sync();
    let seen=false;
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible&&!seen&&playing){render(-.08);seen=true;}
      sync();
    },{threshold:0.1}).observe(fig);
  });
})();
