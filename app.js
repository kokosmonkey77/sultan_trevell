(() => {
  'use strict';
  const d=window.SULTAN_CATALOG, art=window.TravelArt, $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>Number(n).toLocaleString('ru-RU')+' $';
  const distinct=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,'ru'));
  const tone=s=>['sea','sand','lavender','sage'][Array.from(String(s)).reduce((n,c)=>n+c.codePointAt(0),0)%4];
  const wa=m=>'https://wa.me/'+String(d.whatsapp).replace(/\D/g,'')+'?text='+encodeURIComponent(m);
  const order=(m,label='Заказать')=>'<a class="btn btn-primary" target="_blank" rel="noopener noreferrer" href="'+esc(wa(m))+'">'+esc(label)+' '+art.icon('arrow')+'</a>';
  const key=t=>JSON.stringify([t.c,t.p,t.h,t.from,t.date,t.n,t.room,t.meal,t.usd,t.who]);
  let saved=new Set(),onlySaved=false,limit=12,theme='light';
  try { saved=new Set(JSON.parse(localStorage.getItem('sultan-saved')||'[]')); } catch(_) {}
  try { theme=localStorage.getItem('sultan-design-theme')||'light'; } catch(_) {}
  const countries=distinct(d.tours.map(t=>t.c));
  function options(el,values,label) {
    const old=el.value;
    el.innerHTML='<option value="">'+esc(label)+'</option>'+values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
    if(values.includes(old)) el.value=old;
  }
  function places() {
    options($('place'),distinct(d.tours.filter(t=>!$('country').value||t.c===$('country').value).map(t=>t.p)),'Все курорты');
  }
  function chips() {
    $('countries').innerHTML=['',...countries].map(c=>'<button type="button" class="country-chip" data-tone="'+tone(c)+'" data-country="'+esc(c)+'" aria-pressed="'+($('country').value===c)+'"><span class="code">'+(c?art.code(c):'ALL')+'</span>'+esc(c||'Все направления')+'</button>').join('');
  }
  const meta=(i,s)=>'<div class="meta-line">'+art.icon(i)+'<span>'+esc(s)+'</span></div>';
  const routeHead=(country,place,cruise=false)=>'<div class="route-head"><span class="route-code">'+
    (cruise?art.icon('ship'):esc(art.code(country)))+'</span><div><span class="route-country">'+esc(country)+'</span><b>'+esc(place)+'</b></div></div>';
  function message(t) {
    return 'Здравствуйте! Хочу узнать подробности о туре: '+t.c+', '+t.p+', отель '+t.h+
      '. Вылет из '+t.from+', '+t.date+', ночей: '+t.n+'. Номер: '+t.room+', питание: '+t.meal+
      '. Цена: '+t.usd+' $ за '+(t.who||'2 взрослых')+'.';
  }
  function card(t,i) {
    const active=saved.has(key(t));
    return '<article class="card card-tour" data-tone="'+tone(t.c)+'"><div class="card-top">'+routeHead(t.c,t.p)+
      '<button type="button" class="icon-button save" data-save="'+i+'" aria-label="В избранное" aria-pressed="'+active+'">'+art.icon('heart')+'</button></div>'+
      '<div class="card-body"><div class="card-heading"><h3>'+esc(t.h)+'</h3>'+(t.s?'<span class="stars">'+esc(t.s)+' ★</span>':'')+'</div>'+
      '<div class="card-meta">'+meta('plane','Вылет из '+t.from)+'<div class="meta-line">'+art.icon('calendar')+'<span>'+esc(t.date)+' · '+esc(t.n)+' ночей</span></div>'+meta('bed',t.room+' · '+t.meal)+'</div>'+
      '<div class="price">'+money(t.usd)+'</div><p class="price-note">За '+esc(t.who||'2 взрослых')+'</p>'+
      '<div class="card-actions"><button type="button" class="btn btn-outline" data-detail="'+i+'">Подробнее</button>'+order(message(t))+'</div></div></article>';
  }
  function dateValue(s) {
    const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s||'');
    return m?Number(m[3]+m[2]+m[1]):Number.MAX_SAFE_INTEGER;
  }
  function updateSaved() {
    $('fav-count').textContent=saved.size;$('fav-count').hidden=!saved.size;
    $('favorites').setAttribute('aria-pressed',String(onlySaved));
    $('fav-filter').classList.toggle('active',onlySaved);
    $('fav-filter').textContent=onlySaved?'Показать все туры':'Только избранное';
  }
  function render() {
    const q=$('search').value.trim().toLocaleLowerCase('ru');
    const items=d.tours.map((t,i)=>({t,i})).filter(({t})=>
      (!$('country').value||t.c===$('country').value)&&(!$('place').value||t.p===$('place').value)&&
      (!$('city').value||t.from===$('city').value)&&(!onlySaved||saved.has(key(t)))&&
      (!q||[t.c,t.p,t.h,t.from].join(' ').toLocaleLowerCase('ru').includes(q)));
    const sort=$('sort').value;
    items.sort((a,b)=>sort==='date'?dateValue(a.t.date)-dateValue(b.t.date):(Number(a.t.usd)-Number(b.t.usd))*(sort==='desc'?-1:1));
    $('count').textContent='Найдено туров — '+items.length+' · Показано — '+Math.min(limit,items.length);
    $('tours').innerHTML=items.slice(0,limit).map(({t,i})=>card(t,i)).join('')||
      '<p class="empty">'+(onlySaved?'В избранном нет подходящих туров.':'По выбранным условиям туров нет. Измените фильтры.')+'</p>';
    $('more').hidden=items.length<=limit;
    chips();updateSaved();
  }
  function cruiseCards() {
    $('cruise-list').innerHTML=d.cruises.map(c=>
      '<article class="card card-cruise" data-tone="sea"><div class="card-top">'+routeHead('Порт отправления',c.start,true)+'</div><div class="card-body"><h3>'+esc(c.t)+'</h3>'+
      '<div class="card-meta">'+meta('calendar',c.date)+'</div><p class="price-note">Тарифы за двоих</p>'+
      (c.prices||[]).map(p=>'<div class="tariff"><span>'+esc(p[0])+'<br><b>'+money(p[1])+'</b></span>'+
        order('Здравствуйте! Интересует круиз «'+c.t+'», '+c.date+'. Тариф: '+p[0]+', '+p[1]+' $ за двоих.')+'</div>').join('')+
      (c.fee?'<p class="price-note">Дополнительный сбор — '+money(c.fee)+' за двоих</p>':'')+
      '<details><summary>Маршрут и что входит</summary><p>'+esc(c.route)+'</p><p>'+esc(c.inc||'Уточните у менеджера.')+'</p></details></div></article>'
    ).join('')||'<p class="empty">Круизов пока нет.</p>';
  }
  function details(i) {
    const t=d.tours[i];if(!t)return;
    const rows=[['Направление',t.c+' · '+t.p],['Вылет',t.from],['Дата',t.date],['Ночей',t.n],['Номер',t.room],['Питание',t.meal],['Для кого',t.who||'2 взрослых']];
    $('detail-content').innerHTML='<h2 id="detail-title">'+esc(t.h)+'</h2>'+routeHead(t.c,t.p)+
      '<div class="detail-grid">'+rows.map(([k,v])=>'<div class="detail-row"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>'+
      '<div class="price">'+money(t.usd)+'</div>'+order(message(t),'Написать в WhatsApp');
    $('details').showModal();
  }
  function toggleSaved(i) {
    const k=key(d.tours[i]);saved.has(k)?saved.delete(k):saved.add(k);
    try { localStorage.setItem('sultan-saved',JSON.stringify([...saved])); } catch(_) {}
    render();
  }
  function showFavorites() {onlySaved=!onlySaved;limit=12;render();$('catalog').scrollIntoView({behavior:'smooth'});}
  options($('country'),countries,'Все страны');
  options($('city'),distinct(d.tours.map(t=>t.from)),'Все города');places();
  $('hero-stats').innerHTML=[[countries.length,'стран'],[d.tours.length,'предложений'],[d.cruises.length,'круиза']].map(([n,s])=>'<div class="stat"><b>'+n+'</b><span>'+s+'</span></div>').join('');
  $('heart-icon').innerHTML=art.icon('heart');
  $('filters').onsubmit=e=>e.preventDefault();
  $('country').onchange=()=>{places();limit=12;render();};
  ['place','city','sort'].forEach(id=>$(id).onchange=()=>{limit=12;render();});
  $('search').oninput=()=>{limit=12;render();};
  $('filters').onreset=()=>setTimeout(()=>{onlySaved=false;limit=12;places();render();},0);
  $('countries').onclick=e=>{const b=e.target.closest('[data-country]');if(!b)return;$('country').value=b.dataset.country;places();limit=12;render();$('catalog').scrollIntoView({behavior:'smooth'});};
  $('tours').onclick=e=>{const s=e.target.closest('[data-save]'),b=e.target.closest('[data-detail]');if(s)toggleSaved(Number(s.dataset.save));else if(b)details(Number(b.dataset.detail));};
  $('close-detail').onclick=()=>$('details').close();
  $('more').onclick=()=>{limit+=12;render();};
  $('favorites').onclick=$('fav-filter').onclick=showFavorites;
  $('phone').textContent='WhatsApp: +'+String(d.whatsapp).replace(/\D/g,'');
  $('contact-link').href=wa('Здравствуйте! Хочу подобрать тур.');
  function applyTheme() {
    document.documentElement.dataset.theme=theme;
    $('theme').innerHTML=art.icon(theme==='dark'?'sun':'moon');
    $('theme').setAttribute('aria-label',theme==='dark'?'Светлая тема':'Тёмная тема');
  }
  $('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';try{localStorage.setItem('sultan-design-theme',theme);}catch(_){}applyTheme();};
  applyTheme();render();cruiseCards();
})();
