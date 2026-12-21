const Islands=(()=>{
const root='https://gistpylab.github.io/goostar-island/'
const plans=[
 ['bloom','Цветочная река','Сад и рынок','market-bloom.webp'],
 ['tafa','Сады Таффе','Ферма и цветочный квартал','market-tafa.webp'],
 ['market','За цветочным рынком','Улицы и внутренние дворики','market-court.webp'],
 ['whale','В ожидании кита','Остров в форме кита','assets/whale/plan.webp'],
 ['','Врата двух водопадов','Маршрут по 13 районам','assets/island/overview.webp'],
 ['plum','Слива в снегу','Зимняя долина'],
 ['crystal','Снежная звезда','Симметричная долина'],
 ['bear','Лоскутный мишка','Город в форме медведя'],
 ['moon','Лунная гавань','Порт и полумесяц']
]
function attach(){
 let container=$('main').querySelector('.world'),parts=[...container.children],breakAt=parts.findIndex(n=>n.textContent==='Чертежи сообщества')
 let blocks=[document.createElement('section'),document.createElement('section'),document.createElement('section')]
 parts.forEach((v,i)=>blocks[i<breakAt?1:2].append(v))
 container.innerHTML='<div class="gNav">'+['Goostar · 9','Мои и шаблоны','Чертежи · 20'].map((n,i)=>btn(n,'Islands.tab('+i+')','')).join('')+'</div>'
 blocks[0].innerHTML=`<h3>Острова Goostar</h3><small>9 карт · 122 участка с подсказками на русском. Прогресс хранится на этом устройстве.</small><div class="gDeck">${plans.map(([key,n,s,img],i)=>btn((i<3?`<img loading="lazy" referrerpolicy="no-referrer" src="${root+img}" alt="${n}">`:`<canvas id="goPic${i}" width="338" height="280"></canvas>`)+'<b>'+n+'</b><small>'+s+' · '+islandGeo[key||'gate'].zones.length+' уч.</small>','Islands.view('+i+')','gPlan')).join('')}</div><a href="${root}" target="_blank" rel="noopener">Оригинал · GistPyLab ↗</a>`
 blocks.forEach((el,i)=>{el.id='gTab'+i;container.append(el)})
 tab(0)
 plans.forEach(([key],i)=>{
 let el=$('goPic'+i);if(!el)return
 let m=islandGeo[key||'gate'],r=m.r.split(',').map(t=>t[0].repeat(+t.slice(1))).join(''),g=el.getContext('2d')
 g.scale(338/m.w,280*m.w/r.length)
 for(let j=0;j<r.length;j++){let v=r[j];g.fillStyle=({X:'#90cfdf',B:'#f4d398',W:'#3899bc',F:'#74d6e0'})[v]||(i>4?['#ecf5f2','#cae4e6','#9dcaca','#84b8b2','#659d94']:['#c8e295','#aed681','#8dc67a','#479973','#298070'])[v];g.fillRect(j%m.w,Math.floor(j/m.w),1.1,1.1)}
 for(let [type,items] of Object.entries(m.o))for(let [x,y,a,b] of items){g.fillStyle=({house:'#b47047',bridge:'#b67842',stall:'#d9914c',rose:'#cf779e',fir:'#397663',pine:'#367461',leaf:'#818f58',lamp:'#e49d3d'})[type]||'#658b65';g.fillRect(x-a/2,y-(b||a)/2,a||1,b||a||1)}
 })
}
function tab(i){document.querySelectorAll('.gNav button').forEach((el,j)=>{el.classList.toggle('chosen',i===j);$('gTab'+j).hidden=j!==i})}
function view(i){
 let [key,n]=plans[i],url=root+'#plan'+(key?'/'+key:'')
 GuideRU.open(key,n,url)
}
return {attach,tab,view}
})()
