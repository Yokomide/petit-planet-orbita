function guideModel(m,r,objects,canvas,render){
 const T=window.THREE,renderer=new T.WebGLRenderer({canvas,antialias:true}),s=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,900)
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 s.background=new T.Color('#9adee7')
 let sun=new T.DirectionalLight('#fff2d6',2.2);sun.position.set(-80,120,60);s.add(sun,new T.HemisphereLight('#fff','#99bdba',2))
 const blocks=[],round=[],cones=[]
 const colors=['#c5e296','#a6d881','#97c773','#72b963','#53935b','#438152','#38734f','#2a674c','#255744']
 const height=v=>v==='B'?.7:v==='W'||v==='F'?.92:1+(+v||0)*1.25
 for(let i=0;i<r.length;i++){
 let v=r[i],a=height(v)
 if(v!=='X')blocks.push([i%m.w+.5,a/2,Math.floor(i/m.w)+.5,1.005,a,1.005,colors[v]||({B:'#ffe1a3',W:'#53b9d1',F:'#bcf0ef'})[v]])}
 function mesh(geo,arr){
 let mat=new T.MeshLambertMaterial(),inst=new T.InstancedMesh(geo,mat,arr.length),temp=new T.Object3D(),col=new T.Color()
 arr.forEach(([x,y,z,w,h,d,c],i)=>{temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix();inst.setMatrixAt(i,temp.matrix);inst.setColorAt(i,col.set(c))})
 inst.frustumCulled=false;s.add(inst);return inst
 }
 const ground=mesh(new T.BoxGeometry(),blocks),decor=[]
 let prop=[]
 for(let {u,v,type:t,width:w,height:d,tree} of objects){
 let a=height(r[Math.floor(v)*m.w+Math.floor(u)])
 if(tree){let b=Math.min(4,Math.max(w,.6)),fir=['pine','fir','bamboo'].includes(t)
 round.push([u,a+b*.35,v,b*.16,b*.72,b*.16,'#975f40'])
 ;(fir?cones:round).push([u,a+b*.88,v,b,b*(fir?1.65:.96),b,({fir:'#307064',pine:'#297049',sakura:'#ed96b2',gold:'#eca72b',flowers:'#f998ad',rose:'#ff8b93',fruit:'#fd9c47'})[t]||'#5e9f4f'])
 }else if(t==='house'||t==='stall'){
 let h=t==='house'?3:1.6
 prop.push([u,a+h/2,v,w,h,d,'#ffe5b6'],[u,a+h,v,w+.5,.55,d+.6,t==='house'?'#bc663e':'#d9535b'],[u,a+.7,v+d/2,1.1,1.4,.15,'#895135'])
 }else prop.push([u,a+.28,v,w,.61,d,t==='lamp'?'#ffcd61':'#bc9062'])
 }
 const homes=mesh(new T.BoxGeometry(),prop),tops=mesh(new T.SphereGeometry(.5,8,6),round),pines=mesh(new T.ConeGeometry(.5,1,8),cones)
 return {draw(x,y,z,w,h,ang,pitch,flora,build){
 homes.visible=build;tops.visible=pines.visible=flora
 if(canvas.style.width!==w+'px'||canvas.style.height!==h+'px')renderer.setSize(w,h)
 cam.left=-w/2/z;cam.right=-cam.left;cam.top=h/2/z;cam.bottom=-cam.top
 let distance=300*Math.cos(pitch),aim=height(r[Math.floor(y)*m.w+Math.floor(x)])
 cam.position.set(x+distance*Math.sin(ang),aim+300*Math.sin(pitch),y+distance*Math.cos(ang));cam.lookAt(x,aim,y);cam.updateProjectionMatrix();renderer.render(s,cam)
 },dispose(){for(let i of [ground,homes,tops,pines]){i.geometry.dispose();i.material.dispose();i.dispose()}renderer.dispose();renderer.forceContextLoss()}}
}
