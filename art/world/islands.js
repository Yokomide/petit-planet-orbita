const Islands=(()=>{
const root='https://gistpylab.github.io/goostar-island/'
const plans=[
 ['bloom','Цветочная река','15 районов · сад и рынок','market-bloom.webp'],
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
 blocks[0].innerHTML=`<h3>Острова Goostar</h3><small>Планы GistPyLab откроются внутри «Орбиты» на китайском языке. Для просмотра нужен интернет.</small><div class="gDeck">${plans.map(([key,n,s,img],i)=>btn((img?`<img loading="lazy" referrerpolicy="no-referrer" src="${root+img}" alt="${n}">`:`<span class="gPic">${[0,1,2,3,4,5].map(k=>`<img loading="lazy" referrerpolicy="no-referrer" src="${root}assets/maps/${key}/${k}.webp" alt="">`).join('')}</span>`)+'<b>'+n+'</b><small>'+s+' ↗</small>','Islands.view('+i+')','gPlan')).join('')}</div><a href="${root}" target="_blank" rel="noopener">Оригинал · GistPyLab ↗</a>`
 blocks.forEach((el,i)=>{el.id='gTab'+i;container.append(el)})
 tab(0)
}
function tab(i){document.querySelectorAll('.gNav button').forEach((el,j)=>{el.classList.toggle('chosen',i===j);$('gTab'+j).hidden=j!==i})}
function view(i){
 let [key,n]=plans[i],url=root+'#plan'+(key?'/'+key:'')
 $('main').insertAdjacentHTML('beforeend',`<aside class="gFrame"><header><button onclick="this.closest('aside').remove()">‹ Назад</button><b>${n}</b><a href="${url}" target="_blank" rel="noopener">Открыть ↗</a></header><iframe title="Goostar · ${n}" src="${url}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-downloads allow-popups"></iframe></aside>`)
}
return {attach,tab,view}
})()
