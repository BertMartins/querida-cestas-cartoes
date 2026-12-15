from pathlib import Path
import re
d=Path(__file__).resolve().parent
target=d.parent/'querida_cestas.html'
base=d/'base.html'
s=base.read_text(encoding='utf8')
a=s.index('function makeCard(')
b=s.index('function fitCard',a)
card=s[a:b].replace('makeCard(w,h,unit){','makeCard(w,h,unit,p=project()){const model=p.model,f=p.fields;')
card=re.sub(r"\$\('([a-zA-Z]+)'\)\.value",r'f.\1',card)
assert '$(' not in card
s=s[:a]+card+s[b:]
s=s.replace('<h2>Preparar impressão</h2>','<h2>Preparar impressão</h2><button class="wide" id="batchOpen">Vários cartões na mesma folha A4 →</button>')
s=s.replace('</body>', '</body>').replace('</style><style id="pageStyle">',(d/'a4.css').read_text(encoding='utf8')+'</style><style id="pageStyle">')
s=s.replace('<div id="printSheet">',(d/'a4.htm').read_text(encoding='utf8')+'<div id="printSheet">')
s=s.replace('</script></body>', '\n'+(d/'a4.js').read_text(encoding='utf8')+'</script></body>')
target.write_text(s,encoding='utf8')
