"""Publica instantáneas verificadas y paquetes imprimibles de cada edición."""
from argparse import ArgumentParser
from hashlib import sha256
from html import escape
from pathlib import Path
from shutil import copyfile
from urllib.parse import quote
from urllib.request import urlopen
from zipfile import ZIP_DEFLATED, ZipFile
import json
from tirada import generar_arte, generar_tabloides

REPO = Path(__file__).resolve().parents[2]
PUBLICO = REPO / "sitio/public/web/ediciones"
FUENTE = REPO / "web/ediciones"
RAW = "https://raw.githubusercontent.com/Jonathan-Bello/Noched-de-animas-arte"

def bytes_verificados(asset):
    local = REPO / asset["archivo"]
    datos = local.read_bytes() if local.is_file() else b""
    if sha256(datos).hexdigest() != asset["sha256"] and asset.get("commit"):
        ruta = quote(asset["archivo"])
        with urlopen(f"{RAW}/{asset['commit']}/{ruta}", timeout=25) as origen:
            datos = origen.read()
    if sha256(datos).hexdigest() != asset["sha256"]:
        raise ValueError(f"No coincide el archivo de la edición: {asset['archivo']}")
    return datos

def nombre_recurso(lado, id_, asset):
    return f"recursos/{lado}/{id_}{Path(asset['archivo']).suffix}"

def plancha(edicion):
    reversos = {r["id"]:r for r in edicion["reversos"]}
    pares = []
    for c in edicion["cartas"]:
        r = reversos[c["reverso"]]
        # La tarjeta de cordura tiene sangrado incorporado: se recortan visualmente los 3 mm exteriores.
        es_plantilla = c["tipo"] == "componente"
        pares.extend([(nombre_recurso("frentes", c["id"], c["frente"]),
                       None if es_plantilla else nombre_recurso("reversos", r["id"], r["arte"]),
                       c["nombre"], es_plantilla)] * c["cantidad"])
    def bloque(items, reverso=False):
        elementos = []
        for frente, vuelta, titulo, sangrado in items:
            src = vuelta if reverso else frente
            clase = " sangrado" if sangrado and not reverso else ""
            contenido = f'<img src="{escape(src)}" alt="{escape(titulo)}">' if src else ""
            elementos.append(f'<div class="carta{clase}">{contenido}</div>')
        clase = "hoja vuelta" if reverso else "hoja"
        return f'<section class="{clase}">{"".join(elementos)}</section>'
    hojas = "".join(bloque(pares[i:i+9])+bloque(pares[i:i+9],True) for i in range(0,len(pares),9))
    return f"""<!doctype html><html lang="es"><meta charset="utf-8"><title>Imprimir · Edición {edicion['numero']}</title>
<style>
@page {{size:A4 portrait;margin:0}}
body {{margin:0;font:16px system-ui;color:#221b25;background:#ede8e0}}
header {{margin:1.5rem auto;max-width:48rem;padding:1rem}}
.hoja {{box-sizing:border-box;width:210mm;height:297mm;background:white;margin:8mm auto;display:grid;
grid-template-columns:repeat(3,58mm);grid-auto-rows:88mm;align-content:start;justify-content:center;padding-top:16mm;break-after:page}}
.hoja:last-child {{break-after:auto}}
.vuelta {{direction:rtl}}
.carta {{position:relative;width:58mm;height:88mm;overflow:hidden;box-shadow:inset 0 0 0 .1mm #aaa}}
.carta img {{display:block;width:58mm;height:88mm}}
.sangrado img {{position:absolute;width:64mm;height:94mm;top:-3mm;left:-3mm}}
@media print {{header{{display:none}}body{{background:#fff}}.hoja{{margin:0}}}}
</style><header><h1>Noche de Ánimas · Edición {edicion['numero']}</h1>
<p>Imprime en A4 al 100 %, a doble cara por el borde largo, con encabezados y pies desactivados. Haz una prueba de las dos primeras páginas y mide una carta de 58 × 88 mm antes de imprimir el mazo. Las tarjetas de cordura del paquete se usan por una cara.</p>
<button onclick="window.print()">Imprimir</button></header>{hojas}</html>"""

def publicar(numero, incluir_impresion=False):
    source = FUENTE / f"{numero:02}.json"
    edicion = json.loads(source.read_text())
    activos = [(nombre_recurso("frentes", c["id"], c["frente"]), c["frente"]) for c in edicion["cartas"]]
    activos += [(nombre_recurso("reversos", r["id"], r["arte"]),r["arte"]) for r in edicion["reversos"]]
    activos.append(("reglamento.html", edicion["reglamento"]))
    activos.append(("consulta.css", edicion["estilos_reglamento"]))
    raiz = PUBLICO / f"{numero:02}"
    raiz.mkdir(parents=True, exist_ok=True)
    with ZipFile(PUBLICO / f"noche-de-animas-edicion-{numero:02}.zip", "w", ZIP_DEFLATED) as zip_:
        for nombre, asset in activos:
            datos = bytes_verificados(asset)
            if nombre == "reglamento.html":
                mesa = "https://jonathan-bello.github.io/Noched-de-animas-arte/web/mesa/"
                datos = datos.replace(b'href="index.html"', f'href="{mesa}index.html"'.encode()).replace(
                    b'href="libreta.html"', f'href="{mesa}libreta.html"'.encode())
            destino = raiz / nombre
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_bytes(datos)
            zip_.writestr(nombre, datos)
        zip_.write(source, "manifiesto.json")
        if numero != 3 or incluir_impresion:
            zip_.writestr("imprimir.html", plancha(edicion))
    if numero == 3:
        generar_arte(edicion, raiz, bytes_verificados, nombre_recurso)
        if incluir_impresion:
            generar_tabloides(edicion, raiz, nombre_recurso, PUBLICO / "noche-de-animas-edicion-03-tabloide.pdf", REPO / "web/mesa/arte")
    print(f"Edición {numero:02}: {len(activos)} recursos verificados")

if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--imprimir-edicion-03", action="store_true")
    args = parser.parse_args()
    PUBLICO.mkdir(parents=True, exist_ok=True)
    copyfile(FUENTE / "01.json", PUBLICO / "01.json")
    for numero in (2,3):
        publicar(numero, incluir_impresion=args.imprimir_edicion_03)
