const orderDB=new Promise((resolve,reject)=>{
 const request=indexedDB.open('querida-pedidos',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('orders',{keyPath:'id'})
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)
})
orderDB.catch(()=>{})
async function orderStorage(method,value){
 const db=await orderDB
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('orders',method==='getAll'?'readonly':'readwrite'),store=tx.objectStore('orders')
 const request=value===undefined?store[method]():store[method](value)
 tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)
 })
}
const newID=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random()
let openedOrder=null
function checkedPhotos(data){
 return Array.isArray(data)&&data.length>0&&data.length<=300&&data.every(p=>
 typeof p.src==='string'&&/^data:image\/(png|jpeg|webp|gif|bmp|avif);base64,/i.test(p.src)&&
 typeof p.name==='string'&&typeof p.caption==='string'&&p.caption.length<=48&&
 ['5,7','7,9','9,11','10,12'].includes(p.size)&&
 Number.isInteger(p.style)&&p.style>=0&&p.style<=3&&
 Number.isInteger(p.copies)&&p.copies>=1&&p.copies<=50&&
 Number.isFinite(p.width)&&p.width>0&&Number.isFinite(p.height)&&p.height>0&&
 Number.isFinite(p.zoom)&&p.zoom>=100&&p.zoom<=300&&
 [p.panX,p.panY].every(n=>Number.isFinite(n)&&n>=0&&n<=1))
}
function checkedCards(data){
 if(!data||![0,1].includes(data.direction)||!['0','5','10'].includes(data.edge)||!Array.isArray(data.cards)||!data.cards.length||data.cards.length>100)return false
 const [w,h]=data.direction?[297,210]:[210,297]
 return data.cards.every(c=>valid(c.p)&&typeof c.name==='string'&&
 [c.x,c.y,c.w,c.h].every(Number.isFinite)&&c.x>=0&&c.y>=0&&c.w>=30&&c.h>=30&&c.x+c.w<=w+.01&&c.y+c.h<=h+.01)
}
function checkedOrder(o){
 return o&&typeof o.name==='string'&&o.name.trim()&&o.name.length<=80&&typeof o.id==='string'&&typeof o.updated==='string'&&Number.isFinite(Date.parse(o.updated))&&
 (o.kind==='photos'?checkedPhotos(o.data):o.kind==='cards'?checkedCards(o.data):o.kind==='single'&&valid(o.data))
}
function saveOrder(kind,data){
 if(kind==='photos'&&!data.length||kind==='cards'&&!data.cards.length)return notifyUser('Adicione algo antes de salvar o pedido.')
 const box=modal('Salvar pedido'),form=document.createElement('form')
 form.innerHTML='<label for="orderName">Como quer chamar este pedido?</label><input id="orderName" required maxlength="80" placeholder="Ex.: Aniversário da Ana"><p class="hint">O pedido fica salvo neste navegador. Use o backup para guardar uma cópia.</p><button class="primary wide">Salvar pedido</button><p role="alert"></p>'
 box.append(form)
 $('orderName').value=openedOrder?.kind===kind?openedOrder.name:''
 $('orderName').focus()
 form.onsubmit=async e=>{
 e.preventDefault()
 const name=$('orderName').value.trim();if(!name)return
 form.querySelector('button').disabled=true
 try{
 const all=await orderStorage('getAll'),existing=all.find(o=>o.name===name)
 if(existing&&!confirm('Atualizar o pedido “'+name+'” com esta versão?'))return
 const o={id:existing?.id||newID(),name,kind,data,updated:new Date().toISOString()}
 if(!checkedOrder(o))throw Error()
 await orderStorage('put',o);openedOrder=o;$('modal').close();notifyUser('Pedido salvo. Você pode abrir em Meus pedidos.')
 }catch{form.lastElementChild.textContent='Não foi possível salvar. Verifique o espaço do dispositivo ou faça um backup.'}
 finally{form.querySelector('button').disabled=false}
 }
}
$('savePhotoOrder').onclick=()=>saveOrder('photos',photoOrder.get())
$('saveCardOrder').onclick=()=>{$('batch').close();saveOrder('cards',cardOrder.get())}
const saveSingle=button('Salvar pedido',()=>saveOrder('single',project()),'wide')
$('s1').append(saveSingle)
const ordersButton=button('Meus pedidos',showOrders)
const homeBar=document.createElement('div');homeBar.className='homeTools'
homeBar.append(ordersButton,button('Backup',backupMenu))
$('welcome').append(homeBar)
const headerOrders=button('Meus pedidos',showOrders)
document.querySelector('header').append(headerOrders)
async function showOrders(){
 const box=modal('Meus pedidos')
 const hint=document.createElement('p');hint.className='hint';hint.textContent='Abra um pedido para continuar ou imprimir novamente.';box.append(hint)
 try{
 const all=(await orderStorage('getAll')).sort((a,b)=>b.updated.localeCompare(a.updated))
 if(!all.length)hint.textContent='Seus pedidos aparecerão aqui quando você clicar em Salvar pedido.'
 for(const o of all){
 const row=document.createElement('div'),text=document.createElement('div'),title=document.createElement('strong'),small=document.createElement('p')
 row.className='orderRow';title.textContent=o.name;small.className='hint'
 small.textContent=({photos:'Polaroides',cards:'Folha de cartões',single:'Cartão'})[o.kind]+' · '+new Date(o.updated).toLocaleDateString('pt-BR')
 text.append(title,small)
 row.append(text,button('Abrir',()=>{
 if(!checkedOrder(o))return notifyUser('Não foi possível abrir este pedido.')
 openedOrder=o;$('modal').close()
 if(o.kind==='photos')photoOrder.load(o.data)
 else{startEditor(false);if(o.kind==='cards')cardOrder.load(o.data);else{restore(o.data);step(1)}}
 },'primary'),button('Excluir',async()=>{
 if(confirm('Excluir o pedido “'+o.name+'”?'))try{await orderStorage('delete',o.id);showOrders()}catch{notifyUser('Não foi possível excluir o pedido.')}
 }))
 box.append(row)
 }
 }catch{hint.textContent='O navegador não permitiu acessar os pedidos salvos.'}
}
function downloadBlob(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function exportImage(element,name){
 if(!element)return
 try{
 await document.fonts.ready
 await Promise.all([...element.querySelectorAll('img')].map(i=>i.decode()))
 const canvas=await html2canvas(element,{scale:Math.min(4,1800/element.clientWidth),backgroundColor:null,logging:false,
 onclone:async doc=>{
 doc.querySelectorAll('*').forEach(n=>{n.style.animation='none';n.style.transition='none'})
 doc.querySelectorAll('.card .decor').forEach(n=>n.style.zIndex='0')
 doc.querySelectorAll('.card .ornament').forEach(n=>n.style.zIndex='1')
 doc.querySelectorAll('.card .watermark').forEach(n=>n.style.zIndex='2')
 for(const img of doc.querySelectorAll('.instant img')){
 const filter=doc.defaultView.getComputedStyle(img).filter
 if(filter==='none')continue
 await img.decode()
 const c=doc.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight
 const ctx=c.getContext('2d');ctx.filter=filter;ctx.drawImage(img,0,0);img.src=c.toDataURL('image/png');img.style.filter='none';await img.decode()
 }
 }})
 const blob=await new Promise(r=>canvas.toBlob(r,'image/png'))
 if(!blob)throw Error()
 downloadBlob(blob,name+'.png');notifyUser('Imagem baixada. Você pode enviar pelo WhatsApp.')
 }catch{notifyUser('Não foi possível gerar a imagem. Tente novamente.')}
}
$('downloadPhoto').onclick=()=>exportImage(preview.firstElementChild,'polaroide-querida-cestas')
const downloadCard=button('Baixar imagem',()=>exportImage($('cardPreview').firstElementChild,'cartao-querida-cestas'),'wide')
$('s1').append(downloadCard)
function backupMenu(){
 const box=modal('Guardar e recuperar cópias')
 const p=document.createElement('p');p.className='hint';p.textContent='O backup reúne seus modelos e pedidos, incluindo as fotos dos pedidos salvos. Guarde o arquivo para recuperar tudo neste ou em outro dispositivo.'
 box.append(p,button('Baixar backup completo',async()=>{
 try{
 const data={format:'querida-backup',version:1,models:list(),orders:await orderStorage('getAll')}
 downloadBlob(new Blob([JSON.stringify(data)],{type:'application/json'}),'querida-cestas-backup.json');notifyUser('Backup baixado.')
 }catch{notifyUser('Não foi possível criar o backup.')}
 },'primary wide'))
 const input=document.createElement('input');input.type='file';input.accept='.json';input.hidden=true
 box.append(button('Recuperar backup',()=>input.click(),'wide'),input)
 input.onchange=async()=>{
 if(!input.files.length)return
 const status=document.createElement('p');status.setAttribute('role','alert');box.append(status)
 try{
 const backup=JSON.parse(await input.files[0].text())
 if(backup.format!=='querida-backup'||backup.version!==1||!Array.isArray(backup.models)||!Array.isArray(backup.orders)||
 backup.models.some(m=>typeof m.name!=='string'||!valid(m.p))||backup.orders.some(o=>!checkedOrder(o)))throw Error()
 if(!confirm('Recuperar '+backup.models.length+' modelos e '+backup.orders.length+' pedidos? Os itens atuais serão mantidos. Itens importados terão uma cópia separada.'))return
 const previous=list(),names=new Set(previous.map(m=>m.name))
 const imported=backup.models.map(m=>{let name=m.name;while(names.has(name))name+=' (cópia)';names.add(name);return {...m,name}})
 const oldOrders=await orderStorage('getAll'),orderNames=new Set(oldOrders.map(o=>o.name))
 // A single transaction keeps imported photo orders together on storage failure.
 const db=await orderDB
 await new Promise((resolve,reject)=>{
 const tx=db.transaction('orders','readwrite')
 for(const o of backup.orders){let name=o.name,n=1;while(orderNames.has(name)){const suffix=' (cópia '+n+++')';name=o.name.slice(0,80-suffix.length)+suffix}orderNames.add(name);tx.objectStore('orders').put({...o,id:newID(),name})}
 tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)
 })
 localStorage.setItem(key,JSON.stringify([...previous,...imported]))
 status.textContent='Cópia recuperada. Seus itens estão em Meus modelos e Meus pedidos.'
 }catch{status.textContent='Não foi possível recuperar tudo. Confira o arquivo e o espaço disponível. Seus itens anteriores foram mantidos.'}
 }
}

