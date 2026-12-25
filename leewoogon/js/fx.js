/* 메인 배경 효과: 고정된 별 + 천천히 떠다니는 반딧불. 데이터: EVENT.effects */
(function(){
  const E=window.EVENT, cfg=E.effects||{}; if(cfg.stars===false&&cfg.fireflies===false)return;
  const cv=document.getElementById('fx'); if(!cv)return;
  const hero=cv.parentElement, ctx=cv.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lite=/Instagram|FBAN|FBAV/i.test(navigator.userAgent);   // 인앱 브라우저는 가볍게
  let W=0,H=0,dpr=1,stars,flies,glow,raf=0,last=0,running=false;
  const rnd=(a,b)=>a+Math.random()*(b-a);

  // 부드러운 빛 스프라이트: 작고 밝은 중심 + 넓고 옅은 후광 (노란 기운의 연두빛)
  function makeGlow(){const s=96,g=document.createElement('canvas');g.width=g.height=s;const c=g.getContext('2d');
    const r=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
    r.addColorStop(0,'rgba(245,255,200,1)');r.addColorStop(.11,'rgba(225,255,150,.9)');
    r.addColorStop(.25,'rgba(190,240,90,.36)');r.addColorStop(.55,'rgba(160,220,70,.07)');r.addColorStop(1,'rgba(150,210,60,0)');
    c.fillStyle=r;c.fillRect(0,0,s,s);return g}
  function newFly(first){
    const z=Math.random();                          // 0=멀리, 1=가까이
    return {x:rnd(0,W),y:first?rnd(H*.25,H):rnd(H*.5,H+10),z,
      r:11+z*23, spd:.012+z*.03,                     // px/ms: 아주 느림 (먼 것일수록 더 느림)
      th:rnd(-Math.PI,Math.PI),turn:0,pause:0,
      cyc:rnd(2600,6500),t:rnd(0,9000),dur:rnd(1600,2800),peak:.75+z*.25}
  }
  function layout(){
    dpr=Math.min(devicePixelRatio||1,lite?1:2);W=hero.clientWidth;H=hero.clientHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const area=W*H/1e4;
    stars=document.createElement('canvas');stars.width=cv.width;stars.height=cv.height;
    if(cfg.stars!==false){const s=stars.getContext('2d');s.scale(dpr,dpr);
      const n=Math.round(Math.min(lite?150:280,area*2.3));
      for(let i=0;i<n;i++){const big=Math.random()<.08;   // 8%는 조금 크고 밝은 별
        s.globalAlpha=big?rnd(.8,1):rnd(.3,.85);s.fillStyle='#fff';s.beginPath();
        s.arc(rnd(0,W),rnd(0,H*.92),big?rnd(2,2.8):rnd(.8,1.8),0,7);s.fill();}}
    const m=cfg.fireflies===false?0:Math.round(Math.min(lite?9:18,Math.max(8,area*.12)));
    flies=Array.from({length:m},()=>newFly(true));
  }
  // 한 번 은은하게 빛나고 오래 쉬는 패턴 (부드러운 상승·하강)
  function glowAt(f){
    const u=f.t%f.cyc; if(u>f.dur) return .3;
    const k=Math.sin(Math.PI*u/f.dur); return .3+.7*k*k*(0.85+0.15*Math.sin(u/90));
  }
  function draw(t,dt){
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(stars,0,0,W,H);
    for(const f of flies){
      if(!reduce){
        f.t+=dt;
        if(f.pause>0){f.pause-=dt}                          // 가끔 멈칫
        else{
          f.turn+=(Math.random()-.5)*.0006*dt;              // 방향이 천천히 흔들리는 랜덤 워크
          f.turn*=.985; f.th+=f.turn*dt*.05;
          f.th+=(-Math.PI/2-f.th)*0.00002*dt*(f.y>H*.7?1:0);// 아래쪽에선 살짝 위로 (약하게)
          const sp=f.spd*(0.6+0.4*Math.sin(f.t/1700+f.r));
          f.x+=Math.cos(f.th)*sp*dt; f.y+=Math.sin(f.th)*sp*dt*.8;
          if(Math.random()<.0004*dt)f.pause=rnd(300,1200);
        }
        if(f.x<-40||f.x>W+40||f.y<-40||f.y>H+40)Object.assign(f,newFly(false),{x:rnd(0,W),y:rnd(H*.55,H)});
      }
      const edge=Math.min(1,Math.min(f.x,W-f.x,f.y,H-f.y)/60);      // 가장자리에서 부드럽게 사라짐
      const a=glowAt(f)*f.peak*Math.max(0,edge);
      if(a<.01)continue;
      ctx.globalAlpha=Math.min(1,a);
      ctx.drawImage(glow,f.x-f.r,f.y-f.r,f.r*2,f.r*2);
    }
    ctx.globalAlpha=1;
  }
  function loop(now){raf=requestAnimationFrame(loop);const dt=now-last;if(dt<33)return;last=now;draw(now,Math.min(dt,100));}
  function start(){if(running||reduce)return;running=true;last=performance.now();raf=requestAnimationFrame(loop)}
  function stop(){running=false;cancelAnimationFrame(raf)}

  glow=makeGlow();layout();draw(performance.now(),16);
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{layout();draw(performance.now(),16)},150)});
  if(reduce)return;                                      // 동작 줄이기: 정지 프레임만
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>e.isIntersecting?start():stop()).observe(hero);else start();
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
})();
