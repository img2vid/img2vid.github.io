// img2vid Repair PDF: local processing, no document upload.
const $=id=>document.getElementById(id);
const LIB='https://cdn.jsdelivr.net/npm/';
const pdfjsRoot=LIB+'pdfjs-dist@4.10.38/';
let P,J,file=null,busy=false,cancelled=false,previewDoc=null,urls=[];
const yieldUI=()=>new Promise(r=>setTimeout(r,0));
function check(){if(cancelled)throw new Error('Cancelled by user.');}
function status(s,n){$('status').textContent=s;if(n!==undefined)$('progress').value=n;}
function add(parent,tag,txt){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;parent.append(el);return el;}
function download(parent,bytes,name,mime='application/pdf'){
 const a=add(parent,'a',name);a.className='secondary';a.download=name;a.href=URL.createObjectURL(new Blob([bytes],{type:mime}));urls.push(a.href);
}
function safeName(name){return String(name||'attachment').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,150)||'attachment';}
function clearResults(){for(const u of urls)URL.revokeObjectURL(u);urls=[];if(previewDoc){previewDoc.destroy().catch(()=>{});previewDoc=null;}for(const id of ['metrics','downloads','pages','attachments','findings','previewPage'])$(id).replaceChildren();$('results').hidden=true;$('previewCanvas').hidden=true;$('previewStatus').textContent='';}
function selectFile(f){if(busy||!f)return;clearResults();file=f;$('filename').textContent=f.name+' · '+(f.size/1048576).toFixed(2)+' MB';$('run').disabled=!P||!J;status('Ready to repair.',0);}
$('file').addEventListener('change',e=>selectFile(e.target.files[0]));
for(const ev of ['dragenter','dragover'])$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('drag');});
for(const ev of ['dragleave','drop'])$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('drag');if(ev==='drop')selectFile(e.dataTransfer.files[0]);});
$('cancel').onclick=()=>{cancelled=true;status('Cancelling after the current operation…');};
$('reset').onclick=()=>{if(busy)return;clearResults();file=null;$('file').value='';$('filename').textContent='No file selected';$('run').disabled=true;status(P&&J?'Choose a PDF.':'PDF engines not loaded.',0);};
const reason=e=>String(e?.message||e);
const N=k=>P.PDFName.of(k);
const isRef=x=>x instanceof P.PDFRef;
const isDict=x=>x instanceof P.PDFDict;
const isArray=x=>x instanceof P.PDFArray;
const isStream=x=>x instanceof P.PDFStream;
const key=x=>x?.toString();
const val=(ctx,x)=>isRef(x)?ctx.lookup(x):x;
const get=(ctx,d,k)=>isDict(d)?val(ctx,d.get(N(k))):undefined;
const isType=(ctx,d,t)=>key(get(ctx,d,'Type'))==='/'+t;
const num=x=>x instanceof P.PDFNumber?x.asNumber():null;
const textOf=x=>{try{return x instanceof P.PDFName?x.decodeText():x?.decodeText?.()??null;}catch{return null;}};
const plainBytes=bytes=>{let s='';for(let i=0;i<bytes.length;i+=65536)s+=String.fromCharCode(...bytes.subarray(i,i+65536));return s;};
async function openPDF(bytes){const task=J.getDocument({data:bytes.slice(),isEvalSupported:false,enableXfa:false,stopAtErrors:false,useSystemFonts:true,fontExtraProperties:true,cMapUrl:pdfjsRoot+'cmaps/',cMapPacked:true,standardFontDataUrl:pdfjsRoot+'standard_fonts/'});try{return await task.promise;}catch(e){await task.destroy().catch(()=>{});throw e;}}
async function parse(bytes){return P.PDFParser.forBytesWithOptions(bytes,100,false,false).parseDocument();}
function rect(ctx,x){x=val(ctx,x);if(!isArray(x)||x.size()!==4)return null;const a=x.asArray().map(z=>num(val(ctx,z)));return a.every(Number.isFinite)&&a[2]>a[0]&&a[3]>a[1]?a:null;}
function inherited(ctx,d,k){const visited=new Set();for(let i=0;isDict(d)&&i<100;i++){if(visited.has(d))break;visited.add(d);const x=d.get(N(k));if(x!==undefined)return x;d=get(ctx,d,'Parent');}return undefined;}
function log(r,msg){r.findings.push(msg);}
function row(r,page,object,msg){r.pages.push({page,object:object||'—',finding:msg});}
function scanObjects(source){const found=new Map();const re=/(?:^|[\r\n])[ \t]*(\d+)[ \t]+(\d+)[ \t]+obj\b/g;let m;while((m=re.exec(source))){found.set(m[1]+' '+m[2]+' R',{number:+m[1],generation:+m[2],offset:m.index,body:m.index+m[0].length});}return found;}
function declaredCount(ctx,root){return num(get(ctx,root,'Count'));}
function collectAttachments(ctx,doc,r){
 // Catalog name-tree and orphan FileSpecs, before any page-tree modification.
 const seen=new Set(),files=new Set();
 const save=(name,spec)=>{spec=val(ctx,spec);if(!isDict(spec)||files.has(spec))return;files.add(spec);const ef=get(ctx,spec,'EF');if(!isDict(ef))return;const stream=get(ctx,ef,'UF')||get(ctx,ef,'F')||get(ctx,ef,'DOS')||get(ctx,ef,'Unix')||get(ctx,ef,'Mac');if(!isStream(stream))return;try{
 const bytes=stream instanceof P.PDFRawStream?P.decodePDFRawStream(stream).decode():stream.getContents();const fname=textOf(get(ctx,spec,'UF'))||textOf(get(ctx,spec,'F'))||name||'recovered-attachment';
 if(!r.attachments.some(a=>a.name===fname&&a.bytes.length===bytes.length&&a.bytes.every((b,i)=>b===bytes[i])))r.attachments.push({name:fname,bytes:new Uint8Array(bytes)});
 }catch(e){log(r,'Could not decode attachment '+(name||'')+': '+reason(e));}};
 function walk(node){node=val(ctx,node);if(!isDict(node)||seen.has(node))return;seen.add(node);const names=get(ctx,node,'Names');if(isArray(names))for(let i=0;i+1<names.size();i+=2)save(textOf(val(ctx,names.get(i))),names.get(i+1));const kids=get(ctx,node,'Kids');if(isArray(kids))for(const k of kids.asArray())walk(k);}
 walk(get(ctx,get(ctx,doc,'Names'),'EmbeddedFiles'));
 for(const [,obj] of ctx.enumerateIndirectObjects())if(isDict(obj)&&obj.has(N('EF')))save(null,obj);
}
function pageOrder(ctx,catalog,r,raw,source){
 const root=get(ctx,catalog,'Pages');r.declared=declaredCount(ctx,root);
 const ordered=[],visited=new Set(),leaves=new Set();let broken=false;
 function walk(x,depth=0){const d=val(ctx,x);if(!isDict(d)||depth>100||visited.has(d)){broken=true;log(r,'Missing, cyclic or invalid page-tree node '+key(x));return;}visited.add(d);
 if(isType(ctx,d,'Page')){if(!leaves.has(d)){leaves.add(d);ordered.push({ref:isRef(x)?x:ctx.register(d),d});}return;}
 const kids=get(ctx,d,'Kids');if(!isArray(kids)){broken=true;log(r,'Page-tree node has no readable Kids array: '+key(x));return;}
 const before=ordered.length;for(const child of kids.asArray())walk(child,depth+1);const count=declaredCount(ctx,d);if(count!==null&&count!==ordered.length-before){broken=true;log(r,'Page-tree count discrepancy: '+key(x)+' declares '+count+', contains '+(ordered.length-before));}}
 if(root)walk(catalog.get(N('Pages')));else broken=true;
 const orphans=ctx.enumerateIndirectObjects().filter(([ref,d])=>isType(ctx,d,'Page')&&!leaves.has(d)).sort((a,b)=>(raw.get(key(a[0]))?.offset??Infinity)-(raw.get(key(b[0]))?.offset??Infinity)||a[0].objectNumber-b[0].objectNumber);
 if(broken||!ordered.length||r.declared===null){for(const [ref,d] of orphans){ordered.push({ref,d});leaves.add(d);log(r,'Recovered orphan page '+key(ref)+'; order inferred from surviving references / object position.');}}
 else if(orphans.length)log(r,orphans.length+' unreferenced page objects were not appended to an intact page tree (may be deleted revisions).');
 // If PDF.js reconstructed a more authoritative ordering, use matching surviving references.
 if(source?.length){const byRef=new Map(ordered.map(x=>[key(x.ref),x]));const preferred=[];for(const ref of source){const x=byRef.get(ref);if(x&&!preferred.includes(x))preferred.push(x);}if(preferred.length===ordered.length)ordered.splice(0,ordered.length,...preferred);}
 return {ordered,root,broken:broken||ordered.length!==r.declared};
}
function findMissing(ctx,page,r,index,invalid){
 const seen=new Set(),missing=new Set(),stack=[page.d];let budget=100000;
 while(stack.length&&budget--){let x=stack.pop();if(isRef(x)){const k=key(x);if(seen.has(k))continue;seen.add(k);if(invalid.has(k)||!ctx.lookup(x)){missing.add(k);continue;}x=ctx.lookup(x);}
 if(isStream(x))x=x.dict;if(isDict(x)){if(seen.has(x))continue;seen.add(x);for(const [k,v] of x.entries()){if(!['/Parent','/P','/Dest','/D','/A','/Prev','/Next'].includes(key(k)))stack.push(v);}}else if(isArray(x)){if(seen.has(x))continue;seen.add(x);stack.push(...x.asArray());}}
 for(const k of missing)row(r,index,key(page.ref),'Missing or skipped referenced object '+k);
 if(budget<=0)row(r,index,key(page.ref),'Object dependency scan reached safety limit.');
 return missing.size;
}
function repairDestinations(ctx,catalog,pages,r,mapping){
 const dests=new Map(),seen=new Set();
 const direct=get(ctx,catalog,'Dests');if(isDict(direct))for(const [k,v] of direct.entries())dests.set(textOf(k),v);
 function read(node){node=val(ctx,node);if(!isDict(node)||seen.has(node))return;seen.add(node);const names=get(ctx,node,'Names');if(isArray(names))for(let i=0;i+1<names.size();i+=2){const name=textOf(val(ctx,names.get(i)));if(name!==null)dests.set(name,names.get(i+1));}const kids=get(ctx,node,'Kids');if(isArray(kids))for(const k of kids.asArray())read(k);}
 read(get(ctx,get(ctx,catalog,'Names'),'Dests'));
 const current=new Set(pages.map(p=>key(p.ref)));function valid(v){v=val(ctx,v);if(isDict(v))v=get(ctx,v,'D');return isArray(v)&&v.size()>0&&current.has(key(v.get(0)));}
 const names=[...dests.keys()].filter(k=>valid(dests.get(k)));const normalized=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_.-]+/g,'');
 function fix(d,k,i){if(!isDict(d))return;const old=textOf(get(ctx,d,k));if(old===null||names.includes(old))return;const explicit=mapping.get(old);const matches=names.filter(n=>normalized(n)===normalized(old));const target=explicit&&names.includes(explicit)?explicit:matches.length===1?matches[0]:null;
 if(target){d.set(N(k),isDict(direct)&&direct.has(N(target))?N(target):P.PDFHexString.fromText(target));row(r,i,'link','Renamed destination: '+old+' → '+target);}else row(r,i,'link','Unresolved named destination: '+old+' (provide exact mapping).');}
 pages.forEach((p,i)=>{const ann=get(ctx,p.d,'Annots');if(isArray(ann))for(const a of ann.asArray()){const d=val(ctx,a);if(!isDict(d)||key(get(ctx,d,'Subtype'))!=='/Link')continue;fix(d,'Dest',i+1);const action=get(ctx,d,'A');if(key(get(ctx,action,'S'))==='/GoTo')fix(action,'D',i+1);}});
}
async function structural(bytes,sourceRefs,r,opts){
 const ctx=await parse(bytes);check();
 if(ctx.trailerInfo.Encrypt)throw new Error('Encrypted PDF: structural rewriting is not supported.');
 const raw=scanObjects(plainBytes(bytes));const initial=ctx.enumerateIndirectObjects();
 let catalog=val(ctx,ctx.trailerInfo.Root);if(!isDict(catalog)||!isType(ctx,catalog,'Catalog')){
 const found=initial.filter(([,d])=>isType(ctx,d,'Catalog')).pop();
 if(found){ctx.trailerInfo.Root=found[0];catalog=found[1];log(r,'Recovered missing catalog reference.');}
 else{catalog=ctx.obj({Type:'Catalog'});ctx.trailerInfo.Root=ctx.register(catalog);log(r,'Created a replacement catalog.');}}
 collectAttachments(ctx,catalog,r);
 const {ordered,broken}=pageOrder(ctx,catalog,r,raw,sourceRefs);
 const invalid=new Set();let streams=0,corrected=0;
 for(const [ref,obj] of initial){if(obj instanceof P.PDFInvalidObject){invalid.add(key(ref));log(r,'Skipped invalid object '+key(ref));}
 else if(obj instanceof P.PDFRawStream){streams++;const old=num(get(ctx,obj.dict,'Length')),length=obj.getContentsSize();if(old!==length){obj.dict.set(N('Length'),P.PDFNumber.of(length));corrected++;log(r,'Recalculated stream length '+key(ref)+': '+String(old)+' → '+length);}}}
 const parsedKeys=new Set(initial.map(([ref])=>key(ref)));for(const k of raw.keys())if(!parsedKeys.has(k))log(r,'Object header '+k+' not retained as a standalone object (may be obsolete, truncated or an object-stream container).');
 log(r,'Scanned '+raw.size+' visible object headers; parser recovered '+initial.length+' indirect objects, including supported compressed objects. Checked '+streams+' streams; corrected '+corrected+' lengths.');
 for(const [ref] of initial)if(invalid.has(key(ref)))ctx.delete(ref);
 if(!ordered.length)throw new Error('No intact page dictionaries found.');
 const pageInfo=[];
 for(let i=0;i<ordered.length;i++){check();const page=ordered[i],d=page.d;
 // Retain inherited attributes before changing the tree.
 for(const k of ['Resources','MediaBox','CropBox','Rotate']){const x=inherited(ctx,d,k);if(x!==undefined&&!d.has(N(k)))d.set(N(k),x);}
 let media=rect(ctx,d.get(N('MediaBox'))),crop=rect(ctx,d.get(N('CropBox')));
 if(!media){row(r,i+1,key(page.ref),'Invalid/missing MediaBox; using 612 × 792 pt fallback.');media=[0,0,612,792];d.set(N('MediaBox'),ctx.obj(media));}
 if(d.has(N('CropBox'))&&(!crop||crop[0]<media[0]||crop[1]<media[1]||crop[2]>media[2]||crop[3]>media[3])){row(r,i+1,key(page.ref),'Malformed or out-of-media crop rectangle'+(opts.crop?'; replaced with MediaBox.':'; unchanged.'));if(opts.crop)d.set(N('CropBox'),ctx.obj(media));}
 const missing=findMissing(ctx,page,r,i+1,invalid);pageInfo.push({ref:key(page.ref),missing});
 }
 if(broken){const tree=ctx.obj({Type:'Pages',Kids:ordered.map(x=>x.ref),Count:ordered.length});const treeRef=ctx.register(tree);for(const page of ordered)page.d.set(N('Parent'),treeRef);catalog.set(N('Pages'),treeRef);log(r,'Rebuilt damaged page tree with '+ordered.length+' surviving pages.');}
 else log(r,'Preserved the intact page tree and its order.');
 if(opts.links)repairDestinations(ctx,catalog,ordered,r,opts.mapping);
 const output=await P.PDFWriter.forContext(ctx,100).serializeToBuffer();log(r,'Rewrote the cross-reference table and trailer from parsed objects.');
 return {bytes:output,pageInfo};
}
async function render(page,max=1600){const base=page.getViewport({scale:1});const scale=Math.min(2,max/Math.max(base.width,base.height),Math.sqrt(4000000/(base.width*base.height)));if(!Number.isFinite(scale)||scale<=0)throw new Error('Invalid page dimensions');const viewport=page.getViewport({scale});const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));const ctx=canvas.getContext('2d',{willReadFrequently:true});await page.render({canvasContext:ctx,viewport,background:'rgba(0,0,0,0)',annotationMode:J.AnnotationMode.DISABLE}).promise;return {canvas,ctx,base};}
function rasterData(rendered){const {canvas,ctx}=rendered;const p=ctx.getImageData(0,0,canvas.width,canvas.height).data;let transparent=true;for(let i=3;i<p.length;i+=4)if(p[i]){transparent=false;break;}
 const thumb=document.createElement('canvas');thumb.width=thumb.height=64;const tc=thumb.getContext('2d',{willReadFrequently:true});tc.fillStyle='#fff';tc.fillRect(0,0,64,64);tc.drawImage(canvas,0,0,64,64);const rgba=tc.getImageData(0,0,64,64).data;const gray=new Uint8Array(4096);let sum=0,variance=0;for(let i=0;i<gray.length;i++){const j=i*4;gray[i]=Math.round(.299*rgba[j]+.587*rgba[j+1]+.114*rgba[j+2]);sum+=gray[i];}const mean=sum/4096;for(const v of gray)variance+=(v-mean)**2;return {transparent,gray,mean,variance:variance/4096,ratio:canvas.width/canvas.height};}
function aligned(a,b){if(Math.abs(a.mean-b.mean)>12||Math.abs(Math.log(a.ratio/b.ratio))>.08||a.variance<40||b.variance<40||Math.abs(Math.log(a.variance/b.variance))>.5)return Infinity;let coarse=Infinity;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){let error=0;for(let y=4;y<60;y+=4)for(let x=4;x<60;x+=4)error+=Math.abs(a.gray[y*64+x]-b.gray[(y+dy)*64+x+dx]);coarse=Math.min(coarse,error/196);}if(coarse>8)return Infinity;let best=Infinity;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){let error=0,n=0;for(let y=2;y<62;y++)for(let x=2;x<62;x++){error+=Math.abs(a.gray[y*64+x]-b.gray[(y+dy)*64+x+dx]);n++;}best=Math.min(best,error/n);}return best;}
async function fontCheck(page,rendered,r,i,oldPage){
 try{const t=await page.getTextContent();let candidates=0,widths=0,changed=0;const families=new Set();const old=oldPage?await oldPage.getTextContent().catch(()=>null):null;const ctx=rendered.ctx;
 for(let j=0;j<t.items.length;j++){const item=t.items[j];if(!item.str?.trim()||!item.width||item.dir==='ttb')continue;let font=null;try{if(page.commonObjs.has(item.fontName))font=page.commonObjs.get(item.fontName);}catch{}
 const fallback=font?.missingFile||font?.isStandardFont===false&&!font?.data&&font?.systemFontInfo;
 if(!fallback)continue;candidates++;families.add(font?.name||t.styles[item.fontName]?.fontFamily||item.fontName);
 const size=Math.hypot(item.transform[2],item.transform[3]);if(size>0){ctx.font=size+'px '+(t.styles[item.fontName]?.fontFamily||'sans-serif');const measured=ctx.measureText(item.str).width;if(Math.abs(measured-item.width)>Math.max(1,item.width*.08))widths++;}
 const prior=old?.items[j];if(prior?.str===item.str&&Math.abs(prior.width-item.width)>Math.max(1,prior.width*.02))changed++;
 }if(candidates)row(r,i,'fonts','Potential substitute fonts: '+[...families].join(', ')+'; '+widths+' of '+candidates+' text runs differ from declared width by >8% (estimated); '+changed+' matched runs changed width versus source.');}catch(e){row(r,i,'fonts','Font-width diagnostic unavailable: '+reason(e));}
}
async function findRevision(bytes,source,r){const s=plainBytes(bytes);const re=/startxref\s+\d+\s+%%EOF/g;let m;const ends=[];while((m=re.exec(s)))ends.push(re.lastIndex);if(!ends.length)return null;const trailing=s.slice(ends[ends.length-1]).trim();if(!trailing)ends.pop();for(const end of ends.reverse()){check();let d;try{const candidate=bytes.slice(0,end);d=await openPDF(candidate);for(let i=1;i<=d.numPages;i++){check();const p=await d.getPage(i);await p.getOperatorList();}log(r,'Earlier readable revision: '+d.numPages+' pages, '+end+' bytes.');return candidate;}catch(e){if(cancelled)throw e;log(r,'Earlier revision at byte '+end+' failed: '+reason(e));}finally{if(d)await d.destroy().catch(()=>{});}}return null;}
async function sourcePages(d,r){const refs=[];if(!d)return refs;for(let i=1;i<=d.numPages;i++){check();try{const p=await d.getPage(i);refs.push(p.ref?p.ref.num+' '+p.ref.gen+' R':null);r.sourceReadable++;}catch(e){refs.push(null);row(r,i,'source','Original page unreadable: '+reason(e));}}return refs;}
async function getAttachments(d,r){if(!d)return;try{const a=await d.getAttachments();for(const [k,v] of Object.entries(a||{})){if(v.content){const name=v.filename||k;if(!r.attachments.some(x=>x.name===name&&x.bytes.length===v.content.length&&x.bytes.every((b,i)=>b===v.content[i])))r.attachments.push({name,bytes:v.content.slice()});}}}catch(e){log(r,'PDF.js attachment extraction: '+reason(e));}}
async function makeRasterPage(doc,rendered,page){const {canvas,base}=rendered;const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Canvas image conversion failed')),'image/png'));const png=await doc.embedPng(await blob.arrayBuffer());
 if(!page)page=doc.addPage([base.width,base.height]);else{page.node.set(N('Contents'),doc.context.obj([]));page.node.set(N('Resources'),doc.context.obj({}));page.node.delete(N('Annots'));page.setRotation(P.degrees(0));page.setMediaBox(0,0,base.width,base.height);page.setCropBox(0,0,base.width,base.height);}
 page.drawImage(png,{x:0,y:0,width:base.width,height:base.height});}
async function recover(bytes,r,opts){
 let source,readable,edit,output,revision;try{
 status('Reading original PDF and extracting attachments…',8);try{source=await openPDF(bytes);}catch(e){log(r,'Original PDF.js open failed: '+reason(e));if(/password/i.test(reason(e)))throw new Error('Password-protected PDFs are not supported.');}
 if(source){r.sourceCount=source.numPages;await getAttachments(source,r);}
 const refs=await sourcePages(source,r);if(opts.revision){status('Checking incremental revisions…',15);revision=await findRevision(bytes,source,r);}
 status('Scanning objects and rebuilding document structure…',22);let structuralResult;
 try{structuralResult=await structural(bytes,refs,r,opts);output=structuralResult.bytes;}catch(e){if(cancelled||/encrypted|password/i.test(reason(e)))throw e;log(r,'Structural recovery failed: '+reason(e));}
 if(output){try{readable=await openPDF(output);}catch(e){log(r,'Rebuilt structure does not open in PDF.js: '+reason(e));}
 try{edit=await P.PDFDocument.load(output,{updateMetadata:false});}catch(e){log(r,'Editable reconstruction unavailable: '+reason(e));}}
 if(!readable||!edit){if(!opts.fallback||!source){if(revision){log(r,'Using earlier readable revision because current structure could not be recovered.');return {output:revision,revision};}throw new Error('No editable recovery available. Enable image fallback if the source has readable pages.');}
 if(readable){await readable.destroy();readable=null;}edit=await P.PDFDocument.create();for(let i=1;i<=source.numPages;i++){check();status('Salvaging source page '+i+' of '+source.numPages,25+45*i/source.numPages);try{const p=await source.getPage(i);const img=await render(p,2400);await makeRasterPage(edit,img);img.canvas.width=0;r.raster++;row(r,i,refs[i-1],'Recovered as image; text, links and forms are not editable.');}catch(e){row(r,i,refs[i-1],'Skipped unreadable page: '+reason(e));}await yieldUI();}
 if(!edit.getPageCount()){if(revision)return {output:revision,revision};throw new Error('No page could be recovered.');}
 for(const a of r.attachments){try{await edit.attach(a.bytes,a.name);}catch(e){log(r,'Attachment retained as separate download only: '+a.name);}}
 output=await edit.save({useObjectStreams:false});readable=await openPDF(output);
 }else if(opts.fallback&&source){
 let changed=false;const refIndex=new Map(refs.map((ref,i)=>[ref,i+1]).filter(([ref])=>ref));for(let i=1;i<=readable.numPages;i++){check();status('Checking editable page '+i+' of '+readable.numPages,25+25*i/readable.numPages);const info=structuralResult.pageInfo[i-1];const originalIndex=refIndex.get(info?.ref);let failed=false;try{const p=await readable.getPage(i);const image=await render(p,650);image.canvas.width=0;}catch(e){failed=true;row(r,i,info?.ref,'Editable page render failed: '+reason(e));}
 if((failed||info?.missing)&&originalIndex){try{const original=await source.getPage(originalIndex);const image=await render(original,2400);if(rasterData(image).transparent&&!failed){image.canvas.width=0;continue;}await makeRasterPage(edit,image,edit.getPage(i-1));image.canvas.width=0;r.raster++;changed=true;row(r,i,info?.ref,'Replaced damaged editable content with readable source image.');}catch(e){row(r,i,info?.ref,'Image fallback failed: '+reason(e));}}
 await yieldUI();}
 // Source-only pages, where a surviving reader can render a page whose dictionary was lost.
 const kept=new Set(structuralResult.pageInfo.map(p=>p.ref));for(let i=1;i<=refs.length;i++){if(refs[i-1]&&!kept.has(refs[i-1])){check();try{const image=await render(await source.getPage(i),2400);await makeRasterPage(edit,image);image.canvas.width=0;r.raster++;changed=true;row(r,i,refs[i-1],'Source-only page recovered as image and appended (review page order).');}catch(e){row(r,i,refs[i-1],'Could not salvage source-only page: '+reason(e));}}}
 if(changed){output=await edit.save({useObjectStreams:false});await readable.destroy();readable=await openPDF(output);}
 }
 status('Inspecting recovered pages…',55);const goodIndices=[],scans=[],oldRefs=new Map(refs.map((ref,i)=>[ref,i+1]).filter(([ref])=>ref));
 for(let i=1;i<=readable.numPages;i++){check();status('Inspecting page '+i+' of '+readable.numPages,55+32*i/readable.numPages);try{const p=await readable.getPage(i);const image=await render(p,900);r.readable++;goodIndices.push(i-1);const data=rasterData(image);const ref=p.ref?p.ref.num+' '+p.ref.gen+' R':null;
 if(data.transparent)row(r,i,ref,'Page renders entirely transparent (no painted pixels; annotations excluded).');
 const originalIndex=oldRefs.get(ref);let oldPage=null;if(originalIndex&&source)try{oldPage=await source.getPage(originalIndex);}catch{}
 await fontCheck(p,image,r,i,oldPage);
 if(opts.duplicates){let closest=null,best=Infinity;for(const x of scans){const distance=aligned(data,x.data);if(distance<best){best=distance;closest=x.i;}}if(best<3)row(r,i,ref,'Possible duplicate scan of page '+closest+' (aligned grayscale difference '+best.toFixed(2)+' / 255).');scans.push({i,data});if(scans.length>2000){scans.shift();if(!r.duplicateLimit){r.duplicateLimit=true;log(r,'Duplicate comparison uses a rolling 2,000-page window for large files.');}}}
 image.canvas.width=0;
 }catch(e){row(r,i,'—','Output page failed to render: '+reason(e));}await yieldUI();}
 r.outputCount=readable.numPages;log(r,'Declared original count: '+(r.declared??'unknown')+'; original readable page dictionaries: '+r.sourceReadable+'; repaired rendered pages: '+r.readable+' of '+r.outputCount+'.');
 let intact=null;if(goodIndices.length&&goodIndices.length<readable.numPages){try{const copy=await P.PDFDocument.load(output,{updateMetadata:false});const good=new Set(goodIndices);for(let i=copy.getPageCount()-1;i>=0;i--)if(!good.has(i))copy.removePage(i);intact=await copy.save({useObjectStreams:false});log(r,'Created a separate intact-pages copy excluding pages that failed rendering. Review links and page numbers.');}catch(e){log(r,'Intact-only copy failed: '+reason(e));}}
 return {output,revision,intact};
 }finally{if(source)await source.destroy().catch(()=>{});if(readable)await readable.destroy().catch(()=>{});}
}
async function verify(bytes,r,enabled){if(!enabled)return 'Independent validation was turned off.';let a,b,doc,lib,d;
 try{doc=await openPDF(bytes);a='PDF.js opened '+doc.numPages+' pages';for(let i=1;i<=doc.numPages;i++){check();await doc.getPage(i);} }catch(e){a='PDF.js failed: '+reason(e);}finally{if(doc)await doc.destroy().catch(()=>{});}
 check();try{const mod=await import('https://cdn.jsdelivr.net/npm/@hyzyla/pdfium@2.1.13/+esm');lib=await mod.PDFiumLibrary.init({wasmUrl:'https://cdn.jsdelivr.net/npm/@hyzyla/pdfium@2.1.13/dist/pdfium.wasm'});d=await lib.loadDocument(bytes.slice());const count=d.getPageCount();for(let i=0;i<count;i++){check();d.getPage(i);}b='PDFium opened '+count+' pages';}catch(e){if(cancelled)throw e;log(r,'PDFium verification unavailable or failed: '+reason(e));try{const doc=await P.PDFDocument.load(bytes,{updateMetadata:false});b='pdf-lib structural reader opened '+doc.getPageCount()+' pages (PDFium not confirmed)';}catch(err){b='Second structural reader failed: '+reason(err);}}finally{try{d?.destroy();lib?.destroy();}catch{}}
 return a+'; '+b+'. This checks page access, not identical appearance.';
}
function display(r,output,revision,verification,intact){const base=safeName(file.name.replace(/\.pdf$/i,''));$('results').hidden=false;for(const [label,value] of [['Original declared',r.declared??'Unknown'],['Original readable',r.sourceReadable],['Recovered rendered',r.readable],['Output pages',r.outputCount??'Unknown'],['Image fallbacks',r.raster],['Attachments',r.attachments.length]]){const m=add($('metrics'),'div');m.className='metric';add(m,'b',value);add(m,'small',label);}
 if(output)download($('downloads'),output,base+'-repaired.pdf');if(revision)download($('downloads'),revision,base+'-earlier-revision.pdf');if(intact)download($('downloads'),intact,base+'-intact-pages.pdf');
 const report={filename:file.name,declaredPageCount:r.declared,sourceCount:r.sourceCount,sourceReadable:r.sourceReadable,outputCount:r.outputCount,renderedPages:r.readable,imageFallbacks:r.raster,verification,findings:r.findings,pages:r.pages,attachments:r.attachments.map(a=>({name:a.name,bytes:a.bytes.length}))};
 download($('downloads'),JSON.stringify(report,null,2),base+'-repair-report.json','application/json');$('verification').textContent=verification;
 for(const p of r.pages){const tr=add($('pages'),'tr');add(tr,'td',p.page);add(tr,'td',p.object);add(tr,'td',p.finding);}if(!r.pages.length){const tr=add($('pages'),'tr');const cell=add(tr,'td','No page-specific findings recorded.');cell.colSpan=3;}
 for(const f of r.findings)add($('findings'),'li',f);
 if(!r.attachments.length)add($('attachments'),'p','No intact embedded attachments found.');else r.attachments.forEach((a,i)=>{const div=add($('attachments'),'div');download(div,a.bytes,safeName(a.name),'application/octet-stream');add(div,'small',' '+a.bytes.length.toLocaleString()+' bytes');});
 if(output)openPDF(output).then(d=>{if($('results').hidden){d.destroy();return;}previewDoc=d;for(let i=1;i<=d.numPages;i++){const op=add($('previewPage'),'option','Page '+i);op.value=i;}}).catch(e=>{$('previewStatus').textContent='Preview unavailable: '+reason(e);});
}
$('preview').onclick=async()=>{if(!previewDoc||!$('previewPage').value)return;$('preview').disabled=true;try{const page=await previewDoc.getPage(+$('previewPage').value);const image=await render(page,1600);const c=$('previewCanvas');c.width=image.canvas.width;c.height=image.canvas.height;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image.canvas,0,0);c.hidden=false;$('previewStatus').textContent='Preview (annotations excluded).';image.canvas.width=0;}catch(e){$('previewStatus').textContent=reason(e);}finally{$('preview').disabled=false;}};
$('run').onclick=async()=>{if(!file||busy||!P||!J)return;clearResults();busy=true;cancelled=false;$('run').disabled=$('reset').disabled=$('file').disabled=true;$('cancel').disabled=false;const r={declared:null,sourceCount:null,sourceReadable:0,outputCount:null,readable:0,raster:0,attachments:[],pages:[],findings:[]};let result=null;try{status('Reading local file…',2);const bytes=new Uint8Array(await file.arrayBuffer());if(!plainBytes(bytes.subarray(0,1024)).includes('%PDF-'))throw new Error('No PDF header found within the first 1,024 bytes.');const mapping=new Map();for(const line of $('mapping').value.split(/\r?\n/)){const i=line.indexOf('=');if(i>0&&line.slice(i+1).trim())mapping.set(line.slice(0,i).trim(),line.slice(i+1).trim());}const opts={mapping};for(const id of ['crop','fallback','duplicates','revision','links','validate'])opts[id]=$(id).checked;
 result=await recover(bytes,r,opts);check();status('Verifying repaired output…',90);if(r.outputCount===null){let restored;try{restored=await openPDF(result.output);r.outputCount=restored.numPages;for(let i=1;i<=restored.numPages;i++){check();try{const image=await render(await restored.getPage(i),900);r.readable++;if(rasterData(image).transparent)row(r,i,'—','Restored page is entirely transparent.');image.canvas.width=0;}catch(e){row(r,i,'—','Restored page failed to render: '+reason(e));}}}finally{if(restored)await restored.destroy().catch(()=>{});}}const verification=await verify(result.output,r,opts.validate);check();display(r,result.output,result.revision,verification,result.intact);status('Recovery completed. Review the findings before using the repaired copy.',100);
 }catch(e){log(r,reason(e));display(r,result?.output,result?.revision,'Recovery not fully completed: '+reason(e),result?.intact);status(reason(e),0);}finally{busy=false;$('run').disabled=$('reset').disabled=$('file').disabled=false;$('cancel').disabled=true;}};
try{[P,J]=await Promise.all([import(LIB+'pdf-lib@1.17.1/+esm'),import(pdfjsRoot+'build/pdf.mjs')]);J.GlobalWorkerOptions.workerSrc=pdfjsRoot+'build/pdf.worker.mjs';status(file?'Ready to repair.':'Choose a PDF.',0);$('run').disabled=!file;}catch(e){status('Could not load PDF libraries. Check your internet connection and reload. '+reason(e),0);}
