// The worker receives the local File directly. There are no upload endpoints.
'use strict';
importScripts('vendor/pdf-lib.min.js');
const {PDFDocument, PDFDict, PDFName, PDFRawStream} = PDFLib;
const name = s => PDFName.of(s);
const get = (d,key) => d.lookup(name(key));
const val = (d,key) => get(d,key)?.asNumber?.();
const has = (d,key) => d.has(name(key));
const progress = (percent,message) => self.postMessage({percent,message});
const save = doc => doc.save({useObjectStreams:true,updateFieldAppearances:false,addDefaultPage:false,objectsPerTick:200});
class Problem extends Error {}
function signed(d){
  return !!d && (get(d,'Type') === name('Sig') || get(d,'Type') === name('DocTimeStamp') ||
    (has(d,'ByteRange') && has(d,'Contents')) || (get(d,'FT')===name('Sig') && has(d,'V')));
}
function photo(ref,stream) {
  const d=stream.dict;
  const width=val(d,'Width'),height=val(d,'Height'),color=get(d,'ColorSpace');
  if(!(width>0&&height>0) || width*height>24000000 || width*height<4096 ||
     val(d,'BitsPerComponent')!==8 || ![name('DeviceRGB'),name('DeviceGray')].includes(color) ||
     ['Mask','SMask','Decode','ImageMask','SMaskInData','Alternates','F'].some(k=>has(d,k))) return;
  const f=get(d,'Filter'), jpeg=f===name('DCTDecode');
  if(f&&!jpeg&&f!==name('FlateDecode')) return;
  const parms=get(d,'DecodeParms');
  if(parms&&(!(parms instanceof PDFDict)||jpeg||val(parms,'Predictor')>1))return;
  if(stream.getContentsSize()<1500)return;
  return {ref,stream,width,height,jpeg,flate:!!f,gray:color===name('DeviceGray')};
}
// Bound decoded pixels to the declared dimensions. Ignore unsupported streams.
async function inflate(data,length) {
  const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const output=new Uint8Array(length);
  let offset=0;
  while(true){
    const {value,done}=await reader.read();
    if(done) break;
    if(offset+value.length>length){await reader.cancel();return;}
    output.set(value,offset); offset+=value.length;
  }
  if(offset===length)return output;
}
async function bitmap(item) {
  const {width,height,jpeg,flate,gray,stream}=item;
  const data=stream.getContents();
  if(jpeg) return createImageBitmap(new Blob([data],{type:'image/jpeg'}),{imageOrientation:'none'});
  const expected=width*height*(gray?1:3);
  const samples=flate ? await inflate(data,expected) : data;
  if(!samples||samples.length!==expected)return;
  const pixels=new Uint8ClampedArray(width*height*4);
  for(let j=0,i=0;i<pixels.length;i+=4){
    const first=samples[j++];
    pixels[i]=first;pixels[i+1]=gray?first:samples[j++];pixels[i+2]=gray?first:samples[j++];pixels[i+3]=255;
  }
  return createImageBitmap(new ImageData(pixels,width,height));
}
async function encode(item,fidelity) {
  const pic=await bitmap(item);
  if(!pic)return;
  let canvas;
  try {
    if(pic.width!==item.width||pic.height!==item.height)return;
    const scale=Math.min(1,0.18+1.04*fidelity);
    const width=Math.max(1,Math.round(pic.width*scale)),height=Math.max(1,Math.round(pic.height*scale));
    canvas=new OffscreenCanvas(width,height);
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(pic,0,0,width,height);
    const blob=await canvas.convertToBlob({type:'image/jpeg',quality:fidelity});
    if(blob.type!=='image/jpeg'||blob.size>=item.stream.getContentsSize())return;
    const dict=item.stream.dict.clone();
    dict.delete(name('DecodeParms'));
    dict.set(name('Filter'),name('DCTDecode'));
    dict.set(name('Width'),dict.context.obj(width));
    dict.set(name('Height'),dict.context.obj(height));
    dict.set(name('ColorSpace'),name('DeviceRGB'));
    return PDFRawStream.of(dict,new Uint8Array(await blob.arrayBuffer()));
  } finally {pic.close();if(canvas){canvas.width=1;canvas.height=1;}}
}
async function compress({file,mode,target,quality}) {
  progress(3,'Reading the PDF…');
  const pdf=await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false,throwOnInvalidObject:true});
  const pages=pdf.getPageCount();
  if(!pages)throw new Problem('This PDF has no pages.');
  const objects=pdf.context.enumerateIndirectObjects();
  const images=[],masked=new Set();
  for(const [,v] of objects){
    const d=v instanceof PDFRawStream ? v.dict : v instanceof PDFDict ? v : null;
    if(signed(d))throw new Problem('This document appears to be digitally signed. Compress an unsigned copy to preserve the signed original.');
    if(d)for(const key of ['SMask','Mask'])if(has(d,key))masked.add(get(d,key));
  }
  if(mode==='target' && file.size<=target)return {pages,already:true};
  progress(8,'Repacking the document…');
  for(const [ref,v] of objects){
    if(!(v instanceof PDFRawStream))continue;
    const d=v.dict, isImage=get(d,'Subtype')===name('Image');
    if(isImage && !masked.has(v)){
      const item=photo(ref,v);
      if(item)images.push(item);
    }
    // Do not modify encoded streams, embedded files or external references.
    if(!has(d,'Filter')&&!has(d,'F')&&!has(d,'DecodeParms')&&v.getContentsSize()>256&&
       v.getContentsSize()<32000000 && (isImage||!has(d,'Type')||get(d,'Subtype')===name('Form'))){
      const packed=pdf.context.flateStream(v.getContents());
      if(packed.getContentsSize()+32<v.getContentsSize()){
        const dict=d.clone();dict.set(name('Filter'),name('FlateDecode'));
        pdf.context.assign(ref,PDFRawStream.of(dict,packed.getContents()));
      }
    }
  }
  let best=await save(pdf),changed=0;
  const capable=typeof OffscreenCanvas!=='undefined' && typeof createImageBitmap==='function' &&
    typeof OffscreenCanvas.prototype.convertToBlob==='function';
  if(images.length && mode!=='safe' && capable && !(mode==='target'&&best.length<=target)){
    const base=images.map(x=>pdf.context.lookup(x.ref));
    // Each pass starts from the original images to avoid cumulative JPEG damage.
    let low=.12,high=.95,topFit=-1;
    const passes=mode==='target'?6:1;
    for(let pass=0;pass<passes;pass++){
      const q=mode==='quality'?quality:pass===0?low:(low+high)/2;
      let count=0;
      for(let i=0;i<images.length;i++){
        const item=images[i];
        if(i%Math.max(1,Math.ceil(images.length/60))===0)
          progress(Math.round(15+75*(pass+i/images.length)/passes),'Optimising image '+(i+1)+' of '+images.length+(passes>1?' · pass '+(pass+1)+' of '+passes:''));
        let replacement;
        try{replacement=await encode(item,q);}catch{/* An unreadable or unsupported image keeps its original data. */}
        if(replacement && replacement.getContentsSize()<base[i].getContentsSize()){
          count++;pdf.context.assign(item.ref,replacement);
        }else pdf.context.assign(item.ref,base[i]);
      }
      if(!count && pass===0)break;
      const candidate=await save(pdf),fits=mode==='target' && candidate.length<=target;
      if((fits && q>topFit)||(topFit<0 && candidate.length<best.length)){
        best=candidate;changed=count;
        if(fits)topFit=q;
      }
      if(mode!=='target'||(pass===0&&!fits))break;
      if(fits)low=q;else high=q;
    }
  }
  progress(94,'Checking the output…');
  const compatibility=!capable && images.length>0 && mode!=='safe';
  if(best.length>=file.size)return {pages,unchanged:true,compatibility};
  const check=await PDFDocument.load(best,{updateMetadata:false,throwOnInvalidObject:true});
  if(check.getPageCount()!==pages)throw new Problem('The page count changed. Please keep the original file.');
  return {bytes:best,pages,changed,compatibility};
}
self.onmessage=async ({data})=>{
  try{
    const result=await compress(data);
    self.postMessage({result},result.bytes?[result.bytes.buffer]:[]);
  }catch(e){
    const error=e instanceof Problem ? e.message : /encrypt|password/i.test(e.message)?
      'This PDF is password protected. Choose an unencrypted copy.' :
      'This PDF could not be read or processed. Check that it opens correctly and try a smaller file.';
    self.postMessage({error});
  }
};