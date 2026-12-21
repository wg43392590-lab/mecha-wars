// The code carries only campaign data. Sound stays local to each device.
const campaignCodes=(()=>{
 const mask=(items,first)=>items.reduce((n,i)=>i<first?n:n|(1<<(i-first)),0);
 const two=n=>String(n).padStart(2,'0');
 function check(s){
  let n=0;
  for(const digit of s)n=(10*n+Number(digit))%97;
  return two(n);
 }
 function encode(d){
  const s='1'+d.gold+mask(d.mechs,2)+two(mask(d.scenes,1))+d.mech+d.scene+d.level+d.cleared;
  return s+check(s)
 }
 function decode(value){
  const code=value.replace(/[\s-]/g,'');
  if(!/^1(0|[1-9]\d{0,14})\d{9}$/.test(code))return null;
  const s=code.slice(0,-2);
  if(check(s)!==code.slice(-2))return null;
  const gold=Number(s.slice(1,-7)),mechBits=Number(s.slice(-7,-6)),sceneBits=Number(s.slice(-6,-4));
  const [mech,scene,level,cleared]=s.slice(-4).split('').map(Number);
  if(mechBits>7||sceneBits>15||cleared>3||level>2||level>cleared)return null;
  const mechs=[0,1],scenes=[0];
  for(let i=1;i<5;i++){
   if(i>=2&&(mechBits&(1<<(i-2))))mechs.push(i);
   if(sceneBits&(1<<(i-1)))scenes.push(i)
  }
  if(!mechs.includes(mech)||!scenes.includes(scene))return null;
  return {gold,mechs,scenes,mech,scene,level,cleared}
 }
 return {encode,decode}
})();

function setOfflineLabel(text){
 offlineLabel=text;
 const field=$('offline');
 if(field)field.textContent=text
}
let offlineLabel='本地单文件，可离线玩';
async function prepareOffline(){
 if(location.protocol==='file:')return;
 if(!window.isSecureContext||!('serviceWorker' in navigator)){
  setOfflineLabel('当前仅支持在线玩');return
 }
 setOfflineLabel('正在下载离线版…');
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  if(!reg.active&&reg.installing){
   const worker=reg.installing;
   worker.addEventListener('statechange',()=>{
    if(worker.state==='redundant'&&!reg.active)setOfflineLabel('离线下载失败，请联网刷新')
   })
  }
  const active=await navigator.serviceWorker.ready;
  if(active.scope!==new URL('./',location.href).href)return;
  setOfflineLabel('离线版已就绪');
  if(!localStorage.getItem(storeName+'.offline')){
   localStorage.setItem(storeName+'.offline','1');
   if(mode==='home'&&!modal)notify('离线版已就绪，可以断网玩了')
  }
 }catch(e){if(offlineLabel!=='离线版已就绪')setOfflineLabel('离线下载失败，请联网刷新')}
}
function campaignSummary(d){
 return '<div class="summary">'+coin+d.gold+'　已通关 '+d.cleared+'/3　机甲 '+d.mechs.length+'/5　背景 '+d.scenes.length+'/5</div>'
}
function progressPanel(){
 const code=campaignCodes.encode(db);
 popup('progress','游戏存档',campaignSummary(db)+
  '<p>在另一台设备上打开游戏，点「存档 → 导入存档」，输入下方数字。进度变化后请重新复制。</p>'+
  '<div class="saveCode" id="saveCode">'+code.replace(/(\d{4})(?=\d)/g,'$1 ')+'</div>'+
  '<div class="saveState">'+(stored?'已在本机自动保存':'本机无法保存，请记下存档码')+'　·　<span id="offline"></span></div>',
  [['导入存档',importPanel],['复制存档码',async()=>{
    try{await navigator.clipboard.writeText(code);notify('存档码已复制')}
    catch{
     const range=document.createRange();range.selectNodeContents($('saveCode'));
     const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
     notify(document.execCommand('copy')?'存档码已复制':'请手动复制或记下数字')
    }
  },true]],closeModal,'saves');
 $('offline').textContent=offlineLabel
}
function importPanel(){
 function preview(){
  const d=campaignCodes.decode($('transfer').value);
  if(!d){$('invalid').textContent='存档码有误，请核对数字后再试。';return}
  popup('confirm','确认导入', '<p>这台设备当前的进度</p>'+campaignSummary(db)+
   '<p>即将导入的进度　·　'+heroes[d.mech].name+'　·　'+names[d.scene]+'</p>'+campaignSummary(d)+
   '<p>导入会替换本机进度。请先保留需要的旧存档码。</p>',
   [['取消',progressPanel],['确认替换',()=>{
    Object.assign(db,d);save();home();notify(stored?'存档已导入':'已导入，本机无法自动保存')
   },true]],progressPanel,'saves')
 }
 popup('import','导入存档','<p>输入原设备上「存档」里的数字。</p>'+
  '<input id="transfer" aria-label="存档码" placeholder="在这里输入或粘贴存档码" inputmode="numeric" maxlength="40" autocomplete="off" spellcheck="false">'+
  '<p id="invalid" role="alert"></p>',[['返回',progressPanel],['查看进度',preview,true]],progressPanel,'saves');
 $('transfer').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();preview()}};
 $('transfer').oninput=()=>{$('invalid').textContent=''}
}
