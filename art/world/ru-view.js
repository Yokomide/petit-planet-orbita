const GuideRU=(()=>{
const groups={house:'Дома',stall:'Лавки',ramp:'Пандусы',bridge:'Мосты',lamp:'Фонари',fir:'Ели',bamboo:'Бамбук',pine:'Сосны',leaf:'Деревья',gold:'Золотые деревья',maple:'Клёны',sakura:'Сакуры',seedling:'Саженцы',rose:'Розы',rowtree:'Деревья',fruit:'Плодовые деревья',flowers:'Цветы',timber:'Древесина',crate:'Ящики',logs:'Брёвна',table:'Столы',bench:'Скамейки',ice:'Лёд',moon:'Луна',pavilion:'Павильон',screen:'Ширма',wheel:'Колесо',planter:'Клумбы',boat:'Лодки',jetty:'Причал',stove:'Печи'}
const trees='fir bamboo pine leaf gold maple sakura seedling rose rowtree fruit flowers timber'.split(' ')
const pal=['#ceea9f','#abd885','#86c16d','#62aa64','#468e58','#347b52','#20694e','#205846','#1c483c']
let hits=[]
let dim=false,model,angle=.36,pitch=.87,busy=false
let k,m,r,c,g,w,h,x,y,z,fit,zone,view,grid,pins,flora,build,measuring,from,point,ro,land,done={},name,url,objects,mode
try{done=JSON.parse(localStorage.orbitaGuide||'{}')}catch{}
const B=(s,a,on=false)=>btn(s,'GuideRU.'+a,on?'ruOn':'')
function open(key,n,href){
 k=key||'gate';name=n;url=href;m=islandGeo[k];r=m.r.split(',').map(t=>t[0].repeat(+t.slice(1))).join('')
 grid=false;pins=flora=build=true;measuring=false;from=point=null;mode=0;zone=-1
 objects=Object.entries(m.o).flatMap(([type,list])=>list.map(([u,v,width,height])=>({u,v,type,width:width||1,height:height||width||1,tree:trees.includes(type)})))
 $('main').insertAdjacentHTML('beforeend',`<aside id="ruGuide"><div class="ruHead">${B('‹ Назад','close()')}<b>${n}</b>${B('3D','three()')}</div><div class="ruRow"><select id="ruSel" aria-label="Район" onchange="GuideRU.go(+this.value)"></select>${B('Участки','list()')}</div>
 <div id="ruScene"><canvas id="go3"></canvas><canvas id="ruCanvas"></canvas><div class="ruRail">${B('＋','zoom(1.45)')+B('−','zoom(.7)')+B('⊞','go(-1)')}</div><span id="ruCoord"></span></div>
 <div class="ruRow" id="ruTools"></div><div id="ruPanel"></div><div id="ruFoot">План GistPyLab · <a href="${url}" target="_blank" rel="noopener">Оригинал на китайском ↗</a></div></aside>`)
 c=$('ruCanvas');g=c.getContext('2d');w=0;make();panel();gestures()
 ro=new ResizeObserver(()=>{let first=!w;w=c.clientWidth;h=c.clientHeight;if(!w||!h)return;c.width=w*2;c.height=h*2;g.scale(2,2);fit=Math.min((w-10)/m.w,(h-12)/(r.length/m.w));if(first||zone<0&&Math.abs(z-(view||0))<.01){x=m.w/2;y=r.length/m.w/2;z=fit}view=fit;draw()});ro.observe(c)
}
function make(){
 land=document.createElement('canvas');land.width=m.w*6;land.height=r.length/m.w*6
 let j=land.getContext('2d');j.scale(6,6)
 for(let i=0;i<r.length;i++){
 let u=i%m.w,v=Math.floor(i/m.w),a=r[i];if(a==='X')continue
 j.fillStyle=({B:'#f5d399',W:'#53b9d1',F:'#b9ebee'})[a]||(mode?pal[+a]:['plum','moon','bear','crystal'].includes(k)?['#e3f2ef','#d2e8e4','#c0deda','#acd4cf','#95c7c1'][a]||'#86bcb3':pal[+a])
 j.fillRect(u,v,1,1)
 if(+a>0&&+r[i+m.w]<+a){j.fillStyle='#77532b66';j.fillRect(u,v+.55,1,.45)}
 }
 for(let o of objects){
 if(o.tree?!flora:!build)continue
 let {u,v,type:t,width:b,height:d}=o
 if(o.tree){
 j.fillStyle=({sakura:'#ee8aba',rose:'#cf779e',maple:'#e6744b',gold:'#efb33d',fruit:'#ee9946',flowers:'#fa9eac',fir:'#317465',pine:'#246151',bamboo:'#77a950'})[t]||'#569850'
 j.beginPath();j.arc(u,v,Math.min(2,Math.max(.45,b*.48)),0,7);j.fill();j.strokeStyle='#20554744';j.lineWidth=.2;j.stroke()
 }else{
 j.fillStyle=({house:'#b56643',bridge:'#b79064',stall:'#d56763',ramp:'#faebbe',lamp:'#ffdf77',bench:'#aa7245',jetty:'#bf935b'})[t]||'#827361'
 j.fillRect(u-b/2,v-d/2,b,d)
 if(t==='house'){j.fillStyle='#ffe2a8';j.fillRect(u-b*.37,v-d*.1,b*.74,d*.4);j.fillStyle='#733f2e';j.fillRect(u-.55,v,1.1,d*.3)}
 }}
}
function panel(){
 $('ruSel').innerHTML='<option value="-1">Весь остров</option>'+m.zones.map(([u,v,title],i)=>`<option value="${i}" ${zone===i?'selected':''}>${done[k+i]?'✓ ':''}${i+1}. ${title}</option>`).join('')
 $('ruTools').innerHTML=['Районы','Высоты','Сетка','Дома','Зелень','Измерить'].map((n,i)=>B(n,'toggle('+i+')',[pins,mode,grid,build,flora,measuring][i])).join('')
 $('ruGuide').classList.toggle('is3',dim)
 $('ruGuide').querySelector('.ruHead button:last-child').textContent=dim?'2D':'3D'
 let count=m.zones.filter((_,i)=>done[k+i]).length
 $('ruPanel').innerHTML=zone<0?`<b>Построено · ${count} из ${m.zones.length}</b><p>Коснись номера, чтобы открыть подсказку. Двигай карту пальцем и меняй масштаб двумя. Север сверху.</p>${B('Продолжить строительство →','go('+Math.max(0,m.zones.findIndex((_,i)=>!done[k+i]))+')',true)}`:`<b>${zone+1}. ${m.zones[zone][2]}</b><p>${m.zones[zone][3]}</p><div class="ruNav">${B('‹','go('+(zone-1)+')')+B(done[k+zone]?'✓ Готово · отменить':'Отметить готовым','check()',true)+B(zone===m.zones.length-1?'Обзор':'›','go('+(zone+1)+')')}</div>`
}
function draw(){
 if(!w||!c.isConnected)return
 if(dim){model.draw(x,y,z,w,h,angle,pitch,flora,build);$('ruCoord').textContent='Поворот пальцем · масштаб двумя';return}
 x=Math.max(0,Math.min(m.w,x));y=Math.max(0,Math.min(r.length/m.w,y))
 g.fillStyle='#99dce5';g.fillRect(0,0,w,h)
 g.save();g.translate(w/2-x*z,h/2-y*z);g.scale(z,z);g.imageSmoothingEnabled=z<6;g.drawImage(land,0,0,m.w,r.length/m.w)
 if(grid||mode){
 let step=z<8?5:1;g.lineWidth=.65/z;g.strokeStyle='#163a3344';g.beginPath()
 for(let i=0;i<=m.w;i+=step){g.moveTo(i,0);g.lineTo(i,r.length/m.w)}
 for(let i=0;i<=r.length/m.w;i+=step){g.moveTo(0,i);g.lineTo(m.w,i)}
 g.stroke()
 if(mode&&z>=13){g.font='bold '+10/z+'px sans-serif';g.textAlign='center';g.fillStyle='#153e38'
 for(let i=Math.max(0,Math.floor(x-w/z/2));i<Math.min(m.w,x+w/z/2);i++)for(let j=Math.max(0,Math.floor(y-h/z/2));j<Math.min(r.length/m.w,y+h/z/2);j++){let s=r[i+j*m.w];if(+s>=0)g.fillText(s,i+.5,j+.72)}}
 }
 if(point){
 g.strokeStyle='#943e36';g.lineWidth=2/z;g.strokeRect(point[0],point[1],1,1)
 if(from){g.beginPath();g.moveTo(from[0]+.5,from[1]+.5);g.lineTo(point[0]+.5,from[1]+.5);g.lineTo(point[0]+.5,point[1]+.5);g.stroke()}
 }
 g.restore()
 let labels=[];hits=[]
 if(pins)for(let i of [...m.zones.keys()].filter(i=>i!==zone).concat(zone<0?[]:[zone])){
 let [u,v]=m.zones[i],cx=(u-x)*z+w/2,cy=(v-y)*z+h/2
 if(zone<0&&z<=fit*1.1){
 let bx=cx,by=cy
 for(let q=0;q<45&&labels.some(([u,v])=>Math.hypot(u-cx,v-cy)<21);q++){
 cx=bx+Math.cos(q*2.39)*Math.sqrt(q)*6;cy=by+Math.sin(q*2.39)*Math.sqrt(q)*6
 }
 labels.push([cx,cy]);g.strokeStyle='#1a504a';g.lineWidth=1;g.beginPath();g.moveTo(bx,by);g.lineTo(cx,cy);g.stroke()
 }
 hits[i]=[cx,cy];g.beginPath();g.arc(cx,cy,i===zone?14:10,0,7);g.fillStyle=i===zone?'#b7472c':done[k+i]?'#46994b':'#194d4b';g.fill();g.lineWidth=1.5;g.strokeStyle='white';g.stroke();g.fillStyle='white';g.textAlign='center';g.font='bold 11px sans-serif';g.fillText(i+1,cx,cy+4)
 }
 let [u,v]=point||[Math.floor(x),Math.floor(y)],s=r[u+v*m.w]
 let label=({X:'Море',B:'Пляж',W:'Вода',F:'Водопад'})[s]||'Высота '+(s||0)
 let object=objects.find(o=>Math.abs(o.u-u-.5)<o.width/2+.1&&Math.abs(o.v-v-.5)<o.height/2+.1&&(o.tree?flora:build))
 $('ruCoord').textContent=measuring?(from&&point?'По горизонтали '+Math.abs(u-from[0])+' · по вертикали '+Math.abs(v-from[1]):from?'Укажи вторую клетку':'Укажи первую клетку'):`${u}, ${v} · ${label}${object?' · '+(groups[object.type]||''):''}${mode&&z<13?' · увеличь для цифр':''}`
}
function go(i){
 zone=i>=m.zones.length?-1:i;from=point=null;measuring=false
 if(zone<0){x=m.w/2;y=r.length/m.w/2;z=fit}else{[x,y]=m.zones[zone];z=Math.max(9,fit*4);pins=true}
 panel();draw()
}
function zoom(f,u=w/2,v=h/2){let was=z;z=Math.min(48,Math.max(fit,z*f));x+=(u-w/2)*(1/was-1/z);y+=(v-h/2)*(1/was-1/z);draw()}
function gestures(){
 let ptr=new Map(),orig,lastD,tap
 function pair(){let [a,b]=[...ptr.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);orig=[e.offsetX,e.offsetY];ptr.set(e.pointerId,orig);tap=ptr.size===1;if(!tap)lastD=pair()}
 c.onpointermove=e=>{if(!ptr.has(e.pointerId))return;let a=ptr.get(e.pointerId),b=[e.offsetX,e.offsetY];ptr.set(e.pointerId,b)
 if(Math.hypot(orig[0]-b[0],orig[1]-b[1])>5)tap=false
 if(ptr.size>1){let q=pair();x-=(q[1]-lastD[1])/z;y-=(q[2]-lastD[2])/z;zoom(q[0]/(lastD[0]||1),q[1],q[2]);lastD=q}
 else if(!tap&&dim){angle-=(b[0]-a[0])*.012;pitch=Math.max(.2,Math.min(1.55,pitch+(b[1]-a[1])*.01));draw()}
 else if(!tap){x-=(b[0]-a[0])/z;y-=(b[1]-a[1])/z;draw()}}
 c.onpointerup=c.onpointercancel=e=>{ptr.delete(e.pointerId);if(!tap||e.type==='pointercancel')return
 let u=x+(e.offsetX-w/2)/z,v=y+(e.offsetY-h/2)/z
 if(dim)return
 let idx=-1,d=13
 hits.forEach(([a,b],i)=>{let l=Math.hypot(a-e.offsetX,b-e.offsetY);if(l<d){idx=i;d=l}})
 if(!measuring&&pins&&idx!==-1)return go(idx)
 if(u<0||v<0||u>=m.w||v>=r.length/m.w)return
 point=[Math.floor(u),Math.floor(v)]
 if(measuring&&(!from||lastD==='done')){from=point;point=null;lastD=null}else if(measuring)lastD='done'
 draw()}
 c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:.82,e.offsetX,e.offsetY)}
}
return {open,async three(){
 if(busy)return
 let now=c
 try{
 if(!model){busy=true
 if(!window.THREE)await new Promise((ok,fail)=>{let el=document.createElement('script');el.src='art/world/three.min.js';el.onload=ok;el.onerror=fail;document.head.append(el)})
 if(!now.isConnected)return
 model=guideModel(m,r,objects,$('go3'))
 }
 dim=!dim;panel();draw()
 }catch(e){dim=false;panel();$('ruCoord').textContent='Не удалось запустить 3D · нужен WebGL'}
 finally{busy=false}
 },close(){dim=false;model?.dispose();model=null;ro.disconnect();$('ruGuide').remove()},go,zoom,list(){
 show(`<div class="world"><h3>${name}</h3>${m.zones.map(([u,v,n],i)=>btn((done[k+i]?'✓ ':'')+(i+1)+'. '+n,'modal.close();GuideRU.go('+i+')','ruLink')).join('')}</div>`)
},check(){done[k+zone]=!done[k+zone];try{localStorage.orbitaGuide=JSON.stringify(done)}catch{toast('Сохранение недоступно')}panel();draw()},
toggle(i){if(i!==3&&i!==4)dim=false;if(i===0)pins=!pins;if(i===1){mode=!mode;if(mode)z=Math.max(z,16)}if(i===2)grid=!grid;if(i===3)build=!build;if(i===4)flora=!flora;if(i===5){measuring=!measuring;from=point=null}make();panel();draw()}}
})()
