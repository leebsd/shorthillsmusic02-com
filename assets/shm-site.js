
(function(){
  const artistLinks = [
    ['Anastasia Landázuri','anastasia-landazuri/'],['Karen McClain','karen-mcclain/'],['Garrett Housely','garrett-housely/'],['Fernando Hinojosa','fernando-hinojosa/'],['John Mears','john-mears/'],['Vadim Bugreev','vadim-bugreev/'],['Stan Pyrzanowski','stan-pyrzanowski/']
  ];
  function depthPrefix(){
    const p = location.pathname.replace(/\/+$/,'');
    const segs = p.split('/').filter(Boolean);
    const last = segs[segs.length-1] || '';
    if(last.includes('.html')) segs.pop();
    return segs.length ? '../' : '';
  }
  function normalizeArtistHref(path){
    const prefix = depthPrefix();
    return prefix + path + 'index.html';
  }

  function getYouTubeId(url){
    try{
      const u = new URL(url, location.href);
      if(u.hostname.includes('youtu.be')) return u.pathname.replace('/','').split(/[?#]/)[0];
      if(u.searchParams.get('v')) return u.searchParams.get('v');
      const m = u.pathname.match(/\/embed\/([^/?#]+)/); if(m) return m[1];
    }catch(err){}
    const m = String(url||'').match(/[?&]v=([^&#]+)/); return m ? m[1] : '';
  }
  function playEmbeddedVideo(link, e){
    if(!link || !link.classList.contains('artist-media')) return false;
    const videoId = link.getAttribute('data-youtube-id') || getYouTubeId(link.getAttribute('href'));
    if(!videoId) return false;
    e.preventDefault();
    const iframe = document.createElement('iframe');
    iframe.className = 'artist-youtube-frame';
    iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0&modestbranding=1';
    iframe.title = 'Shorthills Music artist video';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    link.replaceChildren(iframe);
    link.removeAttribute('href');
    link.setAttribute('aria-label','Video playing');
    return true;
  }

  function ensureOverlay(){
    if(document.querySelector('.artist-drawer')) return;
    const backdrop=document.createElement('div'); backdrop.className='artist-backdrop'; backdrop.setAttribute('data-close-artists','');
    const drawer=document.createElement('aside'); drawer.className='artist-drawer'; drawer.setAttribute('aria-label','Artist menu');
    const close=document.createElement('button'); close.className='artist-close'; close.type='button'; close.innerHTML='×'; close.setAttribute('data-close-artists',''); close.setAttribute('aria-label','Close artist menu');
    const nav=document.createElement('nav'); nav.className='artist-menu';
    artistLinks.forEach(([name,path])=>{ const a=document.createElement('a'); a.textContent=name; a.href=normalizeArtistHref(path); nav.appendChild(a); });
    drawer.appendChild(close); drawer.appendChild(nav); document.body.appendChild(backdrop); document.body.appendChild(drawer);
  }
  function openArtists(e){ if(e) e.preventDefault(); ensureOverlay(); document.documentElement.classList.add('artists-open','no-scroll'); document.body.classList.add('artists-open','no-scroll'); if(location.hash!=='#artists') history.replaceState(null,'',location.pathname+location.search+'#artists'); }
  function closeArtists(e){ if(e) e.preventDefault(); document.documentElement.classList.remove('artists-open','no-scroll'); document.body.classList.remove('artists-open','no-scroll'); if(location.hash==='#artists') history.replaceState(null,'',location.pathname+location.search); }
  function isArtistTrigger(el){
    if(!el) return false;
    if(el.matches('[data-artists-trigger], .artist-trigger, a[href="#artists"]')) return true;
    const txt=(el.textContent||'').trim().toLowerCase();
    const href=(el.getAttribute('href')||'').toLowerCase();
    return txt==='artist' || txt==='artists' || href.includes('mobile_artist_page') || /(^|\/)artist\/?(index\.html)?(#.*)?$/.test(href);
  }
  document.addEventListener('click', function(e){
    const media=e.target.closest('.artist-media'); if(playEmbeddedVideo(media,e)) return;
    const close=e.target.closest('[data-close-artists]'); if(close){ closeArtists(e); return; }
    const toggle=e.target.closest('.mobile-toggle'); if(toggle){ const nav=document.querySelector('.main-nav'); if(nav) nav.classList.toggle('open'); return; }
    const a=e.target.closest('a,button'); if(isArtistTrigger(a)){ openArtists(e); }
  });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeArtists(e); });
  window.addEventListener('hashchange', ()=>{ if(location.hash==='#artists') openArtists(); });
  document.addEventListener('DOMContentLoaded', ()=>{ ensureOverlay(); if(location.hash==='#artists') openArtists(); });
})();
