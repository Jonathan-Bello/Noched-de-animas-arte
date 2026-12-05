"""Archive illustrated references and model sheets without changing the card canon."""
from pathlib import Path
import json,hashlib,shutil,subprocess
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1];SOURCE=ROOT.parent;OUT=ROOT/'web/3d'
DATE='2026-12-05'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def image(source,key,label,state):
 p=SOURCE/source
 if not p.is_file():raise FileNotFoundError(p)
 folder=OUT/'originales';folder.mkdir(parents=True,exist_ok=True);original=folder/(key+p.suffix.lower());shutil.copy2(p,original)
 img=ImageOps.exif_transpose(Image.open(p));w,h=img.size
 paths={}
 for tag,width in [('miniatura',640),('vista',1600)]:
  target=OUT/'imagenes'/(key+'-'+tag+'.webp');target.parent.mkdir(parents=True,exist_ok=True)
  im=img.convert('RGBA'if 'A'in img.getbands()else'RGB');im.thumbnail((width,width*2),Image.Resampling.LANCZOS);im.save(target,'WEBP',quality=89,method=6);paths[tag]=target.relative_to(ROOT).as_posix()
 return {'titulo':label,'estado':state,'original':original.relative_to(ROOT).as_posix(),**paths,'ancho':w,'alto':h,'bytes':p.stat().st_size,'sha256':sha(p),'procedencia':Path(source).as_posix()}
spec=json.loads((SOURCE/'Arte_Produccion_3D_v02/especificaciones_arte.json').read_text(encoding='utf8'))
profiles=json.loads((SOURCE/'Elenco_Revision_v07/fichas_personajes.json').read_text(encoding='utf8'))
concepts={p['id']:p for p in spec['personajes']}
chars=[]
for p in profiles:
 id=p['id'];c=concepts.get(id,{})
 item={'id':id,'nombre':p['title'],'persona':'alex'if id in ['curandero','sensitivo']else id,'grupo':'Investigadores'if id in ['ines','rafael','mateo','tomas','amalia']else'Roles y variantes','silueta':p['silhouette'],'cabello':p['hair'],'rasgos':p['key'],'paleta':p['palette'],'materiales':p['materials'],'escala_cm':p['gameScaleCm'],'nota_escala':'Escala de modelado del juego; no es estatura personal confirmada.','biografia':None,'estado_biografia':'Por documentar: la biografía ficticia se redactará en la siguiente etapa.','modelo_estado':'Diseño aprobado e integrado al videojuego 3D. La descarga es una instantánea estática de consulta.','fuente_diseno':'https://github.com/Jonathan-Bello/Noche-de-animas-3D/blob/a546feddd88efdce3a137eccbbd85e60469ecf1b/docs/arte-elenco.md'}
 if id=='sensitivo':item['silueta']='Mismo cuerpo y cabello aprobados de Alex / Curandero; camisa roja elegante y pintura de catrín, sin lentes.'
 if id=='tecnico':item['paleta']['acento_morado']='#72509A'
 if c.get('hoja'):item['concepto']=image('Arte_Produccion_3D_v02/'+c['hoja'],'personaje-'+id+'-concepto','Hoja conceptual ilustrada','Referencia conceptual archivada. Las diferencias posteriores se leen en la ficha del modelo 3D.')
 item['hoja_3d']=image('Elenco_Revision_v07/'+p['sheet'],'personaje-'+id+'-hoja-3d','Hoja 3D del diseño aprobado v07','Hoja histórica del diseño aprobado v07. El GLB registra la construcción integrada y sus reparaciones posteriores de ropa.')
 chars.append(item)
notes={
 'velo':('encapuchada','La Encapuchada','Rebozo guinda y magenta de papel picado, capucha profunda y paños angulares con calados.'),
 'blanca':('mujer_blanco','Mujer de blanco','Vestido marfil largo, pliegues dominantes y cabello oscuro en masas grandes.'),
 'sombra':('sombra_alta','Sombra alta','Silueta estrecha, hombros angulares y brazos muy largos; violeta casi negro.'),
 'nino':('nino','Niño en camisón','Escala infantil, camisón hueso antiguo, puños amplios y pies pequeños; sin violencia gráfica.'),
 'anciano':('anciano','Anciano del sarape','Sombrero ancho, sarape vino con franjas crema y ocre, bastón facetado y silueta ancha.'),
 'humo':('humo','Nube de humo con ojos','Se conserva la nube original del juego. No se adopta la propuesta de volutas de la revisión v09.')}
appearances=[]
for id,(key,name,desc)in notes.items():
 appearances.append({'id':id,'nombre':name,'descripcion':desc,'estado':'Original conservado'if id=='humo'else'Diseño 3D aprobado e integrado','concepto':image('Arte_Produccion_3D_v02/04_anima/apariencia_'+key+'.png','apariencia-'+id,'Hoja conceptual de apariencia','Concepto ilustrado. Consultar el modelo 3D para la versión integrada.'),'nota':'Apariencia visual del videojuego; no se asigna automáticamente a una leyenda o identidad concreta.'})
descriptions={
'anima_pena':'Figura encapuchada, rebozo guinda y magenta con motivos florales y una vela.',
'nachito':'Figura infantil de cabello oscuro, camisón crema, pies descalzos y juguete como accesorio.',
'llorona':'Vestido blanco, velo prolongado, cabello oscuro largo y silueta de duelo.',
'chaneque':'Figura pequeña de orejas puntiagudas, cabello corto y prendas con formas de hojas.',
'matlacihuatl':'Blusa marfil bordada, falda vino, flor en el cabello y trenzas que evocan una red.',
'cucuy':'Figura de sombra alargada y amenazante; conservar la silueta de la referencia.',
'guardian':'Guardián de aspecto anciano, sombrero y sarape; tonos petróleo y detalles asociados al entierro.',
'nahual':'Correspondencia visual entre figura humana de sombrero y sarape, y una silueta animal secundaria.',
'demonio':'Silueta compacta y oscura, formas angulares y rasgos rojizos contenidos.',
'planchada':'Enfermera de vestido largo marfil, cofia antigua y cabello recogido.',
'chocarrero':'Espíritu de silueta flotante acompañado por objetos cotidianos.',
'tlahuelpuchi':'Forma de ave semejante a un guajolote, con plumaje por capas guinda, magenta y crema.',
'mal_aire':'Estudio simbólico de viento y vaho por capas; representación conceptual de la entidad.'}
forms=[]
for id,name,card,_ in spec['formas_verdaderas']:
 forms.append({'id':id,'nombre':name,'referencia_arte_cartas':card,'descripcion':descriptions[id],'estado':'Concepto documentado; no equivale a un modelo específico implementado.','historia':None,'estado_historia':'La historia de la leyenda y sus fuentes se documentarán en la siguiente etapa.','concepto':image('Arte_Produccion_3D_v02/04_anima/verdadera_'+id+'.png','forma-'+id,'Hoja conceptual de forma verdadera','Concepto visual archivado; no se promueve al canon de cartas ni se presenta como implementación 3D.')})
data={'version':1,'incorporado':DATE,'titulo':'Archivo 3D · Personajes y ánimas','alcance':'Archivo público de arte. No contiene GDD, debilidades, combinaciones secretas ni documentación privada.','criterio':'Separar identidad, concepto ilustrado, hoja histórica y modelo integrado. La incorporación al archivo no cambia el canon de cartas.','estilo_3d':'Volúmenes facetados, aristas claras, materiales mate y colores sólidos. Abstracción sin rostro, con identidad por silueta, cabello, prendas y accesorios; inspiración principal aprobada: Ashen.','nota_modelos':'GLB de consulta en pose estática, con jerarquía de nodos. No incluye los clips ni sustituye el sistema de animación procedural del juego.','enlaces':{'repositorio_arte':'https://github.com/Jonathan-Bello/Noched-de-animas-arte','juego_3d':'https://jonathan-bello.github.io/Noche-de-animas-3D/juego/','editor_3d':'https://jonathan-bello.github.io/Noche-de-animas-3D/editor/','repositorio_3d':'https://github.com/Jonathan-Bello/Noche-de-animas-3D'},'personajes':chars,'apariencias':appearances,'formas_verdaderas':forms}
(ROOT/'catalogo/archivo-3d.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'personajes':len(chars),'apariencias':len(appearances),'formas':len(forms),'originales':len(list((OUT/'originales').glob('*')))}))
