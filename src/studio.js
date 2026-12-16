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

