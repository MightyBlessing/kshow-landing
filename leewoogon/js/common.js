(function(){
  const E = window.EVENT;
  const TBD = '<span class="tbd">추후 공개</span>';
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
  const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const won = n=>n.toLocaleString('ko-KR')+'원';
  const v = x=> (x==null||x==='') ? TBD : esc(x);
  const get = (o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);

  function fmtDT(iso){
    if(!iso) return null;
    const d=new Date(iso), w='일월화수목금토'[d.getDay()];
    const p=n=>String(n).padStart(2,'0');
    return `${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())} (${w}) ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function saleStatus(){
    const s=E.sale; if(s.override) return s.override;
    if(!E.payment.eventusUrl) return 'before';   // 이벤터스 주소가 없으면 예매 버튼을 열지 않는다
    const n=Date.now();
    if(s.opensAt && n<new Date(s.opensAt)) return 'before';
    if(s.closesAt && n>new Date(s.closesAt)) return 'closed';
    if(E.tickets.every(t=>t.stock<=0)) return 'sold_out';
    return s.opensAt ? 'on_sale' : 'before';
  }
  const STATUS_TXT={before:'티켓 오픈 예정',on_sale:'예매하기',sold_out:'매진',closed:'판매 종료'};
  function priceText(){
    const p=E.tickets.map(t=>t.price), lo=Math.min(...p);
    return won(lo)+(E.priceNote?` (${E.priceNote})`:'');
  }
  const openText = ()=> E.sale.openLabel || fmtDT(E.sale.opensAt);   // 적어 둔 문구가 먼저

  // 바인딩: data-bind="venue.name" (비어있으면 '추후 공개')
  // 예매 버튼은 이벤터스로 바로 간다. 페이지를 열어 둔 채 오픈·마감 시각이 지나도 바뀌게
  // 1초마다 상태를 보고, 달라졌을 때만 고친다.
  const SHORT_TXT={before:'오픈 예정',on_sale:'예매하기',sold_out:'SOLD OUT',closed:'CLOSED'};
  let shown;
  function cta(){
    const st=saleStatus(), open=st==='on_sale';
    if(st===shown) return;
    shown=st;
    $$('[data-cta],[data-cta-short]').forEach(el=>{
      const short='ctaShort' in el.dataset;
      el.textContent=(short?SHORT_TXT:STATUS_TXT)[st];
      el.classList.toggle('off',!open);
      if(open){
        el.href=E.payment.eventusUrl;el.target='_blank';el.rel='noopener';
        el.removeAttribute('aria-disabled');el.removeAttribute('title');
      }else{
        ['href','target','rel'].forEach(a=>el.removeAttribute(a));
        el.setAttribute('aria-disabled','true');
        if(short) el.title=STATUS_TXT[st];
      }
    });
  }

  // 조회수와 예매 클릭 수. 같은 주소의 크쇼 홈페이지 서버가 받아 센다.
  // 탭마다 새로 뽑은 번호만 보내고(누구인지 모른다), 세지 못해도 페이지와 예매 버튼은 그대로 돈다.
  // 새 공연 폴더를 만들면 서버 담당이 홈페이지 쪽 목록에 폴더 이름을 더해야 세어진다.
  const tab=(k,val)=>{try{if(val)sessionStorage.setItem(k,val);return sessionStorage.getItem(k)}catch(e){return val}};   // 저장소가 막힌 인앱 브라우저에서는 방금 준 값만
  let visit;
  function count(event,placement){
    try{
      const off=tab('kshow-analytics-off',/[?&]analytics=off\b/.test(location.search)&&'true');   // 우리끼리 볼 때는 주소 끝에 ?analytics=off
      if(off||location.hostname!=='kshow.live-text.app'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl) return;
      visit=visit||tab('kshow-show-visit')||tab('kshow-show-visit',crypto.randomUUID());
      const w=innerWidth, path=location.pathname;
      fetch('/api/analytics',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({
        event,sessionId:visit,timestamp:new Date().toISOString(),deviceType:w<768?'mobile':w<1024?'tablet':'desktop',
        properties:{show:path.split('/')[1],page:/qna/.test(path)?'qna':'detail',placement}
      })}).catch(()=>{});
    }catch(e){}
  }
  function bind(){
    $$('[data-bind]').forEach(el=>{
      const k=el.dataset.bind; let val;
      if(k==='$price') val=priceText();
      else if(k==='$price1') val=won(Math.min(...E.tickets.map(t=>t.price)));
      else if(k==='$open') val=openText();
      else if(k==='$dateTime') val=[E.date.label,E.time.label].filter(Boolean).join(' · ');
      else val=get(E,k);
      el.innerHTML=v(val);
    });
  }

  // 목업 저장소 (실서비스에서는 서버 DB — 브라우저 저장소에 개인정보 저장 금지)
  const KEY='kshow_test_orders';
  let mem=[];   // 저장소가 막힌 환경(인앱/샌드박스) 대비 메모리 폴백
  const Store={
    all(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return mem}},
    save(o){const a=Store.all().filter(x=>x.no!==o.no);a.push(o);mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}},
    find(no){return Store.all().find(x=>x.no===no)}
  };
  const isIAB = /Instagram|FBAN|FBAV|KAKAOTALK|NAVER\(inapp/i.test(navigator.userAgent);

  // 본문 문구: 이메일 주소는 메일 링크로
  const T = t=>esc(t).replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,m=>`<a class="link" href="mailto:${m}">${m}</a>`);
  function footer(){
    $('#logos').innerHTML=[E.brand,...E.partners].map(p=>p.logo?`<a href="${esc(p.url||'#')}" target="_blank" rel="noopener" aria-label="${esc(p.name)}"><img class="flogo" src="${esc(p.logo)}" alt="${esc(p.name)}"></a>`:p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a>`:`<span>${esc(p.name)}</span>`).join('')+(E.instagram?`<a href="${esc(E.instagram)}" target="_blank" rel="noopener" style="font-weight:500">INSTAGRAM</a>`:'');
    $('#flinks').innerHTML=[[E.legal.terms,'이용약관'],[E.legal.privacy,'<b>개인정보처리방침</b>'],[E.legal.refund,'취소 및 환불 정책']].filter(([u])=>u).map(([u,t])=>`<a href="${u}">${t}</a>`).join('');
    const b=E.business,q=b.contact;
    $('#biz').innerHTML=`${esc(b.company)} · 대표 ${esc(b.ceo)} · 사업자등록번호 ${esc(b.regNo)}${b.ecommerceNo?' · 통신판매업 '+esc(b.ecommerceNo):''}<br>${esc(b.address)}${b.phone?' · 전화 '+esc(b.phone):''}<br>고객문의 ${esc(q.email)}<br>© ${esc(E.brand.name)}. 기획·제작 ${esc(E.producer)} · 소속사 ${esc(E.agency)}`;
  }

  window.K={E,$,$$,esc,won,v,fmtDT,saleStatus,STATUS_TXT,bind,Store,isIAB,priceText,TBD,T,footer};
  document.addEventListener('DOMContentLoaded',()=>{bind();cta();setInterval(cta,1000);count('show_viewed')});
  // 예매가 열려 있을 때만 버튼에 href가 있다. 닫힌 버튼을 누른 건 세지 않는다
  document.addEventListener('click',e=>{const a=e.target.closest('[data-cta][href],[data-cta-short][href]');if(a)count('show_ticket_clicked',a.dataset.cta||a.dataset.ctaShort)});
})();
