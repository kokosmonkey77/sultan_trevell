(() => {
  'use strict';
  const data = window.SULTAN_CATALOG;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => Number(n).toLocaleString('ru-RU') + ' $';
  const safeMedia = value => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const u = new URL(value, document.baseURI);
      if (u.protocol === 'https:' || (u.protocol === 'file:' && location.protocol === 'file:') ||
          (u.protocol === 'http:' && u.origin === location.origin)) return u.href;
    } catch (_) {}
    return '';
  };
  const wa = message => 'https://wa.me/' + String(data.whatsapp).replace(/\D/g,'') + '?text=' + encodeURIComponent(message);
  const order = (message, label = 'Заказать') => '<a class="button whatsapp" target="_blank" rel="noopener noreferrer" href="' + esc(wa(message)) + '">' + esc(label) + '</a>';
  const countryNames = [...new Set(data.tours.map(t => t.c))].sort((a,b) => a.localeCompare(b,'ru'));
  const options = (el, values, label) => {
    const old = el.value;
    el.innerHTML = '<option value="">' + esc(label) + '</option>' + values.map(v => '<option value="' + esc(v) + '">' + esc(v) + '</option>').join('');
    if (values.includes(old)) el.value = old;
  };
  const distinct = values => [...new Set(values.filter(Boolean))].sort((a,b) => a.localeCompare(b,'ru'));
  const tourPhotos = t => (Array.isArray(t.photos) ? t.photos : []).map(safeMedia).filter(Boolean);
  const videos = t => [...new Set([...(Array.isArray(t.videos) ? t.videos : []),t.video].map(safeMedia).filter(Boolean))];
  const tourMedia = t => {
    const photos = tourPhotos(t);
    const place = safeMedia(data.destinations[t.p]);
    return {photos: photos.length ? photos : place ? [place] : [], videos:videos(t), caption:photos.length ? 'Фото отеля' : 'Фото местности'};
  };
  const cruiseMedia = c => ({photos:tourPhotos(c),videos:videos(c),caption:c.img === 'aroya' || (c.photos || []).some(p => p.includes('cruise-generic')) ? 'Иллюстрация круиза' : 'Фото круиза'});
  function cover(media, tag, type, index) {
    const img = media.photos[0];
    return '<button type="button" class="cover" data-media="' + type + ':' + index + '" aria-label="Открыть медиа: ' + esc(tag) + '">' +
      (img ? '<img loading="lazy" decoding="async" src="' + esc(img) + '" alt="' + esc(media.caption + ': ' + tag) + '">' : '') +
      '<span class="tag">' + esc(tag) + '</span>' +
      '<span class="media-caption">' + esc(media.caption) + '</span>' +
      (media.videos.length ? '<span class="media-tag">▶ Видео</span>' : '') + '</button>';
  }
  let limit = 12;
  function dateValue(s) {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s || '');
    return m ? Number(m[3] + m[2] + m[1]) : Number.MAX_SAFE_INTEGER;
  }
  function updatePlaces() {
    options($('place'), distinct(data.tours.filter(t => !$('country').value || t.c === $('country').value).map(t => t.p)), 'Все курорты');
  }
  function render() {
    const q = $('search').value.trim().toLocaleLowerCase('ru');
    const filtered = data.tours.map((t,i) => ({t,i})).filter(({t}) =>
      (!$('country').value || t.c === $('country').value) &&
      (!$('place').value || t.p === $('place').value) &&
      (!$('city').value || t.from === $('city').value) &&
      (!q || [t.c,t.p,t.h,t.from].join(' ').toLocaleLowerCase('ru').includes(q)));
    const sort = $('sort').value;
    filtered.sort((a,b) => sort === 'date' ? dateValue(a.t.date)-dateValue(b.t.date) : (Number(a.t.usd)-Number(b.t.usd))*(sort === 'desc' ? -1 : 1));
    $('count').textContent = 'Найдено туров — ' + filtered.length + '. Показано — ' + Math.min(limit,filtered.length) + '.';
    $('tours').innerHTML = filtered.slice(0,limit).map(({t,i}) => {
      const who = t.who || '2 взрослых';
      const message = 'Здравствуйте! Хочу узнать подробности о туре: ' + t.c + ', ' + t.p + ', отель ' + t.h +
        '. Вылет: ' + t.from + ', ' + t.date + ', ночей: ' + t.n + '. Номер: ' + t.room +
        ', питание: ' + t.meal + '. Цена на сайте: ' + t.usd + ' $ за ' + who + '.';
      return '<article class="card">' + cover(tourMedia(t),t.c + ' · ' + t.p,'tour',i) +
        '<div class="card-body"><h3>' + esc(t.h) + (t.s ? ' · ' + esc(t.s) + '★' : '') + '</h3>' +
        '<p class="meta">Вылет из ' + esc(t.from) + ' · ' + esc(t.date) + '<br>Ночей: ' + esc(t.n) +
        '<br>Номер: ' + esc(t.room) + '<br>Питание: ' + esc(t.meal) + '</p>' +
        '<div class="price">' + money(t.usd) + '</div><p class="price-note">За ' + esc(who) + '</p>' +
        order(message) + '</div></article>';
    }).join('') || '<p class="empty">По выбранным условиям туров нет. Измените фильтры или сбросьте их.</p>';
    $('more').hidden = filtered.length <= limit;
  }
  function renderCountries() {
    $('countries').innerHTML = countryNames.map((c,i) => {
      const tours = data.tours.filter(t => t.c === c);
      const min = Math.min(...tours.map(t => Number(t.usd)));
      const photo = safeMedia(data.destinations[tours[0].p]);
      return '<button class="country-tile" type="button" data-country="' + i + '"' +
        (photo ? ' style="background-image:linear-gradient(0deg,#071629d9,#07162920),url(&quot;' + esc(photo) + '&quot;)"' : '') +
        '>' + esc(c) + '<small>от ' + money(min) + '</small></button>';
    }).join('');
  }
  function renderCruises() {
    $('cruise-list').innerHTML = data.cruises.map((c,i) =>
      '<article class="card">' + cover(cruiseMedia(c),c.start,'cruise',i) +
      '<div class="card-body"><h3>' + esc(c.t) + '</h3><p class="meta">' + esc(c.date) + '</p>' +
      '<p class="price-note">Цены за двоих. Перелёт уточняйте при заказе.</p>' +
      (c.prices || []).map(p => '<div class="tariff"><span>' + esc(p[0]) + '<br><b>' + money(p[1]) + '</b></span>' +
        order('Здравствуйте! Интересует круиз «' + c.t + '», ' + c.date + '. Тариф: ' + p[0] + ', ' + p[1] + ' $ за двоих.','Заказать') + '</div>').join('') +
      (c.fee ? '<p class="price-note">Дополнительный обязательный сбор — ' + money(c.fee) + ' за двоих.</p>' : '') +
      '<details><summary>Маршрут и включённые услуги</summary><p>' + esc(c.route) + '</p><p>' + esc(c.inc || 'Уточните у менеджера.') + '</p></details></div></article>'
    ).join('') || '<p class="empty">Круизов пока нет.</p>';
  }
  let gallery = [], mediaIndex = 0;
  function showGallery() {
    const item = gallery[mediaIndex];
    if (!item) return;
    const video = item.kind === 'video';
    $('media-content').innerHTML = (video ? '<video controls playsinline preload="none" src="' + esc(item.src) + '"></video>' :
      '<img src="' + esc(item.src) + '" alt="Фото направления или отеля">') +
      (gallery.length > 1 ? '<div class="gallery-controls"><button class="button" id="prev-media">Назад</button><span>' +
        (mediaIndex+1) + ' / ' + gallery.length + '</span><button class="button" id="next-media">Далее</button></div>' : '') +
      '<p class="muted">' + esc(item.caption) + ' · <a href="credits.html">Источники фото</a></p>';
    if (gallery.length > 1) {
      $('prev-media').onclick = () => { mediaIndex = (mediaIndex+gallery.length-1)%gallery.length; showGallery(); };
      $('next-media').onclick = () => { mediaIndex = (mediaIndex+1)%gallery.length; showGallery(); };
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-media]');
    if (!b) return;
    const [kind,raw] = b.dataset.media.split(':');
    const obj = kind === 'tour' ? data.tours[Number(raw)] : data.cruises[Number(raw)];
    if (!obj) return;
    const m = kind === 'tour' ? tourMedia(obj) : cruiseMedia(obj);
    gallery = m.photos.map(src => ({src,kind:'photo',caption:m.caption}));
    m.videos.forEach(src => gallery.push({src,kind:'video',caption:'Видео'}));
    if (!gallery.length) return;
    mediaIndex = 0;
    $('media-title').textContent = kind === 'tour' ? obj.h : obj.t;
    showGallery();
    $('media-dialog').showModal();
  });
  $('close-media').onclick = () => $('media-dialog').close();
  $('media-dialog').addEventListener('close', () => { $('media-content').replaceChildren(); });
  options($('country'),countryNames,'Все страны');
  options($('city'),distinct(data.tours.map(t => t.from)),'Все города');
  updatePlaces(); renderCountries(); renderCruises(); render();
  $('filters').onsubmit = e => e.preventDefault();
  $('country').onchange = () => { updatePlaces(); limit=12; render(); };
  ['place','city','sort'].forEach(id => $(id).onchange = () => { limit=12; render(); });
  $('search').oninput = () => { limit=12; render(); };
  $('filters').onreset = () => setTimeout(() => { updatePlaces(); limit=12; render(); },0);
  $('countries').onclick = e => {
    const b = e.target.closest('[data-country]');
    if (!b) return;
    $('filters').reset();
    $('country').value = countryNames[Number(b.dataset.country)];
    updatePlaces(); limit=12; render();
    $('catalog').scrollIntoView({behavior:'smooth'});
  };
  $('more').onclick = () => { limit+=12; render(); };
  $('phone').textContent = 'WhatsApp: +' + String(data.whatsapp).replace(/\D/g,'');
  $('contact-link').href = wa('Здравствуйте! Хочу подобрать тур.');
  const mq = matchMedia('(prefers-color-scheme: dark)');
  let theme = 'auto';
  try { theme = localStorage.getItem('sultan-theme') || 'auto'; } catch (_) {}
  function applyTheme() {
    document.documentElement.dataset.theme = theme === 'auto' ? (mq.matches ? 'dark' : 'light') : theme;
    $('theme').textContent = {auto:'Авто',light:'Светлая',dark:'Тёмная'}[theme] || 'Авто';
  }
  $('theme').onclick = () => {
    theme = {auto:'light',light:'dark',dark:'auto'}[theme] || 'auto';
    try { localStorage.setItem('sultan-theme',theme); } catch (_) {}
    applyTheme();
  };
  mq.addEventListener('change',applyTheme);
  applyTheme();
})();
