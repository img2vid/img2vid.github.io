(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form=$('compress'), file=$('file'), drop=$('drop');
  const mode=()=>form.elements.mode.value;
  const bytes=()=>Math.floor(Number($('amount').value)*($('unit').value==='MB'?1000000:1000));
  const format=n=>n<1000 ? n+' bytes' : n<1000000 ? +(n/1000).toFixed(2)+' KB' : +(n/1000000).toFixed(2)+' MB';
  const precise=n=>format(n)+' ('+n.toLocaleString('en-US')+' bytes)';
  let input=null, url=null, job=null;
  function clear(){
    if(url)URL.revokeObjectURL(url);
    url=null;$('download').removeAttribute('href');
    $('error').hidden=$('result').hidden=true;
  }
  function stop(){
    if(job)job.terminate();
    job=null;$('busy').hidden=true;
    $('browse').disabled=$('remove').disabled=$('settings').disabled=false;
    drop.removeAttribute('aria-disabled');
  }
  function fail(text){
    stop();clear();
    $('error').textContent=text;$('error').hidden=false;
    $('error').scrollIntoView({block:'nearest'});
  }
  function choose(f){
    if(job)return;
    clear();
    input=f||null;
    $('emptyFile').hidden=!!input;
    $('remove').hidden=$('chosen').hidden=!input;
    $('run').disabled=!input;
    $('browse').querySelector('span').textContent=input?'Change PDF':'Choose PDF';
    if(!input)return;
    if(!/\.pdf$/i.test(input.name)&&input.type!=='application/pdf'){choose(null);fail('Choose a PDF file.');return;}
    if(!input.size){choose(null);fail('The selected file is empty.');return;}
    $('name').textContent=input.name;
    $('size').textContent=precise(input.size);
  }
  function update(){
    const isTarget=mode()==='target', image=mode()==='quality';
    $('targetOpts').hidden=!isTarget;$('amount').disabled=!isTarget;
    $('qualityOpts').hidden=!image;$('pct').textContent=$('quality').value+'%';
    $('hint').textContent=isTarget?'If the limit is too small, you’ll get the closest smaller result available.':
      image?'Lower quality can make photos smaller and soften fine details. Text stays selectable.':
      'Repack the PDF without reducing the quality of its images. Already optimised files may stay the same size.';
    for(const button of document.querySelectorAll('[data-size]'))
      button.setAttribute('aria-pressed',button.dataset.size===Number($('amount').value)+' '+$('unit').value);
    clear();
  }
  function complete(result,target){
    stop();
    const original=input.size,final=result.bytes?.length||original;
    const missed=target && final>target, saved=original-final;
    $('outcome').textContent=result.already?'Already under the limit':missed?'Target size not reached':!saved?'No smaller copy found':target?'Target size reached':'Compression complete';
    $('numbers').textContent=result.pages+(result.pages===1?' page':' pages')+' · '+format(original)+' → '+precise(final)+(saved?' · '+(100*saved/original).toFixed(1)+'% saved':'');
    const description=[];
    if(missed)description.push('The best result is '+format(final-target)+' over the limit. Try a larger target.');
    if(!saved)description.push('Your original file is unchanged.');
    else if(result.changed)description.push(result.changed+(result.changed===1?' image was':' images were')+' recompressed. Check the downloaded copy.');
    else description.push('No images lost quality.');
    if(result.compatibility)description.push('This browser supports lossless repacking only.');
    $('details').textContent=description.join(' ');
    const link=$('download');
    link.hidden=!saved;
    if(saved){
      url=URL.createObjectURL(new Blob([result.bytes],{type:'application/pdf'}));
      link.href=url;link.download=input.name.replace(/\.pdf$/i,'')+'-compressed.pdf';
    }
    $('result').hidden=false;$('result').focus({preventScroll:true});
    $('result').scrollIntoView({block:'nearest'});
  }
  drop.onclick=e=>{if(!job&&!e.target.closest('#file,#remove'))file.click();};
  $('remove').onclick=()=>{choose(null);$('browse').focus();};
  file.onchange=()=>{if(file.files.length)choose(file.files[0]);file.value='';};
  for(const type of ['dragover','drop'])window.addEventListener(type,e=>e.preventDefault());
  drop.ondragover=()=>{if(!job)drop.classList.add('over');};
  drop.ondragleave=()=>drop.classList.remove('over');
  drop.ondrop=e=>{
    drop.classList.remove('over');if(job)return;
    if(e.dataTransfer.files.length!==1){fail('Choose one PDF at a time.');return;}
    choose(e.dataTransfer.files[0]);
  };
  $('settings').oninput=update;
  for(const btn of document.querySelectorAll('[data-size]'))btn.onclick=()=>{
    const [size,unit]=btn.dataset.size.split(' ');
    $('amount').value=size;$('unit').value=unit;update();
  };
  $('cancel').onclick=()=>{stop();$('run').focus();};
  form.onsubmit=e=>{
    e.preventDefault();if(!input||job)return;
    clear();
    const request={file:input,mode:mode(),target:mode()==='target'?bytes():0,quality:Number($('quality').value)/100};
    if(mode()==='target'&&!(Number.isSafeInteger(request.target)&&request.target>=1)){fail('Enter a positive target size in KB or MB.');return;}
    $('settings').disabled=$('remove').disabled=$('browse').disabled=true;
    drop.setAttribute('aria-disabled','true');$('busy').hidden=false;
    $('step').textContent='Reading the PDF…';$('busy').querySelector('progress').value=0;
    $('busy').scrollIntoView({block:'nearest'});
    try{
      job=new Worker('/compress-pdf/worker.js');
      job.onmessage=({data})=>{
        if(data.error)fail(data.error);
        else if(data.result)complete(data.result,request.target);
        else{$('step').textContent=data.message;$('busy').querySelector('progress').value=data.percent;}
      };
      job.onerror=()=>fail('The compressor could not start or ran out of memory. Reload the page or try a smaller file.');
      job.postMessage(request);
    }catch{fail('Local compression is unavailable. Try an up-to-date browser.');}
  };
  window.addEventListener('pagehide',event=>{if(!event.persisted){stop();clear();}});
  update();
})();