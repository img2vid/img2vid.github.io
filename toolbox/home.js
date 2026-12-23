(() => {
  'use strict';
  const tools = window.toolDirectory;
  const $ = id => document.getElementById(id);
  const symbols = {
    compress:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z M14 2v6h6M8 9l3 3 3-3M8 18l3-3 3 3"/>',
    picture:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-5 3 3 5-6 6 7"/>',
    movie:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3zM6 4v16M18 4v16M2 9h4m12 0h4M2 15h4m12 0h4"/>',
    jpg:'<rect width="15" height="15" x="7" y="2" rx="2"/><path d="M2 8v12q0 2 2 2h12M7 14l5-5 3 3 3-3 4 4"/><circle cx="17" cy="6.5" r="1"/>',
    voice:'<path d="M2 9v6m4-9v12m4-15v18m4-14v10m4-12v14m4-10v6"/>',
    resize:'<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M14 8h4v4M6 12v4h4M18 8l-5 5M6 16l4-4"/>',
    folder:'<path d="M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20"/>',
    convert:'<path d="M12 21H5a2 2 0 0 1-2-2V5q0-2 2-2h8l5 5v3M12 3v6h6M10 16h12m-4-4 4 4-4 4"/>',
    shorts:'<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    book:'<path d="M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14M5 9h3m8 0h3"/>',
    music:'<circle cx="5" cy="18" r="3"/><circle cx="17" cy="15" r="3"/><path d="M8 18V6l12-3v12M8 10l12-3"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
    text:'<path d="M3 4h14v4M3 8V4h7v16M7 20h6M18 12q0 4-4 4 4 1 4 5 1-4 4-5-3-1-4-4Z"/>',
    speed:'<path d="M3 18a10 10 0 1 1 18 0ZM12 14l5-6M5 12h1m2-5 1 1m9 4h1"/><circle cx="12" cy="14" r="1"/>'
  };
  const categories = ['All','PDF','Image','Video','Audio','Text','Files'];
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const slug = t => '/' + t.path + '/';
  const load = key => {
    try {
      const ids = JSON.parse(localStorage.getItem('img2vid.'+key));
      if (Array.isArray(ids)) return [...new Set(ids.filter(id => tools.some(t=>t.path===id)))];
    } catch {}
    return [];
  };
  const write = (key,list) => { try {localStorage.setItem('img2vid.'+key,JSON.stringify(list));} catch {} };
  let saved = load('saved'), recent = load('recent'), active = 'All', recommended = [];
  let visits = location.hash==='#saved';
  const search = $('search');
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('shortcut').textContent = '⌘ K';
  // Tool metadata is local. Search terms never become HTML or leave the page.
  function markup(t,pick=false) {
    const on = saved.includes(t.path);
    return '<article data-cat="'+t.type[0]+'" class="'+(pick?'pick':'tile')+'">'+
      '<div class="art-icon"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+symbols[t.icon]+'</svg></div>'+
      '<div><h3><a data-tool="'+t.path+'" href="'+slug(t)+'">'+t.name+'</a></h3><p>'+t.info+'</p></div>'+
      (pick ? '<svg class="ic go" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11"/></svg>' :
      '<button class="icon-btn save" data-save="'+t.path+'" aria-pressed="'+on+'" aria-label="Save '+t.name+
      '" title="'+(on?'Remove from saved':'Save tool')+'"><svg class="ic"><use href="#bookmark"/></svg></button>')+'</article>';
  }
  function picks(shuffle=false) {
    const history = [...new Set([...recent.slice(0,4),...saved.slice(0,5)])];
    const score = t => history.reduce((total,id,i) => {
      const ref = tools.find(k=>k.path===id);
      return total + (id===t.path ? -0.25 : t.type.filter(c=>ref.type.includes(c)).length / (i+1));
    },0);
    const pool = tools.slice().filter(t => !shuffle || !recommended.includes(t));
    if (shuffle) {
      for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    } else pool.sort((a,b)=>score(b)-score(a));
    recommended = pool.filter((t,i) => pool.findIndex(x=>x.type[0]===t.type[0])===i).slice(0,3);
    $('picks').innerHTML = recommended.map(t=>markup(t,true)).join('');
  }
  function score(tool,query) {
    if (!query) return 1;
    const title=norm(tool.name), words=norm([tool.name,tool.path,...tool.type,tool.terms,tool.info].join(' '));
    if (title===query || tool.path.toLowerCase()===query) return 200;
    const tokens=query.split(' ').filter(w=>!['a','the','my','file','to','into','an','of','for','how','do','i'].includes(w));
    const clean = tokens.length ? tokens : query.split(' ');
    if (!clean.every(t => words.includes(t))) return 0;
    return (title.includes(query)?40:0)+(words.includes(query)?20:0)+clean.reduce((n,t)=>n+(title.includes(t)?4:1),0);
  }
  function render() {
    const raw = search.value.trim(), q=norm(raw);
    $('recommended').hidden = !!raw || visits || active!=='All';
    $('clear').hidden=!raw;
    $('shortcut').hidden=!!raw;
    $('savedCount').hidden=!saved.length;
    $('savedCount').textContent=saved.length;
    $('allLink').toggleAttribute('aria-current',!visits);
    $('savedLink').toggleAttribute('aria-current',visits);
    $(visits?'savedLink':'allLink').setAttribute('aria-current','page');
    search.placeholder=visits?'Search saved tools':'Search tools, e.g. compress PDF';
    const list = tools.filter(t=>(!visits||saved.includes(t.path))&&(active==='All'||t.type.includes(active)))
      .map(t=>[t,raw&&!q?0:score(t,q)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
    $('listTitle').textContent=visits?'Saved tools':raw?'Search results':active==='All'?'All tools':active==='Files'?'File tools':active+' tools';
    $('amount').textContent=list.length;
    $('countText').textContent=list.length+(list.length===1?' tool':' tools')+' shown';
    $('grid').innerHTML=list.map(([t])=>markup(t)).join('');
    $('empty').hidden=list.length>0;
    if (!list.length) {
      const none=visits&&!saved.length;
      $('empty').querySelector('h3').textContent=none?'No saved tools yet':'No matching tools';
      $('empty').querySelector('p').textContent=none?'Use a bookmark to keep tools on this device.':'Try another keyword or show all categories.';
    }
    for(const btn of $('filters').children) btn.setAttribute('aria-pressed',btn.textContent===active);
  }
  function setView(savedOnly) {
    visits=savedOnly;
    active='All';search.value='';
    render();
  }
  for(const label of categories) {
    const btn=document.createElement('button');btn.textContent=label;
    btn.addEventListener('click',()=>{active=label;render();});
    $('filters').append(btn);
  }
  $('allLink').onclick=()=>setView(false);
  $('savedLink').onclick=()=>setView(true);
  addEventListener('hashchange',()=>setView(location.hash==='#saved'));
  $('reset').onclick=()=>{location.hash='all';setView(false);search.focus();};
  $('shuffle').onclick=()=>picks(true);
  $('clear').onclick=()=>{search.value='';render();search.focus();};
  search.oninput=render;
  $('lookup').onsubmit=e=>{e.preventDefault();const a=$('grid').querySelector('a');if(!a)return;if($('grid').children.length===1)a.click();else a.focus();};
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();search.select();}
    if(e.key==='Escape' && document.activeElement===search){search.value='';render();}
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-tool]'), btn=e.target.closest('[data-save]');
    if(link){
      const id=link.dataset.tool;
      recent=[id,...recent.filter(x=>x!==id)].slice(0,8);
      write('recent',recent);
    }
    if(btn){
      const id=btn.dataset.save, order=Array.from($('grid').querySelectorAll('button')).indexOf(btn);
      saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];
      write('saved',saved);render();
      const next=$('grid').querySelectorAll('button');
      (next[Math.min(order,next.length-1)]||$('reset')).focus({preventScroll:true});
    }
  });
  addEventListener('pageshow',e=>{if(e.persisted){saved=load('saved');recent=load('recent');render();picks();}});
  picks();render();
})();
