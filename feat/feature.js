/* 상세 기능·원단 구역 시안 v2 (2026-12-06).
   A v3: 상품 사진에서 뽑은 점으로 옷을 그림. 부위 고르면 확대 + 둘레 상자·선·이름 (도식 방식은 대표님 '별로'로 폐기 12-06).
   B: SPEC 고르면 원단 점구름 무늬가 바뀜(편직 → 매쉬 → 래글런 솔기). 끌면 늘어나고 놓으면 복원.
   ⚠ 원단 무늬는 코드로 만든 임시 모양. 원단 접사 사진이 오면 그 밝기로 높이를 만든다. 늘어난 정도 숫자는 표시하지 않음(신축률로 오해 방지). */
(function(){
  /* ── A v3: 점으로 그린 옷 — 상품 사진(40_3 누끼)에서 뽑은 점. 부위 고르면 그 자리로 확대·주변 흐리게 ── */
  function iA(A){ if(A&&window.KK_DOTS&&!(window.matchMedia&&window.matchMedia('(max-width:768px)').matches)){   /* 12-24: 모바일은 디테일 홀로그램 숨김(c.css) → 그리기도 안 돌림 */(function(){
    var NO=+A.getAttribute('data-no'), spots=JSON.parse(A.getAttribute('data-s')), D=window.KK_DOTS[NO]||[], AR=(window.KK_AR&&window.KK_AR[NO])||1, SX=AR>1?1:AR, SY=AR>1?1/AR:1;
    function side(b){var k=b?NO+'b':NO; if(b&&!window.KK_DOTS[k])k=NO; D=window.KK_DOTS[k]||[]; AR=(window.KK_AR&&window.KK_AR[k])||1; SX=AR>1?1:AR; SY=AR>1?1/AR:1}
    var lis=[].slice.call(A.querySelectorAll('li')), st=A.querySelector('.st'), cur=0;
    var box=A.querySelector('.r'), cv=box.querySelector('canvas'), cx=cv.getContext('2d'), W=0, H=0, dpr=Math.min(window.devicePixelRatio||1,2);
    var cam={z:1,u:.5,v:.5}, goal={z:1,u:.5,v:.5}, mx=0, my=0, t0=performance.now();
    function pick(i){cur=i;lis.forEach(function(x,k){x.classList.toggle('on',k===i);x.querySelector('.pm').textContent=k===i?'–':'+'});
      var sp=spots[i]; var mob=W<560; /* 12-06 v32 폰: 확대 없이 앞면 전체 고정 + 모든 디테일 번호 표시(시각용) */ side(sp.b); goal=mob?{z:1,u:.5,v:.5}:{z:sp.z,u:sp.u,v:sp.v}; st.textContent='Detail '+('0'+(i+1)).slice(-2)+' · '+sp.k}
    lis.forEach(function(li,i){li.onclick=function(){pick(i)}});
    function size(){var r=box.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
    size(); window.addEventListener('resize',size);
    box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5});
    box.addEventListener('pointerleave',function(){mx=0;my=0});
    pick(0);
    function frame(now){
      if(!A.isConnected)return; if(!A.offsetParent){requestAnimationFrame(frame);return}   /* 01-01: 세트에서 상의/하의를 바꿔 볼 때 숨긴 쪽은 그리지 않음 */
      var t=(now-t0)/1000; cx.clearRect(0,0,W,H);
      cam.z+=(goal.z-cam.z)*.07; cam.u+=(goal.u-cam.u)*.07; cam.v+=(goal.v-cam.v)*.07;
      var base=W<560?Math.min(W*0.66/SX, H*0.66/SY):Math.min(W*0.72/SX, H*0.72/SY, Math.min(W,H)*0.78), s=base*cam.z, ox=W*.5-(cam.u-.5)*s*SX, oy=H*.5-(cam.v-.5)*s*SY;
      var sp=spots[cur], R=0.11/Math.sqrt(sp.z), MB=W<560; if(MB){cam.z=1;cam.u=.5;cam.v=.5}
      var yaw=Math.sin(t*.35)*.06+mx*.18, pit=my*.12;
      for(var n=0;n<D.length;n++){
        var u=D[n][0], v=D[n][1], L=D[n][2];
        var z=(0.5-L)*0.06 + 0.02*Math.sin(u*9+t*.8)*Math.cos(v*7+t*.6);   /* 밝기로 살짝 깊이 */
        var X=(u-.5), Y=(v-.5);
        var px=ox+(u-.5)*s*SX + z*yaw*s*4, py=oy+(v-.5)*s*SY + z*pit*s*4;
        if(px<-4||py<-4||px>W+4||py>H+4) continue;
        var du=(u-sp.u)*SX, dv=(v-sp.v)*SY, d=Math.sqrt(du*du+dv*dv), inR=!MB&&d<R;
        var seam=L>.55; /* 흰 봉제선·로고 */
        var isSeam=/Seam|Raglan/.test(sp.k);
        var a=inR?(seam?(isSeam?1:.04):(isSeam?.45:.85)):(seam?.03:(cam.z>1.15?.4:.55));
        var sz=(inR?1.5:1.1)*Math.min(2.2,Math.sqrt(cam.z))*(W<560?1.2:1); if(seam){ /* 흰 봉제선은 빈 칸으로 남겨 선이 보이게 */ }
        cx.fillStyle=seam?'rgba(16,11,24,'+a+')':'rgba(16,11,24,'+(a*.8)+')';
        if(seam&&inR){cx.fillRect(px-sz*.3,py-sz*.3,sz*1.6,sz*1.6)}else cx.fillRect(px,py,sz,sz);
      }
      if(MB){ /* 12-06 v33 폰: 확대 없이 전체 고정. 지금 보이는 면(앞/뒤)의 디테일 모두 상자+번호, 고른 번호는 노랑 칩. 번호 칩은 서로·상자와 안 겹치게 자리 찾기 */
        var back=!!(sp.b&&window.KK_DOTS[NO+'b']); cx.font='500 11px "Clash Grotesk",sans-serif'; cx.textBaseline='middle';
        var vis=[]; for(var q=0;q<spots.length;q++){var p2=spots[q]; var pb=!!(p2.b&&window.KK_DOTS[NO+'b']); if(pb!==back) continue;
          var qx=ox+(p2.u-.5)*s*SX, qy=oy+(p2.v-.5)*s*SY; vis.push({q:q,x:qx,y:qy,r:10})}
        var taken=vis.map(function(o){return [o.x-o.r-2,o.y-o.r-2,o.x+o.r+2,o.y+o.r+2]});
        function hit(a){if(a[0]<2||a[1]<2||a[2]>W-2||a[3]>H-2)return true;for(var k=0;k<taken.length;k++){var b=taken[k];if(a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1])return true}return false}
        vis.forEach(function(o){var on=o.q===cur, nt=('0'+(o.q+1)).slice(-2), cw=cx.measureText(nt).width+12, ch=18, R=o.r, best=null;
          var C=[[R+4,-R-ch/2],[-R-4-cw,-R-ch/2],[R+4,R-ch/2],[-R-4-cw,R-ch/2],[-cw/2,-R-6-ch],[-cw/2,R+6],[R+18,-ch/2],[-R-18-cw,-ch/2],[R+30,-R-ch],[-R-30-cw,-R-ch],[-cw/2,-R-30-ch],[-cw/2,R+30]];
          for(var c=0;c<C.length;c++){var a=[o.x+C[c][0],o.y+C[c][1],o.x+C[c][0]+cw,o.y+C[c][1]+ch]; if(!hit(a)){best=a;break}}
          if(!best) best=[o.x+R+4,o.y-R-ch/2,o.x+R+4+cw,o.y-R+ch/2];
          taken.push([best[0]-2,best[1]-2,best[2]+2,best[3]+2]);
          cx.strokeStyle='rgba(16,11,24,'+(on?1:.75)+')'; cx.lineWidth=on?1.6:1; cx.strokeRect(o.x-R,o.y-R,R*2,R*2);
          var mx2=(best[0]+best[2])/2, my2=(best[1]+best[3])/2, ex=Math.max(o.x-R,Math.min(o.x+R,mx2)), ey=Math.max(o.y-R,Math.min(o.y+R,my2));
          if(Math.abs(mx2-ex)>cw/2+6||Math.abs(my2-ey)>ch/2+6){cx.lineWidth=1;cx.beginPath();cx.moveTo(ex,ey);cx.lineTo(mx2<ex?best[2]:mx2>ex?best[0]:mx2,my2<ey?best[3]:my2>ey?best[1]:my2);cx.stroke()}
          cx.fillStyle=on?'#E9A220':'#100B18'; cx.fillRect(best[0],best[1],cw,ch); cx.fillStyle=on?'#100B18':'#E9A220'; cx.fillText(nt,best[0]+6,my2+.5)});
        if(back){cx.fillStyle='rgba(16,11,24,.55)';cx.font='500 10px "Clash Grotesk",sans-serif';cx.fillText('BACK',16,H-18)}
        requestAnimationFrame(frame); return; }
      /* 표시: 고른 부위 둘레 상자 + 선 + 이름 */
      var bx=ox+(sp.u-.5)*s*SX, by=oy+(sp.v-.5)*s*SY, rr=R*s*.75;
      cx.strokeStyle='rgba(16,11,24,.9)'; cx.lineWidth=1; cx.strokeRect(bx-rr,by-rr,rr*2,rr*2);
      if(/Seam|Raglan/.test(sp.k)){ /* 솔기 방향(목→겨드랑이)으로 지그재그 실땀 — 그림 표시 */
        var dx=-0.55, dy=0.84, L2=rr*0.95, nx=-dy, ny=dx, steps=16; cx.beginPath();
        for(var q2=0;q2<=steps;q2++){var tt=-1+2*q2/steps, w=(q2%2?1:-1)*5; var X2=bx+dx*L2*tt+nx*w, Y2=by+dy*L2*tt+ny*w; q2?cx.lineTo(X2,Y2):cx.moveTo(X2,Y2)}
        cx.lineWidth=1.6; cx.stroke(); cx.beginPath();
        for(var sd=-1;sd<=1;sd+=2){cx.moveTo(bx-dx*L2+nx*8*sd,by-dy*L2+ny*8*sd);cx.lineTo(bx+dx*L2+nx*8*sd,by+dy*L2+ny*8*sd)}
        cx.lineWidth=1; cx.setLineDash([3,3]); cx.stroke(); cx.setLineDash([]); cx.lineWidth=1 }
      var lx=Math.min(W-24, bx+rr+40), ly=Math.max(28,by-rr-18);
      cx.beginPath(); cx.moveTo(bx+rr,by-rr); cx.lineTo(lx-6,ly); cx.stroke();
      cx.font='500 11px "Clash Grotesk",sans-serif'; cx.textBaseline='middle';
      var txt=sp.k.toUpperCase(), tw=cx.measureText(txt).width; if(lx+tw+16>W-16){lx=W-32-tw}
      /* 12-06 노랑 포인트: 이름표를 남색 칩 + 노랑 글자로 */
      cx.fillStyle='#100B18'; cx.fillRect(lx-6,ly-10,tw+18,20);
      cx.fillStyle='#E9A220'; cx.fillText(txt,lx+3,ly+.5);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })()}}
  window.KK_FA=iA; iA(document.querySelector('.ft-a'));   /* 01-01: 세트 화면이 하의 디테일에도 같은 그림을 쓰게 */
  var B=document.querySelector('.ft-b'); if(!B)return;
  var lis=[].slice.call(B.querySelectorAll('li')), st=B.querySelector('.st'), mode=0;
  var selFx=''; function pick(i){mode=+lis[i].getAttribute('data-m');selFx=lis[i].getAttribute('data-fx')||'';lis.forEach(function(x,k){x.classList.toggle('on',k===i);x.querySelector('.pm').textContent=k===i?'–':'+'});
    st.textContent=lis[i].querySelector('.n').textContent+' · '+lis[i].getAttribute('data-k')}
  lis.forEach(function(li,i){li.onclick=function(){pick(i)}});
  var box=B.querySelector('.r'), cv=box.querySelector('canvas'), cx=cv.getContext('2d');
  var NX=170, NY=100, pts=[], W=0, H=0, dpr=Math.min(window.devicePixelRatio||1,2);
  /* 12-06 원단별 기본 무늬(FP.p) + 늘어나는 정도(FP.g, 혼용률 탄성사 비율로 정한 상대값 — 신축률 아님) */
  var FP={p:'creora',g:1}; try{FP=JSON.parse(B.getAttribute('data-f'))||FP}catch(_){}
  function hsh(i,j){var x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
  function base(u,v,L){
    if(FP.p==='twolayer'){ if(L===1) return Math.abs(Math.sin(u*Math.PI*46))*(0.55+0.45*Math.cos(v*Math.PI*80+(Math.floor(u*46)%2)*Math.PI));
      var wi=Math.floor(u*56), wj=Math.floor(v*34); return ((wi+wj)%2)?.45:.15 }
    switch(FP.p){
      case 'tencel': /* 부드러운 저지: 낮고 고른 골 + 살짝 결 */ return Math.abs(Math.sin(u*Math.PI*44))*.35+.12*Math.sin(v*Math.PI*9+u*3);
      case 'cwaffle': var wa=Math.abs(Math.sin(u*Math.PI*30)), wb=Math.abs(Math.sin(v*Math.PI*19)); return Math.min(wa,wb)*1.3;
      case 'airwaffle': /* 큰 칸이 둥글게 부푼 에어폼 와플 */ var a1=Math.sin(u*Math.PI*14), b1=Math.sin(v*Math.PI*9); return Math.pow(Math.abs(a1*b1),.45)*1.6;
      case 'airhole': /* 네모 구멍 자카드 */ var qa=(u*26)%1-.5, qb=(v*16)%1-.5; return (Math.abs(qa)<.2&&Math.abs(qb)<.2)?-0.6:.35+Math.abs(Math.sin(u*Math.PI*52))*.35;
      case 'fleece': /* 쭈리: 도톰한 고리가 불규칙하게 */ var fi=Math.floor(u*70), fj=Math.floor(v*42); return .25+hsh(fi,fj)*.9;
      case 'woven': /* 평직: 날실·씨실이 번갈아 위아래 */ var wi=Math.floor(u*56), wj=Math.floor(v*34), on=(wi+wj)%2; return on?.55+.3*Math.sin(((u*56)%1)*Math.PI):.15+.3*Math.sin(((v*34)%1)*Math.PI);
      case 'nylon': /* 촘촘한 나일론 평직: 낮고 납작 */ var ni=Math.floor(u*60), nj=Math.floor(v*36); return ((ni+nj)%2)?.3:.1;
      case 'hairmesh': /* 둥근 매쉬 구멍 */ var ha=(u*22)%1-.5, hb=(v*14)%1-.5; return Math.sqrt(ha*ha+hb*hb)<.3?-0.6:.5;
      case 'rib': /* 1x1 골지: 굵은 세로 골 */ return Math.pow(Math.abs(Math.sin(u*Math.PI*30)),.6)*1.1;
      default: /* 크레오라 컴프레션: 촘촘한 세로 골 + 고리 */ return Math.abs(Math.sin(u*Math.PI*46))*(0.55+0.45*Math.cos(v*Math.PI*80+(Math.floor(u*46)%2)*Math.PI));
    }
  }
  function pat(m,u,v,L){
    if(m===1&&(FP.p==='creora')){ /* 12-06 컴프레션 매쉬 패널: 왼쪽은 크레오라 원단, 가운데 봉제선, 오른쪽은 촘촘한 벌집 매쉬 */
      if(u<.47) return base(u,v); if(u<.53) return .12;
      var row=Math.floor(v*30), hu=(u*40+(row%2)*.5)%1-.5, hv=(v*30)%1-.5; return Math.sqrt(hu*hu+hv*hv)<.24?-0.6:.45 }
    if(m===1){ /* 매쉬 패널: 구멍 격자 */ var a=(u*46)%1-.5, b=(v*30)%1-.5, r=Math.sqrt(a*a*1.2+b*b); return r<.28?-0.6:Math.abs(Math.sin(u*Math.PI*46))*.6 }
    if(m===3){ return FP.p==='airwaffle'||FP.p==='cwaffle'?base(u,v):Math.min(Math.abs(Math.sin(u*Math.PI*28)),Math.abs(Math.sin(v*Math.PI*17)))*1.3 }
    if(m===2){ /* 무시접: 솔기 띠는 낮고 평평, 바깥은 그 원단 무늬 */ var d=Math.abs((u-.3)-v*0.5); return d<.085?0.15:base(u,v,L)*.8 }
    if(m===4||m===5) return base(u,v,L);
    return base(u,v,L);
  }
  /* 실땀: 솔기 띠 안에서 지그재그 실 + 양쪽 바늘땀 줄 (오드람프 모양을 단순화한 그림) */
  function thr(m,u,v){ if(m!==2) return 0; var c=((u-.3)-v*0.5)/0.085; if(Math.abs(c)>1) return 0;
    var s=v*11, tri=2*Math.abs(s-Math.floor(s)-.5)*2-1; return (Math.abs(c-tri*0.7)<0.13||(Math.abs(Math.abs(c)-0.93)<0.07&&(v*60%1)<.6))?1:0 }
  var NL=FP.p==='twolayer'?2:1; for(var L0=0;L0<NL;L0++)for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){var u=i/(NX-1),v=j/(NY-1);pts.push({u:u,v:v,L:L0,k:base(u,v,L0),th:0,dx:0,dy:0,vx:0,vy:0})}
  pick(0);
  function size(){var r=box.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
  size(); window.addEventListener('resize',size);
  var drag=null, t0=performance.now(), proj=[];
  function local(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  function nearest(x,y){var b=-1,bd=1e9;for(var n=0;n<proj.length;n+=2){var dx=proj[n]-x,dy=proj[n+1]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;b=n/2}}return b}
  box.addEventListener('pointerdown',function(e){var p=local(e),k=nearest(p.x,p.y);if(k<0)return;drag={x0:p.x,y0:p.y,x:p.x,y:p.y,u:pts[k].u,v:pts[k].v};try{box.setPointerCapture(e.pointerId)}catch(_){}});
  box.addEventListener('pointermove',function(e){if(!drag)return;var p=local(e);drag.x=p.x;drag.y=p.y});
  function up(){drag=null} box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
  /* 12-06 은은한 효과: cool = 얼음 결정이 나타났다 사라짐 / air = 바람이 원단을 통과하는 흐름. 고른 SPEC이 그 효과면 진해짐 */
  var FXL=FP.fx||[], inten={cool:0,air:0}, ice=[], wind=[];
  function rnd(a,b){return a+Math.random()*(b-a)}
  for(var c0=0;c0<8;c0++) ice.push({x:rnd(.1,.9),y:rnd(.12,.85),r:rnd(12,26),p:rnd(0,6.28),T:rnd(4,7),rot:rnd(0,1)});
  for(var w0=0;w0<16;w0++) wind.push({y:rnd(.25,1.0),x:rnd(-.3,1.1),sp:rnd(.10,.2),a:rnd(6,16),ph:rnd(0,6.28)});
  function flake(x,y,r,rot,a){cx.save();cx.translate(x,y);cx.rotate(rot);cx.strokeStyle='rgba(16,11,24,'+a+')';cx.lineWidth=1;cx.beginPath();
    for(var k=0;k<6;k++){var an=k*Math.PI/3,ex=Math.cos(an)*r,ey=Math.sin(an)*r;cx.moveTo(0,0);cx.lineTo(ex,ey);
      var bx=Math.cos(an)*r*.55,by=Math.sin(an)*r*.55,b1=an+.6,b2=an-.6;cx.moveTo(bx,by);cx.lineTo(bx+Math.cos(b1)*r*.3,by+Math.sin(b1)*r*.3);cx.moveTo(bx,by);cx.lineTo(bx+Math.cos(b2)*r*.3,by+Math.sin(b2)*r*.3)}
    cx.stroke();cx.restore()}
  var lastT=0;
  function fx(t){var dt=Math.min(.05,t-lastT); lastT=t;
    ['cool','air'].forEach(function(k){var goal=FXL.indexOf(k)<0?0:(selFx===k?1:.55); inten[k]+=(goal-inten[k])*.04});
    if(inten.cool>.01){ ice.forEach(function(c){var ph=(t/c.T*6.283+c.p), f=Math.sin(ph); if(f<-.98&&!c.moved){c.x=rnd(.1,.9);c.y=rnd(.12,.85);c.moved=1} if(f>0)c.moved=0;
      var a=Math.pow(Math.max(0,f),2)*.7*inten.cool; if(a<.01)return; flake(c.x*W,c.y*H,c.r*(.85+.15*f),c.rot+t*.05,a);
      cx.fillStyle='rgba(16,11,24,'+a*.8+')'; cx.fillRect(c.x*W+c.r*1.3,c.y*H-c.r*.9,1.5,1.5); cx.fillRect(c.x*W-c.r*1.1,c.y*H+c.r*1.2,1.5,1.5)}) }
    if(inten.air>.01){ cx.lineWidth=1.2; wind.forEach(function(w){w.x+=w.sp*dt; if(w.x>1.25){w.x=-.35;w.y=rnd(.25,1.0)}
      var N=26, len=.32; for(var q=0;q<N;q++){var x0=w.x-len*q/N, x1=w.x-len*(q+1)/N; if(x1<0||x0>1)continue;
        var yy=function(x){return (w.y-x*.45)*H+Math.sin(x*9+w.ph+t*1.4)*w.a};
        var edge=Math.min(1,Math.min(w.x,1.2-w.x)*4), a=(1-q/N)*.5*inten.air*Math.max(0,edge);
        cx.strokeStyle='rgba(16,11,24,'+a+')'; cx.beginPath(); cx.moveTo(x0*W,yy(x0)); cx.lineTo(x1*W,yy(x1)); cx.stroke()} }) }
  }
  function frame(now){
    var t=(now-t0)/1000; cx.clearRect(0,0,W,H);
    var s=Math.min(W/(W<600?2.15:1.75),H/1.2), ox=W*0.5, oy=H*0.5, tilt=0.98, yaw=-0.5, cy=Math.cos(yaw), sy=Math.sin(yaw), ct=Math.cos(tilt), sn=Math.sin(tilt);
    var gx=0, gy=0; if(drag){gx=(drag.x-drag.x0)/s; gy=(drag.y-drag.y0)/s}
    proj.length=0;
    for(var n=0;n<pts.length;n++){
      var q=pts[n]; q.k+=(pat(mode,q.u,q.v,q.L)-q.k)*0.08; q.th+=(thr(mode,q.u,q.v)-q.th)*0.1;
      var tx=0, ty=0;
      if(drag){var du=q.u-drag.u, dv=q.v-drag.v, w=Math.exp(-(du*du+dv*dv)/0.05); var gg=FP.p==='twolayer'?(q.L===1?1.3:.2)*FP.g:FP.g, M=.5*Math.pow(gg,1.5)+.002; /* 12-06 v33: 원단별 최대로 늘어나는 양 한도(짐색 거의 0 ~ 타이즈 최대) */ tx=M*Math.tanh(gx*w*1.3*gg/M); ty=M*Math.tanh(gy*w*1.3*gg/M)}
      q.vx+=(tx-q.dx)*0.12; q.vy+=(ty-q.dy)*0.12; q.vx*=0.78; q.vy*=0.78; q.dx+=q.vx; q.dy+=q.vy;
      var str=Math.sqrt(q.dx*q.dx+q.dy*q.dy);
      var X=(q.u-0.5)*1.55+q.dx, Y=(q.v-0.5)*0.95+q.dy;
      var Z=0.11*Math.sin(q.u*4+t*0.55)*Math.cos(q.v*3+t*0.35) + q.k*0.024/(1+str*6);
      var la=1; if(FP.p==='twolayer'){ if(q.L===1){Z-=0.16; la=mode===5?1:(mode===4?.18:.45)} else {Z+=0.04; la=mode===5?.1:(mode===4?1:.75)} }
      var x1=X*cy-Y*sy, y1=X*sy+Y*cy, y2=y1*ct-Z*sn, z2=y1*sn+Z*ct, f=2.6/(2.6+z2);
      var px=ox+x1*s*f, py=oy+y2*s*f; proj.push(px,py);
      if(q.k<-0.3) continue; /* 매쉬 구멍은 비움 */
      var hot=Math.min(1,str*6), a=0.18+Math.max(0,q.k)*0.55+hot*0.3, sz=(1.1+hot*0.9)*f;
      if(q.th>.3){a=.35+q.th*.65; sz=(1.1+q.th*1.5)*f}
      cx.fillStyle='rgba(16,11,24,'+Math.min(1,a)*la+')'; cx.fillRect(px,py,sz,sz);
    }
    fx(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
