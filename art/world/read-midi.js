importScripts('midi-lib.js')
onmessage=e=>{
 try{
 if(e.data instanceof Float32Array){
 let a=e.data,list=[],previous=-1,lastTime=-1
 // Normalized autocorrelation at 12 kHz. Keep stable single pitches only.
 for(let start=0;start+720<a.length;start+=360){
 let power=0
 for(let i=0;i<560;i++)power+=a[start+i]**2
 if(power<.015){previous=-1;continue}
 let lag=0,best=.81,falling=false,prior=1
 for(let k=1;k<=150;k++){
 let dot=0,energy=0
 for(let i=0;i<560;i++){let b=a[start+i+k];dot+=a[start+i]*b;energy+=b*b}
 let r=dot/Math.sqrt(power*energy+1e-10)
 if(k>=9&&r>best){best=r;lag=k}
 if(lag&&r<prior&&r<best-.03)break
 prior=r
 }
 if(!lag){previous=-1;continue}
 let n=Math.round(69+12*Math.log2(12000/lag/440))
 if(previous===n&&lastTime!==start-360){list.push([(start-360)/6000,n,Math.min(1,Math.sqrt(power/560))])}
 lastTime=previous===n?start:-1;previous=n
 }
 return postMessage({tempo:120,tracks:list.length?[{audio:true,name:'Мелодия · оценка',list}]:[]})
 }
 let song=new Midi(e.data),ppq=song.header.ppq
 if(!(ppq>0&&ppq<=32767))throw Error()
 let tracks=song.tracks.filter(t=>t.notes.length&&t.channel!==9)
 if(!tracks.length)tracks=song.tracks.filter(t=>t.notes.length)
 if(tracks.reduce((n,t)=>n+t.notes.length,0)>80000)throw Error()
 postMessage({tempo:song.header.tempos[0]?.bpm||120,tracks:tracks.map((t,i)=>({name:(t.name||'Партия '+(i+1)).slice(0,55),list:t.notes.map(n=>[n.ticks/ppq,n.midi,n.velocity])}))})
 }catch{postMessage({})}
}
