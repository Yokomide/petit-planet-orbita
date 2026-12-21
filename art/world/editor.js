const Plan=(()=>{
const {F,G,ids,cats,pic,url,opts,find,box}=W
const themes=[['Сад подсолнухов',1858,1860,1588,1859,50333,50214,1836],['Зимняя площадь',2433,2431,2098,2444,2432,50232,2097],['Чай у пруда',2234,2230,2238,1831,50366,50270,2164]]
const obj=(k,x,y,s=2)=>({k:String(k),x,y,s,m:1})
function template(i){
 let [name,c,a,b,l,t,r,f]=themes[i],items=[obj(c,0,1,3.8),obj(a,0,-3,4)],tiles={}
 for(let j of [-1,1]){
 items.push(obj(t,j*5,-3,4),obj(t,j*6,0,3),obj(r,j*4,-1),obj(b,j*3,2,2.4),obj(l,j*2.7,4,2.6),obj(r,j*5,3),obj(f,j*3.6,5,2.3),obj(f,j*2,5,2.3))
 }
 for(let x=-4;x<=4;x++)for(let y=-4;y<=8;y++)if(x*x+y*y<14||Math.abs(x)<2)tiles[x+','+y]=i===1?2:1
 return {name,items,tiles}
}
let db={plans:[],index:0}
try{db=JSON.parse(localStorage.orbitaPlanet||'null')||db}catch{}
if(!db.plans.length)db.plans.push(template(0))
let plan,sel,cv,z,dx,dy,ctx,w,h,tool,queue,kit,undo=[],redo=[],images={},category,search,ro,grid=false
const persist=()=>{try{localStorage.orbitaPlanet=JSON.stringify(db)}catch{toast('Не удалось сохранить планировку')}}
function gallery(){
 $('main').innerHTML=`<section class="world"><div class="wrow"><h3>Эскизы · классика</h3>${btn('＋ Новый','Plan.create(-1)')}</div><div class="wgals">${db.plans.map((a,i)=>`<button onclick="Plan.load(${i})"><canvas width="360" height="270" id="mini${i}"></canvas><b>${esc(a.name)}</b><small>${a.items.length} объектов · изменить</small></button>`).join('')}</div>
 <h3>Шаблоны «Орбиты»</h3><div class="wgals">${themes.map(([n],i)=>`<button onclick="Plan.create(${i})"><canvas width="360" height="270" id="demo${i}"></canvas><b>${n}</b><small>Создать копию →</small></button>`).join('')}</div>
 <h3>Чертежи сообщества</h3><p>Игровые снимки из <a href="https://gameta.gg/petit-planet/ru/blueprint-codes/" target="_blank" rel="noopener">Gameta</a>. Открой снимок, чтобы увидеть состав и перейти к коду.</p><div class="wgals">${G.map(([tags],i)=>btn(pic('g'+i)+'<b>'+esc(tags.join(' · ')||'Планировка № '+(i+1))+'</b><small>'+G[i][2].length+' видов предметов</small>','Plan.view('+i+')','')).join('')}</div></section>`
 minis()
}
function minis(){
 if(p!==15)return
 for(let [prefix,list] of [['mini',db.plans],['demo',themes.map((_,i)=>template(i))]])list.forEach((a,i)=>{let canvas=$(prefix+i);if(canvas)scene(canvas.getContext('2d'),a,360,270,16,0,0,false)})
}
function view(i){
 let [tags,path,items]=G[i]
 show(`<div class="wplan">${pic('g'+i)}<h3>${esc(tags.join(' · '))}</h3><a href="https://gameta.gg${path}" target="_blank" rel="noopener">Открыть код чертежа на Gameta ↗</a><p>В редактор переносится набор предметов. Расставь их по снимку.</p>${btn('Взять набор в редактор','Atlas.kit('+i+')','wprimary')}<div class="wgrid">${items.map(([k,n])=>btn(pic('f'+k)+'<b>× '+n+'</b>'+esc(F[k][0]),`W.item('${k}')`,'witem')).join('')}</div></div>`)
}
function scene(g,a,width,height,scale,X,Y,edit){
 g.save();g.fillStyle='#9ddfdc';g.fillRect(0,0,width,height)
 g.translate(width/2+X,height/2+Y);g.scale(scale,scale)
 function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
 for(let i=0;i<100;i++)oval((i*13.4)%40-20,(i*7.31)%30-15,.23,.04,'#c7f5eb')
 for(let [y,r,c] of [[.35,9.65,'#d0faf0'],[.32,9.34,'#e1ae76'],[.08,9.36,'#ffe4ac'],[.23,8.85,'#78ae6c'],[0,8.85,'#b1da82']])oval(0,y,r,r*.86,c)
 g.save();g.clip();g.scale(1,.86)
 for(let i=1;i<470;i++)oval(9*Math.sin(i*54),9*Math.cos(i*25.39),.072,.043,i%3?'#a1cf77':'#d5e999')
 for(let [key,n] of Object.entries(a.tiles)){let [x,y]=key.split(',').map(Number);g.fillStyle=['','#f2d394','#e9e9d8','#75ced7'][n];g.fillRect(x-.51,y-.51,1.02,1.02);if(n===3)oval(x,y,.23,.04,'#d7fafa')}
 if(edit&&(grid||tool>=1)){g.lineWidth=.035;g.strokeStyle='#34684a38';for(let i=-9.5;i<10;i++){g.beginPath();g.moveTo(-10,i);g.lineTo(10,i);g.moveTo(i,-10);g.lineTo(i,10);g.stroke()}}
 g.restore()
 for(let o of [...a.items].sort((a,b)=>a.y-b.y)){
 let im=images[o.k]
 if(!im){im=images[o.k]=new Image();im.onload=()=>{draw();minis()};im.src=url('f'+o.k)}
 if(!im.naturalWidth)continue
 let s=o.s,y=o.y*.86
 oval(o.x,y,s*.36,s*.08,'#375f4538')
 g.save();g.translate(o.x,y);g.scale(o.m,1)
 if(edit&&sel===o){g.lineWidth=.085;g.strokeStyle='#fff';g.setLineDash([.2,.09]);g.strokeRect(-s/2,-s*.85,s,s)}
 let m=s/Math.max(im.naturalWidth,im.naturalHeight)
 g.drawImage(im,-im.naturalWidth*m/2,-im.naturalHeight*m*.85,im.naturalWidth*m,im.naturalHeight*m)
 g.restore()
 }
 g.restore()
}
function draw(){if(cv?.isConnected)scene(ctx,plan,w,h,z,dx,dy,true)}
function fit(){z=Math.min(w/19.6,h/17);dx=dy=0;draw()}
function snapshot(){return JSON.stringify(plan)}
function record(before){if(before===snapshot())return;undo.push(before);if(undo.length>60)undo.shift();redo=[];persist();draw();bar()}
function change(fn){let before=snapshot();fn();record(before)}
function history(back){
 let [from,to]=back?[undo,redo]:[redo,undo];if(!from.length)return
 to.push(snapshot());plan=db.plans[db.index]=JSON.parse(from.pop());sel=null;persist();draw();bar()
}
function place(k,x,y){if(Math.hypot(x,y)>8.9)return;sel=obj(k,x,y);plan.items.push(sel);queue=null;tool=0}
function point(x,y){let r=cv.getBoundingClientRect();return [(x-r.left-w/2-dx)/z,(y-r.top-h/2-dy)/z/.86]}
function zoom(r,x=w/2,y=h/2){let old=z;z=Math.min(180,Math.max(9,z*r));dx=x-w/2+(dx-x+w/2)*z/old;dy=y-h/2+(dy-y+h/2)*z/old;draw()}
function gestures(){
 let pointers=new Map(),drag,before,offset,prev,pinch,oldQueue,oldSel
 function pair(){let [a,b]=[...pointers.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]}
 function brush(x,y){if(Math.hypot(x,y)>9)return;let k=Math.round(x)+','+Math.round(y);if(tool===4)delete plan.tiles[k];else plan.tiles[k]=tool}
 cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);prev=[e.clientX,e.clientY];pointers.set(e.pointerId,prev)
 if(pointers.size>1){plan=db.plans[db.index]=JSON.parse(before);sel=plan.items[oldSel]||null;queue=oldQueue;bar();draw();pinch=pair();drag='pinch';return}oldQueue=queue;oldSel=plan.items.indexOf(sel);
 before=snapshot();let [x,y]=point(...prev)
 if(tool){drag='paint';brush(x,y)}
 else if(queue){place(queue,x,y);drag='new'}
 else{
 sel=[...plan.items].sort((a,b)=>b.y-a.y).find(o=>Math.abs(x-o.x)<o.s*.45&&y>o.y-o.s*.94&&y<o.y+o.s*.17)
 drag=sel?'move':'pan';if(sel)offset=[x-sel.x,y-sel.y]
 }
 draw();bar()
 }
 cv.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 let now=[e.clientX,e.clientY];pointers.set(e.pointerId,now)
 if(pointers.size>=2){let a=pair(),r=cv.getBoundingClientRect();dx+=a[1]-pinch[1];dy+=a[2]-pinch[2];zoom(a[0]/(pinch[0]||1),a[1]-r.left,a[2]-r.top);pinch=a;return}
 let [x,y]=point(...now)
 if(drag==='pan'){dx+=now[0]-prev[0];dy+=now[1]-prev[1]}
 if(drag==='move'||drag==='new'){if(drag==='move'){x-=offset[0];y-=offset[1]}if(sel&&Math.hypot(x,y)<=8.9){sel.x=x;sel.y=y}}
 if(drag==='paint')brush(x,y)
 prev=now;draw()
 }
 cv.onpointercancel=cv.onpointerup=e=>{pointers.delete(e.pointerId);if(!pointers.size){record(before);drag=null}}
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.87:1.15,e.offsetX,e.offsetY)}
}
const b=(name,a,on=false)=>btn(name,'Plan.'+a,on?'won':'')
function bar(){
 $('etitle').textContent=plan.name
 $('ebar').innerHTML=sel?`<span>${esc(F[sel.k][0])}</span>`+b('−','edit(0)')+b('＋','edit(1)')+b('⇄','edit(2)')+b('Копия','edit(3)')+b('Удалить','edit(4)'):queue?`<span>Коснись места · ${esc(F[queue][0])}</span>`+b('Отмена','tool(0)'):[ 'Рука','Песок','Камень','Вода','Ластик'].map((n,i)=>b(n,'tool('+i+')',tool===i)).join('')
}
function palette(){
 let list=category==='kit'?kit:ids.filter(k=>category==='fav'?box[k]:!category||F[k][1]===category)
 list=list.filter(k=>find(k,search))
 $('epal').innerHTML=list.map(k=>`<button title="${esc(F[k][0])}" data-k="${k}">${pic('f'+k,F[k][0])}<small>${esc(F[k][0])}</small></button>`).join('')||'Пусто'
 $('epal').scrollLeft=0
}
function tray(){
 let k,ghost,x,y,dist
 let el=$('epal')
 el.onpointerdown=e=>{let t=e.target.closest('button');if(!t)return;k=t.dataset.k;x=e.clientX;y=e.clientY;dist=0;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!k)return;dist=Math.hypot(e.clientX-x,e.clientY-y)
 if(!ghost&&y-e.clientY>10){ghost=new Image();ghost.src=url('f'+k);ghost.id='eghost';$('editor').append(ghost)}
 if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}}
 el.onpointerup=e=>{if(!k)return
 if(ghost){let a=point(e.clientX,e.clientY);if(Math.hypot(...a)<=8.9)change(()=>place(k,...a));ghost.remove();ghost=null}
 else if(dist<12){queue=k;sel=null;tool=0;draw();bar()}k=null}
 el.onpointercancel=()=>{ghost?.remove();ghost=k=null}
}
function start(){
 plan=db.plans[db.index];undo=[];redo=[];sel=null;tool=0;category=kit?'kit':'';search=''
 $('main').innerHTML=`<section id="editor"><div class="etools">${b('‹','exit()')}<button id="etitle" onclick="Plan.menu()"></button>${b('↶','history(true)')+b('↷','history(false)')+b('Меню','menu()')}</div>
 <div id="emap"><canvas id="ecv"></canvas><div class="ezoom">${b('＋','zoom(1.25)')+b('−','zoom(.8)')+b('⊞','fit()')+b('▦','grid()')}</div></div>
 <div id="ebar"></div><div class="efind"><select onchange="Plan.cat(this.value)">${opts({'':'Все предметы',...(kit?{kit:'Из чертежа'}:{}),fav:'♥ Избранное',...Object.fromEntries(cats.map(x=>[x,x]))},category)}</select><input placeholder="Поиск" oninput="Plan.search(this.value)"></div><div id="epal"></div><small>Перетащи вверх или нажми и укажи место · масштаб двумя пальцами</small></section>`
 cv=$('ecv');ctx=cv.getContext('2d')
 ro=new ResizeObserver(()=>{w=cv.clientWidth;h=cv.clientHeight;cv.width=w*2;cv.height=h*2;ctx.scale(2,2);fit()});ro.observe(cv)
 gestures();tray();bar();palette();persist()
}
function exit(){ro?.disconnect();kit=queue=null;Atlas.classic(false);page(15)}
function menu(){
 show(`<div class="world"><h3>Моя планета</h3><input maxlength="40" id="ename" value="${esc(plan.name)}" onchange="Plan.rename(this.value)"><p>${plan.items.length} объектов · автосохранение на устройстве</p>
 ${b('Сохранить PNG','png()')+b('Создать копию','copy()')+b('Галерея','exit()')+b('Удалить план','remove()')}
 <p>Двигай предмет одним пальцем, карту за свободное место. Сведи два пальца для уменьшения. ⇄ отражает предмет, ▦ включает сетку, ⊞ возвращает общий вид.</p><small>Условная 2D-схема с игровыми иконками. Масштаб, рельеф и размещение приблизительные. Импорт в игру не поддерживается.</small></div>`)
}
function load(i){ro?.disconnect();db.index=i;Atlas.classic();page(16)}
return {start,gallery,view,exit,history,zoom,fit,menu,load,grid(){grid=!grid;draw()},pick(k){queue=k;page(16)},kit(i){kit=G[i][2].map(a=>a[0]);page(16)},cat(v){category=v;palette()},search(v){search=v;palette()},tool(n){tool=n;sel=queue=null;bar();draw()},
 edit(i){change(()=>{if(i<2)sel.s=Math.max(.6,Math.min(7,sel.s+(i?.3:-.3)));if(i===2)sel.m*=-1;if(i===3){sel={...sel,x:sel.x+(sel.x>0?-.8:.8)};plan.items.push(sel)}if(i===4){plan.items.splice(plan.items.indexOf(sel),1);sel=null}})},
 rename(s){plan.name=s.trim()||'Моя планета';persist();bar()},
 create(i){db.plans.push(i<0?{name:'Планета '+(db.plans.length+1),items:[],tiles:{}}:template(i));load(db.plans.length-1)},
 copy(){db.plans.push({...JSON.parse(snapshot()),name:plan.name+' · копия'});load(db.plans.length-1)},
 remove(){if(confirm('Удалить эту планировку с устройства?')){db.plans.splice(db.index,1);db.index=0;if(!db.plans.length)db.plans.push(template(0));persist();exit()}},
 async png(){let canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1660;await Promise.all(plan.items.map(o=>images[o.k].decode()));scene(canvas.getContext('2d'),plan,1920,1660,96,0,0,false);let a=document.createElement('a');a.href=canvas.toDataURL();a.download=plan.name+'.png';a.click();modal.close()}
}
})()

