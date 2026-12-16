let multiple=false
const left=$('leftChoice'),right=$('rightChoice')
$('homeLogo').src=logo
function screenView(view){
 document.body.dataset.view=view
 const quantity=view==='quantity'
 $('photos').hidden=view!=='photo'
 $('welcome').hidden=view==='photo'
 $('question').textContent=quantity?'Quantos cartões você quer imprimir?':'O que você quer criar?'
 $('backHome').hidden=!quantity
 for(const [el,title,description] of [
 [left,quantity?'Um cartão':'Polaroide',quantity?'Personalizar e imprimir':'Foto com moldura e legenda'],
 [right,quantity?'Vários cartões':'Cartão',quantity?'Combinar modelos na mesma folha A4':'Mensagem personalizada']]){
 el.querySelector('strong').textContent=title
 el.lastElementChild.textContent=description
 }
 if(view==='editor')step(1)
 window.scrollTo(0,0)
}
$('backHome').onclick=()=>screenView('home')
const shortcut=button('Montar folha A4',()=>$('batchOpen').click(),'primary wide')
$('s1').prepend(shortcut)
shortcut.hidden=true
function startEditor(many){
 multiple=many
 shortcut.hidden=!many
 screenView('editor')
 if(many)$('batchOpen').click()
}
left.onclick=()=>document.body.dataset.view==='quantity'?startEditor(false):screenView('photo')
right.onclick=()=>document.body.dataset.view==='quantity'?startEditor(true):screenView('quantity')

const preview=$('photoPreview'),filePicker=$('upload')
let photo,panX=.5,panY=.5,dragPhoto
function photoLayout(){
 const [w,h]=$('photoSize').value.split(',').map(Number)
 const cols=Math.floor(20/w),rows=Math.floor(28.7/h)
 return {w,h,cols,rows}
}
function cropInfo(){
 const ratio=photo.naturalWidth/photo.naturalHeight,z=+$('zoomPhoto').value/100
 return [Math.max(1,ratio)*z,Math.max(1,1/ratio)*z]
}
function positionPhoto(){
 const image=preview.querySelector('img'),[x,y]=cropInfo()
 Object.assign(image.style,{width:x*100+'%',height:y*100+'%',left:(1-x)*panX*100+'%',top:(1-y)*panY*100+'%'})
}
function updatePhoto(){
 if(!photo)return
 const {w,h,cols,rows}=photoLayout(),style=$('frameStyle').selectedIndex
 const caption=$('caption').value.trim()+(style===1?' ♥':'')
 const frame=preview.firstElementChild
 frame.className='instant frame'+style
 frame.style.aspectRatio=w+'/'+h
 const note=preview.querySelector('.note')
 note.textContent=caption
 note.style.fontSize=Math.min(7,Math.max(2.8,160/Math.max(1,caption.length)))+'cqw'
 for(let i=0;i<14&&(note.scrollHeight>note.clientHeight||note.scrollWidth>note.clientWidth);i++)note.style.fontSize=parseFloat(note.style.fontSize)*.9+'cqw'
 if($('copies').length!==cols*rows){
 const n=Math.min(+$('copies').value||1,cols*rows)
 $('copies').replaceChildren(...Array.from({length:cols*rows},(_,i)=>new Option(i+1,i+1)))
 $('copies').value=n
 }
 positionPhoto()
}
function centerPhoto(){panX=panY=.5;$('zoomPhoto').value=100;updatePhoto()}
$('choosePhoto').onclick=()=>filePicker.click()
filePicker.onchange=async()=>{
 const file=filePicker.files[0]
 if(!file)return
 filePicker.value=''
 const img=new Image()
 img.src=URL.createObjectURL(file)
 $('choosePhoto').disabled=true
 try{
 await img.decode()
 if(!img.naturalWidth||!img.naturalHeight)throw Error()
 if(photo)URL.revokeObjectURL(photo.src)
 photo=img
 $('photoError').textContent=''
 $('choosePhoto').textContent='Trocar foto'
 $('photoPanel').hidden=false
 preview.innerHTML='<div class="instant"><div class="crop"></div><div class="note"></div></div>'
 preview.querySelector('.crop').append(photo)
 centerPhoto()
 }catch{
 URL.revokeObjectURL(img.src)
 $('photoError').textContent='Não foi possível abrir a foto. Tente um arquivo JPG ou PNG.'
 }finally{$('choosePhoto').disabled=false}
}
for(const id of ['caption','zoomPhoto','frameStyle','photoSize'])$(id).oninput=updatePhoto
$('recenter').onclick=centerPhoto
preview.onpointerdown=e=>{
 if(!e.target.closest('.crop'))return
 preview.setPointerCapture(e.pointerId)
 dragPhoto={x:e.clientX,y:e.clientY,u:panX,v:panY,width:e.target.clientWidth}
}
preview.onlostpointercapture=()=>dragPhoto=null
preview.onpointermove=e=>{
 if(!dragPhoto)return
 const [x,y]=cropInfo(),d=dragPhoto
 const offset=(value,dist,factor)=>factor<=1?.5:Math.min(1,Math.max(0,value-dist/(d.width*(factor-1))))
 panX=offset(d.u,e.clientX-d.x,x)
 panY=offset(d.v,e.clientY-d.y,y)
 positionPhoto()
}
$('printPhoto').onclick=async()=>{
 const {w,h,cols}=photoLayout(),n=+$('copies').value
 const sheet=$('printSheet')
 $('pageStyle').textContent='@page{size:A4 portrait;margin:0}'
 sheet.style.width='21cm';sheet.style.height='29.7cm'
 sheet.replaceChildren()
 for(let i=0;i<n;i++){
 const item=preview.firstElementChild.cloneNode(true)
 Object.assign(item.style,{position:'absolute',width:w+'cm',height:h+'cm',left:(.5+i%cols*w)+'cm',top:(.5+Math.floor(i/cols)*h)+'cm'})
 sheet.append(item)
 }
 await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode()))
 window.print()
}

