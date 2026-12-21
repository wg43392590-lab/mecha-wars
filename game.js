'use strict';
const $=s=>document.getElementById(s);
const icon=id=>'<svg class="'+(id==='gold'?'coin':'icon')+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const coin=icon('gold'),lock=icon('lock'),names=['训练机库','龙影刀阵','海湾基地','霓虹之夜','熔岩峡谷'];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(x,a)),mix=(a,b,t)=>a+(b-a)*clamp(t);
const heroes=[
 {name:'苍穹先锋',type:'均衡型',hp:130,atk:13,spd:85,color:'#50d7ff',cad:.40,charge:21},
 {name:'赤焰疾风',type:'速攻型',hp:105,atk:11,spd:105,color:'#ff5252',cad:.32,charge:18},
 {name:'重装泰坦',type:'重装型',hp:175,atk:17,spd:68,color:'#ffb523',cad:.48,charge:22},
 {name:'碧空飞翼',type:'机动型',hp:120,atk:12,spd:118,color:'#31fbd8',cad:.34,charge:25},
 {name:'暗影修罗',type:'强攻型',hp:125,atk:19,spd:90,color:'#e37bff',cad:.42,charge:20}
];
const enemies=[
 {name:'裂岩兽',gun:'AUG',hp:176,shots:3,gap:.26,delay:1.85,speed:455,damage:7,h:282,fire:.618},
 {name:'幻毒蛛',gun:'P90',hp:235,shots:6,gap:.13,delay:1.62,speed:515,damage:5,h:304,fire:.612},
 {name:'赤炎魔龙',gun:'M4',hp:309,shots:4,gap:.19,delay:1.32,speed:605,damage:8,h:323,fire:.55}
];
const nums=['一','二','三'],price=2;
let db={gold:0,mechs:[0,1],scenes:[0],mech:0,scene:0,level:0,cleared:0,sound:true};
const storeName='mecha.duel.campaign.1';
let stored=true;
try{
 const old=JSON.parse(localStorage.getItem(storeName)||'null');
 if(old){
  const progress=campaignCodes.decode(campaignCodes.encode(old));
  if(progress)Object.assign(db,progress,{sound:old.sound!==false})
 }
}catch(e){stored=false}
function save(){try{localStorage.setItem(storeName,JSON.stringify(db));stored=true}catch(e){stored=false}}
const touchMode=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('touch',touchMode);
const art={},world=[],actors=[],app=$('app'),play=$('play'),ctx=play.getContext('2d');
let g,mode='home',modal='',paused=false,toastID,ready=false;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sprite(img,x=0,y=0,w=img.width,h=img.height,poly){
 const c=canvas(w,h),p=c.getContext('2d');
 if(poly){p.beginPath();poly.forEach(([a,b])=>p.lineTo(a-x,b-y));p.closePath();p.clip()}
 p.drawImage(img,x,y,w,h,0,0,w,h);
 return c
}
function paint(c,img){c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return c}
function copy(img){return paint(canvas(1,1),img)}
function arrange(){
 const edges=getComputedStyle(document.body);
 const l=parseFloat(edges.paddingLeft),r=parseFloat(edges.paddingRight),t=parseFloat(edges.paddingTop),b=parseFloat(edges.paddingBottom);
 const width=innerWidth-l-r,height=innerHeight-t-b;
 const vert=height>width,w=vert?height:width,h=vert?width:height;
 app.style.left=(l+width/2)+'px';app.style.top=(t+height/2)+'px';
 const s=Math.min(h/810,w/1390),vw=w/s,vh=h/s;
 Object.assign(app.style,{width:vw+'px',height:vh+'px',transform:'translate(-50%,-50%) rotate('+(vert?90:0)+'deg) scale('+s+')'});
 $('arena').style.transform='translate(-50%,-50%) scale('+Math.min(vw/1440,vh/810)+')';
 $('machine').style.height=Math.min(vh*.795,vw*.485)+'px';
 $('machine').style.top=(vh>880?55:52.5)+'%';
}
arrange();addEventListener('resize',arrange);
async function init(){
 await Promise.all(Object.entries(files).map(async ([k,url])=>{
  let im=new Image();art[k]=im;im.src=url;await im.decode()
 }));
 world.push(art.base,art.blades,art.dock,sprite(art.zones,0,0,1254,626),sprite(art.zones,0,628,1254,626));
 const {squad:s,punch:p,duel:d,beasts:b}=art;
 const base=[art.aero,sprite(s,60,3,493,585),sprite(s,657,1,558,589),sprite(s,60,595,546,651),sprite(s,645,598,563,649)];
 const action=[sprite(p,14,20,621,420),sprite(p,22,451,611,379,[[20,448],[583,448],[590,656],[633,731],[633,830],[20,830]]),sprite(p,595,447,648,381,[[595,447],[1245,447],[1245,828],[674,828],[595,655]]),sprite(p,10,833,629,425,[[10,833],[596,833],[588,1037],[637,1138],[640,1261],[10,1261]]),sprite(p,595,833,650,428,[[609,833],[1247,833],[1247,1261],[656,1261],[595,1031]])];
 const faces=[[298,-3,455],[115,0,250],[118,0,251],[87,41,270],[82,0,287]];
 heroes.forEach((a,i)=>{a.body=base[i];a.punch=action[i];const [x,y,size]=faces[i];a.face=sprite(a.body,x,y,size,size)});
 heroes[0].upper=sprite(p,636,0,598,444);
 enemies[0].body=sprite(b,5,160,521,755,[[5,160],[494,160],[499,538],[526,640],[526,919],[5,919]]);
 enemies[1].body=sprite(art.p90,51,12,932,1512);
 enemies[2].body=sprite(b,949,66,587,861,[[998,66],[1536,66],[1536,927],[994,927],[995,559],[949,525],[949,365]]);
 const heads=[[105,34,277],[150,125,557],[129,100,320]];
 enemies.forEach((a,i)=>{const [x,y,w]=heads[i];a.face=sprite(a.body,x,y,w,w)});
 actors.push(sprite(d,168,0,353,695),sprite(d,765,0,321,698),sprite(d,0,708,603,546),sprite(d,659,714,595,540));
 $('background').innerHTML=icon('photo')+'背景';
 $('progress').innerHTML=icon('disk')+'存档';$('progress').onclick=progressPanel;
 $('pauseBtn').innerHTML=icon('pause');$('how').innerHTML=icon('help');$('start').innerHTML='开始战斗'+icon('go');
 ready=true;home();$('load').hidden=true;requestAnimationFrame(frame);prepareOffline()
}
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>$('toast').hidden=true,1850)}
function renderMenu(){
 const a=heroes[db.mech],foe=enemies[db.level];
 $('scenery').classList.toggle('dragon',db.scene===1);paint($('scenery'),world[db.scene]);paint($('robot'),a.body);
 $('wallet').innerHTML=coin+db.gold;$('wallet').setAttribute('aria-label','金币 '+db.gold);
 soundIcon();
 $('serial').textContent='MX-0'+(db.mech+1);
 $('heroName').innerHTML=a.name+'<span>'+a.type+'</span>';
 $('stats').innerHTML=[['armor','耐久',a.hp],['hit','拳力',a.atk],['speed','速度',a.spd]].map(([s,n,v])=>'<span>'+icon(s)+n+'<strong>'+v+'</strong></span>').join('');
 $('roster').replaceChildren();
 heroes.forEach((m,i)=>{
   const b=document.createElement('button'),active=i===db.mech,owned=db.mechs.includes(i);
   b.className='portrait'+(active?' active':'')+(owned?'':' closed');
   b.style.setProperty('--color',m.color);
   b.title=m.name+' · '+m.type+(owned?'':' · 2 枚金币解锁');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',active);
   b.append(copy(m.face));if(active)b.insertAdjacentHTML('beforeend','<div class="check">'+icon('ok')+'</div>');
   if(!owned)b.insertAdjacentHTML('beforeend','<span class="cost">'+lock+coin+'2</span>');
   b.onclick=()=>choose(false,i);$('roster').append(b)
 });
 $('level').innerHTML='<div>第'+nums[db.level]+'关<small>'+foe.gun+'</small></div>';
 $('level').prepend(copy(foe.face));$('level').title='选择关卡'
}
function soundIcon(){$('sound').innerHTML=icon(db.sound?'speaker':'silent');$('sound').title=db.sound?'关闭音效':'开启音效'}
function home(){
 mode='home';g=null;paused=false;closeModal();releaseAll();$('toast').hidden=true;
 $('arena').hidden=true;$('lobby').hidden=false;renderMenu()
}
function closeModal(){modal='';$('cover').hidden=true;$('dialog').replaceChildren()}
function popup(id,title,content,actions=[],back=closeModal,style=''){
 $('toast').hidden=true;
 if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
 modal=id;const box=$('dialog');box.className=style;
 box.innerHTML=(title?'<h2>'+title+'</h2>':'')+content;
 if(back){const x=document.createElement('button');x.className='x';x.innerHTML=icon('close');x.ariaLabel='关闭';x.onclick=back;box.append(x)}
 if(actions.length){
  const row=document.createElement('div');row.className='actions';
  actions.forEach(([txt,fn,main])=>{const el=document.createElement('button');el.innerHTML=txt;el.className=main?'prime':'minor';el.onclick=fn;row.append(el)});
  box.append(row)
 }
 $('cover').hidden=false
}
function choose(scene,i,pay=false){
 const owned=scene?db.scenes:db.mechs;
 const m=heroes[i],name=scene?names[i]:m.name;
 if(!owned.includes(i)){
   if(!pay){
    const content=scene?'<canvas class="offer"></canvas>':'<div class="wide"><canvas></canvas><div><b>'+m.name+'</b><p>'+m.type+'　耐久 '+m.hp+'　拳力 '+m.atk+'　速度 '+m.spd+'</p></div></div>';
    const back=scene?showScenes:closeModal;
    const enough=db.gold>=price;
    popup('buy',(scene?name:'解锁机甲')+'<small>'+coin+' '+db.gold+'</small>',content+'<p>解锁需要 <strong>2 枚金币</strong>。'+(enough?'解锁后将自动换上。':'赢一关就能拿到 2 枚金币。')+'</p>',[['返回',back],enough?['解锁并使用',()=>choose(scene,i,true),true]:['去战斗',()=>start(),true]],back);
    paint(document.querySelector('#dialog canvas'),scene?world[i]:m.body);
    return
   }
   if(db.gold<price)return;
   db.gold-=price;owned.push(i);sfx('coin');notify('已解锁「'+name+'」')
 }
 if(scene)db.scene=i;else db.mech=i;
 save();closeModal();renderMenu();
 const robot=$('machine');robot.classList.remove('play');void robot.offsetWidth;robot.classList.add('play');
 clearTimeout(robot.endTimer);robot.endTimer=setTimeout(()=>robot.classList.remove('play'),330)
}
function showScenes(){
 popup('scenes','更换背景<small>'+coin+' '+db.gold+'</small>','<div class="gallery"></div><div class="tip">机库和战斗共用所选背景。每次通关都能获得 2 枚金币。</div>',[],closeModal,'scenes');
 world.forEach((a,i)=>{
  const b=document.createElement('button');const active=db.scene===i;
  b.className=active?'active':'';
  b.innerHTML='<label>'+names[i]+'<span>'+(active?'使用中':db.scenes.includes(i)?'换上':lock+coin+' 2')+'</span></label>';
  b.prepend(copy(a));b.onclick=()=>choose(true,i);document.querySelector('.gallery').append(b)
 })
}
function levels(){
 popup('levels','选择关卡','<div class="gallery"></div><div class="tip">打败怪兽可解锁下一关。已通关的关卡也能再赢 2 枚金币。</div>',[],closeModal,'scenes');
 enemies.forEach((a,i)=>{
  const b=document.createElement('button');b.className=db.level===i?'active':'';
  b.innerHTML='<label>第'+nums[i]+'关<span>'+(i>db.cleared?lock:i<db.cleared?'已通关':coin+' 2')+'</span></label><strong>'+a.name+'　'+a.gun+'</strong>';
  const c=copy(a.body);c.className='splash';b.prepend(c);
  b.onclick=()=>{if(i>db.cleared)return notify('先打赢第'+nums[i-1]+'关');db.level=i;save();closeModal();renderMenu()};
  document.querySelector('.gallery').append(b)
 })
}
const instructions=touchMode?'<div class="keys"><span>◀　▶</span><div>按住方向键，靠近怪兽</div><span>跳跃</span><div>跳起躲开子弹</div><span>挥拳</span><div>按住连打，移动时也能出拳</div><span>大招</span><div>能量满后点击，把怪兽轰上天</div></div>':'<div class="keys"><span><kbd>A</kbd><kbd>D</kbd></span><div>左右移动，靠近怪兽</div><span><kbd>W</kbd><kbd>空格</kbd></span><div>跳起躲开子弹</div><span><kbd>J</kbd></span><div>按住连续挥拳，出拳瞬间能打飞子弹</div><span><kbd>K</kbd></span><div>能量满后，光线把怪兽轰上天再砸下来</div><span><kbd>Esc</kbd></span><div>暂停或继续战斗</div></div>';
function help(){popup('help','战斗指南',instructions+'<p>方向键和屏幕按钮也可以操控。每次通关得 <strong>2 枚金币</strong>，可以解锁一台机甲或一张背景。</p>'+(!stored?'<p>此浏览器无法保存进度，关闭后将重新开始。</p>':''),[['知道了',closeModal,true]])}
$('how').onclick=help;$('background').onclick=showScenes;$('level').onclick=levels;$('start').onclick=()=>start();
$('sound').onclick=()=>{db.sound=!db.sound;save();soundIcon();if(db.sound)sfx('click')};
$('cover').onclick=e=>{if(e.target===$('cover'))document.querySelector('#dialog .x')?.click()};
// All sounds are synthesized locally.
let audio,noise;
function enable(){
 if(!db.sound)return;
 try{
  if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();
   noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
   const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1}
  if(audio.state==='suspended')audio.resume()
 }catch(e){}
}
function tone(f,to,d,volume,type='sine',wait=0){
 if(!db.sound||!audio)return;
 const a=audio,t=a.currentTime+wait,v=a.createGain(),n=type==='noise';
 const o=n?a.createBufferSource():a.createOscillator();let q=o;
 if(n){o.buffer=noise;q=a.createBiquadFilter();q.type='lowpass';o.connect(q)}else o.type=type;
 q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to,t+d);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+d);
 q.connect(v);v.connect(a.destination);o.start(t);o.stop(t+d+.01)
}
function sfx(k){
 switch(k){
 case 'click':tone(670,465,.085,.065,'triangle');break;
 case 'hit':tone(185,32,.32,.31);tone(5300,360,.24,.17,'noise');break;
 case 'blast':tone(115,20,.78,.39);tone(4500,105,.86,.34,'noise');tone(220,42,.33,.15,'triangle');break;
 case 'shot':tone(4200,490,.14,.14,'noise');tone(152,52,.13,.14,'triangle');break;
 case 'jump':tone(340,1300,.32,.06,'triangle');tone(1800,2900,.2,.09,'noise');break;
 case 'swing':tone(330,2500,.18,.1,'noise');break;
 case 'guard':tone(1420,455,.19,.055);break;
 case 'beam':tone(152,1400,.67,.085,'sawtooth');tone(4600,540,.77,.17,'noise',.2);tone(770,58,.48,.095,'triangle',.82);break;
 case 'win':case 'coin':case 'ready':(k==='win'?[392,494,587,784,988,1175]:[784,1175]).forEach((f,i)=>tone(f,f*1.01,.42,.13,'triangle',.1*i));break;
 case 'lost':tone(180,44,1,.11,'sawtooth')
 }
}
document.addEventListener('pointerdown',e=>{enable();if(e.target.closest('button:not([data-control])'))sfx('click')},true);


// Fight in 1440 x 810 world coordinates. Heights are measured up from the floor.
const floor=672;
const codes={ArrowLeft:'left',KeyA:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyJ:'punch',KeyK:'ult'};
const input=new Map(),buttons=[...document.querySelectorAll('[data-control]')];
function holding(name){for(const v of input.values())if(v===name)return true;return false}
function updateKeys(){buttons.forEach(b=>b.classList.toggle('down',holding(b.dataset.control)))}
function releaseAll(){input.clear();updateKeys()}
function press(id,key){
 if(paused||mode!=='fight')return;
 input.set(id,key);updateKeys();
 if(key==='jump'&&g.player.y<1&&!g.ult){g.player.vy=989;sfx('jump');burst(g.player.x,floor,'#8bedff',10)}
 if(key==='punch')g.buffer=.16;
 if(key==='ult'&&!g.ult){
  if(g.energy>=100){g.player.dir=Math.sign(g.foe.x-g.player.x)||1;g.ult={t:0,from:g.foe.y};g.energy=0;g.player.swing=0;g.shots=[];g.foe.escape=0;g.foe.stun=0;g.foe.vy=0;g.player.vy=0;g.player.y=0;g.shake=6;sfx('beam');hud()}
  else label(g.player.x,floor-g.player.y-300,'充能 '+Math.floor(g.energy)+'%','#ffe472',27)
 }
}
buttons.forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.control)};
 b.oncontextmenu=e=>e.preventDefault();
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{input.delete(e.pointerId);updateKeys()}
});
addEventListener('keydown',e=>{
 if(!ready||e.metaKey||e.altKey||e.ctrlKey)return;
 const k=e.code;enable();
 if(k==='Escape'){if(e.repeat)return;if(modal)document.querySelector('#dialog .x')?.click();else if(mode==='fight'||mode==='story')pauseGame();return}
 if(modal)return;
 if(mode==='home'){
  if(k==='Enter'&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();start()}
  if(['ArrowLeft','ArrowRight'].includes(k)&&!e.repeat){const m=db.mechs;choose(false,m[(m.indexOf(db.mech)+(k==='ArrowLeft'?-1:1)+m.length)%m.length])}
  return
 }
 if(mode==='story'&&(k==='Enter'||k==='Space')){e.preventDefault();if(!e.repeat)beginFight();return}
 if(codes[k]){e.preventDefault();if(!e.repeat)press(k,codes[k])}
});
addEventListener('keyup',e=>{input.delete(e.code);updateKeys()});
addEventListener('blur',()=>{releaseAll();if(mode==='fight'&&!paused)pauseGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&(mode==='fight'||mode==='story'))pauseGame()});
$('pauseBtn').onclick=pauseGame;$('skip').onclick=()=>beginFight();
function pauseGame(){
 if(paused||!['fight','story'].includes(mode))return;
 paused=true;releaseAll();
 const resume=()=>{paused=false;closeModal();then=performance.now()};
 popup('paused','战斗暂停',instructions,[['返回机库',home],['重新挑战',()=>start(false)],['继续战斗',resume,true]],resume)
}
function start(story=true){
 enable();releaseAll();closeModal();paused=false;
 const a=heroes[db.mech],b=enemies[db.level];
 g={a,b,level:db.level,bg:world[db.scene],t:0,timer:0,buffer:0,shake:0,flash:0,energy:0,ult:null,shots:[],fx:[],tags:[],combo:0,comboTime:0,serial:0,
 player:{x:285,y:0,vy:0,vx:0,hp:a.hp,dir:1,swing:0,cool:0,hit:0,guard:0},
 foe:{x:1155,y:0,vy:0,hp:b.hp,dir:-1,wait:1.4,rounds:0,recoil:0,hit:0,stun:0,escape:0,hits:0}};
 $('lobby').hidden=true;$('arena').hidden=false;$('toast').hidden=true;
 $('skip').hidden=!story;$('fightUI').hidden=story;
 mode='story';then=performance.now();
 if(!story)beginFight();
 else {tone(72,124,.95,.10);tone(196,130,.9,.055,'triangle',.32)}
}
function beginFight(){
 if(!g||paused||mode!=='story')return;
 mode='fight';g.t=0;g.fx=[];g.tags=[];g.shake=g.flash=0;
 $('skip').hidden=true;$('fightUI').hidden=false;releaseAll();
 for(const [id,m,title] of [['playerHud',g.a,g.a.name],['foeHud',g.b,g.b.name+' · '+g.b.gun]]){
  const h=$(id);h.innerHTML='<div class="badge"></div><div class="health"><div><span>'+title+'</span><small></small></div><div class="life"><i></i></div><div class="energy"><i></i></div></div>';h.firstChild.append(copy(m.face))
 }
 hud();sfx('ready')
}
function hud(){
 const meter=$('energyLabel');meter.className=g.energy>=100?'on':'';
 meter.textContent=g.ult?'':g.energy>=100?'能量已满，释放大招！':(g.energy?'大招能量  '+g.energy+'%':'挥拳命中，积攒能量');
 for(const [id,n,total] of [['playerHud',g.player.hp,g.a.hp],['foeHud',g.foe.hp,g.b.hp]]){
  const h=$(id);h.querySelector('small').textContent=n+' / '+total;
  h.querySelector('.life i').style.width=n/total*100+'%';
  h.querySelector('.energy i').style.width=(id==='playerHud'?g.energy:100*(g.foe.rounds/g.b.shots))+'%'
 }
 $('charge').style.width=g.energy+'%';$('charge').parentNode.classList.toggle('ready',g.energy>=100)
}
function end(win){
 $('energyLabel').textContent='';
 if(mode!=='fight')return;
 mode='outro';g.win=win;g.timer=0;g.shots=[];g.player.swing=0;g.player.vx=0;
 const dead=win?g.foe:g.player;dead.vy=0;g.shake=14;burst(dead.x,floor-dead.y-130,'#ffb21d',55);sfx('blast');releaseAll();
 if(win){db.gold+=price;db.cleared=Math.max(db.cleared,g.level+1);db.level=Math.min(2,g.level+1);save()}
}
function results(){
 mode='done';const won=g.win,last=g.level===2;
 const summary='<small>STAGE 0'+(g.level+1)+'　/　'+(won?'VICTORY':'DEFEAT')+'</small><h2>'+(won?(last?'三关全胜':'战斗胜利'):'挑战失败')+'</h2>';
 const message=won?'<div class="reward">'+coin+' +2</div><p>击败了'+g.b.name+'！现有 <strong>'+db.gold+' 枚金币</strong>，可以回机库兑换机甲或背景。</p>':'<p>试试跳过连射，靠近后按住 <strong>'+(touchMode?'挥拳':'J')+'</strong> 连打。能量一满就按 <strong>'+(touchMode?'大招':'K')+'</strong> 反击！</p>';
 const actions=[['返回机库',home],won&&!last?['下一关 '+icon('go'),()=>start(false),true]:[won?'再战一次':'重新挑战',()=>{db.level=g.level;start(false)},true]];
 popup('end','',summary+message,actions,null,'result');sfx(won?'win':'lost')
}
function burst(x,y,color,count=15,n=1){
 for(let i=0;i<count;i++){
  let t=Math.random()*Math.PI*2,v=(125+Math.random()*510)*n;
  const ttl=.18+Math.random()*.34;
  g.fx.push({x,y,vx:Math.cos(t)*v,vy:Math.sin(t)*v-120,ttl,life:ttl,color:i%4===0?'#ffffff':color,w:1.5+Math.random()*5})
 }
}
function label(x,y,txt,c,size=41){g.tags.push({x:clamp(x,104,1336),y:Math.max(182,y),txt,c,size,t:.6})}
function energy(n){
 const old=g.energy;g.energy=Math.min(100,g.energy+n);
 if(old<100&&g.energy>=100){sfx('ready');label(g.player.x,floor-g.player.y-320,'大招就绪！','#ffe050',33)}
}
function combo(n=1){g.comboTime=1.65;g.combo+=n}
function hurtFoe(dmg,large=false){
 const e=g.foe;
 e.hp=Math.max(0,e.hp-dmg);e.hit=.14;
 label(e.x+e.dir*30,floor-e.y-g.b.h-15,'−'+dmg,large?'#ffd236':'#fff',large?58:39);
 combo();hud();if(e.hp<=0)end(true)
}
function strike(){
 const {a,player:p,foe:e}=g,heavy=g.serial%3===0;
 sfx('swing');p.guard=.126;
 if(Math.abs(p.x-e.x)>264||Math.abs(p.y-e.y)>171)return;
 const dmg=heavy?Math.round(a.atk*1.5):a.atk;
 burst(e.x-p.dir*66,floor-e.y-161,heavy?'#ffbe37':a.color,heavy?28:14);
 g.shake=heavy?10:5;e.stun=heavy?.24:.105;e.hits++;
 if(!e.escape)e.x=clamp(e.x+p.dir*(heavy?83:24),110,1330);
 if(heavy&&e.y===0)e.vy=216;
 energy(a.charge);sfx('hit');hurtFoe(dmg,heavy)
}
function muzzle(){
 const e=g.foe,m=g.b;
 return {x:e.x+e.dir*(m.h*m.body.width/m.body.height*.49-e.recoil*90),y:floor-e.y-m.h*m.fire}
}
function shoot(){
 const {foe:e,b}=g,pos=muzzle();
 g.shots.push({...pos,dir:e.dir,v:b.speed});
 burst(pos.x,pos.y,'#ff932a',6,.36);e.recoil=.115;sfx('shot');e.rounds--;
 e.wait=e.rounds>0?b.gap:b.delay;
 hud()
}
function physics(a,dt){
 a.y+=a.vy*dt;a.vy-=2140*dt;
 if(a.y<0){if(a.vy< -550)burst(a.x,floor,'#abd4eb',9,.42);a.y=a.vy=0}
}
function superMove(dt){
 const u=g.ult,{foe:e,player:p}=g;
 const before=u.t;u.t+=dt;const t=u.t;
 if(t<.32)return;
 if(before<.32){burst(e.x,floor-e.y-140,g.a.color,32);g.shake=8;sfx('hit')}
 const height=413;
 if(t<.95)e.y=mix(u.from,height,1-Math.pow(1-clamp((t-.32)/.63),2));
 else if(t<1.26)e.y=height+Math.sin((t-.95)*10)*12;
 else if(t<1.55)e.y=height*(1-Math.pow((t-1.26)/.29,2));
 else if(before<1.55){
  e.y=0;e.hit=.16;g.shake=23;g.flash=.28;burst(e.x,floor-15,g.a.color,58,1.35);burst(e.x,floor-33,'#ffbd21',28);sfx('blast');
  e.stun=.52;e.rounds=0;e.wait=1.14;e.hits=0;
  hurtFoe(68+Math.round(g.a.atk*.7),true);
  if(mode==='outro')g.ult=null
 }
 if(t>=1.99){g.ult=null;hud()}
}
function updateFight(dt){
 const {a,b,player:p,foe:e}=g;
 if(g.ult){superMove(dt);return}
 if(!e.rounds){const fill=clamp(1-e.wait/b.delay);$('foeHud').querySelector('.energy i').style.width=fill*100+'%'}
 const dx=e.x-p.x,dist=Math.abs(dx),move=Number(holding('right'))-Number(holding('left'));
 if(p.swing<=0)p.dir=Math.sign(dx)||1;
 e.dir=-Math.sign(dx)||-1;
 p.vx=mix(p.vx,move*a.spd*4.6,dt*(move?18:27));
 p.x=clamp(p.x+p.vx*dt,120,1320);
 physics(p,dt);
 if(e.escape>0){
  e.escape=Math.max(0,e.escape-dt);
  const k=1-e.escape/.84;
  e.x=mix(e.from,e.to,k*k*(3-2*k));e.y=326*Math.sin(k*Math.PI);
  if(!e.escape){e.y=0;e.wait=.61;e.rounds=0;burst(e.x,floor,'#d0e7ff',11,.55)}
 }else{
  physics(e,dt);
  if(e.stun<=0){
   if((e.hits>=4-g.level*.5||dist<209&&e.wait<.23&&e.hits>=2)&&e.y<10){
     e.hits=0;e.escape=.84;e.from=e.x;e.to=p.x>720?155:1285;sfx('jump')
   }else{
    if(dist<466)e.x=clamp(e.x-e.dir*(49+g.level*11)*dt,112,1328);
    e.wait-=dt;
    if(e.wait<=0){if(e.rounds<=0)e.rounds=b.shots;shoot()}
   }
  }
  if(Math.abs(p.x-e.x)<176&&Math.abs(p.y-e.y)<150){
   p.x=clamp(e.x-176*Math.sign(dx||1),110,1330)
  }
 }
 if(p.cool<=0&&(holding('punch')||g.buffer>0)){
  g.buffer=0;p.cool=a.cad;p.swing=.264;p.struck=false;g.serial++;
  if(Math.abs(e.x-p.x)>200)p.x=clamp(p.x+p.dir*26,120,1320)
 }
 if(p.swing>0){
  p.swing=Math.max(0,p.swing-dt);
  if(!p.struck&&p.swing<.188){p.struck=true;strike();if(mode!=='fight')return}
 }
 g.buffer-=dt;p.cool-=dt;p.guard-=dt;e.stun-=dt;
 for(const shot of g.shots){
  const prev=shot.x;shot.x+=shot.v*shot.dir*dt;
  const close=(p.x-shot.x)*shot.dir;
  if(p.y<floor-shot.y-7&&close<165&&close> -12&&p.guard>0&&p.dir===-shot.dir){
    burst(shot.x,shot.y,'#5afaff',13,.7);sfx('guard');shot.dead=true;energy(7);hud()
  }else if(p.y<floor-shot.y-7&&close<=72&&(p.x-prev)*shot.dir> -48){
    p.hp=Math.max(0,p.hp-b.damage);p.hit=.15;shot.dead=true;g.shake=5;sfx('hit');energy(5);
    burst(shot.x,shot.y,'#ff8516',13,.55);label(p.x,floor-p.y-291,'−'+b.damage,'#ff9566',34);hud();
    if(p.hp<=0){end(false);return}
  }
 }
 g.shots=g.shots.filter(s=>!s.dead&&s.x> -60&&s.x<1500);
 if(g.shots.length>50)g.shots.shift()
}
function update(dt){
 const old=g.t;g.t+=dt;g.shake=Math.max(0,g.shake-dt*53);g.flash=Math.max(0,g.flash-dt);
 if(mode==='story'){
  for(const t of [3.68,4.30,5.08,7.05]){
   if(old<t&&g.t>=t){
    if(t<5){sfx('hit');burst(720,394,'#ffc836',30);g.shake=10}
    else if(t<6){sfx('beam');burst(720,419,'#84faff',44);g.shake=15}
    else {sfx('blast');g.shake=17;g.flash=.3;burst(285,518,g.a.color,40);burst(1155,518,'#ff6539',40)}
   }
  }
  if(g.t>=8.25)beginFight()
 }else if(mode==='fight'){
  g.player.hit-=dt;g.foe.hit-=dt;g.foe.recoil=Math.max(0,g.foe.recoil-dt);
  g.comboTime-=dt;if(g.comboTime<=0)g.combo=0;
  updateFight(dt)
 }else if(mode==='outro'){
  g.timer+=dt;if(g.timer>=.87)results()
 }
 g.fx=g.fx.filter(o=>{o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=760*dt;o.life-=dt;return o.life>0});
 g.tags=g.tags.filter(o=>{o.y-=76*dt;o.t-=dt;return o.t>0})
}


// Drawing helpers
function block(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(x,y,x2,y2,c,w=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function oval(x,y,rx,ry,c,w=0){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function light(x,y,r,c){
 const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'#ffffff');grad.addColorStop(.22,c);grad.addColorStop(1,c+'00');
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()
}
function textAt(txt,x,y,size,color='#ffffff',align='center',border=0){
 ctx.save();ctx.font=size+'px Mech, sans-serif';ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=color;
 ctx.lineJoin='round';ctx.strokeStyle='#02152e';ctx.lineWidth=border||size*.14;
 ctx.strokeText(txt,x,y);ctx.fillText(txt,x,y);ctx.restore()
}
function shade(x,w,height=0){
 ctx.save();ctx.translate(x,floor);ctx.scale(w,Math.min(26,w*.17));
 const gr=ctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'#00122ee0');gr.addColorStop(.6,'#04162c90');gr.addColorStop(1,'#00122e00');
 ctx.globalAlpha=1-clamp(height/540);block(-1,-1,2,2,gr);ctx.restore()
}
function stand(img,x,y,h,flip=1,angle=0,flash=0,alpha=1){
 const w=h*img.width/img.height;
 ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y-h/2);ctx.rotate(angle);ctx.scale(flip,1);
 if(flash>.035)ctx.filter='brightness(2.1) saturate(.65)';
 ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore()
}
function beam(x,y,X,Y,c,size){
 ctx.save();ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
 for(let i=4;i>=1;i--)line(x,y,X,Y,c+['','cb','75','3e','17'][i],size*i);
 line(x,y,X,Y,'#ffffff',size*.53);
 const angle=Math.atan2(Y-y,X-x),d=Math.hypot(Y-y,X-x);
 ctx.translate(x,y);ctx.rotate(angle);
 for(let i=0;i<7;i++){
  const t=(g.t*2.2+i/7)%1;
  const r=size*(.45+Math.sin(20*g.t+i)*.15);
  oval(t*d,0,r*.23,r*1.6,c,4)
 }
 ctx.restore()
}
function story(){
 const t=g.t;
 let x=407,y=1033,left=actors[0],right=actors[1],h=442,talk='',blue=true;
 if(t<1.68){talk='别抢核心！失控了你会变成怪兽！'}
 else if(t<3.28){talk='少管闲事！这股力量是我的！';blue=false}
 const s=t>=3.28&&t<5.08;
 if(s){
  const k=clamp((t-3.28)/.4),recoil=clamp(Math.sin(clamp((t-3.68)/.62)*Math.PI));
  x=mix(385,519,k*k)-61*recoil;y=1440-x;
  if(t>=3.5){left=actors[2];right=actors[3];h=362}
 }else if(t>=5.08){x=mix(519,285,Math.sqrt(clamp((t-5.08)/.52)));y=1440-x}
 const charge=clamp((t-5.44)/1.61),lightLevel=clamp((t-6.73)/.34)*(1-clamp((t-7.05)/.36));
 if(charge>0)block(0,0,1440,810,'rgba(0,10,35,'+(.52*charge*(1-clamp((t-7.05)/.7)))+')');
 shade(x,146);shade(y,146);
 if(t<7.05){
   stand(left,x,floor,h+Math.sin(t*4)*2);stand(right,y,floor,h+Math.sin(t*3)*2);
   if(s&&t>=3.68){light(720,396,10+Math.pow(Math.abs(Math.cos(5*(t-3.68))),4)*80,'#fe9411')}
   if(t>=5.5){
    for(const [pos,c] of [[x,g.a.color],[y,'#ff543c']]){
     light(pos,395,90+charge*240,c);oval(pos,floor,185*charge,26*charge,c,5);
     for(let i=0;i<23;i++){
      const k=(i*.073+t*1.3)%1,xx=pos+Math.sin(i*4+t)*140*charge;
      line(xx,670-580*k,xx,669-580*k-110*charge,c+'ca',2+i%4)
     }
     if(charge>.48)beam(pos,floor,pos,0,c,120*(charge-.48))
    }
   }
 }else{
   const k=clamp((t-7.05)/1.05);
   stand(g.a.body,x,floor,mix(434,288,k),-1);
   stand(g.b.body,y,floor,mix(449,g.b.h,k));
   if(k<.63){oval(x,floor,90+190*k,30+80*k,g.a.color,6-8*k);oval(y,floor,90+190*k,30+80*k,'#ff754b',6-8*k)}
 }
 if(t>5.37&&t<7.05){
  textAt('机甲合体！',x,133,46,'#76f4ff');textAt('异变觉醒！',y,133,46,'#ffae5b')
 }
 if(lightLevel>0)block(0,0,1440,810,'rgba(255,255,255,'+lightLevel+')');
 block(0,0,1440,29,'#040e20');block(0,770,1440,40,'#040e20');
 if(t<3.29){
  const cx=blue?x+155:y-170,accent=blue?'#67efff':'#ff9459';
  block(cx-280,88,560,86,'#031327f2');block(cx-280,88,7,86,accent);
  textAt(talk,cx,132,30);
  ctx.fillStyle='#031327';ctx.beginPath();let px=blue?x:y;
  ctx.moveTo(px,173);ctx.lineTo(px+12,199);ctx.lineTo(px+30,173);ctx.fill()
 }
 if(t>=7.17)textAt(g.a.name+'   VS   '+g.b.name,720,192,58,'#ffe052');
 if(t<3.28)textAt('序幕   /   核心争夺',65,63,23,'#b3e7ff','left')
}
function renderPlayer(){
 const {player:p,a}=g,dir=p.dir,x=p.x,y=floor-p.y,t=g.t;
 const moving=Math.abs(p.vx)>40,charging=!!g.ult;
 let im=a.body,h=288,offset=0,rotation=0;
 if(moving&&!charging){
  const v=Math.sign(p.vx);
  for(const op of [42,76]){
   const tx=x-v*op;
   beam(tx,y-34,tx-v*(44+18*Math.sin(t*35)),y-18,a.color,9)
  }
  rotation=.064*v
 }
 if(p.y>8){
  for(const xx of [x-69,x+68]){light(xx,y-4,24,a.color);line(xx,y,xx,y+Math.min(p.y,31),a.color+'8a',5)}
  rotation=p.vy>0?-.10*dir:.086*dir
 }
 if(p.swing>.188){offset=-15*dir;rotation=-.083*dir;h=276}
 else if(p.swing>.026){
   const heavy=g.serial%3===0,k=clamp((.188-p.swing)/.04);
   im=heavy&&a.upper?a.upper:a.punch;h=234;
   offset=(29+25*k)*dir;rotation=heavy?-.045*dir:0;
   ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
   ctx.globalAlpha=.68;
   for(let j=0;j<7;j++){const yy=-162+j*8;line(-58+25*Math.cos(j*5),yy,197-j*4,yy-5,a.color,2+j%3)}
   ctx.restore()
 }
 if(charging){h=282;rotation=-dir*.064}
 if(mode==='outro'&&!g.win){rotation=.65*g.timer;h-=74*g.timer}
 stand(im,x+offset,y,h+Math.sin(t*4)*2,-dir,rotation,p.hit,mode==='outro'&&!g.win?clamp(1-g.timer*1.7):1);
 if(p.swing>0&&p.swing<=.188){
   const up=im===a.upper,tx=x+dir*(offset*dir+h*im.width/im.height*.445),ty=y-(up?207:154);
   light(tx,ty,39+p.swing*84,a.color);
   ctx.save();ctx.translate(tx,ty);ctx.scale(dir,1);ctx.strokeStyle='#eaffe8';ctx.lineWidth=5;
   ctx.beginPath();ctx.arc(-21,0,47,-1.16,1.25);ctx.stroke();ctx.restore()
 }
}
function renderFoe(){
 const {foe:e,b,ult:u}=g;
 let angle=0,h=b.h+Math.sin(g.t*4.3)*2;
 if(u){angle=clamp(e.y/300)*.45*-e.dir;h*=1-.47*clamp(e.y/400)}
 else if(e.escape>0)angle=Math.sin(e.escape*7.5)*.18;
 else if(e.recoil>0)angle=-e.dir*.048;
 else if(e.hit>.04)angle=-e.dir*.104;
 if(mode==='outro'&&g.win){angle=g.timer*1.3;h*=1-.44*clamp(g.timer)}
 stand(b.body,e.x-e.dir*(e.recoil*90),floor-e.y,h,-e.dir,angle,e.hit,mode==='outro'&&g.win?clamp(1-g.timer*1.5):1);
 if(!u&&mode==='fight'&&!e.escape){
  const m=muzzle();
  if(e.recoil>.04){light(m.x,m.y,67,'#ff9012');line(m.x,m.y,m.x+e.dir*68,m.y,'#ffeb85',7)}
  if(e.wait<.49&&!e.rounds&&e.stun<=0){
   ctx.save();ctx.setLineDash([14,12]);line(m.x,m.y,m.x+e.dir*1200,m.y,'#ff5234aa',2.6);ctx.restore();
   light(m.x,m.y,17+Math.sin(g.t*26)*7,'#ff4120');
   textAt('!',e.x,floor-e.y-h-29,49,'#ff6348')
  }
 }
}
function renderUltimate(){
 const {foe:e,player:p,a}=g,t=g.ult.t;
 const x=p.x+34*p.dir,y=floor-201,ex=e.x,ey=floor-e.y-g.b.h*(1-.47*clamp(e.y/400))*.50;
 const c=a.color;
 if(t<1.27)light(x,y,46+Math.sin(t*8)*16,c);
 if(t<.32){
  ctx.save();ctx.translate(x,y);ctx.rotate(t*7);
  for(let i=0;i<16;i++){ctx.rotate(Math.PI/8);line(10,0,250-720*t,0,c,4)}
  ctx.restore()
 }else if(t<1.27){
  beam(x,y,ex,ey,c,25+Math.sin(t*37)*3);light(ex,ey,91,c);
  for(let i=0;i<4;i++){let yy=(g.t*2+i*.25)%1;oval(ex,mix(floor,ey,yy),80-42*yy,18,c+'a3',4)}
  if(t>.9)light(ex,0,(t-.9)*380,c)
 }else if(t<1.83){
  const w=clamp((t-1.26)*8)*(1-clamp((t-1.55)/.28));
  beam(ex,-50,ex,ey+75,c,76*w+1);light(ex,ey+45,140*w,c);
  ctx.save();ctx.globalAlpha=.83;renderFoe();ctx.restore();
  for(let i=0;i<8;i++){let xx=ex+Math.sin(17*i)*107,yy=(t*1500+179*i)%(ey+130);line(xx,yy,xx,yy-90,c,3)}
 }
 if(t>=1.55){
  const f=clamp((t-1.55)/.44);ctx.save();ctx.globalAlpha=1-f;
  oval(ex,floor,160+425*f,30+76*f,c,12);oval(ex,floor,60+454*f,22+114*f,'#ffffff',5);
  light(ex,floor,180,c);ctx.restore()
 }
 textAt(t<1.26?'冲霄光束':'天坠重击',p.x<720?360:1080,224,62,'#ffe052')
}
function renderBattle(){
 const {player:p,foe:e}=g;
 if(g.ult){
  const k=clamp(g.ult.t*5)*clamp((1.97-g.ult.t)*3);
  block(0,0,1440,810,'rgba(0,10,28,'+.58*k+')');
  for(let i=0;i<43;i++){
    let y=(g.t*1270+i*391)%950-90;if(g.ult.t<1.26)y=810-y;
    line(i*37,y,i*37,y+65,g.a.color+'50',3)
  }
 }
 shade(p.x,162,p.y);shade(e.x,142,e.y);
 renderFoe();renderPlayer();
 for(const b of g.shots){
  ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.dir,1);
  line(-68,0,-13,0,'#ef340895',10);line(-43,0,-5,0,'#fa5c14',13);
  light(-3,0,28,'#ff6000');line(-30,0,0,0,'#ffed6e',7);oval(-2,0,6,4,'white');ctx.restore()
 }
 if(g.ult)renderUltimate();
 if(g.combo>1&&g.comboTime>.1&&!g.ult){
  textAt(g.combo+' 连击',76,180,43,'#ffe14d','left')
 }
 if(g.t<1.36&&mode==='fight'){
  ctx.save();ctx.globalAlpha=clamp((1.36-g.t)*3);
  textAt('第'+nums[g.level]+'关',720,217,49,'#ffe652');
  textAt(touchMode?'靠近怪兽，按住「挥拳」连打':'靠近怪兽，按住 J 连续挥拳',720,274,29);ctx.restore()
 }
 if(g.player.hit>.1){ctx.save();ctx.lineWidth=32;ctx.strokeStyle='#ff3f2875';ctx.strokeRect(0,0,1440,810);ctx.restore()}
}
function draw(){
 if(!g)return;
 ctx.save();
 if(g.shake>0)ctx.translate((Math.random()-.5)*g.shake,(Math.random()-.5)*g.shake);
 ctx.drawImage(g.bg,-14,-23,1468,821);
 const bg=ctx.createLinearGradient(0,0,0,810);bg.addColorStop(0,'#02122dbd');bg.addColorStop(.25,'#09244302');bg.addColorStop(.77,'#09244312');bg.addColorStop(1,'#011329da');
 block(-22,-22,1484,860,bg);
 if(mode==='story')story();else renderBattle();
 for(const a of g.fx){ctx.globalAlpha=clamp(a.life*6);line(a.x,a.y,a.x-a.vx*.045,a.y-a.vy*.045,a.color,a.w)}
 ctx.globalAlpha=1;
 if(g.flash>0)block(-20,-20,1480,850,'rgba(255,255,255,'+g.flash*2+')');
 for(const o of g.tags){ctx.globalAlpha=clamp(o.t*5);textAt(o.txt,o.x,o.y,o.size,o.c)}
 ctx.restore()
}
let then=performance.now();
function frame(now){
 let dt=clamp((now-then)/1000,0,.083);then=now;
 if(!paused&&g&&mode!=='done'){
   while(dt>0&&mode!=='done'){const t=Math.min(dt,1/90);update(t);dt-=t}
   draw()
 }
 requestAnimationFrame(frame)
}
init().catch(e=>{$('load').textContent='启动失败，请重新打开游戏';console.error(e)});

