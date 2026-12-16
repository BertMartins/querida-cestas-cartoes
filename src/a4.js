;(function(){
const dlg=$('batch'),board=$('board'),area=$('sheetArea'),error=$('batchError')
let cards=[],sources=[],selected=-1,zoom=1,move=null
window.cardOrder={get:()=>({cards:JSON.parse(JSON.stringify(cards)),direction:$('direction').selectedIndex,edge:$('edge').value,cut:$('cutLines').checked}),load:value=>{cards=value.cards;selected=cards.length?0:-1;$('direction').selectedIndex=value.direction;$('edge').value=value.edge;$('cutLines').checked=value.cut;$('batchOpen').click()}}
const mm=96/25.4,round=x=>Math.round(x*100)/100
const paper=()=>$('direction').selectedIndex?[297,210]:[210,297]
const margin=()=>+$('edge').value
const overlaps=(a,b)=>a.x<b.x+b.w-.001&&b.x<a.x+a.w-.001&&a.y<b.y+b.h-.001&&b.y<a.y+a.h-.001
function bounds(){
 const [w,h]=paper(),e=margin()
 return {x:e,y:e,w:w-2*e,h:h-2*e}
}
// Split the remaining blank rectangles along each occupied edge.
function reserve(spaces,c){
 const free=[]
 for(const r of spaces){
 if(!overlaps(r,c)){free.push(r);continue}
 const right=c.x+c.w,bottom=c.y+c.h
 if(c.x>r.x)free.push({...r,w:c.x-r.x})
 if(c.y>r.y)free.push({...r,h:c.y-r.y})
 if(right<r.x+r.w)free.push({...r,x:right,w:r.x+r.w-right})
 if(bottom<r.y+r.h)free.push({...r,y:bottom,h:r.y+r.h-bottom})
 }
 return free.filter((r,i)=>!free.some((s,j)=>j!==i&&r.x>=s.x&&r.y>=s.y&&r.x+r.w<=s.x+s.w&&r.y+r.h<=s.y+s.h&&(j<i||s.w*s.h>r.w*r.h)))
}
function findSpace(free,c){
 return free.filter(r=>r.w+.001>=c.w&&r.h+.001>=c.h).sort((a,b)=>a.y-b.y||a.x-b.x)[0]
}
function pack(items){
 for(const score of [c=>c.h,c=>c.w,c=>c.w*c.h,c=>0]){
 const copy=items.map(c=>({...c}))
 let free=[bounds()],ok=true
 for(const c of [...copy].sort((a,b)=>score(b)-score(a))){
 const slot=findSpace(free,c)
 if(!slot){ok=false;break}
 c.x=slot.x;c.y=slot.y;free=reserve(free,c)
 }
 if(ok)return copy
 }
}
function arrange(){
 const result=pack(cards)
 if(!result){error.textContent='Não foi possível encaixar todos. Tente outra orientação, reduza a margem ou remova um cartão.';return false}
 cards=result;draw();return true
}
function add(source){
 const p=source.p,f=p.fields
 const size=(v,def)=>10*Math.max(3,Math.min(42,+v||def))
 const c={name:source.name,p,w:size(f.w,10),h:size(f.h,7)}
 const slot=findSpace(cards.reduce(reserve,[bounds()]),c)
 if(!slot){
 const result=pack([...cards,c])
 if(!result){error.textContent='Sem espaço para este cartão. Tente outra orientação, reduza a margem ou remova um cartão.';return}
 if(!confirm('Para encaixar o novo cartão, é preciso reorganizar os demais. Continuar?'))return
 cards=result
 }else cards.push({...c,x:slot.x,y:slot.y})
 selected=cards.length-1;draw()
}
function fitBoard(){
 const [w,h]=paper()
 zoom=Math.min((area.clientWidth-28)/w,(area.clientHeight-28)/h)
 Object.assign(board.style,{width:w*mm+'px',height:h*mm+'px',transform:'scale('+zoom/mm+')'})
 board.style.setProperty('--edge',margin()*mm+'px')
}
function place(node,c){node.style.left=c.x*mm+'px';node.style.top=c.y*mm+'px'}
function check(){
 const collision=cards.some((c,i)=>cards.slice(i+1).some(r=>overlaps(c,r)))
 const long=cards.some(c=>c.overflow)
 cards.forEach((c,i)=>{
 const node=board.children[i]
 node.classList.toggle('active',i===selected)
 node.classList.toggle('invalid',collision&&cards.some(r=>c!==r&&overlaps(r,c)))
 node.tabIndex=i===selected?0:-1
 })
 $('batchPrint').disabled=!cards.length||collision||long
 error.textContent=collision?'Há cartões sobrepostos. Mova-os ou organize a folha automaticamente.':long?'O texto de um cartão não cabe. Ajuste o modelo antes de imprimir.':''
 const c=cards[selected]
 $('selection').hidden=!c
 $('selectedName').textContent=c?(selected+1)+'. '+c.name+' · '+round(c.w/10)+' × '+round(c.h/10)+' cm':''
 $('countCards').textContent=cards.length?cards.length+(cards.length===1?' cartão':' cartões')+' · '+Math.round(cards.reduce((sum,c)=>sum+c.w*c.h,0)/623.7)+'% da folha':'Adicione cartões para começar'
 $('clearBatch').disabled=$('arrange').disabled=!cards.length
}
function draw(){
 board.replaceChildren()
 board.style.transform='none'
 cards.forEach((c,i)=>{
 const node=document.createElement('div')
 node.className='placed';node.setAttribute('aria-label',c.name)
 const card=makeCard(c.w/10,c.h/10,'cm',c.p)
 node.append(card);place(node,c);board.append(node)
 c.overflow=fitCard(card)
 node.onpointerdown=e=>{
 selected=i;check();node.focus({preventScroll:true})
 move={x:c.x,y:c.y,left:e.clientX,top:e.clientY,id:e.pointerId}
 node.setPointerCapture(e.pointerId)
 }
 function shift(x,y){
 const b=bounds()
 c.x=round(Math.max(b.x,Math.min(x,b.x+b.w-c.w)))
 c.y=round(Math.max(b.y,Math.min(y,b.y+b.h-c.h)))
 place(node,c);check()
 }
 node.onpointermove=e=>{if(move&&move.id===e.pointerId&&selected===i)shift(move.x+(e.clientX-move.left)/zoom,move.y+(e.clientY-move.top)/zoom)}
 node.onlostpointercapture=()=>move=null
 node.onkeydown=e=>{
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(d){e.preventDefault();shift(c.x+d[0],c.y+d[1])}
 }
 })
 check();fitBoard()
}
new ResizeObserver(()=>{if(dlg.open)fitBoard()}).observe(area)
$('batchOpen').onclick=()=>{
 let saved=[],failed=false
 try{saved=list()}catch{failed=true}
 sources=[{name:'Cartão atual',p:project()},...saved]
 const builtins=Object.entries(models).map(([model,name])=>({name,p:{model,fields:{...project().fields,...palette(model)}}}))
 const menu=$('sourceCard')
 menu.replaceChildren(new Option('Cartão atual · '+($('recipient').value||models[model]),0))
 for(const [label,items,offset] of [['Meus modelos',saved,1],['Aplicar ao texto atual',builtins,sources.length]]){
 if(!items.length)continue
 const group=document.createElement('optgroup')
 group.label=label
 items.forEach(({name,p},i)=>group.append(new Option(name+' · '+p.fields.w+' × '+p.fields.h+' cm',offset+i)))
 menu.append(group)
 }
 sources.push(...builtins)
 dlg.showModal();draw()
 if(failed)error.textContent='Não foi possível ler os modelos salvos.'
}
$('exitBatch').onclick=()=>dlg.close()
$('editNext').onclick=()=>{dlg.close();step(1);$('recipient').focus();$('recipient').select()}
$('appendCard').onclick=()=>add(sources[$('sourceCard').selectedIndex])
$('duplicate').onclick=()=>add(cards[selected])
$('removeCard').onclick=()=>{cards.splice(selected,1);selected=Math.min(selected,cards.length-1);draw()}
$('clearBatch').onclick=()=>{if(confirm('Retirar todos os cartões desta folha?')){cards=[];selected=-1;draw()}}
$('arrange').onclick=arrange
for(const el of [$('direction'),$('edge')]){
 let previous=el.selectedIndex
 el.onchange=()=>{if(arrange())previous=el.selectedIndex;else el.selectedIndex=previous}
}
$('batchPrint').onclick=async()=>{
 await document.fonts.ready;draw()
 if($('batchPrint').disabled)return
 const [w,h]=paper(),sheet=$('printSheet')
 $('pageStyle').textContent='@page{size:'+w+'mm '+h+'mm;margin:0}'
 sheet.style.width=w+'mm';sheet.style.height=h+'mm'
 sheet.classList.toggle('batch',$('cutLines').checked)
 sheet.replaceChildren(...Array.from(board.children,n=>n.cloneNode(true)))
 await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode()))
 dlg.close()
 try{window.print()}finally{sheet.classList.remove('batch');dlg.showModal();fitBoard()}
}
})()
