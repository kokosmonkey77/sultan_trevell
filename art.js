/* Interface icons and country abbreviations. No image files required. */
(() => {
  const icons={
    heart:'<path d="M20.8 8.6c0 4.1-4.4 7.4-8.8 11-4.4-3.6-8.8-6.9-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
    moon:'<path d="M20.5 14.5A8.8 8.8 0 0 1 9.5 3.5a8.8 8.8 0 1 0 11 11Z"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    plane:'<path d="m21 3-7.5 18-2.8-7.7L3 10.5 21 3Z"/><path d="m10.7 13.3 5.4-5.4"/>',
    ship:'<path d="M3 15h18l-3 5H6l-3-5Zm3 0V9h12v6M9 9V5h6v4M2 22q2-2 4 0t4 0 4 0 4 0 4 0"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    bed:'<path d="M3 19V7m18 12v-5H3m3 0v-4h5a3 3 0 0 1 3 3v1m0-5h4a3 3 0 0 1 3 3v2"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
  };
  const codes={'Мальдивы':'MV','Вьетнам':'VN','ОАЭ':'AE','Египет':'EG','Турция':'TR','Таиланд':'TH','Шри-Ланка':'LK','Индонезия':'ID','Индия':'IN','Китай':'CN','Малайзия':'MY'};
  window.TravelArt={
    icon:n=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[n]||'')+'</svg>',
    code:c=>codes[c]||String(c||'ST').slice(0,2).toUpperCase()
  };
})();
