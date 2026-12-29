(() => {
  const root=document.getElementById('credits');
  for(const c of Object.values(window.PHOTO_CREDITS || {})) {
    if(!c.src) continue;
    const card=document.createElement('article');card.className='card';
    const img=document.createElement('img');img.src=c.src;img.alt=c.title;img.loading='lazy';img.style='width:100%;height:160px;object-fit:cover';
    const body=document.createElement('div');body.className='card-body';
    const title=document.createElement('h3');title.textContent=c.title;body.append(title);
    const author=document.createElement('p');author.className='meta';author.textContent='Автор: '+c.author;body.append(author);
    for(const [label,url] of [['Источник',c.source],[c.license,c.licenseUrl]]) {
      if(!url || !/^https:\/\//i.test(url)) continue;
      const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';body.append(a);
    }
    const note=document.createElement('p');note.className='muted';note.textContent=c.modified || '';body.append(note);
    card.append(img,body);root.append(card);
  }
})();
