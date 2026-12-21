const Tunes=(()=>{
const notes=['До','Ре','Ми','Фа','Соль','Ля','Си','До↑'],midi=[60,62,64,65,67,69,71,72],colors=['#D589B8','#9586C9','#78B2DF','#74B88A','#C7CE6B','#DFD7A6','#F5CE62','#E58B8B']
const demo=[0,2,4,7,6,4,2,1,0,2,3,5,4,2,1,0]
let tracks=[],tempo=120,track=0,run=false,step=2.5,begin=0,shift=0,span=16,tiles=[],selected=0,title='Рассвет',ctx,bus,timer,playing=false,history=[],pointer,token=0
const B=(s,a,on=false)=>btn(s,'Tunes.'+a,on?'chosen':'')
const icon=i=>W.pic('f'+(1888+i),notes[i])
const speed=()=>20/(run?2.70:3.85)
const steps=[1,1.5,2,2.5,3,3.5,4,5,6,8]
const auto=()=>steps.reduce((a,b)=>Math.abs(speed()*60/b-tempo)<Math.abs(speed()*60/a-tempo)?b:a)
function saveTune(){try{localStorage.orbitaTune=JSON.stringify({tiles,title,run,step,begin,span,shift,track,tempo,tracks})}catch{toast('Не удалось сохранить мелодию в браузере')}}
function init(){
 try{let d=JSON.parse(localStorage.orbitaTune);if(d?.tiles?.length){({tiles,title,run,step,begin,span,shift,track,tempo,tracks}=d);return}}catch{}
 tracks=[{name:'Пример',list:demo.map((n,i)=>[i,midi[n],1])}];convert()
}
function stop(){if(bus){bus.disconnect();bus=null}clearInterval(timer);playing=false;if($('playTune'))$('playTune').textContent='▶ Слушать';document.querySelector('.snd.now')?.classList.remove('now')}
function audio(){ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}
function tone(i,t,out){let osc=ctx.createOscillator(),v=ctx.createGain();osc.type='triangle';osc.frequency.value=440*2**((midi[i]-69)/12);v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.23,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+.39);osc.connect(v);v.connect(out);osc.start(t);osc.stop(t+.4)}
function play(){
 if(playing)return stop()
 audio();playing=true;bus=ctx.createGain();bus.connect(ctx.destination)
 let t=ctx.currentTime+.08,prev=-1
 tiles.forEach((v,i)=>{if(v>=0)tone(v,t+i/speed(),bus)})
 $('playTune').textContent='■ Стоп'
 timer=setInterval(()=>{let i=Math.floor((ctx.currentTime-t)*speed());if(i<0||i===prev)return;if(i>=tiles.length)return stop()
 $('snd'+prev)?.classList.remove('now');let b=$('snd'+i);if(!b)return stop();b.classList.add('now');if(b.getBoundingClientRect().bottom>innerHeight-90||b.getBoundingClientRect().top<60)b.scrollIntoView({block:'center'});prev=i},32)
}
function convert(){
 stop();history=[]
 let list=tracks[track].list,range=list.filter(n=>n[0]>=begin&&n[0]<begin+span)
 let sorted=range.map(n=>n[1]).sort((a,b)=>a-b),mid=sorted[Math.floor(sorted.length/2)]||66,oct=Math.round((66-mid)/12)*12
 tiles=Array(Math.min(128,Math.ceil(span*step))).fill(-1)
 let best={}
 for(let [beat,n,v] of range){
 let x=Math.round((beat-begin)*step),pitch=Math.min(72,Math.max(60,n+oct+shift))
 if(x>=tiles.length||(best[x]??-1)>=n+v*6)continue
 best[x]=n+v*6;tiles[x]=midi.reduce((a,p,i)=>Math.abs(p-pitch)<Math.abs(midi[a]-pitch)?i:a,0)
 }
 saveTune()
}
function render(){
 if(!tiles.length)init()
 let beats=Math.max(1,Math.floor(tracks[track].list.at(-1)[0])+1)
 $('main').innerHTML=`<section class="world tunes"><div class="tHero"><div>МУЗЫКАЛЬНАЯ ДОРОЖКА</div><h2>${esc(title)}</h2><label>＋ MIDI / MP3 / WAV<input id="mfile" type="file" accept=".mid,.midi,.mp3,.wav,audio/mpeg,audio/wav,audio/midi,audio/x-midi" onchange="Tunes.file(this.files[0])"></label>${icon(0)}${icon(2)}${icon(4)}</div>
 <div class="wpanel"><small>MP3 и WAV · первые 60 секунд, лучше одна мелодия без аккомпанемента. Для точных нот выбери MIDI.</small><div class="trow">${B('Шагом','set("run",0)'.replaceAll('"',"'"),!run)+B('Бегом',"set('run',1)",run)}<button id="playTune" onclick="Tunes.play()">▶ Слушать</button></div>
 <div class="wopts"><label>Партия<select onchange="Tunes.set('track',+this.value)">${W.opts(tracks.map(a=>a.name),track)}</select></label><label>Клеток на долю<select onchange="Tunes.set('step',+this.value)">${W.opts(Object.fromEntries(steps.map(v=>[v,v+(v===auto()?' · авто':'')])),step)}</select></label>
 <label>С доли · всего ${beats}<input type="number" min="1" max="${beats}" value="${begin+1}" onchange="Tunes.set('begin',Math.min(${beats-1},Math.max(0,Math.floor(+this.value)-1)))"></label>
 <label>Длина в долях<input type="number" min="1" max="128" value="${span}" onchange="Tunes.set('span',Math.min(128,Math.max(1,Math.floor(+this.value))))"></label></div>
 <div class="trow">${B('−',"set('shift',"+Math.max(-12,shift-1)+")")}<b>Тон · ${shift>0?'+':''}${shift}</b>${B('＋',"set('shift',"+Math.min(12,shift+1)+")")}${B('Авто',"set('step',"+auto()+")")}</div>
 <small>${tracks[0].audio?'Аудио · условная сетка':'Исходный темп'} ${Math.round(tempo)} BPM · плитки ${Math.round(60*speed()/step)} BPM. ${step*span>128?'Показаны первые 128 клеток. ':''}Изменение настроек пересоберёт схему из исходника.</small></div>
 <div class="trow"><h3>Раскладка</h3>${B('↶ Отменить','undo()')}</div><div id="tstats"></div><div id="tkeys"></div><small>Выбери ноту и проведи по клеткам. Пустая клетка означает паузу. Читай слева направо, каждый ряд продолжает прямую дорожку.</small><div id="tscore"></div><h3>Понадобится</h3><div id="tcount"></div>
 <div class="trow">${B('↓ Схема PNG','png()')+B('На карту →','map()',true)}</div>
 <details><summary>Как это работает</summary><p>Файл остаётся на устройстве. Для MP3 и WAV берётся первая минута, анализ рассчитан на один голос или инструмент без аккомпанемента. Сетка аудио 120 BPM условная. За основу берём первый темп. Ноты переводятся в одну октаву, полутоны округляются, в одной клетке остаётся один звук. Шаг и бег рассчитаны по замерам автора <a href="https://github.com/Ryuz1nc/PetitPlanet-Midi" target="_blank" rel="noopener">PetitPlanet MIDI</a>. В игре темп может отличаться. Последняя схема хранится в браузере.</p><a href="art/world/midi-licenses.txt" target="_blank">Лицензии · Tone.js MIDI и PetitPlanet MIDI</a></details></section>`
 draw()
}
function draw(){
 $('tkeys').innerHTML=notes.map((n,i)=>B(icon(i)+n,'key('+i+')',selected===i)).join('')+B('×<br>Пауза','key(-1)',selected===-1)
 $('tscore').innerHTML=tiles.map((v,i)=>`<button class="snd" id="snd${i}" data-idx="${i}"></button>`).join('')
 tiles.forEach((v,i)=>paint(i));stats()
 let el=$('tscore')
 el.onpointerdown=e=>{let b=e.target.closest('.snd');if(!b)return;stop();history.push(tiles.slice());if(history.length>30)history.shift();pointer=e.pointerId;el.setPointerCapture(pointer);write(+b.dataset.idx)}
 el.onpointermove=e=>{if(pointer!==e.pointerId)return;let b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.snd');if(b)write(+b.dataset.idx)}
 el.onpointerup=el.onpointercancel=()=>{pointer=null;saveTune()}
}
function paint(i){let v=tiles[i],b=$('snd'+i);b.innerHTML=`<small>${i+1}</small>${v<0?'·':icon(v)}`;b.style.background=v<0?'#ebece1':colors[v]+'55'}
function write(i){if(tiles[i]===selected)return;tiles[i]=selected;paint(i);stats()}
function stats(){let counts=notes.map((_,i)=>tiles.filter(v=>v===i).length);$('tstats').textContent=tiles.length+' клеток · '+tiles.filter(v=>v>=0).length+' плиток · '+(tiles.length/speed()).toFixed(1)+' с';$('tcount').innerHTML=counts.map((n,i)=>n?`<button onclick="W.item('${1888+i}')">${icon(i)}${notes[i]} × ${n}</button>`:'').join('')||'Добавь ноты в раскладку'}
async function file(f){
 if(!f)return
 stop();let id=++token
 try{
 let sound=/\.(mp3|wav)$/i.test(f.name)
 if(f.size>(sound?12000000:4000000))throw Error(sound?'Выбери аудио до 12 МБ':'Выбери MIDI до 4 МБ')
 let raw=await f.arrayBuffer()
 if(sound){
 toast('Ищу мелодию в первой минуте…')
 let ac=new OfflineAudioContext(1,1,12000),decoded=await ac.decodeAudioData(raw)
 raw=decoded.getChannelData(0).slice(0,60*decoded.sampleRate)
 }else if(raw.byteLength<14||new DataView(raw).getUint32(0)!==0x4d546864)throw Error('Нужен файл MIDI, MP3 или WAV')
 let worker=new Worker('art/world/read-midi.js'),parsed=await new Promise((ok,fail)=>{let tick=setTimeout(()=>{worker.terminate();fail(Error('Слишком сложный MIDI'))},8000);worker.onmessage=e=>{clearTimeout(tick);worker.terminate();ok(e.data)};worker.onerror=()=>{clearTimeout(tick);worker.terminate();fail(Error('Не удалось прочитать MIDI'))};worker.postMessage(raw,[sound?raw.buffer:raw])})
 if(id!==token||p!==17)return
 if(!parsed.tracks?.length)throw Error('Не удалось выделить ноты. Попробуй MIDI.')
 tracks=parsed.tracks;tempo=parsed.tempo;track=0;begin=Math.floor(tracks[0].list[0][0]);span=Math.min(32,Math.max(1,Math.floor(tracks[0].list.at(-1)[0])-begin+1));shift=0;step=auto();title=f.name.replace(/\.(midi?|wav|mp3)$/i,'').slice(0,55)
 convert();render()
 }catch(e){toast(e.message)}
}
async function png(){
 let c=document.createElement('canvas'),j=c.getContext('2d');c.width=960;c.height=180+Math.ceil(tiles.length/8)*125
 j.fillStyle='#fffcf1';j.fillRect(0,0,c.width,c.height);j.fillStyle='#214d41';j.font='bold 34px sans-serif';j.fillText(title,30,58,900);j.font='26px sans-serif';j.fillText('Орбита   /   '+(run?'Бег':'Шаг')+'   /   '+tiles.length+' клеток   /   слева направо →',30,108)
 let imgs=notes.map((n,i)=>{let im=new Image();im.src=W.url('f'+(1888+i));return im});await Promise.all(imgs.map(im=>im.decode()))
 tiles.forEach((v,i)=>{let x=25+i%8*114,y=145+Math.floor(i/8)*125;j.fillStyle=v<0?'#ebece1':colors[v]+'55';j.fillRect(x,y,108,119);if(v>=0)j.drawImage(imgs[v],x+13,y,82,82);j.fillStyle='#214d41';j.font='bold 18px sans-serif';j.fillText((i+1)+' '+(v<0?'—':notes[v]),x+8,y+105)})
 let link=document.createElement('a');link.download=title+'.png';link.href=c.toDataURL();link.click()
}
return {render,stop,play,file,png,key(i){selected=i;stop();if(i>=0){audio();tone(i,ctx.currentTime,ctx.destination)}draw()},undo(){if(history.length){stop();tiles=history.pop();draw();saveTune()}},map(){if(!tiles.some(v=>v>=0))return toast('Добавь ноты');Atlas.song(tiles,title)},set(k,v){if(k==='run'){run=!!v;step=auto()}if(k==='track'){track=v;begin=Math.floor(tracks[v].list[0][0])}if(k==='step')step=v;if(k==='shift')shift=v;if(k==='span')span=v;if(k==='begin')begin=v;convert();render()}}
})()
