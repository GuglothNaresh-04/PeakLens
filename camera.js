'use strict';
const $ = id => document.getElementById(id);
const camera=$('cam'), video=$('view'), snap=$('capture'), still=$('still');
let stream, generation=0, facing='environment', url, timer=false, grid=false;
const say=msg=>{$('status').textContent=msg;};
function release(){
  ++generation;
  if(stream) stream.getTracks().forEach(t=>t.stop());
  stream=null; video.srcObject=null;
  if(url) URL.revokeObjectURL(url);
  url=null; still.removeAttribute('src');$('save').removeAttribute('href');
  $('count').textContent='';
}
function exit(){release();if(camera.open)camera.close();}
function ready(){
  return video.readyState>=2 && stream?.getVideoTracks()[0]?.readyState==='live' && video.videoWidth>0;
}
function busy(on){
  snap.disabled=on; $('flip').disabled=on; $('timer').disabled=on;
}
function review(on){
  $('review').hidden=!on;$('live').hidden=on;
  still.hidden=!on;video.hidden=on;
  $('frame').classList.toggle('grid',grid&&!on);
}
async function start(){
  release(); review(false);busy(true);
  const run=generation;
  say('Allow camera access for a local preview.');
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error('Unavailable');
    const lite=(navigator.deviceMemory||4)<=2;
    const feed=await navigator.mediaDevices.getUserMedia({audio:false,video:{
      facingMode:{ideal:facing},width:{ideal:lite?1280:1920},height:{ideal:lite?720:1080}
    }});
    if(!camera.open||run!==generation){feed.getTracks().forEach(t=>t.stop());return;}
    stream=feed;
    const track=feed.getVideoTracks()[0];
    track.onended=()=>{if(run===generation){busy(true);say('Camera stopped. Close and reopen to try again.');}};
    video.srcObject=feed;
    await video.play();
    if(run!==generation)return;
    busy(false);
    const dir=track.getSettings?.().facingMode;
    say((dir==='user'?'Front · ':dir==='environment'?'Rear · ':'')+video.videoWidth+' × '+video.videoHeight+' preview');
    if(dir)facing=dir;
    const devices=await navigator.mediaDevices.enumerateDevices().catch(()=>[]);
    if(run===generation)$('flip').disabled=devices.filter(d=>d.kind==='videoinput').length===1;
  }catch(e){
    if(run!==generation)return;
    release(); busy(true);
    say(e.name==='NotAllowedError'?'Camera permission was declined. Allow access in site settings to retry.':
      e.name==='NotReadableError'?'Close other apps using your camera and try again.':'Camera unavailable. Use an HTTPS browser with a working camera.');
  }
}
function frame(){
  if(!ready())throw new Error('Preview unavailable');
  const c=document.createElement('canvas');
  c.width=video.videoWidth;c.height=video.videoHeight;
  c.getContext('2d',{alpha:false}).drawImage(video,0,0);
  return new Promise((resolve,reject)=>c.toBlob(blob=>{
    c.width=c.height=1;
    if(blob)resolve(blob);else reject(new Error('Could not encode image'));
  },'image/jpeg',0.96));
}
async function shoot(){
  if(!ready()||snap.disabled)return;
  const run=generation;
  busy(true);
  try{
    if(timer)for(let i=3;i>0;i--){
      $('count').textContent=i;
      await new Promise(done=>setTimeout(done,1000));
      if(run!==generation)return;
    }
    $('count').textContent='';say('Capturing…');
    let blob;
    if('ImageCapture' in window){
      try{blob=await new ImageCapture(stream.getVideoTracks()[0]).takePhoto();}catch(e){/* Use the live frame instead. */}
    }
    if(run!==generation)return;
    if(!blob?.size)blob=await frame();
    if(run!==generation)return;
    url=URL.createObjectURL(blob);still.src=url;
    if(still.decode)await still.decode();
    if(run!==generation)return;
    $('save').href=url;
    $('save').download='PeakLens-'+Date.now()+'.'+(blob.type==='image/png'?'png':blob.type==='image/webp'?'webp':'jpg');
    review(true);
    stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
    say((still.naturalWidth?still.naturalWidth+' × '+still.naturalHeight+' · ':'')+'Save a copy before closing.');
  }catch(e){
    if(run!==generation)return;
    if(url)URL.revokeObjectURL(url);url=null;
    busy(false);say('Could not capture this photo. Try again.');
  }
}
$('openCam').onclick=()=>{
  if(!camera.showModal){alert('Please use a current browser with camera support.');return;}
  camera.showModal();start();
};
$('closeCam').onclick=exit;camera.oncancel=release;
$('again').onclick=start;snap.onclick=shoot;
$('flip').onclick=()=>{facing=facing==='user'?'environment':'user';start();};
$('timer').onclick=()=>{timer=!timer;$('timer').setAttribute('aria-pressed',String(timer));$('timer').textContent=timer?'3 sec':'Timer';};
$('grid').onclick=()=>{grid=!grid;$('grid').setAttribute('aria-pressed',String(grid));$('frame').classList.toggle('grid',grid);};
window.addEventListener('pagehide',exit);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&camera.open&&!url)exit();
});
