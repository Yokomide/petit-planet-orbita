const W=(()=>{
const [F,C,G]=worldData,ids=Object.keys(F),url=k=>'art/world/'+k+'.webp',pic=(k,n='')=>`<img loading="lazy" src="${url(k)}" alt="${esc(n)}">`
const home=()=>`<div class="wlaunch">${[[13,'c41002','Кого ловить','Сейчас · 317'],[16,'f1880','Редактор','Карта · 3D'],[14,'f1585','Мебель','£N объектов'],[15,'g0','Галерея','Планировки']].map(([i,k,n,s])=>go(i,pic(k)+'<b>'+n+'</b><small>'+s.replace('£N',ids.length)+'</small>','wl')).join('')}</div><button class="mlaunch" onclick="page(17)">${pic('f1888')}<span><b>Музыкальные плитки</b><small>MIDI и MP3 · слушать и строить</small></span>${pic('f1890')}${pic('f1892')}</button><button class="mlaunch pinsOpen" onclick="Atlas.resources()">${pic('f1963')}<span><b>Карта ресурсов</b><small>Свои метки · сбор по маршруту</small></span>${pic('f50349')}</button>`
const src={shop:'Магазин',task:'Задание',neighbor:'Соседи',craft:'Крафт',voyage:'Путешествие',call:'Звёздный зов',event:'Событие'},origin=k=>F[k][3].split(' ').map(a=>src[a]).filter(Boolean).join(' · ')
const spots={'river':'Река','intertidal-zone':'Приливная зона','coastal-waters':'Море',aerial:'В воздухе','tree-trunk':'Стволы деревьев',grassland:'Трава','near-flowers':'У цветов','highland-lake':'Верхнее озеро','lowland-lake':'Нижнее озеро','near-shrubs':'У кустов',ore:'Руда','waterfall-downstream':'Под водопадом','near-crops':'У грядок',cliff:'Скалы'}
const region={'all-regions':'Все регионы',hexia:'Хэся',taffeh:'Таффе',islets:'Островки','season-of-snowfall-islet-specialty':'Островки сезона снегопада','islet-specialty-from-taffeh-zone-t31':'Островки T31','islet-specialty-from-hexia-zone-h83':'Островки H83'}
const seasons={1:'Весна',2:'Лето',4:'Осень',8:'Зима'},weather={r:'Дождь',s:'Снег',a:'Любая погода'},times={d:'День',n:'Ночь',a:'Круглые сутки'}
const cats=[...new Set(ids.map(k=>F[k][1]))].sort(),opts=(a,v)=>Object.entries(a).map(([k,n])=>`<option value="${esc(k)}" ${k==(v??'')?'selected':''}>${esc(n)}</option>`).join('')
let box=S.world=S.world||{server:'1',sea:''},filters={},limit,mode,query
const sel=(k,label,a)=>`<label>${label}<select onchange="W.set('${k}',this.value)">${opts(a,filters[k])}</select></label>`
const clock=()=>new Date(Date.now()+3600000*Number(box.server)).toISOString().slice(11,16)
function set(k,v){filters[k]=v;if(['server','sea','gal','wx'].includes(k)){box[k]=v;save()}limit=48;paint()}
const find=(k,s)=>norm(F[k].slice(0,3).join(' ')).includes(norm(s))
function open(n){
 mode=n;query='';limit=48;filters={...box}
 if(n===16){$('main').innerHTML='';return Atlas.start()}
 if(n===15){Atlas.gallery();return Islands.attach()}
 if(n===17)return Tunes.render()
 $('main').innerHTML=`<section class="world"><div class="wpanel">${n===13?`<div id="wtime"></div><div class="wopts">${sel('server','Сервер',{1:'Европа +1',8:'Азия / TW +8','-5':'Америка −5'})+sel('gal','Галактика',{'':'Обе',hexia:'Хэся',taffeh:'Таффе'})+sel('sea','Сезон',{'':'Не указан',...seasons})+sel('wx','Погода',{'':'Не указана',c:'Ясно',r:'Дождь',s:'Снег'})}</div><small>Укажи сезон и погоду в игре. Время сервера рассчитывается автоматически. Островки событий могут быть закрыты.</small>`:''}
 ${n===13?'<details><summary>Поиск и фильтры</summary>':''}<input type="search"  placeholder="${n===13?'Название или место':'Найти предмет'}" oninput="W.search(this.value)">
 <div class="wopts">${n===13?sel('kind','Кто',{'':'Все виды',fish:'Рыбы',bug:'Насекомые',shore:'Берег'})+sel('h','Где',{'':'Все места',...spots})+sel('r','Регион',{'':'Любой регион',...region})+sel('order','Показать',{'':'По условиям',price:'Сначала дорогие',star:'Звёздные',sure:'Без уточнений'}):sel('cat','Категория',{'':'Все категории',...Object.fromEntries(cats.map(x=>[x,x]))})+sel('src','Получение',{'':'Все способы',...src})}</div>${n===13?'<label class="wcheck"><input type="checkbox" onchange="W.set(&quot;local&quot;,this.checked)"> Без островков</label></details>':''}
 <label class="wcheck"><input type="checkbox" onchange="W.set('only',this.checked)"> ${n===13?'Ещё не пойманы':'Только избранное'}</label></div><div id="wresults"></div><p class="wcredit">Данные и изображения · <a href="https://petitcatalog.com/${n===13?'fish':'furniture'}" target="_blank" rel="noopener">Petit Catalog</a> и <a href="https://gameta.gg/petit-planet/ru/" target="_blank" rel="noopener">Gameta</a></p></section>`
 paint()
}
const season=x=>Object.keys(seasons).filter(k=>k&x.s).map(k=>seasons[k]).join(' / ')||'Круглый год'
const key=x=>{let n=x.i?2:1,i=data[n].findIndex(a=>norm(a[0])===x.n);return i<0?'wild-'+x.id:n+'-'+i}
const need=x=>[!box.sea&&+x.s?season(x):'',!box.wx&&x.w!='a'?weather[x.w]:''].filter(Boolean).join(' · ')
const tile=(k,n,s,a)=>btn(pic(k,n)+'<b>'+esc(n)+'</b><small>'+esc(s)+'</small>',a,'witem')
function paint(){
 if(!$('wresults'))return
 let a,f=filters,s=norm(query),html=''
 if(mode===13){
 let t=clock(),day=t>='06:00'&&t<'18:00'
 $('wtime').innerHTML=`<b>${day?'☀ День':'☾ Ночь'} · ${t}</b> <small>Смена в ${day?'18:00':'06:00'}</small>`
 a=C.filter(x=>(x.t==='a'||x.t===(day?'d':'n'))&&(!f.sea||!+x.s||(x.s&f.sea))&&(!f.wx||x.w=='a'||x.w===f.wx)&&(!f.gal||x.gx.includes(f.gal))&&(!f.h||x.h===f.h)&&(!f.local||!x.r.includes("islet"))&&(!f.r||x.r===f.r)&&(!f.kind||['fish','bug','shore'][x.i]===f.kind)&&(!f.only||!S.marks[key(x)])&&(f.order!=='star'||x.q==='3')&&(f.order!=='sure'||!need(x))&&norm([x.name,x.n,spots[x.h],region[x.r]].join(' ')).includes(s))
 a.sort((x,y)=>Number(!!need(x))-Number(!!need(y))||(f.order==='price'?y.p-x.p:x.dex-y.dex))
 let count=a.filter(x=>!need(x)).length
 html=`<h3>Подходят · ${count}</h3>`+(count<a.length?`<small>Ещё ${a.length-count} требуют уточнения условий</small>`:'')
 a=a.slice(0,limit).map((x,i)=>[i===count?'<b class="wmore">Уточни сезон или погоду</b>':'',tile('c'+x.id,(S.marks[key(x)]?'✓ ':'')+x.name,spots[x.h]+(x.r!=='all-regions'?' · '+region[x.r]:'')+' · '+x.p+' ◆'+(need(x)?' · '+need(x):''),'W.animal('+x.id+')')].join('')).concat([a.length])
 }else{
 a=ids.filter(k=>(!f.cat||F[k][1]===f.cat)&&(!f.src||F[k][3].split(' ').includes(f.src))&&(!f.only||box[k])&&find(k,s))
 html='<h3>Предметы · '+a.length+'</h3>'
 a=a.slice(0,limit).map(k=>tile('f'+k,(box[k]?'♥ ':'')+F[k][0],F[k][1]+' '+F[k][4],`W.item('${k}')`)).concat([a.length])
 }
 let total=a.pop()
 $('wresults').innerHTML=html+'<div class="wgrid">'+a.join('')+'</div>'+(total>limit?btn('Показать ещё · '+(total-limit),'W.more()','wprimary'):total?'':'<p>Попробуй изменить фильтры.</p>')
}
function animal(id){
 let x=C.find(a=>a.id==id)
 show(`<div class="wdetail">${pic('c'+id)}<h3>${esc(x.name)}</h3>№ ${x.dex} · ${({0:'Обычный',2:'Редкий',3:'Звёздный'})[x.q]} · ${x.p} ◆<p>${region[x.r]} · ${spots[x.h]}<br>${season(x)} · ${times[x.t]} · ${weather[x.w]}${x.sh?'<br>Тень · '+({small:'маленькая',medium:'средняя',large:'большая'})[x.sh]:''}</p>${btn(S.marks[key(x)]?'✓ Поймано · отменить':'Отметить улов','W.mark('+id+')','wprimary')}</div>`)
}
function item(k){
 let [n,c,en,,d,slug,price]=F[k]
 show(`<div class="wdetail">${pic('f'+k)}<h3>${esc(n)}</h3>${esc(c)} · ${d||'Размер не указан'}<p>${origin(k)||'Источник не указан'}${+price?' · '+price+' ◆':''}</p>${slug?`<a href="https://gameta.gg/petit-planet/ru/furniture/${slug}/" target="_blank" rel="noopener">Карточка на Gameta ↗</a>`:''}<p>${btn(box[k]?'♥ В избранном':'♡ В избранное',`W.fav('${k}')`)}</p>${btn('Разместить на планете',`Atlas.pick('${k}')`,'wprimary')}</div>`)
}
let last=clock()
setInterval(()=>{if(p===13&&last!==clock()){last=clock();paint()}},5000)
return {home,open,set,search:s=>{query=s;limit=48;paint()},more:()=>{limit+=60;paint()},animal,item,fav:k=>{box[k]=!box[k];save();item(k);paint()},mark:id=>{let k=key(C.find(x=>x.id==id));S.marks[k]=!S.marks[k];save();modal.close();paint()},F,C,G,ids,cats,url,pic,opts,find,box}
})()

