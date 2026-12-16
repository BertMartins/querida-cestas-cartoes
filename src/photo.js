const preview=$('photoPreview'),filePicker=$('upload')
let photos=[],selectedPhoto=-1,dragPhoto
const selectedPicture=()=>photos[selectedPhoto]
const photoDefaults=()=>({style:0,size:'7,9',caption:'',zoom:100,panX:.5,panY:.5,copies:1})
$('copies').replaceChildren(...Array.from({length:50},(_,i)=>new Option(i+1,i+1)))
function makeInstant(p){
 const [w,h]=p.size.split(',').map(Number),frame=document.createElement('div'),crop=document.createElement('div'),img=new Image(),note=document.createElement('div')
 frame.className='instant frame'+p.style
 frame.style.aspectRatio=w+'/'+h
 crop.className='crop';note.className='note';img.src=p.src;img.alt=p.name
 const ratio=p.width/p.height,z=p.zoom/100,x=Math.max(1,ratio)*z,y=Math.max(1,1/ratio)*z
 Object.assign(img.style,{width:x*100+'%',height:y*100+'%',left:(1-x)*p.panX*100+'%',top:(1-y)*p.panY*100+'%'})
 note.textContent=p.caption.trim()+(p.style===1?' ♥':'')
 note.style.fontSize=Math.min(7,Math.max(2.8,160/Math.max(1,note.textContent.length)))+'cqw'
 crop.append(img);frame.append(crop,note)
 return frame
}
function updatePhoto(){
 const p=selectedPicture()
 if(!p)return
 Object.assign(p,{style:$('frameStyle').selectedIndex,size:$('photoSize').value,caption:$('caption').value,zoom:+$('zoomPhoto').value,copies:+$('copies').value})
 preview.replaceChildren(makeInstant(p))
 const [w]=p.size.split(',').map(Number)
 const effective=Math.min(p.width,p.height)/(p.zoom/100),dpi=effective/(w*.9/2.54)
 $('photoQuality').textContent=dpi<180?'Esta foto pode ficar borrada neste tamanho. Tente uma foto maior ou diminua o zoom.':''
 $('photoQuality').hidden=dpi>=180
 const pages=photoPages()
 $('photoTotal').textContent=photos.reduce((a,p)=>a+p.copies,0)+' polaroides em '+pages.length+(pages.length===1?' folha A4':' folhas A4')
}
function photoSelect(index){
 selectedPhoto=index
 const p=selectedPicture()
 $('photoPanel').hidden=!p
 $('photoList').replaceChildren(...photos.map((p,i)=>{
 const b=button('',()=>photoSelect(i),'photoThumb')
 b.setAttribute('aria-label','Ajustar foto '+(i+1)+' · '+p.name)
 b.setAttribute('aria-pressed',i===index)
 const img=new Image();img.src=p.src;img.alt=''
 b.append(img,document.createTextNode('Foto '+(i+1)))
 return b
 }))
 if(!p)return
 $('frameStyle').selectedIndex=p.style;$('photoSize').value=p.size;$('caption').value=p.caption;$('zoomPhoto').value=p.zoom;$('copies').value=p.copies
 updatePhoto()
}
function photoPages(){
 const result=[]
 for(const p of photos)for(let n=0;n<p.copies;n++){
 const [w,h]=p.size.split(',').map(Number)
 let done=false
 for(const page of result){
 const ys=[.5,...page.map(r=>r.y+r.h)].sort((a,b)=>a-b),xs=[.5,...page.map(r=>r.x+r.w)].sort((a,b)=>a-b)
 for(const y of ys){for(const x of xs){
 if(x+w>20.5001||y+h>29.2001||page.some(r=>x<r.x+r.w-.001&&r.x<x+w-.001&&y<r.y+r.h-.001&&r.y<y+h-.001))continue
 page.push({p,x,y,w,h});done=true;break
 }if(done)break}
 if(done)break
 }
 if(!done)result.push([{p,x:.5,y:.5,w,h}])
 }
 return result
}
function sheets(){
 return photoPages().map(items=>{
 const page=document.createElement('div');page.className='photoPage'
 for(const {p,x,y,w,h} of items){
 const frame=makeInstant(p)
 Object.assign(frame.style,{position:'absolute',left:x+'cm',top:y+'cm',width:w+'cm',height:h+'cm'})
 page.append(frame)
 }
 return page
 })
}
$('choosePhoto').onclick=()=>filePicker.click()
filePicker.onchange=async()=>{
 const files=[...filePicker.files];filePicker.value=''
 if(!files.length)return
 $('choosePhoto').disabled=true
 let failed=0,first=photos.length
 for(const file of files)try{
 const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})
 const image=new Image();image.src=src;await image.decode()
 photos.push({...photoDefaults(),name:file.name,src,width:image.naturalWidth,height:image.naturalHeight})
 }catch{failed++}
 $('photoError').textContent=failed?'Não foi possível abrir '+failed+' foto(s). Tente arquivos JPG ou PNG.':''
 $('choosePhoto').disabled=false
 photoSelect(Math.min(first,photos.length-1))
}
for(const id of ['caption','zoomPhoto','frameStyle','photoSize','copies'])$(id).oninput=updatePhoto
$('recenter').onclick=()=>{const p=selectedPicture();p.panX=p.panY=.5;$('zoomPhoto').value=100;updatePhoto()}
$('deletePhoto').onclick=()=>{photos.splice(selectedPhoto,1);photoSelect(Math.min(selectedPhoto,photos.length-1))}
$('applyPhotoStyle').onclick=()=>{const p=selectedPicture();photos.forEach(r=>{r.style=p.style;r.size=p.size});updatePhoto();notifyUser('Moldura e tamanho aplicados às fotos.')}
preview.onpointerdown=e=>{
 const crop=e.target.closest('.crop');if(!crop)return
 preview.setPointerCapture(e.pointerId)
 const p=selectedPicture()
 dragPhoto={x:e.clientX,y:e.clientY,u:p.panX,v:p.panY,width:crop.clientWidth}
}
preview.onlostpointercapture=()=>dragPhoto=null
preview.onpointermove=e=>{
 if(!dragPhoto)return
 const p=selectedPicture(),ratio=p.width/p.height,z=p.zoom/100,d=dragPhoto
 const offset=(v,dist,f)=>f<=1?.5:Math.min(1,Math.max(0,v-dist/(d.width*(f-1))))
 p.panX=offset(d.u,e.clientX-d.x,Math.max(1,ratio)*z);p.panY=offset(d.v,e.clientY-d.y,Math.max(1,1/ratio)*z)
 preview.replaceChildren(makeInstant(p))
}
$('photoSheet').onclick=()=>{
 const box=modal('Suas folhas para impressão')
 box.append(button('Imprimir / PDF',()=>$('printPhoto').click(),'primary'))
 for(const [i,page] of sheets().entries()){
 const title=document.createElement('p');title.textContent='Folha '+(i+1);box.append(title)
 const wrap=document.createElement('div');wrap.className='photoPaperWrap';wrap.append(page);box.append(wrap)
 const scale=Math.min((box.clientWidth-10)/(21*96/2.54),.65)
 page.style.transform='scale('+scale+')';wrap.style.height=29.7*96/2.54*scale+'px'
 }
}
$('printPhoto').onclick=async()=>{
 if(!photos.length)return
 const dialogOpen=$('modal').open
 if(dialogOpen)$('modal').close()
 const sheet=$('printSheet')
 sheet.classList.remove('batch');sheet.style.width='21cm';sheet.style.height='auto'
 $('pageStyle').textContent='@page{size:A4 portrait;margin:0}'
 sheet.replaceChildren(...sheets())
 await Promise.all([...sheet.querySelectorAll('img')].map(i=>i.decode()))
 window.print()
}
window.photoOrder={get:()=>JSON.parse(JSON.stringify(photos)),load:data=>{photos=data;screenView('photo');photoSelect(0)}}

