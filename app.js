'use strict';
const q=(s,p=document)=>p.querySelector(s), el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const G={
 shoegaze:{label:'Shoegaze',title:'In the haze',paper:'#c9bde0',colors:['black','cream','plum','stone']},
 punk:{label:'Punk',title:'Against the rail',paper:'#e6ab9c',colors:['black','rust','stone']},
 indie:{label:'Indie',title:'Between sets',paper:'#e7d4a9',colors:['cream','stone','rust','black']},
 metal:{label:'Metal',title:'Heavy rotation',paper:'#bbbdb5',colors:['black','plum']}
};
const V={club:'Small club',hall:'Concert hall',field:'Outdoor festival'}, W={mild:'Mild',hot:'Hot',cold:'Cold',rain:'Rain'};
const Slots={top:'Top',layer:'Layer',bottom:'Bottoms',shoes:'Footwear',head:'Headwear',carry:'Bag',detail:'Accessory'};
const Pos={top:[25,2,49,61,-6,4],layer:[2,12,39,58,10,2],bottom:[65,4,31,86,10,1],shoes:[35,59,35,37,-12,4],head:[1,0,22,23,-12,5],carry:[4,57,29,39,-8,3],detail:[79,77,18,21,12,5]};
// Crop the original square catalog images to a portrait around the tee.
const productCrop=[.185,.045,.63,.914];
const wearPos=[29,1,39,70,-5,4];
const position=p=>p.link?wearPos:Pos[p.slot];
const ALL='shoegaze punk indie metal';
const wear='https://wear.architeg-prints.com/product/';
const products=[
 ['acid','Acid Bath · When the Kite String Pops','metal','acid-bath-graphic-t-shirt-when-the-kite-string-pops-sludge-heavy-metal-mens-short-long-sleeves-co'],
 ['heads','Talking Heads · Remain in Light','indie','talking-heads-t-shirt-remain-in-light-80s-new-wave-art-rock-band-music-print-reto-washed-cotton-men'],
 ['cocteau','Cocteau Twins · Heaven or Las Vegas','shoegaze indie','cocteau-twins-t-shirt-heaven-or-las-vegas-4ad-robin-guthrie-elizabeth-frazer-this-mortal-coil-music'],
 ['jaw','Jawbreaker · Graphic tee','punk indie','jawbreaker-t-shirt-alternative-rock-punk-fugazi-jets-to-brazil-cotton-mens-clothing-short-sleeve-s'],
 ['slow','Slowdive · Graphic tee','shoegaze','slowdive-t-shirt-shoegaze-ride-galaxie-500-my-bloody-valentine-80s-uk-band-unisex-graphic-long-short'],
 ['chaos','Chaos UK · Short Sharp Shock','punk','chaos-uk-t-shirt-short-sharp-shock-80s-hardcore-punk-band-the-varukers-disorder-mens-short-sleeves']
];
function item(id,slot,name,n,color,genres=ALL,type='',link=''){const filename=link?'wear'+n+'.jpg':'item'+n+'.webp';return {id,slot,name,src:window.GIG_ASSETS?.[filename]||'assets/'+filename,color,genres:genres.split(' '),type,link}}
const clothes=[
 item('signal','top','Washed Signal Tee',0,'black',ALL,'tee'),item('ink','top','Cream Ink Tee',1,'cream','shoegaze indie punk','tee'),item('static','top','Static Long Sleeve',2,'black',ALL,'long'),
 item('zip','layer','Black zip hoodie',3,'black','shoegaze punk metal'),item('denim','layer','Faded denim jacket',7,'black','shoegaze punk indie'),item('plaid','layer','Rust plaid overshirt',15,'rust','punk indie'),
 item('blackjeans','bottom','Faded straight jeans',4,'black'),item('cargo','bottom','Plum cargo pants',5,'plum','shoegaze metal'),item('stone','bottom','Stonewash jeans',6,'stone','shoegaze indie punk'),
 item('boots','shoes','Lug-sole boots',8,'black'),item('sneaks','shoes','Off-white retro sneakers',9,'cream','shoegaze indie'),item('canvas','shoes','Worn canvas high-tops',10,'black','punk indie shoegaze'),
 item('beanie','head','Plum rib-knit beanie',11,'plum'),item('bag','carry','Canvas crossbody',12,'black'),
 item('glasses','detail','Smoke wrap sunglasses',13,'black'),item('chain','detail','Silver wallet chain',14,'stone','punk metal indie'),
 ...window.GIG_MORE_ITEMS.map(args=>item(...args)),
 ...[...products,...window.GIG_MORE_PRODUCTS].map(([id,n,g,path,imgNo],i)=>item(id,'top',n,imgNo??i,'black',g,'tee',wear+path))
];
const byId=Object.fromEntries(clothes.map(p=>[p.id,p]));
const lookup=s=>byId[state.items[s]];
const optional=['head','carry','detail','layer'];
const slotOrder=Object.keys(Slots), venueOrder=Object.keys(V);
function recipe(g,v,w){return window.GIG_LOOKS[g][w][venueOrder.indexOf(v)].split(' ').map(x=>x==='-'?'':x)}
function fresh(){return {g:'shoegaze',v:'club',w:'mild',type:'all',items:Object.fromEntries(slotOrder.map((k,i)=>[k,recipe('shoegaze','club','mild')[i]])),pin:{},n:1}}
let state=fresh(), pickerType='all', activeSlot='', timer;
function sanitize(v){const next=fresh();if(!v||typeof v!=='object')return next;
 for(const [k,map] of [['g',G],['v',V],['w',W]])if(typeof v[k]==='string'&&Object.hasOwn(map,v[k]))next[k]=v[k];
 if(['all','tee','long'].includes(v.type))next.type=v.type;
 for(const s of Object.keys(Slots)){const id=v.items?.[s];if((id===''&&optional.includes(s))||(typeof id==='string'&&Object.hasOwn(byId,id)&&byId[id].slot===s))next.items[s]=id;
 if(v.pin?.[s]===true&&next.items[s])next.pin[s]=true}
 next.n=Number.isSafeInteger(v.n)?Math.min(999,Math.max(1,v.n)):1;return next}
try{const fragment=new URLSearchParams(location.hash.slice(1)).get('look');if(fragment)state=sanitize(JSON.parse(fragment))}catch{}
const storageKey='gig-fit-looks-v1';let saved=[];
try{const a=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(a))saved=a.slice(0,20).map(sanitize)}catch{}
const pad=n=>String(n).padStart(2,'0');
function announce(message){q('#toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>q('#toast').textContent='',3300)}
function score(p){let n=p.genres.includes(state.g)?5:0;const at=G[state.g].colors.indexOf(p.color);if(at>=0)n+=2-at*.35;
 const i=slotOrder.indexOf(p.slot);
 const home=recipe(state.g,state.v,state.w)[i];
 if(p.id===home)n+=9;
 if(state.w==='rain'&&p.slot==='layer'&&['shell','blue','wine'].includes(p.id))n+=8;
 if(state.w==='rain'&&p.slot==='shoes'&&['hike','boots','stomp'].includes(p.id))n+=8;
 if((state.w==='cold'||state.w==='rain')&&p.slot==='top'&&p.type==='long')n+=2;
 if(state.w==='hot'&&p.slot==='top'&&p.type==='tee')n+=3;
 return n}
function options(slot,type='all'){
 const eligible=clothes.filter(p=>p.slot===slot&&(slot!=='top'||type==='all'||p.type===type)&&(slot!=='top'||!p.link||p.genres.includes(state.g)));
 return eligible.sort((a,b)=>score(b)-score(a))}
function generate(random){const target=recipe(state.g,state.v,state.w);
 for(const [i,slot] of slotOrder.entries()){
 if(state.pin[slot])continue;
 const primary=target[i];const kind=slot==='top'?state.type:'all';
 const menu=options(slot,kind);
 if(!random){state.items[slot]=!primary||menu.some(p=>p.id===primary)?primary:menu[0]?.id||'';continue}
 if(!primary){state.items[slot]='';continue}
 let pool;
 if(slot==='top'){
  const scene=menu.filter(p=>p.genres.includes(state.g)&&(state.w!=='hot'||p.type==='tee'));
  pool=scene.length?scene:menu;
 }else{
  const ids=new Set([primary,...venueOrder.map(v=>recipe(state.g,v,state.w)[i])]);
  pool=menu.filter(p=>ids.has(p.id));
 }
 const alternatives=pool.filter(x=>x.id!==state.items[slot]),choices=alternatives.length?alternatives:pool;
 state.items[slot]=choices[Math.floor(Math.random()*choices.length)]?.id||primary;
 }if(random)state.n=Math.min(999,state.n+1);render()}
function chip(txt,selected,fn){const b=el('button','',txt);b.type='button';b.setAttribute('aria-pressed',String(selected));b.onclick=fn;return b}
function chips(selector,map,key){const box=q(selector);box.replaceChildren();for(const [id,value] of Object.entries(map)){box.append(chip(value.label||value,id===state[key],()=>{if(state[key]===id)return;state[key]=id;generate(false);const current=q(selector+' [aria-pressed=true]');current?.focus()}))}}
function img(p){const a=el('img',p.link?'photo':'');a.src=p.src;a.alt='';a.draggable=false;return a}
function thumb(p){const a=el('span','thumb');if(p)a.append(img(p));else a.textContent='—';return a}
const sceneNotes={
 shoegaze:'Loose denim and muted tones keep the fit soft.',
 punk:'Tartan, worn canvas or hardware give the look some bite.',
 indie:'Washed denim, warm tones and vintage sneakers keep it easy.',
 metal:'Dark workwear and heavier shoes give the look its shape.'
};
const siteNotes={club:'Keep hands free in a tight room.',hall:'Bring a layer you can take off at your seat.',field:'Dress for uneven ground and time outdoors.'};
function copy(){
 if(state.w==='rain')return state.v==='field'?'A rain shell, covered bag and trail boots make more sense in a muddy field. Check what’s actually waterproof before you go.':'A shell for the walk over. Check if the venue has a coat check.';
 if(state.w==='hot')return state.v==='field'?'Skip the jacket. A cap, small bag and breathable top make a long afternoon easier.':'Skip the extra layer. A breathable top and compact bag are enough.';
 if(state.w==='cold')return state.v==='field'?'Wear a warm layer you can keep on through the last set.':'Layer up for the queue, then take the warm layer off inside.';
 return sceneNotes[state.g]+' '+siteNotes[state.v];
}
function render(){
 chips('#genres',G,'g');chips('#venues',V,'v');chips('#weathers',W,'w');
 const scene=G[state.g];q('#poster').style.setProperty('--paper',scene.paper);q('#posterKicker').textContent=scene.label.toUpperCase()+' / GIG FIT CARDS';q('#posterTitle').textContent=scene.title;q('#posterContext').textContent=V[state.v]+' / '+W[state.w];q('#lookNo').textContent='LOOK '+pad(state.n);q('#reason').textContent=copy();q('#savedCount').textContent=saved.length;
 const art=q('#art'), rows=q('#pieces');art.replaceChildren();rows.replaceChildren();
 for(const [slot,label] of Object.entries(Slots)){const p=lookup(slot);
 if(p){const d=el('div','prop');const [x,y,w,h,r,z]=position(p);for(const [k,v] of Object.entries({x:x+'%',y:y+'%',w:w+'%',h:h+'%',r:r+'deg'}))d.style.setProperty('--'+k,v);d.style.zIndex=z;if(p.link){const photo=el('span','catalog-crop');photo.append(img(p));d.append(photo)}else d.append(img(p));art.append(d)}
 const row=el('div','piece');const desc=el('div'),action=el('div','row-actions');desc.append(el('small','',label+(p?.link?' · Architeg Wear':'')),el('b','',p?.name||'Not included'));
 if(p?.link){const a=el('a','external',p.type==='long'?'View long sleeve ↗':'View tee ↗');const url=new URL(p.link);url.search=new URLSearchParams({utm_source:'gig_fit_cards',utm_medium:'referral',utm_campaign:'outfit_builder'});a.href=url.href;a.target='_blank';a.rel='noopener';desc.append(a)}
 const swap=el('button','quiet','Swap');swap.setAttribute('aria-label','Swap '+label.toLowerCase());swap.onclick=()=>openPicker(slot);action.append(swap);
 if(p){const pin=el('button','quiet pin',state.pin[slot]?'◆':'◇');pin.setAttribute('aria-label',(state.pin[slot]?'Unlock ':'Lock ')+label.toLowerCase());pin.setAttribute('aria-pressed',String(!!state.pin[slot]));pin.onclick=()=>{state.pin[slot]=!state.pin[slot];render();q('button[aria-label="'+(state.pin[slot]?'Unlock ':'Lock ')+label.toLowerCase()+'"]')?.focus();announce(state.pin[slot]?label+' locked for shuffle':label+' unlocked')};action.append(pin)}
 row.append(thumb(p),desc,action);rows.append(row)
 }}
function openPicker(slot){activeSlot=slot;pickerType=slot==='top'?state.type:'all';q('#dialogTitle').textContent='Swap '+Slots[slot].toLowerCase();renderPicker();q('#picker').showModal()}
function renderPicker(){const list=q('#options');list.replaceChildren();q('#pickerFilters')?.remove();q('.wardrobe-note')?.remove();const slot=activeSlot;
 if(slot==='top'){const f=el('div','chips');f.id='pickerFilters';f.style.marginBottom='9px';for(const [k,l] of [['all','All tops'],['tee','T-shirts'],['long','Long sleeves']])f.append(chip(l,pickerType===k,()=>{pickerType=k;renderPicker();q('#pickerFilters [aria-pressed=true]')?.focus()}));list.before(f)}
 const pool=options(slot,pickerType);if(optional.includes(slot))pool.unshift(null);
 if(slot==='top'&&pickerType!=='long'){const count=pool.filter(p=>p?.link).length;const hint=el('p','wardrobe-note',count+' Architeg Wear tees for '+G[state.g].label.toLowerCase()+' · shown alongside studio options');list.before(hint)}

 for(const p of pool){const b=el('button','option');if(p?.link)b.dataset.wear='true';b.setAttribute('aria-pressed',String((p?.id||'')===state.items[slot]));b.append(thumb(p),el('b','',p?.name||'No '+Slots[slot].toLowerCase()),el('small','',p?.link?'Architeg Wear':p?.type==='long'?'Long sleeve':p?.type==='tee'?'T-shirt':''));b.onclick=()=>{state.items[slot]=p?.id||'';if(!p)delete state.pin[slot];if(slot==='top')state.type=pickerType; q('#picker').close();render();q('button[aria-label="Swap '+Slots[slot].toLowerCase()+'"]')?.focus()};list.append(b)}
}
function openSaved(){const target=q('#savedList');target.replaceChildren();if(!saved.length)target.append(el('p','why','Nothing saved yet. Save a look to keep it here.'));
 saved.forEach((s,i)=>{const row=el('div','saved-row'),copy=el('div');copy.append(el('b','',G[s.g].title),el('div','why',G[s.g].label+' · '+V[s.v]+' · '+W[s.w]));const b=el('button','quiet','Open');b.onclick=()=>{state=sanitize(s);q('#savedDialog').close();render();q('#savedBtn').focus()};const del=el('button','quiet','Remove');del.setAttribute('aria-label','Remove saved look '+(i+1));del.onclick=()=>{saved.splice(i,1);persist();q('#savedDialog').close();openSaved();render()};const a=el('div','row-actions');a.append(b,del);row.append(copy,a);target.append(row)});q('#savedDialog').showModal()}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(saved));return true}catch{return false}}
function image(p){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Image unavailable'));i.src=p.src})}
async function download(s){const c=document.createElement('canvas');c.width=1080;c.height=1350;const ctx=c.getContext('2d');const scene=G[s.g];ctx.fillStyle=scene.paper;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#261e3126';for(let y=0;y<1350;y+=9)for(let x=0;x<1080;x+=9){ctx.beginPath();ctx.arc(x,y,.9,0,Math.PI*2);ctx.fill()}
 ctx.strokeStyle='#261e3155';ctx.lineWidth=2;ctx.strokeRect(32,32,1016,1286);ctx.fillStyle='#231d29';ctx.font='bold 25px monospace';ctx.fillText('GIG FIT CARDS / LOOK '+pad(s.n),64,90);ctx.textAlign='right';ctx.font='40px Georgia';ctx.fillText('✳',1016,98);ctx.textAlign='left';
 const pieces=Object.entries(Pos).filter(([k])=>byId[s.items[k]]).sort((a,b)=>a[1][5]-b[1][5]);const images=await Promise.all(pieces.map(([k])=>image(byId[s.items[k]])));
 pieces.forEach(([k],i)=>{
  const p=byId[s.items[k]],im=images[i], [x,y,w,h,r]=position(p), a=10.05*w,b=10.1*h;
  const [sx,sy,sw,sh]=(p.link?productCrop:[0,0,1,1]).map((v,i)=>v*(i%2?im.height:im.width));
  const scale=Math.min(a/sw,b/sh), iw=sw*scale,ih=sh*scale;
  ctx.save();ctx.translate(38+x*10.05+a/2,115+y*10.1+b/2);ctx.rotate(r*Math.PI/180);
  ctx.shadowColor='#231d295e';ctx.shadowBlur=14;ctx.shadowOffsetY=9;ctx.shadowOffsetX=4;
  if(p.link){ctx.fillStyle='#e6ded1';ctx.fillRect(-iw/2-3,-ih/2-3,iw+6,ih+6);ctx.shadowColor='transparent'}
  ctx.drawImage(im,sx,sy,sw,sh,-iw/2,-ih/2,iw,ih);ctx.restore();
 });

 ctx.fillStyle='#231d29';ctx.font='bold 26px monospace';ctx.fillText(scene.label.toUpperCase()+' / '+V[s.v].toUpperCase()+' / '+W[s.w].toUpperCase(),64,1181);ctx.font='italic 100px Georgia';ctx.fillText(scene.title,59,1280,720);
 ctx.textAlign='right';ctx.font='500 23px system-ui, sans-serif';ctx.fillText('by Architeg Wear',1016,1295);ctx.textAlign='left';
 const b=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!b)throw Error('PNG unavailable');const u=URL.createObjectURL(b),a=el('a');a.href=u;a.download='gig-fit-'+s.g+'-'+pad(s.n)+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
q('#saveBtn').onclick=async()=>{const s=sanitize(state);const key=JSON.stringify(s);saved=[s,...saved.filter(x=>JSON.stringify(x)!==key)].slice(0,20);const kept=persist();q('#savedCount').textContent=saved.length;try{await download(s);announce(kept?'Saved to this browser and downloaded as PNG.':'PNG downloaded. Browser storage unavailable.')}catch{announce(kept?'Look saved. PNG download failed.':'Could not save this look.')}};
q('#shareBtn').onclick=async()=>{const u=new URL(location.href);u.hash=new URLSearchParams({look:JSON.stringify(state)}).toString();try{await navigator.clipboard.writeText(u.href);announce(['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:'?'Look link copied. Local preview only.':'Look link copied.')}catch{q('#linkField').value=u.href;q('#linkDialog').showModal();q('#linkField').select()}};
q('#shuffleBtn').onclick=()=>{generate(true);announce('Look shuffled. Locked pieces kept.')};
q('#savedBtn').onclick=openSaved;
for(const [close,id] of [['closePicker','picker'],['closeSaved','savedDialog'],['closeLink','linkDialog']])q('#'+close).onclick=()=>q('#'+id).close();
render();
