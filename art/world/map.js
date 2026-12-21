const Atlas=(()=>{
const {F,ids,pic,url,cats,opts,find,box}=W
const names={hexia:'Хэся',tafa:'Таффе'},colors=['','#f2d293','#e4dfce','#bc9074','#9b7863'],tools=['Обзор','Предметы','Рельеф','Вода','Дороги','Стереть','Метки']
let db={list:[],idx:0},old=false,a,m,base,cv,g,flat,fc,panX,panY,z,w,h,tool,shape='Кисть',size=2,level=1,road=1,grid=true,sel,queue,kit,cat,query,undo,redo,ro,uid=0,dirty=true,three,angle=.45,tilt=.87,show3=false,images={},last,frames=0,ghost,hover,focus,toastTimer,dragging
try{db=JSON.parse(localStorage.orbitaMaps3)||db}catch{}
const fresh=(id,blank=false)=>({id,name:names[id]+' · '+(db.list.length+1),blank,edits:{},items:[]})
function garden(){
 let x=fresh('hexia');x.name='Сад у реки';x.garden=true
 const put=(k,u,v,w=1,h=1)=>x.items.push({k:String(k),x:u,y:v,w,h})
 const line=(u,v,U,V,r=1)=>{for(let c of PM.lineCells({x:u,y:v},{x:U,y:V},r))x.edits[c.y*169+c.x]=[1,0,1]}
 line(65,79,65,99,2);line(56,88,77,88,2);line(60,82,71,82);line(60,94,71,94);line(60,82,60,94);line(71,82,71,94)
 for(let c of PM.ellipseCells(62,85,69,92))x.edits[c.y*169+c.x]=[1,0,2]
 for(let c of PM.ellipseCells(54,91,58,98))x.edits[c.y*169+c.x]=[1,1,0]
 put(1880,65,87,2,2);put(1879,65,94,2);put(2234,65,83,2,2)
 for(let i of [59,62,65,68,71,74]){put(50333,i,77,3,3);put(50366,i,99,3,3)}
 for(let i of [81,85,89,93,97]){put(50333,74,i,3,3);put(50214,73,i);put(50232,72,i+1)}
 for(let i of [81,84,87])put(50366,56,i,3,3)
 for(let u of [61,69]){
 for(let v of [83,86,90,93])put(1859,u,v)
 for(let v of [84,92])put(1588,u,v,2,1)
 for(let v of [81,95])put(50214,u,v,2,2)
 }
 for(let u of [60,61,62,63,64,67,68,69,70,71])put(1836,u,97)
 return x
}
if(!db.list.length)db.list.push(garden())
const B=(s,act,on=false)=>btn(s,'Atlas.'+act,on?'active':'')
function note(s){if(!$('msg3'))return;$('msg3').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if($('msg3'))$('msg3').textContent=''},2600)}
function saveMap(){try{localStorage.orbitaMaps3=JSON.stringify(db)}catch{note('Память заполнена · сохрани файл из меню')}}
const clone=()=>JSON.stringify(a)
function commit(prev){if(prev===clone())return;undo.push(prev);if(undo.length>35)undo.shift();redo=[];saveMap();panel();request()}
function history(back){let [s,t]=back?[undo,redo]:[redo,undo];if(!s.length)return;t.push(clone());a=db.list[db.idx]=JSON.parse(s.pop());dirty=true;sel=null;panel();request();saveMap()}
function use(map){a=map;m=PM.maps[a.id];base=a.blank?PM.baseTerrain(m):PM.planetTerrain(m);dirty=true}
const index=(x,y)=>y*m.width+x
function cell(x,y){
 let i=index(x,y),t=base[i],v=a.edits[i],zone=m.zones[y]?.[x]||0
 let height=v?v[0]:t?(t.patchOnly?t.patchBase:t.elevation)||0:0,water=v?v[1]:t?.type===2&&!t.patchOnly,path=v?.[2]||0
 let color=zone===1?'#ffe6ad':zone===4?'#f7d28d':water?'#55bade':colors[path]||PM.PALETTE.elevation[height]
 return {height,water,path,zone,color}
}
function ground(x,y){return m.zones[y]?.[x]===2}
function reserved(rect){return m.landmarks.some(l=>PM.rectsOverlap(rect,{x:l.x,y:l.y,w:l.width,h:l.height}))}
function texture(){
 if(!dirty)return
 dirty=false
 const r=6
 flat=document.createElement('canvas');flat.width=m.width*r;flat.height=m.height*r;fc=flat.getContext('2d');fc.scale(r,r)
 let boxes=[]
 for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
 let c=cell(x,y);if(!c.zone)continue
 let color=c.color
 fc.fillStyle=color;fc.fillRect(x,y,1,1)
 if(c.zone===2){
 if(c.height>0&&cell(x,y+1).height<c.height){fc.fillStyle='#75563985';fc.fillRect(x,y+.58,1,.42)}
 if(c.height>0&&cell(x,y-1).height<c.height){fc.fillStyle='#ffffff7a';fc.fillRect(x,y,1,.18)}
 if(c.water&&(!cell(x-1,y).water||!cell(x,y-1).water)){fc.fillStyle='#c2fbf6';fc.fillRect(x,y,1,.25)}
 if((x*13+y*7)%17===0){fc.fillStyle='#ffffff54';fc.fillRect(x+.25,y+.45,.45,.12)}
 }
 boxes.push([x,y,c.height,color])
 }
 for(let l of m.landmarks){let {x,y,width,height}=l;fc.fillStyle='#fff0ce';fc.fillRect(x,y,width,height);fc.fillStyle='#dfb985';fc.fillRect(x+1,y+1,width-2,height-2);fc.fillStyle='#ffedcd';fc.beginPath();fc.arc(x+width/2,y+height/2,7,0,7);fc.fill();fc.fillStyle='#775637';fc.textAlign='center';fc.font='bold 2.4px sans-serif';fc.fillText(l.id==='__plaza__'?'Площадь':'Станция',x+width/2,y+height/2+.7)}
 if(three)three.update(boxes)
}
function request(){if(!frames)frames=requestAnimationFrame(()=>{frames=0;draw()})}
function draw(){
 if(!cv?.isConnected)return
 panX=Math.min(169,Math.max(0,panX));panY=Math.min(140,Math.max(0,panY));texture()
 if(show3){three.draw();return}
 g.fillStyle='#91dce7';g.fillRect(0,0,w,h)
 g.save();g.translate(w/2-panX*z,h/2-panY*z);g.scale(z,z);g.imageSmoothingEnabled=z<6
 g.drawImage(flat,0,0,m.width,m.height)
 let x0=Math.max(0,Math.floor(panX-w/2/z)),y0=Math.max(0,Math.floor(panY-h/2/z)),x1=Math.min(m.width,panX+w/2/z),y1=Math.min(m.height,panY+h/2/z)
 if(grid){
 for(let axis=0;axis<2;axis++)for(let n=axis?y0:x0;n<=(axis?y1:x1);n++){
 let big=(n-(axis?m.chunkGrid.origin.y:m.chunkGrid.origin.x))%16===0
 if(z<9&&!big)continue
 g.strokeStyle=big?'#28594745':'#264e391f';g.lineWidth=(big?1.2:.7)/z;g.beginPath();g.moveTo(axis?x0:n,axis?n:y0);g.lineTo(axis?x1:n,axis?n:y1);g.stroke()
 if(big&&axis===0&&z>4){g.fillStyle='#26584699';g.font='bold '+11/z+'px sans-serif';let cy=PM.mapChunkAt(m,n,y0).cy
 for(let y=m.chunkGrid.origin.y+cy*16;y<y1;y+=16){let c=PM.mapChunkAt(m,n,y);g.fillText(PM.chunkName(c.cx,c.cy),n+3/z,y+12/z)}}
 }}
 for(let o of [...a.items].sort((a,b)=>a.y+a.h-b.y-b.h)){
 let im=load(o.k),s=a.music?1:Math.max(o.w,o.h,1.5),cx=o.x+o.w/2
 g.fillStyle=sel===o?'#ffd554aa':'#215c4433';g.fillRect(o.x,o.y,o.w,o.h)
 if(im.naturalWidth){g.save();g.translate(cx,o.y+o.h/2);g.scale(o.flip?-1:1,1);g.drawImage(im,-s/2,-s*.64,s,s);g.restore()}
 if(sel===o){g.lineWidth=2/z;g.strokeStyle=valid(o)?'#fff':'#c94341';g.strokeRect(o.x,o.y,o.w,o.h)}
 }
 if(tool===6)drawPins()
 if(hover){g.fillStyle='#fff8';for(let c of hover)g.fillRect(c.x,c.y,1,1)}
 g.restore()
 let mini=$('mini3'),c=mini.getContext('2d');c.clearRect(0,0,169,140);c.drawImage(flat,0,0,169,140);c.strokeStyle='#1d594b';c.lineWidth=4;c.strokeRect(panX-w/2/z,panY-h/2/z,w/z,h/z)
 $('coord3').textContent=Math.round(z/minZoom()*100)+'%  ·  '+Math.round(panX)+', '+Math.round(panY)
}
function load(k){if(!images[k]){let im=images[k]=new Image();im.onload=request;im.src=url('f'+k)}return images[k]}
function minZoom(){return Math.min((w-20)/169,(h-20)/140)}
function fit(){panX=84.5;panY=70;z=minZoom();request()}
function zoom(f,x=w/2,y=h/2){let old=z;z=Math.max(minZoom()*.7,Math.min(68,z*f));if(!show3){panX+=(x-w/2)*(1/old-1/z);panY+=(y-h/2)*(1/old-1/z)}request()}
function pos(x,y){let r=cv.getBoundingClientRect();return {x:Math.floor(panX+(x-r.left-w/2)/z),y:Math.floor(panY+(y-r.top-h/2)/z)}}
function valid(o){
 if(reserved(o)||a.items.some(t=>t!==o&&PM.rectsOverlap(o,t)))return false
 let h=cell(o.x,o.y).height
 return PM.getFootprint(o.x,o.y,o.w,o.h).every(({x,y})=>ground(x,y)&&!cell(x,y).water&&cell(x,y).height===h)
}
function place(k,c){
 let [w,h]=F[k][4].split(' × ').map(Number);w=w||1;h=h||1
 let o={k,x:c.x-Math.floor(w/2),y:c.y-Math.floor(h/2),w,h}
 if(!valid(o)){note('Нужен свободный ровный участок суши · '+w+' × '+h);return}
 sel=o;a.items.push(o);queue=null;panel();request()
}
function area(s,t){let clamp=p=>({x:Math.min(168,Math.max(0,p.x)),y:Math.min(139,Math.max(0,p.y))});s=clamp(s);t=clamp(t);return shape==='Прямоугольник'?PM.rectCells(s,t):shape==='Овал'?PM.ellipseCells(s.x,s.y,t.x,t.y):PM.lineCells(s,t,size)}
function paint(list){
 for(let {x,y} of list){
 if(!ground(x,y)||reserved({x,y,w:1,h:1})||a.items.some(o=>PM.rectContains(o,x,y)))continue
 let k=index(x,y),c=cell(x,y)
 if(tool===5)delete a.edits[k]
 else a.edits[k]=tool===2?[level,0,0]:tool===3?[c.height,1,0]:[c.height,0,road]
 }
 dirty=true;request()
}
let pinType=0,pinOnly=-1,resourceStart=false,hideDone=false
const kinds=[['Камни','f1963'],['Деревья','f50366'],['Плоды','f50349'],['Цветы','f50214'],['Рыба','c41002'],['Насекомые','c44093'],['Побережье','c43004']]
function visiblePins(){return (a.pins||[]).filter(t=>(pinOnly<0||t.kind===pinOnly)&&(!hideDone||!t.done))}
function pinPanel(){
 let count=a.pins?.length||0,done=a.pins?.filter(t=>t.done).length||0
 return `<div class="mrow" id="pinBar">${kinds.map(([name,im],i)=>B(pic(im)+'<small>'+name+'</small>','pinPick('+i+')',pinType===i)).join('')}</div>
 <div class="mrow"><select onchange="Atlas.pinFilter(+this.value)">${opts({'-1':'Все метки',...Object.fromEntries(kinds.map(([n],i)=>[i,n]))},pinOnly)}</select>${B('Сбор · '+done+'/'+count,'pinList()')}</div>Коснись карты для метки или значка для отметки сбора · только вручную`
}
function drawPins(){
 for(let t of visiblePins()){
 let x=t.x+.5,y=t.y+.5,r=15/z,im=loadPin(t.kind)
 g.save();g.globalAlpha=t.done?.58:1;g.fillStyle=t.done?'#1e775d':'#fffdf4';g.strokeStyle='#237b68';g.lineWidth=2/z
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke()
 if(t.done){g.fillStyle='white';g.textAlign='center';g.font='bold '+18/z+'px sans-serif';g.fillText('✓',x,y+6/z)}
 else if(im.naturalWidth)g.drawImage(im,x-r*.8,y-r*.8,r*1.6,r*1.6)
 g.restore()
 }}
function loadPin(k){let key=kinds[k][1];if(!images[key]){let im=images[key]=new Image();im.onload=request;im.src=url(key)}return images[key]}
function pinAt(c){
 let {x,y}=c
 if(x<0||x>=m.width||y<0||y>=m.height)return note('Выбери точку внутри карты')
 let distance=t=>Math.hypot(t.x-x,t.y-y),t=visiblePins().sort((a,b)=>distance(a)-distance(b))[0]
 if(t&&distance(t)*z<=15){
 let i=a.pins.indexOf(t);setTimeout(()=>{if(!cv.isConnected)return;
 show(`<div class="world"><h3>${kinds[t.kind][0]} · ${t.x}, ${t.y}</h3><input id="pinNote" maxlength="60" placeholder="Например, медная руда" value="${esc(t.name||'')}"><p>${B(t.done?'Вернуть в маршрут':'✓ Собрано','pinChange('+i+',1)')+B('Сохранить','pinChange('+i+',0)')+B('Удалить','pinChange('+i+',2)')}</p></div>`);},100);return
 }
 if(!a.pins)a.pins=[]
 a.pins.push({x,y,kind:pinType,done:false,name:''})
 if(pinOnly!==pinType)pinOnly=-1
 note(kinds[pinType][0]+' · '+x+', '+y)
}
function pinChange(i,action){
 let prev=clone(),t=a.pins[i];t.name=$('pinNote').value.trim()
 if(action===1)t.done=!t.done
 if(action===2)a.pins.splice(i,1)
 modal.close();commit(prev);request()
}
function pinList(){
 let list=visiblePins()
 show(`<div class="world"><h3>Мои ресурсы · ${esc(a.name)}</h3><small>Показываются ручные метки этой карты. Нажми на строку, чтобы перейти к точке.</small><p>${B(hideDone?'Показать собранные':'Скрыть собранные','pinReset(false)')+B('Новый обход','pinReset(true)')}</p>${list.map(t=>B((t.done?'✓ ':'')+esc(t.name||kinds[t.kind][0])+' · '+t.x+', '+t.y,'pinJump('+a.pins.indexOf(t)+')')).join('')||'Нет видимых меток'}</div>`)
}
function pinJump(i){modal.close();let t=a.pins[i];panX=t.x+.5;panY=t.y+.5;z=22;request()}
function pinReset(all){
 if(all){let prev=clone();for(let t of a.pins||[])t.done=false;commit(prev)}else hideDone=!hideDone
 pinList();request()
}

function gestures(){
 let ptr=new Map(),mode,start,prev,before,origin,prevPair,lastTap=0
 function pair(){let [a,b]=[...ptr.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]}
 cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY])
 if(ptr.size>1){if(!show3&&before!==clone()){a=db.list[db.idx]=JSON.parse(before);sel=null;dirty=true}hover=null;prevPair=pair();mode='pinch';request();return}
 before=clone();origin=[e.clientX,e.clientY];start=prev=pos(...origin)
 if(show3){mode='orbit';return}
 if(tool===6){mode='pin';return}
 if(tool>=2){mode='paint';hover=area(start,start);request();return}
 if(queue){mode='place';return}
 sel=[...a.items].reverse().find(o=>PM.rectContains(o,start.x,start.y))
 mode=sel?'move':'pan';panel();request()
 }
 cv.onpointermove=e=>{
 if(!ptr.has(e.pointerId))return
 let now=[e.clientX,e.clientY],old=ptr.get(e.pointerId);ptr.set(e.pointerId,now)
 if(ptr.size>=2){let b=pair(),r=cv.getBoundingClientRect();panX-=(b[1]-prevPair[1])/z;panY-=(b[2]-prevPair[2])/z;zoom(b[0]/(prevPair[0]||1),b[1]-r.left,b[2]-r.top);prevPair=b;return}
 let t=pos(...now),dx=now[0]-old[0],dy=now[1]-old[1]
 if(mode==='orbit'){angle-=dx*.012;tilt=Math.max(.22,Math.min(1.54,tilt+dy*.01))}
 if(mode==='pan'||mode==='pin'){panX=Math.min(169,Math.max(0,panX-dx/z));panY=Math.min(140,Math.max(0,panY-dy/z))}
 if(mode==='move'&&sel){sel.x+=t.x-prev.x;sel.y+=t.y-prev.y}
 if(mode==='paint'){if(shape==='Кисть')paint(area(prev,t));hover=area(shape==='Кисть'?t:start,t)}
 prev=t;request()
 }
 cv.onpointerup=cv.onpointercancel=e=>{
 ptr.delete(e.pointerId);if(ptr.size)return
 if(mode==='paint'&&hover){if(hover.every(c=>!ground(c.x,c.y)||reserved({...c,w:1,h:1})))note('Эта часть карты защищена');paint(hover)}
 if(mode==='pin'&&e.type==='pointerup'&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<10)pinAt(start)
 if(mode==='place'&&queue)place(queue,pos(e.clientX,e.clientY))
 if(mode==='move'&&!valid(sel)){a=db.list[db.idx]=JSON.parse(before);sel=null;note('Занято, вода или перепад высоты');panel()}
 if(mode==='pan'&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<8){
 if(Date.now()-lastTap<320){panX=start.x;panY=start.y;zoom(Math.max(2,18/z));lastTap=0}else lastTap=Date.now()
 }
 hover=null;commit(before);request();mode=null
 }
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.83:1.2,e.offsetX,e.offsetY)}
}
function shelf(){
 let list=(cat==='kit'?kit:ids).filter(k=>(!cat||cat==='kit'||(cat==='fav'?box[k]:F[k][1]===cat))&&find(k,query))
 $('shelf3').innerHTML=list.map(k=>`<button data-k="${k}" class="${queue===k?'active':''}">${pic('f'+k)}<small>${esc(F[k][0])}</small></button>`).join('')||'Ничего не найдено'
}
function shelfDrag(){
 let el=$('shelf3'),k,x,y
 el.onpointerdown=e=>{k=e.target.closest('button')?.dataset.k;if(!k)return;x=e.clientX;y=e.clientY;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!k)return;if(!ghost&&y-e.clientY>12){ghost=new Image();ghost.id='eghost';ghost.src=url('f'+k);$('atlas').append(ghost)}
 if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}}
 el.onpointercancel=()=>{ghost?.remove();ghost=k=null}
 el.onpointerup=e=>{if(!k)return;if(ghost){let prev=clone();place(k,pos(e.clientX,e.clientY));commit(prev);ghost.remove();ghost=null}
 else if(Math.hypot(x-e.clientX,y-e.clientY)<10){queue=k;sel=null;note(F[k][0]+' · '+(F[k][4]||'1 × 1'));panel()}k=null}
}
function panel(){
 $('name3').textContent=a.name
 $('modes3').innerHTML=(a.pins?.length||tool===6?tools:tools.slice(0,6)).map((s,i)=>B(s,'mode('+i+')',tool===i)).join('')
 let s=''
 if(show3)s='Проведи пальцем для поворота · двумя для масштаба'
 else if(sel)s=`<div class="mrow"><b>${esc(F[sel.k][0])} · ${sel.w}×${sel.h}</b>${B('↻','edit(0)')+B('Копия','edit(1)')+B('Удалить','edit(2)')+B('✓','mode(0)')}</div>`
 else if(tool===1)s=`<div class="mrow"><select onchange="Atlas.cat(this.value)">${opts({'':'Все предметы',...(kit?{kit:'Из чертежа'}:{}),fav:'♥ Избранное',...Object.fromEntries(cats.map(x=>[x,x]))},cat)}</select><input placeholder="Поиск" value="${esc(query)}" oninput="Atlas.search(this.value)">${queue?B('×','cancel()'):''}</div><div id="shelf3"></div>`
 else if(tool===6)s=pinPanel()
 else if(tool>=2)s=`<div class="mrow"><select onchange="Atlas.shape(this.value)">${opts(Object.fromEntries(['Кисть','Линия','Прямоугольник','Овал'].map(n=>[n,n])),shape)}</select>${B('−','size(-1)')}<b>${size} кл.</b>${B('+','size(1)')}</div>`+(tool===2?'<div class="mrow">Высота '+Array.from({length:10},(_,i)=>B(i,'level('+i+')',i===level)).join('')+'</div>':tool===4?'<div class="mrow">'+['Песок','Камень','Глина','Дерево'].map((n,i)=>B(n,'road('+(i+1)+')',road===i+1)).join('')+'</div>':tool===5?'Возвращает исходный рельеф':'Веди по суше, чтобы проложить русло')
 else s='Двойное касание приближает участок · два пальца меняют масштаб'
 $('sub3').innerHTML=s
 if($('shelf3')){shelf();shelfDrag()}
 $('atlas').classList.toggle('dim3',show3);$('view3').textContent=show3?'2D':'3D';if(tool===6)$('modes3').scrollLeft=999
}
function mode(i){if(i===tool&&i!==0)i=0;tool=i;sel=queue=null;if(i&&z<6){z=16;if(panX>78&&panX<100)panX=68;note('Двумя пальцами можно двигать карту')}panel();request()}
function start(){
 if(old)return Plan.start()
 use(db.list[db.idx]);undo=[];redo=[];sel=null;query='';cat=kit?'kit':'';tool=resourceStart?6:queue||kit?1:0;resourceStart=false;show3=false
 $('main').innerHTML=`<section id="atlas"><div class="mrow" id="head3">${B('‹','exit()')}<button id="name3" onclick="Atlas.menu()"></button>${B('↶','history(true)')+B('↷','history(false)')}<button id="view3" onclick="Atlas.view()">3D</button>${B('☰','menu()')}</div>
 <div id="sea3"><canvas id="ground3"></canvas><div id="corner3"><canvas id="mini3" width="169" height="140"></canvas><small id="coord3"></small></div><div id="rail3">${B('＋','zoom(1.4)')+B('−','zoom(.72)')+B('⊞','fit()')+B('▦','grid()')}</div><div id="msg3"></div></div><div id="modes3"></div><div id="sub3"></div></section>`
 cv=$('ground3');g=cv.getContext('2d');w=h=0
 ro=new ResizeObserver(()=>{let first=!w;w=cv.clientWidth;h=cv.clientHeight;cv.width=w*2;cv.height=h*2;g.scale(2,2);if(first){fit();if(tool===6){fit()}else if(a.music){panX=20;panY=98;z=w/16}else if(a.garden){panX=65.5;panY=88;z=w/23}else if(tool){z=18;panX=68}}request()});ro.observe(cv)
 $('mini3').onclick=e=>{panX=e.offsetX*169/e.target.clientWidth;panY=e.offsetY*140/e.target.clientHeight;z=Math.max(z,9);request()}
 // On touch, replacing the dragged shelf suppresses Chrome's next synthesized click.
 let root=$('atlas'),pressed,handled
 root.addEventListener('pointerdown',e=>{
  pressed=null
  let b=e.target.closest('button[onclick]')
  if(b&&b.getAttribute('onclick').startsWith('Atlas.history')&&e.pointerType==='touch')pressed={b,x:e.clientX,y:e.clientY,id:e.pointerId}
 },true)
 root.addEventListener('pointerup',e=>{
  if(!pressed||e.pointerId!==pressed.id)return
  let {b,x,y}=pressed;pressed=null
  if(Math.hypot(x-e.clientX,y-e.clientY)>9||!b.isConnected)return
  handled=performance.now()
  b.click()
 },true)
 root.addEventListener('click',e=>{if(e.target.getAttribute('onclick')?.startsWith('Atlas.history')&&e.isTrusted&&e.detail&&performance.now()-handled<450){e.stopImmediatePropagation();e.preventDefault()}},true)
 gestures();panel();saveMap()
}
function exit(){ro?.disconnect();three?.dispose();three=null;kit=queue=null;uid++;page(15);Islands.tab(1)}
function gallery(){
 Plan.gallery()
 $('main').querySelector('.world').insertAdjacentHTML('afterbegin',`<div class="wrow"><h3>Карты планеты</h3>${B('＋ Создать','choose()')}</div><div class="wgals">${db.list.map((x,i)=>B(`<canvas id="prev3${i}"></canvas><b>${esc(x.name)}</b><small>${names[x.id]} · ${x.items.length} предметов</small>`,'open('+i+')')).join('')}</div>`)
 db.list.forEach((v,i)=>{use(v);texture();let c=$('prev3'+i);c.width=338;c.height=280;let j=c.getContext('2d');j.fillStyle='#91dce7';j.fillRect(0,0,338,280)
 let size=v.garden?10:2;j.scale(size,size);if(v.garden)j.translate(-49,-74);j.drawImage(flat,0,0,169,140)
 Promise.all(v.items.map(o=>load(o.k).decode().catch(()=>{}))).then(()=>{for(let o of v.items){let im=load(o.k),s=v.music?1:Math.max(o.w,o.h,1.5);if(im.naturalWidth)j.drawImage(im,o.x+(o.w-s)/2,o.y+o.h/2-s*.64,s,s)}})})
}
function choose(){show(`<div class="world"><h3>Новая карта</h3><p>${B('Сад у реки · готовый пример','garden()')}</p><p>169 × 140 клеток · выбери исходный или ровный рельеф</p>${Object.keys(names).map(k=>B(names[k],`create('${k}',false)`)+B(names[k]+' · ровная',`create('${k}',true)`)).join('<br>')}</div>`)}
function menu(){show(`<div class="world"><h3>${names[a.id]} · 169 × 140</h3><input maxlength="44" value="${esc(a.name)}" onchange="Atlas.rename(this.value)"><p>${a.items.length} предметов · ${Object.keys(a.edits).length} изменённых клеток</p>${B('Новая карта','choose()')+B('Галерея','exit()')+B('Сохранить PNG','png()')+B('Копия','duplicate()')+B('Удалить карту','remove()')}<p>Автосохранение в этом браузере. В 2D рисуй по сетке, в 3D вращай карту. Предметы с неизвестными размерами занимают одну клетку. Площадь и станция защищены.</p><small>Карты, сетка и инструменты на основе <a href="https://github.com/Stry233/PetitMaker/tree/v2.5.882" target="_blank">PetitMaker 2.5.882</a> · © 2026 PetitMaker contributors · <a href="art/world/LICENSE.txt" target="_blank">FSL-1.1-ALv2</a> · <a href="art/world/NOTICE.txt" target="_blank">NOTICE</a> · <a href="art/world/three-license.txt" target="_blank">Three.js</a></small></div>`)}
function open(i){db.idx=i;old=false;page(16)}
function add(x){db.list.push(x);if(p===16)exit();open(db.list.length-1)}
async function png(){let c=document.createElement('canvas');c.width=2028;c.height=1680;let j=c.getContext('2d');j.fillStyle='#91dce7';j.fillRect(0,0,c.width,c.height);j.drawImage(flat,0,0,c.width,c.height);j.scale(12,12);for(let o of a.items){let im=load(o.k);await im.decode();let s=a.music?1:Math.max(o.w,o.h,1.5);j.save();j.translate(o.x+o.w/2,o.y+o.h/2);j.scale(o.flip?-1:1,1);j.drawImage(im,-s/2,-s*.64,s,s);j.restore()}let link=document.createElement('a');link.download=a.name+'.png';link.href=c.toDataURL();link.click();modal.close()}

let ready
async function view(){
 if(show3){show3=false;panel();request();return}
 let session=uid
 try{
 if(!three){
 note('Загружаю 3D…')
 if(!window.THREE)await (ready??=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src='art/world/three.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script)}))
 if(session!==uid)return
 three=make3();dirty=true
 }
 show3=true;panel();request();note('Проведи по карте для поворота')
 }catch(e){ready=null;note('Для 3D нужен браузер с WebGL');console.warn(e)}
}
function make3(){
 const T=window.THREE,renderer=new T.WebGLRenderer({antialias:true,alpha:false}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,900)
 renderer.domElement.id='web3';$('sea3').prepend(renderer.domElement);renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 scene.background=new T.Color('#93ddea')
 let sun=new T.DirectionalLight('#fff8e4',2.2);sun.position.set(-90,140,80);scene.add(sun,new T.HemisphereLight('#ffffff','#bbcdd7',1.8))
 let geo=new T.BoxGeometry(1,1,1),mat=new T.MeshLambertMaterial(),blocks=new T.InstancedMesh(geo,mat,24000),sprites=[],textures={}
 scene.add(blocks);blocks.frustumCulled=false
 function update(boxes){
 let dummy=new T.Object3D(),color=new T.Color(),i=0
 function cube(x,y,sx,sy,t,c){dummy.position.set(x,t/2,y);dummy.scale.set(sx,t,sy);dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix);blocks.setColorAt(i++,color.set(c))}
 for(let [x,y,l,c] of boxes)cube(x+.5,y+.5,1.005,1.005,1+l*1.35,c)
 for(let l of m.landmarks)cube(l.x+l.width/2,l.y+l.height/2,l.width,l.height,2.48,'#e3c697')
 blocks.count=i;blocks.instanceMatrix.needsUpdate=true;blocks.instanceColor.needsUpdate=true
 }
 function clear(){for(let s of sprites){scene.remove(s);s.material.dispose()}sprites=[]}
 let lastObjects
 function draw(){
 if(lastObjects!==JSON.stringify(a.items)){lastObjects=JSON.stringify(a.items);clear()
 for(let o of a.items){
 let tex=textures[o.k]??=new T.TextureLoader().load(url('f'+o.k),request);tex.colorSpace=T.SRGBColorSpace
 tex.minFilter=T.LinearFilter;let s=new T.Sprite(new T.SpriteMaterial({map:tex,alphaTest:.1})),scale=a.music?1:Math.max(o.w,o.h,1.75)
 s.center.set(.5,.12);s.position.set(o.x+o.w/2,1.1+cell(o.x,o.y).height*1.35,o.y+o.h/2);s.scale.set(scale,scale,1);scene.add(s);sprites.push(s)
 }}
 if(renderer.domElement.style.width!==w+'px'||renderer.domElement.style.height!==h+'px')renderer.setSize(w,h)
 let r=300*Math.cos(tilt)
 camera.left=-w/2/z;camera.right=-camera.left;camera.top=h/2/z;camera.bottom=-camera.top
 camera.position.set(panX+r*Math.sin(angle),300*Math.sin(tilt)+2,panY+r*Math.cos(angle));camera.lookAt(panX,2,panY);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 return {update,draw,dispose(){clear();Object.values(textures).forEach(t=>t.dispose());geo.dispose();mat.dispose();blocks.dispose();renderer.dispose();renderer.forceContextLoss()}}
}
return {resources(){old=false;resourceStart=true;page(16)},pinPick(i){pinType=i;panel();pinBar.children[i].scrollIntoView({block:'nearest',inline:'nearest'})},pinFilter(i){pinOnly=i;panel();request()},pinChange,pinList,pinJump,pinReset,song(tiles,title){let x=fresh('hexia',true);x.name='♫ '+title;x.music=true;tiles.forEach((n,i)=>{x.edits[98*169+16+i]=[0,0,2];if(n>=0)x.items.push({k:String(1888+n),x:16+i,y:98,w:1,h:1})});old=false;add(x)},garden:()=>add(garden()),start,gallery,open,exit,history,fit,zoom,mode,menu,choose,view,png,classic(v=true){old=v},pick(k){old=false;queue=k;page(16)},kit(i){old=false;kit=W.G[i][2].map(a=>a[0]);page(16)},cat(v){cat=v;shelf()},search(s){query=s;shelf()},cancel(){queue=null;panel()},grid(){grid=!grid;request()},size(d){size=Math.max(1,Math.min(12,size+d));panel()},level(i){level=i;panel()},road(i){road=i;panel()},shape(s){shape=s},rename(s){a.name=s.trim()||names[a.id];panel();saveMap()},create(id,b){add(fresh(id,b))},duplicate(){add({...JSON.parse(clone()),name:a.name+' · копия'})},remove(){if(confirm('Удалить карту с устройства?')){db.list.splice(db.idx,1);db.idx=0;if(!db.list.length)db.list.push(fresh('hexia'));saveMap();exit()}},
edit(i){let before=clone();if(i===0){[sel.w,sel.h]=[sel.h,sel.w];sel.flip=!sel.flip;if(!valid(sel)){[sel.w,sel.h]=[sel.h,sel.w];sel.flip=!sel.flip;note('Недостаточно места')}}if(i===1){queue=sel.k;tool=1;sel=null;note('Укажи место для копии')}if(i===2){a.items.splice(a.items.indexOf(sel),1);sel=null}commit(before);panel();request()}}
})()
