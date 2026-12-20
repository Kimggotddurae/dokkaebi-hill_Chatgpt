// 400×228, painted once for each chapter. Integer coordinates and a seeded
// brush keep all of the small shapes in place for later pixel-level edits.
(() => {
  const W=400,H=228;
  const cache=new Map();
  window.paintLandscape = function paintLandscape(ctx, stage=1) {
    const phase=['spring','spring','pine','wood','moon','rock','autumn','sunset','mist','twilight','eclipse'][stage] || 'spring';
    const night=['moon','twilight','eclipse'].includes(phase);
    if(cache.has(phase)){ctx.putImageData(cache.get(phase),0,0);return}
    const image=ctx.createImageData(W,H), pix=new Uint32Array(image.data.buffer);
    let seed=83;
    function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const rand=(lo,hi)=>Math.floor(lo+rnd()*(hi-lo+1));
    const pick=arr=>arr[rand(0,arr.length-1)];
    const rgb = Object.create(null);
    function col(c) {
      if(typeof c==='number') return c;
      if(rgb[c]) return rgb[c];
      const n=parseInt(c,16);
      return rgb[c]=0xff000000|(n&255)<<16|(n&0xff00)|(n>>16);
    }
    function dot(x,y,c){
      x=Math.round(x);y=Math.round(y);
      if(x>=0&&x<W&&y>=0&&y<H)pix[y*W+x]=col(c);
    }
    function box(x,y,w,h,c) {
      let x1=Math.max(0,Math.round(x)),x2=Math.min(W,Math.round(x+w)),y2=Math.min(H,Math.round(y+h));
      if(x2<=x1)return;
      c=col(c);
      for(let j=Math.max(0,Math.round(y));j<y2;j++) pix.fill(c,j*W+x1,j*W+x2);
    }
    function oval(x,y,rx,ry,c){
      c=col(c);
      for(let i=-Math.floor(ry);i<=ry;i++){
        const w=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));
        box(x-w,y+i,w*2+1,1,c);
      }
    }
    function line(x,y,a,b,c,w=1){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))));
      for(let i=0;i<=n;i++) box(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c);
    }
    function chain(c,w,...p){for(let i=0;i<p.length-2;i+=2) line(...p.slice(i,i+4),c,w)}
    function poly(c,...p){
      const ys=p.filter((v,i)=>i%2);
      for(let y=Math.max(0,Math.min(...ys));y<=Math.max(...ys);y++){
        const xs=[];
        for(let i=0;i<p.length;i+=2) {
          let j=(i+2)%p.length,ay=p[i+1],by=p[j+1];
          if(ay<=y&&by>y||ay>y&&by<=y)xs.push(Math.round(p[i]+(y-ay)*(p[j]-p[i])/(by-ay)));
        }
        xs.sort((a,b)=>a-b);
        for(let n=0;n<xs.length;n+=2)box(xs[n],y,xs[n+1]-xs[n]+1,1,c);
      }
    }
    // Sky
    ['4bade9','5cbced','6cc8f3','7cd3f3','8dddf5','9de2f6','b0e8f4','c6f0ef','dcf5e9','f8f9da'].forEach((c,i)=>box(0,i*10,W,11,c));
    for(let i=0;i<14;i++) {
      let x=rand(0,W),y=rand(6,47),w=rand(2,22);
      box(x,y,w,1,'dff7f8');
      if(i%3===0)box(x+3,y+2,w/2,1,'fff8e5');
    }
    seed=83;
    function cloud(x,y,r){
      let puffs=[];
      for(let i=0;i<12;i++){
        const t=(i-6)/6, k=0.35+0.65*(1-t*t);
        puffs.push([x+t*r*2.4,y-r*k*(.3+.85*rnd()),r*(.45+.45*rnd())*k]);
      }
      for(const [a,b,n] of puffs)oval(a,b,n,n*.85,'fffde5');
      for(const [a,b,n] of puffs)oval(a-1,(b*2+y)/3+1,n,n*.65,'eaf9f4');
      for(const [a,b,n] of puffs)oval(a-3,(b+y*2)/3,n,n*.4,'d3f1fb');
      box(x-r*2.7,y-1,r*5.3,3,'d3f1fb');
      for(let i=0;i<13;i++)box(x+r*rand(-28,21)/10,y+rand(-4,5),rand(3,r*2),1,pick(['ffffff','d3f1fb','fffce6']));
    }
    cloud(314,44,23); cloud(44,62,34); cloud(149,54,12);
    cloud(228,69,9);cloud(379,73,14);
    // Evening sun, moon and dusk sky.
    if(night||phase==='sunset') {
      const saved=seed;
      const cx=phase==='eclipse'?283:196,cy=phase==='eclipse'?29:45,rad=phase==='eclipse'?21:13;
      if (night) for(let i=0;i<68;i++) {
        const x=rand(0,W),y=rand(0,50);
        if(rnd()<.12){
          box(x-1,y,3,1,'b7cffb');box(x,y-1,1,3,'b7cffb');
        }
        dot(x,y,'ffffeb')
      }
      oval(cx,cy,rad+3,rad+3,'fbce88');oval(cx,cy,rad+1,rad+1,'fed684');
      oval(cx,cy,rad,rad,'fff8ac');
      for(let k=0;k<6;k++) box(cx-28+rand(0,23),cy+rand(5,rad+8),rand(8,29),1,'f6cbdc')
      seed=saved;
    }
    // Folded granite peaks. Vertical clefts and pale facets.
    function peak(x,y,r,h,d,m,l,detail){
      const end=y+h;
      for(let i=-6;i<=6;i++){
        const t=i/6;
        const a=Math.round(x+r*t*.69),b=y+Math.round(Math.abs(t)*h*.65+rand(0,detail?10:6));
        const dx=a+Math.round(r*t*.6), j=rand(4,10);
        poly(d, a-1,b, a+3,b, a+j,b+13,dx+r/2,end,dx-r/2,end,a-3,b+4);
        if(i===6)continue;
        poly(m, a,b,a-1,b+7,dx+rand(-1,5),end,dx-r/4,end,a-8,b+12,a-5,b+5);
        poly(l, a-1,b,a+1,b,a-3,b+9, a-3,b+13,a-8,b+17,a-5,b+7);
        if(detail){
          line(a-1,b+5,a-5,b+17,l);
          line(a+1,b+4,a+4,b+14,m);
          line(a-7,b+8,a-12,b+15,l);
          for(let k=0;k<10;k++) dot(a+rand(-5,4),b+rand(2,16),pick([l,d,m]));
        }
      }
    }
    peak(86,38,81,63,'76bad9','8bcbe6','bce4ef');
    peak(243,43,79,58,'81bedf','9ad2ea','cef0ef');
    peak(158,38,68,65,'65a9ce','80c0db','bce4ed',true);
    peak(368,30,64,76,'5b9bca','87c5df','a7e1ef');
    for(let i=0;i<30;i++)box(rand(0,342),rand(72,89),rand(4,57),rand(1,2),'b1e3ea');
    function hill(coords,c,s){
      for(let i=0;i<coords.length-2;i+=2){
        let [x,y,a,b]=coords.slice(i,i+4);
        for(let k=x;k<=a;k++){
          const z=y+(b-y)*(k-x)/(a-x)+rand(-1,1);
          box(k,z,1,130-z,c);
          if(rnd()<.2) { const h=rand(1,s);box(k,z-h,1,h,c);box(k-1,z-h+2,3,h-1,c) }
        }
      }
    }
    hill([0,77,70,65,106,80,139,76,194,91,238,83,300,87,399,71],'65b2c9',4);
    hill([0,74,99,86,150,88,178,95,211,92,250,89,300,77,399,69],'519eb2',4);
    hill([0,71,62,64,121,85,144,94,170,98,206,97,249,94,320,88,399,75],'398a9a',7);
    for(let i=0;i<28;i++)box(rand(0,315),rand(90,99),rand(3,41),1,pick(['60b1be','82c5c8']));
    box(0,100,400,26,'79d3de');box(0,100,400,2,'c9f6e8');
    for(let i=0;i<200;i++)box(rand(0,W),rand(101,127),rand(2,14),1,pick(['4ebbcf','98ebea','e9ffe4']));
    if(night||phase==='sunset'){
      const saved=seed;
      for(let j=1;j<18;j++){
        let r=12-j/2, x=195+rand(-3,3),y=100+j;
        box(x-r,y,r*2,1,'65cbdd');
        if(j%2===0)box(x-r*.7,y,r*1.4,1,'cdf8ea');
        if(j%3===0)box(x-r-5,y,4,1,'91daee');
      }
      seed=saved;
    }
    // Distant cranes
    if(!night&&phase!=='sunset')for(const [x,y,w] of [[208,46,4],[200,43,3],[217,42,2],[130,32,2]]){
      chain('477c98',1,x-w,y-1,x-1,y,x,y+1,x+2,y-1,x+w,y-2);
    }

    // Clusters of small irregular leaves. Dark skirt, broad midtone, sunlit tips.
    function bush(x,y,r,p){
      const shape=[];
      for(let i=-4;i<=4;i++){
        const a=x+i*r/5, b=y-r*(.34-.018*i*i+rnd()*.2),rr=Math.ceil(r*(.2+rnd()*.27));
        shape.push([a,b,rr]);
        oval(a,b+1,rr,rr*.85,p[0]);
      }
      for(const [a,b,n] of shape){
        oval(a,b-1,n-0.5,n*.57,p[1]);
        oval(a,b-n*.38,n*.88,n*.41,p[2]);
        for(let j=0;j<n*3;j++){
          const dx=rand(-n,n),dy=rand(-n,n*.36);
          if(dx*dx+dy*dy<n*n){
            const c=dy<-n*.59?p[3]:dy<0?p[2]:pick([p[1],p[2]]);
            box(a+dx,b+dy,rand(1,3),rand(1,2),c);
          }
        }
      }
    }
    const near=['1a5252','286850','459352','7db846'], mid=['28695c','358556','71ad4b','afdb5b'], far=['216769','318c7a','47aa83','87c477'];
    for(let x=0;x<W;x+=10){
      if(x<152 ||x>224) bush(x,112,Math.round(8+Math.abs(x-185)*.12),far);
    }
    if(phase==='rock') {
      const saved=seed;
      peak(92,55,57,59,'477d93','66929c','abcfbf',true);
      peak(340,47,47,59,'477d93','66929c','abcfbf',true);
      seed=saved;
    }
    // Korean tiled pavilion, with raised hip corners and painted bracket sets.
    function roof(x,y,w,h){
      function eave(i) {return y-Math.round(h*.37*Math.pow(Math.abs(i/w),4))}
      for(let i=-w;i<=w;i++){
        const f=Math.abs(i/w),v=eave(i),top=y-h-Math.round(h*.15*f*f);
        const a=x+Math.round(i*.5);
        if(i%2===0)line(a,top,x+i,v,'263856',2);
      }
      for(let i=-w;i<=w;i++){
        const f=Math.abs(i/w),v=eave(i),a=x+Math.round(i*.51);
        const top=y-h-Math.round(h*.13*f*f);
        if(i%3===0){
          line(a,top+3,x+i,v-1,'405c78');
          line(a+1,top+4,x+i+1,v-1,'7199a7');
        }
        if(f<.55) {
          box(x+i,top-1,1,4,'263b5a'); dot(x+i,top-2,'e1f1db');dot(x+i,top-1,'91c4c1');
        }
        if(f<.99) {
          box(x+i,v-1,1,4,'26314b');dot(x+i,v-2,'7394a3');
          if(i%3===0)dot(x+i,v,'f0dfbc');
          if(f<.93)dot(x+i,v+3,'639682');
          if(f<.84)dot(x+i,v+4,'284a50');
        }
      }
      for(let s of [-1,1]){
        let a=x+s*Math.round(w*.54), b=y-h-Math.round(h*.035);
        chain('203952',2,a-s*3,b,a+s,b-3,a+s,b-5);dot(a,b-5,'b9d6c8');
        const u=x+s*w,v=eave(w);
        chain('253550',2,u-s*6,v+1,u-s*2,v-2,u,v-5);
        line(u-s*7,v,u-s,v-4,'769cac');dot(u,v-6,'f6f4d8');
      }
    }
    function stoneWall(x,y,w){
      box(x,y,w,19,'566f79');
      for(let a=0;a<5;a++){
        for(let i=0;i<w;){
          let n=rand(4,10);let c=pick(['a6a899','89918f','b5b4a0','a3ac9d']);
          box(x+i,y+a*4,n,3,c);
          box(x+i+1,y+a*4,n-2,1,'c9c8ae');
          dot(x+i,y+a*4+3,c);
          i+=n+1;
        }
      }
    }
    stoneWall(224,111,176);
    function pavilion(x,y){
      // base, veranda and posts
      box(x-37,y-1,74,3,'394858');box(x-39,y-2,78,1,'dfdbb3');
      box(x-32,y-29,64,27,'343243');
      for(let a=-24;a<=24;a+=16){
        box(x+a-6,y-20,13,15,'cb9b72');
        box(x+a-5,y-19,11,9,'ffeebb');
        for(let i=-4;i<=4;i+=2)box(x+a+i,y-19,1,11,'865749');
        for(let j=0;j<3;j++)box(x+a-6,y-18+j*4,13,1,'875141');
      }
      for(let a=-32;a<=32;a+=16){
        box(x+a-2,y-29,5,27,'632d3b');
        box(x+a-1,y-26,3,21,'bd5043');
        box(x+a-1,y-24,1,18,'f58056');
        box(x+a-2,y-4,5,2,'9db9b0');
      }
      // railing
      box(x-36,y-8,72,6,'67313d');
      for(let a=-35;a<=35;a+=4)box(x+a,y-7,2,4,'ce5744');
      box(x-36,y-8,72,1,'ef995e');
      box(x-36,y-3,72,1,'b4533a');
      // dancheong
      box(x-36,y-29,73,8,'284550');
      box(x-34,y-24,69,2,'ac4b45');
      for(let a=-35;a<=35;a+=5){
        box(x+a-1,y-28,3,4,'3d967a');
        box(x+a-2,y-26,5,1,'7ac792');
        dot(x+a,y-25,'fae892');dot(x+a,y-23,'f08f5b');
      }
      for(let a of [-39,39]){
        const b=x+a;
        box(b,y-31,1,10,'663544');
        oval(b,y-21,2,3,'862f36');oval(b,y-21,2,2,'ff5944');
        box(b-1,y-22,2,3,'ffae50');dot(b,y-17,'fcb661');
      }
      roof(x,y-31,48,20);
      box(x-8,y-28,16,7,'763549');
      box(x-7,y-28,14,6,'e6ac6b');box(x-6,y-27,12,4,'1f3a42');
      for(let i=-4;i<6;i+=4) {box(x+i,y-26,2,2,'e5cc72');dot(x+i+1,y-27,'fcf1ab')}
    }
    for(let x=330;x<420;x+=49)roof(x,110,30,11);
    pavilion(290,111);
    if(phase==='eclipse'||phase==='twilight') {
      box(271,49,39,9,'4f3246');
      for(let x=274;x<310;x+=6){
        box(x,50,4,7,'d95946');box(x+1,51,2,5,'ffeebb');
      }
      roof(290,45,33,13);
    }
    // Glimpses of the stone fence, near the far bank.
    for(let i=0;i<4;i++) {
      box(275-i*2,112+i*3,29+i*4,3,'616877');
      box(275-i*2,112+i*3,29+i*4,1,'d8d3ae');
    }
    for(let x=0;x<400;x+=9){
      if(x<123||x>325||x>200&&x<247)bush(x,125,rand(11,19),mid);
      else if(x<269||x>307)bush(x,125,rand(3,7),mid);
    }
    // Meadow and trail
    box(0,124,400,110,'b8dc69');
    box(0,124,400,5,'65ac53');box(0,129,400,5,'9bca50');
    box(0,134,400,2,'cae370');
    function grass(x,y,h,c){
      line(x,y,x-1,y-h,c);line(x,y,x+2,y-Math.ceil(h*.6),c);line(x,y,x-3,y-Math.ceil(h*.45),c)
    }
    for(let k=0;k<180;k++) {
      let x=rand(0,W),y=rand(122,133);
      box(x,y,rand(2,14),1,pick(['95c653','77b751','bddd56']));
      if(k%3)grass(x,y-1,rand(2,4),pick(['75b752','95d750','bdda5e']));
    }
    for(let k=0;k<240;k++) {
      let x=rand(0,W),y=rand(133,219);
      box(x,y,rand(3,15),rand(1,2),pick(['b0d553','cde76e','a3d960']));
      if(k%3)grass(x,y-1,rand(1,3),pick(['a5d05a','d6eb7a']));
    }
    function trailBorder(x,bottom){
      return bottom ? 197+5*Math.cos(x*.029+1)+2*Math.sin(x*.08) : 155+4*Math.sin(x*.043)+5*Math.sin(x*.021+2);
    }
    for(let x=0;x<W;x+=4){
      const a=trailBorder(x,false)+rand(-2,2),b=trailBorder(x,true)+rand(-2,2);
      box(x,a-2,4,b-a+6,'d6dd74');box(x,a,4,b-a+2,'e9d778');
      box(x,a+3,4,b-a-5,'f6dc8a');
      for(let j=0;j<4;j++){
        const y=pick([a,b])+rand(-4,5);
        box(x+rand(-2,3),y,rand(2,14),rand(1,2),pick(['e9d778','e9d778','f6dc8a','d6dd74']));
      }
      if(x%8===0){
        grass(x+2,a-4,2,'a6cc52');grass(x+1,b+4,rand(2,4),'98be48');
      }
    }
    for(let k=0;k<145;k++){
      let x=rand(0,W),y=rand(162,194);
      box(x,y,rand(1,8),1,pick(['ffe79e','edcb76','f4d579']));
      if(k%2)box(x-3,y,1,1,'ecc771');
    }
    for(let k=0;k<120;k++){
      const x=pick([rand(0,65),rand(326,400)]);
      const y=rand(134,214);
      if((y>147&&y<205)||x>25&&x<375)continue;
      box(x,y,rand(4,20),rand(2,5),'91c458');
    }

    for(let h=0;h<3;h++){
      let x=50-h*13, y=80+h*4;
      chain('2b7d82',1,x,y,x+11,y-5,x+38,y-6,x+50,y-3);
      for(let j=0;j<5;j++)box(x+rand(3,42),y-rand(0,4),rand(2,13),1,'2b7d82');
    }
    // Gnarled trunks and branches
    function branch(points,thickness){
      for(let i=0;i<points.length-2;i+=2){
        let [x,y,a,b]=points.slice(i,i+4),r1=thickness[i/2],r2=thickness[i/2+1];
        let n=Math.ceil(Math.hypot(a-x,b-y));
        for(let pass=0;pass<2;pass++) for(let j=0;j<=n;j++){
          let t=j/n,u=Math.round(x+(a-x)*t),v=Math.round(y+(b-y)*t),r=r1+(r2-r1)*t;
          if(!pass){oval(u,v,r,r,'473245');continue;}
          if(r>=2)oval(u+r*.19,v-.2,r*.71,r*.68,'693f4f');
          if(r>=3)oval(u+r*.45,v-r*.12,r*.34,r*.45,'985953');
          if(r>=6)line(u+r*.7,v,u+r*.74,v-2,'cf8060')
        }
      }
    }
    branch([380,125,391,78,381,56,387,22,379,1],[10,7,6,4,2]);
    branch([383,66,367,49,343,42,322,27],[5,4,3,1]);
    branch([383,69,388,56,407,44],[4,3,1]);
    branch([391,87,373,81,365,71,353,66],[2,2,1,.5]);
    const pine=['173e4b','1b5b54','2a805d','63ab58'];
    function pineShelf(x,y,r){
      const parts=[];
      for(let k=-4;k<=4;k++){
        const a=x+k*r/4,b=y+Math.abs(k)*1.3+rand(-3,3);
        const w=rand(5,10),h=Math.round(w*.57);
        parts.push([a,b,w,h]);
        oval(a,b,w,h,pine[0]);
        for(let j=0;j<w;j++){
          const dx=rand(-w,w);
          box(a+dx,b+rand(-1,2),2,rand(1,4),pine[0]);
        }
      }
      for(let [a,b,w,h] of parts) {
        oval(a-1,b-1,w-1,h,pine[1]);
        for(let j=0;j<18;j++){
          const dx=rand(-w,w-1),dy=rand(-h,1)+Math.abs(dx)*.17;
          box(a+dx,b+dy,rand(1,3),rand(1,3),pick([pine[0],pine[1]]));
        }
      }
      for(let [a,b,w,h] of parts) {
        oval(a-1,b-h*.6,w*.86,h*.67,pine[2]);
        for(let j=0;j<27;j++){
          const dx=rand(-w,w-1),dy=rand(-h-2,1)+Math.abs(dx)*.13;
          box(a+dx,b+dy,rand(1,2),rand(1,2),dy<-h*.86?pine[3]:dy<0?pine[2]:pine[1]);
        }
      }
    }
    const blossomSeed=seed;
    for(const [x,y,r] of [[365,74,13],[354,69,9],[383,48,19],[345,36,18],[325,28,14],[344,23,17],[361,21,16],[385,12,20],[357,7,23],[397,27,14],[398,55,10],[316,25,9]])pineShelf(x,y,r);
    seed=blossomSeed;
    branch([-11,138,23,100,31,84,30,60,20,35,1,18],[11,16,11,8,6,4]);
    branch([31,87,45,66,77,52,89,35,88,28],[7,7,5,2,1]);
    branch([15,110,40,123,65,133],[12,5,1]);
    branch([28,87,14,79,7,66,-5,55],[6,4,3,1]);
    branch([27,54,47,49,71,31,76,-5],[6,5,3,1]);
    branch([63,59,89,54,101,43,117,39],[3,2,2,1]);
    branch([0,30,33,29,58,10,96,6,136,9],[7,6,5,3,1]);
    branch([30,84,41,90,63,82,78,70],[3,2,1,.5]);
    // Bark ridges and cast shadows under low branches
    poly('523040',0,109,14,101,20,92,29,88,19,104,22,110,14,110,13,114,7,116,4,121,0,121);
    chain('3d2d40',2,7,120,23,104,25,96,30,90);
    chain('b66759',2,12,120,20,114,26,111,29,105,30,99);
    chain('da9062',2,26,115,34,106,35,97,40,93);
    chain('5e3648',1,30,102,36,91,38,87);
    chain('4e3141',2,25,96,26,86,33,73,43,69,50,62);
    chain('683c50',2,24,85,29,76,31,61);
    chain('d18760',1,42,73,46,68,52,66,61,59);
    chain('bf7051',1,35,86,37,81,41,79,45,73);
    chain('603348',2,35,107,33,114,40,121);
    chain('88504e',2,17,109,22,103,22,98);
    chain('d88b5d',1,24,109,27,104,27,100);
    const sakura=['943d68','c74c7c','e76687','f892a4'],rose=['ba4573','ef6490','ff90ac','ffc2c1'],sun=['eb648e','f991ab','ffb5bb','ffe5d5'];
    function blossom(x,y,r,c){
      bush(x,y,r,c);
      for(let i=0;i<r;i++){
        const a=x+rand(-r,r),b=y-r/2+rand(-r/2,r/2);
        box(a,b,2,1,c[3]);
        if(i%2)box(a+1,b-1,1,2,c[3]);
      }
    }
    for(const [x,y,r] of [[4,82,13],[20,63,25],[8,42,26],[48,42,30],[76,43,18],[96,49,15],[5,14,36],[115,17,13],[67,15,30],[55,81,11],[83,71,9]])blossom(x,y,r,sakura);
    for(const [x,y,r] of [[7,73,13],[15,58,21],[32,40,18],[59,43,17],[93,44,18],[14,26,32],[70,20,28],[115,12,17],[81,67,10]])blossom(x,y,r,rose);
    for(const [x,y,r] of [[5,39,14],[24,31,19],[47,14,31],[75,15,15],[102,36,14],[131,7,11],[39,44,8],[7,7,18]])blossom(x,y,r,sun);
    for(let i=0;i<90;i++){
      const a=rand(0,129),b=rand(9,109);
      if(a>53&&b>55&&rnd()>.34)continue;
      box(a,b,rand(1,2),1,pick(['ff9bab','ffe5d7','ffb4b6']));
    }

    // Hanging silk lantern
    function lantern(x,y){
      box(x,y-10,1,11,'53404d');
      box(x-3,y,7,2,'5b3345');
      oval(x,y+7,5,6,'7b3147');
      box(x-4,y+3,9,9,'d6474b');
      box(x-3,y+2,6,10,'ed5d4c');
      box(x-2,y+2,4,10,'ff914e');
      box(x,y+4,2,6,'ffd27e');
      box(x-5,y+2,11,1,'a02e42');
      box(x-5,y+10,11,1,'d83837');
      box(x-4,y+12,9,2,'62374b');
      box(x-2,y+13,5,1,'bc794e');
      box(x,y+14,1,3,'ed6949');
      box(x-1,y+16,3,2,'ffdb75');
      box(x-1,y+18,3,5,'cc3346');box(x,y+18,1,5,'f38553');
    }
    lantern(58,68);
    function rock(x,y,r){
      poly('41565a',x-r,y,x-r*.9,y-r*.6,x-r*.5,y-r,x+r*.3,y-r,x+r*.8,y-r*.66,x+r,y,x+r*.6,y+2,x-r*.5,y+1);
      poly('849789',x-r+1,y-1,x-r*.8,y-r*.55,x-r*.46,y-r+1,x+r*.3,y-r+1,x+r*.5,y-r*.8,x+r*.15,y-r*.2);
      poly('bcc298',x-r+2,y-r*.4,x-r*.52,y-r+1,x+r*.18,y-r+1,x-r*.12,y-r*.75);
      box(x-r*.57,y-r,Math.round(r*.65),1,'cedc89');
    }
    function flower(x,y){
      const petal=pick(['fc8792','fdf8d5','fee584','fff7ed']);
      box(x,y,1,3,'428254');box(x-1,y,3,1,petal);box(x,y-1,1,2,petal);
      dot(x,y,'f49a3e');
    }
    for(const [x,y,r] of [[5,121,23],[45,128,14],[374,122,23],[398,118,28],[364,130,14],[26,132,12]])bush(x,y,r,near);
    for(const [x,y,r] of [[14,132,12],[31,133,6],[69,128,6],[350,133,7],[365,132,3],[392,134,16],[378,136,8]])rock(x,y,r);
    for(let i=0;i<75;i++){
      const a=rand(0,400),b=rand(126,136);
      if(a>68&&a<347&&rnd()>.4)continue;
      flower(a,b);
    }
    for(let i=0;i<56;i++){
      const a=rand(0,117),b=rand(127,214);
      box(a,b,rand(1,3),1,pick(['fdb7b0','ffe5dd','fff0b4']));
    }
    // Foreground edge
    for(let x=0;x<=400;x+=3){
      const y=218-Math.round(14*Math.pow(Math.abs(x-200)/200,5))+rand(-2,3);
      box(x,y,3,36,'7daa4a');
      grass(x,y+1,rand(1,4),'7daa4a');
    }
    for(let i=0;i<=400;i+=9){
      const y=231-Math.round(11*Math.pow(Math.abs(i-200)/200,4))+rand(-4,4);
      bush(i,y,rand(6,13),near);
      grass(i,y-4,rand(2,10),pick(['205758','287355','64913f']));
      if(rnd()<.45)flower(i-3,y-10);
    }
    // The palette is separate from the geometry. A feature's highlights,
    // core and shadow can be edited without redrawing any of the terrain.
    const table=new Map();
    function swap(from,to) {
      const colors=to.split(' ');
      from.split(' ').forEach((v,i)=>table.set(col(v)>>>0,col(colors[i])>>>0));
    }
    const petals='943d68 c74c7c e76687 f892a4 ba4573 ef6490 ff90ac ffc2c1 eb648e f991ab ffb5bb ffe5d5';
    const sky='4bade9 5cbced 6cc8f3 7cd3f3 8dddf5 9de2f6 b0e8f4 c6f0ef dcf5e9 f8f9da';
    const clouds='fffde5 eaf9f4 d3f1fb ffffff fffce6 dff7f8';
    const turf='65ac53 9bca50 cae370 b8dc69 b0d553 cde76e a3d960 a5d05a d6eb7a d6dd74';
    const trail='e9d778 f6dc8a ffe79e edcb76 f4d579 ecc771';
    const lanterns='d6474b ed5d4c ff914e ffd27e ee6949 ffdb75 cc3346 f38553 ffeebb cb9b72';
    if(phase==='pine') {
      swap(petals,'135057 177161 2e9b61 65c966 28734a 4dbb5e 80d564 b2e380 78b937 9cd63d d6f47b eff998');
    }
    if(phase==='wood') {
      swap(petals,'203857 29576a 487876 51b282 32625f 3c9a81 61c480 96d881 4d9971 68bf69 acdd6e d9f898');
      swap(turf,'377c5e 75ba65 9ac767 92c868 84c669 a6d573 72bd65 76b951 b4dc6b bbd576');
      swap(trail,'c5c475 dfcb82 eeda91 c6bc74 dcc476 d3b768');
    }
    if(['rock','autumn','sunset'].includes(phase)) {
      swap(petals,phase==='rock'?'893651 a44f4b d67a46 f2a242 c3552b ef8c31 ffb741 fedd65 f0a645 ffcb64 ffe88c fff4a1':
        '712b4c a3324c ce4741 f4683b b02f40 ee4139 fd6a33 ff9d44 f74831 f98032 ffb63c ffe17d');
      if(phase!=='rock') {
        swap(turf,'ae7f42 d89743 f3c150 e6ac4c e3a041 f2be61 eeac55 d79542 ffcd61 efbd63');
        swap(trail,'f4cb72 f7d68d fde69e edbf66 f3ce74 eac26a');
        swap('1a5252 286850 459352 7db846 28695c 358556 71ad4b afdb5b','612945 8e4043 c95933 ee9331 803947 b3573d e27d32 f3ac3b');
        swap('fdb7b0 ffe5dd fff0b4 ff9bab ffe5d7','ed6a33 ffb931 db6734 ffc339 fe8c29');
      }
    }
    if(phase==='sunset') {
      swap(sky,'9771b2 b482b6 d18eb3 e895a7 f6a29b ffac8d ffb885 ffc581 ffd293 ffe5ab');
      swap('fbce88 fed684 fff8ac f6cbdc','ffb670 ffd480 fffad0 ffe3a2');
      swap('65cbdd cdf8ea 91daee','ffa15c ffffbe ffd56e');
      swap(clouds,'ffedab ffdba2 ffb69c fff4ab fff3b9 ffe5a4');
      swap('79d3de c9f6e8 4ebbcf 98ebea e9ffe4','e5848b ffca8c dd7485 ffa97c ffdf92');
    }
    if(phase==='mist') {
      swap(petals,'644489 9963bc bb88d5 e3bfe6 835bb0 b67bcf d7aee2 e6d3eb ca9dda e0c2e3 ead8f0 f1e7f8');
      swap(sky,'8c8cce 9f9ad3 b4acdd c4b6e2 d1c6e7 d8d5eb dfdfea ecebee efeef4 f2eff3');
    }
    if(night) {
      const blood=phase==='eclipse';
      swap(sky,blood?'381e47 49204e 652453 842850 9e3153 bc4051 dc4952 ea5f50 f77559 f78d58':
        '131b47 1c2559 23316b 304885 3b5793 4364a3 5481bb 6193ce 78a4da b0c6ec');
      swap(clouds,blood?'ff935c b1344f 872449 d23b55 c4374e ab3152':'5985b9 395999 273e79 5068a3 4465ab 617ec2');
      swap('fbce88 fed684 fff8ac f6cbdc',blood?'c2364c f54f41 ff9a59 f9715d':'6a9fc7 bce4ed ffffd9 d6dfed');
      swap('ff5944 ffae50 fcb661','d6383e ffb262 ffe792');
      swap('65cbdd cdf8ea 91daee',blood?'8f3841 db644c b05044':'4b86bc a9dffa 78b6da');
      swap('b7cffb ffffeb','95bbe6 fff6db');
      swap(turf,blood?'252545 3e3054 65496b 614660 59435d 774e6b 644765 51405a 7d526a 78556a':
        '214667 356479 467e84 447582 467183 538987 3f7483 357a80 578d8d 569091');
      swap(trail,blood?'91616b a8757b b88580 93616e a7747a 92606d':'64879b 84a7b4 96b8bd 6a909e 7fa2af 6f929f');
      swap(lanterns,'e63842 fb4339 ffaf56 ffffab ee7949 ffdf7a cb3451 ff8c43 ffa857 ec6445');
      if(blood) swap(petals,'291431 491a39 762142 b43446 501932 a12035 c6383e e7583a 9b2237 c8333c f4473f fc724d');
    }
    function hue(value) {
      if(table.has(value))return table.get(value);
      const r=value&255,g=(value>>>8)&255,b=(value>>>16)&255;
      const l=0.33*r+.42*g+.25*b;
      const px=(x,y,z)=>0xff000000 | Math.min(255,Math.round(x)) | Math.min(255,Math.round(y))<<8 | Math.min(255,Math.round(z))<<16;
      if(phase==='eclipse') return px(.31*r+.18*l+16,.08*g+.17*l+4,.23*b+.11*l+27);
      if(night)return px(.23*r+.12*l+7,.32*g+.14*l+7,.41*b+.19*l+26);
      if(phase==='sunset')return px(.55*r+.43*l+25,.59*g+.12*l+7,.59*b+.18*l+16);
      if(phase==='autumn')return px(.77*r+.26*l+9,.82*g+.14*l,.82*b+.10*l+6);
      if(phase==='mist')return px(.5*r+.27*l+38,.74*g+.08*l+36,.68*b+.15*l+48);
      if(phase==='wood')return px(.76*r,.92*g,.89*b+16);
      return value;
    }
    if(phase!=='spring') {
      for(let n=0;n<pix.length;n++){
        const v=pix[n];
        if(!table.has(v))table.set(v,hue(v));
        pix[n]=table.get(v);
      }
    }
    if(night||phase==='wood') {
      for(let n=0;n<32;n++){
        let x=rand(1,398), y=rand(85,135);
        dot(x,y,phase==='eclipse'?'ffc156':'dcff93');
      }
    }
    cache.set(phase,image);
    ctx.putImageData(image,0,0);
  };
})();
