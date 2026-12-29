(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let data = structuredClone(window.SULTAN_CATALOG), tab='tours', editing=null, uploads=new Map(), pending=0, serial=0;
  const labels={tours:'Тур',cruises:'Круиз',destinations:'Курорт',settings:'Настройки'};
  const status = s => { $('status').textContent=s; };
  const list = () => tab==='destinations' ? Object.entries(data.destinations).map(([name,photo])=>({name,photo})) : data[tab] || [];
  function draw() {
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab));
    $('add').hidden=tab==='settings';
    $('editor-search').hidden=tab==='settings';
    const q=$('editor-search').value.toLowerCase();
    if (tab==='settings') {
      $('editor-list').innerHTML='<div class="editor-row"><span>WhatsApp · +'+esc(data.whatsapp)+'</span><button class="button" data-action="edit" data-index="0">Изменить</button></div>';
      return;
    }
    $('editor-list').innerHTML=list().map((x,i)=>({x,i})).filter(({x})=>
      Object.values(x).join(' ').toLowerCase().includes(q)).map(({x,i})=>{
        const name=tab==='tours' ? x.h : tab==='cruises' ? x.t : x.name;
        const sub=tab==='tours' ? x.c+' · '+x.p+' · '+x.usd+' $' : tab==='cruises' ? x.date : x.photo || 'Без фото';
        return '<div class="editor-row"><div><strong>'+esc(name)+'</strong><div class="muted">'+esc(sub)+'</div></div>'+
          '<div class="row-actions"><button class="button" data-action="edit" data-index="'+i+'">Изменить</button>'+
          (tab==='destinations'?'':'<button class="button" data-action="copy" data-index="'+i+'">Копировать</button>')+
          '<button class="button danger" data-action="delete" data-index="'+i+'">Удалить</button></div></div>';
      }).join('') || '<p class="muted">Записей нет.</p>';
  }
  const field = (key,label,value='',type='text',required=false,wide=false) =>
    '<label class="field '+(wide?'wide':'')+'">'+esc(label)+(type==='textarea' ?
      '<textarea name="'+key+'" '+(required?'required':'')+'>'+esc(value)+'</textarea>' :
      '<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+
      (type==='number'?' min="0" step="any"':'')+'>')+'</label>';
  const picker = (key,label,accept,multiple=false) =>
    '<label class="field wide">'+esc(label)+'<input type="file" data-picker="'+key+'" accept="'+accept+'" '+(multiple?'multiple':'')+'></label>';
  function openEdit(index=null,copy=false) {
    editing={tab,index,copy};
    const x=index===null ? {} : tab==='settings' ? data : list()[index] || {};
    $('edit-title').textContent=(index===null||copy?'Добавить · ':'Изменить · ')+labels[tab];
    let h='';
    if (tab==='tours') {
      h=field('c','Страна',x.c,'text',true)+field('p','Курорт',x.p,'text',true)+
        field('h','Отель',x.h,'text',true,true)+field('s','Звёзды',x.s||'')+
        field('from','Город вылета',x.from||'Алматы','text',true)+
        field('date','Дата ДД.ММ.ГГГГ',x.date,'text',true)+field('n','Ночей',x.n||'7','text',true)+
        field('room','Номер',x.room||'Standard','text',true)+field('meal','Питание',x.meal||'Завтрак','text',true)+
        field('usd','Цена за группу, $',x.usd??'','number',true)+field('who','Для кого',x.who||'2 взрослых','text',true)+
        field('photos','Фото отеля — по одному пути или HTTPS-ссылке на строку',(x.photos||[]).join('\n'),'textarea',false,true)+
        picker('photos','Добавить файлы фото','image/jpeg,image/png,image/webp,image/avif',true)+
        field('videos','Видео — по одному пути или прямой HTTPS-ссылке на строку',[...(x.videos||[]),x.video].filter(Boolean).join('\n'),'textarea',false,true)+
        picker('videos','Добавить видео','video/mp4,video/webm',true);
    } else if (tab==='cruises') {
      h=field('t','Название',x.t,'text',true,true)+field('date','Даты',x.date,'text',true)+
        field('start','Город отправления',x.start,'text',true)+field('route','Маршрут',x.route,'textarea',true,true)+
        field('inc','Что входит',x.inc,'textarea',false,true)+field('fee','Дополнительный сбор за двоих, $',x.fee||'','number')+
        field('prices','Тарифы — по строке: название | цена за двоих',(x.prices||[]).map(p=>p.join(' | ')).join('\n'),'textarea',true,true)+
        field('photos','Фото — по одному пути или HTTPS-ссылке на строку',(x.photos||[]).join('\n'),'textarea',false,true)+
        picker('photos','Добавить файлы фото','image/jpeg,image/png,image/webp,image/avif',true)+
        field('videos','Видео — по одному пути или прямой HTTPS-ссылке на строку',[...(x.videos||[]),x.video].filter(Boolean).join('\n'),'textarea',false,true)+picker('videos','Добавить видео','video/mp4,video/webm',true);
    } else if (tab==='destinations') {
      h=field('name','Название курорта',x.name,'text',true,true)+
        field('photo','Фото местности — путь или HTTPS-ссылка',x.photo,'text',false,true)+picker('photo','Добавить фото','image/jpeg,image/png,image/webp,image/avif');
    } else {
      h=field('whatsapp','Номер WhatsApp без плюса и пробелов',data.whatsapp,'text',true,true);
    }
    $('fields').innerHTML=h;
    $('edit-dialog').showModal();
  }
  $('tabs').onclick=e=>{
    const b=e.target.closest('[data-tab]'); if (!b) return;
    tab=b.dataset.tab; $('editor-search').value=''; draw();
  };
  $('editor-search').oninput=draw;
  $('add').onclick=()=>openEdit();
  $('editor-list').onclick=e=>{
    const b=e.target.closest('[data-action]'); if(!b) return;
    const i=Number(b.dataset.index), action=b.dataset.action;
    if(action==='edit') return openEdit(i);
    if(action==='copy') return openEdit(i,true);
    const destination=tab==='destinations' ? list()[i]?.name : '';
    const linked=destination ? data.tours.filter(t=>t.p===destination).length : 0;
    const question=linked ? 'Удалить курорт и связанные туры ('+linked+')?' : 'Удалить эту запись из текущего каталога?';
    if(action==='delete' && confirm(question)) {
      if(tab==='destinations') {
        delete data.destinations[destination];
        data.tours=data.tours.filter(t=>t.p!==destination);
      }
      else data[tab].splice(i,1);
      status('Запись удалена в редакторе. Для публикации скачайте ZIP.'); draw();
    }
  };
  $('cancel').onclick=()=>$('edit-dialog').close();
  $('edit-dialog').addEventListener('cancel',e=>{if(pending){e.preventDefault();}});
  $('fields').onchange=async e=>{
    const input=e.target.closest('[data-picker]'); if(!input || !input.files.length) return;
    const key=input.dataset.picker; pending++;
    try {
      const paths=[];
      for(const f of input.files) {
        const ext=(f.name.split('.').pop()||'').toLowerCase();
        if(!['jpg','jpeg','png','webp','avif','mp4','webm'].includes(ext)) throw new Error('Неподдерживаемый формат: '+ext);
        const path='assets/uploads/media-'+Date.now()+'-'+(++serial)+'.'+ext;
        uploads.set(path,new Uint8Array(await f.arrayBuffer())); paths.push(path);
      }
      const target=$('edit-form').elements.namedItem(key);
      if(key==='photos' || key==='videos') target.value=[target.value.trim(),...paths].filter(Boolean).join('\n');
      else target.value=paths[0];
      input.value='';
    } catch(err) { alert(err.message); }
    finally { pending--; }
  };
  $('edit-form').onsubmit=e=>{
    e.preventDefault(); if(pending) return alert('Дождитесь загрузки файлов в редактор.');
    const f=Object.fromEntries(new FormData(e.currentTarget));
    const v=k=>String(f[k]??'').trim();
    const lines=k=>v(k).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    const {tab:t,index,copy}=editing;
    if(t==='tours') {
      if(!/^\d{2}\.\d{2}\.\d{4}$/.test(v('date'))) return alert('Укажите дату в формате ДД.ММ.ГГГГ.');
      const old=index===null?{}:data.tours[index];
      const obj={...old,c:v('c'),p:v('p'),h:v('h'),s:v('s'),from:v('from'),date:v('date'),n:v('n'),
        room:v('room'),meal:v('meal'),usd:Number(v('usd')),who:v('who'),photos:lines('photos'),videos:lines('videos'),video:''};
      if(index===null||copy) data.tours.push(obj); else data.tours[index]=obj;
    } else if(t==='cruises') {
      const prices=lines('prices').map(l=>{const a=l.split('|');return [a[0].trim(),Number(a[1]?.trim())];});
      if(prices.some(p=>!p[0]||!Number.isFinite(p[1])||p[1]<0)) return alert('Проверьте тарифы и цены.');
      const old=index===null?{}:data.cruises[index];
      const obj={...old,t:v('t'),date:v('date'),start:v('start'),route:v('route'),inc:v('inc'),fee:Number(v('fee'))||0,
        prices,photos:lines('photos'),videos:lines('videos'),video:''};
      if(index===null||copy) data.cruises.push(obj); else data.cruises[index]=obj;
    } else if(t==='destinations') {
      const old=index===null?'':list()[index].name, name=v('name');
      if(!name || ['__proto__','constructor','prototype'].includes(name)) return alert('Недопустимое название.');
      if(name!==old && Object.hasOwn(data.destinations,name)) return alert('Такой курорт уже есть.');
      if(old && old!==name) {
        delete data.destinations[old];
        data.tours.forEach(tour=>{if(tour.p===old) tour.p=name;});
      }
      data.destinations[name]=v('photo');
    } else {
      if(!/^\d{7,15}$/.test(v('whatsapp'))) return alert('Введите номер из 7–15 цифр.');
      data.whatsapp=v('whatsapp');
    }
    $('edit-dialog').close(); status('Изменения применены в редакторе. Скачайте ZIP для публикации.'); draw();
  };
  function serialize() {
    const one=x=>JSON.stringify(x);
    return '/* Sultan Travel. Данные сайта. Подробности в AI-INSTRUCTIONS.md. */\nwindow.SULTAN_CATALOG = {\n'+
      '  // Номер WhatsApp без плюса.\n  "whatsapp": '+one(data.whatsapp)+',\n'+
      '  // Курорты и пути к фото местности.\n  "destinations": '+JSON.stringify(data.destinations,null,2)+',\n'+
      '  // Туры. photos — массив фото, video — путь к видео.\n  "tours": [\n'+data.tours.map(x=>'    '+one(x)).join(',\n')+'\n  ],\n'+
      '  // Круизы. prices — пары [тариф, цена за двоих].\n  "cruises": [\n'+data.cruises.map(x=>'    '+one(x)).join(',\n')+'\n  ]\n};\n';
  }
  $('import').onchange=async e=>{
    const f=e.target.files[0]; if(!f) return;
    try {
      let s=await f.text();
      if(s.includes('window.SULTAN_CATALOG')) {
        s=s.slice(s.indexOf('{'),s.lastIndexOf('}')+1).replace(/^\s*\/\/.*$/gm,'');
      }
      const x=JSON.parse(s);
      if(!x || !Array.isArray(x.tours) || !Array.isArray(x.cruises) || !x.destinations || typeof x.whatsapp!=='string')
        throw new Error('Неверная структура каталога.');
      if(!confirm('Заменить текущие данные импортированным каталогом?')) return;
      data=x; uploads.clear(); status('Каталог импортирован.'); draw();
    } catch(err) { status('Ошибка импорта: '+err.message); }
    finally { e.target.value=''; }
  };
  // ZIP без сжатия. Поддерживает UTF-8 и стандартные ZIP-архиваторы.
  const encoder=new TextEncoder();
  const table=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++) n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
  const crc=bytes=>{let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
  function zip(files) {
    const local=[],central=[];let offset=0,clen=0;
    for(const [name,bytes] of files) {
      const n=encoder.encode(name), sum=crc(bytes);
      const h=new Uint8Array(30+n.length), v=new DataView(h.buffer);
      v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);
      v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);
      v.setUint16(26,n.length,true);h.set(n,30);
      const d=new Uint8Array(46+n.length), w=new DataView(d.buffer);
      w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);
      w.setUint16(14,33,true);w.setUint32(16,sum,true);w.setUint32(20,bytes.length,true);w.setUint32(24,bytes.length,true);
      w.setUint16(28,n.length,true);w.setUint32(42,offset,true);d.set(n,46);
      local.push(h,bytes);central.push(d);offset+=h.length+bytes.length;clen+=d.length;
    }
    if(offset+clen>0xffffffff || files.length>65535) throw new Error('Архив слишком большой.');
    const end=new Uint8Array(22),v=new DataView(end.buffer);
    v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);
    v.setUint32(12,clen,true);v.setUint32(16,offset,true);
    return new Blob([...local,...central,end],{type:'application/zip'});
  }
  $('export').onclick=()=>{
    if(pending) return status('Дождитесь обработки файлов.');
    try {
      const source=serialize(), files=[['catalog.js',encoder.encode(source)]];
      for(const [path,bytes] of uploads) if(source.includes(path)) files.push([path,bytes]);
      const url=URL.createObjectURL(zip(files)), a=document.createElement('a');
      a.href=url;a.download='sultan-catalog-update.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
      status('Пакет подготовлен. Распакуйте его в папку сайта с заменой catalog.js.');
    } catch(err) { status('Ошибка экспорта: '+err.message); }
  };
  draw();
})();
