from pathlib import Path
import re
d=Path(__file__).resolve().parent
target=d.parent/'querida_cestas.html'
base=d/'base.html'
s=base.read_text(encoding='utf8')
s=s.replace('</head>', '''<link rel="icon" type="image/png" sizes="32x32" href="icons/icon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="#a43b56">
<meta name="apple-mobile-web-app-title" content="Querida Cestas">
</head>''')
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
def studio(ext):
    return (d / ('studio.'+ext)).read_text(encoding='utf8')
s=s.replace('<body>', '<body data-view="home">'+studio('htm'))
s=s.replace('<header>', '<header><button id="startOver" onclick="screenView(\'home\')">‹ Início</button>')
s=s.replace('</style><style id="pageStyle">',studio('css')+'</style><style id="pageStyle">')
s=s.replace('</script></body>', '\n'+studio('js')+'\n'+(d/'photo.js').read_text(encoding='utf8')+'</script></body>')
s=s.replace('</style><style id="pageStyle">',(d/'extras.css').read_text(encoding='utf8')+'</style><style id="pageStyle">')
s=s.replace('</script></body>', '\n'+(d/'extras.js').read_text(encoding='utf8')+'</script></body>')
s=s.replace('<script>','<script>'+ (d/'vendor/html2canvas.min.js').read_text(encoding='utf8')+'</script><script>',1)
target.write_text(s,encoding='utf8')
