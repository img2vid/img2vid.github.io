// PDF Inspector — browser-only resource and diagnostic engine.
export const categories=['Image objects','Colour spaces','Clipping paths','Embedded fonts','Spot colours','Shading patterns','Blend modes','Soft masks','Overprint settings','Transparency groups','External file references','Named destinations','Page labels','Annotation flags','Font encodings'];
export const issues=['Missing glyphs','Substituted fonts','Text outside crop box','Off-page images','Unreadable barcodes','Broken internal links','Overlapping form fields','Annotations outside page','Low-resolution photos','Missing image data','Blank scan backs','Inverted scans','Unusually thin lines','Overset labels','Empty text layers','Conflicting page rotations','Duplicate page numbers','Unmapped characters','Non-printing text','Objects in bleed area'];
const root='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
export let J,P;
export async function init(){[J,P]=await Promise.all([import(root+'build/pdf.mjs'),import('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm')]);J.GlobalWorkerOptions.workerSrc=root+'build/pdf.worker.mjs';}
export async function open(bytes,passwordPrompt){const task=J.getDocument({data:bytes.slice(),isEvalSupported:false,enableXfa:false,stopAtErrors:false,fontExtraProperties:true,useSystemFonts:true,cMapUrl:root+'cmaps/',cMapPacked:true,standardFontDataUrl:root+'standard_fonts/'});task.onPassword=(update,reason)=>{const pw=passwordPrompt?.(reason);if(pw===null||pw===undefined)task.destroy().catch(()=>{});else update(pw);};try{return await task.promise;}catch(e){await task.destroy().catch(()=>{});throw e;}}
const N=k=>P.PDFName.of(k), key=x=>x?.toString()??'', dict=x=>x instanceof P.PDFDict, arr=x=>x instanceof P.PDFArray, ref=x=>x instanceof P.PDFRef, stream=x=>x instanceof P.PDFStream;
const val=(c,x)=>ref(x)?c.lookup(x):x;
const get=(c,d,k)=>dict(d)?val(c,d.get(N(k))):undefined;
const name=x=>{try{return x?.decodeText?.()??key(x).replace(/^\//,'');}catch{return key(x);}};
const num=x=>x instanceof P.PDFNumber?x.asNumber():Number(key(x));
const scalar=x=>key(x).replace(/^\//,'');
const list=x=>arr(x)?x.asArray():[];
const err=e=>String(e?.message||e);
function fp(x,c,seen=new Set(),depth=0){if(depth>9)return 'depth';if(ref(x)){if(seen.has(key(x)))return 'cycle';const next=new Set(seen);next.add(key(x));return fp(val(c,x),c,next,depth+1);}if(!x)return 'missing';if(stream(x)){const data=x.getContents();let h=2166136261;for(let i=0;i<data.length;i++)h=Math.imul(h^data[i],16777619);return 'stream:'+data.length+':'+(h>>>0).toString(16)+':'+fp(x.dict,c,seen,depth+1);}
 if(dict(x))return '{'+x.entries().filter(([k])=>!['/Length','/Parent','/P','/Prev','/Next'].includes(key(k))).sort((a,b)=>key(a[0]).localeCompare(key(b[0]))).map(([k,v])=>key(k)+':'+fp(v,c,seen,depth+1)).join(',')+'}';if(arr(x))return '['+list(x).map(y=>fp(y,c,seen,depth+1)).join(',')+']';return key(x);}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);}
function addResource(r,cat,label,page,identity=label,detail=''){const id=cat+'|'+identity;let x=r.resources.get(id);if(!x){x={cat,label,identity,detail,pages:new Set()};r.resources.set(id,x);}if(page>0)x.pages.add(page);}
function finding(r,type,page,detail,box=null){r.findings.push({type,page,detail,box});}
function note(r,s){if(!r.notes.includes(s))r.notes.push(s);}
function boxOf(c,x){x=val(c,x);const a=list(x).map(y=>num(val(c,y)));return a.length===4&&a.every(Number.isFinite)&&a[2]>a[0]&&a[3]>a[1]?a:null;}
function inherited(c,d,k){const seen=new Set();while(dict(d)&&!seen.has(d)){seen.add(d);if(d.has(N(k)))return d.get(N(k));d=get(c,d,'Parent');}return undefined;}
function resourceTree(r,c,p,page){
 const seen=new Set(),add=(cat,label,obj,details='')=>addResource(r,cat,label,page,label+' #'+hash(fp(obj,c)),details);
 function colour(x,label){x=val(c,x);if(!x)return;const a=list(x),kind=a.length?name(val(c,a[0])):name(x);add('Colour spaces',kind||label,x,label);if(kind==='Separation'||kind==='DeviceN'){const names=val(c,a[1]);for(const n of arr(names)?list(names):[names])add('Spot colours',name(val(c,n)),x,kind);}}
 function group(d){const g=get(c,d,'Group');if(dict(g)&&name(get(c,g,'S'))==='Transparency'){add('Transparency groups','Transparency group',g,'Isolated '+scalar(get(c,g,'I'))+'; knockout '+scalar(get(c,g,'K')));colour(get(c,g,'CS'),'group colour space');}}
 function ext(d){for(const k of ['F','UF','FS','Ref','OPI']){const x=get(c,d,k);if(x&&!(x instanceof P.PDFNumber)&&!(x instanceof P.PDFBool)&&(!dict(x)||!get(c,x,'EF')))add('External file references',k+': '+(dict(x)?name(get(c,x,'UF')||get(c,x,'F')||x):name(x)),x,k);}}
 function resources(d){d=val(c,d);if(!dict(d)||seen.has(d))return;seen.add(d);
 const entries=k=>{const t=get(c,d,k);return dict(t)?t.entries():[];};
 for(const [k,x] of entries('ColorSpace'))colour(x,name(k));
 for(const [k,x] of entries('Font')){const f=val(c,x);if(!dict(f))continue;const descendants=list(get(c,f,'DescendantFonts'));const base=name(get(c,f,'BaseFont'))||name(k);const fd=get(c,f,'FontDescriptor')||get(c,val(c,descendants[0]),'FontDescriptor');const embedded=['FontFile','FontFile2','FontFile3'].map(z=>get(c,fd,z)).find(Boolean);if(embedded)add('Embedded fonts',base,embedded,'Subtype '+name(get(c,f,'Subtype')));
 const enc=get(c,f,'Encoding');if(enc)add('Font encodings',base+' / '+(dict(enc)?name(get(c,enc,'BaseEncoding'))||'custom':name(enc)),enc,get(c,f,'ToUnicode')?'ToUnicode present':'No ToUnicode map');if(get(c,f,'ToUnicode'))add('Font encodings',base+' / ToUnicode',get(c,f,'ToUnicode'));}
 for(const [k,x] of entries('XObject')){const obj=val(c,x);if(!stream(obj)){if(!obj)finding(r,'Missing image data',page,'Missing XObject '+name(k));continue;}const q=obj.dict,sub=name(get(c,q,'Subtype'));if(sub==='Image'){const w=num(get(c,q,'Width')),h=num(get(c,q,'Height'));add('Image objects',name(k)+' · '+w+' × '+h,obj,'Filter '+name(get(c,q,'Filter')));colour(get(c,q,'ColorSpace'),name(k));if(!obj.getContentsSize())finding(r,'Missing image data',page,'Empty image stream '+name(k));const sm=get(c,q,'SMask');if(sm)add('Soft masks',name(k)+' image mask',sm);}else if(sub==='Form'){group(q);resources(get(c,q,'Resources'));}ext(q);}
 for(const [k,x] of entries('Shading')){const q=val(c,x);add('Shading patterns',name(k)+' · type '+scalar(get(c,stream(q)?q.dict:q,'ShadingType')),q);colour(get(c,stream(q)?q.dict:q,'ColorSpace'),name(k));}
 for(const [k,x] of entries('Pattern')){const q=val(c,x),d=stream(q)?q.dict:q;const sh=get(c,d,'Shading');if(sh)add('Shading patterns',name(k)+' shading pattern',sh);resources(get(c,d,'Resources'));}
 for(const [k,x] of entries('ExtGState')){const q=val(c,x),bm=get(c,q,'BM'),sm=get(c,q,'SMask');if(bm)for(const z of arr(bm)?list(bm):[bm])add('Blend modes',name(z),z,name(k));if(sm&&name(sm)!=='None')add('Soft masks',name(k)+' / '+name(get(c,sm,'S')),sm);const parts=['OP','op','OPM'].filter(z=>get(c,q,z)!==undefined).map(z=>z+'='+scalar(get(c,q,z)));if(parts.length)add('Overprint settings',parts.join(', '),q);}
 }
 resources(inherited(c,p,'Resources'));group(p);ext(p);
 for(const x of list(get(c,p,'Annots'))){const d=val(c,x);if(!dict(d))continue;const f=get(c,d,'F');add('Annotation flags',name(get(c,d,'Subtype'))+' / '+(f?scalar(f):'0'),f||P.PDFNumber.of(0));ext(d);const a=get(c,d,'A');if(dict(a)){const type=name(get(c,a,'S'));if(['GoToR','Launch','GoToE','SubmitForm','ImportData'].includes(type))ext(a);}
 const ap=get(c,d,'AP');if(dict(ap)){for(const [,v] of ap.entries()){const x=val(c,v);if(stream(x)){group(x.dict);resources(get(c,x.dict,'Resources'));}}}}
}
const identity=[1,0,0,1,0,0];
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const point=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
function bounds(pts){return [Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];}
const transformBox=(m,b)=>bounds([point(m,b[0],b[1]),point(m,b[0],b[3]),point(m,b[2],b[1]),point(m,b[2],b[3])]);
const outside=(a,b,t=.6)=>a[0]<b[0]-t||a[1]<b[1]-t||a[2]>b[2]+t||a[3]>b[3]+t;
const overlap=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1;
const validBox=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite);
function textBox(t){const m=t.transform,w=t.width||0,h=t.height||Math.hypot(m[2],m[3]);const l=Math.hypot(m[0],m[1])||1, v=Math.hypot(m[2],m[3])||1;const ux=m[0]/l,uy=m[1]/l,vx=m[2]/v,vy=m[3]/v;return bounds([[m[4]-vx*h*.2,m[5]-vy*h*.2],[m[4]+ux*w-vx*h*.2,m[5]+uy*w-vy*h*.2],[m[4]+vx*h*.8,m[5]+vy*h*.8],[m[4]+ux*w+vx*h*.8,m[5]+uy*w+vy*h*.8]]);}
function missingVisibleGlyph(font,g,mode){
 if(!font||font.error||font.missingFile!==false||font.systemFontInfo||font.isType3Font||!g||typeof g!=='object'||g.isInFont!==false||g.isSpace||(mode&3)===3)return false;
 const u=g.unicode;
 return typeof u==='string'&&u.length>0&&!/^[\s\p{C}\p{M}]+$/u.test(u)&&!u.includes('\uFFFD');
}
function explicitFontFailure(font){return Boolean(font&&(font.error||font.isInvalidPDFjsFont===true));}
function mappingProblem(s){return typeof s==='string'&&/[\uFFFD\u0000]/u.test(s);}
function inspectOps(r,page,n,ops,opts,trim,bleed){
 const O=J.OPS;let state={m:identity.slice(),line:1,mode:0,path:null,fontId:null},stack=[],images=0,textOps=0;const glyphWarnings=new Map(),fontWarnings=new Set();const resolveFont=id=>{try{return id&&page.commonObjs.has(id)?page.commonObjs.get(id):null;}catch{return null;}};const copy=()=>({...state,m:state.m.slice()});const noteBleed=(b,kind)=>{if(trim&&bleed&&outside(b,trim)&&overlap(b,bleed))finding(r,'Objects in bleed area',n,kind+' extends beyond TrimBox into BleedBox.',b);};
 function image(name,w,h,m=state.m){images++;let b=transformBox(m,[0,0,1,1]);if(outside(b,page.view))finding(r,'Off-page images',n,'Image extends outside visible page: '+name,b);noteBleed(b,'Image');
 const dx=Math.hypot(m[0],m[1]),dy=Math.hypot(m[2],m[3]);if(w>0&&h>0&&dx>0&&dy>0&&Math.min(w,h)>=32){const dpi=Math.min(w*72/dx,h*72/dy);if(dpi<opts.dpi)finding(r,'Low-resolution photos',n,'Image '+name+' ≈ '+Math.round(dpi)+' DPI ('+w+' × '+h+' px).',b);}
 if(w>0&&h>0)addResource(r,'Image objects',name+' · '+w+' × '+h,n,'rendered:'+w+'x'+h+':'+name,'Observed image operation');}
 for(let i=0;i<ops.fnArray.length;i++){const f=ops.fnArray[i],a=ops.argsArray[i]||[];
 if(f===O.save)stack.push(copy());else if(f===O.restore)state=stack.pop()||state;else if(f===O.transform&&a.length===6)state.m=mul(state.m,a);else if(f===O.paintFormXObjectBegin){stack.push(copy());if(a[0])state.m=mul(state.m,a[0]);}else if(f===O.paintFormXObjectEnd)state=stack.pop()||state;
 else if(f===O.setLineWidth)state.line=a[0];else if(f===O.setTextRenderingMode)state.mode=a[0];else if(f===O.setFont)state.fontId=a[0];
 else if(f===O.constructPath){state.pathOps=a.slice(0,2).map(v=>ArrayBuffer.isView(v)?Array.from(v):v);const p=a[2];if(p&&p.length===4&&Array.from(p).every(Number.isFinite))state.path=transformBox(state.m,Array.from(p));}
 else if(f===O.clip||f===O.eoClip){const label=f===O.clip?'Nonzero clipping path':'Even-odd clipping path';addResource(r,'Clipping paths',label,n,label+' '+hash(JSON.stringify(state.pathOps??[]))+' '+JSON.stringify(state.path?.map(x=>Math.round(x*10)/10)??[]),'Bounds '+JSON.stringify(state.path));}
 else if([O.stroke,O.closeStroke,O.fillStroke,O.eoFillStroke,O.closeFillStroke,O.closeEOFillStroke].includes(f)){const width=state.line*Math.min(Math.hypot(state.m[0],state.m[1]),Math.hypot(state.m[2],state.m[3]));if(width<opts.thin||width===0)finding(r,'Unusually thin lines',n,'Stroke width ≈ '+width.toFixed(3)+' pt.',state.path);if(state.path)noteBleed(state.path,'Path');}
 else if([O.fill,O.eoFill].includes(f)){if(state.path)noteBleed(state.path,'Filled path');}
 else if(f===O.paintImageXObject){const id=a[0];let img;try{if(page.objs.has(id))img=page.objs.get(id);else if(page.commonObjs.has(id))img=page.commonObjs.get(id);}catch{}image(id,a[1]||img?.width,a[2]||img?.height);if(!img&&!a[1])finding(r,'Missing image data',n,'Image object '+id+' could not be resolved.',transformBox(state.m,[0,0,1,1]));}
 else if(f===O.paintInlineImageXObject||f===O.paintImageMaskXObject){const d=a[0];image('inline '+i,d?.width,d?.height);if(!d?.data&&!d?.bitmap&&!d?.isSingleOpaquePixel)finding(r,'Missing image data',n,'Inline image data unavailable.',transformBox(state.m,[0,0,1,1]));}
 else if(f===O.paintImageXObjectRepeat){const [id,sx,sy,positions]=a;let obj;try{obj=page.objs.get(id);}catch{}if(positions)for(let j=0;j<positions.length;j+=2)image(id,obj?.width,obj?.height,mul(state.m,[sx,0,0,sy,positions[j],positions[j+1]]));}
 else if(f===O.showText||f===O.showSpacedText){textOps++;const glyphs=a[0]||[];if(state.mode===3||state.mode===7)finding(r,'Non-printing text',n,'Invisible or clip-only text operation '+i+'.');const font=resolveFont(state.fontId),fontName=font?.name||state.fontId||'Unknown font';if((state.mode&3)!==3&&explicitFontFailure(font)&&!fontWarnings.has(state.fontId)){fontWarnings.add(state.fontId);finding(r,'Substituted fonts',n,'PDF reader reported a font loading error for '+fontName+'.');}for(const g of glyphs){if(!missingVisibleGlyph(font,g,state.mode))continue;const key=state.fontId||fontName;if(!glyphWarnings.has(key))glyphWarnings.set(key,{name:fontName,chars:new Set()});glyphWarnings.get(key).chars.add(g.unicode);}}
 else if(f===O.setGState){for(const [k,v] of a[0]||[]){if(k==='BM')addResource(r,'Blend modes',String(v),n);if(k==='SMask'&&v)addResource(r,'Soft masks','Observed soft mask',n);}}
 else if([O.setFillRGBColor,O.setStrokeRGBColor].includes(f))addResource(r,'Colour spaces','DeviceRGB',n,'DeviceRGB','Observed RGB drawing operation');
 else if([O.setFillGray,O.setStrokeGray].includes(f))addResource(r,'Colour spaces','DeviceGray',n,'DeviceGray','Observed gray drawing operation');
 }
 for(const {name,chars} of glyphWarnings.values()){const sample=[...chars].slice(0,20).map(s=>JSON.stringify(s)).join(', ');finding(r,'Missing glyphs',n,'Embedded font '+name+' has '+chars.size+' distinct visible character(s) that this PDF reader may skip: '+sample+(chars.size>20?' …':'')+'.');}
 return {images,textOps};
}
export async function render(page,max=1400,annotations=true){const base=page.getViewport({scale:1});const scale=Math.min(3,max/Math.max(base.width,base.height));if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid page size');const viewport=page.getViewport({scale});const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));const ctx=canvas.getContext('2d',{willReadFrequently:true});await page.render({canvasContext:ctx,viewport,background:'white',annotationMode:annotations?J.AnnotationMode.ENABLE:J.AnnotationMode.DISABLE}).promise;return {canvas,ctx,viewport};}
function scanPixels(canvas){const t=document.createElement('canvas');t.width=Math.min(350,canvas.width);t.height=Math.max(1,Math.round(canvas.height*t.width/canvas.width));const c=t.getContext('2d',{willReadFrequently:true});c.drawImage(canvas,0,0,t.width,t.height);const d=c.getImageData(0,0,t.width,t.height).data;let dark=0,ink=0,light=0;for(let i=0;i<d.length;i+=4){const v=(d[i]+d[i+1]+d[i+2])/3;if(v<245)ink++;if(v<40)dark++;if(v>220)light++;}return {ink:400*ink/d.length,dark:4*dark/d.length,light:4*light/d.length};}
// Scan several rows and columns for concentrated, narrow alternating bars. This is a candidate detector, not a decoder.
function barcodePattern(canvas){const t=document.createElement('canvas');t.width=Math.min(640,canvas.width);t.height=Math.max(1,Math.round(canvas.height*t.width/canvas.width));const c=t.getContext('2d',{willReadFrequently:true});c.drawImage(canvas,0,0,t.width,t.height);const {data}=c.getImageData(0,0,t.width,t.height);const pixel=(x,y)=>{const k=4*(y*t.width+x);return (data[k]+data[k+1]+data[k+2])/3<100;};for(const vertical of [false,true]){const length=vertical?t.height:t.width, breadth=vertical?t.width:t.height;if(length<80||breadth<24)continue;for(let pos=8;pos<breadth-8;pos+=Math.max(4,Math.round(breadth/36))){for(let start=0;start<length-65;start+=32){const end=Math.min(length,start+160);let changes=0,aligned=0,last=null;for(let k=start;k<end;k++){const a=vertical?pixel(pos,k):pixel(k,pos),b=vertical?pixel(pos+4,k):pixel(k,pos+4);if(last!==null&&last!==a)changes++;if(a===b)aligned++;last=a;}if(changes>=32&&aligned/(end-start)>.94)return true;}}}return false;}
let barcodeEngine;
async function barcodeCheck(r,page,n,rendered,text){const candidate=barcodePattern(rendered.canvas);try{
 if(barcodeEngine===undefined){if(typeof BarcodeDetector==='function'){const formats=await BarcodeDetector.getSupportedFormats();barcodeEngine=formats.length?new BarcodeDetector({formats}):null;}else barcodeEngine=null;}
 if(barcodeEngine){const codes=await barcodeEngine.detect(rendered.canvas);if(candidate&&!codes.length)finding(r,'Unreadable barcodes',n,'Barcode-like image pattern found, but no code decoded; inspect manually.');}
 else if(candidate)note(r,'Barcode verification unavailable: a barcode-like pattern was found, but this browser has no barcode decoder. Use a phone or scanner if needed.');
 }catch(e){note(r,'Barcode check could not run: '+err(e));if(candidate)note(r,'Barcode verification failed; use a separate scanner if necessary.');}}
function annotationChecks(r,n,ann,view,dests,doc){const widgets=[];const checks=[];for(const a of ann){const b=validBox(a.rect)?a.rect:null;const subtype=a.subtype||a.annotationType;if(b&&outside(b,view))finding(r,'Annotations outside page',n,'Annotation '+(subtype||a.id)+' extends beyond page.',b);
 if(subtype==='Widget'||a.fieldType){if(b)widgets.push({b,label:a.fieldName||a.id});if(b&&a.fieldValue!==undefined&&typeof a.fieldValue==='string'){const fs=a.defaultAppearanceData?.fontSize||10;if(fs>0&&a.fieldValue.length*fs*.5>b[2]-b[0]&&!a.multiLine)finding(r,'Overset labels',n,'Form field '+(a.fieldName||a.id)+' may overflow its box.',b);}}
 if(a.dest!==undefined&&a.dest!==null){checks.push((async()=>{try{let target=a.dest;if(typeof target==='string')target=dests[target]||await doc.getDestination(target);if(!Array.isArray(target)||!target.length)throw Error('Destination not found');const first=target[0];if(typeof first==='number'){if(first<0||first>=doc.numPages)throw Error('Page index out of range');}else await doc.getPageIndex(first);}catch(e){finding(r,'Broken internal links',n,'Internal destination cannot be resolved: '+err(e),b);}})());}
 }for(let i=0;i<widgets.length;i++)for(let j=i+1;j<widgets.length;j++)if(overlap(widgets[i].b,widgets[j].b))finding(r,'Overlapping form fields',n,widgets[i].label+' overlaps '+widgets[j].label,widgets[i].b);return Promise.all(checks);}
async function destinationResources(r,doc,dests){for(const [label,d] of Object.entries(dests)){let page=0;try{if(Array.isArray(d)&&d.length){page=typeof d[0]==='number'?d[0]+1:(await doc.getPageIndex(d[0]))+1;}}catch{}addResource(r,'Named destinations',label,page,label+' → '+page,JSON.stringify(d));}}
export async function inspect(file,opts,control){
 const r={name:file.webkitRelativePath||file.name,file,pageCount:0,resources:new Map(),findings:[],notes:[]};let doc,struct;
 try{const bytes=new Uint8Array(await file.arrayBuffer());control.check();doc=await open(bytes,control.password);r.pageCount=doc.numPages;
 try{struct=await P.PDFDocument.load(bytes,{updateMetadata:false});}catch(e){note(r,'Structural inventory unavailable: '+err(e));}
 const labels=await doc.getPageLabels().catch(()=>null),dests=await doc.getDestinations().catch(()=>({}));await destinationResources(r,doc,dests);
 const printed=new Map(),labelMap=new Map(),pPages=struct?.getPages()||[];
 for(let n=1;n<=doc.numPages;n++){control.check();control.progress(n,doc.numPages);let page,rendered;
 try{page=await doc.getPage(n);const view=page.view;const label=labels?.[n-1];if(label!==undefined&&label!==null){addResource(r,'Page labels',String(label),n,String(label));if(labelMap.has(label))finding(r,'Duplicate page numbers',n,'Page label '+label+' also appears on page '+labelMap.get(label));else labelMap.set(label,n);}
 let trim=null,bleed=null;
 if(struct&&pPages[n-1]){const c=struct.context,p=pPages[n-1].node;try{resourceTree(r,c,p,n);trim=boxOf(c,inherited(c,p,'TrimBox'));bleed=boxOf(c,inherited(c,p,'BleedBox'));const raw=val(c,inherited(c,p,'Rotate'));if(raw!==undefined&&(num(raw)%90!==0||!Number.isFinite(num(raw))))finding(r,'Conflicting page rotations',n,'Nonstandard Rotate value: '+key(raw));const own=p.get(N('Rotate')),parent=get(c,p,'Parent'),inheritedParent=inherited(c,parent,'Rotate');if(own!==undefined&&inheritedParent!==undefined&&num(val(c,own))!==num(val(c,inheritedParent)))finding(r,'Conflicting page rotations',n,'Page Rotate overrides a different parent value (may be intentional).');}catch(e){note(r,'Structural page '+n+': '+err(e));}}
 const ann=await page.getAnnotations({intent:'display'}).catch(e=>{note(r,'Page '+n+' annotation scan: '+err(e));return [];});await annotationChecks(r,n,ann,view,dests,doc);
 // Rendering first resolves font objects used by the drawing commands.
 try{rendered=await render(page,opts.pixels);}catch(e){note(r,'Page '+n+' render failed: '+err(e));}
 let opInfo={images:0,textOps:0};try{const ops=await page.getOperatorList();opInfo=inspectOps(r,page,n,ops,opts,trim,bleed);}catch(e){note(r,'Page '+n+' operator scan: '+err(e));}
 if(rendered)try{const px=scanPixels(rendered.canvas);if(px.ink<=opts.blank)finding(r,'Blank scan backs',n,'Only '+px.ink.toFixed(2)+'% non-white pixels; likely blank.');if(opInfo.images>0&&px.dark>.65&&px.light>.01&&px.light<.3)finding(r,'Inverted scans',n,'Dark pixels dominate a page with images; possible inverted scan.');}catch(e){note(r,'Page '+n+' render failed: '+err(e));}
 const content=await page.getTextContent().catch(e=>{note(r,'Page '+n+' text extraction: '+err(e));return {items:[],styles:{}};});let text='',textRuns=0;
 for(const t of content.items){if(typeof t.str!=='string'||!t.str.trim())continue;text+=t.str+' ';textRuns++;const b=textBox(t);if(outside(b,view))finding(r,'Text outside crop box',n,'Text extends outside crop: '+t.str.slice(0,100),b);
 if(trim&&bleed&&outside(b,trim)&&overlap(b,bleed))finding(r,'Objects in bleed area',n,'Text extends beyond TrimBox into BleedBox: '+t.str.slice(0,80),b);
 if(mappingProblem(t.str))finding(r,'Unmapped characters',n,'Extracted text contains a replacement or null character: '+t.str.slice(0,80)+'. This concerns copied/searchable text, not necessarily the visible page.',b);
 if(rendered&&t.width>0&&t.dir!=='ttb'){const size=Math.hypot(t.transform[2],t.transform[3]);if(size>0){const family=content.styles[t.fontName]?.fontFamily||'sans-serif';rendered.ctx.font=size+'px '+family;const measured=rendered.ctx.measureText(t.str).width;if(measured>t.width*1.25&&measured-t.width>3&&(outside(b,view)||t.str.length<35))finding(r,'Overset labels',n,'Text width estimate exceeds allocated run: '+t.str.slice(0,80),b);}}
 if(/^\s*\d{1,5}\s*$/.test(t.str)&&((b[1]-view[1])/(view[3]-view[1])<.07||(view[3]-b[3])/(view[3]-view[1])<.07)){const v=t.str.trim();if(printed.has(v)&&printed.get(v)!==n)finding(r,'Duplicate page numbers',n,'Possible repeated printed number '+v+' (also page '+printed.get(v)+').',b);else printed.set(v,n);}
 }
 if(!textRuns&&(opInfo.textOps||opInfo.images))finding(r,'Empty text layers',n,opInfo.textOps?'Text drawing operations but no extractable text.':'Image page with no searchable text (may be intentional).');
 if(rendered)await barcodeCheck(r,page,n,rendered,text);
 }catch(e){note(r,'Page '+n+' inspection failed: '+err(e));}finally{if(rendered)rendered.canvas.width=0;page?.cleanup();}await control.yield();}
 }catch(e){note(r,'File inspection failed: '+err(e));if(control.cancelled())throw e;}finally{if(doc)await doc.destroy().catch(()=>{});}
 r.resources=[...r.resources.values()].map(x=>({...x,pages:[...x.pages].sort((a,b)=>a-b)}));return r;
}
export async function exportPages(selections,{rasterFallback=true,passwordPrompt,check=()=>{}}={}){
 const result=await P.PDFDocument.create();const warnings=[];for(const {file,pages} of selections){check();const bytes=new Uint8Array(await file.arrayBuffer());let src=null,reader=null;try{src=await P.PDFDocument.load(bytes,{updateMetadata:false});}catch(e){if(!rasterFallback)throw e;}
 try{if(src){try{const copies=await result.copyPages(src,pages.map(n=>n-1));for(const p of copies)result.addPage(p);continue;}catch(e){if(!rasterFallback)throw e;warnings.push(file.name+': vector copy failed; using images.');}}
 reader=await open(bytes,passwordPrompt);warnings.push(file.name+': image-only export; editable text and links are lost.');for(const n of pages){check();const page=await reader.getPage(n);const r=await render(page,1800);const blob=await new Promise((resolve,reject)=>r.canvas.toBlob(b=>b?resolve(b):reject(Error('Canvas encoding failed')),'image/png'));const img=await result.embedPng(await blob.arrayBuffer());const v=page.getViewport({scale:1});const p=result.addPage([v.width,v.height]);p.drawImage(img,{x:0,y:0,width:v.width,height:v.height});r.canvas.width=0;}}
 finally{if(reader)await reader.destroy().catch(()=>{});}}
 if(!result.getPageCount())throw Error('No pages selected.');return {bytes:await result.save({useObjectStreams:false}),warnings};
}
