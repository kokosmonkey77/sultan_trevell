(() => {
  'use strict';
  const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let data=structuredClone(window.SULTAN_CATALOG),tab='tours',editing=null;
  const list=()=>tab==='destinations'?Object.keys(data.destinations).map(name=>({name})):data[tab]||[];
  const status=s=>{$('status').textContent=s;};
  function draw() {
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab));
    $('add').hidden=$('editor-search').hidden=tab==='settings';
    if(tab==='settings') {
      $('editor-list').innerHTML='<div class="editor-row"><span>WhatsApp · +'+esc(data.whatsapp)+'</span><button class="btn" data-action="edit" data-index="0">Изменить</button></div>';return;
    }
    const q=$('editor-search').value.toLowerCase();
    $('editor-list').innerHTML=list().map((x,i)=>({x,i})).filter(({x})=>Object.values(x).join(' ').toLowerCase().includes(q)).map(({x,i})=>{
      const title=tab==='tours'?x.h:tab==='cruises'?x.t:x.name;
      const sub=tab==='tours'?x.c+' · '+x.p+' · '+x.usd+' $':tab==='cruises'?x.date:'';
      return '<div class="editor-row"><div><b>'+esc(title)+'</b><div class="muted">'+esc(sub)+'</div></div><div class="row-actions">'+
        '<button class="btn" data-action="edit" data-index="'+i+'">Изменить</button>'+
        (tab==='destinations'?'':'<button class="btn" data-action="copy" data-index="'+i+'">Копировать</button>')+
        '<button class="btn danger" data-action="delete" data-index="'+i+'">Удалить</button></div></div>';
    }).join('')||'<p class="muted">Записей нет.</p>';
  }
  const field=(k,l,v='',type='text',wide=false,required=true)=>'<label class="field '+(wide?'wide':'')+'">'+esc(l)+
    (type==='textarea'?'<textarea name="'+k+'" '+(required?'required':'')+'>'+esc(v)+'</textarea>':
      '<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+(required?'required':'')+(type==='number'?' min="0" step="any"':'')+'>')+'</label>';
  function edit(i=null,copy=false) {
    editing={tab,i,copy};const x=i===null?{}:tab==='settings'?data:list()[i];let h='';
    $('edit-title').textContent=i===null||copy?'Добавить':'Изменить';
    if(tab==='tours') {
      h=field('c','Страна',x.c)+field('p','Курорт',x.p)+field('h','Отель',x.h,'text',true)+
        field('s','Звёзды',x.s||'','text',false,false)+field('from','Город вылета',x.from||'Алматы')+
        field('date','Дата ДД.ММ.ГГГГ',x.date)+field('n','Ночей',x.n||'7')+
        field('room','Номер',x.room||'Standard')+field('meal','Питание',x.meal||'Завтрак')+
        field('usd','Цена за группу, $',x.usd??'','number')+field('who','Для кого',x.who||'2 взрослых');
    } else if(tab==='cruises') {
      h=field('t','Название',x.t,'text',true)+field('date','Даты',x.date)+field('start','Город отправления',x.start)+
        field('route','Маршрут',x.route,'textarea',true)+field('inc','Что входит',x.inc,'textarea',true,false)+
        field('fee','Сбор за двоих, $',x.fee||'','number',false,false)+
        field('prices','Тарифы, по строке: название | цена за двоих',(x.prices||[]).map(p=>p.join(' | ')).join('\n'),'textarea',true);
    } else if(tab==='destinations') h=field('name','Название курорта',x.name,'text',true);
    else h=field('whatsapp','Номер WhatsApp без плюса',data.whatsapp,'text',true);
    $('fields').innerHTML=h;$('edit-dialog').showModal();
  }
  $('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;$('editor-search').value='';draw();};
  $('editor-search').oninput=draw;$('add').onclick=()=>edit();$('cancel').onclick=()=>$('edit-dialog').close();
  $('editor-list').onclick=e=>{
    const b=e.target.closest('[data-action]');if(!b)return;const i=Number(b.dataset.index);
    if(b.dataset.action==='edit')return edit(i);
    if(b.dataset.action==='copy')return edit(i,true);
    const name=tab==='destinations'?list()[i].name:'';
    const linked=name?data.tours.filter(t=>t.p===name).length:0;
    if(!confirm(linked?'Удалить курорт и связанные туры ('+linked+')?':'Удалить запись?'))return;
    if(name){delete data.destinations[name];data.tours=data.tours.filter(t=>t.p!==name);}else data[tab].splice(i,1);
    status('Запись удалена в редакторе.');draw();
  };
  $('edit-form').onsubmit=e=>{
    e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget)),v=k=>String(f[k]??'').trim();
    const {tab:t,i,copy}=editing;
    if(t==='tours') {
      if(!/^\d{2}\.\d{2}\.\d{4}$/.test(v('date')))return alert('Укажите дату ДД.ММ.ГГГГ.');
      const obj={c:v('c'),p:v('p'),h:v('h'),s:v('s'),from:v('from'),date:v('date'),n:v('n'),room:v('room'),meal:v('meal'),usd:Number(v('usd')),who:v('who')};
      if(i===null||copy)data.tours.push(obj);else data.tours[i]=obj;
      if(!Object.hasOwn(data.destinations,obj.p)&&!['__proto__','constructor','prototype'].includes(obj.p))data.destinations[obj.p]='';
    } else if(t==='cruises') {
      const prices=v('prices').split(/\r?\n/).filter(Boolean).map(s=>{const a=s.split('|');return [a[0].trim(),Number(a[1]?.trim())];});
      if(prices.some(p=>!p[0]||!Number.isFinite(p[1])||p[1]<0))return alert('Проверьте тарифы.');
      const obj={t:v('t'),date:v('date'),start:v('start'),route:v('route'),inc:v('inc'),fee:Number(v('fee'))||0,prices};
      if(i===null||copy)data.cruises.push(obj);else data.cruises[i]=obj;
    } else if(t==='destinations') {
      const old=i===null?'':list()[i].name,n=v('name');
      if(!n||['__proto__','constructor','prototype'].includes(n))return alert('Недопустимое название.');
      if(n!==old&&Object.hasOwn(data.destinations,n))return alert('Курорт уже существует.');
      if(old&&old!==n){delete data.destinations[old];data.tours.forEach(x=>{if(x.p===old)x.p=n;});}
      data.destinations[n]='';
    } else {
      if(!/^\d{7,15}$/.test(v('whatsapp')))return alert('Введите номер из 7–15 цифр.');
      data.whatsapp=v('whatsapp');
    }
    $('edit-dialog').close();status('Изменения применены в редакторе.');draw();
  };
  function serialize() {
    return '/* Sultan Travel. Редактируемый каталог. См. AI-INSTRUCTIONS.md. */\nwindow.SULTAN_CATALOG = {\n'+
      '  // Номер WhatsApp без плюса.\n  "whatsapp": '+JSON.stringify(data.whatsapp)+',\n'+
      '  // Названия курортов. Значения оставьте пустыми.\n  "destinations": '+JSON.stringify(data.destinations,null,2)+',\n'+
      '  // Туры. Цена usd указана за группу who.\n  "tours": [\n'+data.tours.map(x=>'    '+JSON.stringify(x)).join(',\n')+'\n  ],\n'+
      '  // Круизы. prices содержит пары [тариф, цена за двоих].\n  "cruises": [\n'+data.cruises.map(x=>'    '+JSON.stringify(x)).join(',\n')+'\n  ]\n};\n';
  }
  $('import').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try {
      let s=await f.text();if(s.includes('window.SULTAN_CATALOG'))s=s.slice(s.indexOf('{'),s.lastIndexOf('}')+1).replace(/^\s*\/\/.*$/gm,'');
      const x=JSON.parse(s);if(!Array.isArray(x.tours)||!Array.isArray(x.cruises)||!x.destinations||typeof x.whatsapp!=='string')throw Error('Неверная структура.');
      if(confirm('Заменить данные редактора?')){data=x;draw();status('Каталог импортирован.');}
    }catch(err){status('Ошибка импорта: '+err.message);}finally{e.target.value='';}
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
    const url=URL.createObjectURL(zip([['catalog.js',encoder.encode(serialize())]])),a=document.createElement('a');
    a.href=url;a.download='sultan-catalog-update.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    status('Пакет подготовлен. Загрузите catalog.js в корень репозитория.');
  };
  draw();
})();
