import {init,uid,blankPage,loadSource,size,pageCanvas,ocrPages,readQR,printed,pageText,difference,visualFacts,makePDF,Zip} from './engine.js';
const $=id=>document.getElementById(id),el=(p,t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;p.append(e);return e;};
const btn=(p,t,fn)=>{const b=el(p,'button',t);b.type='button';b.onclick=fn;return b;};
const pause=()=>new Promise(r=>setTimeout(r,0)),err=e=>String(e?.message||e);
let pages=[],bookmarks=[],sources=new Map(),selected=new Set(),matches=new Set(),starts=[],history=[],future=[],busy=false,ready=false,cancelled=false,insertMode='',pageDrag=null,selectionAnchor=null,dragSource=null,previewSerial=0,matchCondition='';
function status(s,p){$('status').textContent=s;if(p!==undefined)$('progress').value=p;}
const check=()=>{if(cancelled)throw Error('Cancelled.');};
function control(label){return {check,yield:pause,progress:(n,t)=>status(label+' '+n+' / '+t,100*n/Math.max(t,1))};}
function download(bytes,name,mime){const url=URL.createObjectURL(new Blob([bytes],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function outName(s=$('outputName').value){s=String(s||'organised').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,120);return /\.pdf$/i.test(s)?s:s+'.pdf';}
function snapshot(){return {pages:pages.slice(),bookmarks:bookmarks.slice(),selected:[...selected],starts:starts.map(s=>({...s})),matches:[...matches],matchCondition};}
function restore(s){selectionAnchor=null;pages=s.pages;bookmarks=s.bookmarks;selected=new Set(s.selected);starts=s.starts;matches=new Set(s.matches);matchCondition=s.matchCondition;refresh();}
function save(){history.push(snapshot());if(history.length>40)history.shift();future=[];}
function change(fn){if(busy)return;save();fn();refresh();}
function undo(){if(busy||!history.length)return;future.push(snapshot());restore(history.pop());}
function redo(){if(busy||!future.length)return;history.push(snapshot());restore(future.pop());}
function setBusy(v){if(v)endPageDrag();busy=v;for(const id of ['files','insertFile','clear'])$(id).disabled=v;$('cancel').disabled=!v;for(const b of $('editor').querySelectorAll('button'))b.disabled=v;for(const b of $('thumbs').querySelectorAll('input'))b.disabled=v;if(!v)refresh();}
async function job(label,fn){if(busy)return;if(!ready){status('PDF libraries are not ready. Reload if loading failed.');return;}setBusy(true);cancelled=false;try{status(label,0);await fn();check();status('Done. Review the page workspace and export when ready.',100);}catch(e){status(err(e),0);}finally{setBusy(false);}}
$('cancel').onclick=()=>{cancelled=true;status('Cancelling after current operation…');};
function tab(id){for(const b of document.querySelectorAll('[data-tab]')){const on=b.dataset.tab===id;b.setAttribute('aria-selected',String(on));$(b.dataset.tab).hidden=!on;}}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
function selectedPages(){return pages.filter(p=>selected.has(p.id));}
function selectedOne(){const list=selectedPages();if(list.length!==1)throw Error('Select exactly one page.');return list[0];}
function modify(fn){if(!selectedPages().length){status('Select one or more pages.');return;}change(()=>{pages=pages.map(p=>selected.has(p.id)?fn(p):p);});}
function selectWhere(fn){selected=new Set(pages.filter(fn).map(p=>p.id));selectionAnchor=null;refresh();}
function optionList(id,values){const s=$(id),v=s.value;s.replaceChildren();for(const [value,label] of values){el(s,'option',label).value=value;}if(values.some(x=>x[0]===v))s.value=v;}
function thumbPaint(canvas,p){const [w,h]=size(p),scale=Math.min(1,140/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);if(p.thumb){const im=new Image();im.onload=()=>{const a=p.crop,x=a[0]*im.width,y=a[1]*im.height,iw=(a[2]-a[0])*im.width,ih=(a[3]-a[1])*im.height,sw=Math.abs(p.rotation)%180===90;ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(p.rotation*Math.PI/180);ctx.drawImage(im,x,y,iw,ih,-(sw?canvas.height:canvas.width)/2,-(sw?canvas.width:canvas.height)/2,sw?canvas.height:canvas.width,sw?canvas.width:canvas.height);ctx.restore();};im.src=p.thumb;}else if(p.kind==='toc'||p.kind==='index'){ctx.fillStyle='#333';ctx.font='bold 12px sans-serif';ctx.fillText(p.kind==='toc'?'Contents':'Page index',6,18);ctx.font='8px sans-serif';p.entries.slice(0,12).forEach((e,i)=>ctx.fillText(e.title.slice(0,24),6,32+i*8));}}

function reorderAt(list,ids,slot){
 const moving=list.filter(p=>ids.has(p.id));
 const remaining=list.filter(p=>!ids.has(p.id));
 const at=list.slice(0,slot).filter(p=>!ids.has(p.id)).length;
 return [...remaining.slice(0,at),...moving,...remaining.slice(at)];
}
function paintSelection(){
 for(const card of $('thumbs').children){
  const on=selected.has(card.dataset.pageId);
  card.classList.toggle('selected',on);
  const c=card.querySelector('input[type=checkbox]');if(c)c.checked=on;
  const frame=card.querySelector('.page-frame');if(frame)frame.setAttribute('aria-pressed',String(on));
 }
 summary();
}
function pickPage(id,e,checkbox=false){
 if(busy)return;
 const a=pages.findIndex(p=>p.id===selectionAnchor),b=pages.findIndex(p=>p.id===id);
 if(b<0)return;
 if(e.shiftKey&&a>=0){
  const range=pages.slice(Math.min(a,b),Math.max(a,b)+1).map(p=>p.id);
  selected=new Set(e.ctrlKey||e.metaKey?[...selected,...range]:range);
 }else{
  if(checkbox||e.ctrlKey||e.metaKey){if(selected.has(id))selected.delete(id);else selected.add(id);}
  else selected=new Set([id]);
  selectionAnchor=id;
 }
 paintSelection();
}
const dragStyle=document.createElement('style');
dragStyle.textContent=`
#thumbs{overscroll-behavior:contain}
#thumbs .thumb{position:relative;user-select:none;-webkit-user-select:none}
#thumbs .thumb .page-frame{cursor:grab}
#thumbs .thumb .page-frame:focus-visible,#thumbs .drag-grip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#thumbs .drag-grip{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:36px;margin:7px 0;padding:5px 7px;border:1px solid var(--rule);background:var(--tile);border-radius:7px;cursor:grab;touch-action:none;font-weight:650;color:var(--ink)}
#thumbs .drag-grip:active,#thumbs.is-reordering,#thumbs.is-reordering .thumb,#thumbs.is-reordering .page-frame{cursor:grabbing}
#thumbs .thumb.dragging{opacity:.42}
#thumbs .thumb.drop-before::after,#thumbs .thumb.drop-after::after{content:'';position:absolute;z-index:3;pointer-events:none;background:var(--accent);width:5px;top:3px;bottom:3px;border-radius:4px;box-shadow:0 0 0 2px var(--paper)}
#thumbs .thumb.drop-before::after{left:0}
#thumbs .thumb.drop-after::after{right:0}
#thumbs.single-column .thumb.drop-before::after,#thumbs.single-column .thumb.drop-after::after{width:auto;height:5px;left:3px;right:3px}
#thumbs.single-column .thumb.drop-before::after{top:0;bottom:auto}
#thumbs.single-column .thumb.drop-after::after{bottom:0;top:auto}
.page-drag-help{margin:12px 0 8px;font-size:14px;color:var(--muted)}
.page-drag-help strong{color:var(--ink)}
.page-drag-note{position:fixed;z-index:10000;pointer-events:none;max-width:min(240px,90vw);padding:8px 12px;border-radius:9px;background:var(--tile);color:var(--ink);border:2px solid var(--accent);box-shadow:0 4px 18px #0003;font-size:13px;font-weight:700}
`;
document.head.append(dragStyle);
const pageGrid=$('thumbs');
const dragHelp=document.createElement('p');dragHelp.className='page-drag-help';
dragHelp.innerHTML='<strong>Drag pages to rearrange them.</strong> Click a page to select it; Shift-click another to select all pages in between. Use the checkboxes to select multiple pages. Drag any selected page to move the whole selection, or drag an unselected page to move only that page. On a touchscreen, use the drag handle.';
pageGrid.before(dragHelp);
let ignorePageClick=false;
function clearDropMark(d){
 if(d.mark){d.mark.classList.remove('drop-before','drop-after');d.mark=null;}
}
function locateDrop(d){
 const grid=pageGrid,r=grid.getBoundingClientRect(),x=d.x,y=d.y;
 if(x<r.left||x>r.right||y<Math.max(0,r.top)||y>Math.min(innerHeight,r.bottom)){clearDropMark(d);d.slot=null;d.note.textContent=d.ids.size+' page'+(d.ids.size===1?'':'s')+' · drag into the page grid';return;}
 const cards=grid.children;
 const columns=getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
 const vertical=columns===1;
 grid.classList.toggle('single-column',vertical);
 let card=document.elementFromPoint(x,y)?.closest('.thumb');
 if(!card||card.parentElement!==grid){
  let best=Infinity;card=null;
  for(const c of cards){
   const b=c.getBoundingClientRect();
   if(b.bottom<r.top||b.top>r.bottom)continue;
   const dx=Math.max(b.left-x,0,x-b.right),dy=Math.max(b.top-y,0,y-b.bottom);
   const distance=dx*dx+dy*dy;
   if(distance<best){best=distance;card=c;}
  }
 }
 if(!card){clearDropMark(d);d.slot=null;return;}
 const b=card.getBoundingClientRect(),i=Number(card.dataset.pageIndex);
 const after=vertical?y>(b.top+b.bottom)/2:x>(b.left+b.right)/2;
 const slot=i+(after?1:0);
 if(d.mark!==card||d.slot!==slot){clearDropMark(d);card.classList.add(after?'drop-after':'drop-before');d.mark=card;}
 d.slot=slot;
 d.note.textContent=d.ids.size+' page'+(d.ids.size===1?'':'s')+' · '+(slot===0?'move to beginning':slot===pages.length?'move to end':after?'after page '+slot:'before page '+(slot+1));
}
function positionDragNote(d){
 d.note.style.left=Math.max(4,Math.min(d.x+14,innerWidth-d.note.offsetWidth-4))+'px';
 d.note.style.top=Math.max(4,Math.min(d.y+16,innerHeight-d.note.offsetHeight-4))+'px';
}
function dragScroll(d){
 if(pageDrag!==d||!d.active)return;
 const r=pageGrid.getBoundingClientRect(),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);
 if(d.x>=r.left&&d.x<=r.right&&d.y>=top-18&&d.y<=bottom+18){
  const edge=Math.min(65,(bottom-top)/3);
  const speed=d.y<top+edge?-Math.ceil(Math.min(1,(top+edge-d.y)/Math.max(1,edge))*22):d.y>bottom-edge?Math.ceil(Math.min(1,(d.y-bottom+edge)/Math.max(1,edge))*22):0;
  if(speed){const old=pageGrid.scrollTop;pageGrid.scrollTop+=speed;
   if(pageGrid.scrollTop===old&&((speed<0&&top<24)||(speed>0&&bottom>innerHeight-24)))window.scrollBy(0,speed);
   locateDrop(d);
  }
 }
 d.raf=requestAnimationFrame(()=>dragScroll(d));
}
function endPageDrag(commit=false){
 const d=pageDrag;if(!d)return;
 pageDrag=null;
 if(d.raf)cancelAnimationFrame(d.raf);
 clearDropMark(d);d.note?.remove();pageGrid.classList.remove('is-reordering');
 for(const card of pageGrid.children)card.classList.remove('dragging');
 if(d.capture?.hasPointerCapture(d.pointerId))d.capture.releasePointerCapture(d.pointerId);
 if(!d.active)return;
 ignorePageClick=true;
 if(!commit||busy||d.slot===null)return;
 const next=reorderAt(pages,d.ids,d.slot);
 if(next.every((p,i)=>p.id===pages[i].id))return;
 const scroll=pageGrid.scrollTop;
 change(()=>{pages=next;selected=new Set(d.ids);selectionAnchor=d.id;});
 pageGrid.scrollTop=scroll;
 const first=pages.findIndex(p=>d.ids.has(p.id))+1;
 status('Moved '+d.ids.size+' page'+(d.ids.size===1?'':'s')+' to position '+first+'. Undo is available.');
}
pageGrid.addEventListener('pointerdown',e=>{
 if(busy||pageDrag||!e.isPrimary||e.button!==0)return;
 ignorePageClick=false;
 const card=e.target.closest('.thumb');if(!card)return;
 const grip=e.target.closest('.drag-grip');
 if(!grip&&e.target.closest('button,input,label'))return;
 if(e.pointerType==='touch'&&!grip)return;
 if(e.shiftKey||e.ctrlKey||e.metaKey)return;
 pageDrag={id:card.dataset.pageId,pointerId:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,active:false,slot:null,capture:e.target};
 try{e.target.setPointerCapture(e.pointerId);}catch{}
});
window.addEventListener('pointermove',e=>{
 const d=pageDrag;if(!d||e.pointerId!==d.pointerId)return;
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  if(Math.hypot(d.x-d.startX,d.y-d.startY)<6)return;
  if(busy){endPageDrag();return;}
  d.active=true;
  d.ids=selected.has(d.id)?new Set(pages.filter(p=>selected.has(p.id)).map(p=>p.id)):new Set([d.id]);
  for(const c of pageGrid.children)c.classList.toggle('dragging',d.ids.has(c.dataset.pageId));
  pageGrid.classList.add('is-reordering');
  d.note=document.createElement('div');d.note.className='page-drag-note';d.note.setAttribute('aria-hidden','true');document.body.append(d.note);
  d.raf=requestAnimationFrame(()=>dragScroll(d));
 }
 if(e.cancelable)e.preventDefault();
 locateDrop(d);positionDragNote(d);
},{passive:false});
window.addEventListener('pointerup',e=>{
 const d=pageDrag;if(!d||e.pointerId!==d.pointerId)return;
 if(d.active){d.x=e.clientX;d.y=e.clientY;locateDrop(d);}
 endPageDrag(true);
});
window.addEventListener('pointercancel',e=>{if(pageDrag?.pointerId===e.pointerId)endPageDrag();});
window.addEventListener('blur',()=>endPageDrag());
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&pageDrag){e.preventDefault();endPageDrag();}});
pageGrid.addEventListener('click',e=>{if(ignorePageClick&&e.detail!==0){ignorePageClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
pageGrid.addEventListener('dragstart',e=>e.preventDefault());
function renderThumbs(){
 endPageDrag();
 const grid=$('thumbs');grid.replaceChildren();
 pages.forEach((p,i)=>{
  const card=el(grid,'article');card.className='thumb'+(selected.has(p.id)?' selected':'');card.id='page-'+p.id;card.dataset.pageId=p.id;card.dataset.pageIndex=String(i);
  const label=el(card,'label'),c=el(label,'input');c.type='checkbox';c.checked=selected.has(p.id);c.disabled=busy;
  c.addEventListener('click',e=>{pickPage(p.id,e,true);});el(label,'span','Page '+(i+1));
  const frame=el(card,'div');frame.className='page-frame';frame.style.cssText='height:150px;background:white;display:flex;align-items:center;justify-content:center;border-radius:5px;overflow:hidden';frame.tabIndex=busy?-1:0;frame.setAttribute('role','button');frame.setAttribute('aria-label','Select page '+(i+1));frame.setAttribute('aria-pressed',String(selected.has(p.id)));
  const can=el(frame,'canvas');can.style.cssText='max-width:100%;max-height:100%;object-fit:contain';thumbPaint(can,p);
  frame.onclick=e=>pickPage(p.id,e);frame.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickPage(p.id,e);}};
  const grip=btn(card,'⠿ Drag to move',e=>{if(!selected.has(p.id)||e.shiftKey||e.ctrlKey||e.metaKey)pickPage(p.id,e);});grip.className='drag-grip';grip.disabled=busy;grip.setAttribute('aria-label','Drag page '+(i+1)+' or selected pages to move');grip.title='Drag to move; selected pages move together';
  const source=sources.get(p.source);el(card,'p',source?source.name+' · '+(p.index+1):p.kind==='blank'?'Blank page':p.kind==='toc'?'Contents page':'Index page');
  const [w,h]=size(p);el(card,'p',Math.round(w)+' × '+Math.round(h)+' pt'+(p.hidden?' · Hidden':'')+(p.stamps.length?' · Stamped':'')+(matches.has(p.id)?' · Match':''));
  const bar=el(card,'div');bar.className='buttons';btn(bar,'Preview',()=>{selected=new Set([p.id]);selectionAnchor=p.id;refresh();tab('edit');preview();});btn(bar,'←',()=>moveSingle(i,-1));btn(bar,'→',()=>moveSingle(i,1));btn(bar,'×',()=>change(()=>{pages=pages.filter(q=>q.id!==p.id);selected.delete(p.id);}));
 });
}
function moveSingle(i,d){if(i+d<0||i+d>=pages.length)return;change(()=>{const a=pages.slice();[a[i],a[i+d]]=[a[i+d],a[i]];pages=a;});}
function summary(){$('summary').textContent=pages.length+' pages · '+selectedPages().length+' selected · '+pages.filter(p=>p.hidden).length+' hidden in reading copy';$('fileCount').textContent=new Set(pages.map(p=>p.source).filter(Boolean)).size+' source files · '+pages.length+' pages';$('undo').disabled=busy||!history.length;$('redo').disabled=busy||!future.length;}
function renderSources(){const ids=[...new Set(pages.map(p=>p.source).filter(Boolean))],list=$('sources');list.replaceChildren();for(const id of ids){const s=sources.get(id),li=el(list,'li',s.name+' ('+pages.filter(p=>p.source===id).length+' pages)');li.draggable=!busy;li.ondragstart=e=>{dragSource=id;e.dataTransfer.setData('text/plain',id);};li.ondragend=()=>dragSource=null;li.ondragover=e=>{if(dragSource)e.preventDefault();};li.ondrop=e=>{if(!dragSource||dragSource===id)return;e.preventDefault();const from=ids.indexOf(dragSource),to=ids.indexOf(id);dragSource=null;if(from<0||to<0)return;const order=ids.slice();order.splice(to,0,order.splice(from,1)[0]);change(()=>{const others=pages.filter(p=>!p.source);pages=order.flatMap(k=>pages.filter(p=>p.source===k)).concat(others);});};}
 const values=ids.map(id=>[id,sources.get(id).name]);optionList('front',values);optionList('back',values);if(values.length>1&&$('front').value===$('back').value)$('back').selectedIndex=1;}
function rangeList(){const table=$('ranges');table.replaceChildren();const live=starts.map(x=>({...x,n:pages.findIndex(p=>p.id===x.id)+1})).filter(x=>x.n>0).sort((a,b)=>a.n-b.n);if(pages.length&&!live.some(x=>x.n===1))live.unshift({id:pages[0].id,n:1,title:'Part 1'});$('starts').value=live.map(x=>x.n).join(', ');live.forEach((r,i)=>{const tr=el(table,'tr');el(tr,'td',i+1);el(tr,'td',r.n+'–'+(live[i+1]?live[i+1].n-1:pages.length));el(tr,'td',r.title||'Boundary');});return live;}
function renderMatches(){const box=$('matches');box.replaceChildren();const table=el(box,'table'),head=el(el(table,'thead'),'tr');for(const t of ['Include','Page','Source','Reason'])el(head,'th',t);const body=el(table,'tbody');pages.forEach((p,i)=>{if(!matches.has(p.id))return;const tr=el(body,'tr'),c=el(el(tr,'td'),'input');c.type='checkbox';c.checked=true;c.onchange=()=>{matches.delete(p.id);refresh();};el(tr,'td',i+1);el(tr,'td',sources.get(p.source)?.name||p.kind);el(tr,'td',matchCondition);});$('matchSummary').textContent=pages.filter(p=>matches.has(p.id)).length+' matching pages · '+matchCondition;}
function renderBookmarks(){const table=$('bookmarkRows');table.replaceChildren();for(const b of bookmarks){const n=pages.findIndex(p=>p.id===b.target)+1;if(!n)continue;const tr=el(table,'tr'),title=el(el(tr,'td'),'input');title.value=b.title;title.setAttribute('aria-label','Bookmark title');title.onchange=()=>change(()=>{bookmarks=bookmarks.map(x=>x.id===b.id?{...x,title:title.value}:x);});const target=el(el(tr,'td'),'input');target.type='number';target.min=1;target.max=pages.length;target.value=n;target.setAttribute('aria-label','Bookmark target page');target.onchange=()=>{const p=pages[+target.value-1];if(p)change(()=>{bookmarks=bookmarks.map(x=>x.id===b.id?{...x,target:p.id}:x);});};const level=el(el(tr,'td'),'input');level.type='number';level.min=0;level.max=8;level.value=b.level;level.setAttribute('aria-label','Outline level');level.onchange=()=>change(()=>{bookmarks=bookmarks.map(x=>x.id===b.id?{...x,level:Math.min(8,Math.max(0,+level.value||0))}:x);});btn(el(tr,'td'),'Remove',()=>change(()=>{bookmarks=bookmarks.filter(x=>x.id!==b.id);}));}}
function refresh(){const ids=new Set(pages.map(p=>p.id));selected=new Set([...selected].filter(x=>ids.has(x)));matches=new Set([...matches].filter(x=>ids.has(x)));$('editor').hidden=!pages.length&&!history.length;renderThumbs();renderSources();rangeList();renderMatches();renderBookmarks();summary();}
async function load(items,mode='append'){const list=[...items].filter(f=>/\.pdf$|\.png$|\.jpe?g$/i.test(f.name)||['application/pdf','image/png','image/jpeg'].includes(f.type));if(!list.length){status('Choose PDF, PNG or JPEG files.');return;}let target=null;if(mode==='replace'){try{target=selectedOne();}catch(e){status(err(e));return;}}const insertion=mode==='insert'?Math.max(-1,...pages.map((p,i)=>selected.has(p.id)?i:-1))+1:pages.length;await job('Loading files…',async()=>{const loaded=[],errors=[];for(const f of list){check();try{const src=await loadSource(f,control('Reading '+f.name));sources.set(src.id,src);loaded.push(src);}catch(e){if(cancelled)throw e;errors.push(f.name+': '+err(e));}}check();if(!loaded.length)throw Error(errors.join(' • ')||'No readable files.');save();const add=loaded.flatMap(s=>s.pages),b=loaded.flatMap(s=>s.bookmarks);
 if(mode==='replace'){const i=pages.findIndex(p=>p.id===target.id),p=add[0];if(i<0)throw Error('Target page missing.');const replacement={...p,id:target.id,aliases:[...(target.aliases||[]),target.origin].filter(Boolean)};pages=pages.slice();pages.splice(i,1,replacement);bookmarks=bookmarks.concat(b.filter(x=>x.target===p.id).map(x=>({...x,target:target.id})));selected=new Set([target.id]);if(add.length>1)errors.push('Replacement uses only the first page of the selected file.');}
 else{pages=pages.slice();pages.splice(insertion,0,...add);bookmarks=bookmarks.concat(b);selected=new Set(add.map(p=>p.id));selectionAnchor=null;}refresh();if(errors.length)$('exportNote').textContent=errors.join(' • ');});}
$('files').onchange=e=>{load(e.target.files);e.target.value='';};$('insertFile').onchange=e=>{load(e.target.files,insertMode);e.target.value='';};$('insert').onclick=()=>{insertMode='insert';$('insertFile').click();};$('replace').onclick=()=>{if(selectedPages().length!==1){status('Select exactly one page to replace.');return;}insertMode='replace';$('insertFile').click();};
for(const ev of ['dragenter','dragover'])$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('drag');});for(const ev of ['dragleave','drop'])$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('drag');if(ev==='drop')load(e.dataTransfer.files);});
$('clear').onclick=()=>{if(busy)return;if(pages.length&&!confirm('Clear this project and its undo history?'))return;pages=[];bookmarks=[];sources.clear();selected.clear();selectionAnchor=null;matches.clear();starts=[];history=[];future=[];matchCondition='';previewSerial++;$('previewBox').hidden=true;refresh();status('Choose files.',0);};
$('undo').onclick=undo;$('redo').onclick=redo;$('selectAll').onclick=()=>selectWhere(()=>true);$('selectNone').onclick=()=>selectWhere(()=>false);$('selectOdd').onclick=()=>selectWhere((p,i)=>i%2===0);$('selectEven').onclick=()=>selectWhere((p,i)=>i%2===1);
function parseRange(s){const set=new Set();for(const t of s.split(/[,;\s]+/).filter(Boolean)){const m=t.match(/^(\d+)(?:-(\d+))?$/);if(!m)throw Error('Invalid page range: '+t);const a=+m[1],b=+(m[2]||m[1]);if(a<1||b<a||b>pages.length)throw Error('Page range outside document: '+t);for(let i=a;i<=b;i++)set.add(i);}return set;}
$('selectRange').onclick=()=>{try{const s=parseRange($('range').value);selectWhere((p,i)=>s.has(i+1));}catch(e){status(err(e));}};
$('go').onclick=()=>{const p=pages[+$('jump').value-1];if(p){selected=new Set([p.id]);selectionAnchor=p.id;refresh();$('page-'+p.id)?.scrollIntoView({block:'nearest'});}};
$('remove').onclick=()=>change(()=>{pages=pages.filter(p=>!selected.has(p.id));selected.clear();});
$('duplicate').onclick=()=>change(()=>{const added=[];pages=pages.flatMap(p=>{if(!selected.has(p.id))return [p];const copy={...p,id:uid(),aliases:[],stamps:[...p.stamps]};added.push(copy.id);return [p,copy];});selected=new Set(added);});
$('left').onclick=()=>modify(p=>({...p,rotation:(p.rotation+270)%360}));$('right').onclick=()=>modify(p=>({...p,rotation:(p.rotation+90)%360}));
$('moveUp').onclick=()=>change(()=>{const a=pages.slice();for(let i=1;i<a.length;i++)if(selected.has(a[i].id)&&!selected.has(a[i-1].id))[a[i-1],a[i]]=[a[i],a[i-1]];pages=a;});
$('moveDown').onclick=()=>change(()=>{const a=pages.slice();for(let i=a.length-2;i>=0;i--)if(selected.has(a[i].id)&&!selected.has(a[i+1].id))[a[i],a[i+1]]=[a[i+1],a[i]];pages=a;});
$('reverse').onclick=()=>change(()=>{const a=selectedPages().reverse();let i=0;pages=pages.map(p=>selected.has(p.id)?a[i++]:p);});
$('blank').onclick=()=>change(()=>{const i=Math.max(-1,...pages.map((p,i)=>selected.has(p.id)?i:-1)),ref=pages[i],b=blankPage(...(ref?size(ref):[595.28,841.89]));pages=pages.slice();pages.splice(i<0?pages.length:i+1,0,b);selected=new Set([b.id]);});
$('interleave').onclick=()=>{const a=$('front').value,b=$('back').value;if(!a||!b||a===b){status('Choose two different source files.');return;}change(()=>{const first=pages.filter(p=>p.source===a),second=pages.filter(p=>p.source===b);if($('reverseBack').checked)second.reverse();const combined=[];for(let i=0;i<Math.max(first.length,second.length);i++){if(first[i])combined.push(first[i]);if(second[i])combined.push(second[i]);}const at=pages.findIndex(p=>p.source===a||p.source===b),remaining=pages.filter(p=>p.source!==a&&p.source!==b);remaining.splice(at,0,...combined);pages=remaining;selected=new Set(combined.map(p=>p.id));});};
function percent(id){return Math.max(0,Math.min(95,Number($(id).value)||0))/100;}
$('cropApply').onclick=()=>{const l=percent('cropL'),r=percent('cropR'),t=percent('cropT'),b=percent('cropB');if(l+r>=.99||t+b>=.99){status('Crop leaves no visible area.');return;}modify(p=>({...p,crop:[l,t,1-r,1-b]}));};
$('autoCrop').onclick=()=>modify(p=>({...p,crop:p.meta.bounds||[0,0,1,1]}));$('resetCrop').onclick=()=>modify(p=>({...p,crop:[0,0,1,1]}));
$('gutter').oninput=()=>{$('gutterValue').textContent=$('gutter').value+'%';};$('splitScan').onclick=()=>{if(!selectedPages().length)return;const q=+$('gutter').value/100,rtl=$('rtl').checked;change(()=>{const ids=[];pages=pages.flatMap(p=>{if(!selected.has(p.id)||p.kind==='toc'||p.kind==='index')return [p];const [l,t,r,b]=p.crop,g=l+(r-l)*q;const a={...p,crop:[l,t,g,b]},z={...p,id:uid(),aliases:[],crop:[g,t,r,b]};ids.push(a.id,z.id);return rtl?[{...z,id:a.id,aliases:a.aliases},{...a,id:z.id,aliases:[]}]:[a,z];});selected=new Set(ids);});};
async function preview(){let p;try{p=selectedOne();}catch(e){status(err(e));return;}const seq=++previewSerial;$('previewBox').hidden=false;$('previewNote').textContent='Rendering preview…';try{const c=await pageCanvas(p,sources,1500);if(seq!==previewSerial){c.width=0;return;}const out=$('previewCanvas');out.width=c.width;out.height=c.height;out.getContext('2d').drawImage(c,0,0);c.width=0;$('previewNote').textContent='Page '+(pages.indexOf(p)+1)+' · '+size(p).map(Math.round).join(' × ')+' pt. Crop is visual, not secure redaction.';}catch(e){$('previewNote').textContent=err(e);}}
$('preview').onclick=preview;
const guidance={manual:'Enter start pages: 1, 5, 10.',bookmark:'Uses imported or manually created top-level bookmarks.',dimensions:'Starts a part whenever displayed page dimensions change.',blank:'Starts a part on each blank separator (threshold from cleanup settings).',heading:'Matches large heading text; optional case-insensitive regular expression in rule value.',invoice:'Recognises invoice headings / invoice number; optional custom regular expression.',account:'Extracts account number via first capture group; optional custom regex.',chapter:'Recognises chapter or part title near top; optional custom regex.',reset:'Detects printed page number decreasing or resetting to 1.',header:'Compares running headers; optional regular expression removes variable text before comparing.',qr:'Decodes QR codes locally; optional substring to match decoded contents.',orientation:'Starts a new part when portrait/landscape orientation changes.',phrase:'Case-insensitive phrase in searchable or OCR text.',colour:'Detects strongly coloured separator pages; optional red, green, blue, yellow or #RRGGBB.',cover:'Suggests sparse cover/title pages with large heading or scan-like artwork; optional title regex.',field:'Exact or partial form-field name; splits when its value changes.',logo:'Select a reference page number (default 1). Compares top-quarter image fingerprints; visually confirm results.'};
$('rule').onchange=()=>{$('ruleHelp').textContent=guidance[$('rule').value];};$('rule').onchange();
function regex(s,fallback){return new RegExp(s||fallback,'i');}
function norm(s){return String(s||'').trim().replace(/\s+/g,' ').toLowerCase();}
function threshold(id,def,min,max){const x=Number($(id).value);return Number.isFinite(x)?Math.max(min,Math.min(max,x)):def;}
function headings(p){return [...(p.meta.headings||[]),...(p.meta.ocrHeadings||[])];}
function header(p){return p.meta.header||p.meta.ocrHeader||'';}function footer(p){return p.meta.footer||p.meta.ocrFooter||'';}
function blank(p,meta=p.meta){return Number.isFinite(meta.ink)&&meta.ink<=threshold('blankThreshold',.25,0,50);}
function colorMatches(p,value){if((p.meta.saturation||0)<35)return false;if(!value)return true;const named={red:'#ff0000',green:'#00aa00',blue:'#0000ff',yellow:'#ffff00'};const v=named[value.toLowerCase()]||value;if(!/^#[0-9a-f]{6}$/i.test(v))throw Error('Use a colour name or #RRGGBB.');const a=[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),b=p.meta.rgb||[255,255,255];const n=x=>{const m=Math.min(...x),d=Math.max(...x)-m||1;return x.map(v=>(v-m)/d);};return difference(n(a),n(b))<.3;}
async function boundaryDetect(){const rule=$('rule').value,value=$('ruleValue').value.trim();await job('Detecting boundaries…',async()=>{if(!pages.length)return;if($('ocrMissing').checked&&['heading','invoice','account','chapter','reset','header','phrase','cover'].includes(rule))await ocrPages(pages,sources,$('language').value.trim()||'eng',control('Recognising scan text'));
 const out=[{id:pages[0].id,title:'Start of document'}],seen=new Set([pages[0].id]);const add=(p,t)=>{if(!seen.has(p.id)){seen.add(p.id);out.push({id:p.id,title:t});}else if(p===pages[0])out[0].title=t;};let prior=null;
 const rx=['heading','invoice','account','chapter','header','cover'].includes(rule)&&value?regex(value,''):null;
 if(rule==='manual'){for(const n of parseRange(value||$('starts').value))add(pages[n-1],'Manual boundary');}
 else if(rule==='bookmark'){for(const b of bookmarks)if(b.level===0){const p=pages.find(p=>p.id===b.target);if(p)add(p,b.title);}}
 else for(let i=0;i<pages.length;i++){check();status('Detecting '+rule+' — page '+(i+1),100*(i+1)/pages.length);const p=pages[i],text=pageText(p),h=headings(p),s=size(p),meta=['blank','colour','cover','logo'].includes(rule)?await visualFacts(p,sources):p.meta;let hit=false,title='',current=null;
 switch(rule){
 case 'dimensions':current=s.map(n=>Math.round(n)).join(' × ');hit=prior!==null&&current!==prior;title='Page size '+current;break;
 case 'blank':hit=blank(p,meta);title='Blank separator';break;
 case 'heading':{const x=h.find(t=>t.size>=threshold('headingSize',18,1,500)&&(!rx||rx.test(t.text)));hit=!!x;title=x?.text||'';break;}
 case 'invoice':{const x=(rx||/^\s*(?:tax\s+)?invoice\b|\binvoice\s*(?:no\.?|number|#)\s*[:#]?\s*[\w/-]+/i).exec([header(p),...h.map(x=>x.text),text.slice(0,400)].join(' '));const inv=text.match(/\binvoice\s*(?:no\.?|number|#)\s*[:#]?\s*([\w/-]+)/i);current=inv?.[1]||null;hit=!!x&&(!current||current!==prior);title=inv?'Invoice '+inv[1]:'Invoice heading';break;}
 case 'account':{const x=(rx||/\b(?:account|a\/c)\s*(?:no\.?|number|#)?\s*[:#]?\s*([A-Z0-9][A-Z0-9 -]{2,25})/i).exec(text);current=x?norm(x[1]||x[0]):null;hit=current!==null&&prior!==null&&current!==prior;title='Account '+current;break;}
 case 'chapter':{const x=(rx||/\b(?:chapter|part|section)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five)\b/i).exec([header(p),...h.map(x=>x.text)].join(' '));hit=!!x;title=x?.[0]||'';break;}
 case 'reset':current=printed(p);hit=current!==null&&prior!==null&&current<prior;title='Printed numbering reset to '+current;break;
 case 'header':current=norm(header(p));if(rx)current=current.replace(new RegExp(value,'gi'),'');else current=current.replace(/\d+/g,'#');hit=!!current&&prior!==null&&current!==prior;title='Header: '+header(p);break;
 case 'qr':{const x=await readQR(p,sources);hit=!!x&&(!value||x.toLowerCase().includes(value.toLowerCase()));title='QR: '+x.slice(0,120);break;}
 case 'orientation':current=s[0]>s[1]?'Landscape':'Portrait';hit=prior!==null&&current!==prior;title=current;break;
 case 'phrase':if(!value)throw Error('Enter a phrase.');hit=text.toLowerCase().includes(value.toLowerCase());title='Phrase: '+value;break;
 case 'colour':hit=colorMatches({...p,meta},value);title='Colour divider';break;
 case 'cover':{const large=h.some(t=>t.size>=threshold('headingSize',18,1,500));hit=rx?rx.test(text):(/\b(?:cover|title page|report|file no\.?|case file)\b/i.test(text.slice(0,250))||((large||!p.meta.selectable&&meta.ink>4)&&text.trim().length<220&&meta.ink<65));title=h[0]?.text||'Possible scanned cover';break;}
 case 'field':{if(!value)throw Error('Enter a form-field name.');const k=Object.keys(p.meta.fields||{}).find(k=>k.toLowerCase().includes(value.toLowerCase()));current=k===undefined?null:p.meta.fields[k];hit=current!==null&&prior!==null&&current!==prior;title=value+': '+current;break;}
 case 'logo':{const ref=pages[Math.max(0,(Number(value)||1)-1)];if(!ref)throw Error('Reference page not found.');const refMeta=await visualFacts(ref,sources);if(!refMeta.logo||refMeta.logo.every(x=>x>245))throw Error('Reference top quarter has no detectable artwork.');hit=difference(refMeta.logo,meta.logo)<6;title='Matching top-quarter logo';break;}
 }if(hit)add(p,title||'Suggested boundary');if(current!==null&&current!=='')prior=current;await pause();}
 check();save();starts=out;rangeList();});}
$('detect').onclick=boundaryDetect;
$('applyStarts').onclick=()=>{try{const s=parseRange($('starts').value);change(()=>{starts=[...s].sort((a,b)=>a-b).map(n=>({id:pages[n-1].id,title:starts.find(x=>x.id===pages[n-1].id)?.title||'Manual boundary'}));});}catch(e){status(err(e));}};
$('ocrSort').onclick=()=>job('Recognising printed page numbers…',async()=>{await ocrPages(pages,sources,$('language').value.trim()||'eng',control('OCR'));check();save();const ranked=pages.map((p,i)=>({p,i,n:printed(p)}));ranked.sort((a,b)=>(a.n===null)-(b.n===null)||(a.n??0)-(b.n??0)||a.i-b.i);pages=ranked.map(x=>x.p);$('exportNote').textContent='Sorted recognised numbers ascending; unrecognised pages remain at the end. Verify the order.';});
$('suggest').onclick=()=>change(()=>{for(const r of rangeList())if(!bookmarks.some(b=>b.target===r.id&&b.level===0))bookmarks.push({id:uid(),title:r.title||'Part '+r.n,target:r.id,level:0});});
$('restart').onclick=()=>change(()=>{const a=new Set(rangeList().map(r=>r.id));let n=0;pages=pages.map(p=>{if(a.has(p.id))n=0;return {...p,number:++n};});});
async function pdfExport(list,name){await job('Creating PDF…',async()=>{const bytes=await makePDF(list,sources,bookmarks,control('Writing page'));check();download(bytes,outName(name),'application/pdf');});}
$('splitZip').onclick=()=>job('Creating split PDFs…',async()=>{const ranges=rangeList(),zip=new Zip();for(let i=0;i<ranges.length;i++){check();const a=ranges[i].n-1,b=ranges[i+1]?ranges[i+1].n-1:pages.length;const bytes=await makePDF(pages.slice(a,b),sources,bookmarks,control('Part '+(i+1)+' page'));zip.file('part-'+String(i+1).padStart(3,'0')+'.pdf',bytes);}check();const bytes=await zip.generateAsync({type:'uint8array'});check();download(bytes,outName().replace(/\.pdf$/i,'')+'-parts.zip','application/zip');});
function matchList(){return pages.filter(p=>matches.has(p.id));}
$('find').onclick=()=>job('Finding matching pages…',async()=>{const condition=$('condition').value,q=$('query').value.trim(),found=new Set(),old=[];if($('searchOCR').checked&&['search','footer'].includes(condition))await ocrPages(pages,sources,$('language').value.trim()||'eng',control('OCR'));const marked=new Set(bookmarks.map(b=>b.target));
 for(let i=0;i<pages.length;i++){check();const p=pages[i],a=p.meta.ann||[],s=size(p),meta=['blank','duplicate','colour','handwriting'].includes(condition)?await visualFacts(p,sources):p.meta;let yes=false;switch(condition){
 case 'blank':yes=blank(p,meta);break;
 case 'duplicate':yes=!blank(p,meta)&&old.some(x=>Math.abs(x.ratio-s[0]/s[1])<.02&&difference(x.gray,meta.gray)<=threshold('duplicateTolerance',2,0,30));if(!blank(p,meta)&&meta.gray)old.push({ratio:s[0]/s[1],gray:meta.gray});break;
 case 'landscape':yes=s[0]>s[1];break;
 case 'oversized':yes=Math.max(...s)>threshold('oversize',842,1,100000);break;
 case 'comments':yes=a.some(x=>x.contents||['Text','FreeText','Popup'].includes(x.subtype));break;
 case 'notext':yes=!p.meta.selectable;break;
 case 'colour':yes=(meta.colour||0)>.1;break;
 case 'search':if(!q)throw Error('Enter text to search.');yes=pageText(p).toLowerCase().includes(q.toLowerCase());break;
 case 'annotated':yes=a.length>0;break;
 case 'unfilled':yes=a.some(x=>x.fieldType&&(x.fieldValue===null||x.fieldValue===undefined||x.fieldValue===''||x.fieldValue==='Off'||Array.isArray(x.fieldValue)&&!x.fieldValue.length));break;
 case 'external':yes=a.some(x=>!!x.url);break;
 case 'attachment':yes=a.some(x=>x.file||x.subtype==='FileAttachment');break;
 case 'unbookmarked':yes=!marked.has(p.id);break;
 case 'handwriting':yes=a.some(x=>x.subtype==='Ink'||x.subtype==='FreeText'&&/handwrit/i.test(x.contents))||(!p.meta.selectable&&(meta.pen||0)>.08&&(meta.pen||0)<8&&(meta.colour||0)<10);break;
 case 'footer':yes=q?!footer(p).toLowerCase().includes(q.toLowerCase()):!footer(p).trim();break;
 }if(yes)found.add(p.id);if(i%25===0){status('Checking page '+(i+1),100*(i+1)/pages.length);await pause();}}check();save();matches=found;matchCondition=$('condition').selectedOptions[0].textContent+(condition==='handwriting'?' (ink annotations or possible coloured pen marks)':condition==='duplicate'?' (visual similarity)':'');selected=new Set(found);});
$('extractMatches').onclick=()=>pdfExport(matchList(),'matching-pages.pdf');$('moveMatches').onclick=()=>change(()=>{pages=pages.filter(p=>!matches.has(p.id)).concat(matchList());});$('stampMatches').onclick=()=>change(()=>{pages=pages.map(p=>matches.has(p.id)?{...p,stamps:[...p.stamps,'REVIEW: '+matchCondition]}:p);});$('hideMatches').onclick=()=>change(()=>{pages=pages.map(p=>matches.has(p.id)?{...p,hidden:!p.hidden}:p);});
function generated(kind,entries){const out=[];for(let i=0;i<entries.length;i+=30)out.push({...blankPage(),kind,entries:entries.slice(i,i+30)});return out;}
$('indexMatches').onclick=()=>{const list=matchList();if(!list.length){status('Find matching pages first.');return;}const entries=list.map(p=>({title:'Page '+(pages.indexOf(p)+1)+' — '+matchCondition,target:p.id,level:0}));pdfExport([...generated('index',entries),...pages],'linked-page-index.pdf');};
$('addBookmark').onclick=()=>{const p=pages[+$('bookmarkPage').value-1],title=$('bookmarkTitle').value.trim();if(!p||!title){status('Enter a title and valid target page.');return;}change(()=>{bookmarks=[...bookmarks,{id:uid(),title,target:p.id,level:Math.min(8,Math.max(0,+$('bookmarkLevel').value||0))}];});};
$('blankBacks').onclick=()=>change(()=>{const targets=new Set(bookmarks.filter(b=>b.level===0).map(b=>b.target)),out=[];for(const p of pages){if(targets.has(p.id)&&out.length%2===1)out.push(blankPage(...size(p)));out.push(p);}pages=out;});
$('toc').onclick=()=>{const entries=bookmarks.filter(b=>pages.some(p=>p.id===b.target));if(!entries.length){status('Add or import bookmarks first.');return;}change(()=>{pages=[...generated('toc',entries),...pages];});};
$('exportAll').onclick=()=>pdfExport(pages,outName());$('exportSelected').onclick=()=>pdfExport(selectedPages(),'selected-pages.pdf');$('readingCopy').onclick=()=>pdfExport(pages.filter(p=>!p.hidden),'reading-copy.pdf');
$('exportReport').onclick=()=>download(JSON.stringify({sources:[...sources.values()].map(s=>({id:s.id,name:s.name})),pages:pages.map((p,i)=>({page:i+1,id:p.id,source:sources.get(p.source)?.name,index:p.index+1,kind:p.kind,rotation:p.rotation,crop:p.crop,hidden:p.hidden,stamps:p.stamps,number:p.number,match:matches.has(p.id)})),bookmarks,starts:rangeList()},null,2),'organise-pdf-project.json','application/json');
try{await init();ready=true;status('Choose PDFs or images.',0);}catch(e){status('Could not load PDF libraries. Check your connection and reload: '+err(e),0);}
